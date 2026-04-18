const db = require('./db');

async function initDB() {
  try {
    // Users table
    await db.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(100) NOT NULL UNIQUE,
        email VARCHAR(150) NOT NULL UNIQUE,
        role ENUM('admin', 'analyst', 'user') DEFAULT 'user',
        avatar_id VARCHAR(100),
        identity_score INT DEFAULT 100,
        biometric_hash VARCHAR(255),
        last_seen TIMESTAMP NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Threats table
    await db.query(`
      CREATE TABLE IF NOT EXISTS threats (
        id INT AUTO_INCREMENT PRIMARY KEY,
        title VARCHAR(200) NOT NULL,
        description TEXT,
        threat_type ENUM('phishing','identity_theft','data_breach','malware','unauthorized_access','other') NOT NULL,
        severity ENUM('low','medium','high','critical') NOT NULL,
        status ENUM('open','investigating','resolved','false_positive') DEFAULT 'open',
        reported_by INT,
        virtual_zone VARCHAR(100) DEFAULT 'Unknown Zone',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (reported_by) REFERENCES users(id) ON DELETE SET NULL
      )
    `);

    // Incidents table
    await db.query(`
      CREATE TABLE IF NOT EXISTS incidents (
        id INT AUTO_INCREMENT PRIMARY KEY,
        threat_id INT,
        title VARCHAR(200) NOT NULL,
        description TEXT,
        affected_asset VARCHAR(200),
        impact_level ENUM('low','medium','high','critical') NOT NULL,
        status ENUM('open','in_progress','resolved') DEFAULT 'open',
        assigned_to INT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        resolved_at TIMESTAMP NULL,
        FOREIGN KEY (threat_id) REFERENCES threats(id) ON DELETE SET NULL,
        FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL
      )
    `);

    // Security logs table
    await db.query(`
      CREATE TABLE IF NOT EXISTS security_logs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT,
        action VARCHAR(200) NOT NULL,
        ip_address VARCHAR(50),
        location VARCHAR(100),
        status ENUM('success','failed','suspicious') DEFAULT 'success',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
      )
    `);

    // Security Layers table — 5-layer metaverse security model
    await db.query(`
      CREATE TABLE IF NOT EXISTS security_layers (
        id INT AUTO_INCREMENT PRIMARY KEY,
        layer_name VARCHAR(100) NOT NULL,
        layer_level INT NOT NULL,
        description TEXT,
        status ENUM('active','warning','breach','inactive') DEFAULT 'active',
        protection_score INT DEFAULT 100,
        last_checked TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Avatar Identity Vault
    await db.query(`
      CREATE TABLE IF NOT EXISTS identity_vault (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        avatar_name VARCHAR(150),
        wallet_address VARCHAR(200),
        identity_verified TINYINT(1) DEFAULT 0,
        risk_score INT DEFAULT 0,
        flags TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    // VR Asset Protection
    await db.query(`
      CREATE TABLE IF NOT EXISTS vr_assets (
        id INT AUTO_INCREMENT PRIMARY KEY,
        owner_id INT,
        asset_name VARCHAR(200) NOT NULL,
        asset_type ENUM('nft','virtual_land','avatar','currency','item','other') NOT NULL,
        asset_value DECIMAL(15,2) DEFAULT 0,
        protection_status ENUM('protected','at_risk','compromised','unprotected') DEFAULT 'unprotected',
        blockchain_hash VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE SET NULL
      )
    `);

    // Anomaly detections
    await db.query(`
      CREATE TABLE IF NOT EXISTS anomalies (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT,
        anomaly_type ENUM('login_spike','location_jump','behavior_change','mass_transfer','clone_attempt','other') NOT NULL,
        description TEXT,
        confidence_score INT DEFAULT 0,
        status ENUM('new','reviewed','dismissed','escalated') DEFAULT 'new',
        detected_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
      )
    `);

    // Seed only if empty
    const [[{ count }]] = await db.query('SELECT COUNT(*) as count FROM users');
    if (count === 0) {
      await db.query(`
        INSERT INTO users (username, email, role, identity_score, biometric_hash) VALUES
        ('admin_user',   'admin@metasecure.com',  'admin',   98, 'bh_a1b2c3d4e5f6'),
        ('analyst_raj',  'raj@metasecure.com',    'analyst', 87, 'bh_f6e5d4c3b2a1'),
        ('user_priya',   'priya@metasecure.com',  'user',    72, 'bh_1a2b3c4d5e6f'),
        ('user_arjun',   'arjun@metasecure.com',  'user',    45, 'bh_9z8y7x6w5v4u')
      `);

      await db.query(`
        INSERT INTO threats (title, description, threat_type, severity, status, reported_by, virtual_zone) VALUES
        ('Phishing Attack on MetaWorld',   'Fake login pages targeting metaverse users',         'phishing',           'high',     'open',          1, 'MetaWorld Plaza'),
        ('Identity Theft in VR Space',     'Avatar identity cloning in virtual marketplace',     'identity_theft',     'critical', 'investigating', 2, 'VR Marketplace'),
        ('Data Breach - User Wallets',     'Unauthorized access to digital wallet data',         'data_breach',        'critical', 'open',          1, 'Crypto District'),
        ('Malware in VR Plugin',           'Malicious code in popular metaverse plugin',         'malware',            'medium',   'resolved',      2, 'Plugin Hub'),
        ('Unauthorized Zone Access',       'User bypassed restricted virtual zone perimeter',    'unauthorized_access','high',     'open',          2, 'Restricted Zone 7')
      `);

      await db.query(`
        INSERT INTO incidents (threat_id, title, description, affected_asset, impact_level, status, assigned_to) VALUES
        (1, 'Phishing Campaign Detected',  'Multiple users reported fake login portals',         'User Credentials',  'high',     'in_progress', 2),
        (2, 'Avatar Cloning Incident',     'User avatar duplicated without consent in VR mall',  'Digital Identity',  'critical', 'open',        2),
        (3, 'Wallet Data Exposure',        'Crypto wallet keys exposed via API vulnerability',   'Digital Assets',    'critical', 'in_progress', 1)
      `);

      await db.query(`
        INSERT INTO security_logs (user_id, action, ip_address, location, status) VALUES
        (1, 'Admin login',               '192.168.1.1',  'Mumbai, India', 'success'),
        (2, 'Threat report submitted',   '10.0.0.5',     'Delhi, India',  'success'),
        (3, 'Failed login attempt',      '203.45.67.89', 'Unknown',       'suspicious'),
        (4, 'Multiple login attempts',   '45.33.32.156', 'Russia',        'suspicious'),
        (1, 'Incident status updated',   '192.168.1.1',  'Mumbai, India', 'success')
      `);

      await db.query(`
        INSERT INTO security_layers (layer_name, layer_level, description, status, protection_score) VALUES
        ('Network Security',    1, 'Firewall, DDoS protection and encrypted VR traffic tunnels',         'active',  95),
        ('Identity & Auth',     2, 'Biometric avatar authentication, MFA and identity verification',     'warning', 72),
        ('Asset Protection',    3, 'NFT ownership verification, blockchain-based asset integrity',       'active',  88),
        ('Behavior Analytics',  4, 'AI-powered anomaly detection on user behavior patterns in VR',       'warning', 61),
        ('AI Threat Response',  5, 'Automated threat neutralization and real-time incident escalation',  'breach',  40)
      `);

      await db.query(`
        INSERT INTO identity_vault (user_id, avatar_name, wallet_address, identity_verified, risk_score, flags) VALUES
        (1, 'AdminAvatar_X1',  '0xA1B2C3D4E5F6a1b2c3d4e5f6A1B2C3D4E5F6a1b2', 1, 5,  NULL),
        (2, 'RajAnalyst_VR',   '0xF6E5D4C3B2A1f6e5d4c3b2a1F6E5D4C3B2A1f6e5', 1, 12, NULL),
        (3, 'PriyaUser_Meta',  '0x1A2B3C4D5E6F1a2b3c4d5e6f1A2B3C4D5E6F1a2b', 0, 45, 'Unverified identity,Suspicious login location'),
        (4, 'ArjunX_Clone',    '0x9Z8Y7X6W5V4U9z8y7x6w5v4u9Z8Y7X6W5V4U9z8y', 0, 89, 'Possible clone attempt,Multiple wallet addresses,Flagged by AI')
      `);

      await db.query(`
        INSERT INTO vr_assets (owner_id, asset_name, asset_type, asset_value, protection_status, blockchain_hash) VALUES
        (1, 'MetaSecure HQ Land',     'virtual_land', 50000.00, 'protected',    '0xLAND001abc'),
        (2, 'Analyst Badge NFT',      'nft',          1200.00,  'protected',    '0xNFT002def'),
        (3, 'Priya Avatar Skin',      'avatar',       350.00,   'at_risk',      '0xAVT003ghi'),
        (4, 'Arjun Crypto Wallet',    'currency',     8900.00,  'compromised',  '0xCUR004jkl'),
        (3, 'Virtual Office Space',   'virtual_land', 15000.00, 'unprotected',  '0xLAND005mno')
      `);

      await db.query(`
        INSERT INTO anomalies (user_id, anomaly_type, description, confidence_score, status) VALUES
        (3, 'location_jump',    'User logged in from Mumbai then Tokyo within 2 minutes',         94, 'new'),
        (4, 'clone_attempt',    'Duplicate avatar detected with 97% similarity to original',      97, 'escalated'),
        (4, 'mass_transfer',    'Bulk transfer of 8900 MetaCoins to unknown wallet in 30 seconds',88, 'new'),
        (2, 'login_spike',      '14 login attempts from different IPs in 5 minutes',              76, 'reviewed'),
        (3, 'behavior_change',  'User accessed 23 restricted zones in single session',            82, 'new')
      `);

      console.log('✅ Sample data seeded');
    }

    console.log('✅ All tables ready');
  } catch (err) {
    console.error('❌ DB init error:', err.message);
    throw err;
  }
}

module.exports = initDB;
