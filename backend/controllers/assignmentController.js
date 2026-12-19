const mongoose = require('mongoose');
const {
  Assignment,
  Course,
  Enrollment
} = require('../models');

const { cloudinary } = require('../config/cloudinary');
const asyncHandler = require('../utils/asyncHandler');

const canManage = (course, user) =>
  user.role === 'admin' ||
  String(course.instructor) === String(user._id);

// CREATE ASSIGNMENT
exports.createAssignment = asyncHandler(async (req, res) => {
  const {
    course,
    title,
    description,
    dueDate,
    totalMarks
  } = req.body;

  if (!mongoose.isValidObjectId(course)) {
    return res.status(400).json({
      success: false,
      message: 'A valid course ID is required.'
    });
  }

  if (!title || !description || !dueDate) {
    return res.status(400).json({
      success: false,
      message: 'Title, description and due date are required.'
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
      message: 'You can only create assignments for your own courses.'
    });
  }

  const parsedDueDate = new Date(dueDate);

  if (Number.isNaN(parsedDueDate.getTime())) {
    return res.status(400).json({
      success: false,
      message: 'Invalid due date.'
    });
  }

  const attachment = req.file
    ? {
        attachmentUrl: req.file.path,
        attachmentPublicId: req.file.filename || ''
      }
    : {};

  const assignment = await Assignment.create({
    course: courseRecord._id,
    instructor: req.user._id,
    title,
    description,
    dueDate: parsedDueDate,
    totalMarks: Math.max(1, Number(totalMarks) || 100),
    ...attachment
  });

  res.status(201).json({
    success: true,
    message: 'Assignment created successfully.',
    assignment
  });
});

// GET COURSE ASSIGNMENTS
exports.getCourseAssignments = asyncHandler(async (req, res) => {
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
        message: 'You cannot view these assignments.'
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
        message: 'Enroll in this course to view assignments.'
      });
    }
  }

  const assignments = await Assignment.find({
    course: course._id,
    ...(owner ? {} : { isPublished: true })
  })
    .select(owner ? '' : '-submissions')
    .sort({ dueDate: 1 });

  res.status(200).json({
    success: true,
    count: assignments.length,
    assignments
  });
});

// STUDENT SUBMITS ASSIGNMENT
exports.submitAssignment = asyncHandler(async (req, res) => {
  if (req.user.role !== 'student') {
    return res.status(403).json({
      success: false,
      message: 'Only students can submit assignments.'
    });
  }

  const { text } = req.body;

  if ((!text || !text.trim()) && !req.file) {
    return res.status(400).json({
      success: false,
      message: 'Enter submission text or upload a file.'
    });
  }

  const assignment = await Assignment.findById(req.params.id);

  if (!assignment || !assignment.isPublished) {
    return res.status(404).json({
      success: false,
      message: 'Assignment not found.'
    });
  }

  const enrollment = await Enrollment.findOne({
    student: req.user._id,
    course: assignment.course,
    status: { $ne: 'cancelled' }
  });

  if (!enrollment) {
    return res.status(403).json({
      success: false,
      message: 'You must be enrolled in this course.'
    });
  }

  const existing = assignment.submissions.find(
    (item) => String(item.student) === String(req.user._id)
  );

  if (existing && existing.marks !== null) {
    return res.status(409).json({
      success: false,
      message: 'This assignment has already been graded.'
    });
  }

  const isLate = new Date() > assignment.dueDate;

  const submissionData = {
    text: text ? text.trim() : '',
    submittedAt: new Date(),
    status: isLate ? 'late' : 'submitted'
  };

  if (req.file) {
    submissionData.fileUrl = req.file.path;
    submissionData.filePublicId = req.file.filename || '';
  }

  if (existing) {
    if (existing.filePublicId) {
      await cloudinary.uploader.destroy(existing.filePublicId, {
        resource_type: 'raw'
      });
    }

    Object.assign(existing, submissionData);
  } else {
    assignment.submissions.push({
      student: req.user._id,
      ...submissionData
    });
  }

  await assignment.save();

  res.status(200).json({
    success: true,
    message: 'Assignment submitted successfully.',
    submission: assignment.submissions.find(
      (item) => String(item.student) === String(req.user._id)
    )
  });
});

