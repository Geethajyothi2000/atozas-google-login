/**
 * Example: Using the built-in backend server
 * 
 * 1. Copy .env.example to .env and fill in your credentials
 * 2. Run: node example-server.js
 */

import { startAuthServer } from './src/backend/index.js';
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

console.log('Starting Auth Server...');
console.log('Make sure you have configured your .env file with SMTP and Google OAuth credentials');

// Start server
startAuthServer(
  {
    smtpConfig,
    googleClientId: process.env.GOOGLE_CLIENT_ID,
    googleClientSecret: process.env.GOOGLE_CLIENT_SECRET,
  },
  port
);

