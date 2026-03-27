/**
 * User Controller
 * Handles user management operations (Admin only)
 */

const User = require('../models/User');
const { sendSuccess, sendError } = require('../utils/responseUtils');
const asyncHandler = require('../utils/asyncHandler');

/**
 * @desc    Get all users
 * @route   GET /api/users
 * @access  Private/Admin
 */
const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select('-password');

  return sendSuccess(
    res,
    'Users retrieved successfully',
    {
      count: users.length,
      users: users.map(user => user.getPublicProfile())
    }
  );
});

/**
 * @desc    Get user by ID
 * @route   GET /api/users/:id
 * @access  Private/Admin
 */
const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return sendError(res, 'User not found', 404);
  }

  return sendSuccess(
    res,
    'User retrieved successfully',
    { user: user.getPublicProfile() }
  );
});

/**
 * @desc    Update user (Admin only)
 * @route   PUT /api/users/:id
 * @access  Private/Admin
 */
const updateUser = asyncHandler(async (req, res) => {
  const { name, email, phone, role, isActive } = req.body;

  const user = await User.findById(req.params.id);

  if (!user) {
    return sendError(res, 'User not found', 404);
  }

  // Update fields
  if (name) user.name = name;
  if (email) user.email = email;
  if (phone) user.phone = phone;
  if (role) user.role = role;
  if (isActive !== undefined) user.isActive = isActive;

  await user.save();

  return sendSuccess(
    res,
    'User updated successfully',
    { user: user.getPublicProfile() }
  );
});

/**
 * @desc    Delete user
 * @route   DELETE /api/users/:id
 * @access  Private/Admin
 */
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return sendError(res, 'User not found', 404);
  }

  // Prevent admin from deleting themselves
  if (user._id.toString() === req.user.userId) {
    return sendError(res, 'Cannot delete your own account', 400);
  }

  await User.findByIdAndDelete(req.params.id);

  return sendSuccess(
    res,
    'User deleted successfully'
  );
});

/**
 * @desc    Toggle user active status
 * @route   PATCH /api/users/:id/toggle-status
 * @access  Private/Admin
 */
const toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return sendError(res, 'User not found', 404);
  }

  // Prevent admin from deactivating themselves
  if (user._id.toString() === req.user.userId) {
    return sendError(res, 'Cannot change your own status', 400);
  }

  user.isActive = !user.isActive;
  await user.save();

  return sendSuccess(
    res,
    `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
    { user: user.getPublicProfile() }
  );
});

module.exports = {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  toggleUserStatus
};
