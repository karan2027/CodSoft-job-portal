import OTP from '../models/OTP.js';
import { transporter, isEmailConfigured } from '../config/nodemailer.js';

export const sendOtp = async (email, purpose) => {
  // Generate 6-digit numeric OTP
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  
  // Set expiry to 10 minutes from now
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  // Remove any previous OTPs for same email and purpose
  await OTP.deleteMany({ email, purpose });

  // Save new OTP record
  await OTP.create({ email, code, purpose, expiresAt });

  const mailOptions = {
    from: process.env.EMAIL_FROM || 'JobBoard Pro <noreply@jobboardpro.com>',
    to: email,
    subject: `JobBoard Pro - OTP for ${purpose === 'email_verification' ? 'Email Verification' : 'Password Reset'}`,
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 8px; max-width: 500px;">
        <h2 style="color: #2563eb; margin-top: 0;">JobBoard Pro</h2>
        <p>You requested an OTP verification code. Here is your code:</p>
        <div style="font-size: 32px; font-weight: bold; letter-spacing: 4px; color: #2563eb; margin: 20px 0; font-family: monospace;">${code}</div>
        <p>This code will expire in 10 minutes. If you did not request this, you can ignore this email.</p>
        <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="font-size: 12px; color: #777;">&copy; ${new Date().getFullYear()} JobBoard Pro. All rights reserved.</p>
      </div>
    `,
  };

  if (isEmailConfigured && transporter) {
    try {
      await transporter.sendMail(mailOptions);
      console.log(`Verification OTP sent to email: ${email}`);
    } catch (error) {
      console.error(`Failed to send email: ${error.message}`);
      // Fallback logging
      console.log(`[FALLBACK] OTP for ${email} (${purpose}): ${code}`);
    }
  } else {
    // Print directly to console for local testing
    console.log(`\n========================================`);
    console.log(`[DEV MODE] OTP SENT TO: ${email}`);
    console.log(`PURPOSE: ${purpose}`);
    console.log(`CODE: ${code}`);
    console.log(`========================================\n`);
  }

  return code;
};
