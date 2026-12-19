const express = require('express');

const router = express.Router();

const {
  getMyNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification
} = require('../controllers/notificationController');

const requireAuth = require('../middleware/authMiddleware');

router.use(requireAuth);

router.get('/', getMyNotifications);

router.put('/read-all', markAllNotificationsRead);

router.put('/:id/read', markNotificationRead);

router.delete('/:id', deleteNotification);

module.exports = router;