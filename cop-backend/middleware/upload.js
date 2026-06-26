// backend/middleware/upload.js
const multer  = require('multer');
const path    = require('path');
const fs      = require('fs');
const { v4: uuidv4 } = require('uuid');

const UPLOADS_DIR = process.env.UPLOADS_DIR || path.join(__dirname, '..', 'uploads');

// Ensure sub-folders exist
['images', 'videos', 'documents', 'audio'].forEach(sub => {
  fs.mkdirSync(path.join(UPLOADS_DIR, sub), { recursive: true });
});

function subFolder(mimetype) {
  if (mimetype.startsWith('image/'))  return 'images';
  if (mimetype.startsWith('video/'))  return 'videos';
  if (mimetype.startsWith('audio/'))  return 'audio';
  return 'documents';
}

const storage = multer.diskStorage({
  destination(req, file, cb) {
    const dir = path.join(UPLOADS_DIR, subFolder(file.mimetype));
    cb(null, dir);
  },
  filename(req, file, cb) {
    const ext  = path.extname(file.originalname).toLowerCase();
    const name = uuidv4() + ext;
    cb(null, name);
  },
});

function fileFilter(req, file, cb) {
  const allowed = [
    'image/jpeg','image/png','image/gif','image/webp',
    'video/mp4','video/webm','video/ogg',
    'audio/mpeg','audio/ogg','audio/wav',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  ];
  if (allowed.includes(file.mimetype)) cb(null, true);
  else cb(new Error(`File type ${file.mimetype} not allowed`), false);
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 200 * 1024 * 1024 }, // 200 MB
});

module.exports = { upload, UPLOADS_DIR };
