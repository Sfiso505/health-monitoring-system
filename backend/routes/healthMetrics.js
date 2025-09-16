const express = require('express');
const {
    recordHealthMetric,
    getHealthMetrics,
    getHealthSummary,
    getMetricStats
} = require('../controllers/healthMetricController');
const auth = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(auth);

router.post('/', recordHealthMetric);
router.get('/', getHealthMetrics);
router.get('/stats/summary', getHealthSummary);
router.get('/stats/:type', getMetricStats);

module.exports = router;