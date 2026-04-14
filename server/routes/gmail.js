const express = require('express');
const router = express.Router();

router.get('/auth-url', (req, res) => {
  const { google } = require('googleapis');
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );
  const url = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: ['https://www.googleapis.com/auth/gmail.readonly', 'https://www.googleapis.com/auth/userinfo.email'],
    prompt: 'consent',
  });
  res.json({ url });
});

router.get('/callback', async (req, res) => {
  const { code } = req.query;
  if (!code) return res.status(400).send('Missing code parameter');

  try {
    const { google } = require('googleapis');
    const db = require('../db');
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );
    const { tokens } = await oauth2Client.getToken(code);
    db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run('gmail_tokens', JSON.stringify(tokens));

    oauth2Client.setCredentials(tokens);
    const oauth2 = google.oauth2({ version: 'v2', auth: oauth2Client });
    const { data } = await oauth2.userinfo.get();
    if (data.email) {
      db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run('gmail_email', JSON.stringify(data.email));
    }

    res.send('<html><body><h2>Gmail connected! You can close this tab.</h2><script>window.close()</script></body></html>');
  } catch (err) {
    res.status(500).send('OAuth error: ' + err.message);
  }
});

router.get('/status', (req, res) => {
  const db = require('../db');
  const tokensRow = db.prepare("SELECT value FROM settings WHERE key = 'gmail_tokens'").get();
  const emailRow = db.prepare("SELECT value FROM settings WHERE key = 'gmail_email'").get();
  const lastScanRow = db.prepare('SELECT scanned_at FROM scan_log ORDER BY id DESC LIMIT 1').get();

  res.json({
    connected: !!tokensRow,
    email: emailRow ? JSON.parse(emailRow.value) : null,
    lastScan: lastScanRow ? lastScanRow.scanned_at : null,
  });
});

router.post('/disconnect', (req, res) => {
  const db = require('../db');
  db.prepare("DELETE FROM settings WHERE key = 'gmail_tokens'").run();
  db.prepare("DELETE FROM settings WHERE key = 'gmail_email'").run();
  res.json({ success: true });
});

router.post('/scan', async (req, res) => {
  try {
    const scanService = require('../services/scanService');
    const result = await scanService.runScan();
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
