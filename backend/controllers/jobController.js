import Job from '../models/Job.js';
import Company from '../models/Company.js';
import Category from '../models/Category.js';
import Skill from '../models/Skill.js';

/**
 * @desc    Get all jobs (with search, pagination, and filters)
 * @route   GET /api/jobs
 * @access  Public
 */
export const getJobs = async (req, res, next) => {
  try {
    const {
      search,
      location,
      jobType,
      workMode,
      experienceLevel,
      category,
      minSalary,
      maxSalary,
      skills,
      postedWithin,
      sort,
      page = 1,
      limit = 10,
    } = req.query;

    const query = { status: 'active' };

    // Text Search (title & description)
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    // Location search
    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    // Direct filters
    if (jobType) query.jobType = jobType;
    if (workMode) query.workMode = workMode;
    if (experienceLevel) query.experienceLevel = experienceLevel;
    if (category) query.category = category;

    // Salary Range
    if (minSalary || maxSalary) {
      query['salaryRange.minSalary'] = {};
      if (minSalary) {
        query['salaryRange.minSalary'].$gte = Number(minSalary);
      }
      if (maxSalary) {
        query['salaryRange.maxSalary'] = { ...query['salaryRange.maxSalary'], $lte: Number(maxSalary) };
      }
    }

    // Skills match (skills parameter can be comma-separated list of IDs)
    if (skills) {
      const skillsArray = skills.split(',');
      query.skillsRequired = { $in: skillsArray };
    }

    // Posted date threshold
    if (postedWithin) {
      const date = new Date();
      if (postedWithin === '24h') {
        date.setDate(date.getDate() - 1);
      } else if (postedWithin === '3d') {
        date.setDate(date.getDate() - 3);
      } else if (postedWithin === '7d') {
        date.setDate(date.getDate() - 7);
      } else if (postedWithin === '30d') {
        date.setDate(date.getDate() - 30);
      }
      query.createdAt = { $gte: date };
    }

    // Sorting
    let sortOptions = { createdAt: -1 };
    if (sort === 'oldest') {
      sortOptions = { createdAt: 1 };
    } else if (sort === 'salary_desc') {
      sortOptions = { 'salaryRange.maxSalary': -1 };
    } else if (sort === 'salary_asc') {
      sortOptions = { 'salaryRange.minSalary': 1 };
    }

    // Pagination
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const totalJobs = await Job.countDocuments(query);
    const jobs = await Job.find(query)
      .populate('company', 'name logoUrl headquarters industry')
      .populate('category', 'name')
      .populate('skillsRequired', 'name')
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum);

    res.status(200).json({
      success: true,
      count: jobs.length,
      total: totalJobs,
      page: pageNum,
      totalPages: Math.ceil(totalJobs / limitNum),
      jobs,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single job by ID
 * @route   GET /api/jobs/:id
 * @access  Public
 */
export const getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('company')
      .populate('category', 'name')
      .populate('skillsRequired', 'name');

    if (!job) {
      res.status(404);
      throw new Error('Job listing not found');
    }

    // Increment view count asynchronously
    job.viewsCount += 1;
    await job.save();

    res.status(200).json({
      success: true,
      job,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new job posting
 * @route   POST /api/jobs
 * @access  Private (Employer)
 */
export const createJob = async (req, res, next) => {
  try {
    const {
      title,
      description,
      companyId,
      categoryId,
      skillsRequired,
      location,
      jobType,
      workMode,
      minSalary,
      maxSalary,
      currency,
      experienceLevel,
      educationRequirement,
      expiryDate,
    } = req.body;

    if (!title || !description || !companyId || !categoryId || !location || !jobType || !workMode || !minSalary || !maxSalary || !expiryDate) {
      res.status(400);
      throw new Error('Please fill in all required fields');
    }

    // Verify company ownership
    const company = await Company.findById(companyId);
    if (!company) {
      res.status(404);
      throw new Error('Company not found');
    }

    if (company.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to post jobs on behalf of this company');
    }

    // Parse skills (ensure they are objectIds)
    let parsedSkills = [];
    if (skillsRequired) {
      parsedSkills = Array.isArray(skillsRequired) ? skillsRequired : skillsRequired.split(',');
    }

    const job = await Job.create({
      title,
      description,
      company: companyId,
      creator: req.user._id,
      category: categoryId,
      skillsRequired: parsedSkills,
      location,
      jobType,
      workMode,
      salaryRange: {
        minSalary: Number(minSalary),
        maxSalary: Number(maxSalary),
        currency: currency || 'USD',
      },
      experienceLevel,
      educationRequirement,
      expiryDate: new Date(expiryDate),
    });

    res.status(201).json({
      success: true,
      job,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a job posting
 * @route   PUT /api/jobs/:id
 * @access  Private (Employer/Admin)
 */
export const updateJob = async (req, res, next) => {
  try {
    let job = await Job.findById(req.params.id);
    if (!job) {
      res.status(404);
      throw new Error('Job listing not found');
    }

    // Check ownership
    if (job.creator.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to update this job listing');
    }

    const { minSalary, maxSalary, currency, skillsRequired, expiryDate, ...otherData } = req.body;

    // Construct update data
    const updateData = { ...otherData };

    if (minSalary || maxSalary) {
      updateData.salaryRange = {
        minSalary: minSalary ? Number(minSalary) : job.salaryRange.minSalary,
        maxSalary: maxSalary ? Number(maxSalary) : job.salaryRange.maxSalary,
        currency: currency || job.salaryRange.currency,
      };
    }

    if (skillsRequired) {
      updateData.skillsRequired = Array.isArray(skillsRequired) ? skillsRequired : skillsRequired.split(',');
    }

    if (expiryDate) {
      updateData.expiryDate = new Date(expiryDate);
    }

    job = await Job.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    })
      .populate('company', 'name logoUrl')
      .populate('category', 'name')
      .populate('skillsRequired', 'name');

    res.status(200).json({
      success: true,
      job,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a job listing
 * @route   DELETE /api/jobs/:id
 * @access  Private (Employer/Admin)
 */
export const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      res.status(404);
      throw new Error('Job listing not found');
    }

    // Check ownership
    if (job.creator.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to delete this job listing');
    }

    await Job.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Job listing deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get jobs posted by current logged in employer
 * @route   GET /api/jobs/employer/my-jobs
 * @access  Private (Employer)
 */
export const getEmployerJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find({ creator: req.user._id })
      .populate('company', 'name logoUrl')
      .populate('category', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    next(error);
  }
};
