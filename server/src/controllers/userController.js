const User = require('../models/User');

function formatUser(user) {
  return {
    id: user._id,
    username: user.username,
    fullName: user.fullName || '',
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt,
  };
}

/**
 * List all registered users (admin only).
 */
async function listUsers(req, res) {
  try {
    const users = await User.find({ username: { $exists: true, $ne: null } })
      .select('-passwordHash')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: users.length,
      data: users.map(formatUser),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Error fetching users',
      error: error.message,
    });
  }
}

/**
 * Create a new user or admin account (admin only).
 */
async function createUser(req, res) {
  try {
    const username = String(req.body.username || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const fullName = String(req.body.fullName || '').trim();
    const role = req.body.role === 'admin' ? 'admin' : 'user';

    if (!username || password.length < 4) {
      return res.status(400).json({
        success: false,
        message: 'Username and password (min 4 characters) are required',
      });
    }

    const existing = await User.findOne({ username });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'Username already exists',
      });
    }

    const passwordHash = await User.hashPassword(password);
    const created = await User.create({
      username,
      fullName,
      passwordHash,
      role,
      isActive: true,
    });

    return res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: formatUser(created),
    });
  } catch (error) {
    if (error && error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Username already exists',
        error: error.message,
      });
    }
    return res.status(500).json({
      success: false,
      message: error.message || 'Error creating user',
      error: error.message,
    });
  }
}

/**
 * Update role, active status, fullName, or password of an existing user (admin only).
 */
async function updateUser(req, res) {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    if (req.body.role !== undefined) {
      if (!['user', 'admin'].includes(req.body.role)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid role',
        });
      }
      user.role = req.body.role;
    }

    if (req.body.isActive !== undefined) {
      // Prevent admin from locking themselves out
      if (
        user._id.toString() === req.user._id.toString() &&
        req.body.isActive === false
      ) {
        return res.status(400).json({
          success: false,
          message: 'Cannot deactivate your own active admin account',
        });
      }
      user.isActive = Boolean(req.body.isActive);
    }

    if (req.body.fullName !== undefined) {
      user.fullName = String(req.body.fullName).trim();
    }

    if (req.body.password) {
      if (String(req.body.password).length < 4) {
        return res.status(400).json({
          success: false,
          message: 'Password must be at least 4 characters',
        });
      }
      user.passwordHash = await User.hashPassword(String(req.body.password));
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: formatUser(user),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Error updating user',
      error: error.message,
    });
  }
}

/**
 * Delete a user account (admin only).
 */
async function deleteUser(req, res) {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete your own active admin account',
      });
    }

    if (user.role === 'admin' && user.isActive) {
      const otherActiveAdmins = await User.countDocuments({
        _id: { $ne: user._id },
        role: 'admin',
        isActive: true,
      });
      if (otherActiveAdmins === 0) {
        return res.status(400).json({
          success: false,
          message: 'Cannot delete the last active admin account',
        });
      }
    }

    await User.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      success: true,
      message: 'User deleted successfully',
      data: formatUser(user),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Error deleting user',
      error: error.message,
    });
  }
}

module.exports = {
  listUsers,
  createUser,
  updateUser,
  deleteUser,
};
