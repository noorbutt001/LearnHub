const express = require('express');

const router = express.Router();

const {
  createAnnouncement,
  getCourseAnnouncements,
  updateAnnouncement,
  deleteAnnouncement
} = require('../controllers/announcementController');

const requireAuth = require('../middleware/authMiddleware');
const requireInstructor = require('../middleware/instructorMiddleware');

router.use(requireAuth);

router.get('/course/:courseId', getCourseAnnouncements);

router.post('/', requireInstructor, createAnnouncement);

router.put('/:id', requireInstructor, updateAnnouncement);

router.delete('/:id', requireInstructor, deleteAnnouncement);

module.exports = router;