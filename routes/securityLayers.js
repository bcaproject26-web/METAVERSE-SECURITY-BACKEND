const express = require('express');
const router = express.Router();
const db = require('../config/db');

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM security_layers ORDER BY layer_level ASC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  const { status, protection_score } = req.body;
  try {
    await db.query(
      'UPDATE security_layers SET status = COALESCE(?, status), protection_score = COALESCE(?, protection_score) WHERE id = ?',
      [status, protection_score, req.params.id]
    );
    res.json({ message: 'Layer updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
