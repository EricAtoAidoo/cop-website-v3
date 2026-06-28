// backend/routes/content.js  –  All content endpoints
const router = require('express').Router();
const { queryAll, queryOne, query } = require('../db');
const { authenticate, requireAdmin, requireSuperAdmin } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

// ══════════════════════════════════════════════════════════════
//  HELPER
// ══════════════════════════════════════════════════════════════
function slugify(str) {
  return str.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') + '-' + Date.now().toString(36);
}

// ══════════════════════════════════════════════════════════════
//  PAGES
// ══════════════════════════════════════════════════════════════
router.get('/pages', async (req, res) => {
  const { menu_id } = req.query;
  const rows = await queryAll(
    `SELECT p.*,u.full_name AS author FROM pages p LEFT JOIN users u ON p.created_by=u.id
     WHERE ($1::uuid IS NULL OR p.menu_id=$1) AND p.is_published=true ORDER BY p.created_at DESC`,
    [menu_id || null]
  );
  res.json(rows);
});

router.get('/pages/all', authenticate, requireAdmin, async (req, res) => {
  const rows = await queryAll(
    `SELECT p.*,u.full_name AS author, m.label AS menu_label
     FROM pages p LEFT JOIN users u ON p.created_by=u.id
     LEFT JOIN menus m ON p.menu_id=m.id ORDER BY p.created_at DESC`
  );
  res.json(rows);
});

router.post('/pages', authenticate, requireAdmin,
  upload.single('cover'), async (req, res) => {
  const { menu_id, title, content, meta_desc, is_published, sort_order } = req.body;
  if (!menu_id || !title) return res.status(400).json({ error: 'menu_id and title required' });
  const slug = slugify(title);
  const cover_url = req.file ? `/uploads/images/${req.file.filename}` : req.body.cover_url || null;
  const row = await queryOne(
    `INSERT INTO pages (menu_id,title,slug,content,cover_url,meta_desc,is_published,sort_order,created_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
    [menu_id, title, slug, content||null, cover_url, meta_desc||null, is_published==='true'||is_published===true, parseInt(sort_order)||1, req.user.id]
  );
  res.status(201).json(row);
});

router.put('/pages/:id', authenticate, requireAdmin,
  upload.single('cover'), async (req, res) => {
 const { title, content, meta_desc, is_published, menu_id, sort_order } = req.body;
  const cover_url = req.file ? `/uploads/images/${req.file.filename}` : req.body.cover_url;
  const row = await queryOne(
    `UPDATE pages SET title=COALESCE($1,title), content=COALESCE($2,content),
     cover_url=COALESCE($3,cover_url), meta_desc=COALESCE($4,meta_desc),
     is_published=COALESCE($5,is_published), menu_id=COALESCE($6,menu_id),
     sort_order=COALESCE($7,sort_order), updated_at=NOW()
     WHERE id=$8 RETURNING *`,
    [title, content, cover_url, meta_desc, is_published!=null?(is_published==='true'||is_published===true):null, menu_id||null, sort_order?parseInt(sort_order):null, req.params.id]
  );
  res.json(row);
});

router.delete('/pages/:id', authenticate, requireAdmin, async (req, res) => {
  await query('DELETE FROM pages WHERE id=$1', [req.params.id]);
  res.json({ message: 'Deleted' });
});

// ══════════════════════════════════════════════════════════════
//  ANNOUNCEMENTS
// ══════════════════════════════════════════════════════════════
router.get('/announcements', async (req, res) => {
  const { menu_id, q } = req.query;
  let sql = `SELECT a.*,u.full_name AS author_name FROM announcements a
             LEFT JOIN users u ON a.author_id=u.id WHERE a.is_published=true`;
  const p = [];
  if (menu_id) { p.push(menu_id); sql += ` AND a.menu_id=$${p.length}`; }
  if (q)       { p.push(`%${q}%`); sql += ` AND (a.title ILIKE $${p.length} OR a.content ILIKE $${p.length})`; }
  sql += ' ORDER BY a.created_at DESC';
  res.json(await queryAll(sql, p));
});

router.get('/announcements/all', authenticate, requireAdmin, async (req, res) => {
  const rows = await queryAll(
    `SELECT a.*,u.full_name AS author_name,m.label AS menu_label
     FROM announcements a LEFT JOIN users u ON a.author_id=u.id
     LEFT JOIN menus m ON a.menu_id=m.id ORDER BY a.created_at DESC`
  );
  res.json(rows);
});

router.post('/announcements', authenticate, requireAdmin,
  upload.single('cover'), async (req, res) => {
  const { menu_id, title, content, category, is_published } = req.body;
  if (!title || !content) return res.status(400).json({ error: 'title and content required' });
  const cover_url = req.file ? `/uploads/images/${req.file.filename}` : req.body.cover_url || null;
  const row = await queryOne(
    `INSERT INTO announcements (menu_id,title,content,category,is_published,cover_url,author_id)
     VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
    [menu_id||null, title, content, category||null, is_published==='true'||is_published===true, cover_url, req.user.id]
  );
  res.status(201).json(row);
});

