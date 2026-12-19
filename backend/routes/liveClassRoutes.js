const express = require('express');
const router = express.Router();

const {
  createLiveClass,
  getCourseLiveClasses,
  updateLiveClass,
  deleteLiveClass,
  joinLiveClass
} = require('../controllers/liveClassController');

const requireAuth = require('../middleware/authMiddleware');
const requireInstructor = require('../middleware/instructorMiddleware');
const requireStudent = require('../middleware/studentMiddleware');

router.use(requireAuth);

router.get('/course/:courseId', getCourseLiveClasses);

router.post(
  '/',
  requireInstructor,
  createLiveClass
);

router.put(
  '/:id',
  requireInstructor,
  updateLiveClass
);

router.delete(
  '/:id',
  requireInstructor,
  deleteLiveClass
);

router.post(
  '/:id/join',
  requireStudent,
  joinLiveClass
);

module.exports = router;