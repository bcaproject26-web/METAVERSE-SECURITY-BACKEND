const express = require('express');
const router = express.Router();
const db = require('../config/db');

// GET all incidents
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT i.*, u.username as assigned_name, t.title as threat_title
       FROM incidents i
       LEFT JOIN users u ON i.assigned_to = u.id
       LEFT JOIN threats t ON i.threat_id = t.id
       ORDER BY i.created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create incident
router.post('/', async (req, res) => {
  const { threat_id, title, description, affected_asset, impact_level, assigned_to } = req.body;
  if (!title || !impact_level) {
    return res.status(400).json({ error: 'title and impact_level are required' });
  }
  try {
    const [result] = await db.query(
      'INSERT INTO incidents (threat_id, title, description, affected_asset, impact_level, assigned_to) VALUES (?, ?, ?, ?, ?, ?)',
      [threat_id || null, title, description, affected_asset, impact_level, assigned_to || null]
    );
    res.status(201).json({ id: result.insertId, message: 'Incident created successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT update incident
router.put('/:id', async (req, res) => {
  const { status, impact_level } = req.body;
  const resolved_at = status === 'resolved' ? new Date() : null;
  try {
    await db.query(
      'UPDATE incidents SET status = COALESCE(?, status), impact_level = COALESCE(?, impact_level), resolved_at = COALESCE(?, resolved_at) WHERE id = ?',
      [status, impact_level, resolved_at, req.params.id]
    );
    res.json({ message: 'Incident updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE incident
router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM incidents WHERE id = ?', [req.params.id]);
    res.json({ message: 'Incident deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
