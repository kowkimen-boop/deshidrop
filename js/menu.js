/* Deshi Drop — the ☰ menu: every category and sub-category in one slide-in panel. */
(function () {
  'use strict';
  const T = {
    en: { slogan: 'From Store to Door', menu: 'Menu', shop: 'Shop by category', all: 'All products', quick: 'Quick links', deals: 'Deals & offers', cust: 'Customize your order', acct: 'My account & orders', quran: 'Quran', gal: 'Gallery', lang: 'Language', close: 'Close menu', show: 'Showing', clear: 'Show all', soon: 'Coming soon', items: 'items', allin: 'All {c}' },
    bn: { slogan: 'স্টোর থেকে দরজায়', menu: 'মেনু', shop: 'ক্যাটাগরি অনুযায়ী কিনুন', all: 'সব পণ্য', quick: 'দ্রুত লিংক', deals: 'অফার ও ডিল', cust: 'অর্ডার কাস্টমাইজ করুন', acct: 'আমার অ্যাকাউন্ট ও অর্ডার', quran: 'কুরআন', gal: 'গ্যালারি', lang: 'ভাষা', close: 'মেনু বন্ধ', show: 'দেখাচ্ছে', clear: 'সব দেখুন', soon: 'শীঘ্রই আসছে', items: 'টি পণ্য', allin: 'সব {c}' },
    ar: { slogan: 'من المتجر إلى الباب', menu: 'القائمة', shop: 'تسوّق حسب الفئة', all: 'كل المنتجات', quick: 'روابط سريعة', deals: 'العروض', cust: 'خصّص طلبك', acct: 'حسابي وطلباتي', quran: 'القرآن', gal: 'المعرض', lang: 'اللغة', close: 'إغلاق القائمة', show: 'عرض', clear: 'عرض الكل', soon: 'قريبًا', items: 'منتج', allin: 'كل {c}' }
  };
  const L = () => { const l = (window.__currentProductLang || document.documentElement.lang || 'en').slice(0, 2); return T[l] ? l : 'en'; };
  const logoSrc = () => { const i = document.querySelector('img.deshi-logo-img'); return window.__DD_LOGO || (i && i.getAttribute('src')) || ''; };
  const t = (k, v) => { let s = (T[L()] || T.en)[k] || T.en[k]; if (v) Object.keys(v).forEach((x) => { s = s.split('{' + x + '}').join(v[x]); }); return s; };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ICON = { all: '🛒', meat: '🥩', fish: '🐟', grocery: '🧺', bakery: '🥖', beverage: '🥤' };
  let panel, scrim, btn, openSub = null;

  function pills() { return Array.from(document.querySelectorAll('#cat-menu .cat-pill')); }
  function chips() { return Array.from(document.querySelectorAll('#meat-tools .sub-chip')); }
  function fishSubs() {
    const D = window.__DD; if (!D) return [];
    const m = {}; D.products.forEach((p) => { if (p.cat === 'Fish' && p.sub) m[p.sub] = (m[p.sub] || 0) + 1; });
    return Object.keys(m).map((k) => ({ key: k, label: k, n: m[k] }));
  }
  function subsOf(cat) {
    if (cat === 'meat') return chips().filter((c) => c.dataset.sub && c.dataset.sub !== 'all').map((c) => ({ key: c.dataset.sub, label: (c.textContent || '').trim(), n: 0 }));
    if (cat === 'fish') return fishSubs();
    return [];
  }
  function countOf(cat, sub) {
    const D = window.__DD; if (!D) return 0; const C = { meat: 'Meat', fish: 'Fish' }[cat];
    return D.products.filter((p) => p.cat === C && (!sub || p.sub === sub)).length;
  }
  function html() {
    const rows = pills().map((b) => {
      const c = b.dataset.cat, label = (b.querySelector('.cp-t') || b).textContent.trim(), soon = b.classList.contains('soon'), subs = subsOf(c), open = openSub === c;
      const n = c === 'all' ? (window.__DD ? window.__DD.products.length : 0) : countOf(c);
      return '<div class="mn-cat' + (open ? ' open' : '') + '"><div class="mn-row"><button type="button" class="mn-go" data-cat="' + c + '"><span class="mn-ic" aria-hidden="true">' + (ICON[c] || '•') + '</span><span class="mn-lb">' + esc(label) + '</span>' +
        (soon ? '<em class="mn-soon">' + esc(t('soon')) + '</em>' : (n ? '<em class="mn-n">' + n + '</em>' : '')) + '</button>' +
        (subs.length ? '<button type="button" class="mn-tg" data-tg="' + c + '" aria-expanded="' + open + '" aria-label="' + esc(label) + ' ▾"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></button>' : '') + '</div>' +
        (subs.length ? '<div class="mn-subs"><div class="mn-subs-in"><button type="button" class="mn-sub" data-cat="' + c + '" data-sub="all"><i class="mn-si" aria-hidden="true">' + (c === 'fish' ? '🐟' : '🥩') + '</i>' + esc(t('allin', { c: label })) + '</button>' + subs.map((s) => '<button type="button" class="mn-sub" data-cat="' + c + '" data-sub="' + esc(s.key) + '">' + '<i class="mn-si" aria-hidden="true">' + (c === 'fish' ? (window.__ddFish ? window.__ddFish.icon(s.key) : '🐟') : ({ Beef: '🐄', Chicken: '🐔', 'Lamb & Goat': '🐑' }[s.key] || '🥩')) + '</i>' + esc(c === 'fish' && window.__ddFish ? window.__ddFish.label(s.key, L()) : s.label) + (c === 'fish' || countOf(c, s.key) ? '<em>' + (c === 'fish' ? s.n : countOf(c, s.key)) + '</em>' : '') + '</button>').join('') + '</div></div>' : '') + '</div>';
    }).join('');
    const langs = Array.from(document.querySelectorAll('.lang-opt')).filter((b, i, a) => a.findIndex((x) => x.dataset.lang === b.dataset.lang) === i).map((b) => '<button type="button" class="mn-lang' + (b.classList.contains('active') ? ' on' : '') + '" data-lang="' + b.dataset.lang + '">' + esc(b.textContent) + '</button>').join('');
    return '<div class="mn-head"><i class="mn-orb o1"></i><i class="mn-orb o2"></i><i class="mn-orb o3"></i><b class="mn-sp s1">✦</b><b class="mn-sp s2">✦</b><b class="mn-sp s3">✦</b><div class="mn-brand"><img class="mn-logo" src="' + esc(logoSrc()) + '" alt=""><span class="mn-bt"><span class="mn-bn"><span style="color:var(--fm-accent)">Deshi</span> <span style="color:var(--fm-red)">Drop</span></span><span class="mn-sl">' + esc(t('slogan')) + '</span></span></div><button type="button" class="mn-x" data-x aria-label="' + esc(t('close')) + '">×</button></div>' +
      '<div class="mn-body"><h3 class="mn-h">' + esc(t('shop')) + '</h3>' + rows +
      '<h3 class="mn-h">' + esc(t('quick')) + '</h3><div class="mn-links">' +
      '<button type="button" data-link="deals"><span>🔥</span>' + esc(t('deals')) + '</button><button type="button" data-link="cust"><span>✂</span>' + esc(t('cust')) + '</button>' +
      '<a href="#/account" data-x><span>👤</span>' + esc(t('acct')) + '</a><a href="#/gallery" data-x><span>🖼</span>' + esc(t('gal')) + '</a><a href="#/quran" data-x><span>📖</span>' + esc(t('quran')) + '</a></div>' +
      '<h3 class="mn-h">' + esc(t('lang')) + '</h3><div class="mn-langs">' + langs + '</div></div>';
  }
  function paint() { panel.innerHTML = html(); }
  function open() { if (!panel) return; paint(); panel.classList.remove('fresh'); void panel.offsetWidth; panel.classList.add('fresh'); clearTimeout(open._t); open._t = setTimeout(() => panel.classList.remove('fresh'), 1300); document.body.classList.add('mn-open'); panel.classList.add('show'); scrim.classList.add('show'); panel.setAttribute('aria-hidden', 'false'); btn.setAttribute('aria-expanded', 'true'); setTimeout(() => { const f = panel.querySelector('.mn-go'); if (f) f.focus(); }, 60); }
  function close() { if (!panel) return; document.body.classList.remove('mn-open'); panel.classList.remove('show'); scrim.classList.remove('show'); panel.setAttribute('aria-hidden', 'true'); btn.setAttribute('aria-expanded', 'false'); }
  function bar(cat, sub) {
    let b = document.getElementById('mn-filterbar'); if (b) b.remove(); if (!sub) return;
    const grid = document.getElementById('product-grid'); if (!grid) return;
    b = document.createElement('div'); b.id = 'mn-filterbar'; b.className = 'mn-filterbar';
    b.innerHTML = esc(t('show')) + ': <b>' + esc(cat) + ' › ' + esc(sub) + '</b> <button type="button">' + esc(t('clear')) + ' ✕</button>';
    grid.parentNode.insertBefore(b, grid); b.querySelector('button').onclick = () => { b.remove(); if (window.__goCat) window.__goCat('fish'); const p = pills().find((x) => x.dataset.cat === 'fish'); if (p && p.classList.contains('active')) { window.__catFilter = (x) => x.cat === 'Fish'; if (window.__resetProdPage) window.__resetProdPage(); window.__renderProductsForLang(window.__currentProductLang || 'en'); } };
  }
  function pick(cat, sub) {
    close(); const key = String(cat);
    const lbl = () => { const b = pills().find((x) => x.dataset.cat === key), c = (b && (b.querySelector('.cp-t') || b).textContent.trim()) || key; if (sub && sub !== 'all') { if (key === 'fish' && window.__ddFish) return window.__ddFish.label(sub, L()); if (key === 'meat') { const ch = chips().find((x) => x.dataset.sub === sub), sp = ch && ch.querySelector('span'); if (sp) return sp.textContent.trim(); } return sub; } return c; };
    const apply = () => {
      if (window.__goCat) window.__goCat(key);
      if (key === 'fish' && window.__setFishSub) { setTimeout(() => { window.__setFishSub(sub || 'all'); const g = document.getElementById('categories'); if (g) g.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 260); return; }
      if (!sub || sub === 'all') { bar(); return; }
      setTimeout(() => {
        if (cat === 'meat') { const c = chips().find((x) => x.dataset.sub === sub); if (c) c.click(); }
        else if (cat === 'fish') { window.__catFilter = (p) => p.cat === 'Fish' && p.sub === sub; if (window.__resetProdPage) window.__resetProdPage(); window.__renderProductsForLang(window.__currentProductLang || 'en'); bar('Fish', sub); }
        const g = document.getElementById('categories'); if (g) g.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    };
    if (window.__ddScene && key !== 'grocery' && key !== 'bakery' && key !== 'beverage') setTimeout(() => window.__ddScene.play({ cat: key, sub: sub, label: lbl() }, apply), 220); else setTimeout(apply, 320);
  }
  function onClick(e) {
    const x = e.target.closest('[data-x]'); if (x) { close(); return; }
    const tg = e.target.closest('[data-tg]'); if (tg) { openSub = openSub === tg.dataset.tg ? null : tg.dataset.tg; paint(); return; }
    const sb = e.target.closest('.mn-sub'); if (sb) return pick(sb.dataset.cat, sb.dataset.sub);
    const go = e.target.closest('.mn-go'); if (go) { const c = go.dataset.cat; if (subsOf(c).length && openSub !== c) { openSub = c; paint(); } return pick(c); }
    const ln = e.target.closest('[data-link]'); if (ln) { close(); setTimeout(() => { if (ln.dataset.link === 'deals') { const d = document.getElementById('deal-list') || document.getElementById('deals'); if (d) d.scrollIntoView({ behavior: 'smooth', block: 'start' }); } else if (window.__ddOpenCustom) window.__ddOpenCustom(); }, 260); return; }
    const lg = e.target.closest('.mn-lang'); if (lg) { const real = document.querySelector('.lang-opt[data-lang="' + lg.dataset.lang + '"]'); if (real) real.click(); setTimeout(paint, 120); }
  }
  function init() {
    btn = document.getElementById('hdr-menu'); if (!btn) return;
    scrim = document.createElement('div'); scrim.className = 'mn-scrim'; scrim.addEventListener('click', close);
    panel = document.createElement('aside'); panel.className = 'mn-panel'; panel.id = 'mn-panel'; panel.setAttribute('aria-label', 'Menu'); panel.setAttribute('aria-hidden', 'true');
    document.body.appendChild(scrim); document.body.appendChild(panel);
    panel.addEventListener('click', onClick);
    const track = (e) => { const el = e.target.closest && e.target.closest('.mn-cat, .mn-links > *'); if (!el) return; const r = el.getBoundingClientRect(); el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px'); };
    panel.addEventListener('pointermove', track);
    panel.addEventListener('pointerdown', (e) => { track(e); const el = e.target.closest && e.target.closest('.mn-cat, .mn-links > *'); if (!el) return; const r = el.getBoundingClientRect(), s = document.createElement('i'); s.className = 'mn-rip'; s.style.left = (e.clientX - r.left) + 'px'; s.style.top = (e.clientY - r.top) + 'px'; el.appendChild(s); setTimeout(() => s.remove(), 700); });
    btn.addEventListener('click', () => (panel.classList.contains('show') ? close() : open()));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && panel.classList.contains('show')) { close(); btn.focus(); } });
    document.addEventListener('ddlang', () => { if (panel.classList.contains('show')) paint(); });
    pills().forEach((p) => p.addEventListener('click', () => { const b = document.getElementById('mn-filterbar'); if (b) b.remove(); }));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
