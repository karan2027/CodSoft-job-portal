import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const UserSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please fill a valid email address'],
      index: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
    },
    role: {
      type: String,
      enum: ['seeker', 'employer', 'admin'],
      default: 'seeker',
      required: true,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ['active', 'suspended', 'pending'],
      default: 'pending',
    },
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true,
    },
    avatarUrl: {
      type: String,
      default: 'https://cdn-icons-png.flaticon.com/512/149/149071.png',
    },
    seekerProfile: {
      title: { type: String, trim: true },
      resumeUrl: { type: String },
      resumePublicId: { type: String },
      portfolioUrl: { type: String },
      githubUrl: { type: String },
      linkedinUrl: { type: String },
      skills: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Skill' }],
      experience: [
        {
          jobTitle: { type: String, required: true },
          companyName: { type: String, required: true },
          startDate: { type: Date, required: true },
          endDate: { type: Date },
          isCurrent: { type: Boolean, default: false },
          description: { type: String },
        },
      ],
      education: [
        {
          degree: { type: String, required: true },
          institution: { type: String, required: true },
          fieldOfStudy: { type: String },
          startYear: { type: Number, required: true },
          endYear: { type: Number },
        },
      ],
      bio: { type: String, maxlength: 500 },
    },
    employerProfile: {
      company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company' },
      designation: { type: String, trim: true },
      contactNumber: { type: String },
    },
  },
  {
    timestamps: true,
  }
);

// Encrypt password before saving
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// Compare password utility method
UserSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model('User', UserSchema);
export default User;
