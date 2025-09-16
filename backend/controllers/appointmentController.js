const pool = require('../config/db');

// Create new appointment
const createAppointment = async (req, res) => {
    try {
        const { provider_name, type, scheduled_time, notes } = req.body;
        const user_id = req.userId; // From auth middleware

        const newAppointment = await pool.query(
            `INSERT INTO appointments (user_id, provider_name, type, scheduled_time, notes) 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING *`,
            [user_id, provider_name, type, scheduled_time, notes]
        );

        res.status(201).json({
            message: 'Appointment created successfully',
            appointment: newAppointment.rows[0]
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get all appointments for user
const getUserAppointments = async (req, res) => {
    try {
        const user_id = req.userId;

        const appointments = await pool.query(
            'SELECT * FROM appointments WHERE user_id = $1 ORDER BY scheduled_time',
            [user_id]
        );

        res.json({ appointments: appointments.rows });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Update appointment
const updateAppointment = async (req, res) => {
    try {
        const { id } = req.params;
        const { provider_name, type, scheduled_time, notes, status } = req.body;
        const user_id = req.userId;

        const updatedAppointment = await pool.query(
            `UPDATE appointments 
       SET provider_name = $1, type = $2, scheduled_time = $3, notes = $4, status = $5 
       WHERE id = $6 AND user_id = $7 
       RETURNING *`,
            [provider_name, type, scheduled_time, notes, status, id, user_id]
        );

        if (updatedAppointment.rows.length === 0) {
            return res.status(404).json({ error: 'Appointment not found' });
        }

        res.json({
            message: 'Appointment updated successfully',
            appointment: updatedAppointment.rows[0]
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Delete appointment
const deleteAppointment = async (req, res) => {
    try {
        const { id } = req.params;
        const user_id = req.userId;

        const deletedAppointment = await pool.query(
            'DELETE FROM appointments WHERE id = $1 AND user_id = $2 RETURNING *',
            [id, user_id]
        );

        if (deletedAppointment.rows.length === 0) {
            return res.status(404).json({ error: 'Appointment not found' });
        }

        res.json({ message: 'Appointment deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    createAppointment,
    getUserAppointments,
    updateAppointment,
    deleteAppointment
};