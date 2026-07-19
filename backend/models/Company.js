import mongoose from 'mongoose';

const CompanySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Company name is required'],
      unique: true,
      trim: true,
      index: true,
    },
    logoUrl: {
      type: String,
      required: [true, 'Company logo is required'],
    },
    logoPublicId: {
      type: String,
      required: [true, 'Company logo public ID is required'],
    },
    websiteUrl: {
      type: String,
      required: [true, 'Website URL is required'],
    },
    industry: {
      type: String,
      required: [true, 'Industry is required'],
      trim: true,
    },
    size: {
      type: String,
      enum: ['1-10', '11-50', '51-200', '201-500', '500+'],
      required: true,
    },
    foundedYear: {
      type: Number,
      min: [1800, 'Founded year cannot be before 1800'],
      max: [new Date().getFullYear(), 'Founded year cannot be in the future'],
    },
    headquarters: {
      type: String,
      required: [true, 'Headquarters is required'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      minlength: [50, 'Description must be at least 50 characters'],
    },
    isVerified: {
      type: Boolean,
      default: false,
      index: true,
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

const Company = mongoose.model('Company', CompanySchema);
export default Company;
