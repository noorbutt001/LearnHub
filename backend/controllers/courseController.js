const mongoose = require('mongoose');
const {
  Course,
  User,
  Enrollment,
  Lesson
} = require('../models');

const asyncHandler = require('../utils/asyncHandler');

// GET ALL COURSES
exports.getCourses = asyncHandler(async (req, res) => {
  const { category, search, level, instructor } = req.query;

  const filter = { isPublished: true };

  if (category) filter.category = category;
  if (level) filter.level = level;
  if (instructor) filter.instructor = instructor;

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { category: { $regex: search, $options: 'i' } }
    ];
  }

  const courses = await Course.find(filter)
    .populate('instructor', 'name email avatar')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: courses.length,
    courses
  });
});

// GET SINGLE COURSE
exports.getCourseById = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid course ID.'
    });
  }

  const course = await Course.findById(req.params.id)
    .populate('instructor', 'name email avatar bio');

  if (!course || (!course.isPublished &&
      (!req.user || (
        req.user.role !== 'admin' &&
        String(course.instructor._id) !== String(req.user._id)
      )))) {
    return res.status(404).json({
      success: false,
      message: 'Course not found.'
    });
  }

  res.status(200).json({
    success: true,
    course
  });
});

// CREATE COURSE
exports.createCourse = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    category,
    price,
    level,
    language,
    thumbnail,
    requirements,
    learningOutcomes,
    isPublished
  } = req.body;

  if (!title || !description || !category) {
    return res.status(400).json({
      success: false,
      message: 'Title, description and category are required.'
    });
  }

  const course = await Course.create({
    title,
    description,
    category,
    instructor: req.user._id,
    price: Number(price) || 0,
    level: level || 'Beginner',
    language: language || 'English',
    thumbnail: thumbnail || '',
    requirements: Array.isArray(requirements) ? requirements : [],
    learningOutcomes: Array.isArray(learningOutcomes)
      ? learningOutcomes
      : [],
    isPublished: isPublished === undefined
      ? true
      : isPublished === true || isPublished === 'true'
  });

  const populatedCourse = await Course.findById(course._id)
    .populate('instructor', 'name email avatar');

  res.status(201).json({
    success: true,
    message: 'Course created successfully.',
    course: populatedCourse
  });
});

// UPDATE COURSE
exports.updateCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);

  if (!course) {
    return res.status(404).json({
      success: false,
      message: 'Course not found.'
    });
  }

  if (
    req.user.role !== 'admin' &&
    String(course.instructor) !== String(req.user._id)
  ) {
    return res.status(403).json({
      success: false,
      message: 'You can only update your own courses.'
    });
  }

  const allowedFields = [
    'title',
    'description',
    'category',
    'price',
    'level',
    'language',
    'thumbnail',
    'requirements',
    'learningOutcomes',
    'isPublished'
  ];

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      course[field] = req.body[field];
    }
  });

  await course.save();

  const updatedCourse = await Course.findById(course._id)
    .populate('instructor', 'name email avatar');

  res.status(200).json({
    success: true,
    message: 'Course updated successfully.',
    course: updatedCourse
  });
});

// DELETE COURSE
exports.deleteCourse = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id);

  if (!course) {
    return res.status(404).json({
      success: false,
      message: 'Course not found.'
    });
  }

  if (
    req.user.role !== 'admin' &&
    String(course.instructor) !== String(req.user._id)
  ) {
    return res.status(403).json({
      success: false,
      message: 'You can only delete your own courses.'
    });
  }

  await Promise.all([
    Lesson.deleteMany({ course: course._id }),
    Enrollment.deleteMany({ course: course._id }),
    User.updateMany(
      { enrolledCourses: course._id },
      { $pull: { enrolledCourses: course._id } }
    )
  ]);

  await course.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Course deleted successfully.'
  });
});

// GET COURSES CREATED BY LOGGED-IN INSTRUCTOR
exports.getInstructorCourses = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'admin'
    ? {}
    : { instructor: req.user._id };

  const courses = await Course.find(filter)
    .populate('instructor', 'name email avatar')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: courses.length,
    courses
  });
});

// ENROLL IN COURSE
exports.enrollCourse = asyncHandler(async (req, res) => {
  if (req.user.role !== 'student') {
    return res.status(403).json({
      success: false,
      message: 'Only students can enroll in courses.'
    });
  }

  const course = await Course.findById(req.params.id);

  if (!course || !course.isPublished) {
    return res.status(404).json({
      success: false,
      message: 'Course not found.'
    });
  }

  const existingEnrollment = await Enrollment.findOne({
    student: req.user._id,
    course: course._id
  });

  if (existingEnrollment) {
    return res.status(409).json({
      success: false,
      message: 'You are already enrolled in this course.'
    });
  }

  await Enrollment.create({
    student: req.user._id,
    course: course._id
  });

  await Promise.all([
    Course.updateOne(
      { _id: course._id },
      {
        $addToSet: { students: req.user._id },
        $inc: { totalEnrollments: 1 }
      }
    ),
    User.updateOne(
      { _id: req.user._id },
      { $addToSet: { enrolledCourses: course._id } }
    )
  ]);

  res.status(201).json({
    success: true,
    message: 'You have successfully enrolled in this course.'
  });
});

// GET STUDENT ENROLLED COURSES
exports.getMyCourses = asyncHandler(async (req, res) => {
  const enrollments = await Enrollment.find({
    student: req.user._id,
    status: { $ne: 'cancelled' }
  })
    .populate({
      path: 'course',
      populate: {
        path: 'instructor',
        select: 'name email avatar'
      }
    })
    .sort({ enrolledAt: -1 });

  res.status(200).json({
    success: true,
    count: enrollments.length,
    enrollments,
    courses: enrollments
      .filter((item) => item.course)
      .map((item) => item.course)
  });
});