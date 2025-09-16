const pool = require('../config/db');

// Add new medication
const addMedication = async (req, res) => {
    try {
        const { name, dosage, frequency, start_date, end_date } = req.body;
        const user_id = req.userId;

        const newMedication = await pool.query(
            `INSERT INTO medications (user_id, name, dosage, frequency, start_date, end_date) 
       VALUES ($1, $2, $3, $4, $5, $6) 
       RETURNING *`,
            [user_id, name, dosage, frequency, start_date, end_date]
        );

        res.status(201).json({
            message: 'Medication added successfully',
            medication: newMedication.rows[0]
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get all user medications
const getMedications = async (req, res) => {
    try {
        const user_id = req.userId;

        const medications = await pool.query(
            'SELECT * FROM medications WHERE user_id = $1 ORDER BY created_at DESC',
            [user_id]
        );

        res.json({ medications: medications.rows });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get medications due today
const getTodayMedications = async (req, res) => {
    try {
        const user_id = req.userId;
        const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

        const medications = await pool.query(
            `SELECT * FROM medications 
       WHERE user_id = $1 
       AND start_date <= $2 
       AND (end_date IS NULL OR end_date >= $2)
       AND active = true
       ORDER BY name`,
            [user_id, today]
        );

        res.json({
            date: today,
            medications: medications.rows,
            count: medications.rows.length
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Update medication
const updateMedication = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, dosage, frequency, start_date, end_date, active } = req.body;
        const user_id = req.userId;

        const updatedMedication = await pool.query(
            `UPDATE medications 
       SET name = $1, dosage = $2, frequency = $3, start_date = $4, end_date = $5, active = $6
       WHERE id = $7 AND user_id = $8 
       RETURNING *`,
            [name, dosage, frequency, start_date, end_date, active, id, user_id]
        );

        if (updatedMedication.rows.length === 0) {
            return res.status(404).json({ error: 'Medication not found' });
        }

        res.json({
            message: 'Medication updated successfully',
            medication: updatedMedication.rows[0]
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Delete medication
const deleteMedication = async (req, res) => {
    try {
        const { id } = req.params;
        const user_id = req.userId;

        const deletedMedication = await pool.query(
            'DELETE FROM medications WHERE id = $1 AND user_id = $2 RETURNING *',
            [id, user_id]
        );

        if (deletedMedication.rows.length === 0) {
            return res.status(404).json({ error: 'Medication not found' });
        }

        res.json({ message: 'Medication deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    addMedication,
    getMedications,
    getTodayMedications,
    updateMedication,
    deleteMedication
};