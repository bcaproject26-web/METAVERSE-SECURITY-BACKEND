const express = require('express');
const router = express.Router();
const db = require('../config/db');

// GET all users
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT id, username, email, role, avatar_id, created_at FROM users ORDER BY created_at DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create user
router.post('/', async (req, res) => {
  const { username, email, role, avatar_id } = req.body;
  if (!username || !email) {
    return res.status(400).json({ error: 'username and email are required' });
  }
  try {
    const [result] = await db.query(
      'INSERT INTO users (username, email, role, avatar_id) VALUES (?, ?, ?, ?)',
      [username, email, role || 'user', avatar_id || null]
    );
    res.status(201).json({ id: result.insertId, message: 'User created successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
