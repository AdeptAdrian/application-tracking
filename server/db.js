const Database = require('better-sqlite3');
const path = require('path');

const dbPath = process.env.DB_PATH || path.join(__dirname, 'job-tracker.db');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS applications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company TEXT NOT NULL,
    position TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'applied',
    date_applied TEXT,
    source TEXT DEFAULT 'manual',
    email_subject TEXT,
    email_date TEXT,
    notes TEXT,
    url TEXT,
    salary TEXT,
    location TEXT,
    contact TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS scan_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    scanned_at TEXT DEFAULT (datetime('now')),
    emails_found INTEGER DEFAULT 0,
    apps_created INTEGER DEFAULT 0
  );
`);

const defaults = {
  polling_interval: 30,
  ollama_endpoint: 'http://localhost:11434',
  ollama_model: 'gemma3',
  theme: 'light',
};

const insertSetting = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
for (const [key, value] of Object.entries(defaults)) {
  insertSetting.run(key, JSON.stringify(value));
}

module.exports = db;
