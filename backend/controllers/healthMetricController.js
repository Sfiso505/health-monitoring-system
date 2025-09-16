const pool = require('../config/db');

// Record health metric
const recordHealthMetric = async (req, res) => {
    try {
        const { metric_type, value } = req.body;
        const user_id = req.userId;

        // Validate metric type
        const validTypes = ['heart_rate', 'steps', 'sleep_hours', 'blood_pressure', 'weight', 'blood_sugar'];
        if (!validTypes.includes(metric_type)) {
            return res.status(400).json({ error: 'Invalid metric type' });
        }

        const newMetric = await pool.query(
            `INSERT INTO health_metrics (user_id, metric_type, value) 
       VALUES ($1, $2, $3) 
       RETURNING *`,
            [user_id, metric_type, value]
        );

        res.status(201).json({
            message: 'Health metric recorded successfully',
            metric: newMetric.rows[0]
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get all health metrics
const getHealthMetrics = async (req, res) => {
    try {
        const user_id = req.userId;
        const { type, limit = 50, offset = 0 } = req.query;

        let query = 'SELECT * FROM health_metrics WHERE user_id = $1';
        let params = [user_id];
        let paramCount = 1;

        if (type) {
            paramCount++;
            query += ` AND metric_type = $${paramCount}`;
            params.push(type);
        }

        query += ` ORDER BY recorded_at DESC LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`;
        params.push(parseInt(limit), parseInt(offset));

        const metrics = await pool.query(query, params);

        res.json({
            metrics: metrics.rows,
            total: metrics.rows.length
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get health summary statistics
const getHealthSummary = async (req, res) => {
    try {
        const user_id = req.userId;

        // Get latest metrics for each type
        const summary = await pool.query(`
      SELECT DISTINCT ON (metric_type) 
        metric_type, 
        value,
        recorded_at
      FROM health_metrics 
      WHERE user_id = $1 
      ORDER BY metric_type, recorded_at DESC
    `, [user_id]);

        // Get weekly steps average
        const weeklySteps = await pool.query(`
      SELECT AVG(value) as avg_steps 
      FROM health_metrics 
      WHERE user_id = $1 
      AND metric_type = 'steps' 
      AND recorded_at >= NOW() - INTERVAL '7 days'
    `, [user_id]);

        // Get sleep quality (last 7 days avg)
        const sleepStats = await pool.query(`
      SELECT 
        AVG(value) as avg_sleep,
        MIN(value) as min_sleep,
        MAX(value) as max_sleep
      FROM health_metrics 
      WHERE user_id = $1 
      AND metric_type = 'sleep_hours' 
      AND recorded_at >= NOW() - INTERVAL '7 days'
    `, [user_id]);

        res.json({
            summary: summary.rows,
            stats: {
                weekly_avg_steps: weeklySteps.rows[0].avg_steps || 0,
                sleep_stats: sleepStats.rows[0]
            }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get statistics for specific metric type
const getMetricStats = async (req, res) => {
    try {
        const user_id = req.userId;
        const { type } = req.params;
        const { period = '7' } = req.query; // days

        const stats = await pool.query(`
      SELECT 
        AVG(value) as average,
        MIN(value) as min,
        MAX(value) as max,
        COUNT(value) as readings,
        DATE(recorded_at) as date
      FROM health_metrics 
      WHERE user_id = $1 
      AND metric_type = $2
      AND recorded_at >= NOW() - INTERVAL '${period} days'
      GROUP BY DATE(recorded_at)
      ORDER BY date DESC
    `, [user_id, type]);

        res.json({
            metric_type: type,
            period: `${period} days`,
            stats: stats.rows
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    recordHealthMetric,
    getHealthMetrics,
    getHealthSummary,
    getMetricStats
};