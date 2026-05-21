const express = require('express');
const { getDb } = require('../db/database');
const router = express.Router();

// GET /api/library — get all saved manga
router.get('/', (req, res) => {
  try {
    const db = getDb();
    const items = db.prepare(`
      SELECT l.*, rp.chapter_id as last_chapter_id, rp.chapter_num as last_chapter_num
      FROM library l
      LEFT JOIN (
        SELECT manga_id, chapter_id, chapter_num
        FROM reading_progress
        WHERE (manga_id, read_at) IN (
          SELECT manga_id, MAX(read_at) FROM reading_progress GROUP BY manga_id
        )
      ) rp ON l.id = rp.manga_id
      ORDER BY l.added_at DESC
    `).all();

    const parsed = items.map(i => ({ ...i, tags: i.tags ? JSON.parse(i.tags) : [] }));
    res.json({ data: parsed });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch library' });
  }
});

// GET /api/library/:id — check if in library
router.get('/:id', (req, res) => {
  const db = getDb();
  const item = db.prepare('SELECT * FROM library WHERE id = ?').get(req.params.id);
  res.json({ inLibrary: !!item, data: item || null });
});

// POST /api/library — add to library
router.post('/', (req, res) => {
  const { id, title, description, cover_url, status, content_rating, tags } = req.body;
  if (!id || !title) return res.status(400).json({ error: 'id and title are required' });

  try {
    const db = getDb();
    db.prepare(`
      INSERT OR REPLACE INTO library (id, title, description, cover_url, status, content_rating, tags)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(id, title, description, cover_url, status, content_rating, JSON.stringify(tags || []));
    res.json({ success: true, message: `${title} added to library` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to add to library' });
  }
});

// DELETE /api/library/:id — remove from library
router.delete('/:id', (req, res) => {
  try {
    const db = getDb();
    db.prepare('DELETE FROM library WHERE id = ?').run(req.params.id);
    db.prepare('DELETE FROM reading_progress WHERE manga_id = ?').run(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to remove from library' });
  }
});

// POST /api/library/progress — save reading progress
router.post('/progress', (req, res) => {
  const { manga_id, chapter_id, chapter_num, page } = req.body;
  if (!manga_id || !chapter_id) return res.status(400).json({ error: 'manga_id and chapter_id required' });

  try {
    const db = getDb();
    db.prepare(`
      INSERT OR REPLACE INTO reading_progress (manga_id, chapter_id, chapter_num, page, read_at)
      VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
    `).run(manga_id, chapter_id, chapter_num, page || 0);

    // Also add to history
    const manga = db.prepare('SELECT title, cover_url FROM library WHERE id = ?').get(manga_id);
    if (manga) {
      db.prepare(`
        INSERT INTO history (manga_id, manga_title, chapter_id, chapter_num, cover_url)
        VALUES (?, ?, ?, ?, ?)
      `).run(manga_id, manga.title, chapter_id, chapter_num, manga.cover_url);
    }

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to save progress' });
  }
});

// GET /api/library/progress/:mangaId/:chapterId — get page progress
router.get('/progress/:mangaId/:chapterId', (req, res) => {
  const db = getDb();
  const progress = db.prepare(
    'SELECT * FROM reading_progress WHERE manga_id = ? AND chapter_id = ?'
  ).get(req.params.mangaId, req.params.chapterId);
  res.json({ page: progress?.page || 0 });
});

// GET /api/library/history/recent
router.get('/history/recent', (req, res) => {
  const db = getDb();
  const history = db.prepare(`
    SELECT DISTINCT manga_id, manga_title, chapter_id, chapter_num, cover_url, MAX(read_at) as read_at
    FROM history
    GROUP BY manga_id
    ORDER BY read_at DESC
    LIMIT 10
  `).all();
  res.json({ data: history });
});

module.exports = router;
