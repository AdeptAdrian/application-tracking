const express = require('express');
const router = express.Router();

router.get('/status', async (req, res) => {
  const db = require('../db');
  const endpointRow = db.prepare("SELECT value FROM settings WHERE key = 'ollama_endpoint'").get();
  const endpoint = endpointRow ? JSON.parse(endpointRow.value) : 'http://localhost:11434';

  try {
    const response = await fetch(`${endpoint}/api/tags`);
    res.json({ reachable: response.ok });
  } catch {
    res.json({ reachable: false });
  }
});

module.exports = router;
