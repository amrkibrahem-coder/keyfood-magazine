// منصة مجلة العروض — Cloudflare Worker
// الواجهة الأمامية في public/ ، وهذا الملف يخدم الـ API والصور المرفوعة.
// قاعدة البيانات بتتجهز لوحدها أول مرة (الجداول + بيانات تجريبية) من ملفات schema/.
import schema1 from '../schema/0001_init.sql';
import schema2 from '../schema/0002_demo_data.sql';
import schema3 from '../schema/0003_catalog.sql';

const SCHEMA = [schema1, schema2, schema3];
let schemaReady = null;

const JSON_HEADERS = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' };
const SESSION_DAYS = 7;
const MAX_UPLOAD = 8 * 1024 * 1024;
const IMAGE_TYPES = {
  'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/svg+xml': 'svg', 'image/gif': 'gif',
  'font/woff2': 'woff2', 'application/font-woff2': 'woff2', 'font/woff': 'woff', 'font/ttf': 'ttf', 'font/otf': 'otf',
};

const SETTING_KEYS = new Set([
  'store_name', 'tagline', 'logo', 'cover_image', 'cover_small', 'cover_big', 'cover_en',
  'date_day', 'date_num', 'date_month', 'date_month_en', 'date_year', 'date_note', 'date_note2',
  'offers_title', 'offers_title_en', 'promo_title', 'promo_sub', 'cover_promo_image', 'cover_promo_text',
  'address', 'social', 'qr_url', 'validity', 'follow_text', 'qr_caption',
  'sticker_on', 'sticker_1', 'sticker_2', 'sticker_color',
  'c_primary', 'c_dark', 'c_tag', 'c_red', 'c_blue',
  'back_box1', 'back_box2', 'back_wordmark', 'font_url',
]);
const PRODUCT_FIELDS = ['barcode', 'name', 'section_id', 'old_price', 'new_price', 'unit', 'image', 'size_label', 'note',
  'in_magazine', 'on_cover', 'on_back', 'highlight', 'sort'];
const SECTION_FIELDS = ['name', 'name_en', 'color', 'text_color', 'icon', 'layout', 'banner', 'banner_en', 'sort', 'active'];

const json = (data, status = 200, extra = {}) => new Response(JSON.stringify(data), { status, headers: { ...JSON_HEADERS, ...extra } });
const fail = (status, message) => json({ error: message }, status);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (url.pathname.startsWith('/api/')) {
        schemaReady ||= ensureSchema(env).catch((e) => { schemaReady = null; throw e; });
        await schemaReady;
        return await api(request, env, url);
      }
      if (url.pathname.startsWith('/media/')) return await media(request, env, url);
      return env.ASSETS.fetch(request);
    } catch (err) {
      console.error(err);
      return fail(500, 'حدث خطأ في السيرفر');
    }
  },
};

// ---------------------------------------------------------------- schema
function splitSql(sql) {
  const out = [];
  let cur = '', q = false;
  for (const line of sql.split('\n')) {
    if (!q && /^\s*--/.test(line)) continue;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      cur += ch;
      if (ch === "'") q = !q;
      if (ch === ';' && !q) { if (cur.trim() !== ';') out.push(cur.trim()); cur = ''; }
    }
    cur += '\n';
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

async function ensureSchema(env) {
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS _schema (version INTEGER PRIMARY KEY)').run();
  const row = await env.DB.prepare('SELECT MAX(version) AS v FROM _schema').first();
  let version = row?.v || 0;
  for (let i = version; i < SCHEMA.length; i++) {
    const stmts = splitSql(SCHEMA[i]).map((sql) => env.DB.prepare(sql));
    stmts.push(env.DB.prepare('INSERT INTO _schema (version) VALUES (?)').bind(i + 1));
    try {
      await env.DB.batch(stmts); // atomic: if another request already applied it, this whole step rolls back
    } catch (err) {
      const again = await env.DB.prepare('SELECT MAX(version) AS v FROM _schema').first();
      if ((again?.v || 0) <= i) throw err;
    }
    version = i + 1;
  }
}

// ---------------------------------------------------------------- auth
const enc = new TextEncoder();
const b64url = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

async function hmac(env, data) {
  const secret = env.SESSION_SECRET || `pw:${env.ADMIN_PASSWORD || ''}`;
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64url(await crypto.subtle.sign('HMAC', key, enc.encode(data)));
}

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const x = enc.encode(a), y = enc.encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] || 0) ^ (y[i] || 0);
  return diff === 0;
}

