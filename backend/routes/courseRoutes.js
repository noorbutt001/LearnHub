const express = require('express');
const router = express.Router();

const {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  getInstructorCourses,
  enrollCourse,
  getMyCourses
} = require('../controllers/courseController');

const requireAuth = require('../middleware/authMiddleware');
const requireInstructor = require('../middleware/instructorMiddleware');
const requireStudent = require('../middleware/studentMiddleware');

// Public course catalogue
router.get('/', getCourses);

// Student enrolled courses
router.get('/my-courses', requireAuth, requireStudent, getMyCourses);

// Instructor and admin courses
router.get(
  '/instructor/my-courses',
  requireAuth,
  requireInstructor,
  getInstructorCourses
);

// Create course
router.post(
  '/',
  requireAuth,
  requireInstructor,
  createCourse
);

// Enroll in a course
router.post(
  '/:id/enroll',
  requireAuth,
  requireStudent,
  enrollCourse
);

// Get one course
router.get('/:id', getCourseById);

// Update course
router.put(
  '/:id',
  requireAuth,
  requireInstructor,
  updateCourse
);

// Delete course
router.delete(
  '/:id',
  requireAuth,
  requireInstructor,
  deleteCourse
);

module.exports = router;