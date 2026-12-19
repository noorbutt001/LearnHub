const express = require('express');

const router = express.Router();

const {
  createReview,
  getCourseReviews,
  updateReview,
  deleteReview
} = require('../controllers/reviewController');

const requireAuth = require('../middleware/authMiddleware');
const requireStudent = require('../middleware/studentMiddleware');

router.get('/course/:courseId', getCourseReviews);

router.post('/', requireAuth, requireStudent, createReview);

router.put('/:id', requireAuth, updateReview);

router.delete('/:id', requireAuth, deleteReview);

module.exports = router;