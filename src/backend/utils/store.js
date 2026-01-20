/**
 * Create an OTP store
 * In production, use Redis or a database instead of in-memory Map
 * @param {Object} options - Store options
 * @returns {Map} OTP store instance
 */
export function createOTPStore(options = {}) {
  // For production, implement Redis or database storage
  // This is a simple in-memory implementation
  return new Map();
}

/**
 * Clean expired OTPs from store
 * @param {Map} store - OTP store
 */
export function cleanExpiredOTPs(store) {
  const now = Date.now();
  for (const [email, data] of store.entries()) {
    if (now > data.expiresAt) {
      store.delete(email);
    }
  }
}

