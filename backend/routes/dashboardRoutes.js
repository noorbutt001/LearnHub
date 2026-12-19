const express = require('express');

const router = express.Router();

const {
  getInstructorDashboard,
  getStudentDashboard
} = require('../controllers/dashboardController');

const requireAuth = require('../middleware/authMiddleware');
const requireInstructor = require('../middleware/instructorMiddleware');
const requireStudent = require('../middleware/studentMiddleware');

router.use(requireAuth);

router.get(
  '/instructor',
  requireInstructor,
  getInstructorDashboard
);

router.get(
  '/student',
  requireStudent,
  getStudentDashboard
);

module.exports = router;