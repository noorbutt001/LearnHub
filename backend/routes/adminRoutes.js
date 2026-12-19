const express = require('express');

const router = express.Router();

const {
  getAdminDashboard,
  getAllUsers,
  updateUser,
  getAllCourses,
  updateCourseStatus
} = require('../controllers/adminController');

const requireAuth = require('../middleware/authMiddleware');
const requireAdmin = require('../middleware/adminMiddleware');

router.use(requireAuth, requireAdmin);

router.get('/dashboard', getAdminDashboard);

router.get('/users', getAllUsers);

router.put('/users/:id', updateUser);

router.get('/courses', getAllCourses);

router.put('/courses/:id/status', updateCourseStatus);

module.exports = router;