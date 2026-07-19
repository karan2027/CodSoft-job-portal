import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

let isEmailConfigured = false;
let transporter = null;

if (
  process.env.SMTP_HOST &&
  process.env.SMTP_PORT &&
  process.env.SMTP_USER &&
  process.env.SMTP_PASS &&
  process.env.SMTP_USER !== 'your_smtp_user'
) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT),
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
  isEmailConfigured = true;
} else {
  console.warn('WARNING: SMTP email service not configured. Emails/OTPs will log directly to the server console.');
}

export { transporter, isEmailConfigured };
