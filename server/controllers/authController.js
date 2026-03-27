/**
 * Authentication Controller
 * Handles user registration, login, and profile management
 */

const User = require('../models/User');
const { generateAuthResponse } = require('../utils/jwtUtils');
const { sendSuccess, sendError } = require('../utils/responseUtils');
const asyncHandler = require('../utils/asyncHandler');

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  // Check if user already exists
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    return sendError(res, 'User already exists with this email', 409);
  }

  // Create new user
  const user = await User.create({
    name,
    email,
    password,
    phone
  });

  // Generate token and send response
  const authData = generateAuthResponse(user);

  return sendSuccess(
    res,
    'User registered successfully',
    authData,
    201
  );
});

/**
 * @desc    Login user
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Find user and include password for comparison
  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    return sendError(res, 'Invalid email or password', 401);
  }

  // Check if user is active
  if (!user.isActive) {
    return sendError(res, 'Account is deactivated. Please contact support.', 403);
  }

  // Compare password
  const isPasswordValid = await user.comparePassword(password);

  if (!isPasswordValid) {
    return sendError(res, 'Invalid email or password', 401);
  }

  // Update last login
  await user.updateLastLogin();

  // Generate token and send response
  const authData = generateAuthResponse(user);

  return sendSuccess(
    res,
    'Login successful',
    authData
  );
});

/**
 * @desc    Get current user profile
 * @route   GET /api/auth/profile
 * @access  Private
 */
const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.userId);

  if (!user) {
    return sendError(res, 'User not found', 404);
  }

  return sendSuccess(
    res,
    'Profile retrieved successfully',
    { user: user.getPublicProfile() }
  );
});

/**
 * @desc    Update user profile
 * @route   PUT /api/auth/profile
 * @access  Private
 */
const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  const userId = req.user.userId;

  // Find user
  const user = await User.findById(userId);

  if (!user) {
    return sendError(res, 'User not found', 404);
  }

  // Update fields
  if (name) user.name = name;
  if (phone) user.phone = phone;

  await user.save();

  return sendSuccess(
    res,
    'Profile updated successfully',
    { user: user.getPublicProfile() }
  );
});

/**
 * @desc    Change user password
 * @route   PUT /api/auth/change-password
 * @access  Private
 */
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const userId = req.user.userId;

  // Find user with password
  const user = await User.findById(userId).select('+password');

  if (!user) {
    return sendError(res, 'User not found', 404);
  }

  // Verify current password
  const isPasswordValid = await user.comparePassword(currentPassword);

  if (!isPasswordValid) {
    return sendError(res, 'Current password is incorrect', 400);
  }

  // Update password
  user.password = newPassword;
  await user.save();

  return sendSuccess(
    res,
    'Password changed successfully'
  );
});

/**
 * @desc    Logout user (client-side token removal)
 * @route   POST /api/auth/logout
 * @access  Private
 */
const logout = asyncHandler(async (req, res) => {
  // Token is handled client-side, but we can add server-side logic here
  // like blacklisting tokens if needed

  return sendSuccess(
    res,
    'Logout successful'
  );
});

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword,
  logout
};
