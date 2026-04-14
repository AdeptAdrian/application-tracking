const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  const db = require('../db');
  const rows = db.prepare('SELECT * FROM settings').all();
  const settings = {};
  for (const row of rows) {
    settings[row.key] = JSON.parse(row.value);
  }
  res.json(settings);
});

router.put('/', (req, res) => {
  const db = require('../db');
  const { key, value } = req.body;
  if (!key) return res.status(400).json({ error: 'key is required' });
  db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run(key, JSON.stringify(value));
  res.json({ success: true });
});

module.exports = router;
