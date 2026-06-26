# 🔥 The Church of Pentecost — Mankessim Area, Estate District
## Full-Stack Church Website

---

## 📁 Project Structure

```
cop-website/
├── cop-backend/              # Node.js + Express API
│   ├── routes/
│   │   ├── auth.js           # Login, register, JWT
│   │   ├── menus.js          # Dynamic menu builder
│   │   ├── media.js          # File uploads
│   │   └── content.js        # All content CRUD
│   ├── middleware/
│   │   ├── auth.js           # JWT middleware
│   │   └── upload.js         # Multer file handling
│   ├── db.js                 # PostgreSQL pool
│   ├── schema.sql            # Full database schema
│   ├── server.js             # Express entry point
│   └── .env                  # Environment variables
│
├── cop-frontend/             # React application
│   └── src/
│       ├── api/client.js     # Axios API wrapper
│       ├── contexts/         # Auth + Settings providers
│       ├── components/
│       │   ├── layout/       # Nav, Footer
│       │   ├── admin/        # Dashboard, MenuBuilder, ContentSection…
│       │   └── ui/           # FileUpload, RichEditor
│       ├── pages/
│       │   ├── public/       # Home, Menu, About, Contact, Login
│       │   └── admin/        # Admin dashboard container
│       └── index.css         # Global styles
│
├── schema.sql                # (copy) PostgreSQL schema
└── setup.sh                  # Automated setup script
```

---

## 🚀 Quick Start

### Prerequisites
| Tool | Version | Link |
|------|---------|------|
| Node.js | 18+ | https://nodejs.org |
| npm | 9+ | (with Node) |
| PostgreSQL | 14+ | https://postgresql.org |

### 1 — Clone / Extract the project
```bash
# If downloaded as zip, extract it
unzip cop-website.zip
cd cop-website
```

### 2 — Run the automated setup
```bash
bash setup.sh
```
This will:
- Create the PostgreSQL database
- Run the schema (all tables)
- Generate a `.env` with your credentials
- Install all dependencies
- Create your superadmin account

### 3 — Start the servers

**Terminal 1 — Backend API:**
```bash
cd cop-backend
npm start
# Running at http://localhost:5000
```

**Terminal 2 — Frontend:**
```bash
cd cop-frontend
npm start
# Running at http://localhost:3000
```

### 4 — Login
- Open http://localhost:3000
- Click **Login**
- Use the superadmin credentials you created during setup

---

## 🗄️ Manual Database Setup

If you prefer manual setup:

```bash
# 1. Create database
createdb cop_estate

# 2. Run schema
psql -U postgres -d cop_estate -f cop-backend/schema.sql

# 3. Create first admin (replace values)
psql -U postgres -d cop_estate -c "
  INSERT INTO users (full_name, email, password, role)
  VALUES (
    'Church Admin',
    'admin@copestategh.org',
    '\$2a\$12\$HASH_FROM_BCRYPT',
    'superadmin'
  );
"
```

Generate bcrypt hash:
```bash
node -e "const b=require('bcryptjs'); console.log(b.hashSync('YourPassword123',12))"
```

---

## ⚙️ Environment Variables

### Backend (`cop-backend/.env`)
```env
PORT=5000
NODE_ENV=production

DB_HOST=localhost
DB_PORT=5432
DB_NAME=cop_estate
DB_USER=postgres
DB_PASSWORD=your_secure_password

JWT_SECRET=your_64_char_random_secret
JWT_EXPIRES=7d

UPLOADS_DIR=./uploads
CLIENT_URL=https://yourdomain.com
```

### Frontend (`cop-frontend/.env`)
```env
REACT_APP_API_URL=https://api.yourdomain.com/api
```

---

## 🌐 Production Deployment

### Option A — Render + Vercel (Recommended Free Tier)

**Backend → Render.com**
1. Push `cop-backend/` to GitHub
2. Create new Web Service on Render
3. Build command: `npm install`
4. Start command: `node server.js`
5. Add all environment variables
6. Add a PostgreSQL database on Render (free tier available)

**Frontend → Vercel.com**
1. Push `cop-frontend/` to GitHub
2. Import project on Vercel
3. Set `REACT_APP_API_URL` to your Render backend URL
4. Deploy

### Option B — VPS (DigitalOcean / Hetzner)

```bash
# Install Node + PostgreSQL on server
sudo apt update && sudo apt install -y nodejs npm postgresql

# Clone your repo
git clone https://github.com/yourorg/cop-website.git
cd cop-website

# Setup database
sudo -u postgres createdb cop_estate
sudo -u postgres psql -d cop_estate -f cop-backend/schema.sql

# Backend with PM2
cd cop-backend
npm install
npm install -g pm2
pm2 start server.js --name cop-backend
pm2 save

# Frontend build
cd ../cop-frontend
npm install
npm run build
# Serve build/ with nginx

# Nginx config
# proxy_pass http://localhost:5000 for /api
# serve /var/www/cop-frontend/build for frontend
```

### Option C — Supabase (PostgreSQL) + Railway

