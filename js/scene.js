/* Deshi Drop — cinematic category scene. When a customer picks a category from the ☰ menu, a short full-screen "hero scene" plays
   (themed backdrop, floating product on a glowing pedestal, drifting ingredients, splash burst, gold ribbon, title reveal),
   and while it covers the page the shop filters + scrolls to the products underneath. Tap anywhere to skip. */
(function () {
  'use strict';
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const THEMES = {
    beef:    { c1: '#3d0a10', c2: '#b3202f', c3: '#f2a65a', bits: ['🌶️', '🧄', '🌿', '🧅', '🧂', '🍅'], steam: true, tag: { en: 'Fresh zabiha halal beef', bn: 'তাজা জবেহ করা হালাল গরু', ar: 'لحم بقري طازج ذبح حلال' } },
    lamb:    { c1: '#2c2410', c2: '#8a6a1f', c3: '#f1d98a', bits: ['🌿', '🧄', '🧅', '🍅', '🌶️', '🍋'], steam: true, tag: { en: 'Tender lamb & goat, cut your way', bn: 'নরম ভেড়া ও খাসি, আপনার পছন্দমতো কাট', ar: 'ضأن وماعز طري بالتقطيع الذي تريد' } },
    chicken: { c1: '#3a2a07', c2: '#d69a1c', c3: '#fff0b8', bits: ['🍋', '🌿', '🧄', '🌶️', '🧅', '🌽'], steam: true, tag: { en: 'Farm-fresh chicken, ready to cook', bn: 'ফার্ম-ফ্রেশ মুরগি, রান্নার জন্য প্রস্তুত', ar: 'دجاج طازج جاهز للطبخ' } },
    meat:    { c1: '#35090f', c2: '#a81e2b', c3: '#f6c27a', bits: ['🌶️', '🧄', '🌿', '🧅', '🧂', '🍋'], steam: true, tag: { en: 'Zabiha halal meat & poultry', bn: 'জবেহ করা হালাল মাংস ও পোলট্রি', ar: 'لحوم ودواجن ذبح حلال' } },
    fish:    { c1: '#06283a', c2: '#0e7490', c3: '#9be7f5', bits: ['🍋', '🌿', '🫧', '💧', '🧂', '🍤'], steam: false, tag: { en: 'Fresh fish & shrimp, cleaned for you', bn: 'তাজা মাছ ও চিংড়ি, পরিষ্কার করা', ar: 'سمك وروبيان طازج ومنظف' } },
    all:     { c1: '#0b3d22', c2: '#1c6b3c', c3: '#f6d36a', bits: ['🥩', '🐟', '🍋', '🌿', '🌶️', '🧄'], steam: false, tag: { en: 'Everything fresh, from store to door', bn: 'সবকিছু তাজা, স্টোর থেকে দরজায়', ar: 'كل شيء طازج من المتجر إلى الباب' } }
  };
  const ITEMS = { en: 'items', bn: 'টি পণ্য', ar: 'منتج' };
  const lang = () => window.__currentProductLang || document.documentElement.lang || 'en';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let live = null;

  function themeKey(cat, sub) {
    const s = String(sub || '').toLowerCase();
    if (cat === 'fish') return 'fish';
    if (cat === 'meat') { if (/beef/.test(s)) return 'beef'; if (/lamb|goat/.test(s)) return 'lamb'; if (/chicken|poultry|pigeon/.test(s)) return 'chicken'; return 'meat'; }
    return THEMES[cat] ? cat : 'all';
  }
  function pool(cat, sub) {
    const D = window.__DD; if (!D) return [];
    return D.products.filter((p) => (cat === 'all' || (cat === 'meat' && p.cat === 'Meat') || (cat === 'fish' && p.cat === 'Fish')) && (!sub || sub === 'all' || String(p.sub || '').toLowerCase() === String(sub).toLowerCase() || (sub === 'Beef' && /beef/i.test(p.sub || ''))));
  }
  function photoOf(p) {
    const ph = window.__PRODUCT_PHOTOS__ || {};
    if (p.image_url && window.__ddSafeImg && window.__ddSafeImg(p.image_url)) return window.__ddSafeImg(p.image_url);
    return p.photo && ph[p.photo] ? ph[p.photo] : '';
  }
  const rnd = (a, b) => a + Math.random() * (b - a);

  function play(o, run) {
    if (live) { live.skip(); }
    if (reduce || !document.body) { run && run(); return; }
    const key = themeKey(o.cat, o.sub), T = THEMES[key], L = lang();
    const list = pool(o.cat, o.sub), photos = list.map(photoOf).filter(Boolean);
    const uniq = photos.filter((u, i) => photos.indexOf(u) === i);
    const hero = uniq.slice(0, 3);
    const n = list.length;
    const el = document.createElement('div'); el.className = 'sc sc-' + key; el.setAttribute('role', 'presentation');
    el.style.setProperty('--c1', T.c1); el.style.setProperty('--c2', T.c2); el.style.setProperty('--c3', T.c3);
    // floating ingredients (two depth layers: sharp front, blurred back)
    let bits = ''; for (let i = 0; i < 14; i++) {
      const g = T.bits[i % T.bits.length], back = i % 3 === 0, x = rnd(4, 92), y = rnd(8, 84), s = back ? rnd(34, 54) : rnd(22, 38), d = rnd(0, 1.2), t = rnd(3.5, 6.5);
      bits += '<i class="sc-bit' + (back ? ' back' : '') + '" style="left:' + x.toFixed(1) + '%;top:' + y.toFixed(1) + '%;font-size:' + s.toFixed(0) + 'px;--d:' + d.toFixed(2) + 's;--t:' + t.toFixed(2) + 's;--r:' + rnd(-40, 40).toFixed(0) + 'deg">' + g + '</i>';
    }
    // splash drops
    let drops = ''; for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2 + rnd(-.15, .15), r = rnd(110, 210), s = rnd(5, 13); drops += '<b class="sc-drop" style="--dx:' + (Math.cos(a) * r).toFixed(0) + 'px;--dy:' + (Math.sin(a) * r).toFixed(0) + 'px;--s:' + s.toFixed(0) + 'px;--d:' + rnd(0, .18).toFixed(2) + 's"></b>'; }
    // steam wisps / bubbles
    let air = ''; if (T.steam) for (let i = 0; i < 4; i++) air += '<u class="sc-steam" style="left:' + (36 + i * 8) + '%;--d:' + (i * .5).toFixed(1) + 's"></u>'; else for (let i = 0; i < 16; i++) air += '<u class="sc-bub" style="left:' + rnd(6, 94).toFixed(0) + '%;--s:' + rnd(8, 26).toFixed(0) + 'px;--d:' + rnd(0, 2).toFixed(2) + 's;--t:' + rnd(2.5, 4.5).toFixed(1) + 's"></u>';
    const heroHTML = hero.length ? hero.map((u, i) => '<img class="sc-hero h' + i + '" alt="" src="' + esc(u) + '">').join('') : '<span class="sc-hero h0 emoji">' + (key === 'fish' ? '🐟' : key === 'all' ? '🛒' : '🥩') + '</span>';
    const label = String(o.label || '').trim(), letters = /[^\u0000-\u024F\s]/.test(label)
      ? label.split(/\s+/).map((w, i) => '<span class="w" style="--i:' + (i * 2) + '">' + esc(w) + '</span>').join(' ')   /* Bangla / Arabic: animate whole words — never split letters, or the joined letters break apart */
      : Array.from(label).map((ch, i) => '<span style="--i:' + i + '">' + (ch === ' ' ? '&nbsp;' : esc(ch)) + '</span>').join('');
    el.innerHTML = '<div class="sc-bg"></div><div class="sc-light l1"></div><div class="sc-light l2"></div>' +
      '<svg class="sc-ribbon" viewBox="0 0 400 800" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="scg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6d36a"/><stop offset=".5" stop-color="#fff3bf"/><stop offset="1" stop-color="#c9902a"/></linearGradient></defs>' +
      '<path class="r1" d="M-20 500 C 120 380, 220 640, 420 250" fill="none" stroke="url(#scg)" stroke-width="16" stroke-linecap="round"/><path class="r2" d="M-20 560 C 160 470, 250 700, 420 330" fill="none" stroke="url(#scg)" stroke-width="7" stroke-linecap="round" opacity=".7"/></svg>' +
      '<div class="sc-air">' + air + '</div><div class="sc-bits">' + bits + '</div>' +
      '<div class="sc-stage"><div class="sc-glow"></div><div class="sc-ring"></div><div class="sc-ring r2"></div><div class="sc-ped"></div><div class="sc-heroes">' + heroHTML + '</div><div class="sc-drops">' + drops + '</div></div>' +
      '<div class="sc-txt"><div class="sc-k">Deshi Drop</div><h2 class="sc-t"' + (/[^\u0000-\u024F\s]/.test(label) ? '' : ' dir="ltr"') + ' aria-label="' + esc(label) + '">' + letters + '</h2><p class="sc-s">' + esc(T.tag[L] || T.tag.en) + '</p>' + (n ? '<span class="sc-n">' + n + ' ' + esc(ITEMS[L] || ITEMS.en) + '</span>' : '') + '</div>';
    document.body.appendChild(el);
    document.body.classList.add('sc-on');
    let done = false, t1, t2;
    const finish = () => { if (done) return; done = true; clearTimeout(t1); clearTimeout(t2); el.classList.add('out'); setTimeout(() => { el.remove(); document.body.classList.remove('sc-on'); live = null; }, 520); };
    let ran = false; const go = () => { if (ran) return; ran = true; try { run && run(); } catch (e) { /* keep the scene going */ } };
    t1 = setTimeout(go, 1500); t2 = setTimeout(finish, 2700);
    el.addEventListener('click', () => { go(); finish(); });
    live = { skip: () => { go(); finish(); } };
    requestAnimationFrame(() => el.classList.add('in'));
  }
  window.__ddScene = { play };
})();
