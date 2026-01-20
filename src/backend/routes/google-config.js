import express from 'express';

/**
 * Create Google OAuth configuration router
 * @param {Object} options
 * @param {string} options.googleClientId - Google OAuth Client ID
 * @returns {express.Router}
 */
export function createGoogleConfigRouter({ googleClientId }) {
  const router = express.Router();

  router.get('/', (req, res) => {
    const clientId = googleClientId || process.env.GOOGLE_CLIENT_ID;

    if (!clientId) {
      return res.status(500).json({
        error: 'Google Client ID not configured',
        message: 'Please set GOOGLE_CLIENT_ID environment variable or provide it in options',
      });
    }

    res.json({ clientId });
  });

  return router;
}

