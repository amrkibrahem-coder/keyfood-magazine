(function () {
  'use strict';
  const R = window.MagazineRenderer;
  const stage = document.getElementById('stage');
  const counter = document.getElementById('counter');
  const prevBtn = document.getElementById('prev');
  const nextBtn = document.getElementById('next');
  let pages = [];
  let index = 0; // first page shown
  const preview = new URLSearchParams(location.search).has('preview');

  const spread = () => window.innerWidth >= 1100 && window.innerWidth / (window.innerHeight - 64) > 1.2;

  function fit() {
    const two = stage.children.length === 2;
    const w = two ? 1200 : 600;
    const availW = window.innerWidth - 24, availH = window.innerHeight - 64 - 24;
    const scale = Math.min(availW / w, availH / 848);
    stage.style.transform = `scale(${scale})`;
  }

  // RTL magazine: cover alone, then pairs (2,3) (4,5)… with the even page on the right
  function groupStart(i) {
    if (!spread() || i === 0) return i;
    if (i === pages.length - 1 && pages.length % 2 === 0) return i;
    return i % 2 === 0 ? i - 1 : i;
  }
  function visible(i) {
    if (!spread() || i === 0 || i === pages.length - 1) return [i];
    const b = i + 1 < pages.length - 1 ? [i, i + 1] : [i];
    return b;
  }

  function show(i) {
    index = Math.max(0, Math.min(pages.length - 1, groupStart(i)));
    const vis = visible(index);
    stage.replaceChildren(...vis.map((k) => R.pageElement(pages[k])));
    stage.className = `stage ${vis.length === 2 ? 'spread' : 'single'}`;
    counter.textContent = vis.length === 2 ? `${pages[vis[0]].number}–${pages[vis[1]].number} / ${pages.length}` : `${pages[index].number} / ${pages.length}`;
    prevBtn.disabled = index === 0;
    nextBtn.disabled = vis[vis.length - 1] >= pages.length - 1;
    history.replaceState(null, '', `#${pages[index].number}`);
    fit();
  }
  const step = (d) => {
    const vis = visible(index);
    show(d > 0 ? vis[vis.length - 1] + 1 : groupStart(index - 1));
  };

  prevBtn.addEventListener('click', () => step(-1));
  nextBtn.addEventListener('click', () => step(1));
  // in RTL the next page is on the left
  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); step(1); }
    if (e.key === 'ArrowRight' || e.key === 'PageUp') { e.preventDefault(); step(-1); }
  });
  let touchX = null;
  window.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  window.addEventListener('touchend', (e) => {
    if (touchX == null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) step(dx > 0 ? 1 : -1);
    touchX = null;
  });
  window.addEventListener('resize', () => show(index));

  document.getElementById('share').addEventListener('click', async () => {
    const data = { title: document.title, url: location.href.split('#')[0] };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(data.url); alertShort('تم نسخ رابط المجلة'); }
    } catch (e) { /* cancelled */ }
  });
  document.getElementById('print').addEventListener('click', () => {
    const area = document.getElementById('print-area');
    area.replaceChildren(...pages.map((p) => R.pageElement(p)));
    setTimeout(() => window.print(), 300);
  });
  function alertShort(msg) {
    counter.textContent = msg;
    setTimeout(() => show(index), 1600);
  }

  async function load() {
    try {
      const res = await fetch(preview ? '/api/admin/data' : '/api/magazine', { credentials: 'same-origin', cache: 'no-store' });
      if (!res.ok) throw new Error(res.status);
      const data = await res.json();
      document.getElementById('font-face').textContent = R.fontCss(data.settings);
      document.title = `مجلة عروض ${data.settings.store_name || ''}`.trim();
      pages = R.buildPages(data, { url: location.origin });
      const start = Math.max(0, (parseInt(location.hash.slice(1), 10) || 1) - 1);
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      show(Math.min(start, pages.length - 1));
    } catch (e) {
      stage.innerHTML = '<p class="loading">تعذّر تحميل المجلة. حاول مرة أخرى بعد قليل.</p>';
    }
  }
  load();
})();
