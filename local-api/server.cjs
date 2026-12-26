const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { URL } = require('url');

let sharp = null;
try {
  sharp = require(path.join(__dirname, '..', 'crazyClipImg', 'node_modules', 'sharp'));
} catch {
  sharp = null;
}

const PORT = process.env.PORT ? Number(process.env.PORT) : 5050;
const STORE_PATH = path.join(__dirname, 'data', 'mock-store.json');
const PUBLIC_DIR = path.join(__dirname, 'public');
const THUMBS_DIR = path.join(PUBLIC_DIR, 'thumbs');
fs.mkdirSync(THUMBS_DIR, { recursive: true });

async function normalizeThumbToWebp(thumb, prefix = 'thumb') {
  if (!thumb || typeof thumb !== 'string' || !thumb.startsWith('data:image/') || !sharp) {
    return thumb || '';
  }
  const match = thumb.match(/^data:image\/[^;]+;base64,(.+)$/s);
  if (!match) return thumb;
  try {
    const buf = Buffer.from(match[1], 'base64');
    const hash = crypto.createHash('sha1').update(buf).digest('hex').slice(0, 14);
    const fname = `${prefix}-${hash}.webp`;
    const fpath = path.join(THUMBS_DIR, fname);
    if (!fs.existsSync(fpath)) {
      await sharp(buf)
        .resize(512, 512, { fit: 'cover', position: 'center' })
        .webp({ quality: 78, effort: 4 })
        .toFile(fpath);
    }
    return `/thumbs/${fname}`;
  } catch (err) {
    console.warn(`[webp] Failed to convert ${prefix} thumbnail:`, err.message);
    return thumb;
  }
}

function resolveThumbUrlsForHost(data, req) {
  const origin = `http://${req.headers.host || ('localhost:' + PORT)}`;
  const walk = (val) => {
    if (Array.isArray(val)) return val.map(walk);
    if (val && typeof val === 'object') {
      const out = { ...val };
      if (typeof out.thumbnail === 'string' && out.thumbnail.startsWith('/thumbs/')) {
        out.thumbnail = origin + out.thumbnail;
      }
      if (Array.isArray(out.styles)) out.styles = out.styles.map(walk);
      return out;
    }
    return val;
  };
  return walk(data);
}

async function migrateExistingStoreToWebp() {
  if (!sharp) {
    console.log('[webp] sharp unavailable — skipping startup thumbnail migration');
    return;
  }
  const store = loadStore();
  let migrated = 0;
  let savedBytes = 0;

  const processList = async (items, prefix) => {
    if (!Array.isArray(items)) return;
    for (const item of items) {
      if (item && typeof item.thumbnail === 'string' && item.thumbnail.startsWith('data:image/')) {
        const beforeLen = item.thumbnail.length;
        const nextUrl = await normalizeThumbToWebp(item.thumbnail, prefix);
        if (nextUrl.startsWith('/thumbs/')) {
          item.thumbnail = nextUrl;
          const filePath = path.join(THUMBS_DIR, path.basename(nextUrl));
          const afterSize = fs.existsSync(filePath) ? fs.statSync(filePath).size : 0;
          savedBytes += Math.max(0, beforeLen - afterSize);
          migrated++;
        }
      }
    }
  };

  for (const cat of store.styleCategories || []) await processList(cat.styles, 'style');
  for (const cat of store.poseCategories || []) await processList(cat.styles, 'pose');
  await processList(store.trendingModelStyles, 'style');

  if (migrated > 0) {
    saveStore(store);
    console.log(`[webp] Migrated ${migrated} thumbnail(s) to 512x512 WebP (~${(savedBytes / 1024 / 1024).toFixed(2)} MB saved in mock-store.json)`);
  }
}

const requestLogs = [];
const MAX_LOGS = 200;

