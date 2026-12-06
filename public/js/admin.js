(function () {
  'use strict';
  const R = window.MagazineRenderer;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = R.num;
  const PLACEHOLDERS = ['bag_green', 'balloon', 'bowl_beans', 'bowl_cardamom', 'bowl_green', 'bowl_nuts', 'bowl_red', 'bowl_white', 'box_baklava', 'box_maamoul1', 'box_maamoul2', 'box_pastry', 'bread_board', 'cans_three', 'cheese_block', 'cheese_board_a', 'cheese_board_b', 'cheese_cheddar', 'cheese_dana', 'cheese_edam', 'cheesecake_a', 'cheesecake_b', 'cheesecake_c', 'cinnabon', 'coffee_bag_black', 'cookies', 'feta_board', 'jar_coffee_a', 'jar_coffee_b', 'jars_mayo', 'labneh_plate', 'labneh_tray', 'mafrooka_plate', 'meat_calf', 'meat_camel', 'meat_cuts', 'meat_sheep', 'mshaltat1', 'mshaltat2', 'olives_bowl', 'oreo_blue', 'oreo_blue2', 'pouch_kraft', 'qishta_bowl', 'rico_box1', 'rico_box2', 'ritz_red', 'tahini_bottle', 'tin_gold', 'toast_board', 'rice', 'sugar', 'oil', 'milk', 'dates', 'chicken', 'coffee', 'tissue', 'tomato', 'cheese', 'olives', 'meat', 'cake', 'maamoul'];

  const state = { settings: {}, sections: [], products: [], selected: new Set(), catalogCount: 0 };

  // ------------------------------------------------------------ api
  async function api(path, opts = {}) {
    const res = await fetch(path, {
      credentials: 'same-origin',
      headers: opts.body && !(opts.body instanceof FormData) ? { 'content-type': 'application/json' } : {},
      ...opts,
      body: opts.body && !(opts.body instanceof FormData) ? JSON.stringify(opts.body) : opts.body,
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 && path !== '/api/login') { showLogin(); throw new Error(data.error || 'سجّل الدخول'); }
    if (!res.ok) throw new Error(data.error || 'حدث خطأ');
    return data;
  }
  function toast(msg, err = false) {
    const t = $('#toast');
    t.textContent = msg;
    t.className = `toast show${err ? ' err' : ''}`;
    clearTimeout(toast.t);
    toast.t = setTimeout(() => (t.className = 'toast'), 2600);
  }
  async function upload(file) {
    const fd = new FormData();
    fd.append('file', file);
    const { url } = await api('/api/upload', { method: 'POST', body: fd });
    return url;
  }

  // ------------------------------------------------------------ auth
  function showLogin() { $('#app-view').hidden = true; $('#login-view').hidden = false; $('#password').focus(); }
  $('#login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    $('#login-error').textContent = '';
    try {
      await api('/api/login', { method: 'POST', body: { password: $('#password').value } });
      $('#password').value = '';
      await boot();
    } catch (err) { $('#login-error').textContent = err.message; }
  });
  $('#logout').addEventListener('click', async () => { await api('/api/logout', { method: 'POST' }).catch(() => {}); showLogin(); });

  async function boot() {
    try {
      const data = await api('/api/admin/data');
      Object.assign(state, data);
      state.catalogCount = (await api('/api/catalog').catch(() => ({ count: 0 }))).count || 0;
    } catch (e) { showLogin(); return; }
    $('#login-view').hidden = true;
    $('#app-view').hidden = false;
    $('#font-face').textContent = R.fontCss(state.settings);
    renderAll();
  }

  // ------------------------------------------------------------ tabs
  $$('.tabs [role=tab]').forEach((b) => b.addEventListener('click', () => openTab(b.dataset.tab)));
  function openTab(name) {
    $$('.tabs [role=tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === name)));
    $$('[data-panel]').forEach((p) => (p.hidden = p.dataset.panel !== name));
    if (name === 'preview') renderPreview();
    history.replaceState(null, '', `#${name}`);
  }

  function renderAll() {
    const s = state.settings;
    $('#side-name').textContent = s.store_name || 'مجلة العروض';
    if (s.logo) { $('#side-logo').src = s.logo; $('#login-logo').src = s.logo; }
    renderHome();
    renderSectionOptions();
    renderProducts();
    renderSections();
    renderSettings();
    if (!$('[data-panel=preview]').hidden) renderPreview();
  }

  // ------------------------------------------------------------ home
  function renderHome() {
    const ps = state.products;
    const inMag = ps.filter((p) => p.in_magazine);
    const discounts = inMag.filter((p) => p.old_price > p.new_price).map((p) => (p.old_price - p.new_price) / p.old_price);
    const avg = discounts.length ? Math.round((discounts.reduce((a, b) => a + b, 0) / discounts.length) * 100) : 0;
    const pages = R.buildPages(state, { url: location.origin }).length;
    $('#stats').innerHTML = [
      ['أصناف المخزون', state.catalogCount.toLocaleString('en-US')], ['منتجات العروض', ps.length], ['في المجلة الآن', inMag.length], ['متوسط الخصم', `${avg}%`], ['عدد صفحات المجلة', pages],
    ].map(([l, v]) => `<div class="stat"><div class="l">${l}</div><div class="v">${v}</div></div>`).join('');
    const recent = [...ps].sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at))).slice(0, 6);
    $('#recent').innerHTML = recent.map((p) => `<li><img src="${esc(p.image)}" alt=""><span class="grow">${esc(p.name)}</span><span class="new">${num(p.new_price)}</span></li>`).join('') || '<li class="muted">لا توجد منتجات بعد</li>';
    const url = location.origin + '/';
    $('#public-url').value = url;
    try {
      const q = window.qrcode(0, 'M'); q.addData(url); q.make();
      $('#home-qr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
    } catch (e) { /* ignore */ }
  }
  $('#copy-url').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('#public-url').value); toast('تم نسخ الرابط'); } catch (e) { $('#public-url').select(); }
  });

  // ------------------------------------------------------------ products
  const secName = (id) => (state.sections.find((s) => s.id === id) || {}).name || '—';
  function renderSectionOptions() {
    const opts = state.sections.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join('');
    $('#filter-section').innerHTML = `<option value="">كل الأقسام</option>${opts}<option value="none">بدون قسم</option>`;
    $('#bulk-section').innerHTML = `<option value="">نقل إلى قسم…</option>${opts}`;
    $('#product-form [name=section_id]').innerHTML = `<option value="">بدون قسم (للغلاف أو عروض متنوعة)</option>${opts}`;
  }
  function filtered() {
    const q = $('#q').value.trim();
    const sec = $('#filter-section').value;
    const mag = $('#filter-mag').value;
    return state.products.filter((p) => {
      if (q && !p.name.includes(q)) return false;
      if (sec === 'none' && p.section_id) return false;
      if (sec && sec !== 'none' && String(p.section_id) !== sec) return false;
      if (mag === '1' && !p.in_magazine) return false;
      if (mag === '0' && p.in_magazine) return false;
      if (mag === 'cover' && !p.on_cover) return false;
      if (mag === 'back' && !p.on_back) return false;
      return true;
    });
  }
  const sw = (id, field, on, label) => `<label class="switch" title="${label}"><input type="checkbox" data-toggle="${field}" data-id="${id}" ${on ? 'checked' : ''} aria-label="${label}"><span></span></label>`;
  function renderProducts() {
    const list = filtered();
    $('#count').textContent = `${list.length} منتج`;
    $('#empty').hidden = list.length > 0;
    $('#rows').innerHTML = list.map((p) => {
      const d = p.old_price > p.new_price ? Math.round(((p.old_price - p.new_price) / p.old_price) * 100) : 0;
      return `<tr>
        <td><input type="checkbox" data-select="${p.id}" ${state.selected.has(p.id) ? 'checked' : ''} aria-label="تحديد ${esc(p.name)}"></td>
        <td><div class="pcell"><img src="${esc(p.image)}" alt="">${esc(p.name)}</div></td>
        <td>${esc(secName(p.section_id))}</td>
        <td class="old">${num(p.old_price)}</td>
        <td class="new">${num(p.new_price)}</td>
        <td>${d ? `<span class="pill">-${d}%</span>` : ''}</td>
        <td>${sw(p.id, 'in_magazine', p.in_magazine, 'في المجلة')}</td>
        <td>${sw(p.id, 'on_cover', p.on_cover, 'على الغلاف')}</td>
        <td>${sw(p.id, 'on_back', p.on_back, 'على الغلاف الخلفي')}</td>
        <td><button class="btn sm" type="button" data-edit="${p.id}">تعديل</button></td>
      </tr>`;
    }).join('');
    renderBulk();
  }
  ['#q', '#filter-section', '#filter-mag'].forEach((s) => $(s).addEventListener('input', renderProducts));
  $('#rows').addEventListener('change', async (e) => {
    const t = e.target;
    if (t.dataset.select) { t.checked ? state.selected.add(+t.dataset.select) : state.selected.delete(+t.dataset.select); renderBulk(); return; }
    if (!t.dataset.toggle) return;
    const id = +t.dataset.id;
    const field = t.dataset.toggle;
    if (t.checked && (field === 'on_cover' || field === 'on_back') && state.products.filter((p) => p[field]).length >= 5) {
      t.checked = false;
      toast('الحد الأقصى 5 منتجات في هذا المكان', true);
      return;
    }
    try {
      const row = await api(`/api/products/${id}`, { method: 'PUT', body: { [field]: t.checked } });
      Object.assign(state.products.find((p) => p.id === id), row);
      renderHome();
      toast('تم التحديث — المجلة اتحدثت');
    } catch (err) { t.checked = !t.checked; toast(err.message, true); }
  });
  $('#rows').addEventListener('click', (e) => { const b = e.target.closest('[data-edit]'); if (b) openProduct(+b.dataset.edit); });
  $('#check-all').addEventListener('change', (e) => {
    filtered().forEach((p) => (e.target.checked ? state.selected.add(p.id) : state.selected.delete(p.id)));
    renderProducts();
  });
  function renderBulk() {
    $('#bulk').hidden = state.selected.size === 0;
    $('#bulk-count').textContent = `${state.selected.size} محدد`;
  }
  async function bulk(patch) {
    try {
      await api('/api/products/bulk', { method: 'POST', body: { ids: [...state.selected], patch } });
      state.products.forEach((p) => { if (state.selected.has(p.id)) Object.assign(p, patch); });
      state.selected.clear();
      $('#check-all').checked = false;
      renderProducts(); renderHome();
      toast('تم التحديث');
    } catch (err) { toast(err.message, true); }
  }
  $$('[data-bulk]').forEach((b) => b.addEventListener('click', () => bulk({ in_magazine: b.dataset.bulk === 'in1' ? 1 : 0 })));
  $('#bulk-section').addEventListener('change', (e) => { if (e.target.value) bulk({ section_id: +e.target.value }); e.target.value = ''; });

  // product dialog
  const pDialog = $('#product-dialog');
  const pForm = $('#product-form');
  let editing = null;
  $$('[data-action=new-product]').forEach((b) => b.addEventListener('click', () => openProduct(null)));
  function openProduct(id) {
    editing = id;
    const p = id ? state.products.find((x) => x.id === id) : { unit: 'للحبة', in_magazine: 1, sort: state.products.length, section_id: state.sections[0]?.id };
    $('#product-title').textContent = id ? 'تعديل منتج' : 'منتج جديد';
    $('#delete-product').hidden = !id;
    $('#product-error').textContent = '';
    for (const el of pForm.elements) {
      if (!el.name) continue;
      if (el.type === 'checkbox') el.checked = !!p[el.name];
      else el.value = p[el.name] ?? '';
    }
    setPreview(pForm, 'image', p.image || '');
    $('.gallery', pForm).hidden = true;
    $('#catalog-q').value = '';
    $('#catalog-results').hidden = true;
    $('#catalog-hint').textContent = state.catalogCount ? (p.barcode ? `الباركود: ${p.barcode}` : '') : 'لسه مفيش أصناف مخزون — استوردها من صفحة المنتجات (زرار استيراد أصناف المخزون).';
    updateTagPreview();
    pDialog.showModal();
    (state.catalogCount && !id ? $('#catalog-q') : pForm.elements.name).focus();
  }
  function formData(form) {
    const out = {};
    for (const el of form.elements) {
      if (!el.name) continue;
      out[el.name] = el.type === 'checkbox' ? el.checked : el.value;
    }
    return out;
  }
  function updateTagPreview() {
    const d = formData(pForm);
    const colors = { tag: state.settings.c_tag || '#5FA324', red: state.settings.c_red || '#D8352A' };
    const p = { old_price: d.old_price === '' ? null : d.old_price, new_price: d.new_price === '' ? 0 : d.new_price, unit: d.unit };
    $('#tag-preview').innerHTML = `<div class="mag-page" style="width:54px;height:80px;box-shadow:none;background:transparent">${R.tagHtml(p, colors, 50)}</div>`;
  }
  pForm.addEventListener('input', updateTagPreview);
  pForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = formData(pForm);
    if ((body.on_cover && state.products.filter((p) => p.on_cover && p.id !== editing).length >= 5) || (body.on_back && state.products.filter((p) => p.on_back && p.id !== editing).length >= 5)) {
      $('#product-error').textContent = 'الغلاف (والغلاف الخلفي) يتسع لـ 5 منتجات بحد أقصى';
      return;
    }
    if (body.old_price !== '' && Number(body.old_price) <= Number(body.new_price)) {
      $('#product-error').textContent = 'السعر قبل الخصم لازم يكون أكبر من السعر بعد الخصم';
      return;
    }
    try {
      const row = editing ? await api(`/api/products/${editing}`, { method: 'PUT', body }) : await api('/api/products', { method: 'POST', body });
      if (editing) Object.assign(state.products.find((p) => p.id === editing), row); else state.products.push(row);
      pDialog.close();
      renderProducts(); renderHome();
      toast('تم الحفظ — المجلة اتحدثت');
    } catch (err) { $('#product-error').textContent = err.message; }
  });
  $('#delete-product').addEventListener('click', async () => {
    if (!editing || !confirm('حذف المنتج نهائيًا؟')) return;
    try {
      await api(`/api/products/${editing}`, { method: 'DELETE' });
      state.products = state.products.filter((p) => p.id !== editing);
      pDialog.close(); renderProducts(); renderHome(); toast('تم الحذف');
    } catch (err) { $('#product-error').textContent = err.message; }
  });

  // inventory search inside the product dialog
  const UNIT_MAP = { 'حبة': 'للحبة', 'حبه': 'للحبة', 'كيلو': 'للكيلو', 'كجم': 'للكيلو', 'كغ': 'للكيلو', 'علبة': 'للعلبة', 'علبه': 'للعلبة', 'باكت': 'للباكت', 'كيس': 'للكيس', 'كرتون': 'للكرتون', 'ربطة': 'للربطة', 'لتر': 'للتر' };
  let catTimer = null, catItems = [];
  $('#catalog-q').addEventListener('input', (e) => {
    clearTimeout(catTimer);
    const q = e.target.value.trim();
    if (q.length < 2) { $('#catalog-results').hidden = true; return; }
    catTimer = setTimeout(async () => {
      try {
        catItems = (await api(`/api/catalog?q=${encodeURIComponent(q)}`)).items;
        const ul = $('#catalog-results');
        ul.innerHTML = catItems.length ? catItems.map((it, i) => `<li role="option" data-cat="${i}"><span>${esc(it.name)}</span><small>${esc(it.barcode || it.item_no)}${it.qty ? ` · ${num(it.qty)} ${esc(it.unit)}` : ''}</small></li>`).join('') : '<li aria-disabled="true">لا توجد نتائج</li>';
        ul.hidden = false;
      } catch (err) { toast(err.message, true); }
    }, 220);
  });
  $('#catalog-q').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); const first = $('#catalog-results [data-cat]'); if (first) first.click(); }
    if (e.key === 'Escape') { $('#catalog-results').hidden = true; e.stopPropagation(); }
  });
  $('#catalog-results').addEventListener('click', (e) => {
    const li = e.target.closest('[data-cat]');
    if (!li) return;
    const it = catItems[+li.dataset.cat];
    pForm.elements.name.value = it.name;
    pForm.elements.barcode.value = it.barcode || it.item_no;
    pForm.elements.unit.value = UNIT_MAP[(it.unit || '').trim()] || pForm.elements.unit.value || 'للحبة';
    $('#catalog-results').hidden = true;
    $('#catalog-q').value = '';
    $('#catalog-hint').textContent = `تم اختيار: ${it.name} — الباركود: ${it.barcode || it.item_no}. اكتب السعر قبل وبعد.`;
    updateTagPreview();
    pForm.elements.old_price.focus();
  });

  // inventory import
  const iDialog = $('#import-dialog');
  let importRows = [];
  $$('[data-action=import]').forEach((b) => b.addEventListener('click', () => {
    importRows = [];
    $('#import-preview').innerHTML = '';
    $('#import-error').textContent = '';
    $('#import-go').disabled = true;
    $('#import-progress').hidden = true;
    iDialog.showModal();
  }));
  const squash = (v) => String(v ?? '').replace(/\s+/g, '');
  function mapColumns(rows) {
    const want = { barcode: ['الباركود', 'باركود', 'barcode'], item_no: ['رقمالصنف', 'الصنف', 'كودالصنف', 'itemno', 'code'], name: ['الاسم', 'اسمالصنف', 'الصنف', 'name'], unit: ['الوحدة', 'unit'], pack: ['العبوة', 'pack'], qty: ['الكمية', 'الرصيد', 'qty', 'quantity'] };
    for (let r = 0; r < Math.min(15, rows.length); r++) {
      const cells = rows[r].map((c) => squash(c).toLowerCase());
      const idx = {};
      for (const [k, names] of Object.entries(want)) {
        const i = cells.findIndex((c) => names.includes(c));
        if (i >= 0) idx[k] = i;
      }
      if (idx.name != null && (idx.barcode != null || idx.item_no != null)) {
        if (idx.item_no === idx.name) delete idx.item_no;
        return { header: r, idx };
      }
    }
    return null;
  }
  $('#import-file').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    $('#import-error').textContent = '';
    $('#import-preview').innerHTML = '<p class="muted">جاري قراءة الملف…</p>';
    try {
      const rows = await window.SheetReader.readFile(file);
      const map = mapColumns(rows);
      if (!map) throw new Error('مش لاقي أعمدة الاسم والباركود في أول صفوف الملف');
      const get = (row, k) => (map.idx[k] != null ? row[map.idx[k]] : '');
      const byCode = new Map();
      for (const row of rows.slice(map.header + 1)) {
        const name = String(get(row, 'name') || '').trim();
        const barcode = String(get(row, 'barcode') || '').trim();
        const item_no = String(get(row, 'item_no') || '').trim();
        const code = barcode || item_no;
        if (!name || !code) continue;
        const qty = Number(get(row, 'qty')) || 0;
        const prev = byCode.get(code);
        if (prev) prev.qty += qty;
        else byCode.set(code, { barcode, item_no, name, unit: String(get(row, 'unit') || '').trim(), pack: Number(get(row, 'pack')) || null, qty });
      }
      importRows = [...byCode.values()];
      if (!importRows.length) throw new Error('الملف مفيهوش أصناف');
      $('#import-preview').innerHTML = `<p><b>${importRows.length.toLocaleString('en-US')}</b> صنف مختلف (من ${(rows.length - map.header - 1).toLocaleString('en-US')} سطر، والأصناف المكررة في أكثر من مخزن اتجمعت كمياتها).</p>
        <table class="preview-table"><tr><th>الباركود</th><th>الاسم</th><th>الوحدة</th><th>الكمية</th></tr>${importRows.slice(0, 5).map((r) => `<tr><td dir="ltr">${esc(r.barcode || r.item_no)}</td><td>${esc(r.name)}</td><td>${esc(r.unit)}</td><td>${num(r.qty)}</td></tr>`).join('')}</table>`;
      $('#import-go').disabled = false;
    } catch (err) {
      $('#import-preview').innerHTML = '';
      $('#import-error').textContent = err.message;
    }
  });
  $('#import-go').addEventListener('click', async () => {
    const bar = $('#import-progress');
    bar.hidden = false; bar.value = 0;
    $('#import-go').disabled = true;
    const size = 1000;
    try {
      for (let i = 0; i < importRows.length; i += size) {
        await api('/api/catalog/import', { method: 'POST', body: { rows: importRows.slice(i, i + size), reset: i === 0 && $('#import-reset').checked } });
        bar.value = Math.round(((i + size) / importRows.length) * 100);
      }
      state.catalogCount = (await api('/api/catalog')).count;
      iDialog.close();
      renderHome();
      toast(`تم استيراد ${importRows.length.toLocaleString('en-US')} صنف`);
    } catch (err) {
      $('#import-error').textContent = `${err.message} — تقدر تعيد المحاولة.`;
      $('#import-go').disabled = false;
    }
  });

  // shared image helpers (product, section, settings)
  function setPreview(scope, name, url) {
    const input = scope.querySelector(`[name="${name}"]`);
    if (input) input.value = url;
    const img = scope.querySelector(`[data-preview="${name}"]`);
    if (img) { img.src = url || ''; img.style.visibility = url ? 'visible' : 'hidden'; }
  }
  document.addEventListener('change', async (e) => {
    const t = e.target;
    if (!t.dataset.upload || !t.files[0]) return;
    const scope = t.closest('form');
    try {
      toast('جاري رفع الملف…');
      const url = await upload(t.files[0]);
      setPreview(scope, t.dataset.upload, url);
      scope.dispatchEvent(new Event('input'));
      toast('تم رفع الملف');
    } catch (err) { toast(err.message, true); }
    t.value = '';
  });
  document.addEventListener('click', (e) => {
    const g = e.target.closest('[data-gallery]');
    if (g) {
      const field = g.closest('.image-field');
      const gal = $('.gallery', field);
      if (gal.hidden) gal.innerHTML = PLACEHOLDERS.map((n) => `<button type="button" data-pick="/img/ph/${n}.svg"><img src="/img/ph/${n}.svg" alt="${n}"></button>`).join('');
      gal.hidden = !gal.hidden;
      return;
    }
    const pick = e.target.closest('[data-pick]');
    if (pick) {
      const field = pick.closest('.image-field');
      const name = $('input[type=hidden]', field).name;
      setPreview(field.closest('form'), name, pick.dataset.pick);
      $('.gallery', field).hidden = true;
      return;
    }
    if (e.target.closest('[data-close]')) e.target.closest('dialog').close();
  });

  // ------------------------------------------------------------ sections
  const LAYOUTS = { scatter: 'منتجات متدرجة', tiles: 'مربعات ملوّنة', hero: 'منتجات كبيرة' };
  function renderSections() {
    $('#sec-list').innerHTML = state.sections.map((s) => {
      const count = state.products.filter((p) => p.section_id === s.id && p.in_magazine).length;
      return `<article class="sec-card">
        <div class="sec-band" style="background:${esc(s.color)};color:${esc(s.text_color)}">${s.icon ? `<img src="${esc(s.icon)}" alt="">` : ''}<div><b>${esc(s.name)}</b><span dir="ltr">${esc(s.name_en)}</span></div></div>
        <div class="sec-meta"><span>${LAYOUTS[s.layout] || ''} · ${count} منتج${s.active ? '' : ' · مخفي'}</span><button class="btn sm" type="button" data-edit-section="${s.id}">تعديل</button></div>
      </article>`;
    }).join('') || '<p class="muted">لا توجد أقسام بعد.</p>';
  }
  const sDialog = $('#section-dialog');
  const sForm = $('#section-form');
  let editingSec = null;
  $('#new-section').addEventListener('click', () => openSection(null));
  $('#sec-list').addEventListener('click', (e) => { const b = e.target.closest('[data-edit-section]'); if (b) openSection(+b.dataset.editSection); });
  function openSection(id) {
    editingSec = id;
    const s = id ? state.sections.find((x) => x.id === id) : { color: '#6FAE2C', text_color: '#FFFFFF', layout: 'scatter', active: 1, sort: state.sections.length + 1 };
    $('#section-title').textContent = id ? 'تعديل القسم' : 'قسم جديد';
    $('#delete-section').hidden = !id;
    $('#section-error').textContent = '';
    for (const el of sForm.elements) {
      if (!el.name) continue;
      if (el.type === 'checkbox') el.checked = !!s[el.name];
      else el.value = s[el.name] ?? '';
    }
    setPreview(sForm, 'icon', s.icon || '');
    $('.gallery', sForm).hidden = true;
    sDialog.showModal();
  }
  sForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = formData(sForm);
    try {
      const row = editingSec ? await api(`/api/sections/${editingSec}`, { method: 'PUT', body }) : await api('/api/sections', { method: 'POST', body });
      if (editingSec) Object.assign(state.sections.find((s) => s.id === editingSec), row); else state.sections.push(row);
      state.sections.sort((a, b) => a.sort - b.sort || a.id - b.id);
      sDialog.close(); renderAll(); toast('تم حفظ القسم');
    } catch (err) { $('#section-error').textContent = err.message; }
  });
  $('#delete-section').addEventListener('click', async () => {
    if (!editingSec || !confirm('حذف القسم؟ المنتجات اللي فيه هتفضل موجودة بدون قسم.')) return;
    try {
      await api(`/api/sections/${editingSec}`, { method: 'DELETE' });
      state.sections = state.sections.filter((s) => s.id !== editingSec);
      state.products.forEach((p) => { if (p.section_id === editingSec) p.section_id = null; });
      sDialog.close(); renderAll(); toast('تم حذف القسم');
    } catch (err) { $('#section-error').textContent = err.message; }
  });

  // ------------------------------------------------------------ settings
  const SETTINGS = [
    ['هوية المتجر', [
      ['store_name', 'اسم المتجر'], ['tagline', 'الشعار تحت اللوجو'], ['logo', 'اللوجو', 'image'],
      ['social', 'حساب التواصل (مثل keyfoodksa)'], ['address', 'العنوان', 'textarea'],
      ['qr_url', 'رابط الـ QR (فارغ = رابط المجلة)'], ['qr_caption', 'جملة تحت الـ QR'], ['follow_text', 'جملة المتابعة في الفوتر'],
    ]],
    ['الغلاف', [
      ['cover_image', 'الصورة الرئيسية للغلاف', 'image'], ['cover_small', 'العنوان الصغير (مثل: الافتتاح)'], ['cover_big', 'العنوان الكبير (مثل: الكبير)'], ['cover_en', 'العنوان بالإنجليزي'],
      ['offers_title', 'عنوان العروض'], ['offers_title_en', 'عنوان العروض بالإنجليزي'],
      ['date_day', 'اليوم'], ['date_num', 'التاريخ (رقم)'], ['date_month', 'الشهر'], ['date_month_en', 'الشهر بالإنجليزي'], ['date_year', 'السنة'], ['date_note', 'سطر إضافي 1'], ['date_note2', 'سطر إضافي 2'],
      ['promo_title', 'المربع الأحمر — العنوان'], ['promo_sub', 'المربع الأحمر — السطر الثاني'],
      ['cover_promo_image', 'صورة العرض الصغير أعلى الغلاف', 'image'], ['cover_promo_text', 'جملة العرض الصغير'],
      ['validity', 'مدة العروض (آخر سطر في الغلاف)', 'wide'],
    ]],
    ['الغلاف الخلفي', [
      ['back_box1', 'المربع الأصفر (كل سطر في سطر)', 'textarea'], ['back_box2', 'المربع البرتقالي', 'textarea'], ['back_wordmark', 'اللوجو الكبير أسفل الصفحة', 'image'],
    ]],
    ['ستيكر الخصم', [
      ['sticker_on', 'إظهار الستيكر على كل الصفحات', 'toggle'], ['sticker_1', 'السطر الأول'], ['sticker_2', 'السطر الثاني'], ['sticker_color', 'لون الستيكر', 'color'],
    ]],
    ['الألوان والخط', [
      ['c_primary', 'اللون الأساسي', 'color'], ['c_dark', 'لون الفوتر', 'color'], ['c_tag', 'لون تاج السعر', 'color'], ['c_red', 'لون السعر', 'color'], ['c_blue', 'لون إطار عنوان الغلاف', 'color'],
      ['font_url', 'ملف الخط (اختياري — woff2)', 'font'],
    ]],
  ];
  function renderSettings() {
    const s = state.settings;
    $('#settings-form').innerHTML = SETTINGS.map(([title, fields]) => `<fieldset><legend>${title}</legend>${fields.map(([k, label, type]) => {
      const v = esc(s[k] ?? '');
      if (type === 'textarea') return `<label class="wide">${label}<textarea name="${k}">${v}</textarea></label>`;
      if (type === 'color') return `<label>${label}<input type="color" name="${k}" value="${v || '#000000'}"></label>`;
      if (type === 'toggle') return `<label class="inline"><input type="checkbox" name="${k}" ${s[k] !== '0' ? 'checked' : ''}> ${label}</label>`;
      if (type === 'image' || type === 'font') return `<div class="image-field${type === 'font' ? ' wide' : ''}"><span class="label">${label}</span><div class="image-row">${type === 'image' ? `<img alt="" class="thumb" data-preview="${k}" src="${v}">` : ''}<div class="image-actions"><input type="${type === 'font' ? 'text' : 'hidden'}" name="${k}" value="${v}" ${type === 'font' ? 'dir="ltr" placeholder="/media/… أو رابط"' : ''}><label class="btn sm">رفع<input type="file" accept="${type === 'font' ? '.woff2,.woff,.ttf,.otf' : 'image/*'}" data-upload="${k}" hidden></label>${type === 'image' ? '<button type="button" class="btn sm ghost" data-gallery>صورة جاهزة</button>' : ''}</div></div>${type === 'image' ? '<div class="gallery" hidden></div>' : '<p class="muted small">الخط الافتراضي «تجوّل». لو عندك ترخيص لخط تاني ارفعه هنا.</p>'}</div>`;
      return `<label class="${type === 'wide' ? 'wide' : ''}">${label}<input name="${k}" value="${v}"></label>`;
    }).join('')}</fieldset>`).join('');
  }
  $('#settings-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = formData(e.target);
    body.sticker_on = body.sticker_on ? '1' : '0';
    try {
      state.settings = await api('/api/settings', { method: 'PUT', body });
      $('#font-face').textContent = R.fontCss(state.settings);
      renderAll();
      toast('تم حفظ الإعدادات — المجلة اتحدثت');
    } catch (err) { toast(err.message, true); }
  });

  // ------------------------------------------------------------ preview
  function renderPreview() {
    const pages = R.buildPages(state, { url: location.origin });
    $('#thumbs').replaceChildren(...pages.map((p) => {
      const wrap = document.createElement('a');
      wrap.className = 'thumb-page';
      wrap.href = `/?preview#${p.number}`;
      wrap.target = '_blank';
      wrap.rel = 'noopener';
      const frame = document.createElement('div');
      frame.className = 'thumb-frame';
      frame.appendChild(R.pageElement(p));
      const cap = document.createElement('span');
      cap.textContent = `${p.number} · ${p.title}`;
      wrap.append(frame, cap);
      return wrap;
    }));
  }

  boot().then(() => { const t = location.hash.slice(1); if (t && $(`[data-tab="${t}"]`)) openTab(t); });
})();
