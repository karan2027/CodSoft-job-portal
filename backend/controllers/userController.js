import User from '../models/User.js';
import SavedJob from '../models/SavedJobs.js';
import Job from '../models/Job.js';
import { uploadFile, deleteFile } from '../services/cloudinaryService.js';

/**
 * @desc    Get current user profile
 * @route   GET /api/users/profile
 * @access  Private
 */
export const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('seekerProfile.skills')
      .populate('employerProfile.company');

    if (!user) {
      res.status(404);
      throw new Error('User profile not found');
    }

    res.status(200).json({
      success: true,
      profile: user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update user profile details
 * @route   PUT /api/users/profile
 * @access  Private
 */
export const updateUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      throw new Error('User profile not found');
    }

    const { firstName, lastName, seekerProfile, employerProfile } = req.body;

    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;

    if (user.role === 'seeker' && seekerProfile) {
      user.seekerProfile = {
        ...user.seekerProfile,
        ...seekerProfile,
      };
    } else if (user.role === 'employer' && employerProfile) {
      user.employerProfile = {
        ...user.employerProfile,
        ...employerProfile,
      };
    }

    await user.save();

    const updatedUser = await User.findById(user._id)
      .populate('seekerProfile.skills')
      .populate('employerProfile.company');

    res.status(200).json({
      success: true,
      profile: updatedUser,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Upload PDF resume file
 * @route   POST /api/users/resume
 * @access  Private (Seeker)
 */
export const uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400);
      throw new Error('Please upload a PDF or Document resume file');
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    // Delete previous resume from cloud if exists
    if (user.seekerProfile && user.seekerProfile.resumePublicId) {
      await deleteFile(user.seekerProfile.resumePublicId);
    }

    // Upload file stream
    const uploadResult = await uploadFile(req.file.buffer, req.file.originalname, 'resumes');

    user.seekerProfile.resumeUrl = uploadResult.url;
    user.seekerProfile.resumePublicId = uploadResult.publicId;
    await user.save();

    res.status(200).json({
      success: true,
      resumeUrl: uploadResult.url,
      message: 'Resume uploaded successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Bookmark/Save a job
 * @route   POST /api/users/saved-jobs
 * @access  Private (Seeker)
 */
export const saveJob = async (req, res, next) => {
  try {
    const { jobId } = req.body;

    const job = await Job.findById(jobId);
    if (!job) {
      res.status(404);
      throw new Error('Job not found');
    }

    const alreadySaved = await SavedJob.findOne({ candidate: req.user._id, job: jobId });
    if (alreadySaved) {
      return res.status(200).json({ success: true, message: 'Job already saved' });
    }

    await SavedJob.create({
      candidate: req.user._id,
      job: jobId,
    });

    res.status(201).json({
      success: true,
      message: 'Job listing bookmarked successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Unsave/Remove bookmarked job
 * @route   DELETE /api/users/saved-jobs/:jobId
 * @access  Private (Seeker)
 */
export const unsaveJob = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    await SavedJob.findOneAndDelete({ candidate: req.user._id, job: jobId });
    res.status(200).json({
      success: true,
      message: 'Job listing removed from bookmarks',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user bookmarked jobs
 * @route   GET /api/users/saved-jobs
 * @access  Private (Seeker)
 */
export const getSavedJobs = async (req, res, next) => {
  try {
    const saved = await SavedJob.find({ candidate: req.user._id })
      .populate({
        path: 'job',
        populate: { path: 'company', select: 'name logoUrl headquarters industry' },
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: saved.length,
      savedJobs: saved.map((s) => s.job).filter((j) => j !== null),
    });
  } catch (error) {
    next(error);
  }
};
