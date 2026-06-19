const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

const DB_PATH = process.env.DB_PATH || './data/comments.db';

function initDb() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  db.exec(`
    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user TEXT NOT NULL,
      page TEXT NOT NULL,
      anchor TEXT,
      anchor_label TEXT,
      text TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_comments_page ON comments(page);
    CREATE INDEX IF NOT EXISTS idx_comments_anchor ON comments(page, anchor);

    CREATE TABLE IF NOT EXISTS votes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user TEXT NOT NULL,
      page TEXT NOT NULL,
      anchor TEXT NOT NULL,
      anchor_label TEXT,
      vote TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user, page, anchor)
    );
    CREATE INDEX IF NOT EXISTS idx_votes_page ON votes(page);
  `);
  // Migration · add updated_at if not present (idempotent)
  try {
    const cols = db.prepare("PRAGMA table_info(comments)").all().map(c => c.name);
    if (!cols.includes('updated_at')) {
      db.exec('ALTER TABLE comments ADD COLUMN updated_at TEXT');
    }
  } catch (e) { /* ignore */ }
  return db;
}

function addComment(db, { user, page, anchor, anchor_label, text }) {
  const stmt = db.prepare('INSERT INTO comments (user, page, anchor, anchor_label, text) VALUES (?, ?, ?, ?, ?)');
  const info = stmt.run(user, page, anchor, anchor_label, text);
  return info.lastInsertRowid;
}

function updateComment(db, id, user, text) {
  // Only the original author can update (WHERE user = ?)
  const stmt = db.prepare('UPDATE comments SET text = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user = ?');
  return stmt.run(text, id, user);
}

function deleteComment(db, id, user) {
  // Only the original author can delete (WHERE user = ?)
  const stmt = db.prepare('DELETE FROM comments WHERE id = ? AND user = ?');
  return stmt.run(id, user);
}

function getComment(db, id) {
  return db.prepare('SELECT * FROM comments WHERE id = ?').get(id);
}

function listComments(db, page, anchor) {
  if (anchor) {
    return db.prepare('SELECT * FROM comments WHERE page = ? AND anchor = ? ORDER BY created_at ASC').all(page, anchor);
  }
  return db.prepare('SELECT * FROM comments WHERE page = ? ORDER BY anchor, created_at ASC').all(page);
}

function listAllComments(db) {
  return db.prepare('SELECT * FROM comments ORDER BY created_at DESC').all();
}

function addVote(db, { user, page, anchor, anchor_label, vote }) {
  const stmt = db.prepare(`
    INSERT INTO votes (user, page, anchor, anchor_label, vote)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(user, page, anchor) DO UPDATE SET vote = excluded.vote, anchor_label = excluded.anchor_label, created_at = CURRENT_TIMESTAMP
  `);
  stmt.run(user, page, anchor, anchor_label, vote);
}

function listVotes(db) {
  return db.prepare('SELECT * FROM votes ORDER BY page, anchor, user').all();
}

module.exports = {
  initDb,
  addComment, updateComment, deleteComment, getComment,
  listComments, listAllComments,
  addVote, listVotes
};
