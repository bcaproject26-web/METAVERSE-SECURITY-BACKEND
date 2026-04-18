const express = require('express');
const router = express.Router();
const db = require('../config/db');

// GET all threats
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT t.*, u.username as reporter_name 
       FROM threats t 
       LEFT JOIN users u ON t.reported_by = u.id 
       ORDER BY t.created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single threat
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT t.*, u.username as reporter_name 
       FROM threats t 
       LEFT JOIN users u ON t.reported_by = u.id 
       WHERE t.id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Threat not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create threat
router.post('/', async (req, res) => {
  const { title, description, threat_type, severity, reported_by } = req.body;
  if (!title || !threat_type || !severity) {
    return res.status(400).json({ error: 'title, threat_type, and severity are required' });
  }
  try {
    const [result] = await db.query(
      'INSERT INTO threats (title, description, threat_type, severity, reported_by) VALUES (?, ?, ?, ?, ?)',
      [title, description, threat_type, severity, reported_by || null]
    );
    res.status(201).json({ id: result.insertId, message: 'Threat created successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update threat status
router.put('/:id', async (req, res) => {
  const { status, severity, description } = req.body;
  try {
    await db.query(
      'UPDATE threats SET status = COALESCE(?, status), severity = COALESCE(?, severity), description = COALESCE(?, description) WHERE id = ?',
      [status, severity, description, req.params.id]
    );
    res.json({ message: 'Threat updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE threat
router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM threats WHERE id = ?', [req.params.id]);
    res.json({ message: 'Threat deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
