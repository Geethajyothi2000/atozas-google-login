import express from 'express';
import { generateOTP } from '../utils/otp.js';
import { createSMTPTransporter } from '../utils/smtp.js';

/**
 * Create OTP router
 * @param {Object} options
 * @param {Object} options.smtpConfig - SMTP configuration
 * @param {Object} options.otpStore - OTP storage (Map or similar)
 * @param {number} options.otpExpiryMinutes - OTP expiry time in minutes
 * @returns {express.Router}
 */
export function createOTPRouter({ smtpConfig, otpStore, otpExpiryMinutes = 10 }) {
  const router = express.Router();

  // Create SMTP transporter
  const transporter = createSMTPTransporter(smtpConfig);

  // Send OTP endpoint
  router.post('/send', async (req, res) => {
    try {
      const { email } = req.body;

      if (!email) {
        return res.status(400).json({ error: 'Email is required' });
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ error: 'Invalid email format' });
      }

      // Generate 6-digit OTP
      const otp = generateOTP(6);
      const expiresAt = Date.now() + otpExpiryMinutes * 60 * 1000;

      // Store OTP
      otpStore.set(email, { otp, expiresAt });

      // Send OTP via Email
      const mailOptions = {
        from: `"${smtpConfig.name || process.env.SMTP_NAME || 'AtoZ Auth'}" <${smtpConfig.email || process.env.SMTP_EMAIL}>`,
        to: email,
        subject: 'Your OTP Verification Code',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h2 style="color: #333;">OTP Verification Code</h2>
            <p style="color: #666; font-size: 16px;">Your OTP code is:</p>
            <div style="background-color: #f4f4f4; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 5px; margin: 20px 0; border-radius: 8px;">
              ${otp}
            </div>
            <p style="color: #666; font-size: 14px;">This code will expire in ${otpExpiryMinutes} minutes.</p>
            <p style="color: #999; font-size: 12px; margin-top: 20px;">If you didn't request this code, please ignore this email.</p>
          </div>
        `,
      };

      await transporter.sendMail(mailOptions);

      res.json({
        success: true,
        message: 'OTP sent successfully',
      });
    } catch (error) {
      console.error('Error sending OTP:', error);
      res.status(500).json({
        error: 'Failed to send OTP',
        message: error.message,
      });
    }
  });

  // Verify OTP endpoint
  router.post('/verify', async (req, res) => {
    try {
      const { email, otp } = req.body;

      if (!email || !otp) {
        return res.status(400).json({ error: 'Email and OTP are required' });
      }

      const storedData = otpStore.get(email);

      if (!storedData) {
        return res.status(400).json({ error: 'OTP not found or expired' });
      }

      if (Date.now() > storedData.expiresAt) {
        otpStore.delete(email);
        return res.status(400).json({ error: 'OTP has expired' });
      }

      if (storedData.otp !== otp) {
        return res.status(400).json({ error: 'Invalid OTP' });
      }

      // OTP is valid - remove it
      otpStore.delete(email);

      // Generate auth token (simple implementation - use JWT in production)
      const authToken = `token_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      res.json({
        success: true,
        message: 'OTP verified successfully',
        token: authToken,
        user: {
          email: email,
        },
      });
    } catch (error) {
      console.error('Error verifying OTP:', error);
      res.status(500).json({
        error: 'Failed to verify OTP',
        message: error.message,
      });
    }
  });

  return router;
}

