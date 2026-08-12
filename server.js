// ─── VLEGI Space Capsule — 后台管理系统 + 前台API ───
const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const initSqlJs = require('sql.js');
const multer = require('multer');

// 注入全局 WebSocket 补丁，必须在加载 Supabase 之前执行
global.WebSocket = require('ws');
const { createClient } = require('@supabase/supabase-js');

const app = express();
const PORT = process.env.PORT || 3000;
const isVercel = process.env.VERCEL === '1';
const DB_PATH = process.env.DB_PATH || path.join(isVercel ? '/tmp' : __dirname, 'contacts.db');
const UPLOAD_DIR = process.env.UPLOAD_DIR || (isVercel ? path.join('/tmp', 'upload') : path.join(__dirname, 'public', 'upload'));
const SQL_WASM_PATH = require.resolve('sql.js/dist/sql-wasm.wasm');
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

// ─── Supabase 云端连接配置 ───
const SUPABASE_URL = process.env.SUPABASE_URL || 'https://niifwrdpxurireneesiu.supabase.co';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5paWZ3cmRweHVyaXJlbmVlc2l1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU0NzI3OTMsImV4cCI6MjEwMTA0ODc5M30.5Jh0twdThVJxLjx2eU5Id9bc3b3bjaG7nSmQj1VrHzU';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const DEFAULT_ADMIN_PASSWORD = process.env.DEFAULT_ADMIN_PASSWORD || '123456';
const isProduction = process.env.NODE_ENV === 'production';

const REMOVED_PRODUCT_MODELS = new Set([
  'A5', 'A6', 'A7', 'B7+', 'B7D', 'C5', 'D7', 'O2',
  'Q5', 'R5', 'V3B', 'V3', 'V5B', 'V5', 'V7+', 'V7'
]);

function productModelKey(value) {
  return String(value || '').trim().toUpperCase().replace(/[^A-Z0-9+]/g, '');
}

function isRemovedProduct(product) {
  return REMOVED_PRODUCT_MODELS.has(productModelKey(product?.model || product?.name));
}

if (!process.env.SESSION_SECRET) {
  console.warn('[security] SESSION_SECRET is not set; generated a temporary secret for this process.');
}

// ─── 确保上传目录存在 ───
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// ─── Multer 文件上传配置 ───
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = MIME_EXTENSIONS[file.mimetype] || path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${crypto.randomUUID()}${ext}`);
  }
});
const ALLOWED_UPLOAD_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const MIME_EXTENSIONS = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif'
};
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const allowedExt = new Set(Object.values(MIME_EXTENSIONS));
    if (!ALLOWED_UPLOAD_MIME.has(file.mimetype) || !allowedExt.has(ext)) {
      return cb(new Error('Only JPG, PNG, WebP, and GIF images are allowed'));
    }
    cb(null, true);
  }
});

// ─── 中间件 ───
app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// ─── 全局访客日志中间件（所有页面访问自动记录） ───
app.use((req, res, next) => {
  // 仅记录HTML页面访问，跳过静态资源和API
  const ext = path.extname(req.path).toLowerCase();
  if (!ext || ext === '.html') {
    if (!req.path.startsWith('/api/') && !req.path.startsWith('/admin/') && req.method === 'GET') {
      logVisit(req);
    }
  }
  next();
});

// IP 地理定位缓存（内存缓存，避免重复请求外部API）
const geoCache = new Map();

async function lookupCountry(ip) {
  // 本地/内网IP直接返回
  if (!ip || ip === 'unknown' || ip === '::1' || ip === '127.0.0.1' ||
      ip.startsWith('192.168.') || ip.startsWith('10.') || ip.startsWith('172.16.')) {
    return 'Local / LAN';
  }
  // 去除IPv6前缀
  const cleanIP = ip.replace(/^::ffff:/, '');
  if (geoCache.has(cleanIP)) return geoCache.get(cleanIP);

  try {
    // 使用免费 ip-api.com（无需API Key，限45次/分钟）
    const res = await fetch(`http://ip-api.com/json/${cleanIP}?fields=country,countryCode&lang=en`);
    if (res.ok) {
      const data = await res.json();
      const country = data.country || 'Unknown';
      geoCache.set(cleanIP, country);
      return country;
    }
  } catch (e) { /* API不可用，静默降级 */ }
  return 'Unknown';
}

