import 'dotenv/config';
import express from 'express';
import session from 'express-session';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DATA_FILE = path.join(__dirname, 'data', 'menu.json');
const UPLOAD_DIR = path.join(ROOT, 'public', 'uploads');
const DIST_DIR = path.join(ROOT, 'dist');

fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

function readStore() {
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function writeStore(data) {
  const tempFile = `${DATA_FILE}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tempFile, DATA_FILE);
}

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '3mb' }));
app.use(session({
  name: 'xanders.admin.session',
  secret: process.env.SESSION_SECRET || 'local-development-secret-change-before-deployment',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 1000 * 60 * 60 * 8
  }
}));
app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '7d' }));

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${crypto.randomUUID()}${ext}`);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 7 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) return cb(new Error('Please upload an image file.'));
    cb(null, true);
  }
});

function requireAdmin(req, res, next) {
  if (!req.session?.isAdmin) return res.status(401).json({ error: 'Please sign in to continue.' });
  next();
}

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.get('/api/menu', (_req, res) => {
  try {
    const { settings, categories, items } = readStore();
    res.json({ settings, categories, items: items.filter((item) => item.available !== false) });
  } catch (error) {
    console.error('Could not read menu:', error);
    res.status(500).json({ error: 'Could not load the menu.' });
  }
});

app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body || {};
  const expectedUser = process.env.ADMIN_USERNAME || 'admin';
  const expectedPassword = process.env.ADMIN_PASSWORD || 'admin123';
  const userOk = typeof username === 'string' && username === expectedUser;
  const passOk = typeof password === 'string' && password === expectedPassword;
  if (!userOk || !passOk) return res.status(401).json({ error: 'The username or password is incorrect.' });
  req.session.isAdmin = true;
  req.session.adminName = expectedUser;
  res.json({ ok: true, username: expectedUser });
});

app.get('/api/admin/me', (req, res) => {
  if (!req.session?.isAdmin) return res.status(401).json({ authenticated: false });
  res.json({ authenticated: true, username: req.session.adminName || 'admin' });
});

app.post('/api/admin/logout', requireAdmin, (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

app.get('/api/admin/menu', requireAdmin, (_req, res) => {
  try { res.json(readStore()); }
  catch (error) { res.status(500).json({ error: 'Could not load the admin menu.' }); }
});

app.put('/api/admin/menu', requireAdmin, (req, res) => {
  const payload = req.body || {};
  if (!payload.settings || !Array.isArray(payload.categories) || !Array.isArray(payload.items)) {
    return res.status(400).json({ error: 'Menu data is incomplete. Expected settings, categories and items.' });
  }
  if (payload.items.some((item) => !item.id || !item.name || !item.categoryId || !Number.isFinite(Number(item.price)))) {
    return res.status(400).json({ error: 'Every menu item needs a name, category and valid price.' });
  }
  const categoryIds = new Set(payload.categories.map((category) => category.id));
  if (payload.items.some((item) => !categoryIds.has(item.categoryId))) {
    return res.status(400).json({ error: 'Each menu item must belong to an existing category.' });
  }
  try {
    const current = readStore();
    const next = {
      settings: { ...current.settings, ...payload.settings },
      categories: payload.categories,
      items: payload.items
    };
    writeStore(next);
    res.json({ ok: true, menu: next });
  } catch (error) {
    console.error('Could not save menu:', error);
    res.status(500).json({ error: 'Could not save your changes.' });
  }
});

app.post('/api/admin/upload', requireAdmin, (req, res) => {
  upload.single('image')(req, res, (error) => {
    if (error) {
      const message = error.code === 'LIMIT_FILE_SIZE' ? 'Image must be 7 MB or smaller.' : error.message;
      return res.status(400).json({ error: message || 'Upload failed.' });
    }
    if (!req.file) return res.status(400).json({ error: 'Choose an image to upload.' });
    res.json({ url: `/uploads/${req.file.filename}` });
  });
});

// In production, Express serves the built React application from the same origin.
if (fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
  app.use(express.static(DIST_DIR));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: 'Something went wrong on the server.' });
});

const port = Number(process.env.PORT || 4000);
app.listen(port, () => {
  console.log(`Xander's menu API is running at http://localhost:${port}`);
  console.log(`Admin sign-in: ${process.env.ADMIN_USERNAME || 'admin'} / ${process.env.ADMIN_PASSWORD || 'admin123'}`);
});
