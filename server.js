const express = require('express');
const path = require('path');
const basicAuth = require('basic-auth');
const {
  initDb,
  addComment, updateComment, deleteComment, getComment,
  listComments, listAllComments,
  listVotes, addVote
} = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;
const AUTH_USER = process.env.AUTH_USER || 'humai';
const AUTH_PASS = process.env.AUTH_PASS || 'studio2026';

// Auth middleware (skip for /health)
app.use((req, res, next) => {
  if (req.path === '/health' || req.path.startsWith('/health/')) return next();
  const credentials = basicAuth(req);
  if (!credentials || credentials.name !== AUTH_USER || credentials.pass !== AUTH_PASS) {
    res.setHeader('WWW-Authenticate', 'Basic realm="Humai Studio Internal"');
    return res.status(401).send('Accesso richiesto');
  }
  next();
});

app.use(express.json({ limit: '256kb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Init DB
const db = initDb();

// Health (no auth)
app.get('/health', (req, res) => res.json({ ok: true, ts: new Date().toISOString() }));

// API · commenti · CRUD completo
app.get('/api/comments', (req, res) => {
  const { page, anchor } = req.query;
  if (!page) return res.status(400).json({ error: 'page required' });
  try {
    res.json(listComments(db, page, anchor));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/comments', (req, res) => {
  const { user, page, anchor, anchor_label, text } = req.body || {};
  if (!user || !page || !text) return res.status(400).json({ error: 'user/page/text required' });
  try {
    const id = addComment(db, {
      user: String(user).slice(0, 64),
      page: String(page).slice(0, 256),
      anchor: anchor ? String(anchor).slice(0, 128) : null,
      anchor_label: anchor_label ? String(anchor_label).slice(0, 256) : null,
      text: String(text).slice(0, 4000)
    });
    res.json({ ok: true, id });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.put('/api/comments/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { user, text } = req.body || {};
  if (!id || !user || !text) return res.status(400).json({ error: 'id/user/text required' });
  try {
    const existing = getComment(db, id);
    if (!existing) return res.status(404).json({ error: 'comment not found' });
    if (existing.user !== user) return res.status(403).json({ error: 'only the author can edit' });
    const result = updateComment(db, id, user, String(text).slice(0, 4000));
    if (!result.changes) return res.status(404).json({ error: 'not updated' });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.delete('/api/comments/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const user = (req.body && req.body.user) || req.query.user;
  if (!id || !user) return res.status(400).json({ error: 'id/user required' });
  try {
    const existing = getComment(db, id);
    if (!existing) return res.status(404).json({ error: 'comment not found' });
    if (existing.user !== user) return res.status(403).json({ error: 'only the author can delete' });
    const result = deleteComment(db, id, user);
    if (!result.changes) return res.status(404).json({ error: 'not deleted' });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/comments/all', (req, res) => {
  try {
    res.json(listAllComments(db));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// API · voti
app.post('/api/votes', (req, res) => {
  const { user, page, anchor, anchor_label, vote } = req.body || {};
  if (!user || !page || !anchor || !vote) return res.status(400).json({ error: 'user/page/anchor/vote required' });
  if (!['approve', 'discuss', 'no'].includes(vote)) return res.status(400).json({ error: 'invalid vote' });
  try {
    addVote(db, {
      user: String(user).slice(0, 64),
      page: String(page).slice(0, 256),
      anchor: String(anchor).slice(0, 128),
      anchor_label: anchor_label ? String(anchor_label).slice(0, 256) : null,
      vote
    });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/api/votes', (req, res) => {
  try {
    res.json(listVotes(db));
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.listen(PORT, () => {
  console.log(`Humai Studio Internal · listening on port ${PORT}`);
  console.log(`Auth user: ${AUTH_USER} · DB path: ${process.env.DB_PATH || './data/comments.db'}`);
});
