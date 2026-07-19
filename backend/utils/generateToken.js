import jwt from 'jsonwebtoken';

export const generateAccessToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role, isVerified: user.isVerified },
    process.env.JWT_ACCESS_SECRET || 'supersecretaccesskey',
    { expiresIn: process.env.JWT_ACCESS_EXPIRY || '15m' }
  );
};

export const generateRefreshToken = (user) => {
  return jwt.sign(
    { id: user._id },
    process.env.JWT_REFRESH_SECRET || 'supersecretrefreshkey',
    { expiresIn: process.env.JWT_REFRESH_EXPIRY || '7d' }
  );
};
