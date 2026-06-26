-- ============================================================
--  THE CHURCH OF PENTECOST – MANKESSIM AREA, ESTATE DISTRICT
--  Full Database Schema (PostgreSQL)
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ── USERS ────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name    VARCHAR(150) NOT NULL,
  email        VARCHAR(200) UNIQUE NOT NULL,
  password     TEXT NOT NULL,
  role         VARCHAR(30) NOT NULL DEFAULT 'member'
               CHECK (role IN ('superadmin','admin','member')),
  department   VARCHAR(100),
  phone        VARCHAR(30),
  avatar_url   TEXT,
  is_active    BOOLEAN DEFAULT TRUE,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ── MENUS ────────────────────────────────────────────────────
-- Dynamic nav menus created by admin
CREATE TABLE IF NOT EXISTS menus (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  label        VARCHAR(100) NOT NULL,
  slug         VARCHAR(100) UNIQUE NOT NULL,
  icon         VARCHAR(50),
  position     INTEGER DEFAULT 0,
  is_visible   BOOLEAN DEFAULT TRUE,
  parent_id    UUID REFERENCES menus(id) ON DELETE SET NULL,
  created_by   UUID REFERENCES users(id),
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ── PAGES (content blocks linked to menus) ───────────────────
CREATE TABLE IF NOT EXISTS pages (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  menu_id      UUID NOT NULL REFERENCES menus(id) ON DELETE CASCADE,
  title        VARCHAR(250) NOT NULL,
  slug         VARCHAR(250) UNIQUE NOT NULL,
  content      TEXT,                        -- rich HTML content
  cover_url    TEXT,
  is_published BOOLEAN DEFAULT FALSE,
  meta_desc    TEXT,
  created_by   UUID REFERENCES users(id),
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ── MEDIA (images / videos / documents) ──────────────────────
CREATE TABLE IF NOT EXISTS media (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  menu_id      UUID REFERENCES menus(id) ON DELETE SET NULL,
  page_id      UUID REFERENCES pages(id) ON DELETE SET NULL,
  title        VARCHAR(250),
  description  TEXT,
  file_url     TEXT NOT NULL,
  file_name    TEXT,
  file_type    VARCHAR(20)
               CHECK (file_type IN ('image','video','document','audio')),
  mime_type    VARCHAR(100),
  file_size    BIGINT,
  category     VARCHAR(100),
  uploaded_by  UUID REFERENCES users(id),
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ── ANNOUNCEMENTS ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS announcements (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  menu_id      UUID REFERENCES menus(id) ON DELETE SET NULL,
  title        VARCHAR(300) NOT NULL,
  content      TEXT NOT NULL,
  category     VARCHAR(80),
  is_published BOOLEAN DEFAULT FALSE,
  cover_url    TEXT,
  author_id    UUID REFERENCES users(id),
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ── EVENTS ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS events (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  menu_id      UUID REFERENCES menus(id) ON DELETE SET NULL,
  title        VARCHAR(300) NOT NULL,
  description  TEXT,
  event_date   DATE,
  event_time   VARCHAR(50),
  venue        VARCHAR(200),
  flyer_url    TEXT,
  is_published BOOLEAN DEFAULT FALSE,
  created_by   UUID REFERENCES users(id),
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ── SERMONS ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS sermons (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  menu_id       UUID REFERENCES menus(id) ON DELETE SET NULL,
  title         VARCHAR(300) NOT NULL,
  speaker       VARCHAR(150),
  series        VARCHAR(150),
  description   TEXT,
  video_url     TEXT,
  audio_url     TEXT,
  notes_url     TEXT,
  thumbnail_url TEXT,
  date_preached DATE,
  is_published  BOOLEAN DEFAULT FALSE,
  created_by    UUID REFERENCES users(id),
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ── GALLERY ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS gallery (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  menu_id      UUID REFERENCES menus(id) ON DELETE SET NULL,
  title        VARCHAR(250),
  description  TEXT,
  file_url     TEXT NOT NULL,
  file_type    VARCHAR(20) DEFAULT 'image',
  category     VARCHAR(100),
  uploaded_by  UUID REFERENCES users(id),
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ── DOCUMENTS ────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS documents (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  menu_id      UUID REFERENCES menus(id) ON DELETE SET NULL,
  title        VARCHAR(300) NOT NULL,
  description  TEXT,
  file_url     TEXT NOT NULL,
  file_name    TEXT,
  file_type    VARCHAR(20),
  file_size    BIGINT,
  category     VARCHAR(100),
  is_published BOOLEAN DEFAULT FALSE,
  uploaded_by  UUID REFERENCES users(id),
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ── BLOG / ARTICLES ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS articles (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  menu_id      UUID REFERENCES menus(id) ON DELETE SET NULL,
  title        VARCHAR(300) NOT NULL,
  slug         VARCHAR(300) UNIQUE NOT NULL,
  content      TEXT,
  excerpt      TEXT,
  cover_url    TEXT,
  category     VARCHAR(80),
  is_published BOOLEAN DEFAULT FALSE,
  author_id    UUID REFERENCES users(id),
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ── CONTACT MESSAGES ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS contact_messages (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  full_name    VARCHAR(150) NOT NULL,
  email        VARCHAR(200) NOT NULL,
  phone        VARCHAR(30),
  subject      VARCHAR(200),
  message      TEXT NOT NULL,
  is_read      BOOLEAN DEFAULT FALSE,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- ── SITE SETTINGS ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS settings (
  key          VARCHAR(100) PRIMARY KEY,
  value        TEXT,
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);

-- Default settings
INSERT INTO settings (key, value) VALUES
  ('church_name',       'The Church of Pentecost'),
  ('church_sub',        'Mankessim Area – Estate District'),
  ('church_address',    'Estate District, Mankessim, Central Region, Ghana'),
  ('church_phone',      ''),
  ('church_email',      ''),
  ('church_facebook',   ''),
  ('church_youtube',    ''),
  ('church_whatsapp',   ''),
  ('service_sunday',    ''),
  ('service_wednesday', ''),
  ('service_friday',    ''),
  ('hero_tagline',      'Transforming Lives Through the Power of the Holy Spirit'),
  ('logo_url',          '')
ON CONFLICT (key) DO NOTHING;

-- ── INDEXES ──────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_menus_position     ON menus(position);
CREATE INDEX IF NOT EXISTS idx_pages_menu         ON pages(menu_id);
CREATE INDEX IF NOT EXISTS idx_media_menu         ON media(menu_id);
CREATE INDEX IF NOT EXISTS idx_announcements_menu ON announcements(menu_id);
CREATE INDEX IF NOT EXISTS idx_events_menu        ON events(menu_id);
CREATE INDEX IF NOT EXISTS idx_sermons_menu       ON sermons(menu_id);
CREATE INDEX IF NOT EXISTS idx_gallery_menu       ON gallery(menu_id);
CREATE INDEX IF NOT EXISTS idx_documents_menu     ON documents(menu_id);
CREATE INDEX IF NOT EXISTS idx_articles_menu      ON articles(menu_id);
