import Company from '../models/Company.js';
import Job from '../models/Job.js';
import { uploadFile, deleteFile } from '../services/cloudinaryService.js';

/**
 * @desc    Register a new company profile
 * @route   POST /api/companies
 * @access  Private (Employer)
 */
export const registerCompany = async (req, res, next) => {
  try {
    const { name, websiteUrl, industry, size, foundedYear, headquarters, description } = req.body;

    if (!name || !websiteUrl || !industry || !size || !headquarters || !description) {
      res.status(400);
      throw new Error('Please fill in all required company fields');
    }

    const companyExists = await Company.findOne({ name });
    if (companyExists) {
      res.status(400);
      throw new Error('A company with this name is already registered');
    }

    if (!req.file) {
      res.status(400);
      throw new Error('Please upload a company logo');
    }

    // Upload logo to cloud or local
    const uploadResult = await uploadFile(req.file.buffer, req.file.originalname, 'companies_logos');

    const company = await Company.create({
      name,
      websiteUrl,
      industry,
      size,
      foundedYear: foundedYear ? Number(foundedYear) : undefined,
      headquarters,
      description,
      logoUrl: uploadResult.url,
      logoPublicId: uploadResult.publicId,
      owner: req.user._id,
      isVerified: false,
    });

    res.status(201).json({
      success: true,
      company,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update company profile details
 * @route   PUT /api/companies/:id
 * @access  Private (Employer/Admin)
 */
export const updateCompany = async (req, res, next) => {
  try {
    let company = await Company.findById(req.params.id);
    if (!company) {
      res.status(404);
      throw new Error('Company profile not found');
    }

    // Verify owner or admin status
    if (company.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(403);
      throw new Error('Not authorized to update this company profile');
    }

    const { name, websiteUrl, industry, size, foundedYear, headquarters, description } = req.body;
    const updateData = { name, websiteUrl, industry, size, foundedYear: foundedYear ? Number(foundedYear) : undefined, headquarters, description };

    // Replace logo file if a new file is uploaded
    if (req.file) {
      if (company.logoPublicId) {
        await deleteFile(company.logoPublicId);
      }
      const uploadResult = await uploadFile(req.file.buffer, req.file.originalname, 'companies_logos');
      updateData.logoUrl = uploadResult.url;
      updateData.logoPublicId = uploadResult.publicId;
    }

    company = await Company.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      company,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all verified companies
 * @route   GET /api/companies
 * @access  Public
 */
export const getCompanies = async (req, res, next) => {
  try {
    const companies = await Company.find({ isVerified: true });
    res.status(200).json({
      success: true,
      count: companies.length,
      companies,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get company profile by ID
 * @route   GET /api/companies/:id
 * @access  Public
 */
export const getCompanyById = async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      res.status(404);
      throw new Error('Company profile not found');
    }

    // Fetch jobs associated with company
    const jobs = await Job.find({ company: company._id, status: 'active' }).populate('category', 'name');

    res.status(200).json({
      success: true,
      company,
      jobs,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get companies owned by logged in employer
 * @route   GET /api/companies/employer/my-companies
 * @access  Private (Employer)
 */
export const getMyCompanies = async (req, res, next) => {
  try {
    const companies = await Company.find({ owner: req.user._id });
    res.status(200).json({
      success: true,
      count: companies.length,
      companies,
    });
  } catch (error) {
    next(error);
  }
};
