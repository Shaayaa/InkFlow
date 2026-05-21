require('dotenv').config();
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const mangaRoutes = require('./routes/manga');
const libraryRoutes = require('./routes/library');

const app = express();
const PORT = process.env.PORT || 3000;
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:4200';

// Middleware
app.use(cors({ origin: CORS_ORIGIN, methods: ['GET', 'POST', 'DELETE', 'PATCH'] }));
app.use(express.json());

// Rate limiting — be polite to MangaDex
const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100,
  message: { error: 'Too many requests, slow down!' }
});
app.use('/api/manga', limiter);

// Routes
app.use('/api/manga', mangaRoutes);
app.use('/api/library', libraryRoutes);

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

// 404
app.use((req, res) => res.status(404).json({ error: 'Route not found' }));

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`\n🚀 InkFlow backend running at http://localhost:${PORT}`);
  console.log(`📚 MangaDex API proxy ready`);
  console.log(`💾 SQLite database initialized\n`);
});