router.put('/announcements/:id', authenticate, requireAdmin,
  upload.single('cover'), async (req, res) => {
  const { title, content, category, is_published, menu_id } = req.body;
  const cover_url = req.file ? `/uploads/images/${req.file.filename}` : req.body.cover_url;
  const row = await queryOne(
    `UPDATE announcements SET title=COALESCE($1,title), content=COALESCE($2,content),
     category=COALESCE($3,category), is_published=COALESCE($4,is_published),
     cover_url=COALESCE($5,cover_url), menu_id=COALESCE($6,menu_id), updated_at=NOW()
     WHERE id=$7 RETURNING *`,
    [title, content, category, is_published!=null?(is_published==='true'||is_published===true):null, cover_url, menu_id||null, req.params.id]
  );
  res.json(row);
});

router.delete('/announcements/:id', authenticate, requireAdmin, async (req, res) => {
  await query('DELETE FROM announcements WHERE id=$1', [req.params.id]);
  res.json({ message: 'Deleted' });
});

// ══════════════════════════════════════════════════════════════
//  EVENTS
// ══════════════════════════════════════════════════════════════
router.get('/events', async (req, res) => {
  const { menu_id } = req.query;
  const rows = await queryAll(
    `SELECT * FROM events WHERE is_published=true ${menu_id?'AND menu_id=$1':''} ORDER BY event_date ASC`,
    menu_id ? [menu_id] : []
  );
  res.json(rows);
});

router.get('/events/all', authenticate, requireAdmin, async (req, res) => {
  const rows = await queryAll(
    `SELECT e.*,m.label AS menu_label FROM events e LEFT JOIN menus m ON e.menu_id=m.id ORDER BY e.created_at DESC`
  );
  res.json(rows);
});

