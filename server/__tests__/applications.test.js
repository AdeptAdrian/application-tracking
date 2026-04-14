const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const fs = require('fs');
const http = require('http');

const TEST_DB_PATH = path.join(__dirname, 'test-apps.sqlite');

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

describe('Applications API', () => {
  let server, app;

  before(() => {
    if (fs.existsSync(TEST_DB_PATH)) fs.unlinkSync(TEST_DB_PATH);
    process.env.DB_PATH = TEST_DB_PATH;
    Object.keys(require.cache).forEach((k) => {
      if (k.includes('server/')) delete require.cache[k];
    });
    app = require('../app');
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

  it('GET /api/applications returns empty array initially', async () => {
    const res = await request(server, 'GET', '/api/applications');
    assert.strictEqual(res.status, 200);
    assert.ok(Array.isArray(res.body));
    assert.strictEqual(res.body.length, 0);
  });

  it('POST /api/applications creates an application', async () => {
    const res = await request(server, 'POST', '/api/applications', {
      company: 'Acme',
      position: 'Engineer',
      status: 'applied',
      date_applied: '2024-03-01',
    });
    assert.strictEqual(res.status, 201);
    assert.strictEqual(res.body.company, 'Acme');
    assert.strictEqual(res.body.position, 'Engineer');
    assert.ok(res.body.id);
  });

  it('POST /api/applications rejects missing required fields', async () => {
    const res = await request(server, 'POST', '/api/applications', {
      company: 'Acme',
    });
    assert.strictEqual(res.status, 400);
  });

  it('GET /api/applications/:id returns one application', async () => {
    const create = await request(server, 'POST', '/api/applications', {
      company: 'GetOne',
      position: 'Dev',
      status: 'applied',
      date_applied: '2024-01-01',
    });
    const res = await request(server, 'GET', `/api/applications/${create.body.id}`);
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.company, 'GetOne');
  });

  it('GET /api/applications/:id returns 404 for missing', async () => {
    const res = await request(server, 'GET', '/api/applications/99999');
    assert.strictEqual(res.status, 404);
  });

  it('PUT /api/applications/:id updates an application', async () => {
    const create = await request(server, 'POST', '/api/applications', {
      company: 'UpdateMe',
      position: 'Tester',
      status: 'applied',
      date_applied: '2024-02-01',
    });
    const res = await request(server, 'PUT', `/api/applications/${create.body.id}`, {
      status: 'interviewing',
      notes: 'Phone screen scheduled',
    });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.status, 'interviewing');
    assert.strictEqual(res.body.notes, 'Phone screen scheduled');
  });

  it('DELETE /api/applications/:id deletes an application', async () => {
    const create = await request(server, 'POST', '/api/applications', {
      company: 'DeleteMe',
      position: 'QA',
      status: 'applied',
      date_applied: '2024-04-01',
    });
    const del = await request(server, 'DELETE', `/api/applications/${create.body.id}`);
    assert.strictEqual(del.status, 200);
    const get = await request(server, 'GET', `/api/applications/${create.body.id}`);
    assert.strictEqual(get.status, 404);
  });

  it('GET /api/applications?status= filters by status', async () => {
    await request(server, 'POST', '/api/applications', {
      company: 'FilterCo',
      position: 'Eng',
      status: 'offer',
      date_applied: '2024-05-01',
    });
    const res = await request(server, 'GET', '/api/applications?status=offer');
    assert.strictEqual(res.status, 200);
    assert.ok(res.body.length >= 1);
    assert.ok(res.body.every((a) => a.status === 'offer'));
  });

  it('GET /api/applications?search= filters by company/position', async () => {
    await request(server, 'POST', '/api/applications', {
      company: 'UniqueSearchCo',
      position: 'Backend Dev',
      status: 'applied',
      date_applied: '2024-06-01',
    });
    const res = await request(server, 'GET', '/api/applications?search=UniqueSearch');
    assert.strictEqual(res.status, 200);
    assert.ok(res.body.length >= 1);
    assert.ok(res.body.some((a) => a.company === 'UniqueSearchCo'));
  });
});
