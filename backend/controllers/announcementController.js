const mongoose = require('mongoose');

const {
  Announcement,
  Course,
  Enrollment,
  Notification
} = require('../models');

const asyncHandler = require('../utils/asyncHandler');

const verifyInstructorAccess = async (courseId, user) => {
  if (!mongoose.Types.ObjectId.isValid(courseId)) {
    return { allowed: false, status: 400, message: 'Invalid course ID.' };
  }

  const course = await Course.findById(courseId).select('instructor');

  if (!course) {
    return { allowed: false, status: 404, message: 'Course not found.' };
  }

  const isOwner = course.instructor.toString() === user._id.toString();
  const isAdmin = user.role === 'admin';

  return {
    allowed: isOwner || isAdmin,
    status: 403,
    message: 'You are not authorized to manage announcements for this course.'
  };
};

exports.createAnnouncement = asyncHandler(async (req, res) => {
  const { courseId, title, message, isPinned } = req.body;

  if (!title || !message || !courseId) {
    return res.status(400).json({
      success: false,
      message: 'Course, title and message are required.'
    });
  }

  const access = await verifyInstructorAccess(courseId, req.user);

  if (!access.allowed) {
    return res.status(access.status).json({
      success: false,
      message: access.message
    });
  }

  if (title.trim().length > 150 || message.trim().length > 5000) {
    return res.status(400).json({
      success: false,
      message: 'Title or message exceeds the allowed length.'
    });
  }

  const announcement = await Announcement.create({
    course: courseId,
    instructor: req.user._id,
    title: title.trim(),
    message: message.trim(),
    isPinned: Boolean(isPinned),
    isPublished: true
  });

  const enrollments = await Enrollment.find({
    course: courseId,
    status: 'active'
  }).select('student');

  if (enrollments.length) {
    await Notification.insertMany(
      enrollments.map((enrollment) => ({
        recipient: enrollment.student,
        sender: req.user._id,
        course: courseId,
        title: `New announcement: ${title.trim()}`,
        message: message.trim().slice(0, 500),
        type: 'announcement',
        link: `/courses/${courseId}`
      }))
    );
  }

  await announcement.populate('instructor', 'name avatar');

  return res.status(201).json({
    success: true,
    message: 'Announcement published successfully.',
    announcement
  });
});

exports.getCourseAnnouncements = asyncHandler(async (req, res) => {
  const courseId = req.params.courseId;

  if (!mongoose.Types.ObjectId.isValid(courseId)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid course ID.'
    });
  }

  const course = await Course.findById(courseId).select('instructor');

  if (!course) {
    return res.status(404).json({
      success: false,
      message: 'Course not found.'
    });
  }

  const isOwner =
    course.instructor.toString() === req.user._id.toString();

  const isAdmin = req.user.role === 'admin';

  let isEnrolled = false;

  if (req.user.role === 'student') {
    isEnrolled = Boolean(
      await Enrollment.exists({
        student: req.user._id,
        course: courseId,
        status: 'active'
      })
    );
  }

  if (!isOwner && !isAdmin && !isEnrolled) {
    return res.status(403).json({
      success: false,
      message: 'You do not have access to these announcements.'
    });
  }

  const announcements = await Announcement.find({
    course: courseId,
    ...(isOwner || isAdmin ? {} : { isPublished: true })
  })
    .populate('instructor', 'name avatar')
    .sort({ isPinned: -1, createdAt: -1 });

  return res.status(200).json({
    success: true,
    announcements
  });
});

exports.updateAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await Announcement.findById(req.params.id);

  if (!announcement) {
    return res.status(404).json({
      success: false,
      message: 'Announcement not found.'
    });
  }

  const access = await verifyInstructorAccess(
    announcement.course.toString(),
    req.user
  );

  if (!access.allowed) {
    return res.status(access.status).json({
      success: false,
      message: access.message
    });
  }

  const { title, message, isPinned, isPublished } = req.body;

  if (title !== undefined) {
    if (typeof title !== 'string' || !title.trim() || title.trim().length > 150) {
      return res.status(400).json({
        success: false,
        message: 'Title must contain 1 to 150 characters.'
      });
    }

    announcement.title = title.trim();
  }

  if (message !== undefined) {
    if (typeof message !== 'string' || !message.trim() || message.trim().length > 5000) {
      return res.status(400).json({
        success: false,
        message: 'Message must contain 1 to 5000 characters.'
      });
    }

    announcement.message = message.trim();
  }

  if (isPinned !== undefined) {
    announcement.isPinned = isPinned === true || isPinned === 'true';
  }

  if (isPublished !== undefined) {
    announcement.isPublished =
      isPublished === true || isPublished === 'true';
  }

  await announcement.save();

  return res.status(200).json({
    success: true,
    message: 'Announcement updated successfully.',
    announcement
  });
});

exports.deleteAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await Announcement.findById(req.params.id);

  if (!announcement) {
    return res.status(404).json({
      success: false,
      message: 'Announcement not found.'
    });
  }

  const access = await verifyInstructorAccess(
    announcement.course.toString(),
    req.user
  );

  if (!access.allowed) {
    return res.status(access.status).json({
      success: false,
      message: access.message
    });
  }

  await announcement.deleteOne();

  return res.status(200).json({
    success: true,
    message: 'Announcement deleted successfully.'
  });
});