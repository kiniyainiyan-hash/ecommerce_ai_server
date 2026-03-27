/**
 * JWT Utility Functions
 * Handles token generation and verification
 */

const jwt = require('jsonwebtoken');

/**
 * Generate JWT Token
 * @param {Object} payload - Data to encode in token
 * @returns {string} - Signed JWT token
 */
const generateToken = (payload) => {
  return jwt.sign(
    payload,
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRE || '7d'
    }
  );
};

/**
 * Verify JWT Token
 * @param {string} token - JWT token to verify
 * @returns {Object|null} - Decoded token payload or null if invalid
 */
const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return null;
  }
};

/**
 * Generate token response object
 * @param {Object} user - User document
 * @returns {Object} - Token and user data
 */
const generateAuthResponse = (user) => {
  const token = generateToken({
    userId: user._id,
    email: user.email,
    role: user.role
  });

  return {
    token,
    user: user.getPublicProfile()
  };
};

module.exports = {
  generateToken,
  verifyToken,
  generateAuthResponse
};
