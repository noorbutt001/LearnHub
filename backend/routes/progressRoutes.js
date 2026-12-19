const express = require('express');

const router = express.Router();

const {
  markLessonComplete,
  updateWatchTime,
  getCourseProgress,
  getInstructorCourseProgress
} = require('../controllers/progressController');

const requireAuth = require('../middleware/authMiddleware');
const requireStudent = require('../middleware/studentMiddleware');
const requireInstructor = require('../middleware/instructorMiddleware');

router.use(requireAuth);

router.post(
  '/course/:courseId/lesson/:lessonId/complete',
  requireStudent,
  markLessonComplete
);

router.put(
  '/course/:courseId/lesson/:lessonId/watch-time',
  requireStudent,
  updateWatchTime
);

router.get(
  '/course/:courseId',
  requireStudent,
  getCourseProgress
);

router.get(
  '/course/:courseId/students',
  requireInstructor,
  getInstructorCourseProgress
);

module.exports = router;