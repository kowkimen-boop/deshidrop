/* Deshi Drop — category menu: filters the product grid smoothly; sections not stocked yet show a "Coming soon" panel. */
(function () {
  'use strict';
  const menu = document.getElementById('cat-menu'), grid = document.getElementById('product-grid'), panel = document.getElementById('soon-panel');
  if (!menu || !grid || !panel) return;
  let busy = 0;
  const pills = Array.from(menu.querySelectorAll('.cat-pill'));
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tools = document.getElementById('meat-tools'), chips = Array.from(document.querySelectorAll('#sub-menu .sub-chip'));
  let sub = 'all', fsub = 'all';

  /* ---- fish sub-menu: All fish / Rohu / Mrigal / Showl / Karfu / Shrimp (built from the products) ---- */
  const FT = { en: { all: 'All fish', Rohu: 'Rohu', Mrigal: 'Mrigal', Showl: 'Showl', Karfu: 'Karfu', Shrimp: 'Shrimp' }, bn: { all: 'সব মাছ', Rohu: 'রুই', Mrigal: 'মৃগেল', Showl: 'শোল', Karfu: 'কার্ফু', Shrimp: 'চিংড়ি' }, ar: { all: 'كل الأسماك', Rohu: 'روهو', Mrigal: 'مريغال', Showl: 'شول', Karfu: 'كارفو', Shrimp: 'روبيان' } };
  const FI = { all: '🐟', Rohu: '🐟', Mrigal: '🐠', Showl: '🐡', Karfu: '🎣', Shrimp: '🦐' };
  window.__ddFish = { label: (k, l) => ((FT[l] || FT.en)[k] || k), icon: (k) => FI[k] || '🐟' };
  const ftools = document.createElement('div'); ftools.id = 'fish-tools'; ftools.className = 'meat-tools'; ftools.hidden = true;
  ftools.innerHTML = '<div class="sub-menu" id="fish-menu" role="group" aria-label="Fish type"></div>';
  (tools || grid).parentNode.insertBefore(ftools, grid);
  const fishKeys = () => { const D = window.__DD, m = []; ((D && D.products) || []).forEach((p) => { if (p.cat === 'Fish' && p.sub && m.indexOf(p.sub) < 0) m.push(p.sub); }); return m; };
  const flang = () => { const l = String(window.__currentProductLang || document.documentElement.lang || 'en').slice(0, 2); return FT[l] ? l : 'en'; };
  function paintFish() {
    const L = FT[flang()], keys = ['all'].concat(fishKeys()), box = document.getElementById('fish-menu');
    box.style.setProperty('--fn', keys.length);
    box.innerHTML = keys.map((k) => '<button class="sub-chip' + (k === fsub ? ' active' : '') + '" type="button" data-fsub="' + k.replace(/"/g, '') + '" aria-pressed="' + (k === fsub) + '"><i class="sc-i" aria-hidden="true">' + (FI[k] || '🐟') + '</i><span>' + (L[k] || k) + '</span></button>').join('');
  }
  function setFish(k, instant) {
    fsub = k || 'all'; paintFish(); clearTimeout(busy);
    const run = () => { window.__catFilter = FILTERS.fish; if (window.__resetProdPage) window.__resetProdPage(); window.__renderProductsForLang(window.__currentProductLang || 'en'); requestAnimationFrame(() => grid.classList.remove('swapping')); };
    if (reduce || instant) return run();
    grid.classList.add('swapping'); busy = setTimeout(run, 200);
  }
  ftools.addEventListener('click', (e) => { const c = e.target.closest('.sub-chip'); if (c && !c.classList.contains('active')) setFish(c.dataset.fsub); });
  window.__setFishSub = (k) => { if (ftools.hidden) { ftools.hidden = false; } setFish(k, true); };
  document.addEventListener('ddlang', () => { if (!ftools.hidden) paintFish(); });

  const FILTERS = { all: null, fish: (p) => p.cat === 'Fish' && (fsub === 'all' || p.sub === fsub), meat: (p) => p.cat === 'Meat' && (sub === 'all' || p.sub === sub) };
  function apply(key, pill) {
    const soon = pill.classList.contains('soon');
    if (key !== 'fish') fsub = 'all';
    if (key !== 'meat') { sub = 'all'; chips.forEach((x) => { const on = x.dataset.sub === 'all'; x.classList.toggle('active', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
    pills.forEach((b) => { const on = b === pill; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    clearTimeout(busy);
    const run = () => {
      if (soon) {
        panel.querySelector('.soon-cat').textContent = pill.querySelector('.cp-t').textContent;
        panel.hidden = false; grid.hidden = true; if (tools) tools.hidden = true; ftools.hidden = true;
      } else {
        panel.hidden = true; grid.hidden = false;
        window.__catFilter = FILTERS[key] || null; if (window.__resetProdPage) window.__resetProdPage();
        if (tools) tools.hidden = key !== 'meat';
        ftools.hidden = key !== 'fish'; if (key === 'fish') paintFish();
        if (window.__renderProductsForLang) window.__renderProductsForLang(window.__currentProductLang || 'en');
      }
      requestAnimationFrame(() => grid.classList.remove('swapping'));
    };
    if (reduce) return run();
    grid.classList.add('swapping');
    busy = setTimeout(run, 200);
  }
  chips.forEach((c) => c.addEventListener('click', () => {
    if (c.classList.contains('active')) return;
    sub = c.dataset.sub;
    chips.forEach((x) => { const on = x === c; x.classList.toggle('active', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    clearTimeout(busy);
    const run = () => { panel.hidden = true; grid.hidden = false; if (tools) tools.hidden = false; ftools.hidden = true; pills.forEach((b) => { const on = b.dataset.cat === 'meat'; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); window.__catFilter = FILTERS.meat; if (window.__resetProdPage) window.__resetProdPage(); window.__renderProductsForLang(window.__currentProductLang || 'en'); requestAnimationFrame(() => grid.classList.remove('swapping')); };
    if (reduce) return run();
    grid.classList.add('swapping'); busy = setTimeout(run, 200);
  }));
  pills.forEach((b) => b.addEventListener('click', () => { if (!b.classList.contains('active')) apply(b.dataset.cat, b); if (window.__scrollToMenu) window.__scrollToMenu(); }));

  /* Smooth scroll up to the category menu (All · Meat & Poultry · Fish · Grocery · Bakery · Beverage).
     #categories is position:sticky, so scrollIntoView does nothing once it is stuck at the top; we scroll to a non-sticky anchor placed just before it. */
  (function () {
    const sec = document.getElementById('categories'); if (!sec || document.getElementById('categories-anchor')) return;
    const anchor = document.createElement('span'); anchor.id = 'categories-anchor'; anchor.setAttribute('aria-hidden', 'true'); anchor.style.cssText = 'display:block;height:0;width:0;pointer-events:none'; sec.parentNode.insertBefore(anchor, sec);
    let raf = 0;
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    ['wheel', 'touchstart', 'keydown'].forEach((ev) => window.addEventListener(ev, stop, { passive: true }));
    window.__scrollToMenu = function (extra) {
      const hdr = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr-h')) || 0;
      const target = Math.max(0, Math.round(anchor.getBoundingClientRect().top + window.scrollY - hdr - (extra || 0))), from = window.scrollY, dist = target - from;
      stop(); if (Math.abs(dist) < 4) return;
      if (reduce) { window.scrollTo({ top: target, behavior: 'instant' }); return; }
      const dur = Math.min(900, Math.max(450, Math.abs(dist) * 0.35)), t0 = performance.now(), ease = (p) => (p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
      const step = (now) => { const p = Math.min(1, (now - t0) / dur); window.scrollTo({ top: from + dist * ease(p), behavior: 'instant' }); if (p < 1) raf = requestAnimationFrame(step); else raf = 0; };
      raf = requestAnimationFrame(step);
    };
  })();
  // carousel buttons: jump to a category (meat shows the meat section only), then scroll to the menu
  window.__goCat = function (key, label) {
    const pill = pills.find((b) => b.dataset.cat === key) || pills[0];
    if (pill.dataset.cat === 'meat' && sub !== 'all') { sub = 'all'; chips.forEach((x) => { const on = x.dataset.sub === 'all'; x.classList.toggle('active', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); }); if (pill.classList.contains('active')) { window.__catFilter = FILTERS.meat; window.__renderProductsForLang(window.__currentProductLang || 'en'); } }
    if (!pill.classList.contains('active')) apply(pill.dataset.cat, pill);
    if (window.__scrollToMenu) window.__scrollToMenu();
    if (pill.classList.contains('soon')) setTimeout(() => { panel.querySelector('.soon-cat').textContent = label || pill.querySelector('.cp-t').textContent; }, reduce ? 0 : 260);
  };
  // keep the panel's category name in step when the language changes
  const origLang = window.__onLangChange;
  document.querySelectorAll('[data-lang]').forEach((el) => el.addEventListener('click', () => setTimeout(() => {
    const a = menu.querySelector('.cat-pill.active.soon'); if (a) panel.querySelector('.soon-cat').textContent = a.querySelector('.cp-t').textContent;
  }, 50)));

  /* pin the menu only while the customer is inside the product area */
  (function sticky() {
    const bar = document.getElementById('categories'), sent = document.getElementById('cat-sentinel'), zone = document.getElementById('shop-zone');
    if (!bar || !sent || !zone || !('IntersectionObserver' in window)) return;
    let full = 0, compact = 0, stuck = false, raf = 0;
    const measure = () => {   // keep the page from jumping when the menu shrinks: the gap below it stays the same size
      if (stuck) return; full = bar.offsetHeight;
      bar.classList.add('is-stuck'); compact = bar.offsetHeight; bar.classList.remove('is-stuck');
      bar.style.setProperty('--cat-gap', Math.max(0, full - compact) + 'px');
    };
    const set = (on) => { if (on === stuck) return; if (on) measure(); stuck = on; bar.classList.toggle('is-stuck', on); };
    const hdrH = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--hdr-h')) || 0;
    const check = () => { raf = 0;
      if (document.body.classList.contains('no-sticky')) return set(false);
      const s = sent.getBoundingClientRect().top, z = zone.getBoundingClientRect().bottom;
      set(s < hdrH() - 1 && z > hdrH() + (compact || 60) + 20); };
    const tick = () => { if (!raf) raf = requestAnimationFrame(check); };
    window.addEventListener('scroll', tick, { passive: true }); window.addEventListener('resize', () => { if (!stuck) measure(); tick(); });
    document.addEventListener('click', () => setTimeout(() => { if (!stuck) measure(); }, 400));
    setTimeout(() => { measure(); tick(); }, 600); tick();
  })();
})();
