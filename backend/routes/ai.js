const express = require('express');
const router = express.Router();
const { chatWithAI, getChatHistory } = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

router.post('/chat', protect, chatWithAI);
router.get('/history', protect, getChatHistory);

module.exports = router;
