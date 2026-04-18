const express = require('express');
const cors = require('cors');
require('dotenv').config();

const initDB = require('./config/initDB');
const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());

// Routes
app.use('/api/threats',         require('./routes/threats'));
app.use('/api/incidents',       require('./routes/incidents'));
app.use('/api/users',           require('./routes/users'));
app.use('/api/logs',            require('./routes/logs'));
app.use('/api/dashboard',       require('./routes/dashboard'));
app.use('/api/security-layers', require('./routes/securityLayers'));
app.use('/api/identity-vault',  require('./routes/identityVault'));
app.use('/api/vr-assets',       require('./routes/vrAssets'));
app.use('/api/anomalies',       require('./routes/anomalies'));

app.get('/', (req, res) => {
  res.json({ message: 'MetaSecure API is running' });
});

// For local dev: init DB then start server
if (process.env.NODE_ENV !== 'production') {
  const PORT = process.env.PORT || 5000;
  initDB().then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 MetaSecure backend running on http://localhost:${PORT}`);
    });
  });
} else {
  // Vercel serverless: init DB on first request
  let dbInitialized = false;
  const originalHandler = app;
  module.exports = async (req, res) => {
    if (!dbInitialized) {
      await initDB();
      dbInitialized = true;
    }
    return originalHandler(req, res);
  };
}

// Always export app for Vercel
module.exports = app;
