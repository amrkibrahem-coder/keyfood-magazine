/* محرك رسم صفحات المجلة — يحوّل الإعدادات والأقسام والمنتجات إلى صفحات ثابتة 600×848
   يُستخدم في صفحة المجلة العامة وفي المعاينة داخل لوحة التحكم. */
(function (global) {
  'use strict';
  const W = 600, H = 848;
  const LG = '#B7D17A', LP = '#F4C4B0';

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nl = (s) => esc(s).replace(/\n/g, '<br>');
  const num = (n) => (n == null || n === '' ? '' : Number(n) % 1 === 0 ? String(Number(n)) : Number(n).toFixed(2));
  const px = (n) => `${Math.round(n * 10) / 10}px`;

  function box(x, y, w, h, style, inner = '', k = '') {
    return `<div${k ? ` data-k="${k}"` : ''} style="position:absolute;left:${px(x)};top:${px(y)};width:${px(w)};height:${px(h)};box-sizing:border-box;${style}">${inner}</div>`;
  }
  function T(x, y, w, html, size = 12, color = '#1F2A1C', o = {}) {
    const clamp = o.lines ? `display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:${o.lines};overflow:hidden;` : '';
    return `<div data-k="txt" style="position:absolute;left:${px(x)};top:${px(y)};width:${px(w)};font-size:${size}px;font-weight:${o.weight || 900};color:${color};text-align:${o.align || 'center'};line-height:${o.lh || 1.25};${clamp}${o.extra || ''}">${html}</div>`;
  }
  function img(src, x, y, w, h, alt = '') {
    if (!src) return '';
    return `<img data-k="img" src="${esc(src)}" alt="${esc(alt)}" loading="lazy" style="position:absolute;left:${px(x)};top:${px(y)};width:${px(w)};height:${px(h)};object-fit:contain">`;
  }
  function leaf(x, y, s, rot, color) {
    return `<svg data-k="leaf" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true" style="position:absolute;left:${x}px;top:${y}px;transform:rotate(${rot}deg)"><path d="M1 21C1 8 9 1 23 1C23 14 15 22 1 21Z" fill="${color}"/><path d="M3 19L17 7" stroke="#fff" stroke-opacity=".5" stroke-width="1" fill="none"/></svg>`;
  }

  // ----- price tag (like the printed brochure)
  function priceHtml(value, fs) {
    const s = num(value);
    const [ip, dp] = s.split('.');
    return dp ? `<span dir="ltr" style="white-space:nowrap">${ip}<span style="font-size:.55em;vertical-align:.65em">.${dp}</span></span>` : `<span dir="ltr">${ip}</span>`;
  }
  function priceFont(value, w, k, max = 22) {
    const s = num(value);
    const [ip, dp] = s.split('.');
    const units = ip.length + (dp ? 0.55 * (dp.length + 1) : 0);
    return Math.min(max * k, (w * 0.86) / (Math.max(units, 1.6) * 0.62));
  }
  function tag(c, x, y, p, w = 42, light = false) {
    const k = w / 44;
    const fs = priceFont(p.new_price, w, k);
    if (light || p.old_price == null || p.old_price === '') {
      const h = Math.round(60 * k);
      return box(x, y, w, h, `background:${light ? '#CFE59A' : c.tag};border-radius:${Math.round(9 * k)}px;text-align:center;padding-top:${Math.round(8 * k)}px;overflow:hidden`,
        `<div style="font-size:${px(fs)};font-weight:900;color:${c.red};line-height:1;${light ? '' : '-webkit-text-stroke:' + px(1.6 * k) + ' #fff;paint-order:stroke fill;'}">${priceHtml(p.new_price)}</div>` +
        `<div style="font-size:${px(7 * k)};font-weight:700;color:${light ? c.red : '#fff'}">ر.س</div>` +
        `<div style="font-size:${px(7.5 * k)};font-weight:900;color:${light ? '#2A4A10' : '#fff'};margin-top:${px(2 * k)};line-height:1.1">${esc(p.unit)}</div>`, 'tag');
    }
    const h = Math.round(66 * k);
    const old = num(p.old_price);
    const ofs = Math.min(11 * k, (w * 0.8) / (Math.max(old.length, 2) * 0.62));
    return box(x, y, w, h, `background:${c.tag};border-radius:${Math.round(9 * k)}px;text-align:center;padding-top:${Math.round(5 * k)}px;overflow:hidden`,
      `<div style="font-size:${px(ofs)};font-weight:700;color:#1B2A0C;text-decoration:line-through;text-decoration-color:${c.red};text-decoration-thickness:2px;line-height:1.1" dir="ltr">${old}</div>` +
      `<div style="font-size:${px(fs)};font-weight:900;color:${c.red};-webkit-text-stroke:${px(1.6 * k)} #fff;paint-order:stroke fill;line-height:1.05;margin-top:${px(2 * k)}">${priceHtml(p.new_price)}</div>` +
      `<div style="font-size:${px(8 * k)};font-weight:900;color:#fff;line-height:1.1">ر.س</div>` +
      `<div style="font-size:${px(8 * k)};font-weight:700;color:#fff;line-height:1.1">${esc(p.unit)}</div>`, 'tag');
  }
  const tagH = (w) => Math.round(66 * w / 44);

  // ----- QR code (real, points to the magazine or a chosen link)
  function qr(x, y, s, text) {
    let cells = '';
    let n = 21;
    try {
      if (global.qrcode.stringToBytesFuncs && global.qrcode.stringToBytesFuncs['UTF-8']) global.qrcode.stringToBytes = global.qrcode.stringToBytesFuncs['UTF-8'];
      const q = global.qrcode(0, 'M');
      q.addData(text || 'https://example.com');
      q.make();
      n = q.getModuleCount();
      const m = s / n;
      for (let r = 0; r < n; r++) for (let col = 0; col < n; col++) if (q.isDark(r, col)) cells += `<rect x="${(col * m).toFixed(2)}" y="${(r * m).toFixed(2)}" width="${(m + 0.25).toFixed(2)}" height="${(m + 0.25).toFixed(2)}"/>`;
    } catch (e) { /* library missing: leave blank square */ }
    return `<svg data-k="qr" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}" role="img" aria-label="رمز QR" style="position:absolute;left:${x}px;top:${y}px;background:#fff;padding:3px;box-sizing:content-box;border-radius:4px"><g fill="#111">${cells}</g></svg>`;
  }

  // ----- sticker
  function burst(size) {
    const n = 18, R = size / 2 - 2, r = R * 0.85, pts = [];
    for (let i = 0; i < n * 2; i++) {
      const a = (Math.PI * i) / n - Math.PI / 2, rad = i % 2 ? r : R;
      pts.push(`${(size / 2 + rad * Math.cos(a)).toFixed(1)},${(size / 2 + rad * Math.sin(a)).toFixed(1)}`);
    }
    return pts.join(' ');
  }
  function sticker(s, cx, cy, size = 56, rot = -10) {
    if (s.sticker_on === '0') return '';
    return `<div data-k="st" style="position:absolute;left:${cx - size / 2}px;top:${cy - size / 2}px;width:${size}px;height:${size}px;transform:rotate(${rot}deg)">` +
      `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true" style="position:absolute;inset:0"><polygon points="${burst(size)}" fill="${esc(s.sticker_color || '#7B1FA2')}" stroke="#FFD43B" stroke-width="3" stroke-linejoin="round"/></svg>` +
      `<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;line-height:1.05"><div style="font-size:${Math.round(size * 0.2)}px;font-weight:900">${esc(s.sticker_1)}</div><div style="font-size:${Math.round(size * 0.27)}px;font-weight:900;color:#FFE27A">${esc(s.sticker_2)}</div></div></div>`;
  }

  // ----- shared page chrome
  function header(ctx, sec, side, ts) {
    const { s, c } = ctx;
    const [lx, bx, stx] = side === 'right' ? [380, 20, 345] : [20, 290, 255];
    const title = esc(sec.name);
    const fs = ts || Math.min(32, 230 / Math.max(sec.name.length * 0.55, 1));
    const logo = box(lx, 24, 200, 74, `background:${c.primary};border-radius:14px`,
      `<img src="${esc(s.logo)}" alt="${esc(s.store_name)}" style="position:absolute;left:30px;top:4px;width:140px;height:50px;object-fit:contain"><div style="position:absolute;left:0;right:0;bottom:4px;text-align:center;color:#fff;font-size:14px;font-weight:900">${esc(s.tagline)}</div>`, 'hdr');
    const icon = sec.icon ? `<img src="${esc(sec.icon)}" alt="" style="position:absolute;left:12px;top:12px;width:50px;height:50px;object-fit:contain;background:#fff;border-radius:50%;padding:4px;box-sizing:border-box">` : '';
    const band = box(bx, 24, 290, 74, `background:${esc(sec.color)};border-radius:14px;color:${esc(sec.text_color)}`,
      icon + `<div style="position:absolute;right:16px;top:8px;left:${sec.icon ? 70 : 16}px;text-align:right"><div style="font-size:${px(fs)};font-weight:900;line-height:1.15;white-space:nowrap;overflow:hidden">${title}</div><div style="font-size:14px;font-weight:700;direction:ltr;letter-spacing:1px;white-space:nowrap;overflow:hidden">${esc(sec.name_en)}</div></div>`, 'hdr');
    return logo + band + sticker(s, stx, 61, 56);
  }

  function footer(ctx, n, side) {
    const { s, c } = ctx;
    const nx = side === 'right' ? 546 : 20;
    const qx = side === 'right' ? 300 : 244;
    const soc = `<div style="display:flex;gap:4px;align-items:center">${'<span style="width:14px;height:14px;border-radius:4px;background:#fff;display:inline-block"></span>'.repeat(3)}<span style="font-size:11px;font-weight:900;color:#fff;direction:ltr">${esc(s.social)}</span></div>`;
    return box(20, 806, 560, 34, `background:${c.dark};border-radius:10px`) +
      box(nx, 806, 34, 34, `background:#F5BC1B;border-radius:8px;color:#3A2A00;font-size:18px;font-weight:900;display:flex;align-items:center;justify-content:center`, String(n)) +
      T(side === 'right' ? 70 : 340, 813, 220, esc(s.follow_text), 11, '#fff', { lines: 1 }) +
      box(side === 'right' ? 380 : 66, 814, 150, 18, 'display:flex;align-items:center;justify-content:center', soc) +
      qr(qx, 752, 50, ctx.qrText);
  }

  function nameHtml(p) {
    let h = esc(p.name);
    if (p.size_label) h += ` <span style="background:#F5BC1B;color:#3A2A00;border-radius:4px;padding:0 4px;white-space:nowrap">${esc(p.size_label)}</span>`;
    return h;
  }

  // a product inside a rectangle: tag on the left, picture beside it, name under both
  function cell(ctx, p, x, y, w, h, o = {}) {
    let out = '';
    const pad = o.panel ? 8 : 0;
    if (o.panel) out += box(x, y, w, h, `background:${o.panel};border-radius:16px`, '', 'panel');
    x += pad; y += pad; w -= pad * 2; h -= pad * 2;
    const tw = Math.max(34, Math.min(46, w * 0.3));
    const th = tagH(tw);
    const ns = o.ns || (w < 140 ? 10 : 11);
    const lines = p.note ? 3 : 2;
    const nh = Math.ceil(ns * 1.25 * lines) + 2;
    const imgH = Math.max(30, h - nh - 6);
    out += tag(ctx.c, x, y + 2, p, tw);
    out += img(p.image, x + tw + 6, y, w - tw - 6, imgH, p.name);
    const note = p.note ? `<br><span style="font-weight:700;color:#5A3A0A">${esc(p.note)}</span>` : '';
    out += T(x, y + h - nh, w, nameHtml(p) + note, ns, o.color || '#1F2A1C', { lines });
    return out;
  }

  // ----- section layouts
  function bannerBlock(ctx, sec, x, y, w, h, style) {
    const words = String(sec.banner).trim().split(/\s+/);
    if (style === 'band') {
      const first = esc(words.shift() || '');
      return box(x, y, w, h, `background:#EE6C14;border-radius:14px;color:#fff;display:flex;align-items:center;justify-content:center;gap:14px;padding:0 18px;overflow:hidden`,
        `<span style="font-size:32px;font-weight:900;color:#FFD43B;white-space:nowrap">${first}</span><span style="font-size:28px;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(words.join(' '))}</span>`, 'txt');
    }
    // big green banner with one red word (third word if available, like «إبدأ يومك صح»)
    const red = words.length >= 3 ? 2 : -1;
    const line = words.map((wd, i) => (i === red ? `<span style="color:${ctx.c.red};-webkit-text-stroke:1.5px #fff;paint-order:stroke fill">${esc(wd)}</span>` : esc(wd))).join(' ');
    return box(x, y, w, h, `background:${ctx.c.primary};border-radius:18px`, '', 'panel') +
      T(x + 20, y + 12, w - 40, line, Math.min(36, (w - 40) / Math.max(sec.banner.length * 0.5, 1)), '#fff', { align: 'right', lines: 1, extra: 'white-space:nowrap' }) +
      (sec.banner_en ? T(x + 20, y + h - 28, w - 40, esc(sec.banner_en), 14, '#fff', { align: 'right', extra: 'direction:ltr;text-align:right', lines: 1 }) : '');
  }

  function scatterPage(ctx, sec, items, n, side, first) {
    let out = header(ctx, sec, side);
    out += leaf(side === 'right' ? 20 : 562, 762, 18, 30, LG);
    let top = 112;
    if (first && sec.banner) { out += bannerBlock(ctx, sec, 20, 106, 560, 60, 'band'); top = 178; }
    const bottom = 742;
    const k = items.length;
    const cols = k <= 4 ? 2 : k <= 9 ? 3 : 4;
    const rows = Math.ceil(k / cols);
    const gap = 12;
    const cw = (560 - gap * (cols - 1)) / cols;
    const chFull = (bottom - top - gap * (rows - 1)) / rows;
    const st = Math.min(16, chFull * 0.1);
    items.forEach((p, i) => {
      const col = i % cols, row = Math.floor(i / cols);
      const x = 580 - (col + 1) * cw - col * gap;
      const off = (col % 2) ? st : 0;
      const y = top + row * (chFull + gap) + off;
      out += cell(ctx, p, x, y, cw, chFull - st, { panel: p.highlight ? '#F6DA8E' : '' });
    });
    return out + footer(ctx, n, side);
  }

  function tilesPage(ctx, sec, items, n, side, first) {
    let out = header(ctx, sec, side);
    out += leaf(side === 'right' ? 20 : 562, 762, 18, 10, LG);
    const cols = 3, gap = 12, cw = (560 - gap * 2) / cols;
    const rows = Math.ceil(items.length / cols);
    const withBanner = first && sec.banner;
    const bannerH = 96;
    const top = 112, bottom = 742;
    const avail = bottom - top - (withBanner ? bannerH + gap : 0) - gap * (rows - 1);
    const th = Math.min(150, avail / Math.max(rows, 1));
    const bannerAfter = withBanner ? Math.min(2, rows) : -1;
    let y = top;
    for (let r = 0; r < rows; r++) {
      if (r === bannerAfter) { out += bannerBlock(ctx, sec, 20, y, 560, bannerH, 'green'); y += bannerH + gap; }
      for (let col = 0; col < cols; col++) {
        const p = items[r * cols + col];
        if (!p) continue;
        const x = 580 - (col + 1) * cw - col * gap;
        const off = [0, 8, 4][col];
        const h = th - 8;
        const bg = (bannerAfter >= 0 && r >= bannerAfter) ? 'background:#EDF3B8' : 'background:linear-gradient(#D6DC4A,#B5CC38)';
        out += box(x, y + off, cw, h, `${bg};border-radius:18px`, '', 'panel');
        const tw = 40;
        out += tag(ctx.c, x + 8, y + off + 8, p, tw);
        out += T(x + tw + 16, y + off + 8, cw - tw - 26, nameHtml(p), 13, '#2A3A0A', { align: 'right', lines: 2 });
        out += img(p.image, x + tw + 18, y + off + 44, cw - tw - 28, h - 50, p.name);
      }
      y += th + gap;
    }
    if (bannerAfter === rows) out += bannerBlock(ctx, sec, 20, y, 560, bannerH, 'green');
    return out + footer(ctx, n, side);
  }

  function heroPage(ctx, sec, items, n, side) {
    const { c } = ctx;
    let out = header(ctx, sec, side);
    const peach = 'background:#F8D9C4';
    const slot = (p, x, y, w, h, tw, tagPos, panel) => {
      let o = panel ? box(x, y, w, h, `${peach};${panel}`, '', 'panel') : '';
      const th = tagH(tw), pad = 12;
      const tx = tagPos === 'tr' ? x + w - tw - pad : x + pad;
      o += tag(c, tx, y + pad, p, tw);
      const ix = tagPos === 'tr' ? x + pad : x + pad + tw + 8;
      const iw = w - pad * 2 - tw - 8;
      o += img(p.image, ix, y + pad, iw, h - pad * 2 - 30, p.name);
      o += T(x + pad, y + h - pad - 22, w - pad * 2, nameHtml(p), 15, '#1F2A1C', { lines: 1 });
      return o;
    };
    const slots = [
      [16, 108, 290, 284, 56, 'tr', ''],
      [319, 110, 281, 243, 48, 'tr', 'border-radius:18px 0 0 18px'],
      [0, 403, 373, 340, 56, 'tl', 'border-radius:0 18px 18px 0'],
      [400, 366, 190, 210, 46, 'tl', ''],
      [400, 590, 190, 180, 44, 'tl', ''],
    ];
    items.forEach((p, i) => { const sl = slots[i]; out += slot(p, ...sl); });
    if (items.length < 5) {
      out += img('/img/ph/seal.svg', 447, items.length < 4 ? 400 : 594, 123, 130, 'جودة مضمونة');
      out += T(407, items.length < 4 ? 536 : 730, 173, 'جودة مضمونة', 22, c.red);
    }
    out += leaf(386, 372, 18, 40, LG);
    return out + footer(ctx, n, side);
  }

  // ----- cover
  function coverPage(ctx, items) {
    const { s, c } = ctx;
    let o = img(s.cover_image, 0, 0, 600, 445, 'الصورة الرئيسية').replace('object-fit:contain', 'object-fit:cover').replace('data-k="img"', 'data-k="bg"');
    o += `<svg width="600" height="200" viewBox="0 0 600 200" aria-hidden="true" style="position:absolute;left:0;top:0"><polygon points="0,0 600,0 600,77 300,193 0,73" fill="${c.primary}"/></svg>`;
    o += `<img src="${esc(s.logo)}" alt="${esc(s.store_name)}" style="position:absolute;left:193px;top:30px;width:214px;height:88px;object-fit:contain">`;
    o += T(180, 120, 240, esc(s.tagline), 24, '#fff');
    if (s.cover_promo_image) {
      o += img('/img/ph/balloon.svg', 18, 150, 52, 80) + img(s.cover_promo_image, 78, 150, 92, 82);
      if (s.cover_promo_text) o += box(70, 238, 108, 24, `background:${c.red};border-radius:8px;color:#fff;font-size:12px;font-weight:900;text-align:center;line-height:24px;white-space:nowrap;overflow:hidden`, esc(s.cover_promo_text), 'txt');
    }
    o += sticker(s, 520, 175, 84);
    o += T(300, 250, 250, esc(s.cover_small), 40, '#fff', { extra: `-webkit-text-stroke:2px ${c.blue};paint-order:stroke fill;line-height:1.1;white-space:nowrap` });
    o += T(140, 318, 430, esc(s.cover_big), Math.min(96, 430 / Math.max(String(s.cover_big).length * 0.62, 1)), c.red, { extra: '-webkit-text-stroke:4px #fff;paint-order:stroke fill;line-height:1;text-shadow:0 4px 0 rgba(0,0,0,.25);white-space:nowrap' });
    o += T(330, 438, 230, esc(s.cover_en), 16, '#fff', { extra: `-webkit-text-stroke:2px ${c.blue};paint-order:stroke fill;direction:ltr;line-height:1.1` });
    o += box(23, 313, 104, 174, `background:${c.primary};border-radius:12px;border:2px solid #fff;color:#fff;text-align:center;padding:14px 6px;display:flex;flex-direction:column;align-items:center;justify-content:space-between`,
      `<div style="font-size:13px;font-weight:700">${esc(s.date_day)}</div><div style="font-size:34px;font-weight:900;line-height:1">${esc(s.date_num)}</div><div style="font-size:15px;font-weight:900;line-height:1">${esc(s.date_month)}</div><div style="font-size:10px;font-weight:700;direction:ltr;line-height:1">${esc(s.date_month_en)}</div><div style="font-size:17px;font-weight:900;line-height:1">${esc(s.date_year)}</div><div style="font-size:12px;font-weight:900;line-height:1.2">${esc(s.date_note)}<br>${esc(s.date_note2)}</div>`, 'txt');
    o += T(225, 466, 180, esc(s.offers_title), 26, c.red, { lines: 1 }) + T(225, 503, 180, esc(s.offers_title_en), 13, c.red, { extra: 'direction:ltr', lines: 1 });
    o += leaf(205, 466, 20, -30, LG) + leaf(414, 470, 22, 40, LP);
    // products row, staggered up/down
    const k = items.length;
    if (k) {
      const left = 20, right = 580, gap = 10;
      const cw = (right - left - gap * (k - 1)) / k;
      items.forEach((p, i) => {
        const x = right - (i + 1) * cw - i * gap;
        const y = (i % 2 ? 540 : 526) + (k <= 2 ? 0 : 0);
        const tw = Math.min(44, Math.max(32, cw * 0.32));
        const th = Math.round(60 * tw / 44);
        o += tag(c, x, y + 4, p, tw, true);
        o += img(p.image, x + tw + 6, y, cw - tw - 6, 104, p.name);
        let label = esc(p.name);
        if (p.size_label) label += ` <span style="background:#F5BC1B;color:#3A2A00;border-radius:4px;padding:0 4px;white-space:nowrap">${esc(p.size_label)}</span>`;
        o += T(x, y + 110, cw, label, 11, '#1F2A1C', { lines: 2 });
        if (p.note) o += box(x + cw / 2 - 40, y + 142, 80, 15, `background:${c.red};color:#fff;border-radius:999px;font-size:9px;font-weight:900;text-align:center;line-height:15px;white-space:nowrap;overflow:hidden`, esc(p.note), 'txt');
        void th;
      });
    }
    if (s.promo_title) o += box(440, 736, 128, 68, `background:${c.red};border-radius:12px;color:#fff;text-align:center;padding-top:6px`, `<div style="font-size:16px;font-weight:900;padding-top:6px">${esc(s.promo_title)}</div><div style="font-size:11px;font-weight:700">${esc(s.promo_sub)}</div>`, 'txt');
    o += box(33, 727, 544, 86, `background:${c.dark};border-radius:16px`);
    o += qr(60, 690, 84, ctx.qrText) + T(45, 790, 120, esc(s.qr_caption), 11, '#fff', { lines: 1 });
    o += T(163, 742, 110, esc(s.social), 13, '#fff', { extra: 'direction:ltr', lines: 1 }) + box(170, 768, 80, 16, 'display:flex;gap:6px;justify-content:center', '<span style="width:16px;height:16px;border-radius:4px;background:#fff"></span>'.repeat(3));
    o += T(286, 742, 146, nl(s.address), 13, '#16300A', { lines: 3 });
    o += T(60, 818, 480, esc(s.validity), 12, c.red, { lines: 1 });
    return o;
  }

  // ----- back page
  function backPage(ctx, items) {
    const { s, c } = ctx;
    let o = `<svg width="600" height="220" viewBox="0 0 600 220" aria-hidden="true" style="position:absolute;left:0;top:0"><polygon points="0,0 600,0 600,82 300,207 0,82" fill="${c.primary}"/></svg>`;
    o += `<img src="${esc(s.logo)}" alt="${esc(s.store_name)}" style="position:absolute;left:200px;top:30px;width:207px;height:90px;object-fit:contain">`;
    o += T(190, 122, 220, esc(s.tagline), 24, '#fff');
    o += sticker(s, 548, 118, 72);
    o += leaf(400, 214, 38, 0, LG) + leaf(400, 266, 26, -30, LP) + leaf(176, 190, 24, 10, LP) + leaf(206, 292, 22, 40, LG) + leaf(186, 330, 26, 20, LP) + leaf(368, 516, 30, 30, LG) + leaf(384, 476, 22, 0, LP);
    const slots = [
      { i: [60, 186, 106, 100], t: [16, 176], n: [40, 292, 146] },
      { i: [243, 252, 104, 104], t: [352, 244], n: [223, 362, 144] },
      { i: [448, 196, 100, 92], t: [552, 170], n: [437, 294, 135] },
      { i: [222, 440, 112, 96], t: [340, 452], n: [202, 542, 152] },
      { i: [408, 494, 108, 104], t: [522, 490], n: [395, 604, 150] },
    ];
    items.slice(0, 5).forEach((p, k) => {
      const sl = slots[k];
      o += img(p.image, ...sl.i, p.name) + tag(c, sl.t[0], sl.t[1], p, 38, true) + T(sl.n[0], sl.n[1], sl.n[2], nameHtml(p), 10, '#1F2A1C', { lines: 2 });
    });
    for (const [x, y, w] of [[407, 333, 156], [203, 404, 147], [203, 588, 147]]) o += box(x, y, w, 0, 'border-top:2px dotted #9BB25A');
    if (s.back_box1) {
      const lines = String(s.back_box1).split('\n');
      const sizes = [22, 16, 24, 16, 16, 14, 20, 12, 12];
      o += box(8, 360, 173, 287, `background:#EDAA1E;border-radius:22px;border:3px solid #fff;outline:2px solid #EDAA1E;color:#fff;text-align:center;padding-top:16px;font-weight:900;line-height:1.3;overflow:hidden`,
        lines.map((l, i) => `<div style="font-size:${sizes[i] || 13}px;${i === 2 || i === 6 ? 'color:#7A1C10' : ''}">${esc(l)}</div>`).join(''), 'txt');
    }
    if (s.back_box2) o += box(387, 388, 201, 77, 'background:#EE6C14;border-radius:16px;color:#fff;text-align:center;padding-top:8px;font-size:15px;font-weight:900;line-height:1.3;overflow:hidden', nl(s.back_box2), 'txt');
    o += T(167, 664, 253, esc(s.follow_text), 17, c.red, { lines: 1 });
    o += qr(448, 684, 96, ctx.qrText) + T(430, 796, 135, esc(s.qr_caption), 13, '#16300A', { lines: 1 });
    o += img(s.back_wordmark || s.logo, 0, 698, 320, 150, s.store_name);
    return o;
  }

  const PER_PAGE = { scatter: 16, tiles: 12, hero: 5 };

  function paginate(items, per) {
    // split evenly so the last page is not almost empty
    const pages = Math.max(1, Math.ceil(items.length / per));
    const size = Math.ceil(items.length / pages);
    const out = [];
    for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
    return out;
  }

  function buildPages(data, opts = {}) {
    const s = { ...data.settings };
    const c = {
      primary: s.c_primary || '#6FAE2C', dark: s.c_dark || '#609B22', tag: s.c_tag || '#5FA324',
      red: s.c_red || '#D8352A', blue: s.c_blue || '#2F59BE',
    };
    const ctx = { s, c, qrText: s.qr_url || opts.url || (typeof location !== 'undefined' ? location.origin : '') };
    const products = (data.products || []).filter((p) => p.in_magazine);
    const cover = products.filter((p) => p.on_cover).slice(0, 5);
    const back = products.filter((p) => p.on_back).slice(0, 5);
    const rest = products.filter((p) => !p.on_cover && !p.on_back);
    const sections = (data.sections || []).filter((x) => x.active !== 0);
    const ids = new Set(sections.map((x) => x.id));
    const loose = rest.filter((p) => !ids.has(p.section_id));
    const list = sections.map((sec) => ({ sec, items: rest.filter((p) => p.section_id === sec.id) }));
    if (loose.length) list.push({ sec: { id: 0, name: 'عروض متنوعة', name_en: 'More Offers', color: c.primary, text_color: '#fff', icon: '', layout: 'scatter', banner: '' }, items: loose });

    const pages = [{ title: 'الغلاف', html: coverPage(ctx, cover) }];
    for (const { sec, items } of list) {
      if (!items.length) continue;
      const layout = PER_PAGE[sec.layout] ? sec.layout : 'scatter';
      paginate(items, PER_PAGE[layout]).forEach((chunk, i) => {
        const n = pages.length + 1;
        const side = n % 2 === 0 ? 'right' : 'left';
        const fn = layout === 'tiles' ? tilesPage : layout === 'hero' ? heroPage : scatterPage;
        pages.push({ title: sec.name, html: fn(ctx, sec, chunk, n, side, i === 0) });
      });
    }
    pages.push({ title: 'الغلاف الخلفي', html: backPage(ctx, back) });
    return pages.map((p, i) => ({ ...p, number: i + 1 }));
  }

  function fontCss(settings) {
    const url = settings && settings.font_url;
    return url ? `@font-face{font-family:'MagFont';src:url("${String(url).replace(/["\\]/g, '')}");font-weight:100 900;font-display:swap}` : '';
  }

  function pageElement(page) {
    const el = document.createElement('div');
    el.className = 'mag-page';
    el.setAttribute('role', 'region');
    el.setAttribute('aria-label', `صفحة ${page.number} - ${page.title}`);
    el.innerHTML = page.html;
    return el;
  }

  function tagHtml(p, colors, w = 44) { return tag({ tag: '#5FA324', red: '#D8352A', ...colors }, 0, 0, p, w); }
  global.MagazineRenderer = { buildPages, pageElement, fontCss, tagHtml, W, H, num };
})(window);
