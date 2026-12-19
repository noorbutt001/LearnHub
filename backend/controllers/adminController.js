const mongoose = require('mongoose');

const {
  User,
  Course,
  Enrollment,
  Lesson,
  Assignment,
  LiveClass,
  Review
} = require('../models');

const asyncHandler = require('../utils/asyncHandler');

exports.getAdminDashboard = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    totalStudents,
    totalInstructors,
    totalCourses,
    publishedCourses,
    totalEnrollments,
    totalLessons,
    totalAssignments,
    totalLiveClasses,
    totalReviews,
    recentUsers,
    recentCourses
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ role: 'instructor' }),
    Course.countDocuments(),
    Course.countDocuments({ isPublished: true }),
    Enrollment.countDocuments(),
    Lesson.countDocuments(),
    Assignment.countDocuments(),
    LiveClass.countDocuments(),
    Review.countDocuments(),

    User.find()
      .select('name email role isActive createdAt')
      .sort({ createdAt: -1 })
      .limit(8),

    Course.find()
      .populate('instructor', 'name email')
      .select('title category isPublished totalEnrollments createdAt instructor')
      .sort({ createdAt: -1 })
      .limit(8)
  ]);

  return res.status(200).json({
    success: true,
    statistics: {
      totalUsers,
      totalStudents,
      totalInstructors,
      totalCourses,
      publishedCourses,
      unpublishedCourses: totalCourses - publishedCourses,
      totalEnrollments,
      totalLessons,
      totalAssignments,
      totalLiveClasses,
      totalReviews
    },
    recentUsers,
    recentCourses
  });
});

exports.getAllUsers = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const search = String(req.query.search || '').trim();
  const role = String(req.query.role || '').trim();
  const status = String(req.query.status || '').trim();

  const filter = {};

  if (['student', 'instructor', 'admin'].includes(role)) {
    filter.role = role;
  }

  if (status === 'active') filter.isActive = true;
  if (status === 'inactive') filter.isActive = false;

  if (search) {
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    filter.$or = [
      { name: { $regex: escapedSearch, $options: 'i' } },
      { email: { $regex: escapedSearch, $options: 'i' } }
    ];
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select('name email role avatar bio isActive createdAt')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    User.countDocuments(filter)
  ]);

  return res.status(200).json({
    success: true,
    users,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  });
});

exports.updateUser = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid user ID.'
    });
  }

  if (id === req.user._id.toString()) {
    return res.status(400).json({
      success: false,
      message: 'You cannot modify your own admin account here.'
    });
  }

  const user = await User.findById(id);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found.'
    });
  }

  const { role, isActive } = req.body;

  if (role !== undefined) {
    if (!['student', 'instructor', 'admin'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user role.'
      });
    }

    user.role = role;
  }

  if (isActive !== undefined) {
    user.isActive = isActive === true || isActive === 'true';
  }

  await user.save();

  return res.status(200).json({
    success: true,
    message: 'User updated successfully.',
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive
    }
  });
});

exports.getAllCourses = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const search = String(req.query.search || '').trim();

  const filter = {};

  if (search) {
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    filter.$or = [
      { title: { $regex: escapedSearch, $options: 'i' } },
      { category: { $regex: escapedSearch, $options: 'i' } }
    ];
  }

  const [courses, total] = await Promise.all([
    Course.find(filter)
      .populate('instructor', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    Course.countDocuments(filter)
  ]);

  return res.status(200).json({
    success: true,
    courses,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  });
});

exports.updateCourseStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid course ID.'
    });
  }

  const course = await Course.findById(id);

  if (!course) {
    return res.status(404).json({
      success: false,
      message: 'Course not found.'
    });
  }

  const { isPublished } = req.body;

  if (typeof isPublished !== 'boolean') {
    return res.status(400).json({
      success: false,
      message: 'isPublished must be true or false.'
    });
  }

  course.isPublished = isPublished;
  await course.save();

  return res.status(200).json({
    success: true,
    message: isPublished
      ? 'Course published successfully.'
      : 'Course unpublished successfully.',
    course
  });
});