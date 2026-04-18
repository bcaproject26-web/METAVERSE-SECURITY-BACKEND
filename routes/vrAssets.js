const express = require('express');
const router = express.Router();
const db = require('../config/db');

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT va.*, u.username as owner_name
       FROM vr_assets va
       LEFT JOIN users u ON va.owner_id = u.id
       ORDER BY va.asset_value DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  const { owner_id, asset_name, asset_type, asset_value, blockchain_hash } = req.body;
  if (!asset_name || !asset_type) return res.status(400).json({ error: 'asset_name and asset_type required' });
  try {
    const [result] = await db.query(
      'INSERT INTO vr_assets (owner_id, asset_name, asset_type, asset_value, blockchain_hash) VALUES (?,?,?,?,?)',
      [owner_id || null, asset_name, asset_type, asset_value || 0, blockchain_hash || null]
    );
    res.status(201).json({ id: result.insertId, message: 'Asset registered' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id/protect', async (req, res) => {
  try {
    await db.query("UPDATE vr_assets SET protection_status = 'protected' WHERE id = ?", [req.params.id]);
    res.json({ message: 'Asset protected' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