function logVisit(req) {
  if (!dbReady) return;
  // 获取真实IP：优先从 Nginx 反向代理头获取
  const ip = clientIP(req);
  const page = req.originalUrl || req.url || '/';
  const ua = (req.headers['user-agent'] || '').slice(0, 200);

  // 异步查询国家，不阻塞页面响应
  lookupCountry(ip).then(country => {
    if (!dbReady) return;
    try {
      db.run('INSERT INTO visit_log (ip, country, page, user_agent) VALUES (?,?,?,?)',
        [ip, country, page, ua]);
      saveDB();
    } catch (e) { /* 静默失败 */ }
  });
}

// 后台鉴权中间件 — 必须在 static 之前拦截 /admin/*
app.use('/admin', requireAdmin);
app.use(['/api/upload', '/api/products', '/api/news', '/api/contacts', '/api/visits'], requireAdmin);

// 静态文件
app.use(express.static(path.join(__dirname, 'public')));

// ─── SQLite 初始化 ───
let db;
let dbReady = false;
const dbQueue = [];
const loginAttempts = new Map();
const contactAttempts = new Map();

function rateLimit(bucket, key, maxAttempts, windowMs) {
  const now = Date.now();
  const entry = bucket.get(key) || { count: 0, resetAt: now + windowMs };
  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + windowMs;
  }
  entry.count += 1;
  bucket.set(key, entry);
  return entry.count <= maxAttempts;
}

