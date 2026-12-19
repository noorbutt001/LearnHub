
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const asyncHandler = require('../utils/asyncHandler');

const generateToken = (userId) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured.');
  }

  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar,
  bio: user.bio
});

// REGISTER
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Name, email and password are required.'
    });
  }

  if (password.length < 8) {
    return res.status(400).json({
      success: false,
      message: 'Password must contain at least 8 characters.'
    });
  }

  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await User.findOne({
    email: normalizedEmail
  });

  if (existingUser) {
    return res.status(409).json({
      success: false,
      message: 'An account with this email already exists.'
    });
  }

  const allowedRole = ['student', 'instructor'].includes(role)
    ? role
    : 'student';

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: hashedPassword,
    role: allowedRole
  });

  const token = generateToken(user._id);

  return res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    token,
    user: publicUser(user)
  });
});

// LOGIN
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Email and password are required.'
    });
  }

  const user = await User.findOne({
    email: email.trim().toLowerCase()
  }).select('+password');

  if (!user || !user.isActive) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password.'
    });
  }

  const passwordMatches = await bcrypt.compare(
    password,
    user.password
  );

  if (!passwordMatches) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password.'
    });
  }

  const token = generateToken(user._id);

  return res.status(200).json({
    success: true,
    message: 'Login successful.',
    token,
    user: publicUser(user)
  });
});

// CURRENT LOGGED-IN USER
exports.getMe = asyncHandler(async (req, res) => {
  return res.status(200).json({
    success: true,
    user: publicUser(req.user)
  });
});

// UPDATE PROFILE
exports.updateProfile = asyncHandler(async (req, res) => {
  const userId = req.user._id || req.user.id;

  const user = await User.findById(userId).select('+password');

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User account not found.'
    });
  }

  const { name, email, bio, avatar, currentPassword, newPassword } =
    req.body;

  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim().length < 2 ||
        name.trim().length > 80) {
      return res.status(400).json({
        success: false,
        message: 'Name must contain 2 to 80 characters.'
      });
    }

    user.name = name.trim();
  }

  if (email !== undefined) {
    if (typeof email !== 'string' ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address.'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: user._id }
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'This email address is already in use.'
      });
    }

    user.email = normalizedEmail;
  }

  if (bio !== undefined) {
    if (typeof bio !== 'string' || bio.length > 500) {
      return res.status(400).json({
        success: false,
        message: 'Bio cannot exceed 500 characters.'
      });
    }

    user.bio = bio.trim();
  }

  if (avatar !== undefined) {
    if (typeof avatar !== 'string' || avatar.length > 2048) {
      return res.status(400).json({
        success: false,
        message: 'Invalid profile picture URL.'
      });
    }

    user.avatar = avatar.trim();
  }

  if (newPassword !== undefined && newPassword !== '') {
    if (!currentPassword) {
      return res.status(400).json({
        success: false,
        message: 'Enter your current password to change it.'
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'New password must contain at least 8 characters.'
      });
    }

    const passwordMatches = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!passwordMatches) {
      return res.status(400).json({
        success: false,
        message: 'Your current password is incorrect.'
      });
    }

    user.password = await bcrypt.hash(newPassword, 12);
  }

  await user.save();

  return res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    user: publicUser(user)
  });
});

module.exports = exports;
