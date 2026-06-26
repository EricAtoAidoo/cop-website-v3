// backend/routes/menus.js
const router = require('express').Router();
const { queryAll, queryOne, query } = require('../db');
const { authenticate, requireAdmin } = require('../middleware/auth');

function slugify(str) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
}

// ── GET all visible menus (public) ──────────────────────────
router.get('/', async (req, res) => {
  const menus = await queryAll(
    'SELECT * FROM menus WHERE is_visible=true ORDER BY position ASC, created_at ASC'
  );
  res.json(menus);
});

// ── GET all menus incl hidden (admin) ───────────────────────
router.get('/all', authenticate, requireAdmin, async (req, res) => {
  const menus = await queryAll('SELECT * FROM menus ORDER BY position ASC, created_at ASC');
  res.json(menus);
});

// ── GET single menu by slug (public) ────────────────────────
router.get('/:slug', async (req, res) => {
  const menu = await queryOne('SELECT * FROM menus WHERE slug=$1', [req.params.slug]);
  if (!menu) return res.status(404).json({ error: 'Menu not found' });

  // Also return pages, media, sermons, announcements, events, documents, articles, gallery
  const [pages, media, announcements, events, sermons, gallery, documents, articles] = await Promise.all([
    queryAll('SELECT * FROM pages WHERE menu_id=$1 AND is_published=true ORDER BY created_at DESC', [menu.id]),
    queryAll('SELECT * FROM media WHERE menu_id=$1 ORDER BY created_at DESC', [menu.id]),
    queryAll('SELECT a.*,u.full_name AS author_name FROM announcements a LEFT JOIN users u ON a.author_id=u.id WHERE a.menu_id=$1 AND a.is_published=true ORDER BY a.created_at DESC', [menu.id]),
    queryAll('SELECT * FROM events WHERE menu_id=$1 AND is_published=true ORDER BY event_date ASC', [menu.id]),
    queryAll('SELECT * FROM sermons WHERE menu_id=$1 AND is_published=true ORDER BY date_preached DESC', [menu.id]),
    queryAll('SELECT * FROM gallery WHERE menu_id=$1 ORDER BY created_at DESC', [menu.id]),
    queryAll('SELECT * FROM documents WHERE menu_id=$1 AND is_published=true ORDER BY created_at DESC', [menu.id]),
    queryAll('SELECT a.*,u.full_name AS author_name FROM articles a LEFT JOIN users u ON a.author_id=u.id WHERE a.menu_id=$1 AND a.is_published=true ORDER BY a.created_at DESC', [menu.id]),
  ]);

  res.json({ menu, pages, media, announcements, events, sermons, gallery, documents, articles });
});

// ── CREATE menu (admin) ──────────────────────────────────────
router.post('/', authenticate, requireAdmin, async (req, res) => {
  const { label, icon, position, is_visible, parent_id } = req.body;
  if (!label) return res.status(400).json({ error: 'label required' });

  let slug = slugify(label);
  // Ensure unique slug
  const existing = await queryOne('SELECT id FROM menus WHERE slug=$1', [slug]);
  if (existing) slug = slug + '-' + Date.now().toString(36);

  const menu = await queryOne(
    `INSERT INTO menus (label,slug,icon,position,is_visible,parent_id,created_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
    [label, slug, icon || null, position ?? 0, is_visible !== false, parent_id || null, req.user.id]
  );
  res.status(201).json(menu);
});

// ── UPDATE menu (admin) ──────────────────────────────────────
router.put('/:id', authenticate, requireAdmin, async (req, res) => {
  const { label, icon, position, is_visible, parent_id } = req.body;
  const menu = await queryOne(
    `UPDATE menus SET label=COALESCE($1,label), icon=COALESCE($2,icon),
     position=COALESCE($3,position), is_visible=COALESCE($4,is_visible),
     parent_id=$5, updated_at=NOW() WHERE id=$6 RETURNING *`,
    [label, icon, position, is_visible, parent_id || null, req.params.id]
  );
  if (!menu) return res.status(404).json({ error: 'Menu not found' });
  res.json(menu);
});

// ── REORDER menus (admin) – expects [{id, position}] ────────
router.patch('/reorder', authenticate, requireAdmin, async (req, res) => {
  const { items } = req.body; // [{id, position}]
  for (const { id, position } of items) {
    await query('UPDATE menus SET position=$1 WHERE id=$2', [position, id]);
  }
  res.json({ message: 'Order updated' });
});

// ── DELETE menu (admin) ──────────────────────────────────────
router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  await query('DELETE FROM menus WHERE id=$1', [req.params.id]);
  res.json({ message: 'Deleted' });
});

module.exports = router;
