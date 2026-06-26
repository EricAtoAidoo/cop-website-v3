// backend/routes/media.js
const router = require('express').Router();
const path   = require('path');
const fs     = require('fs');
const { queryAll, queryOne, query } = require('../db');
const { authenticate, requireAdmin } = require('../middleware/auth');
const { upload, UPLOADS_DIR } = require('../middleware/upload');

function fileType(mime) {
  if (mime.startsWith('image/')) return 'image';
  if (mime.startsWith('video/')) return 'video';
  if (mime.startsWith('audio/')) return 'audio';
  return 'document';
}

// ── Upload one or many files ─────────────────────────────────
router.post('/upload', authenticate, requireAdmin,
  upload.array('files', 20),
  async (req, res) => {
    const { menu_id, page_id, title, description, category } = req.body;
    const saved = [];

    for (const file of req.files) {
      const ft   = fileType(file.mimetype);
      const sub  = ft === 'image' ? 'images' : ft === 'video' ? 'videos' : ft === 'audio' ? 'audio' : 'documents';
      const url  = `/uploads/${sub}/${file.filename}`;

      const row = await queryOne(
        `INSERT INTO media (menu_id,page_id,title,description,file_url,file_name,file_type,mime_type,file_size,category,uploaded_by)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
        [menu_id||null, page_id||null, title||file.originalname, description||null,
         url, file.originalname, ft, file.mimetype, file.size, category||null, req.user.id]
      );
      saved.push(row);
    }
    res.status(201).json(saved);
  }
);

// ── GET all media (admin) ────────────────────────────────────
router.get('/', authenticate, requireAdmin, async (req, res) => {
  const { menu_id, file_type: ft } = req.query;
  let sql = 'SELECT m.*,u.full_name AS uploader FROM media m LEFT JOIN users u ON m.uploaded_by=u.id WHERE 1=1';
  const params = [];
  if (menu_id) { params.push(menu_id); sql += ` AND m.menu_id=$${params.length}`; }
  if (ft)      { params.push(ft);      sql += ` AND m.file_type=$${params.length}`; }
  sql += ' ORDER BY m.created_at DESC';
  const rows = await queryAll(sql, params);
  res.json(rows);
});

// ── DELETE media ──────────────────────────────────────────────
router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  const row = await queryOne('SELECT * FROM media WHERE id=$1', [req.params.id]);
  if (!row) return res.status(404).json({ error: 'Not found' });

  // Delete physical file
  const fullPath = path.join(UPLOADS_DIR, '..', row.file_url);
  if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);

  await query('DELETE FROM media WHERE id=$1', [row.id]);
  res.json({ message: 'Deleted' });
});

module.exports = router;
