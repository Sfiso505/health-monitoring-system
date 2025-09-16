const express = require('express');
const {
    chatWithAI,
    healthAssessment
} = require('../controllers/aiController');
const auth = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(auth);

router.post('/chat', chatWithAI);
router.post('/assessment', healthAssessment);

module.exports = router;