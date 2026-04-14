const gmailService = require('./gmailService');
const ollamaService = require('./ollamaService');

async function runScan() {
  const db = require('../db');
  const tokensRow = db.prepare("SELECT value FROM settings WHERE key = 'gmail_tokens'").get();
  if (!tokensRow) throw new Error('Gmail not connected');

  const tokens = JSON.parse(tokensRow.value);
  const lastScanRow = db.prepare('SELECT scanned_at FROM scan_log ORDER BY id DESC LIMIT 1').get();
  const since = lastScanRow ? lastScanRow.scanned_at : null;

  const emails = await gmailService.fetchJobEmails(tokens, since);
  let appsCreated = 0;

  for (const email of emails) {
    try {
      const parsed = await ollamaService.parseEmail(email.text);
      if (!parsed || parsed.relevant === false) continue;

      const existing = db.prepare(
        'SELECT id FROM applications WHERE company = ? AND position = ?'
      ).get(parsed.company, parsed.position);
      if (existing) continue;

      db.prepare(`
        INSERT INTO applications (company, position, status, date_applied, source, email_subject, email_date, location, salary, contact)
        VALUES (?, ?, ?, ?, 'gmail', ?, ?, ?, ?, ?)
      `).run(
        parsed.company, parsed.position, parsed.status || 'applied',
        parsed.date || null, email.subject || null, email.date || null,
        parsed.location || null, parsed.salary || null, parsed.contact || null
      );
      appsCreated++;
    } catch {
      // skip unparseable emails
    }
  }

  db.prepare('INSERT INTO scan_log (emails_found, apps_created) VALUES (?, ?)').run(emails.length, appsCreated);

  return { emails_found: emails.length, apps_created: appsCreated };
}

module.exports = { runScan };
