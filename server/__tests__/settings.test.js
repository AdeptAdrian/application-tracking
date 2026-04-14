const { describe, it, before, after } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const fs = require('fs');
const http = require('http');

const TEST_DB_PATH = path.join(__dirname, 'test-settings.sqlite');

function request(server, method, urlPath, body) {
  return new Promise((resolve, reject) => {
    const addr = server.address();
    const opts = {
      hostname: 'localhost',
      port: addr.port,
      path: urlPath,
      method,
      headers: { 'Content-Type': 'application/json' },
    };
    const req = http.request(opts, (res) => {
      let data = '';
      res.on('data', (c) => (data += c));
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });
    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

describe('Settings API', () => {
  let server;

  before(() => {
    if (fs.existsSync(TEST_DB_PATH)) fs.unlinkSync(TEST_DB_PATH);
    process.env.DB_PATH = TEST_DB_PATH;
    Object.keys(require.cache).forEach((k) => {
      if (k.includes('server/')) delete require.cache[k];
    });
    const app = require('../app');
    return new Promise((resolve) => {
      server = app.listen(0, resolve);
    });
  });

  after(() => {
    return new Promise((resolve) => {
      server.close(() => {
        const db = require('../db');
        db.close();
        if (fs.existsSync(TEST_DB_PATH)) fs.unlinkSync(TEST_DB_PATH);
        resolve();
      });
    });
  });

  it('GET /api/settings returns default settings', async () => {
    const res = await request(server, 'GET', '/api/settings');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.polling_interval, 30);
    assert.strictEqual(res.body.theme, 'light');
    assert.strictEqual(res.body.ollama_model, 'gemma3');
  });

  it('PUT /api/settings updates a setting', async () => {
    const res = await request(server, 'PUT', '/api/settings', { key: 'theme', value: 'dark' });
    assert.strictEqual(res.status, 200);
    const get = await request(server, 'GET', '/api/settings');
    assert.strictEqual(get.body.theme, 'dark');
  });

  it('PUT /api/settings rejects missing key', async () => {
    const res = await request(server, 'PUT', '/api/settings', { value: 'test' });
    assert.strictEqual(res.status, 400);
  });

  it('GET /api/gmail/status returns disconnected by default', async () => {
    const res = await request(server, 'GET', '/api/gmail/status');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.connected, false);
    assert.strictEqual(res.body.email, null);
  });

  it('GET /api/ollama/status returns reachable status', async () => {
    const res = await request(server, 'GET', '/api/ollama/status');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(typeof res.body.reachable, 'boolean');
  });
});
