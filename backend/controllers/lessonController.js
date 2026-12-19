const mongoose = require('mongoose');
const {
  Lesson,
  Course,
  Enrollment
} = require('../models');

const { cloudinary } = require('../config/cloudinary');
const asyncHandler = require('../utils/asyncHandler');

const getUploadedFiles = (files, field) => files?.[field] || [];

const isValidVideoUrl = (url) => {
  try {
    const parsed = new URL(url);
    return ['http:', 'https:'].includes(parsed.protocol);
  } catch {
    return false;
  }
};

const canManageCourse = (course, user) => {
  return (
    user.role === 'admin' ||
    String(course.instructor) === String(user._id)
  );
};

// CREATE LESSON
exports.createLesson = asyncHandler(async (req, res) => {
  const {
    course,
    title,
    description,
    category,
    videoType,
    videoUrl,
    order,
    duration
  } = req.body;

  if (!mongoose.isValidObjectId(course)) {
    return res.status(400).json({
      success: false,
      message: 'A valid course ID is required.'
    });
  }

  const courseRecord = await Course.findById(course);

  if (!courseRecord) {
    return res.status(404).json({
      success: false,
      message: 'Course not found.'
    });
  }

  if (!canManageCourse(courseRecord, req.user)) {
    return res.status(403).json({
      success: false,
      message: 'You can only add lessons to your own courses.'
    });
  }

  if (!title || title.trim().length < 3) {
    return res.status(400).json({
      success: false,
      message: 'Lesson title must contain at least 3 characters.'
    });
  }

  const selectedVideoType = videoType || 'upload';
  const videoFiles = getUploadedFiles(req.files, 'video');
  const noteFiles = getUploadedFiles(req.files, 'notes');

  let finalVideoUrl = '';
  let videoPublicId = '';

  if (selectedVideoType === 'upload') {
    if (!videoFiles.length) {
      return res.status(400).json({
        success: false,
        message: 'Please upload a video file.'
      });
    }

    finalVideoUrl = videoFiles[0].path;
    videoPublicId = videoFiles[0].filename || '';
  } else if (
    selectedVideoType === 'youtube' ||
    selectedVideoType === 'external'
  ) {
    if (!videoUrl || !isValidVideoUrl(videoUrl)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid video URL.'
      });
    }

    finalVideoUrl = videoUrl.trim();
  } else {
    return res.status(400).json({
      success: false,
      message: 'Invalid video type.'
    });
  }

  const notes = noteFiles.map((file) => ({
    title: file.originalname,
    fileUrl: file.path,
    publicId: file.filename || ''
  }));

  const lesson = await Lesson.create({
    course: courseRecord._id,
    instructor: req.user._id,
    title: title.trim(),
    description: description || '',
    category: category || 'General',
    videoType: selectedVideoType,
    videoUrl: finalVideoUrl,
    videoPublicId,
    notes,
    order: Math.max(1, Number(order) || 1),
    duration: Math.max(0, Number(duration) || 0)
  });

  res.status(201).json({
    success: true,
    message: 'Lesson created successfully.',
    lesson
  });
});

// GET LESSONS FOR A COURSE
exports.getCourseLessons = asyncHandler(async (req, res) => {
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

  const isOwner = canManageCourse(course, req.user);

  if (!isOwner && req.user.role !== 'admin') {
    if (req.user.role !== 'student') {
      return res.status(403).json({
        success: false,
        message: 'You are not allowed to view these lessons.'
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
        message: 'Enroll in this course to access its lessons.'
      });
    }
  }

  const filter = { course: course._id };

  if (!isOwner && req.user.role !== 'admin') {
    filter.isPublished = true;
  }

  const lessons = await Lesson.find(filter)
    .sort({ order: 1, createdAt: 1 });

  res.status(200).json({
    success: true,
    count: lessons.length,
    lessons
  });
});

// UPDATE LESSON
exports.updateLesson = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid lesson ID.'
    });
  }

  const lesson = await Lesson.findById(req.params.id);

  if (!lesson) {
    return res.status(404).json({
      success: false,
      message: 'Lesson not found.'
    });
  }

  const course = await Course.findById(lesson.course);

  if (!course || !canManageCourse(course, req.user)) {
    return res.status(403).json({
      success: false,
      message: 'You cannot update this lesson.'
    });
  }

  const {
    title,
    description,
    category,
    videoType,
    videoUrl,
    order,
    duration,
    isPublished
  } = req.body;

  if (title !== undefined) lesson.title = title.trim();
  if (description !== undefined) lesson.description = description;
  if (category !== undefined) lesson.category = category;
  if (order !== undefined) lesson.order = Math.max(1, Number(order) || 1);
  if (duration !== undefined) lesson.duration = Math.max(0, Number(duration) || 0);

  if (isPublished !== undefined) {
    lesson.isPublished = isPublished === true || isPublished === 'true';
  }

  const videoFiles = getUploadedFiles(req.files, 'video');
  const noteFiles = getUploadedFiles(req.files, 'notes');

  if (videoType !== undefined || videoFiles.length || videoUrl !== undefined) {
    const selectedType = videoType || lesson.videoType;

    if (selectedType === 'upload') {
      if (videoFiles.length) {
        if (lesson.videoPublicId) {
          await cloudinary.uploader.destroy(
            lesson.videoPublicId,
            { resource_type: 'video' }
          );
        }

        lesson.videoUrl = videoFiles[0].path;
        lesson.videoPublicId = videoFiles[0].filename || '';
      } else if (lesson.videoType !== 'upload') {
        return res.status(400).json({
          success: false,
          message: 'Upload a video file when changing to uploaded video.'
        });
      }
    } else if (['youtube', 'external'].includes(selectedType)) {
      if (!videoUrl || !isValidVideoUrl(videoUrl)) {
        return res.status(400).json({
          success: false,
          message: 'Provide a valid video URL.'
        });
      }

      if (lesson.videoPublicId) {
        await cloudinary.uploader.destroy(
          lesson.videoPublicId,
          { resource_type: 'video' }
        );
      }

      lesson.videoUrl = videoUrl.trim();
      lesson.videoPublicId = '';
    } else {
      return res.status(400).json({
        success: false,
        message: 'Invalid video type.'
      });
    }

    lesson.videoType = selectedType;
  }

  if (noteFiles.length) {
    const newNotes = noteFiles.map((file) => ({
      title: file.originalname,
      fileUrl: file.path,
      publicId: file.filename || ''
    }));

    lesson.notes.push(...newNotes);
  }

  await lesson.save();

  res.status(200).json({
    success: true,
    message: 'Lesson updated successfully.',
    lesson
  });
});

// DELETE LESSON
exports.deleteLesson = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid lesson ID.'
    });
  }

  const lesson = await Lesson.findById(req.params.id);

  if (!lesson) {
    return res.status(404).json({
      success: false,
      message: 'Lesson not found.'
    });
  }

  const course = await Course.findById(lesson.course);

  if (!course || !canManageCourse(course, req.user)) {
    return res.status(403).json({
      success: false,
      message: 'You cannot delete this lesson.'
    });
  }

  if (lesson.videoPublicId) {
    await cloudinary.uploader.destroy(
      lesson.videoPublicId,
      { resource_type: 'video' }
    );
  }

  for (const note of lesson.notes) {
    if (note.publicId) {
      await cloudinary.uploader.destroy(
        note.publicId,
        { resource_type: 'raw' }
      );
    }
  }

  await lesson.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Lesson deleted successfully.'
  });
});