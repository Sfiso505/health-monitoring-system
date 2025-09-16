const express = require('express');
const {
    createAppointment,
    getUserAppointments,
    updateAppointment,
    deleteAppointment
} = require('../controllers/appointmentController');
const auth = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(auth);

router.post('/', createAppointment);
router.get('/', getUserAppointments);
router.put('/:id', updateAppointment);
router.delete('/:id', deleteAppointment);

module.exports = router;