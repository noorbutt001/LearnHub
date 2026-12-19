const mongoose = require('mongoose');

const { Notification } = require('../models');
const asyncHandler = require('../utils/asyncHandler');

exports.getMyNotifications = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));

  const filter = {
    recipient: req.user._id
  };

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(filter)
      .populate('sender', 'name avatar')
      .populate('course', 'title')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),

    Notification.countDocuments(filter),

    Notification.countDocuments({
      ...filter,
      isRead: false
    })
  ]);

  return res.status(200).json({
    success: true,
    notifications,
    unreadCount,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  });
});

exports.markNotificationRead = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid notification ID.'
    });
  }

  const notification = await Notification.findOneAndUpdate(
    {
      _id: req.params.id,
      recipient: req.user._id
    },
    {
      isRead: true
    },
    {
      new: true,
      runValidators: true
    }
  );

  if (!notification) {
    return res.status(404).json({
      success: false,
      message: 'Notification not found.'
    });
  }

  return res.status(200).json({
    success: true,
    message: 'Notification marked as read.',
    notification
  });
});

exports.markAllNotificationsRead = asyncHandler(async (req, res) => {
  const result = await Notification.updateMany(
    {
      recipient: req.user._id,
      isRead: false
    },
    {
      $set: { isRead: true }
    }
  );

  return res.status(200).json({
    success: true,
    message: 'All notifications marked as read.',
    modifiedCount: result.modifiedCount
  });
});

exports.deleteNotification = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid notification ID.'
    });
  }

  const notification = await Notification.findOneAndDelete({
    _id: req.params.id,
    recipient: req.user._id
  });

  if (!notification) {
    return res.status(404).json({
      success: false,
      message: 'Notification not found.'
    });
  }

  return res.status(200).json({
    success: true,
    message: 'Notification deleted successfully.'
  });
});