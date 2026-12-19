const mongoose = require('mongoose');
const { LiveClass, Course, Enrollment } = require('../models');
const asyncHandler = require('../utils/asyncHandler');

const canManage = (course, user) =>
  user.role === 'admin' ||
  String(course.instructor) === String(user._id);

// CREATE LIVE CLASS
exports.createLiveClass = asyncHandler(async (req, res) => {
  const {
    course,
    title,
    description,
    meetingUrl,
    platform,
    scheduledAt,
    duration
  } = req.body;

  if (!mongoose.isValidObjectId(course)) {
    return res.status(400).json({
      success: false,
      message: 'A valid course ID is required.'
    });
  }

  if (!title || !meetingUrl || !scheduledAt) {
    return res.status(400).json({
      success: false,
      message: 'Title, meeting URL and scheduled date are required.'
    });
  }

  let parsedUrl;

  try {
    parsedUrl = new URL(meetingUrl);
  } catch {
    return res.status(400).json({
      success: false,
      message: 'Enter a valid meeting URL.'
    });
  }

  if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
    return res.status(400).json({
      success: false,
      message: 'Meeting URL must use HTTP or HTTPS.'
    });
  }

  const courseRecord = await Course.findById(course);

  if (!courseRecord) {
    return res.status(404).json({
      success: false,
      message: 'Course not found.'
    });
  }

  if (!canManage(courseRecord, req.user)) {
    return res.status(403).json({
      success: false,
      message: 'You can only schedule classes for your own courses.'
    });
  }

  const date = new Date(scheduledAt);

  if (Number.isNaN(date.getTime())) {
    return res.status(400).json({
      success: false,
      message: 'Invalid scheduled date.'
    });
  }

  const liveClass = await LiveClass.create({
    course: courseRecord._id,
    instructor: req.user._id,
    title,
    description: description || '',
    meetingUrl,
    platform: platform || 'Other',
    scheduledAt: date,
    duration: Math.max(1, Number(duration) || 60)
  });

  res.status(201).json({
    success: true,
    message: 'Live class scheduled successfully.',
    liveClass
  });
});

// GET LIVE CLASSES FOR A COURSE
exports.getCourseLiveClasses = asyncHandler(async (req, res) => {
  const { courseId } = req.params;

  if (!mongoose.isValidObjectId(courseId)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid course ID.'
    });
  }

  const course = await Course.findById(courseId);

  if (!course) {
    return res.status(404).json({
      success: false,
      message: 'Course not found.'
    });
  }

  const owner = canManage(course, req.user);

  if (!owner) {
    if (req.user.role !== 'student') {
      return res.status(403).json({
        success: false,
        message: 'You cannot view these live classes.'
      });
    }

    const enrollment = await Enrollment.findOne({
      student: req.user._id,
      course: course._id,
      status: { $ne: 'cancelled' }
    });

    if (!enrollment) {
      return res.status(403).json({
        success: false,
        message: 'Enroll in this course to view its live classes.'
      });
    }
  }

  const liveClasses = await LiveClass.find({
    course: course._id,
    ...(owner ? {} : { status: { $ne: 'cancelled' } })
  })
    .populate('instructor', 'name avatar')
    .sort({ scheduledAt: 1 });

  res.status(200).json({
    success: true,
    count: liveClasses.length,
    liveClasses
  });
});

// UPDATE LIVE CLASS
exports.updateLiveClass = asyncHandler(async (req, res) => {
  const liveClass = await LiveClass.findById(req.params.id);

  if (!liveClass) {
    return res.status(404).json({
      success: false,
      message: 'Live class not found.'
    });
  }

  const course = await Course.findById(liveClass.course);

  if (!course || !canManage(course, req.user)) {
    return res.status(403).json({
      success: false,
      message: 'You cannot update this live class.'
    });
  }

  const allowedFields = [
    'title',
    'description',
    'meetingUrl',
    'platform',
    'scheduledAt',
    'duration',
    'status'
  ];

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      liveClass[field] = req.body[field];
    }
  });

  if (req.body.meetingUrl !== undefined) {
    try {
      const url = new URL(req.body.meetingUrl);

      if (!['http:', 'https:'].includes(url.protocol)) {
        throw new Error('Invalid protocol');
      }
    } catch {
      return res.status(400).json({
        success: false,
        message: 'Enter a valid meeting URL.'
      });
    }
  }

  await liveClass.save();

  res.status(200).json({
    success: true,
    message: 'Live class updated successfully.',
    liveClass
  });
});

// CANCEL LIVE CLASS
exports.deleteLiveClass = asyncHandler(async (req, res) => {
  const liveClass = await LiveClass.findById(req.params.id);

  if (!liveClass) {
    return res.status(404).json({
      success: false,
      message: 'Live class not found.'
    });
  }

  const course = await Course.findById(liveClass.course);

  if (!course || !canManage(course, req.user)) {
    return res.status(403).json({
      success: false,
      message: 'You cannot cancel this live class.'
    });
  }

  liveClass.status = 'cancelled';
  await liveClass.save();

  res.status(200).json({
    success: true,
    message: 'Live class cancelled successfully.'
  });
});

// STUDENT JOINS LIVE CLASS
exports.joinLiveClass = asyncHandler(async (req, res) => {
  const liveClass = await LiveClass.findById(req.params.id);

  if (!liveClass || liveClass.status === 'cancelled') {
    return res.status(404).json({
      success: false,
      message: 'Live class not found or cancelled.'
    });
  }

  const course = await Course.findById(liveClass.course);

  if (!course) {
    return res.status(404).json({
      success: false,
      message: 'Course not found.'
    });
  }

  const isInstructor = canManage(course, req.user);

  if (!isInstructor) {
    if (req.user.role !== 'student') {
      return res.status(403).json({
        success: false,
        message: 'You cannot join this live class.'
      });
    }

    const enrollment = await Enrollment.findOne({
      student: req.user._id,
      course: course._id,
      status: { $ne: 'cancelled' }
    });

    if (!enrollment) {
      return res.status(403).json({
        success: false,
        message: 'Enroll in this course before joining.'
      });
    }

    await LiveClass.updateOne(
      { _id: liveClass._id },
      { $addToSet: { attendees: req.user._id } }
    );
  }

  res.status(200).json({
    success: true,
    message: 'You can join the live class.',
    meetingUrl: liveClass.meetingUrl
  });
});