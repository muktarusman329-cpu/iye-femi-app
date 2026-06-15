const express = require('express');
const {
  getMessages,
  sendMessage,
  getAllSessions,
  markRead,
} = require('../controllers/chatController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/sessions', protect, adminOnly, getAllSessions);
router.get('/:sessionId', getMessages);
router.post('/', sendMessage);
router.put('/:sessionId/read', protect, adminOnly, markRead);

module.exports = router;
