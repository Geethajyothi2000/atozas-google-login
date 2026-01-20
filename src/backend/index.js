import express from 'express';
import cors from 'cors';
import { createGoogleConfigRouter } from './routes/google-config.js';
import { createOTPRouter } from './routes/otp.js';
import { createGoogleAuthRouter } from './routes/google-auth.js';

/**
 * Create Express app with all authentication routes
 * @param {Object} options - Configuration options
 * @param {Object} options.smtpConfig - SMTP configuration
 * @param {string} options.smtpConfig.name - SMTP sender name
 * @param {string} options.smtpConfig.server - SMTP server
 * @param {number} options.smtpConfig.port - SMTP port
 * @param {boolean} options.smtpConfig.secure - SMTP secure flag
 * @param {string} options.smtpConfig.email - SMTP email
 * @param {string} options.smtpConfig.password - SMTP password
 * @param {string} options.googleClientId - Google OAuth Client ID
 * @param {string} options.googleClientSecret - Google OAuth Client Secret (optional)
 * @param {Object} options.otpStore - OTP storage implementation (default: in-memory Map)
 * @param {number} options.otpExpiryMinutes - OTP expiry time in minutes (default: 10)
 * @returns {express.Application} Express app instance
 */
export function createAuthServer(options = {}) {
  const app = express();
  
  // Middleware
  app.use(cors());
  app.use(express.json());

  // Extract options with defaults
  const {
    smtpConfig = {},
    googleClientId = process.env.GOOGLE_CLIENT_ID,
    googleClientSecret = process.env.GOOGLE_CLIENT_SECRET,
    otpStore = new Map(),
    otpExpiryMinutes = 10,
  } = options;

  // Routes
  app.use('/api/auth/google-config', createGoogleConfigRouter({ googleClientId }));
  app.use('/api/auth/otp', createOTPRouter({ smtpConfig, otpStore, otpExpiryMinutes }));
  app.use('/api/auth/google', createGoogleAuthRouter({ googleClientId, googleClientSecret }));

  return app;
}

/**
 * Start the authentication server
 * @param {Object} options - Same options as createAuthServer
 * @param {number} port - Server port (default: 3000)
 * @returns {http.Server} HTTP server instance
 */
export function startAuthServer(options = {}, port = 3000) {
  const app = createAuthServer(options);
  
  return app.listen(port, () => {
    console.log(`Auth server running on port ${port}`);
  });
}

// Export utilities
export { generateOTP } from './utils/otp.js';
export { createSMTPTransporter } from './utils/smtp.js';
export { createOTPStore } from './utils/store.js';