function clientIP(req) {
  return (req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
          req.headers['x-real-ip'] ||
          req.ip || req.connection?.remoteAddress || 'unknown');
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${hash}`;
}

function verifyPassword(password, stored) {
  if (!stored) return false;
  if (!stored.startsWith('scrypt$')) {
    return password === stored;
  }

  const parts = stored.split('$');
  if (parts.length !== 3) return false;
  const [, salt, hash] = parts;
  const expected = Buffer.from(hash, 'hex');
  const actual = crypto.scryptSync(password, salt, expected.length);
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}

function sameOrigin(req) {
  const source = req.get('origin') || req.get('referer');
  if (!source) return true;
  try {
    return new URL(source).host === req.get('host');
  } catch {
    return false;
  }
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  return Object.fromEntries(header.split(';').map(part => {
    const index = part.indexOf('=');
    if (index === -1) return null;
    const key = decodeURIComponent(part.slice(0, index).trim());
    const value = decodeURIComponent(part.slice(index + 1).trim());
    return [key, value];
  }).filter(Boolean));
}

function signAdminPayload(payload) {
  return crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
}

function createAdminToken(admin) {
  const payload = Buffer.from(JSON.stringify({
    id: admin.id,
    username: admin.username,
    exp: Date.now() + 24 * 60 * 60 * 1000
  })).toString('base64url');
  return `${payload}.${signAdminPayload(payload)}`;
}

function readAdminToken(req) {
  const token = parseCookies(req)['vlegi.admin'];
  if (!token || !token.includes('.')) return null;
  const [payload, signature] = token.split('.');
  const expected = signAdminPayload(payload);
  if (signature.length !== expected.length ||
      !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) {
    return null;
  }
  try {
    const admin = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!admin.exp || Date.now() > admin.exp) return null;
    return admin;
  } catch {
    return null;
  }
}

function setAdminCookie(res, admin) {
  res.cookie('vlegi.admin', createAdminToken(admin), {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProduction,
    maxAge: 24 * 60 * 60 * 1000,
    path: '/'
  });
}

function clearAdminCookie(res) {
  res.clearCookie('vlegi.admin', {
    httpOnly: true,
    sameSite: 'lax',
    secure: isProduction,
    path: '/'
  });
}

function isAllowedImageFile(filePath) {
  const header = fs.readFileSync(filePath).subarray(0, 12);
  const hex = header.toString('hex');
  const ascii = header.toString('ascii');

  return (
    hex.startsWith('ffd8ff') ||
    hex.startsWith('89504e470d0a1a0a') ||
    ascii.startsWith('GIF87a') ||
    ascii.startsWith('GIF89a') ||
    (ascii.startsWith('RIFF') && ascii.slice(8, 12) === 'WEBP')
  );
}

function boundedText(value, maxLength) {
  const text = String(value || '').trim();
  return text.length > maxLength ? text.slice(0, maxLength) : text;
}

function dbRun(sql, params = []) {
  return new Promise((resolve, reject) => {
    if (!dbReady) { dbQueue.push({ sql, params, resolve, reject }); return; }
    try { db.run(sql, params); resolve(); }
    catch (err) { reject(err); }
  });
}

function dbAll(sql, params = []) {
  return new Promise((resolve, reject) => {
    if (!dbReady) {
      dbQueue.push({
        sql, params,
        resolve: (r) => resolve(r),
        reject,
        _all: true
      });
      return;
    }
    try {
      const stmt = db.prepare(sql);
      if (params.length) stmt.bind(params);
      const rows = [];
      while (stmt.step()) rows.push(stmt.getAsObject());
      stmt.free();
      resolve(rows);
    } catch (err) { reject(err); }
  });
}

async function initDatabase(SQL) {
  let data;
  try { data = fs.readFileSync(DB_PATH); } catch { data = null; }
  db = new SQL.Database(data);

  // ─── 建表 ───

  // 访客留言表（已存在，补充字段）
  db.run(`CREATE TABLE IF NOT EXISTS contacts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL, email TEXT NOT NULL,
    project_type TEXT, message TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);
  try { db.run('ALTER TABLE contacts ADD COLUMN project_type TEXT'); } catch (e) { /* 已有 */ }

  // 管理员表
  db.run(`CREATE TABLE IF NOT EXISTS admin (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // 产品表
  db.run(`CREATE TABLE IF NOT EXISTS product (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    series TEXT NOT NULL DEFAULT '', name TEXT NOT NULL,
    area TEXT DEFAULT '', size TEXT DEFAULT '',
    tag TEXT DEFAULT '', layout TEXT DEFAULT '',
    capacity TEXT DEFAULT '', temperature TEXT DEFAULT '',
    desc_cn TEXT DEFAULT '', desc_en TEXT DEFAULT '',
    features TEXT DEFAULT '', features_en TEXT DEFAULT '',
    scenarios TEXT DEFAULT '', img TEXT DEFAULT '',
    interior_img TEXT DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // 新闻表
  db.run(`CREATE TABLE IF NOT EXISTS news (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL, summary TEXT DEFAULT '',
    content TEXT DEFAULT '', cover_img TEXT DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // 访客日志表
  db.run(`CREATE TABLE IF NOT EXISTS visit_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ip TEXT DEFAULT '', country TEXT DEFAULT '',
    page TEXT DEFAULT '', user_agent TEXT DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);
  try { db.run('ALTER TABLE visit_log ADD COLUMN country TEXT DEFAULT \'\''); } catch (e) { /* 已有 */ }

  // 初始化默认管理员账号，并迁移旧的明文密码
  const existingAdmin = db.exec("SELECT id, password FROM admin WHERE username = 'admin'");
  if (!existingAdmin.length || !existingAdmin[0].values.length) {
    db.run("INSERT INTO admin (username, password) VALUES (?, ?)", ['admin', hashPassword(DEFAULT_ADMIN_PASSWORD)]);
    console.log('[db] 默认管理员已创建，请尽快修改默认密码');
  } else {
    const [id, password] = existingAdmin[0].values[0];
    if (typeof password === 'string' && !password.startsWith('scrypt$')) {
      db.run("UPDATE admin SET password = ? WHERE id = ?", [hashPassword(password), id]);
      console.log('[db] 已将管理员明文密码迁移为哈希存储');
    }
  }

  saveDB();
  dbReady = true;

  // 排空队列
  for (const q of dbQueue) {
    try {
      if (q._all) {
        const stmt = db.prepare(q.sql);
        if (q.params.length) stmt.bind(q.params);
        const rows = [];
        while (stmt.step()) rows.push(stmt.getAsObject());
        stmt.free();
        q.resolve(rows);
      } else {
        db.run(q.sql, q.params);
        q.resolve();
      }
    } catch (err) { q.reject(err); }
  }
}

function saveDB() {
  if (!db) return;
  fs.writeFileSync(DB_PATH, Buffer.from(db.export()));
}

// ═══════════════════════════════════════════
// ─── 后台登录验证中间件 ───
// ═══════════════════════════════════════════
function requireAdmin(req, res, next) {
  // 注意：app.use('/admin', ...) 会剥离 /admin 前缀，req.path 只剩 /xxx
  // 放行登录页和登录API
  if (req.path === '/login.html' || req.path === '/login' || req.path === '/check') {
    // check 接口自己判断登录状态
    if (req.path === '/check') return next();
    // login 页面和API直接放行
    return next();
  }
  // 放行静态资源
  if (req.path.match(/\.(css|js|png|jpg|gif|svg|ico|map)$/)) return next();

  req.admin = readAdminToken(req);
  if (req.admin) {
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && !sameOrigin(req)) {
      return res.status(403).json({ error: 'Invalid request origin' });
    }
    return next();
  }

  // 未登录：API返回401，页面重定向
  if (req.xhr || req.headers.accept?.includes('application/json') || req.originalUrl.startsWith('/api/')) {
    return res.status(401).json({ error: '未登录 / Unauthorized' });
  }
  res.redirect('/admin/login.html');
}

