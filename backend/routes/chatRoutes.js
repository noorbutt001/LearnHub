const express = require('express');

const router = express.Router();

const {
  getMessages,
  sendMessage,
  deleteMessage
} = require('../controllers/chatController');

const requireAuth = require('../middleware/authMiddleware');

router.use(requireAuth);

router.get('/:courseId/messages', getMessages);

router.post('/:courseId/messages', sendMessage);

router.delete('/messages/:messageId', deleteMessage);

module.exports = router;