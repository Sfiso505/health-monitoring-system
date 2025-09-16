const express = require('express');
const {
    addMedication,
    getMedications,
    getTodayMedications,
    updateMedication,
    deleteMedication
} = require('../controllers/medicationController');
const auth = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(auth);

router.post('/', addMedication);
router.get('/', getMedications);
router.get('/today', getTodayMedications);
router.put('/:id', updateMedication);
router.delete('/:id', deleteMedication);

module.exports = router;