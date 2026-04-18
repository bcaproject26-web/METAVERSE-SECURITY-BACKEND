const express = require('express');
const router = express.Router();
const db = require('../config/db');

// GET all logs
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT l.*, u.username 
       FROM security_logs l 
       LEFT JOIN users u ON l.user_id = u.id 
       ORDER BY l.created_at DESC 
       LIMIT 100`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST add log
router.post('/', async (req, res) => {
  const { user_id, action, ip_address, location, status } = req.body;
  if (!action) return res.status(400).json({ error: 'action is required' });
  try {
    const [result] = await db.query(
      'INSERT INTO security_logs (user_id, action, ip_address, location, status) VALUES (?, ?, ?, ?, ?)',
      [user_id || null, action, ip_address, location, status || 'success']
    );
    res.status(201).json({ id: result.insertId, message: 'Log added' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
