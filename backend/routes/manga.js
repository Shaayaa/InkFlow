const express = require('express');
const axios = require('axios');
const router = express.Router();

const BASE = 'https://api.mangadex.org';
const UPLOADS = 'https://uploads.mangadex.org';

const api = axios.create({
  baseURL: BASE,
  timeout: 15000,
  headers: { 'User-Agent': 'InkFlow/1.0' }
});

// Helper: extract cover filename from relationships
function getCoverUrl(manga) {
  const rel = manga.relationships?.find(r => r.type === 'cover_art');
  if (!rel?.attributes?.fileName) return null;
  return `${UPLOADS}/covers/${manga.id}/${rel.attributes.fileName}.256.jpg`;
}

// GET /api/manga/trending - Popular manhwa/manhua
router.get('/trending', async (req, res) => {
  try {
    const { data } = await api.get('/manga', {
      params: {
        limit: 20,
        'order[followedCount]': 'desc',
        'originalLanguage[]': ['ko', 'zh', 'zh-hk'],
        availableTranslatedLanguage: ['en'],
        includes: ['cover_art'],
        contentRating: ['safe', 'suggestive'],
        hasAvailableChapters: true
      }
    });

    const results = data.data.map(m => ({
      id: m.id,
      title: m.attributes.title?.en || Object.values(m.attributes.title)[0] || 'Unknown',
      description: m.attributes.description?.en?.slice(0, 300) || '',
      status: m.attributes.status,
      year: m.attributes.year,
      contentRating: m.attributes.contentRating,
      originalLanguage: m.attributes.originalLanguage,
      tags: m.attributes.tags?.map(t => t.attributes.name.en).filter(Boolean).slice(0, 5),
      coverUrl: getCoverUrl(m)
    }));

    res.json({ data: results });
  } catch (err) {
    console.error('Trending error:', err.message);
    res.status(500).json({ error: 'Failed to fetch trending manga' });
  }
});

// GET /api/manga/latest - Latest updates
router.get('/latest', async (req, res) => {
  try {
    const { data } = await api.get('/manga', {
      params: {
        limit: 20,
        'order[latestUploadedChapter]': 'desc',
        'originalLanguage[]': ['ko', 'zh', 'zh-hk'],
        availableTranslatedLanguage: ['en'],
        includes: ['cover_art'],
        contentRating: ['safe', 'suggestive'],
        hasAvailableChapters: true
      }
    });

    const results = data.data.map(m => ({
      id: m.id,
      title: m.attributes.title?.en || Object.values(m.attributes.title)[0] || 'Unknown',
      description: m.attributes.description?.en?.slice(0, 300) || '',
      status: m.attributes.status,
      year: m.attributes.year,
      originalLanguage: m.attributes.originalLanguage,
      tags: m.attributes.tags?.map(t => t.attributes.name.en).filter(Boolean).slice(0, 5),
      coverUrl: getCoverUrl(m)
    }));

    res.json({ data: results });
  } catch (err) {
    console.error('Latest error:', err.message);
    res.status(500).json({ error: 'Failed to fetch latest manga' });
  }
});

// GET /api/manga/search?q=title&lang=ko&page=1
router.get('/search', async (req, res) => {
  const { q = '', lang, page = 1, limit = 20 } = req.query;
  const offset = (parseInt(page) - 1) * parseInt(limit);

  try {
    const params = {
      limit: parseInt(limit),
      offset,
      includes: ['cover_art'],
      contentRating: ['safe', 'suggestive'],
      availableTranslatedLanguage: ['en'],
      hasAvailableChapters: true
    };

    if (q) params.title = q;
    if (lang) params['originalLanguage[]'] = lang;

    const { data } = await api.get('/manga', { params });

    const results = data.data.map(m => ({
      id: m.id,
      title: m.attributes.title?.en || Object.values(m.attributes.title)[0] || 'Unknown',
      description: m.attributes.description?.en?.slice(0, 300) || '',
      status: m.attributes.status,
      year: m.attributes.year,
      originalLanguage: m.attributes.originalLanguage,
      tags: m.attributes.tags?.map(t => t.attributes.name.en).filter(Boolean).slice(0, 5),
      coverUrl: getCoverUrl(m)
    }));

    res.json({ data: results, total: data.total, offset, limit: parseInt(limit) });
  } catch (err) {
    console.error('Search error:', err.message);
    res.status(500).json({ error: 'Search failed' });
  }
});

// GET /api/manga/:id - Single manga detail
router.get('/:id', async (req, res) => {
  try {
    const { data } = await api.get(`/manga/${req.params.id}`, {
      params: { includes: ['cover_art', 'author', 'artist'] }
    });
    const m = data.data;

    const authors = m.relationships
      ?.filter(r => r.type === 'author')
      .map(r => r.attributes?.name)
      .filter(Boolean);

    res.json({
      id: m.id,
      title: m.attributes.title?.en || Object.values(m.attributes.title)[0],
      altTitles: m.attributes.altTitles?.map(t => Object.values(t)[0]).slice(0, 3),
      description: m.attributes.description?.en || '',
      status: m.attributes.status,
      year: m.attributes.year,
      contentRating: m.attributes.contentRating,
      originalLanguage: m.attributes.originalLanguage,
      tags: m.attributes.tags?.map(t => t.attributes.name.en).filter(Boolean),
      authors,
      coverUrl: getCoverUrl(m)
    });
  } catch (err) {
    console.error('Manga detail error:', err.message);
    res.status(500).json({ error: 'Failed to fetch manga details' });
  }
});

// GET /api/manga/:id/chapters?page=1
router.get('/:id/chapters', async (req, res) => {
  const { page = 1, limit = 50 } = req.query;
  const offset = (parseInt(page) - 1) * parseInt(limit);

  try {
    const { data } = await api.get('/chapter', {
      params: {
        manga: req.params.id,
        limit: parseInt(limit),
        offset,
        translatedLanguage: ['en'],
        'order[chapter]': 'desc',
        includes: ['scanlation_group']
      }
    });

    const chapters = data.data.map(c => ({
      id: c.id,
      chapter: c.attributes.chapter,
      title: c.attributes.title,
      pages: c.attributes.pages,
      publishAt: c.attributes.publishAt,
      group: c.relationships?.find(r => r.type === 'scanlation_group')?.attributes?.name
    }));

    res.json({ data: chapters, total: data.total });
  } catch (err) {
    console.error('Chapters error:', err.message);
    res.status(500).json({ error: 'Failed to fetch chapters' });
  }
});

// GET /api/manga/chapter/:chapterId/pages
router.get('/chapter/:chapterId/pages', async (req, res) => {
  try {
    const { data } = await api.get(`/at-home/server/${req.params.chapterId}`);
    const { baseUrl, chapter } = data;

    const pages = chapter.data.map((file, i) => ({
      index: i,
      url: `${baseUrl}/data/${chapter.hash}/${file}`,
      urlLow: `${baseUrl}/data-saver/${chapter.hash}/${chapter.dataSaver[i]}`
    }));

    res.json({ pages, total: pages.length });
  } catch (err) {
    console.error('Pages error:', err.message);
    res.status(500).json({ error: 'Failed to fetch chapter pages' });
  }
});

module.exports = router;
