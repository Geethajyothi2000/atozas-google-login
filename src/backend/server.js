#!/usr/bin/env node

/**
 * Standalone server script
 * Run with: node src/backend/server.js
 * Or: npm run server
 */

import { startAuthServer } from './index.js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const port = process.env.PORT || 3000;

// SMTP Configuration from environment
const smtpConfig = {
  name: process.env.SMTP_NAME,
  server: process.env.SMTP_SERVER,
  port: process.env.SMTP_PORT,
  secure: process.env.SMTP_SECURE,
  email: process.env.SMTP_EMAIL,
  password: process.env.SMTP_EMAIL_PASSWORD,
};

// Start server
startAuthServer(
  {
    smtpConfig,
    googleClientId: process.env.GOOGLE_CLIENT_ID,
    googleClientSecret: process.env.GOOGLE_CLIENT_SECRET,
  },
  port
);

