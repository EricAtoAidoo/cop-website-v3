// backend/server.js  –  The Church of Pentecost, Mankessim Area, Estate District
require('dotenv').config();
const express  = require('express');
const cors     = require('cors');
const path     = require('path');
const fs       = require('fs');

const app = express();
const PORT = process.env.PORT || 5000;

// ── Ensure uploads directory ─────────────────────────────────
const UPLOADS_DIR = process.env.UPLOADS_DIR
  ? path.resolve(process.env.UPLOADS_DIR)
  : path.join(__dirname, 'uploads');
['images','videos','documents','audio'].forEach(sub =>
  fs.mkdirSync(path.join(UPLOADS_DIR, sub), { recursive: true })
);

// ── Middleware ───────────────────────────────────────────────
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ── Static uploads ───────────────────────────────────────────
app.use('/uploads', express.static(UPLOADS_DIR));

// ── Routes ───────────────────────────────────────────────────
app.use('/api/auth',    require('./routes/auth'));
app.use('/api/menus',   require('./routes/menus'));
app.use('/api/media',   require('./routes/media'));
app.use('/api',         require('./routes/content'));

// ── Health check ─────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', church: 'The Church of Pentecost – Mankessim Area, Estate District', time: new Date() });
});

// ── Error handler ────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Server error' });
});

app.listen(PORT, () =>
  console.log(`\n✝  COP Estate District API running on http://localhost:${PORT}\n`)
);

module.exports = app;
