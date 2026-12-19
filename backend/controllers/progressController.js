const mongoose = require('mongoose');

const {
  Progress,
  Enrollment,
  Lesson,
  Course
} = require('../models');

const asyncHandler = require('../utils/asyncHandler');

exports.markLessonComplete = asyncHandler(async (req, res) => {
  const { courseId, lessonId } = req.params;

  if (
    !mongoose.Types.ObjectId.isValid(courseId) ||
    !mongoose.Types.ObjectId.isValid(lessonId)
  ) {
    return res.status(400).json({
      success: false,
      message: 'Invalid course or lesson ID.'
    });
  }

  const [course, lesson, enrollment] = await Promise.all([
    Course.findById(courseId).select('_id'),
    Lesson.findOne({
      _id: lessonId,
      course: courseId
    }).select('_id'),
    Enrollment.findOne({
      student: req.user._id,
      course: courseId,
      status: 'active'
    })
  ]);

  if (!course || !lesson) {
    return res.status(404).json({
      success: false,
      message: 'Course or lesson not found.'
    });
  }

  if (!enrollment) {
    return res.status(403).json({
      success: false,
      message: 'You must be enrolled in this course.'
    });
  }

  let progress = await Progress.findOne({
    student: req.user._id,
    lesson: lessonId
  });

  if (!progress) {
    progress = await Progress.create({
      student: req.user._id,
      course: courseId,
      lesson: lessonId,
      isCompleted: true,
      completedAt: new Date()
    });
  } else {
    progress.isCompleted = true;
    progress.completedAt = new Date();
    await progress.save();
  }

  const completedLessonIds = await Progress.find({
    student: req.user._id,
    course: courseId,
    isCompleted: true
  }).distinct('lesson');

  const totalLessons = await Lesson.countDocuments({
    course: courseId,
    isPublished: true
  });

  const completedCount = await Lesson.countDocuments({
    course: courseId,
    isPublished: true,
    _id: { $in: completedLessonIds }
  });

  const percentage = totalLessons
    ? Math.round((completedCount / totalLessons) * 100)
    : 0;

  enrollment.completedLessons = completedLessonIds;
  enrollment.progress = percentage;
  enrollment.lastAccessedAt = new Date();

  if (percentage === 100 && totalLessons > 0) {
    enrollment.status = 'completed';
  }

  await enrollment.save();

  return res.status(200).json({
    success: true,
    message: 'Lesson marked as completed.',
    progress,
    courseProgress: {
      completedLessons: completedCount,
      totalLessons,
      percentage
    }
  });
});

exports.updateWatchTime = asyncHandler(async (req, res) => {
  const { courseId, lessonId } = req.params;
  const watchedSeconds = Number(req.body.watchedSeconds);

  if (
    !mongoose.Types.ObjectId.isValid(courseId) ||
    !mongoose.Types.ObjectId.isValid(lessonId)
  ) {
    return res.status(400).json({
      success: false,
      message: 'Invalid course or lesson ID.'
    });
  }

  if (!Number.isFinite(watchedSeconds) || watchedSeconds < 0) {
    return res.status(400).json({
      success: false,
      message: 'Watched time must be a valid non-negative number.'
    });
  }

  const lesson = await Lesson.findOne({
    _id: lessonId,
    course: courseId
  }).select('_id duration');

  if (!lesson) {
    return res.status(404).json({
      success: false,
      message: 'Lesson not found.'
    });
  }

  const enrollment = await Enrollment.findOne({
    student: req.user._id,
    course: courseId,
    status: 'active'
  });

  if (!enrollment) {
    return res.status(403).json({
      success: false,
      message: 'You must be enrolled in this course.'
    });
  }

  const safeWatchTime = lesson.duration > 0
    ? Math.min(watchedSeconds, lesson.duration * 60)
    : watchedSeconds;

  const progress = await Progress.findOneAndUpdate(
    {
      student: req.user._id,
      course: courseId,
      lesson: lessonId
    },
    {
      $max: { watchedSeconds: safeWatchTime }
    },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
      runValidators: true
    }
  );

  enrollment.lastAccessedAt = new Date();
  await enrollment.save();

  return res.status(200).json({
    success: true,
    message: 'Watch progress updated.',
    progress
  });
});

exports.getCourseProgress = asyncHandler(async (req, res) => {
  const { courseId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(courseId)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid course ID.'
    });
  }

  const enrollment = await Enrollment.findOne({
    student: req.user._id,
    course: courseId
  });

  if (!enrollment) {
    return res.status(403).json({
      success: false,
      message: 'You are not enrolled in this course.'
    });
  }

  const progressRecords = await Progress.find({
    student: req.user._id,
    course: courseId
  }).populate('lesson', 'title order duration');

  const totalLessons = await Lesson.countDocuments({
    course: courseId,
    isPublished: true
  });

  const completedLessons = progressRecords.filter(
    (record) => record.isCompleted
  ).length;

  return res.status(200).json({
    success: true,
    progress: {
      percentage: enrollment.progress || 0,
      completedLessons,
      totalLessons,
      records: progressRecords
    }
  });
});

exports.getInstructorCourseProgress = asyncHandler(async (req, res) => {
  const { courseId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(courseId)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid course ID.'
    });
  }

  const course = await Course.findById(courseId).select('instructor title');

  if (!course) {
    return res.status(404).json({
      success: false,
      message: 'Course not found.'
    });
  }

  const isOwner =
    course.instructor.toString() === req.user._id.toString();

  if (!isOwner && req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'You cannot view progress for this course.'
    });
  }

  const enrollments = await Enrollment.find({
    course: courseId,
    status: { $in: ['active', 'completed'] }
  })
    .populate('student', 'name email avatar')
    .sort({ lastAccessedAt: -1 });

  return res.status(200).json({
    success: true,
    course: {
      id: course._id,
      title: course.title
    },
    students: enrollments.map((enrollment) => ({
      student: enrollment.student,
      progress: enrollment.progress || 0,
      completedLessons: enrollment.completedLessons.length,
      enrolledAt: enrollment.enrolledAt,
      lastAccessedAt: enrollment.lastAccessedAt,
      status: enrollment.status
    }))
  });
});