const jwt = require('jsonwebtoken');
const { JWT_SECRET, JWT_EXPIRES_IN } = require('../config/env');
const User = require('../models/User');

function signAccessToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      username: user.username,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

function serializeUser(user) {
  return {
    id: user._id,
    username: user.username,
    fullName: user.fullName || '',
    role: user.role,
    isActive: user.isActive,
  };
}

/**
 * Authenticate user credentials and return signed JWT + profile.
 */
async function login(req, res) {
  try {
    const username = String(req.body.username || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username and password are required',
      });
    }

    const user = await User.findOne({ username }).select('+passwordHash');
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password',
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username or password',
      });
    }

    const token = signAccessToken(user);

    return res.status(200).json({
      success: true,
      token,
      user: serializeUser(user),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Login failed',
      error: error.message,
    });
  }
}

/**
 * Return current authenticated user profile.
 */
async function me(req, res) {
  return res.status(200).json({
    success: true,
    user: serializeUser(req.user),
  });
}

module.exports = {
  login,
  me,
};
