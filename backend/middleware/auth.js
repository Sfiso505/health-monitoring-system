const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const auth = async (req, res, next) => {
    try {
        const token = req.header('Authorization')?.replace('Bearer ', '');

        if (!token) {
            return res.status(401).json({ error: 'Access denied. No token provided.' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await pool.query('SELECT id, email, full_name FROM users WHERE id = $1', [decoded.userId]);

        if (user.rows.length === 0) {
            return res.status(401).json({ error: 'Token is not valid' });
        }

        req.userId = decoded.userId;
        req.user = user.rows[0];
        next();
    } catch (error) {
        res.status(401).json({ error: 'Token is not valid' });
    }
};

module.exports = auth;