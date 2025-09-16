const express = require('express');
const cors = require('cors');
require('dotenv').config();
const pool = require('./config/db');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Test route
app.get('/', (req, res) => {
    res.send('Health Monitoring System API is running!');
});

// Database test route
app.get('/test-db', async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW()');
        res.json({
            message: '🎉 Database connected successfully!',
            time: result.rows[0].now,
            status: 'GOAT Mode Activated 🐐'
        });
    } catch (err) {
        res.status(500).json({
            error: 'Database connection failed',
            details: err.message
        });
    }
});

// Auth routes - MUST COME BEFORE app.listen()
app.use('/api/auth', require('./routes/auth'));

const PORT = process.env.PORT || 5000;
// Appointments routes
app.use('/api/appointments', require('./routes/appointments'));
// Medications routes
app.use('/api/medications', require('./routes/medications'));
// Health metrics routes
app.use('/api/health-metrics', require('./routes/healthMetrics'));
// Symptoms routes
app.use('/api/symptoms', require('./routes/symptoms'));

// AI routes
app.use('/api/ai', require('./routes/ai'));
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});