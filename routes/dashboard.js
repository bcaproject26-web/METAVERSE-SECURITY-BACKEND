const express = require('express');
const router = express.Router();
const db = require('../config/db');

router.get('/stats', async (req, res) => {
  try {
    const [[{ total_threats }]]    = await db.query('SELECT COUNT(*) as total_threats FROM threats');
    const [[{ open_threats }]]     = await db.query("SELECT COUNT(*) as open_threats FROM threats WHERE status='open'");
    const [[{ critical_threats }]] = await db.query("SELECT COUNT(*) as critical_threats FROM threats WHERE severity='critical'");
    const [[{ total_incidents }]]  = await db.query('SELECT COUNT(*) as total_incidents FROM incidents');
    const [[{ open_incidents }]]   = await db.query("SELECT COUNT(*) as open_incidents FROM incidents WHERE status!='resolved'");
    const [[{ total_users }]]      = await db.query('SELECT COUNT(*) as total_users FROM users');
    const [[{ suspicious_logs }]]  = await db.query("SELECT COUNT(*) as suspicious_logs FROM security_logs WHERE status='suspicious'");
    const [[{ total_anomalies }]]  = await db.query("SELECT COUNT(*) as total_anomalies FROM anomalies WHERE status='new' OR status='escalated'");
    const [[{ compromised_assets }]] = await db.query("SELECT COUNT(*) as compromised_assets FROM vr_assets WHERE protection_status='compromised' OR protection_status='at_risk'");
    const [[{ avg_layer_score }]]  = await db.query('SELECT ROUND(AVG(protection_score)) as avg_layer_score FROM security_layers');

    const [threat_by_type]     = await db.query('SELECT threat_type, COUNT(*) as count FROM threats GROUP BY threat_type');
    const [threat_by_severity] = await db.query('SELECT severity, COUNT(*) as count FROM threats GROUP BY severity');
    const [threat_by_zone]     = await db.query('SELECT virtual_zone, COUNT(*) as count FROM threats GROUP BY virtual_zone ORDER BY count DESC LIMIT 6');
    const [layer_scores]       = await db.query('SELECT layer_name, protection_score, status FROM security_layers ORDER BY layer_level');

    res.json({
      total_threats, open_threats, critical_threats,
      total_incidents, open_incidents,
      total_users, suspicious_logs,
      total_anomalies, compromised_assets,
      avg_layer_score,
      threat_by_type, threat_by_severity, threat_by_zone, layer_scores,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
