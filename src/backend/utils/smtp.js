import nodemailer from 'nodemailer';

/**
 * Create SMTP transporter
 * @param {Object} smtpConfig - SMTP configuration
 * @param {string} smtpConfig.server - SMTP server (default: from env SMTP_SERVER)
 * @param {number} smtpConfig.port - SMTP port (default: from env SMTP_PORT)
 * @param {boolean} smtpConfig.secure - SMTP secure flag (default: from env SMTP_SECURE)
 * @param {string} smtpConfig.email - SMTP email (default: from env SMTP_EMAIL)
 * @param {string} smtpConfig.password - SMTP password (default: from env SMTP_EMAIL_PASSWORD)
 * @returns {nodemailer.Transporter} Nodemailer transporter
 */
export function createSMTPTransporter(smtpConfig = {}) {
  const config = {
    host: smtpConfig.server || process.env.SMTP_SERVER || 'smtp.gmail.com',
    port: parseInt(smtpConfig.port || process.env.SMTP_PORT || '587'),
    secure: (smtpConfig.secure || process.env.SMTP_SECURE) === 'true' || 
            (smtpConfig.secure || process.env.SMTP_SECURE) === true,
    auth: {
      user: smtpConfig.email || process.env.SMTP_EMAIL,
      pass: smtpConfig.password || process.env.SMTP_EMAIL_PASSWORD,
    },
  };

  if (!config.auth.user || !config.auth.pass) {
    throw new Error('SMTP email and password must be configured');
  }

  return nodemailer.createTransport(config);
}

