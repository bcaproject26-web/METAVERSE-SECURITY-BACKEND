const express = require('express');
const router = express.Router();
const db = require('../config/db');

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT iv.*, u.username, u.email, u.identity_score, u.role
       FROM identity_vault iv
       JOIN users u ON iv.user_id = u.id
       ORDER BY iv.risk_score DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id/verify', async (req, res) => {
  try {
    await db.query('UPDATE identity_vault SET identity_verified = 1, risk_score = GREATEST(risk_score - 20, 0) WHERE id = ?', [req.params.id]);
    res.json({ message: 'Identity verified' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id/flag', async (req, res) => {
  const { flag } = req.body;
  try {
    await db.query(
      `UPDATE identity_vault SET flags = CONCAT(COALESCE(flags,''), ?, ','), risk_score = LEAST(risk_score + 15, 100) WHERE id = ?`,
      [flag, req.params.id]
    );
    res.json({ message: 'Flag added' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