router.post('/events', authenticate, requireAdmin,
  upload.single('flyer'), async (req, res) => {
  const { menu_id, title, description, event_date, event_time, venue, is_published } = req.body;
  if (!title) return res.status(400).json({ error: 'title required' });
  const flyer_url = req.file ? `/uploads/images/${req.file.filename}` : req.body.flyer_url || null;
  const row = await queryOne(
    `INSERT INTO events (menu_id,title,description,event_date,event_time,venue,flyer_url,is_published,created_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
    [menu_id||null, title, description||null, event_date||null, event_time||null, venue||null, flyer_url, is_published==='true'||is_published===true, req.user.id]
  );
  res.status(201).json(row);
});

router.put('/events/:id', authenticate, requireAdmin,
  upload.single('flyer'), async (req, res) => {
  const { title, description, event_date, event_time, venue, is_published, menu_id } = req.body;
  const flyer_url = req.file ? `/uploads/images/${req.file.filename}` : req.body.flyer_url;
  const row = await queryOne(
    `UPDATE events SET title=COALESCE($1,title), description=COALESCE($2,description),
     event_date=COALESCE($3,event_date), event_time=COALESCE($4,event_time),
     venue=COALESCE($5,venue), flyer_url=COALESCE($6,flyer_url),
     is_published=COALESCE($7,is_published), menu_id=COALESCE($8,menu_id), updated_at=NOW()
     WHERE id=$9 RETURNING *`,
    [title, description, event_date||null, event_time, venue, flyer_url, is_published!=null?(is_published==='true'||is_published===true):null, menu_id||null, req.params.id]
  );
  res.json(row);
});

router.delete('/events/:id', authenticate, requireAdmin, async (req, res) => {
  await query('DELETE FROM events WHERE id=$1', [req.params.id]);
  res.json({ message: 'Deleted' });
});

// ══════════════════════════════════════════════════════════════
//  SERMONS
// ══════════════════════════════════════════════════════════════
router.get('/sermons', async (req, res) => {
  const { menu_id, q } = req.query;
  let sql = 'SELECT * FROM sermons WHERE is_published=true';
  const p = [];
  if (menu_id) { p.push(menu_id); sql += ` AND menu_id=$${p.length}`; }
  if (q)       { p.push(`%${q}%`); sql += ` AND (title ILIKE $${p.length} OR speaker ILIKE $${p.length})`; }
  sql += ' ORDER BY date_preached DESC';
  res.json(await queryAll(sql, p));
});

router.get('/sermons/all', authenticate, requireAdmin, async (req, res) => {
  const rows = await queryAll(
    `SELECT s.*,m.label AS menu_label FROM sermons s LEFT JOIN menus m ON s.menu_id=m.id ORDER BY s.created_at DESC`
  );
  res.json(rows);
});

router.post('/sermons', authenticate, requireAdmin,
  upload.fields([{name:'thumbnail',maxCount:1},{name:'audio',maxCount:1},{name:'notes',maxCount:1}]),
  async (req, res) => {
  const { menu_id,title,speaker,series,description,video_url,date_preached,is_published } = req.body;
  if (!title) return res.status(400).json({ error: 'title required' });
  const thumb   = req.files?.thumbnail?.[0] ? `/uploads/images/${req.files.thumbnail[0].filename}` : req.body.thumbnail_url||null;
  const audio   = req.files?.audio?.[0]     ? `/uploads/audio/${req.files.audio[0].filename}`      : req.body.audio_url||null;
  const notes   = req.files?.notes?.[0]     ? `/uploads/documents/${req.files.notes[0].filename}`  : req.body.notes_url||null;
  const row = await queryOne(
    `INSERT INTO sermons (menu_id,title,speaker,series,description,video_url,audio_url,notes_url,thumbnail_url,date_preached,is_published,created_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *`,
    [menu_id||null, title, speaker||null, series||null, description||null, video_url||null, audio, notes, thumb, date_preached||null, is_published==='true'||is_published===true, req.user.id]
  );
  res.status(201).json(row);
});

router.put('/sermons/:id', authenticate, requireAdmin,
  upload.fields([{name:'thumbnail',maxCount:1},{name:'audio',maxCount:1},{name:'notes',maxCount:1}]),
  async (req, res) => {
  const { title,speaker,series,description,video_url,date_preached,is_published,menu_id } = req.body;
  const thumb = req.files?.thumbnail?.[0] ? `/uploads/images/${req.files.thumbnail[0].filename}` : req.body.thumbnail_url;
  const audio = req.files?.audio?.[0]     ? `/uploads/audio/${req.files.audio[0].filename}`      : req.body.audio_url;
  const notes = req.files?.notes?.[0]     ? `/uploads/documents/${req.files.notes[0].filename}`  : req.body.notes_url;
  const row = await queryOne(
    `UPDATE sermons SET title=COALESCE($1,title), speaker=COALESCE($2,speaker),
     series=COALESCE($3,series), description=COALESCE($4,description),
     video_url=COALESCE($5,video_url), audio_url=COALESCE($6,audio_url),
     notes_url=COALESCE($7,notes_url), thumbnail_url=COALESCE($8,thumbnail_url),
     date_preached=COALESCE($9,date_preached), is_published=COALESCE($10,is_published),
     menu_id=COALESCE($11,menu_id), updated_at=NOW() WHERE id=$12 RETURNING *`,
    [title,speaker,series,description,video_url,audio,notes,thumb,date_preached||null,
     is_published!=null?(is_published==='true'||is_published===true):null, menu_id||null, req.params.id]
  );
  res.json(row);
});

router.delete('/sermons/:id', authenticate, requireAdmin, async (req, res) => {
  await query('DELETE FROM sermons WHERE id=$1', [req.params.id]);
  res.json({ message: 'Deleted' });
});

// ══════════════════════════════════════════════════════════════
//  GALLERY
// ══════════════════════════════════════════════════════════════
router.get('/gallery', async (req, res) => {
  const { menu_id, category } = req.query;
  let sql = 'SELECT * FROM gallery WHERE 1=1';
  const p = [];
  if (menu_id)  { p.push(menu_id);  sql += ` AND menu_id=$${p.length}`; }
  if (category) { p.push(category); sql += ` AND category=$${p.length}`; }
  sql += ' ORDER BY created_at DESC';
  res.json(await queryAll(sql, p));
});

router.post('/gallery', authenticate, requireAdmin,
  upload.array('files', 30), async (req, res) => {
  const { menu_id, title, description, category } = req.body;
  const saved = [];
  for (const file of req.files) {
    const ft  = file.mimetype.startsWith('video/') ? 'video' : 'image';
    const sub = ft === 'video' ? 'videos' : 'images';
    const row = await queryOne(
      `INSERT INTO gallery (menu_id,title,description,file_url,file_type,category,uploaded_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [menu_id||null, title||file.originalname, description||null, `/uploads/${sub}/${file.filename}`, ft, category||null, req.user.id]
    );
    saved.push(row);
  }
  res.status(201).json(saved);
});

router.delete('/gallery/:id', authenticate, requireAdmin, async (req, res) => {
  await query('DELETE FROM gallery WHERE id=$1', [req.params.id]);
  res.json({ message: 'Deleted' });
});

// ══════════════════════════════════════════════════════════════
//  DOCUMENTS
// ══════════════════════════════════════════════════════════════
router.get('/documents', async (req, res) => {
  const { menu_id, category } = req.query;
  let sql = 'SELECT * FROM documents WHERE is_published=true';
  const p = [];
  if (menu_id)  { p.push(menu_id);  sql += ` AND menu_id=$${p.length}`; }
  if (category) { p.push(category); sql += ` AND category=$${p.length}`; }
  sql += ' ORDER BY created_at DESC';
  res.json(await queryAll(sql, p));
});

router.get('/documents/all', authenticate, requireAdmin, async (req, res) => {
  const rows = await queryAll(
    `SELECT d.*,m.label AS menu_label FROM documents d LEFT JOIN menus m ON d.menu_id=m.id ORDER BY d.created_at DESC`
  );
  res.json(rows);
});

router.post('/documents', authenticate, requireAdmin,
  upload.single('file'), async (req, res) => {
  const { menu_id, title, description, category, is_published } = req.body;
  if (!req.file) return res.status(400).json({ error: 'file required' });
  const sub = 'documents';
  const row = await queryOne(
    `INSERT INTO documents (menu_id,title,description,file_url,file_name,file_type,file_size,category,is_published,uploaded_by)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
    [menu_id||null, title||req.file.originalname, description||null,
     `/uploads/${sub}/${req.file.filename}`, req.file.originalname,
     req.file.mimetype, req.file.size, category||null,
     is_published==='true'||is_published===true, req.user.id]
  );
  res.status(201).json(row);
});

router.delete('/documents/:id', authenticate, requireAdmin, async (req, res) => {
  await query('DELETE FROM documents WHERE id=$1', [req.params.id]);
  res.json({ message: 'Deleted' });
});

// ══════════════════════════════════════════════════════════════
//  ARTICLES / BLOG
// ══════════════════════════════════════════════════════════════
router.get('/articles', async (req, res) => {
  const { menu_id, category, q } = req.query;
  let sql = `SELECT a.*,u.full_name AS author_name FROM articles a LEFT JOIN users u ON a.author_id=u.id WHERE a.is_published=true`;
  const p = [];
  if (menu_id)  { p.push(menu_id);  sql += ` AND a.menu_id=$${p.length}`; }
  if (category) { p.push(category); sql += ` AND a.category=$${p.length}`; }
  if (q)        { p.push(`%${q}%`); sql += ` AND (a.title ILIKE $${p.length} OR a.excerpt ILIKE $${p.length})`; }
  sql += ' ORDER BY a.created_at DESC';
  res.json(await queryAll(sql, p));
});

router.get('/articles/all', authenticate, requireAdmin, async (req, res) => {
  const rows = await queryAll(
    `SELECT a.*,u.full_name AS author_name,m.label AS menu_label
     FROM articles a LEFT JOIN users u ON a.author_id=u.id
     LEFT JOIN menus m ON a.menu_id=m.id ORDER BY a.created_at DESC`
  );
  res.json(rows);
});

router.post('/articles', authenticate, requireAdmin,
  upload.single('cover'), async (req, res) => {
  const { menu_id, title, content, excerpt, category, is_published } = req.body;
  if (!title) return res.status(400).json({ error: 'title required' });
  const slug = slugify(title);
  const cover_url = req.file ? `/uploads/images/${req.file.filename}` : req.body.cover_url || null;
  const row = await queryOne(
    `INSERT INTO articles (menu_id,title,slug,content,excerpt,cover_url,category,is_published,author_id)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
    [menu_id||null, title, slug, content||null, excerpt||null, cover_url, category||null, is_published==='true'||is_published===true, req.user.id]
  );
  res.status(201).json(row);
});

router.put('/articles/:id', authenticate, requireAdmin,
  upload.single('cover'), async (req, res) => {
  const { title, content, excerpt, category, is_published, menu_id } = req.body;
  const cover_url = req.file ? `/uploads/images/${req.file.filename}` : req.body.cover_url;
  const row = await queryOne(
    `UPDATE articles SET title=COALESCE($1,title), content=COALESCE($2,content),
     excerpt=COALESCE($3,excerpt), cover_url=COALESCE($4,cover_url),
     category=COALESCE($5,category), is_published=COALESCE($6,is_published),
     menu_id=COALESCE($7,menu_id), updated_at=NOW() WHERE id=$8 RETURNING *`,
    [title, content, excerpt, cover_url, category,
     is_published!=null?(is_published==='true'||is_published===true):null, menu_id||null, req.params.id]
  );
  res.json(row);
});

router.delete('/articles/:id', authenticate, requireAdmin, async (req, res) => {
  await query('DELETE FROM articles WHERE id=$1', [req.params.id]);
  res.json({ message: 'Deleted' });
});

// ══════════════════════════════════════════════════════════════
//  CONTACT
// ══════════════════════════════════════════════════════════════
router.post('/contact', async (req, res) => {
  const { full_name, email, phone, subject, message } = req.body;
  if (!full_name || !email || !message) return res.status(400).json({ error: 'full_name, email and message required' });
  const row = await queryOne(
    `INSERT INTO contact_messages (full_name,email,phone,subject,message) VALUES ($1,$2,$3,$4,$5) RETURNING *`,
    [full_name, email, phone||null, subject||null, message]
  );
  res.status(201).json(row);
});

router.get('/contact', authenticate, requireAdmin, async (req, res) => {
  const rows = await queryAll('SELECT * FROM contact_messages ORDER BY created_at DESC');
  res.json(rows);
});

router.patch('/contact/:id/read', authenticate, requireAdmin, async (req, res) => {
  await query('UPDATE contact_messages SET is_read=true WHERE id=$1', [req.params.id]);
  res.json({ message: 'Marked as read' });
});

// ══════════════════════════════════════════════════════════════
//  SETTINGS
// ══════════════════════════════════════════════════════════════
router.get('/settings', async (req, res) => {
  const rows = await queryAll('SELECT key,value FROM settings ORDER BY key');
  const obj = {};
  rows.forEach(r => obj[r.key] = r.value);
  res.json(obj);
});

router.put('/settings', authenticate, requireAdmin, async (req, res) => {
  const entries = Object.entries(req.body);
  for (const [key, value] of entries) {
    await query(
      `INSERT INTO settings (key,value,updated_at) VALUES ($1,$2,NOW())
       ON CONFLICT (key) DO UPDATE SET value=$2, updated_at=NOW()`,
      [key, value]
    );
  }
  res.json({ message: 'Settings saved' });
});

// ══════════════════════════════════════════════════════════════
//  USERS (admin)
// ══════════════════════════════════════════════════════════════
router.get('/users', authenticate, requireAdmin, async (req, res) => {
  const rows = await queryAll(
    'SELECT id,full_name,email,role,department,phone,is_active,created_at FROM users ORDER BY created_at DESC'
  );
  res.json(rows);
});

router.put('/users/:id/role', authenticate, requireSuperAdmin, async (req, res) => {
  const target = await queryOne('SELECT role FROM users WHERE id=$1', [req.params.id]);
  if (target?.role === 'superadmin') return res.status(403).json({ error: 'Superadmin role cannot be changed' });
  const { role } = req.body;
  if (!['superadmin','admin','member'].includes(role)) return res.status(400).json({ error: 'Invalid role' });
  const row = await queryOne(
    'UPDATE users SET role=$1, updated_at=NOW() WHERE id=$2 RETURNING id,full_name,email,role',
    [role, req.params.id]
  );
  res.json(row);
});

router.patch('/users/:id/status', authenticate, requireSuperAdmin, async (req, res) => {
  const target = await queryOne('SELECT role FROM users WHERE id=$1', [req.params.id]);
  if (target?.role === 'superadmin') return res.status(403).json({ error: 'Superadmin status cannot be changed' });
  const { is_active } = req.body;
  await query('UPDATE users SET is_active=$1,updated_at=NOW() WHERE id=$2', [is_active, req.params.id]);
  res.json({ message: 'Updated' });
});

router.delete('/users/:id', authenticate, requireSuperAdmin, async (req, res) => {
  const target = await queryOne('SELECT role FROM users WHERE id=$1', [req.params.id]);
  if (!target) return res.status(404).json({ error: 'User not found' });
  if (target.role === 'superadmin') return res.status(403).json({ error: 'Superadmin accounts cannot be deleted' });
  await query('DELETE FROM users WHERE id=$1', [req.params.id]);
  res.json({ message: 'Deleted' });
});

// ══════════════════════════════════════════════════════════════
//  DASHBOARD STATS
// ══════════════════════════════════════════════════════════════
router.get('/stats', authenticate, requireAdmin, async (req, res) => {
  const [members, announcements, events, sermons, gallery, documents, articles, messages, menus] = await Promise.all([
    queryOne('SELECT COUNT(*) FROM users WHERE role=\'member\''),
    queryOne('SELECT COUNT(*) FROM announcements'),
    queryOne('SELECT COUNT(*) FROM events'),
    queryOne('SELECT COUNT(*) FROM sermons'),
    queryOne('SELECT COUNT(*) FROM gallery'),
    queryOne('SELECT COUNT(*) FROM documents'),
    queryOne('SELECT COUNT(*) FROM articles'),
    queryOne('SELECT COUNT(*) FROM contact_messages WHERE is_read=false'),
    queryOne('SELECT COUNT(*) FROM menus'),
  ]);
  res.json({
    members:       parseInt(members?.count||0),
    announcements: parseInt(announcements?.count||0),
    events:        parseInt(events?.count||0),
    sermons:       parseInt(sermons?.count||0),
    gallery:       parseInt(gallery?.count||0),
    documents:     parseInt(documents?.count||0),
    articles:      parseInt(articles?.count||0),
    unread_messages: parseInt(messages?.count||0),
    menus:         parseInt(menus?.count||0),
  });
});

module.exports = router;
