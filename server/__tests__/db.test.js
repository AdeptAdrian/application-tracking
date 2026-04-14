const { describe, it, before, after } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const fs = require('fs');

const TEST_DB_PATH = path.join(__dirname, 'test-db.sqlite');

describe('Database', () => {
  let db;

  before(() => {
    if (fs.existsSync(TEST_DB_PATH)) fs.unlinkSync(TEST_DB_PATH);
    process.env.DB_PATH = TEST_DB_PATH;
    delete require.cache[require.resolve('../db')];
    db = require('../db');
  });

  after(() => {
    if (db && db.close) db.close();
    if (fs.existsSync(TEST_DB_PATH)) fs.unlinkSync(TEST_DB_PATH);
  });

  it('should create applications table', () => {
    const info = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='applications'").get();
    assert.strictEqual(info.name, 'applications');
  });

  it('should create settings table with defaults', () => {
    const rows = db.prepare('SELECT * FROM settings').all();
    const keys = rows.map(r => r.key);
    assert.ok(keys.includes('polling_interval'));
    assert.ok(keys.includes('ollama_endpoint'));
    assert.ok(keys.includes('ollama_model'));
    assert.ok(keys.includes('theme'));
  });

  it('should create scan_log table', () => {
    const info = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='scan_log'").get();
    assert.strictEqual(info.name, 'scan_log');
  });

  it('should have correct default setting values', () => {
    const get = (key) => {
      const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
      return JSON.parse(row.value);
    };
    assert.strictEqual(get('polling_interval'), 30);
    assert.strictEqual(get('ollama_endpoint'), 'http://localhost:11434');
    assert.strictEqual(get('ollama_model'), 'gemma3');
    assert.strictEqual(get('theme'), 'light');
  });

  it('should insert and retrieve an application', () => {
    const stmt = db.prepare(`
      INSERT INTO applications (company, position, status, date_applied, source)
      VALUES (?, ?, ?, ?, ?)
    `);
    stmt.run('TestCorp', 'Engineer', 'applied', '2024-01-15', 'manual');

    const app = db.prepare('SELECT * FROM applications WHERE company = ?').get('TestCorp');
    assert.strictEqual(app.company, 'TestCorp');
    assert.strictEqual(app.position, 'Engineer');
    assert.strictEqual(app.status, 'applied');
    assert.strictEqual(app.source, 'manual');
  });
});
