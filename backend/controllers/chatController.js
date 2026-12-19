const mongoose = require('mongoose');
const { ChatMessage, Course, Enrollment } = require('../models');
const asyncHandler = require('../utils/asyncHandler');

const verifyCourseAccess = async (courseId, user) => {
  if (!mongoose.Types.ObjectId.isValid(courseId)) {
    return { allowed: false, status: 400, message: 'Invalid course ID.' };
  }

  const course = await Course.findById(courseId).select(
    'instructor students'
  );

  if (!course) {
    return { allowed: false, status: 404, message: 'Course not found.' };
  }

  const userId = user._id.toString();

  const isAdmin = user.role === 'admin';
  const isInstructor =
    user.role === 'instructor' &&
    course.instructor.toString() === userId;

  let isEnrolled = false;

  if (user.role === 'student') {
    const enrollment = await Enrollment.findOne({
      student: user._id,
      course: courseId,
      status: 'active'
    });

    isEnrolled = Boolean(enrollment);
  }

  return {
    allowed: isAdmin || isInstructor || isEnrolled,
    status: 403,
    message: 'You are not enrolled in or authorized to access this course chat.'
  };
};

exports.getMessages = asyncHandler(async (req, res) => {
  const access = await verifyCourseAccess(req.params.courseId, req.user);

  if (!access.allowed) {
    return res.status(access.status).json({
      success: false,
      message: access.message
    });
  }

  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
  const skip = (page - 1) * limit;

  const messages = await ChatMessage.find({
    course: req.params.courseId,
    isDeleted: false
  })
    .populate('sender', 'name avatar role')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  const total = await ChatMessage.countDocuments({
    course: req.params.courseId,
    isDeleted: false
  });

  return res.status(200).json({
    success: true,
    messages: messages.reverse(),
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  });
});

exports.sendMessage = asyncHandler(async (req, res) => {
  const { message } = req.body;
  const courseId = req.params.courseId;

  const access = await verifyCourseAccess(courseId, req.user);

  if (!access.allowed) {
    return res.status(access.status).json({
      success: false,
      message: access.message
    });
  }

  if (typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Message cannot be empty.'
    });
  }

  if (message.trim().length > 2000) {
    return res.status(400).json({
      success: false,
      message: 'Message cannot exceed 2000 characters.'
    });
  }

  const chatMessage = await ChatMessage.create({
    course: courseId,
    sender: req.user._id,
    message: message.trim(),
    messageType: 'text'
  });

  await chatMessage.populate('sender', 'name avatar role');

  return res.status(201).json({
    success: true,
    message: 'Message sent successfully.',
    chatMessage
  });
});

exports.deleteMessage = asyncHandler(async (req, res) => {
  const chatMessage = await ChatMessage.findById(req.params.messageId);

  if (!chatMessage) {
    return res.status(404).json({
      success: false,
      message: 'Message not found.'
    });
  }

  const access = await verifyCourseAccess(
    chatMessage.course.toString(),
    req.user
  );

  if (!access.allowed) {
    return res.status(access.status).json({
      success: false,
      message: access.message
    });
  }

  const isAdmin = req.user.role === 'admin';
  const isSender =
    chatMessage.sender.toString() === req.user._id.toString();

  if (!isAdmin && !isSender) {
    return res.status(403).json({
      success: false,
      message: 'You can only delete your own messages.'
    });
  }

  chatMessage.isDeleted = true;
  chatMessage.message = 'This message was deleted.';

  await chatMessage.save();

  return res.status(200).json({
    success: true,
    message: 'Message deleted successfully.'
  });
});