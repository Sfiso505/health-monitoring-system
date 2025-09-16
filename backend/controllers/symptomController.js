const pool = require('../config/db');
const { generateAIResponse } = require('../services/aiService');

// Report symptoms and get AI analysis
const reportSymptoms = async (req, res) => {
    try {
        const { symptoms, severity } = req.body;
        const user_id = req.userId;

        if (!symptoms || !severity) {
            return res.status(400).json({ error: 'Symptoms and severity are required' });
        }

        // Generate AI analysis (we'll build this next)
        const aiAnalysis = await generateAIResponse(`
      User reported symptoms: ${symptoms}
      Severity: ${severity}/10
      
      Please provide:
      1. Possible conditions (non-diagnostic)
      2. Recommended next steps
      3. When to seek medical attention
      4. Home care suggestions
    `);

        const newSymptomReport = await pool.query(
            `INSERT INTO symptom_reports (user_id, symptoms, severity, ai_analysis) 
       VALUES ($1, $2, $3, $4) 
       RETURNING *`,
            [user_id, symptoms, severity, aiAnalysis]
        );

        res.status(201).json({
            message: 'Symptoms reported successfully',
            report: newSymptomReport.rows[0],
            ai_analysis: aiAnalysis
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get symptom history
const getSymptomHistory = async (req, res) => {
    try {
        const user_id = req.userId;
        const { limit = 20, offset = 0 } = req.query;

        const symptoms = await pool.query(
            `SELECT * FROM symptom_reports 
       WHERE user_id = $1 
       ORDER BY reported_at DESC 
       LIMIT $2 OFFSET $3`,
            [user_id, parseInt(limit), parseInt(offset)]
        );

        res.json({
            reports: symptoms.rows,
            total: symptoms.rows.length
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get specific symptom report
const getSymptomReport = async (req, res) => {
    try {
        const { id } = req.params;
        const user_id = req.userId;

        const report = await pool.query(
            'SELECT * FROM symptom_reports WHERE id = $1 AND user_id = $2',
            [id, user_id]
        );

        if (report.rows.length === 0) {
            return res.status(404).json({ error: 'Symptom report not found' });
        }

        res.json({ report: report.rows[0] });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    reportSymptoms,
    getSymptomHistory,
    getSymptomReport
};