// ═══════════════════════════════════════════
// ─── 认证接口 ───
// ═══════════════════════════════════════════

// POST /admin/login — 管理员登录
app.post('/admin/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.json({ success: false, error: '请输入用户名和密码' });
    }

    const key = `${clientIP(req)}:${String(username).toLowerCase()}`;
    if (!rateLimit(loginAttempts, key, 5, 15 * 60 * 1000)) {
      return res.status(429).json({ success: false, error: '登录尝试过于频繁，请稍后再试' });
    }

    const rows = await dbAll("SELECT * FROM admin WHERE username = ?", [username]);
    if (rows.length > 0 && verifyPassword(password, rows[0].password)) {
      if (!String(rows[0].password).startsWith('scrypt$')) {
        await dbRun("UPDATE admin SET password = ? WHERE id = ?", [hashPassword(password), rows[0].id]);
        saveDB();
      }
      setAdminCookie(res, { id: rows[0].id, username: rows[0].username });
      return res.json({ success: true });
    }
    res.json({ success: false, error: '用户名或密码错误' });
  } catch (err) {
    res.status(500).json({ success: false, error: '服务器错误' });
  }
});

// POST /admin/logout — 退出登录
app.post('/admin/logout', (req, res) => {
  clearAdminCookie(res);
  res.json({ success: true });
});

// GET /admin/check — 检查登录状态
app.get('/admin/check', (req, res) => {
  res.json({ loggedIn: !!readAdminToken(req) });
});

// ═══════════════════════════════════════════
// ─── 文件上传 ───
// ═══════════════════════════════════════════