// Tiny 1x1-style generated SVG preview encoded as base64 (valid data image for iOS/Android/web testing)
function generateMockSvgBase64(title, subtitle) {
  const safeTitle = String(title || 'Posiv AI').replace(/[<>&"']/g, '');
  const safeSub = String(subtitle || 'Local Mock Response').replace(/[<>&"']/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#2C0965"/>
      <stop offset="50%" stop-color="#7B2CFA"/>
      <stop offset="100%" stop-color="#0D0121"/>
    </linearGradient>
    <linearGradient id="pill" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#7B2CFA"/>
      <stop offset="100%" stop-color="#CC72F5"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" fill="url(#bg)"/>
  <circle cx="256" cy="210" r="105" fill="rgba(255,255,255,0.1)" stroke="#CC72F5" stroke-width="3"/>
  <rect x="136" y="348" width="240" height="44" rx="22" fill="url(#pill)"/>
  <text x="256" y="218" text-anchor="middle" fill="#FFFFFF" font-family="system-ui, sans-serif" font-size="28" font-weight="700">${safeTitle.slice(0, 18)}</text>
  <text x="256" y="376" text-anchor="middle" fill="#FFFFFF" font-family="system-ui, sans-serif" font-size="16" font-weight="600">${safeSub.slice(0, 26)}</text>
</svg>`;
  return Buffer.from(svg, 'utf8').toString('base64');
}

function loadStore() {
  try {
    return JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
  } catch (err) {
    console.error('Failed to read mock-store.json:', err.message);
    return {
      config: { mode: 'mock', stagingBaseUrl: 'https://imgapistage.crazyclips.app/api/v2/', authToken: '', requireAuth: false },
      userData: {},
      adsConfig: {},
      styleCategories: [],
      poseCategories: [],
      trendingModelStyles: [],
      feedbacks: []
    };
  }
}

function saveStore(store) {
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
}

function addLog(entry) {
  requestLogs.unshift({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    ...entry
  });
  if (requestLogs.length > MAX_LOGS) requestLogs.length = MAX_LOGS;
}

function readRawBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function parseMultipart(buffer, contentType) {
  const fields = {};
  const files = [];
  const match = contentType.match(/boundary=(?:"([^"]+)"|([^;]+))/i);
  if (!match) return { fields, files };
  const boundary = `--${(match[1] || match[2]).trim()}`;
  const raw = buffer.toString('latin1');
  const parts = raw.split(boundary);

  for (let i = 1; i < parts.length - 1; i++) {
    let part = parts[i];
    if (part.startsWith('\r\n')) part = part.slice(2);
    if (part.endsWith('\r\n')) part = part.slice(0, -2);
    const headerEnd = part.indexOf('\r\n\r\n');
    if (headerEnd === -1) continue;

    const headerStr = part.slice(0, headerEnd);
    const bodyStr = part.slice(headerEnd + 4);
    const nameMatch = headerStr.match(/name="([^"]+)"/i);
    if (!nameMatch) continue;
    const name = nameMatch[1];
    const filenameMatch = headerStr.match(/filename="([^"]*)"/i);

    if (filenameMatch) {
      const mimeMatch = headerStr.match(/Content-Type:\s*([^\r\n]+)/i);
      const fileBuf = Buffer.from(bodyStr, 'latin1');
      files.push({
        field: name,
        filename: filenameMatch[1],
        mimeType: mimeMatch ? mimeMatch[1].trim() : 'application/octet-stream',
        size: fileBuf.length
      });
    } else {
      fields[name] = Buffer.from(bodyStr, 'latin1').toString('utf8');
    }
  }
  return { fields, files };
}

function parseBody(req, rawBody) {
  const ct = (req.headers['content-type'] || '').toLowerCase();
  if (!rawBody.length) return { fields: {}, files: [] };

  if (ct.includes('application/json')) {
    try {
      return { fields: JSON.parse(rawBody.toString('utf8')), files: [] };
    } catch {
      return { fields: { _raw: rawBody.toString('utf8') }, files: [] };
    }
  }
  if (ct.includes('multipart/form-data')) {
    return parseMultipart(rawBody, req.headers['content-type']);
  }
  if (ct.includes('application/x-www-form-urlencoded')) {
    const params = new URLSearchParams(rawBody.toString('utf8'));
    const fields = {};
    for (const [k, v] of params.entries()) fields[k] = v;
    return { fields, files: [] };
  }
  return { fields: { _raw: rawBody.toString('utf8') }, files: [] };
}

function sendJson(res, status, payload, meta = {}) {
  const body = JSON.stringify(payload, null, 2);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    ...(meta.extraHeaders || {})
  });
  res.end(body);
  return body;
}

function ok(data, message = 'Success', extraData = undefined) {
  const payload = { success: true, message, data };
  if (extraData !== undefined) payload.extraData = extraData;
  return payload;
}

function fail(message, error = undefined) {
  const payload = { success: false, message, data: null };
  if (error) payload.error = error;
  return payload;
}

function proxyRequest(targetUrl, method, headers, rawBody) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(targetUrl);
    const lib = parsed.protocol === 'https:' ? https : http;
    const proxyHeaders = { ...headers };
    delete proxyHeaders.host;
    delete proxyHeaders['content-length'];
    if (rawBody && rawBody.length) {
      proxyHeaders['content-length'] = rawBody.length;
    }

    const req = lib.request(
      {
        hostname: parsed.hostname,
        port: parsed.port || (parsed.protocol === 'https:' ? 443 : 80),
        path: parsed.pathname + parsed.search,
        method,
        headers: proxyHeaders,
        timeout: 60000
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          resolve({
            status: res.statusCode || 502,
            contentType: res.headers['content-type'] || 'application/json',
            body: Buffer.concat(chunks)
          });
        });
      }
    );

    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy(new Error('Upstream request timed out'));
    });

    if (rawBody && rawBody.length) req.write(rawBody);
    req.end();
  });
}

function findCatalogItem(store, rawId) {
  const idNum = Number(rawId);
  if (!Number.isFinite(idNum)) return null;
  for (const cat of [...(store.poseCategories || []), ...(store.styleCategories || [])]) {
    const found = (cat.styles || []).find((s) => Number(s.id) === idNum);
    if (found) return found;
  }
  return (store.trendingModelStyles || []).find((s) => Number(s.id) === idNum) || null;
}

function findStyleName(store, styleId) {
  const item = findCatalogItem(store, styleId);
  return item ? item.name : `Style #${styleId || '?'}`;
}

function checkAuth(req, store) {
  if (!store.config.requireAuth) return true;
  const auth = req.headers['authorization'] || '';
  return Boolean(auth && auth === store.config.authToken);
}

const server = http.createServer(async (req, res) => {
  const start = Date.now();
  const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost:' + PORT}`);
  const pathname = urlObj.pathname;

  // CORS Preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS'
    });
    res.end();
    return;
  }

  // Static Dashboard UI
  if (req.method === 'GET' && (pathname === '/' || pathname === '/index.html')) {
    const html = fs.readFileSync(path.join(PUBLIC_DIR, 'index.html'), 'utf8');
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
    return;
  }

  // Static Posiv Brand & Favicon Assets
  if (req.method === 'GET' && ['/posiv-icon.webp', '/posiv-icon.png', '/favicon.png'].includes(pathname)) {
    const fp = path.join(PUBLIC_DIR, path.basename(pathname));
    if (fs.existsSync(fp)) {
      const buf = fs.readFileSync(fp);
      res.writeHead(200, {
        'Content-Type': pathname.endsWith('.webp') ? 'image/webp' : 'image/png',
        'Content-Length': buf.length,
        'Cache-Control': 'public, max-age=86400'
      });
      res.end(buf);
      return;
    }
  }

  // Static Compressed WebP Thumbnails (immutable cache for dashboard & mobile apps)
  if (req.method === 'GET' && pathname.startsWith('/thumbs/')) {
    const safeName = path.basename(pathname);
    const filePath = path.join(THUMBS_DIR, safeName);
    if (!fs.existsSync(filePath)) {
      res.writeHead(404, { 'Content-Type': 'text/plain', 'Access-Control-Allow-Origin': '*' });
      res.end('Thumbnail not found');
      return;
    }
    const ext = path.extname(safeName).toLowerCase();
    const mime = ext === '.webp' ? 'image/webp' : ext === '.png' ? 'image/png' : 'image/jpeg';
    const buf = fs.readFileSync(filePath);
    res.writeHead(200, {
      'Content-Type': mime,
      'Content-Length': buf.length,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'Access-Control-Allow-Origin': '*'
    });
    res.end(buf);
    return;
  }

  // Dashboard helper endpoints
  if (pathname === '/dashboard/logs' && req.method === 'GET') {
    sendJson(res, 200, ok(requestLogs, 'Request logs'));
    return;
  }

  if (pathname === '/dashboard/logs/clear' && req.method === 'POST') {
    requestLogs.length = 0;
    sendJson(res, 200, ok({ cleared: true }, 'Logs cleared'));
    return;
  }

  if (pathname === '/dashboard/store' && req.method === 'GET') {
    sendJson(res, 200, ok(loadStore(), 'Current mock store'));
    return;
  }

  if (pathname === '/dashboard/store' && req.method === 'PUT') {
    const rawBody = await readRawBody(req);
    try {
      const updated = JSON.parse(rawBody.toString('utf8'));
      saveStore(updated);
      sendJson(res, 200, ok(updated, 'Mock store saved'));
    } catch (err) {
      sendJson(res, 400, fail('Invalid JSON', err.message));
    }
    return;
  }

  if (pathname === '/dashboard/health' && req.method === 'GET') {
    const store = loadStore();
    const base = (store.config.stagingBaseUrl || 'http://localhost:3001/api/v2/').replace(/\/api\/v2\/?$/, '');
    try {
      const upstream = await proxyRequest(`${base}/health`, 'GET', {}, Buffer.alloc(0));
      const data = JSON.parse(upstream.body.toString('utf8'));
      sendJson(res, 200, ok({ reachable: true, target: base, ...data }, 'Backend healthy'));
    } catch (err) {
      sendJson(res, 200, ok({ reachable: false, target: base, error: err.message }, 'Backend unreachable'));
    }
    return;
  }

  // ---- Style & Pose Catalog CRUD (persisted in mock-store.json) ----
  const flattenCategories = (cats = []) =>
    cats.flatMap((c) => (c.styles || []).map((s) => ({ ...s, category: s.category || c.category })));

  const rebuildCategories = (items = []) => {
    const map = new Map();
    for (const item of items) {
      const catName = item.category || 'General';
      if (!map.has(catName)) map.set(catName, []);
      map.get(catName).push(item);
    }
    return Array.from(map.entries()).map(([category, styles]) => ({ category, styles }));
  };

  if (pathname === '/dashboard/catalog' && req.method === 'GET') {
    const store = loadStore();
    const styles = [
      ...flattenCategories(store.styleCategories),
      ...(store.trendingModelStyles || []).map((s) => ({ ...s, is_trending: 1 }))
    ];
    const poses = flattenCategories(store.poseCategories);
    sendJson(res, 200, ok({ styles, poses }, 'Catalog loaded'));
    return;
  }

  if (pathname === '/dashboard/styles' && req.method === 'POST') {
    const rawBody = await readRawBody(req);
    const { fields } = parseBody(req, rawBody);
    const store = loadStore();
    const isTrending = fields.is_trending === true || fields.is_trending === 1 || fields.is_trending === '1';
    const webpThumb = await normalizeThumbToWebp(fields.thumbnail || '', 'style');
    const newStyle = {
      ...fields,
      id: Date.now(),
      name: fields.name || 'Untitled Style',
      prompt: fields.prompt || '',
      thumbnail: webpThumb,
      category: fields.category || '',
      is_trending: isTrending ? 1 : 0,
      is_pro: fields.is_pro === true || fields.is_pro === 1 || fields.is_pro === '1' ? 1 : 0,
      active: fields.active === 0 || fields.active === false || fields.active === '0' ? 0 : 1,
      status: fields.status || 'published',
      totalCreatedImage: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    if (isTrending) {
      store.trendingModelStyles = [newStyle, ...(store.trendingModelStyles || [])];
    } else {
      const all = [newStyle, ...flattenCategories(store.styleCategories)];
      store.styleCategories = rebuildCategories(all);
    }
    saveStore(store);
    sendJson(res, 201, ok(newStyle, 'Style created!'));
    return;
  }

  if (pathname.startsWith('/dashboard/styles/') && (req.method === 'PUT' || req.method === 'DELETE')) {
    const targetId = Number(pathname.split('/').pop());
    const store = loadStore();
    let allHome = flattenCategories(store.styleCategories);
    let allTrending = store.trendingModelStyles || [];

    if (req.method === 'DELETE') {
      allHome = allHome.filter((s) => Number(s.id) !== targetId);
      allTrending = allTrending.filter((s) => Number(s.id) !== targetId);
      store.styleCategories = rebuildCategories(allHome);
      store.trendingModelStyles = allTrending;
      saveStore(store);
      sendJson(res, 200, ok({ deleted: targetId }, 'Style deleted'));
      return;
    }

    const rawBody = await readRawBody(req);
    const { fields } = parseBody(req, rawBody);
    const existing = allHome.find((s) => Number(s.id) === targetId) || allTrending.find((s) => Number(s.id) === targetId);
    if (!existing) {
      sendJson(res, 404, fail('Style not found'));
      return;
    }
    allHome = allHome.filter((s) => Number(s.id) !== targetId);
    allTrending = allTrending.filter((s) => Number(s.id) !== targetId);

    const isTrending = fields.is_trending !== undefined
      ? (fields.is_trending === true || fields.is_trending === 1 || fields.is_trending === '1')
      : Boolean(existing.is_trending);
    const nextThumb = fields.thumbnail !== undefined
      ? await normalizeThumbToWebp(fields.thumbnail, 'style')
      : existing.thumbnail;
    const updated = {
      ...existing,
      ...fields,
      thumbnail: nextThumb,
      id: targetId,
      is_trending: isTrending ? 1 : 0,
      active: fields.active !== undefined ? (fields.active === 0 || fields.active === false || fields.active === '0' ? 0 : 1) : (existing.active ?? 1),
      updated_at: new Date().toISOString()
    };
    if (isTrending) allTrending.unshift(updated);
    else allHome.unshift(updated);
    store.styleCategories = rebuildCategories(allHome);
    store.trendingModelStyles = allTrending;
    saveStore(store);
    sendJson(res, 200, ok(updated, 'Style updated'));
    return;
  }

  if (pathname === '/dashboard/poses' && req.method === 'POST') {
    const rawBody = await readRawBody(req);
    const { fields } = parseBody(req, rawBody);
    const store = loadStore();
    const webpThumb = await normalizeThumbToWebp(fields.thumbnail || '', 'pose');
    const newPose = {
      ...fields,
      id: Date.now(),
      name: fields.name || 'Untitled Pose',
      description: fields.description || fields.prompt || '',
      theme: fields.theme || '',
      subjectCount: Number(fields.subjectCount || 1),
      faceFocus: fields.faceFocus || 'clear',
      thumbnail: webpThumb,
      category: fields.category || '',
      is_trending: fields.is_trending === true || fields.is_trending === 1 || fields.is_trending === '1' ? 1 : 0,
      is_pro: fields.is_pro === true || fields.is_pro === 1 || fields.is_pro === '1' ? 1 : 0,
      active: fields.active === 0 || fields.active === false || fields.active === '0' ? 0 : 1,
      status: fields.status || 'published',
      totalCreatedImage: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    const all = [newPose, ...flattenCategories(store.poseCategories)];
    store.poseCategories = rebuildCategories(all);
    saveStore(store);
    sendJson(res, 201, ok(newPose, 'Pose created!'));
    return;
  }

  if (pathname.startsWith('/dashboard/poses/') && (req.method === 'PUT' || req.method === 'DELETE')) {
    const targetId = Number(pathname.split('/').pop());
    const store = loadStore();
    let allPoses = flattenCategories(store.poseCategories);

    if (req.method === 'DELETE') {
      allPoses = allPoses.filter((p) => Number(p.id) !== targetId);
      store.poseCategories = rebuildCategories(allPoses);
      saveStore(store);
      sendJson(res, 200, ok({ deleted: targetId }, 'Pose deleted'));
      return;
    }

    const rawBody = await readRawBody(req);
    const { fields } = parseBody(req, rawBody);
    const existing = allPoses.find((p) => Number(p.id) === targetId);
    if (!existing) {
      sendJson(res, 404, fail('Pose not found'));
      return;
    }
    const nextThumb = fields.thumbnail !== undefined
      ? await normalizeThumbToWebp(fields.thumbnail, 'pose')
      : existing.thumbnail;
    const updated = {
      ...existing,
      ...fields,
      thumbnail: nextThumb,
      id: targetId,
      is_trending: fields.is_trending !== undefined ? (fields.is_trending === true || fields.is_trending === 1 || fields.is_trending === '1' ? 1 : 0) : (existing.is_trending ?? 0),
      active: fields.active !== undefined ? (fields.active === 0 || fields.active === false || fields.active === '0' ? 0 : 1) : (existing.active ?? 1),
      updated_at: new Date().toISOString()
    };
    allPoses = allPoses.map((p) => (Number(p.id) === targetId ? updated : p));
    store.poseCategories = rebuildCategories(allPoses);
    saveStore(store);
    sendJson(res, 200, ok(updated, 'Pose updated'));
    return;
  }

  // Handle /api/v2/* routes
  if (pathname.startsWith('/api/v2/')) {
    const store = loadStore();
    const rawBody = await readRawBody(req);
    const { fields, files } = parseBody(req, rawBody);
    const modeHeader = req.headers['x-api-mode'];
    const mode = modeHeader || store.config.mode || 'mock';
    const subPath = pathname.replace('/api/v2/', '') + urlObj.search;
    const apiPath = pathname.replace('/api/v2/', '');
    const base = store.config.stagingBaseUrl.replace(/\/?$/, '/');
    const LOCAL_STORE_ROUTES = new Set([
      'style/get',
      'style/get-pose',
      'trending/style-get',
      'style/add',
      'ads/get',
      'subscription/get',
      'subscription/add',
      'subscription/remove',
      'auth/update-profile',
      'feedback/add'
    ]);

    // Optional live proxy mode (hybrid: keep catalog/config on local mock-store when targeting localhost:3001)
    if (mode === 'proxy' && !(base.includes('localhost:3001') && LOCAL_STORE_ROUTES.has(apiPath))) {
      const targetUrl = base + subPath;
      try {
        const headers = { ...req.headers };
        delete headers['x-api-mode'];
        if (!headers.authorization && store.config.authToken && !store.config.authToken.startsWith('REPLACE_')) {
          headers.authorization = store.config.authToken;
        }
        const origin = `http://${req.headers.host || ('localhost:' + PORT)}`;
        const poseIdVal = fields.poseId || fields.styleId;
        if (poseIdVal) {
          const poseItem = findCatalogItem(store, poseIdVal);
          if (poseItem) {
            if (poseItem.thumbnail) {
              headers['x-posiv-pose-thumb'] = poseItem.thumbnail.startsWith('/')
                ? origin + poseItem.thumbnail
                : poseItem.thumbnail;
            }
            if (poseItem.description) {
              headers['x-posiv-pose-desc'] = encodeURIComponent(poseItem.description);
            }
          }
        }
        if (fields.style) {
          const styleItem = findCatalogItem(store, fields.style);
          if (styleItem) {
            if (styleItem.name) {
              headers['x-posiv-style-name'] = encodeURIComponent(styleItem.name);
            }
            if (styleItem.prompt) {
              headers['x-posiv-style-prompt'] = encodeURIComponent(styleItem.prompt);
            }
          }
        }
        const upstream = await proxyRequest(targetUrl, req.method, headers, rawBody);
        const durationMs = Date.now() - start;
        const preview = upstream.body.toString('utf8').slice(0, 800);
        addLog({
          method: req.method,
          path: pathname + urlObj.search,
          mode: 'proxy',
          status: upstream.status,
          durationMs,
          requestFields: fields,
          files,
          responsePreview: preview
        });
        res.writeHead(upstream.status, {
          'Content-Type': upstream.contentType,
          'Access-Control-Allow-Origin': '*',
          'X-API-Mode': 'proxy'
        });
        res.end(upstream.body);
      } catch (err) {
        const durationMs = Date.now() - start;
        addLog({
          method: req.method,
          path: pathname + urlObj.search,
          mode: 'proxy',
          status: 502,
          durationMs,
          requestFields: fields,
          files,
          responsePreview: err.message
        });
        sendJson(res, 502, fail('Proxy request failed', err.message));
      }
      return;
    }

    // Mock API handlers
    let status = 200;
    let payload;

    if (apiPath === 'style/get' && req.method === 'GET') {
      const page = Number(urlObj.searchParams.get('page') || 1);
      const data = page <= 1 ? resolveThumbUrlsForHost(store.styleCategories, req) : [];
      payload = ok(data, 'Styles fetched successfully', { userData: store.userData });
    } else if (apiPath === 'style/get-pose' && req.method === 'GET') {
      const page = Number(urlObj.searchParams.get('page') || 1);
      const data = page <= 1 ? resolveThumbUrlsForHost(store.poseCategories, req) : [];
      payload = ok(data, 'Pose styles fetched successfully', { userData: store.userData });
    } else if (apiPath === 'trending/style-get' && req.method === 'GET') {
      payload = ok({ styles: resolveThumbUrlsForHost(store.trendingModelStyles, req) }, 'Trending 3D styles fetched');
    } else if (apiPath === 'style/add' && req.method === 'POST') {
      const webpThumb = await normalizeThumbToWebp(fields.thumbnail || '', 'style');
      const newStyle = {
        id: Date.now(),
        name: fields.name || 'Custom Style',
        thumbnail: webpThumb,
        category: fields.category || 'Trending',
        created_at: new Date().toISOString()
      };
      const cat = store.styleCategories.find((c) => c.category === newStyle.category);
      if (cat) cat.styles.unshift(newStyle);
      else store.styleCategories.unshift({ category: newStyle.category, styles: [newStyle] });
      saveStore(store);
      status = 201;
      payload = ok(newStyle, 'Style added successfully');
    } else if (apiPath === 'genrate/style-image' && req.method === 'POST') {
      if (!checkAuth(req, store)) {
        status = 401;
        payload = fail('Unauthorized', 'Invalid or missing Authorization token');
      } else {
        const styleName = findStyleName(store, fields.style);
        const base64 = generateMockSvgBase64(styleName, 'Style Transfer Mock');
        store.userData.credit = Math.max(0, (store.userData.credit || 0) - 1);
        store.userData.totalCreatedImage = (store.userData.totalCreatedImage || 0) + 1;
        saveStore(store);
        payload = ok({ base64, mimeType: 'image/svg+xml' }, 'Styled image generated (mock)', { userData: store.userData });
      }
    } else if (apiPath === 'genrate/image' && req.method === 'POST') {
      if (!checkAuth(req, store)) {
        status = 401;
        payload = fail('Unauthorized', 'Invalid or missing Authorization token');
      } else {
        const promptText = fields.text || fields.prompt || 'AI Image';
        const base64 = generateMockSvgBase64(promptText, `Aspect ${fields.aspectRatio || '1:1'}`);
        store.userData.credit = Math.max(0, (store.userData.credit || 0) - 1);
        store.userData.totalCreatedImage = (store.userData.totalCreatedImage || 0) + 1;
        saveStore(store);
        payload = ok({ base64, mimeType: 'image/svg+xml' }, 'Text image generated (mock)', { userData: store.userData });
      }
    } else if (apiPath === 'genrate/edit-image' && req.method === 'POST') {
      if (!checkAuth(req, store)) {
        status = 401;
        payload = fail('Unauthorized', 'Invalid or missing Authorization token');
      } else {
        const base64 = generateMockSvgBase64(fields.prompt || 'Edited Image', 'Image Edit Mock');
        store.userData.credit = Math.max(0, (store.userData.credit || 0) - 1);
        store.userData.totalCreatedImage = (store.userData.totalCreatedImage || 0) + 1;
        saveStore(store);
        payload = ok({ base64, mimeType: 'image/svg+xml' }, 'Image edited (mock)', { userData: store.userData });
      }
    } else if (apiPath === 'pose/generate-image' && req.method === 'POST') {
      if (!checkAuth(req, store)) {
        status = 401;
        payload = fail('Unauthorized', 'Invalid or missing Authorization token');
      } else {
        const poseId = fields.poseId || fields.styleId;
        const poseName = findStyleName(store, poseId);
        const base64 = generateMockSvgBase64(poseName, `Pose ${fields.aspectRatio || '1:1'}`);
        store.userData.credit = Math.max(0, (store.userData.credit || 0) - 1);
        store.userData.totalCreatedImage = (store.userData.totalCreatedImage || 0) + 1;
        saveStore(store);
        payload = ok(
          {
            imageUrl: `data:image/svg+xml;base64,${base64}`,
            text: `Generated pose "${poseName}" (changeBg=${fields.changeBg}, changeClothes=${fields.changeClothes})`
          },
          'Pose image generated (mock)',
          { userData: store.userData }
        );
      }
    } else if (apiPath === 'ads/get' && req.method === 'GET') {
      payload = ok(store.adsConfig, 'Ads config fetched');
    } else if (apiPath === 'subscription/add' && req.method === 'POST') {
      if (!checkAuth(req, store)) {
        status = 401;
        payload = fail('Unauthorized', 'Invalid or missing Authorization token');
      } else {
        store.userData.planType = fields.planType || 'pro_monthly';
        store.userData.credit = (store.userData.credit || 0) + Number(fields.credits || 50);
        store.userData.active = 1;
        store.userData.updatedAt = new Date().toISOString();
        saveStore(store);
        payload = ok(store.userData, 'Subscription activated (mock)', { userData: store.userData });
      }
    } else if (apiPath === 'subscription/get' && req.method === 'GET') {
      payload = ok(store.userData, 'Subscription fetched', { userData: store.userData });
    } else if (apiPath === 'subscription/remove' && req.method === 'PUT') {
      if (!checkAuth(req, store)) {
        status = 401;
        payload = fail('Unauthorized', 'Invalid or missing Authorization token');
      } else {
        store.userData.planType = 'free';
        store.userData.active = 0;
        store.userData.updatedAt = new Date().toISOString();
        saveStore(store);
        payload = ok(store.userData, 'Subscription cancelled (mock)', { userData: store.userData });
      }
    } else if (apiPath === 'auth/update-profile' && req.method === 'POST') {
      if (fields.user_name !== undefined) store.userData.user_name = fields.user_name;
      if (fields.social_name !== undefined) store.userData.social_name = fields.social_name;
      store.userData.updatedAt = new Date().toISOString();
      saveStore(store);
      payload = ok(store.userData, 'Profile updated (mock)', { userData: store.userData });
    } else if (apiPath === 'feedback/add' && req.method === 'POST') {
      const entry = {
        id: (store.feedbacks || []).length + 1,
        active: 1,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        feedback: fields.feedback || fields.message || '',
        rating: Number(fields.rating || 5),
        subject: fields.subject || 'General Feedback',
        userId: fields.userId || store.userData.userId
      };
      store.feedbacks = store.feedbacks || [];
      store.feedbacks.unshift(entry);
      saveStore(store);
      status = 201;
      payload = ok(entry, 'Feedback submitted (mock)');
    } else {
      status = 404;
      payload = fail(`Unknown endpoint: ${req.method} ${pathname}`);
    }

    const durationMs = Date.now() - start;
    const responseBody = sendJson(res, status, payload, { extraHeaders: { 'X-API-Mode': 'mock' } });
    addLog({
      method: req.method,
      path: pathname + urlObj.search,
      mode: 'mock',
      status,
      durationMs,
      requestFields: fields,
      files,
      responsePreview: responseBody.slice(0, 800)
    });
    return;
  }

  sendJson(res, 404, fail(`Route not found: ${pathname}`));
});

server.listen(PORT, '127.0.0.1', async () => {
  console.log(`\n🚀 Posiv: AI Photo & Pose Maker — Studio & Local API running at http://localhost:${PORT}`);
  console.log(`   API Base URL: http://localhost:${PORT}/api/v2/`);
  console.log(`   Android Emulator Base URL: http://10.0.2.2:${PORT}/api/v2/\n`);
  await migrateExistingStoreToWebp();
});