Use Supabase for PostgreSQL hosting (free tier):
1. Create project at supabase.com
2. Run `schema.sql` in the Supabase SQL editor
3. Copy connection string to `cop-backend/.env`
4. Deploy backend to Railway.app

---

## 🔑 Roles & Permissions

| Role | Can Do |
|------|--------|
| `superadmin` | Everything + delete users |
| `admin` | All content management, settings, users |
| `member` | View published content, send contact messages |

Promote a user to admin from the dashboard:
**Admin → Members & Users → change role dropdown**

---

## 📋 Menu Builder Guide

The Menu Builder is the core feature of this website. Here's how it works:

1. **Go to Admin → Menu Builder**
2. **Click "Add Menu"** — give it a label, icon, and position
3. The menu appears immediately in the **navigation bar** at `/menu/your-slug`
4. **Add content** to the menu:
   - Go to Announcements → create one → select the menu in "Linked Menu"
   - Go to Sermons → upload one → select the menu
   - Go to Gallery → upload photos → select the menu
   - Same for Events, Documents, Articles, Pages
5. Visit `/menu/your-slug` — all linked content appears there with tabs

**Examples of menus you might create:**
| Label | Icon | What to add |
|-------|------|-------------|
| Sermons | 🎙️ | Sermon uploads |
| Gallery | 🖼️ | Photos & videos |
| Announcements | 📢 | Church news |
| Events | 📅 | Programs & flyers |
| Documents | 📁 | Manuals, reports |
| Devotionals | 📖 | Articles & blog posts |
| Youth | 👦 | Youth-specific content |
| Women's Ministry | 🌸 | Women's content |

---

## 📤 File Upload Limits & Types

| Type | Formats | Max Size |
|------|---------|---------|
| Images | JPG, PNG, GIF, WebP | 200 MB |
| Videos | MP4, WebM, OGG | 200 MB |
| Audio | MP3, WAV, OGG | 200 MB |
| Documents | PDF, DOCX, XLSX, PPTX | 200 MB |

For production, consider using **Cloudinary** or **AWS S3** for file storage.
Replace the `upload.js` middleware with cloud storage SDK calls.

---

## 🔧 Cloudinary Integration (Optional)

To store uploads on Cloudinary instead of local disk:

```bash
cd cop-backend
npm install cloudinary multer-storage-cloudinary
```

Update `middleware/upload.js`:
```js
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary,
  params: { folder: 'cop-estate', resource_type: 'auto' },
});
```

Add to `.env`:
```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

---

## 🗃️ Database Tables

| Table | Purpose |
|-------|---------|
| `users` | Members, admins, superadmins |
| `menus` | Dynamic navigation menus |
| `pages` | Rich text pages linked to menus |
| `media` | All uploaded files (images/video/audio/docs) |
| `announcements` | Church news & notices |
| `events` | Programs, conventions, meetings |
| `sermons` | Sermon video/audio/notes |
| `gallery` | Photo & video gallery |
| `documents` | Downloadable files |
| `articles` | Blog posts, devotionals |
| `contact_messages` | Contact form submissions |
| `settings` | Site-wide configuration |

---

## 🔌 API Endpoints

### Auth
```
POST   /api/auth/register     Register new member
POST   /api/auth/login        Login
GET    /api/auth/me           Get current user (auth required)
PUT    /api/auth/password     Change password
```

### Menus
```
GET    /api/menus             Get all visible menus (public)
GET    /api/menus/all         Get all menus including hidden (admin)
GET    /api/menus/:slug       Get menu + all linked content (public)
POST   /api/menus             Create menu (admin)
PUT    /api/menus/:id         Update menu (admin)
DELETE /api/menus/:id         Delete menu (admin)
```

### Content (all support admin CRUD)
```
GET/POST         /api/announcements
GET/POST         /api/events
GET/POST         /api/sermons
GET/POST         /api/gallery
GET/POST         /api/documents
GET/POST         /api/articles
GET/POST         /api/pages
PUT/DELETE       /api/{resource}/:id
```

### Upload
```
POST   /api/media/upload      Upload files (admin, multipart)
GET    /api/media             List all media (admin)
DELETE /api/media/:id         Delete media file (admin)
```

### Settings & Contact
```
GET    /api/settings          Get site settings (public)
PUT    /api/settings          Save settings (admin)
POST   /api/contact           Submit contact form (public)
GET    /api/contact           Get all messages (admin)
GET    /api/stats             Dashboard stats (admin)
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6 |
| Styling | Pure CSS with CSS Variables |
| Rich Text | React Quill |
| HTTP Client | Axios |
| Notifications | React Hot Toast |
| Backend | Node.js 18, Express 5 |
| Database | PostgreSQL 14+ |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| File Uploads | Multer |
| DB Client | node-postgres (pg) |

---

## 📞 Support

**The Church of Pentecost — Mankessim Area, Estate District**

For technical support, contact your web administrator.

> *"And afterward, I will pour out my Spirit on all people."* — Joel 2:28 🔥
