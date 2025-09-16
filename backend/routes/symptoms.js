const express = require('express');
const {
    reportSymptoms,
    getSymptomHistory,
    getSymptomReport
} = require('../controllers/symptomController');
const auth = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(auth);

router.post('/', reportSymptoms);
router.get('/', getSymptomHistory);
router.get('/:id', getSymptomReport);

module.exports = router;