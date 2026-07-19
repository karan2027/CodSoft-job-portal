import Application from '../models/Application.js';
import Job from '../models/Job.js';
import { createNotification } from '../services/notificationService.js';

/**
 * @desc    Submit a job application
 * @route   POST /api/applications
 * @access  Private (Seeker)
 */
export const applyToJob = async (req, res, next) => {
  try {
    const { jobId, coverLetter } = req.body;

    if (!jobId) {
      res.status(400);
      throw new Error('Job ID is required');
    }

    const job = await Job.findById(jobId).populate('company');
    if (!job) {
      res.status(404);
      throw new Error('Job not found');
    }

    if (job.status !== 'active') {
      res.status(400);
      throw new Error('This job listing is no longer active');
    }

    // Verify candidate has a resume
    if (!req.user.seekerProfile || !req.user.seekerProfile.resumeUrl) {
      res.status(400);
      throw new Error('Please upload a resume in your profile settings before applying.');
    }

    // Check for duplicate application
    const hasApplied = await Application.findOne({ job: jobId, candidate: req.user._id });
    if (hasApplied) {
      res.status(400);
      throw new Error('You have already applied for this job listing.');
    }

    const application = await Application.create({
      job: jobId,
      candidate: req.user._id,
      coverLetter,
      resumeUrl: req.user.seekerProfile.resumeUrl,
      status: 'applied',
      history: [
        {
          status: 'applied',
          updatedBy: req.user._id,
        },
      ],
    });

    // Update job metrics
    job.applicantsCount += 1;
    await job.save();

    // Trigger Notification for employer
    await createNotification({
      recipient: job.creator,
      sender: req.user._id,
      title: 'New Job Application',
      message: `${req.user.firstName} ${req.user.lastName} applied for "${job.title}"`,
      type: 'application_status',
      relativeUrl: `/dashboard/employer/applicants?jobId=${job._id}`,
    });

    res.status(201).json({
      success: true,
      application,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update application status
 * @route   PUT /api/applications/:id/status
 * @access  Private (Employer/Admin)
 */
export const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status, interviewDate, feedback } = req.body;

    if (!status) {
      res.status(400);
      throw new Error('Status field is required');
    }

    const application = await Application.findById(req.params.id).populate({
      path: 'job',
      populate: { path: 'company' },
    });

    if (!application) {
      res.status(404);
      throw new Error('Application record not found');
    }

    // Check rights
    if (application.job.creator.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to update this application');
    }

    application.status = status;
    if (interviewDate) application.interviewDate = new Date(interviewDate);
    if (feedback) application.feedback = feedback;

    application.history.push({
      status,
      updatedBy: req.user._id,
    });

    await application.save();

    // Send notifications to Seeker
    let messageText = `Your application for "${application.job.title}" has been updated to "${status}"`;
    if (status === 'shortlisted' && interviewDate) {
      messageText += `. An interview is scheduled for ${new Date(interviewDate).toLocaleString()}`;
    }

    await createNotification({
      recipient: application.candidate,
      sender: req.user._id,
      title: `Application ${status.charAt(0).toUpperCase() + status.slice(1)}`,
      message: messageText,
      type: 'application_status',
      relativeUrl: '/dashboard/seeker/applications',
    });

    res.status(200).json({
      success: true,
      application,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all applications for employer postings
 * @route   GET /api/applications/employer/my-applicants
 * @access  Private (Employer)
 */
export const getEmployerApplications = async (req, res, next) => {
  try {
    const jobs = await Job.find({ creator: req.user._id }).select('_id');
    const jobIds = jobs.map((job) => job._id);

    const applications = await Application.find({ job: { $in: jobIds } })
      .populate('job', 'title location jobType')
      .populate('candidate', 'firstName lastName email avatarUrl seekerProfile')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get applications submitted by logged in seeker
 * @route   GET /api/applications/seeker/my-applications
 * @access  Private (Seeker)
 */
export const getCandidateApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({ candidate: req.user._id })
      .populate({
        path: 'job',
        populate: { path: 'company', select: 'name logoUrl headquarters' },
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get application details by ID
 * @route   GET /api/applications/:id
 * @access  Private (Candidate/Employer/Admin)
 */
export const getApplicationById = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate({
        path: 'job',
        populate: { path: 'company' },
      })
      .populate('candidate', 'firstName lastName email avatarUrl seekerProfile');

    if (!application) {
      res.status(404);
      throw new Error('Application record not found');
    }

    const isOwner = application.candidate._id.toString() === req.user._id.toString();
    const isPoster = application.job.creator.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isPoster && !isAdmin) {
      res.status(403);
      throw new Error('Not authorized to access this application details');
    }

    res.status(200).json({
      success: true,
      application,
    });
  } catch (error) {
    next(error);
  }
};