async function makeSession(env) {
  const exp = Date.now() + SESSION_DAYS * 864e5;
  const payload = `admin.${exp}`;
  return `${payload}.${await hmac(env, payload)}`;
}

async function isAuthed(request, env) {
  const cookie = request.headers.get('cookie') || '';
  const m = cookie.match(/(?:^|;\s*)mag_session=([^;]+)/);
  if (!m) return false;
  const parts = decodeURIComponent(m[1]).split('.');
  if (parts.length !== 3) return false;
  const [who, exp, sig] = parts;
  if (Number(exp) < Date.now()) return false;
  return safeEqual(sig, await hmac(env, `${who}.${exp}`));
}

function sessionCookie(value, maxAge) {
  return `mag_session=${encodeURIComponent(value)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;
}

// ---------------------------------------------------------------- data helpers
async function readSettings(env) {
  const { results } = await env.DB.prepare('SELECT key, value FROM settings').all();
  return Object.fromEntries(results.map((r) => [r.key, r.value]));
}

async function readSections(env, activeOnly = false) {
  const sql = `SELECT * FROM sections ${activeOnly ? 'WHERE active = 1' : ''} ORDER BY sort, id`;
  return (await env.DB.prepare(sql).all()).results;
}

async function readProducts(env, magazineOnly = false) {
  const sql = `SELECT * FROM products ${magazineOnly ? 'WHERE in_magazine = 1' : ''} ORDER BY sort, id`;
  return (await env.DB.prepare(sql).all()).results;
}

function clean(body, fields) {
  const out = {};
  for (const f of fields) {
    if (!(f in body)) continue;
    let v = body[f];
    if (['old_price', 'new_price'].includes(f)) v = v === '' || v === null ? null : Number(v);
    if (['section_id'].includes(f)) v = v === '' || v === null ? null : Number(v);
    if (['in_magazine', 'on_cover', 'on_back', 'highlight', 'active'].includes(f)) v = v ? 1 : 0;
    if (['sort'].includes(f)) v = Number(v) || 0;
    if (typeof v === 'string') v = v.slice(0, 2000);
    if (typeof v === 'number' && !Number.isFinite(v)) return { error: `قيمة غير صحيحة في ${f}` };
    out[f] = v;
  }
  if ('layout' in out && !['scatter', 'tiles', 'hero'].includes(out.layout)) return { error: 'نوع التصميم غير معروف' };
  return out;
}

async function insertRow(env, table, data) {
  const keys = Object.keys(data);
  const sql = `INSERT INTO ${table} (${keys.join(',')}) VALUES (${keys.map(() => '?').join(',')}) RETURNING *`;
  return env.DB.prepare(sql).bind(...keys.map((k) => data[k])).first();
}

async function updateRow(env, table, id, data) {
  const keys = Object.keys(data);
  if (!keys.length) return env.DB.prepare(`SELECT * FROM ${table} WHERE id = ?`).bind(id).first();
  const stamp = table === 'products' ? ", updated_at = datetime('now')" : '';
  const sql = `UPDATE ${table} SET ${keys.map((k) => `${k} = ?`).join(', ')}${stamp} WHERE id = ? RETURNING *`;
  return env.DB.prepare(sql).bind(...keys.map((k) => data[k]), id).first();
}

// ---------------------------------------------------------------- API
async function api(request, env, url) {
  const path = url.pathname.replace(/\/+$/, '');
  const method = request.method;

  // ---- public
  if (path === '/api/magazine' && method === 'GET') {
    const [settings, sections, products] = await Promise.all([readSettings(env), readSections(env, true), readProducts(env, true)]);
    return json({ settings, sections, products }, 200, { 'cache-control': 'public, max-age=30' });
  }

  if (path === '/api/login' && method === 'POST') {
    if (!env.ADMIN_PASSWORD) return fail(500, 'لم يتم ضبط كلمة سر لوحة التحكم (ADMIN_PASSWORD)');
    const body = await request.json().catch(() => ({}));
    if (!safeEqual(String(body.password || ''), env.ADMIN_PASSWORD)) {
      await new Promise((r) => setTimeout(r, 600));
      return fail(401, 'كلمة السر غير صحيحة');
    }
    return json({ ok: true }, 200, { 'set-cookie': sessionCookie(await makeSession(env), SESSION_DAYS * 86400) });
  }

  if (path === '/api/logout' && method === 'POST') {
    return json({ ok: true }, 200, { 'set-cookie': sessionCookie('', 0) });
  }

  // ---- everything below needs a session
  if (!(await isAuthed(request, env))) return fail(401, 'سجّل الدخول أولاً');
  if (method !== 'GET') {
    const origin = request.headers.get('origin');
    if (origin && origin !== url.origin) return fail(403, 'طلب غير مسموح');
  }

  if (path === '/api/me') return json({ ok: true });

  if (path === '/api/admin/data' && method === 'GET') {
    const [settings, sections, products] = await Promise.all([readSettings(env), readSections(env), readProducts(env)]);
    return json({ settings, sections, products });
  }

  if (path === '/api/settings' && method === 'PUT') {
    const body = await request.json();
    const stmts = [];
    for (const [k, v] of Object.entries(body)) {
      if (!SETTING_KEYS.has(k)) continue;
      stmts.push(env.DB.prepare('INSERT INTO settings(key, value) VALUES(?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').bind(k, String(v ?? '').slice(0, 4000)));
    }
    if (stmts.length) await env.DB.batch(stmts);
    return json(await readSettings(env));
  }

  // products
  if (path === '/api/products' && method === 'POST') {
    const data = clean(await request.json(), PRODUCT_FIELDS);
    if (data.error) return fail(400, data.error);
    if (!data.name || data.new_price == null) return fail(400, 'اسم المنتج والسعر الجديد مطلوبين');
    return json(await insertRow(env, 'products', data), 201);
  }
  if (path === '/api/products/bulk' && method === 'POST') {
    const { ids, patch } = await request.json();
    const data = clean(patch || {}, ['in_magazine', 'on_cover', 'on_back', 'section_id']);
    if (data.error) return fail(400, data.error);
    if (!Array.isArray(ids) || !ids.length || !Object.keys(data).length) return fail(400, 'لا يوجد تغيير');
    await env.DB.batch(ids.map((id) => {
      const keys = Object.keys(data);
      return env.DB.prepare(`UPDATE products SET ${keys.map((k) => `${k} = ?`).join(', ')}, updated_at = datetime('now') WHERE id = ?`).bind(...keys.map((k) => data[k]), Number(id));
    }));
    return json({ ok: true });
  }
  let m = path.match(/^\/api\/products\/(\d+)$/);
  if (m) {
    const id = Number(m[1]);
    if (method === 'PUT') {
      const data = clean(await request.json(), PRODUCT_FIELDS);
      if (data.error) return fail(400, data.error);
      const row = await updateRow(env, 'products', id, data);
      return row ? json(row) : fail(404, 'المنتج غير موجود');
    }
    if (method === 'DELETE') {
      await env.DB.prepare('DELETE FROM products WHERE id = ?').bind(id).run();
      return json({ ok: true });
    }
  }

  // sections
  if (path === '/api/sections' && method === 'POST') {
    const data = clean(await request.json(), SECTION_FIELDS);
    if (data.error) return fail(400, data.error);
    if (!data.name) return fail(400, 'اسم القسم مطلوب');
    return json(await insertRow(env, 'sections', data), 201);
  }
  m = path.match(/^\/api\/sections\/(\d+)$/);
  if (m) {
    const id = Number(m[1]);
    if (method === 'PUT') {
      const data = clean(await request.json(), SECTION_FIELDS);
      if (data.error) return fail(400, data.error);
      const row = await updateRow(env, 'sections', id, data);
      return row ? json(row) : fail(404, 'القسم غير موجود');
    }
    if (method === 'DELETE') {
      await env.DB.batch([
        env.DB.prepare('UPDATE products SET section_id = NULL WHERE section_id = ?').bind(id),
        env.DB.prepare('DELETE FROM sections WHERE id = ?').bind(id),
      ]);
      return json({ ok: true });
    }
  }

  // catalog (inventory items)
  if (path === '/api/catalog' && method === 'GET') {
    const q = normalize(url.searchParams.get('q') || '');
    const terms = q ? (url.searchParams.get('q') || '').trim().split(/\s+/).map(normalize).filter(Boolean).slice(0, 6) : [];
    if (!terms.length) {
      const row = await env.DB.prepare('SELECT COUNT(*) AS n FROM catalog').first();
      return json({ count: row.n, items: [] });
    }
    const where = terms.map(() => '(norm LIKE ? OR barcode LIKE ? OR item_no LIKE ?)').join(' AND ');
    const binds = terms.flatMap((t) => [`%${t}%`, `${t}%`, `${t}%`]);
    const { results } = await env.DB.prepare(`SELECT code, barcode, item_no, name, unit, pack, qty FROM catalog WHERE ${where} ORDER BY qty DESC LIMIT 25`).bind(...binds).all();
    return json({ items: results });
  }
  if (path === '/api/catalog/import' && method === 'POST') {
    const body = await request.json();
    const rows = Array.isArray(body.rows) ? body.rows.slice(0, 2000) : [];
    const stmts = [];
    if (body.reset) stmts.push(env.DB.prepare('DELETE FROM catalog'));
    const valid = rows.map((r) => ({
      code: String(r.barcode || r.item_no || '').trim().slice(0, 64),
      barcode: String(r.barcode || '').trim().slice(0, 64),
      item_no: String(r.item_no || '').trim().slice(0, 64),
      name: String(r.name || '').replace(/\s+/g, ' ').trim().slice(0, 300),
      unit: String(r.unit || '').trim().slice(0, 40),
      pack: Number(r.pack) || null,
      qty: Number(r.qty) || 0,
    })).filter((r) => r.code && r.name);
    for (let i = 0; i < valid.length; i += 10) {
      const chunk = valid.slice(i, i + 10);
      stmts.push(env.DB.prepare(`INSERT INTO catalog (code, barcode, item_no, name, norm, unit, pack, qty) VALUES ${chunk.map(() => '(?,?,?,?,?,?,?,?)').join(',')}
        ON CONFLICT(code) DO UPDATE SET barcode=excluded.barcode, item_no=excluded.item_no, name=excluded.name, norm=excluded.norm, unit=excluded.unit, pack=excluded.pack, qty=excluded.qty`)
        .bind(...chunk.flatMap((r) => [r.code, r.barcode, r.item_no, r.name, normalize(r.name), r.unit, r.pack, r.qty])));
    }
    if (stmts.length) await env.DB.batch(stmts);
    return json({ imported: valid.length });
  }

  // uploads
  if (path === '/api/upload' && method === 'POST') {
    if (!env.MEDIA) return fail(500, 'مساحة تخزين الصور غير مربوطة');
    const form = await request.formData();
    const file = form.get('file');
    if (!file || typeof file === 'string') return fail(400, 'لم يتم إرسال ملف');
    if (file.size > MAX_UPLOAD) return fail(400, 'حجم الملف أكبر من 8 ميجا');
    let type = file.type;
    const ext = IMAGE_TYPES[type] || ({ woff2: 'woff2', woff: 'woff', ttf: 'ttf', otf: 'otf' })[(file.name.split('.').pop() || '').toLowerCase()];
    if (!ext) return fail(400, 'نوع الملف غير مدعوم (PNG, JPG, WEBP, SVG)');
    if (!IMAGE_TYPES[type]) type = `font/${ext}`;
    const key = `u/${crypto.randomUUID()}.${ext}`;
    await env.MEDIA.put(key, await file.arrayBuffer(), { metadata: { type } });
    return json({ url: `/media/${key}` }, 201);
  }

  return fail(404, 'غير موجود');
}

// توحيد الحروف العربية وإزالة المسافات عشان البحث يلاقي «ا لا سم» و«الاسم» زي بعض
function normalize(text) {
  return String(text || '').toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/\s+/g, '');
}

// ---------------------------------------------------------------- media
async function media(request, env, url) {
  if (!env.MEDIA) return new Response('Not found', { status: 404 });
  const key = decodeURIComponent(url.pathname.slice('/media/'.length));
  if (!/^u\/[0-9a-f-]{36}\.[a-z0-9]{2,5}$/.test(key)) return new Response('Not found', { status: 404 });
  const { value, metadata } = await env.MEDIA.getWithMetadata(key, { type: 'stream', cacheTtl: 86400 });
  if (!value) return new Response('Not found', { status: 404 });
  const headers = new Headers({ 'content-type': metadata?.type || 'application/octet-stream' });
  headers.set('cache-control', 'public, max-age=31536000, immutable');
  headers.set('x-content-type-options', 'nosniff');
  if (key.endsWith('.svg')) headers.set('content-security-policy', "default-src 'none'; style-src 'unsafe-inline'; sandbox");
  return new Response(value, { headers });
}
