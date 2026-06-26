// backend/routes/auth.js
// Login is for ADMINS ONLY. The public site requires no login.
const router  = require('express').Router();
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const { queryOne, query } = require('../db');
const { authenticate, requireAdmin, JWT_SECRET } = require('../middleware/auth');

// ── Login (admin only) ───────────────────────────────────────
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: 'Email and password required' });

  const user = await queryOne(
    'SELECT * FROM users WHERE email=$1 AND is_active=true', [email]
  );
  if (!user)
    return res.status(401).json({ error: 'Invalid email or password' });

  const match = await bcrypt.compare(password, user.password);
  if (!match)
    return res.status(401).json({ error: 'Invalid email or password' });

  // Only admins and superadmins may log in
  if (user.role === 'member')
    return res.status(403).json({ error: 'This login is for administrators only.' });

  const token = jwt.sign(
    { id: user.id, role: user.role, name: user.full_name },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  const { password: _, ...safe } = user;
  res.json({ user: safe, token });
});

// ── Me (get current admin) ───────────────────────────────────
router.get('/me', authenticate, async (req, res) => {
  const user = await queryOne(
    `SELECT id, full_name, email, role, department, phone, avatar_url, created_at
     FROM users WHERE id=$1`,
    [req.user.id]
  );
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});

// ── Create admin account (superadmin only) ───────────────────
// Use this to invite other admins — not publicly accessible
router.post('/create-admin', authenticate, requireAdmin, async (req, res) => {
  const { full_name, email, password, role = 'admin', department, phone } = req.body;
  if (!full_name || !email || !password)
    return res.status(400).json({ error: 'full_name, email and password required' });

  // Only superadmin can create superadmin
  if (role === 'superadmin' && req.user.role !== 'superadmin')
    return res.status(403).json({ error: 'Only superadmin can create superadmin accounts' });

  const existing = await queryOne('SELECT id FROM users WHERE email=$1', [email]);
  if (existing) return res.status(409).json({ error: 'Email already registered' });

  const hash = await bcrypt.hash(password, 12);
  const user = await queryOne(
    `INSERT INTO users (full_name, email, password, role, department, phone)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, full_name, email, role, department`,
    [full_name, email, hash, role, department || null, phone || null]
  );
  res.status(201).json(user);
});

// ── Change own password ──────────────────────────────────────
router.put('/password', authenticate, async (req, res) => {
  const { current_password, new_password } = req.body;
  if (!current_password || !new_password)
    return res.status(400).json({ error: 'current_password and new_password required' });

  const user = await queryOne('SELECT * FROM users WHERE id=$1', [req.user.id]);
  const match = await bcrypt.compare(current_password, user.password);
  if (!match) return res.status(400).json({ error: 'Current password is incorrect' });

  const hash = await bcrypt.hash(new_password, 12);
  await query(
    'UPDATE users SET password=$1, updated_at=NOW() WHERE id=$2',
    [hash, req.user.id]
  );
  res.json({ message: 'Password updated successfully' });
});

// ── Forgot password — generate & store reset token ───────────
router.post('/forgot-password', async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email required' });

  const user = await queryOne('SELECT id, full_name FROM users WHERE email=$1 AND is_active=true', [email]);

  // Always respond the same way — don't reveal if email exists
  if (!user) return res.json({ message: 'If that email exists, a reset token has been sent.' });

  // Generate a secure 6-digit token valid for 1 hour
  const token   = Math.floor(100000 + Math.random() * 900000).toString();
  const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour from now

  await query(
    'UPDATE users SET reset_token=$1, reset_token_expires=$2 WHERE id=$3',
    [token, expires, user.id]
  );

  // Log to console (replace with real email sending if SMTP is configured)
  console.log(`\n🔑 PASSWORD RESET TOKEN for ${email}: ${token}  (expires ${expires})\n`);

  // If nodemailer is configured, send email — otherwise the superadmin
  // can relay the token from the server console / logs
  try {
    const nodemailer = require('nodemailer');
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || '587'),
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      });
      await transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to:   email,
        subject: 'Your password reset token – COP Estate District',
        html: `
          <p>Hello ${user.full_name},</p>
          <p>Your password reset token is:</p>
          <h2 style="letter-spacing:6px;font-size:32px;">${token}</h2>
          <p>This token expires in <strong>1 hour</strong>.</p>
          <p>If you did not request this, ignore this email.</p>
        `,
      });
    }
  } catch (mailErr) {
    console.error('Email send failed (token still valid):', mailErr.message);
  }

  res.json({ message: 'If that email exists, a reset token has been sent.' });
});

// ── Reset password — verify token & set new password ─────────
router.post('/reset-password', async (req, res) => {
  const { email, token, new_password } = req.body;
  if (!email || !token || !new_password)
    return res.status(400).json({ error: 'email, token and new_password required' });

  if (new_password.length < 8)
    return res.status(400).json({ error: 'Password must be at least 8 characters' });

  const user = await queryOne(
    'SELECT * FROM users WHERE email=$1 AND reset_token=$2 AND reset_token_expires > NOW()',
    [email, token]
  );

  if (!user)
    return res.status(400).json({ error: 'Invalid or expired token. Please request a new one.' });

  const hash = await bcrypt.hash(new_password, 12);
  await query(
    'UPDATE users SET password=$1, reset_token=NULL, reset_token_expires=NULL, updated_at=NOW() WHERE id=$2',
    [hash, user.id]
  );

  res.json({ message: 'Password reset successfully. You can now sign in.' });
});

module.exports = router;