// POST /api/upload — 图片上传（产品/新闻共用）
app.post('/api/upload', upload.single('file'), (req, res) => {
  if (!req.file) return res.json({ success: false, error: '请选择文件' });
  if (!isAllowedImageFile(req.file.path)) {
    fs.unlink(req.file.path, () => {});
    return res.status(400).json({ success: false, error: '文件内容不是受支持的图片格式' });
  }
  const url = '/upload/' + req.file.filename;
  res.json({ success: true, url });
});

// ═══════════════════════════════════════════
// ─── 产品管理 CRUD (/api/products) ───
// ═══════════════════════════════════════════

// GET — 获取全部产品
app.get('/api/products', async (req, res) => {
  try {
    const rows = await dbAll("SELECT * FROM product ORDER BY id DESC");
    res.json(rows.filter(row => !isRemovedProduct(row)));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /:id — 获取单个产品
app.get('/api/products/:id', async (req, res) => {
  try {
    const rows = await dbAll("SELECT * FROM product WHERE id = ?", [req.params.id]);
    if (!rows.length || isRemovedProduct(rows[0])) return res.status(404).json({ error: 'Product not found' });
    res.json(rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST — 新增产品
app.post('/api/products', async (req, res) => {
  try {
    const p = req.body;
    if (isRemovedProduct(p)) return res.json({ success: false, error: 'This product model has been removed from the website' });
    if (!p.name) return res.json({ success: false, error: '产品名称不能为空' });
    await dbRun(`INSERT INTO product (series, name, area, size, tag, layout, capacity, temperature, desc_cn, desc_en, features, features_en, scenarios, img, interior_img)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [p.series||'', p.name, p.area||'', p.size||'', p.tag||'', p.layout||'',
       p.capacity||'', p.temperature||'', p.desc_cn||'', p.desc_en||'',
       p.features||'', p.features_en||'', p.scenarios||'', p.img||'', p.interior_img||'']);
    saveDB();
    res.json({ success: true });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

// PUT /:id — 编辑产品
app.put('/api/products/:id', async (req, res) => {
  try {
    const p = req.body;
    if (isRemovedProduct(p)) return res.json({ success: false, error: 'This product model has been removed from the website' });
    await dbRun(`UPDATE product SET series=?, name=?, area=?, size=?, tag=?, layout=?,
      capacity=?, temperature=?, desc_cn=?, desc_en=?, features=?, features_en=?,
      scenarios=?, img=?, interior_img=? WHERE id=?`,
      [p.series||'', p.name, p.area||'', p.size||'', p.tag||'', p.layout||'',
       p.capacity||'', p.temperature||'', p.desc_cn||'', p.desc_en||'',
       p.features||'', p.features_en||'', p.scenarios||'', p.img||'', p.interior_img||'',
       req.params.id]);
    saveDB();
    res.json({ success: true });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

// DELETE /:id — 删除产品
app.delete('/api/products/:id', async (req, res) => {
  try {
    await dbRun("DELETE FROM product WHERE id = ?", [req.params.id]);
    saveDB();
    res.json({ success: true });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

// ═══════════════════════════════════════════
// ─── 新闻管理 CRUD (/api/news) ───
// ═══════════════════════════════════════════

// GET — 获取全部新闻
app.get('/api/news', async (req, res) => {
  try {
    const rows = await dbAll("SELECT * FROM news ORDER BY id DESC");
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /:id — 获取单条新闻
app.get('/api/news/:id', async (req, res) => {
  try {
    const rows = await dbAll("SELECT * FROM news WHERE id = ?", [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'News not found' });
    res.json(rows[0]);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST — 新增新闻
app.post('/api/news', async (req, res) => {
  try {
    const n = req.body;
    if (!n.title) return res.json({ success: false, error: '新闻标题不能为空' });
    await dbRun("INSERT INTO news (title, summary, content, cover_img) VALUES (?,?,?,?)",
      [n.title, n.summary||'', n.content||'', n.cover_img||'']);
    saveDB();
    res.json({ success: true });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

// PUT /:id — 编辑新闻
app.put('/api/news/:id', async (req, res) => {
  try {
    const n = req.body;
    await dbRun("UPDATE news SET title=?, summary=?, content=?, cover_img=? WHERE id=?",
      [n.title, n.summary||'', n.content||'', n.cover_img||'', req.params.id]);
    saveDB();
    res.json({ success: true });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

// DELETE /:id — 删除新闻
app.delete('/api/news/:id', async (req, res) => {
  try {
    await dbRun("DELETE FROM news WHERE id = ?", [req.params.id]);
    saveDB();
    res.json({ success: true });
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

// ═══════════════════════════════════════════
// ─── 留言查看（已有接口，保留） ───
// ═══════════════════════════════════════════

// GET /api/contacts — 留言列表（融合本地与云端数据）
app.get('/api/contacts', async (req, res) => {
  try {
    // 1. 获取本地旧数据
    const localRows = await dbAll("SELECT * FROM contacts ORDER BY created_at DESC");
    
    // 2. 获取云端新数据
    const { data: cloudLeads, error } = await supabase
      .from('leads')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) console.error('[supabase] Fetch error:', error);

    // 3. 数据融合与格式标准化
    const normalizedCloud = (cloudLeads || []).map(item => ({
      id: `cloud-${item.id}`,
      name: item.name,
      email: item.email,
      project_type: item.interest_model,
      message: item.message,
      created_at: item.created_at,
      source: 'Cloud / New Site'
    }));

    const normalizedLocal = localRows.map(item => ({
      ...item,
      source: 'Local / Old Site'
    }));

    // 4. 合并并按时间排序
    const allContacts = [...normalizedCloud, ...normalizedLocal].sort((a, b) => 
      new Date(b.created_at) - new Date(a.created_at)
    );

    res.json(allContacts);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST /api/contact — 前台提交留言（同步发送到云端）
app.post('/api/contact', async (req, res) => {
  try {
    if (!rateLimit(contactAttempts, clientIP(req), 10, 60 * 60 * 1000)) {
      return res.status(429).json({ success: false, error: '提交过于频繁，请稍后再试' });
    }

    const { name, email, projectType, message } = req.body;
    const cleanName = boundedText(name, 80);
    const cleanEmail = boundedText(email, 120).toLowerCase();
    const cleanProjectType = boundedText(projectType, 40);
    const cleanMessage = boundedText(message, 2000);

    if (!cleanName) return res.status(400).json({ success: false, error: '姓名不能为空' });
    if (!cleanEmail) return res.status(400).json({ success: false, error: '邮箱不能为空' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return res.status(400).json({ success: false, error: '邮箱格式不正确' });

    // 1. 保存到本地
    await dbRun('INSERT INTO contacts (name, email, project_type, message) VALUES (?,?,?,?)',
      [cleanName, cleanEmail, cleanProjectType, cleanMessage]);
    saveDB();

    // 2. 同步到云端
    try {
      await supabase.from('leads').insert([{
        name: cleanName,
        email: cleanEmail,
        interest_model: cleanProjectType,
        message: cleanMessage
      }]);
    } catch (e) { console.error('[cloud-sync] Failed:', e); }

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: '服务器错误' });
  }
});

// ═══════════════════════════════════════════
// ═══════════════════════════════════════════
// ─── 流量统计接口 (/api/visits) ───
// ═══════════════════════════════════════════

// GET /api/visits/stats — 每日流量统计 + 国家分布
app.get('/api/visits/stats', async (req, res) => {
  try {
    // 聚合每日PV
    const rows = await dbAll(
      "SELECT DATE(created_at) AS date, COUNT(*) AS pv FROM visit_log GROUP BY DATE(created_at) ORDER BY date DESC LIMIT 60"
    );
    // 总访问量
    const totalRow = await dbAll("SELECT COUNT(*) AS total FROM visit_log");
    const total = totalRow.length ? totalRow[0].total : 0;
    // 今日访问
    const todayRow = await dbAll("SELECT COUNT(*) AS today FROM visit_log WHERE DATE(created_at) = DATE('now','localtime')");
    const today = todayRow.length ? todayRow[0].today : 0;
    // 国家分布
    const countryRows = await dbAll(
      "SELECT country, COUNT(*) AS count FROM visit_log GROUP BY country ORDER BY count DESC"
    );
    res.json({ total, today, daily: rows, countries: countryRows });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/visits — 全量访客明细（分页）
app.get('/api/visits', async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 50, 1), 100);
    const offset = (page - 1) * limit;
    const date = req.query.date || '';

    let where = '';
    let params = [];
    if (date) { where = "WHERE DATE(created_at) = ?"; params.push(date); }

    const countRow = await dbAll(`SELECT COUNT(*) AS total FROM visit_log ${where}`, params);
    const total = countRow.length ? countRow[0].total : 0;

    const rows = await dbAll(
      `SELECT * FROM visit_log ${where} ORDER BY id DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    res.json({ total, page, limit, rows });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/visits/dates — 有数据的日期列表（供筛选下拉）
app.get('/api/visits/dates', async (req, res) => {
  try {
    const rows = await dbAll(
      "SELECT DISTINCT DATE(created_at) AS date FROM visit_log ORDER BY date DESC LIMIT 30"
    );
    res.json(rows.map(r => r.date));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// ─── 前台API（公开，动态渲染产品/新闻） ───
// ═══════════════════════════════════════════

// GET /api/front/products — 前台产品列表
app.get('/api/front/products', async (req, res) => {
  try {
    const rows = (await dbAll("SELECT * FROM product ORDER BY id ASC")).filter(row => !isRemovedProduct(row));
    // 解析 features/features_en JSON字符串为数组
    const products = rows.map(r => ({
      ...r,
      features: safeJsonParse(r.features, []),
      features_en: safeJsonParse(r.features_en, []),
      scenarios: safeJsonParse(r.scenarios, [])
    }));
    res.json(products);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// GET /api/front/news — 前台新闻列表
app.get('/api/front/news', async (req, res) => {
  try {
    const rows = await dbAll("SELECT id, title, summary, cover_img, content, created_at FROM news ORDER BY id DESC");
    res.json(rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// 安全JSON解析辅助函数
function safeJsonParse(str, fallback) {
  if (!str) return fallback;
  try { return JSON.parse(str); } catch { return fallback; }
}

// ═══════════════════════════════════════════
// ─── 后台页面路由（/admin/*.html） ───
// ═══════════════════════════════════════════

// admin子目录静态文件已在 express.static('public') 中自动托管
// 无需额外配置，/admin/login.html → public/admin/login.html

app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError || err.message?.includes('Only JPG')) {
    return res.status(400).json({ success: false, error: err.message });
  }
  next(err);
});

// SPA fallback — 前端路由
app.get('*', (req, res) => {
  if (req.path.includes('.')) return res.status(404).send('Not found');
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ─── 启动服务 ───
const databaseReady = initSqlJs({
  locateFile: file => file === 'sql-wasm.wasm' ? SQL_WASM_PATH : file
}).then(SQL => initDatabase(SQL));

if (require.main === module) {
  databaseReady.then(() => {
    app.listen(PORT, () => {
      console.log(`\n  VLEGI Capsule — Server running`);
      console.log(`  前台 → http://localhost:${PORT}`);
      console.log(`  后台 → http://localhost:${PORT}/admin/login.html`);
      console.log(`  账号: admin / 123456\n`);
    });
  }).catch(err => {
    console.error('启动失败:', err);
    process.exit(1);
  });
} else {
  databaseReady.catch(err => {
    console.error('Database initialization failed:', err);
  });
}

module.exports = app;
