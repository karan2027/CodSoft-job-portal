import User from '../models/User.js';
import OTP from '../models/OTP.js';
import Token from '../models/Token.js';
import { generateAccessToken, generateRefreshToken } from '../utils/generateToken.js';
import { sendOtp } from '../utils/sendOtp.js';
import jwt from 'jsonwebtoken';

// Cookie helper options
const getCookieOptions = () => {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  };
};

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
export const registerUser = async (req, res, next) => {
  try {
    const { email, password, role, firstName, lastName } = req.body;

    if (!email || !password || !firstName || !lastName) {
      res.status(400);
      throw new Error('Please fill in all required fields');
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      res.status(400);
      throw new Error('User already exists with this email address');
    }

    const user = await User.create({
      email,
      password,
      role: role || 'seeker',
      firstName,
      lastName,
      isVerified: false,
      status: 'pending',
    });

    // Send email verification OTP
    await sendOtp(user.email, 'email_verification');

    res.status(201).json({
      success: true,
      message: 'Registration successful. Verification code sent to email.',
      email: user.email,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Verify email using OTP
 * @route   POST /api/auth/verify-email
 * @access  Public
 */
export const verifyEmail = async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      res.status(400);
      throw new Error('Please provide email and verification code');
    }

    const otpRecord = await OTP.findOne({
      email,
      code: otp,
      purpose: 'email_verification',
    });

    if (!otpRecord) {
      res.status(400);
      throw new Error('Invalid or expired verification code');
    }

    if (otpRecord.expiresAt < new Date()) {
      await OTP.findByIdAndDelete(otpRecord._id);
      res.status(400);
      throw new Error('Verification code has expired');
    }

    const user = await User.findOne({ email });
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    user.isVerified = true;
    user.status = 'active';
    await user.save();

    // Clean up OTP record
    await OTP.findByIdAndDelete(otpRecord._id);

    // Issue tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Save refresh token to db
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await Token.create({ user: user._id, token: refreshToken, expiresAt });

    // Send refresh cookie
    res.cookie('refreshToken', refreshToken, getCookieOptions());

    res.status(200).json({
      success: true,
      accessToken,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
        avatarUrl: user.avatarUrl,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Login user & get tokens
 * @route   POST /api/auth/login
 * @access  Public
 */
export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400);
      throw new Error('Please enter email and password');
    }

    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      res.status(401);
      throw new Error('Invalid email or password');
    }

    if (!user.isVerified) {
      // Send verification code again if not verified
      await sendOtp(user.email, 'email_verification');
      return res.status(403).json({
        success: false,
        isVerified: false,
        message: 'Account not verified. A new verification code has been dispatched.',
      });
    }

    if (user.status === 'suspended') {
      res.status(403);
      throw new Error('This account has been suspended by the administrator.');
    }

    // Sign tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Store in token tracking database
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await Token.create({ user: user._id, token: refreshToken, expiresAt });

    // Send refresh cookie
    res.cookie('refreshToken', refreshToken, getCookieOptions());

    res.status(200).json({
      success: true,
      accessToken,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
        avatarUrl: user.avatarUrl,
        seekerProfile: user.seekerProfile,
        employerProfile: user.employerProfile,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Refresh access token (RTR)
 * @route   GET /api/auth/refresh
 * @access  Public
 */
export const refreshAccessToken = async (req, res, next) => {
  try {
    const cookies = req.cookies;
    if (!cookies || !cookies.refreshToken) {
      res.status(401);
      throw new Error('Access denied, no refresh token cookie provided');
    }

    const oldRefreshToken = cookies.refreshToken;

    // Clear old cookie
    res.clearCookie('refreshToken', getCookieOptions());

    // Verify token validity
    let decoded;
    try {
      decoded = jwt.verify(oldRefreshToken, process.env.JWT_REFRESH_SECRET || 'supersecretrefreshkey');
    } catch (err) {
      // Token is invalid/expired, delete from database
      await Token.findOneAndDelete({ token: oldRefreshToken });
      res.status(401);
      throw new Error('Refresh token expired or invalid');
    }

    // Look for refresh token in DB
    const tokenRecord = await Token.findOne({ token: oldRefreshToken });

    if (!tokenRecord) {
      // REUSE DETECTED: someone is trying to use a used/compromised refresh token!
      // Revoke all tokens for this user for security reasons.
      await Token.deleteMany({ user: decoded.id });
      res.status(403);
      throw new Error('Security Alert: Refresh token reuse detected. Re-authentication required.');
    }

    // Refresh token is valid. Generate new pair (RTR)
    const user = await User.findById(decoded.id);
    if (!user || user.status === 'suspended') {
      await Token.findByIdAndDelete(tokenRecord._id);
      res.status(401);
      throw new Error('User not found or suspended');
    }

    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);

    // Replace token record in db
    tokenRecord.token = newRefreshToken;
    tokenRecord.expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await tokenRecord.save();

    // Set new cookie
    res.cookie('refreshToken', newRefreshToken, getCookieOptions());

    res.status(200).json({
      success: true,
      accessToken: newAccessToken,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Logout user & revoke refresh token
 * @route   POST /api/auth/logout
 * @access  Private
 */
export const logoutUser = async (req, res, next) => {
  try {
    const cookies = req.cookies;
    if (cookies && cookies.refreshToken) {
      const refreshToken = cookies.refreshToken;
      await Token.findOneAndDelete({ token: refreshToken });
    }
    
    res.clearCookie('refreshToken', getCookieOptions());
    res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Forgot Password - request OTP
 * @route   POST /api/auth/forgot-password
 * @access  Public
 */
export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      res.status(400);
      throw new Error('Please provide your email address');
    }

    const user = await User.findOne({ email });
    if (!user) {
      res.status(404);
      throw new Error('No account found with this email address');
    }

    if (user.status === 'suspended') {
      res.status(403);
      throw new Error('This account has been suspended.');
    }

    // Send password reset OTP
    await sendOtp(user.email, 'password_reset');

    res.status(200).json({
      success: true,
      message: 'Password reset code has been sent to your email.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Reset Password using OTP
 * @route   POST /api/auth/reset-password
 * @access  Public
 */
export const resetPassword = async (req, res, next) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      res.status(400);
      throw new Error('Please fill in all fields (email, code, new password)');
    }

    if (newPassword.length < 6) {
      res.status(400);
      throw new Error('New password must be at least 6 characters');
    }

    const otpRecord = await OTP.findOne({
      email,
      code: otp,
      purpose: 'password_reset',
    });

    if (!otpRecord) {
      res.status(400);
      throw new Error('Invalid or expired verification code');
    }

    if (otpRecord.expiresAt < new Date()) {
      await OTP.findByIdAndDelete(otpRecord._id);
      res.status(400);
      throw new Error('Verification code has expired');
    }

    const user = await User.findOne({ email });
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    // Update password (triggers hashing in pre-save)
    user.password = newPassword;
    // In case user was pending and somehow requested reset, verify them
    if (!user.isVerified) {
      user.isVerified = true;
      user.status = 'active';
    }
    await user.save();

    // Revoke all tokens for this user for security
    await Token.deleteMany({ user: user._id });
    
    // Clean up OTP record
    await OTP.findByIdAndDelete(otpRecord._id);

    res.status(200).json({
      success: true,
      message: 'Password reset successful. You can now login with your new credentials.',
    });
  } catch (error) {
    next(error);
  }
};
