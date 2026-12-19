const mongoose = require('mongoose');

const {
  Review,
  Course,
  Enrollment
} = require('../models');

const asyncHandler = require('../utils/asyncHandler');

exports.createReview = asyncHandler(async (req, res) => {
  const { courseId, rating, comment } = req.body;

  if (!mongoose.Types.ObjectId.isValid(courseId)) {
    return res.status(400).json({
      success: false,
      message: 'A valid course ID is required.'
    });
  }

  const numericRating = Number(rating);

  if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
    return res.status(400).json({
      success: false,
      message: 'Rating must be a whole number between 1 and 5.'
    });
  }

  if (comment && comment.trim().length > 2000) {
    return res.status(400).json({
      success: false,
      message: 'Review cannot exceed 2000 characters.'
    });
  }

  const course = await Course.findById(courseId).select('_id');

  if (!course) {
    return res.status(404).json({
      success: false,
      message: 'Course not found.'
    });
  }

  const enrollment = await Enrollment.findOne({
    student: req.user._id,
    course: courseId,
    status: { $in: ['active', 'completed'] }
  });

  if (!enrollment) {
    return res.status(403).json({
      success: false,
      message: 'You must be enrolled in this course to review it.'
    });
  }

  const existingReview = await Review.findOne({
    course: courseId,
    student: req.user._id
  });

  if (existingReview) {
    return res.status(409).json({
      success: false,
      message: 'You have already reviewed this course. You can update your existing review.'
    });
  }

  const review = await Review.create({
    course: courseId,
    student: req.user._id,
    rating: numericRating,
    comment: comment ? comment.trim() : ''
  });

  await review.populate('student', 'name avatar');

  const aggregate = await Review.aggregate([
    { $match: { course: new mongoose.Types.ObjectId(courseId) } },
    {
      $group: {
        _id: '$course',
        averageRating: { $avg: '$rating' },
        totalReviews: { $sum: 1 }
      }
    }
  ]);

  return res.status(201).json({
    success: true,
    message: 'Review submitted successfully.',
    review,
    summary: aggregate[0] || {
      averageRating: numericRating,
      totalReviews: 1
    }
  });
});

exports.getCourseReviews = asyncHandler(async (req, res) => {
  const { courseId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(courseId)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid course ID.'
    });
  }

  const course = await Course.findById(courseId).select('_id');

  if (!course) {
    return res.status(404).json({
      success: false,
      message: 'Course not found.'
    });
  }

  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));

  const [reviews, total, aggregate] = await Promise.all([
    Review.find({ course: courseId })
      .populate('student', 'name avatar')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    Review.countDocuments({ course: courseId }),

    Review.aggregate([
      { $match: { course: new mongoose.Types.ObjectId(courseId) } },
      {
        $group: {
          _id: '$course',
          averageRating: { $avg: '$rating' },
          totalReviews: { $sum: 1 }
        }
      }
    ])
  ]);

  return res.status(200).json({
    success: true,
    reviews,
    summary: aggregate[0] || {
      averageRating: 0,
      totalReviews: 0
    },
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  });
});

exports.updateReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);

  if (!review) {
    return res.status(404).json({
      success: false,
      message: 'Review not found.'
    });
  }

  const isOwner =
    review.student.toString() === req.user._id.toString();

  if (!isOwner && req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'You can only update your own review.'
    });
  }

  const { rating, comment } = req.body;

  if (rating !== undefined) {
    const numericRating = Number(rating);

    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be a whole number between 1 and 5.'
      });
    }

    review.rating = numericRating;
  }

  if (comment !== undefined) {
    if (typeof comment !== 'string' || comment.trim().length > 2000) {
      return res.status(400).json({
        success: false,
        message: 'Review comment cannot exceed 2000 characters.'
      });
    }

    review.comment = comment.trim();
  }

  await review.save();

  return res.status(200).json({
    success: true,
    message: 'Review updated successfully.',
    review
  });
});

exports.deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);

  if (!review) {
    return res.status(404).json({
      success: false,
      message: 'Review not found.'
    });
  }

  const isOwner =
    review.student.toString() === req.user._id.toString();

  if (!isOwner && req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'You can only delete your own review.'
    });
  }

  await review.deleteOne();

  return res.status(200).json({
    success: true,
    message: 'Review deleted successfully.'
  });
});