// INSTRUCTOR VIEWS SUBMISSIONS
exports.getAssignmentSubmissions = asyncHandler(async (req, res) => {
  const assignment = await Assignment.findById(req.params.id)
    .populate('submissions.student', 'name email avatar');

  if (!assignment) {
    return res.status(404).json({
      success: false,
      message: 'Assignment not found.'
    });
  }

  const course = await Course.findById(assignment.course);

  if (!course || !canManage(course, req.user)) {
    return res.status(403).json({
      success: false,
      message: 'You cannot view these submissions.'
    });
  }

  res.status(200).json({
    success: true,
    count: assignment.submissions.length,
    submissions: assignment.submissions
  });
});

// INSTRUCTOR GRADES SUBMISSION
exports.gradeSubmission = asyncHandler(async (req, res) => {
  const { marks, feedback } = req.body;

  const assignment = await Assignment.findById(req.params.id);

  if (!assignment) {
    return res.status(404).json({
      success: false,
      message: 'Assignment not found.'
    });
  }

  const course = await Course.findById(assignment.course);

  if (!course || !canManage(course, req.user)) {
    return res.status(403).json({
      success: false,
      message: 'You cannot grade this assignment.'
    });
  }

  const numericMarks = Number(marks);

  if (
    marks === undefined ||
    !Number.isFinite(numericMarks) ||
    numericMarks < 0 ||
    numericMarks > assignment.totalMarks
  ) {
    return res.status(400).json({
      success: false,
      message: `Marks must be between 0 and ${assignment.totalMarks}.`
    });
  }

  const submission = assignment.submissions.id(req.params.submissionId);

  if (!submission) {
    return res.status(404).json({
      success: false,
      message: 'Submission not found.'
    });
  }

  submission.marks = numericMarks;
  submission.feedback = feedback || '';
  submission.status = 'graded';
  submission.gradedAt = new Date();

  await assignment.save();

  res.status(200).json({
    success: true,
    message: 'Submission graded successfully.',
    submission
  });
});

// STUDENT VIEWS OWN SUBMISSIONS AND GRADES
exports.getMySubmissions = asyncHandler(async (req, res) => {
  const assignments = await Assignment.find({
    'submissions.student': req.user._id
  })
    .select('title course dueDate totalMarks submissions')
    .populate('course', 'title');

  const results = assignments.map((assignment) => {
    const submission = assignment.submissions.find(
      (item) => String(item.student) === String(req.user._id)
    );

    return {
      assignmentId: assignment._id,
      title: assignment.title,
      course: assignment.course,
      dueDate: assignment.dueDate,
      totalMarks: assignment.totalMarks,
      submission
    };
  });

  res.status(200).json({
    success: true,
    count: results.length,
    submissions: results
  });
});

// DELETE ASSIGNMENT
exports.deleteAssignment = asyncHandler(async (req, res) => {
  const assignment = await Assignment.findById(req.params.id);

  if (!assignment) {
    return res.status(404).json({
      success: false,
      message: 'Assignment not found.'
    });
  }

  const course = await Course.findById(assignment.course);

  if (!course || !canManage(course, req.user)) {
    return res.status(403).json({
      success: false,
      message: 'You cannot delete this assignment.'
    });
  }

  if (assignment.attachmentPublicId) {
    await cloudinary.uploader.destroy(assignment.attachmentPublicId, {
      resource_type: 'raw'
    });
  }

  for (const submission of assignment.submissions) {
    if (submission.filePublicId) {
      await cloudinary.uploader.destroy(submission.filePublicId, {
        resource_type: 'raw'
      });
    }
  }

  await assignment.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Assignment deleted successfully.'
  });
});