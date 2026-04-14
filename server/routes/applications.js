const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  const db = require('../db');
  const { status, search } = req.query;
  let sql = 'SELECT * FROM applications';
  const conditions = [];
  const params = [];

  if (status) {
    conditions.push('status = ?');
    params.push(status);
  }
  if (search) {
    conditions.push('(company LIKE ? OR position LIKE ?)');
    params.push(`%${search}%`, `%${search}%`);
  }
  if (conditions.length) {
    sql += ' WHERE ' + conditions.join(' AND ');
  }
  sql += ' ORDER BY date_applied DESC';

  const rows = db.prepare(sql).all(...params);
  res.json(rows);
});

router.get('/:id', (req, res) => {
  const db = require('../db');
  const row = db.prepare('SELECT * FROM applications WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });
  res.json(row);
});

router.post('/', (req, res) => {
  const db = require('../db');
  const { company, position, status, date_applied, source, email_subject, email_date, notes, url, salary, location, contact } = req.body;
  if (!company || !position) {
    return res.status(400).json({ error: 'company and position are required' });
  }
  const stmt = db.prepare(`
    INSERT INTO applications (company, position, status, date_applied, source, email_subject, email_date, notes, url, salary, location, contact)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(
    company, position, status || 'applied', date_applied || null,
    source || 'manual', email_subject || null, email_date || null,
    notes || null, url || null, salary || null, location || null, contact || null
  );
  const row = db.prepare('SELECT * FROM applications WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(row);
});

router.put('/:id', (req, res) => {
  const db = require('../db');
  const existing = db.prepare('SELECT * FROM applications WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Not found' });

  const fields = ['company', 'position', 'status', 'date_applied', 'source', 'email_subject', 'email_date', 'notes', 'url', 'salary', 'location', 'contact'];
  const updates = [];
  const params = [];
  for (const field of fields) {
    if (req.body[field] !== undefined) {
      updates.push(`${field} = ?`);
      params.push(req.body[field]);
    }
  }
  if (updates.length === 0) {
    return res.json(existing);
  }
  updates.push("updated_at = datetime('now')");
  params.push(req.params.id);
  db.prepare(`UPDATE applications SET ${updates.join(', ')} WHERE id = ?`).run(...params);
  const row = db.prepare('SELECT * FROM applications WHERE id = ?').get(req.params.id);
  res.json(row);
});

router.delete('/:id', (req, res) => {
  const db = require('../db');
  const existing = db.prepare('SELECT * FROM applications WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Not found' });
  db.prepare('DELETE FROM applications WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
