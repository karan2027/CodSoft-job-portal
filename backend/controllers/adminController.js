import User from '../models/User.js';
import Company from '../models/Company.js';
import Job from '../models/Job.js';
import Application from '../models/Application.js';
import Category from '../models/Category.js';
import Skill from '../models/Skill.js';
import Report from '../models/Report.js';

/**
 * @desc    Get dashboard metrics and charts aggregation data
 * @route   GET /api/admin/stats
 * @access  Private (Admin)
 */
export const getPlatformStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalSeekers = await User.countDocuments({ role: 'seeker' });
    const totalEmployers = await User.countDocuments({ role: 'employer' });
    const totalJobs = await Job.countDocuments();
    const totalApplications = await Application.countDocuments();
    const totalCompanies = await Company.countDocuments();

    // Group jobs count by category for analytics
    const categoryStats = await Job.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: 'categories',
          localField: '_id',
          foreignField: '_id',
          as: 'categoryDetails',
        },
      },
      {
        $unwind: '$categoryDetails',
      },
      {
        $project: {
          name: '$categoryDetails.name',
          count: 1,
        },
      },
    ]);

    // Monthly signups for line chart display
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    
    const userGrowth = await User.aggregate([
      {
        $match: { createdAt: { $gte: sixMonthsAgo } },
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalSeekers,
        totalEmployers,
        totalJobs,
        totalApplications,
        totalCompanies,
        categoryStats,
        userGrowth,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get paginated platform users list
 * @route   GET /api/admin/users
 * @access  Private (Admin)
 */
export const getUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, role } = req.query;
    const query = {};
    if (role) query.role = role;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    res.status(200).json({
      success: true,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
      users,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Toggle suspension state of user
 * @route   PUT /api/admin/users/:id/status
 * @access  Private (Admin)
 */
export const toggleUserStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['active', 'suspended'].includes(status)) {
      res.status(400);
      throw new Error('Invalid status selection.');
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error('User not found.');
    }

    if (user.role === 'admin') {
      res.status(400);
      throw new Error('Administrator accounts cannot be suspended.');
    }

    user.status = status;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User status changed to ${status}`,
      user: { id: user._id, status: user.status },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Verify company profiles
 * @route   PUT /api/admin/companies/:id/verify
 * @access  Private (Admin)
 */
export const verifyCompany = async (req, res, next) => {
  try {
    const { isVerified } = req.body;

    const company = await Company.findByIdAndUpdate(
      req.params.id,
      { isVerified },
      { new: true }
    );

    if (!company) {
      res.status(404);
      throw new Error('Company not found.');
    }

    res.status(200).json({
      success: true,
      message: `Company verification set to ${isVerified}`,
      company,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create category listing tags
 * @route   POST /api/admin/categories
 * @access  Private (Admin)
 */
export const addCategory = async (req, res, next) => {
  try {
    const { name, iconName } = req.body;
    if (!name || !iconName) {
      res.status(400);
      throw new Error('Please fill in name and iconName fields.');
    }

    const categoryExists = await Category.findOne({ name });
    if (categoryExists) {
      res.status(400);
      throw new Error('Category already exists.');
    }

    const category = await Category.create({ name, iconName });
    res.status(201).json({ success: true, category });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create skills matching elements
 * @route   POST /api/admin/skills
 * @access  Private (Admin)
 */
export const addSkill = async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name) {
      res.status(400);
      throw new Error('Skill name is required.');
    }

    const skillExists = await Skill.findOne({ name: name.toLowerCase().trim() });
    if (skillExists) {
      res.status(400);
      throw new Error('Skill already exists.');
    }

    const skill = await Skill.create({ name: name.toLowerCase().trim() });
    res.status(201).json({ success: true, skill });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get flagged reports list
 * @route   GET /api/admin/reports
 * @access  Private (Admin)
 */
export const getReports = async (req, res, next) => {
  try {
    const reports = await Report.find()
      .populate('reporter', 'firstName lastName email')
      .populate({
        path: 'targetJob',
        populate: { path: 'company', select: 'name' },
      })
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: reports.length, reports });
  } catch (error) {
    next(error);
  }
};
