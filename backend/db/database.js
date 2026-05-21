const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'inkflow.db');

let db;

function getDb() {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    initSchema();
  }
  return db;
}

function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS library (
      id          TEXT PRIMARY KEY,
      title       TEXT NOT NULL,
      description TEXT,
      cover_url   TEXT,
      status      TEXT,
      content_rating TEXT,
      tags        TEXT,
      added_at    DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS reading_progress (
      manga_id    TEXT NOT NULL,
      chapter_id  TEXT NOT NULL,
      chapter_num TEXT,
      page        INTEGER DEFAULT 0,
      read_at     DATETIME DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (manga_id, chapter_id),
      FOREIGN KEY (manga_id) REFERENCES library(id)
    );

    CREATE TABLE IF NOT EXISTS history (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      manga_id    TEXT NOT NULL,
      manga_title TEXT NOT NULL,
      chapter_id  TEXT NOT NULL,
      chapter_num TEXT,
      cover_url   TEXT,
      read_at     DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

module.exports = { getDb };
