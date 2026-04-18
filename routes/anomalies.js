const express = require('express');
const router = express.Router();
const db = require('../config/db');

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT a.*, u.username
       FROM anomalies a
       LEFT JOIN users u ON a.user_id = u.id
       ORDER BY a.confidence_score DESC, a.detected_at DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  const { status } = req.body;
  try {
    await db.query('UPDATE anomalies SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ message: 'Anomaly updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
