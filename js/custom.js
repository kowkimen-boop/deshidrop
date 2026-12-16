/* Deshi Drop — "Customize your order": pick several beef / lamb / goat cuts, set the pounds, see the final price, add a note for the butcher, add everything to the cart. */
(function () {
  'use strict';
  const T = {
    en: { minleft: 'Add {n} more lb to reach the {min} lb minimum', minok: '✓ Minimum order reached', btn: 'Customize', ban_h: 'Customize your order', ban_p: 'Pick your cuts, choose the pounds and tell our butcher how you like it.', ban_b: 'Start customizing', title: 'Customize your order', sub: 'Tap the cuts you want, set the pounds, add a note for the butcher.', beef: 'Beef', lg: 'Lamb & Goat', lb: 'lb', per: '/ lb', min: 'Min {n} lb', sel: '{n} selected · {lb} lb', none: 'Choose at least one cut', total: 'Final price', add: 'Add to cart', cut_h: 'Cutting style (optional)', cut_none: '— No preference —', cut_other: 'Other (write it below)', cut_req: 'Please tell the butcher the cut you want in the box below.', note_h: 'Note for the butcher (optional)', note_h2: 'Your cutting style (required)', note_ph: 'For example: cut in small pieces, remove extra fat…', ideas: 'Quick ideas', minmsg: '{name}: minimum {n} lb', close: 'Close', more: 'Add', rm: 'Remove', qty: 'Pounds', p1: 'Small pieces', p2: 'Medium pieces', p3: 'Large pieces', p4: 'Boneless', p5: 'With bones', p6: 'Trim the fat', p7: 'Clean well', p8: 'Separate bags' },
    bn: { minleft: 'ন্যূনতম {min} পাউন্ডের জন্য আরও {n} পাউন্ড যোগ করুন', minok: '✓ ন্যূনতম অর্ডার পূর্ণ', btn: 'কাস্টমাইজ', ban_h: 'আপনার অর্ডার কাস্টমাইজ করুন', ban_p: 'পছন্দের কাট বেছে নিন, পাউন্ড ঠিক করুন, আর কসাইকে জানান কেমন চান।', ban_b: 'শুরু করুন', title: 'আপনার অর্ডার কাস্টমাইজ করুন', sub: 'পছন্দের কাটে ট্যাপ করুন, পাউন্ড দিন, কসাইয়ের জন্য নোট লিখুন।', beef: 'গরু', lg: 'ভেড়া ও খাসি', lb: 'পাউন্ড', per: '/ পাউন্ড', min: 'কমপক্ষে {n} পাউন্ড', sel: '{n}টি বাছাই · {lb} পাউন্ড', none: 'অন্তত একটি কাট বাছাই করুন', total: 'মোট দাম', add: 'কার্টে যোগ করুন', cut_h: 'কাটার ধরন (ঐচ্ছিক)', cut_none: '— কোনো পছন্দ নেই —', cut_other: 'অন্যান্য (নিচে লিখুন)', cut_req: 'নিচের বক্সে আপনার পছন্দের কাটের ধরন লিখুন।', note_h: 'কসাইয়ের জন্য নোট (ঐচ্ছিক)', note_h2: 'আপনার কাটের ধরন (আবশ্যক)', note_ph: 'যেমন: ছোট ছোট টুকরা করুন, বাড়তি চর্বি ফেলুন…', ideas: 'দ্রুত পছন্দ', minmsg: '{name}: কমপক্ষে {n} পাউন্ড', close: 'বন্ধ', more: 'যোগ', rm: 'বাদ দিন', qty: 'পাউন্ড', p1: 'ছোট টুকরা', p2: 'মাঝারি টুকরা', p3: 'বড় টুকরা', p4: 'হাড় ছাড়া', p5: 'হাড়সহ', p6: 'চর্বি ছাঁটুন', p7: 'ভালো করে ধুয়ে দিন', p8: 'আলাদা ব্যাগে' },
    ar: { minleft: 'أضف {n} رطل إضافي للوصول إلى الحد الأدنى ({min} رطل)', minok: '✓ تم بلوغ الحد الأدنى', btn: 'تخصيص', ban_h: 'خصّص طلبك', ban_p: 'اختر القطعات وحدّد الأرطال وأخبر الجزّار كيف تفضّلها.', ban_b: 'ابدأ التخصيص', title: 'خصّص طلبك', sub: 'اضغط على القطعات التي تريدها وحدّد الأرطال وأضف ملاحظة للجزّار.', beef: 'لحم بقر', lg: 'ضأن وماعز', lb: 'رطل', per: '/ رطل', min: 'الحد الأدنى {n} رطل', sel: '{n} مختارة · {lb} رطل', none: 'اختر قطعة واحدة على الأقل', total: 'السعر النهائي', add: 'أضف إلى السلة', cut_h: 'طريقة التقطيع (اختياري)', cut_none: '— بدون تفضيل —', cut_other: 'أخرى (اكتبها أدناه)', cut_req: 'يرجى كتابة طريقة التقطيع المطلوبة في الخانة أدناه.', note_h: 'ملاحظة للجزّار (اختياري)', note_h2: 'طريقة التقطيع (مطلوب)', note_ph: 'مثال: قطّعها قطعًا صغيرة، أزل الدهن الزائد…', ideas: 'أفكار سريعة', minmsg: '{name}: الحد الأدنى {n} رطل', close: 'إغلاق', more: 'أضف', rm: 'إزالة', qty: 'الأرطال', p1: 'قطع صغيرة', p2: 'قطع متوسطة', p3: 'قطع كبيرة', p4: 'بدون عظم', p5: 'مع العظم', p6: 'إزالة الدهن', p7: 'نظّفها جيدًا', p8: 'أكياس منفصلة' }
  };
  const L = () => { const l = (window.__currentProductLang || document.documentElement.lang || 'en').slice(0, 2); return T[l] ? l : 'en'; };
const CUTS = [["Regular / Curry cut", "সাধারণ কাট", "قطع عادي / كاري", "medium pieces, bone-in"], ["Tehari cut", "তেহারি কাট", "قطع تهاري", "small pieces, little fat"], ["Biryani / Kacchi cut", "বিরিয়ানি কাট", "قطع برياني / كاتشي", "large pieces, often bone-in"], ["Kala Bhuna cut", "কালাভুনা কাট", "قطع كالا بهونا", "small-medium pieces, some fat"], ["Bhuna cut", "ভুনা কাট", "قطع بهونا", "medium-small pieces"], ["Rezala cut", "রেজালা কাট", "قطع ريزالا", "medium, uniform pieces"], ["Roast cut", "রোস্ট কাট", "قطع شواء", "large chunks"], ["Kebab cut", "কাবাব কাট", "قطع كباب", "boneless cubes"], ["BBQ cut", "বারবিকিউ কাট", "قطع باربيكيو", "grilling pieces"], ["Steak cut", "স্টেক কাট", "قطع ستيك", "large flat slices"], ["Boneless cut", "হাড়ছাড়া কাট", "بدون عظم", "meat without bones"], ["Minced beef (keema)", "কিমা", "لحم مفروم (كيما)", "finely ground"], ["Nihari cut", "নেহারি কাট", "قطع نهاري", "shank with bone & marrow"], ["Nala cut", "নলা কাট", "قطع نالا", "bone with marrow"], ["Paya cut", "পায়া কাট", "قطع بايا", "feet, chopped into sections"]];
  const cutLabel = (c, l) => l === 'bn' ? c[1] : l === 'ar' ? c[2] : c[0] + ' — ' + c[3];
  const tt = (k, v, l) => { let s = (T[l || L()] || T.en)[k] || T.en[k] || k; Object.keys(v || {}).forEach((x) => { s = s.split('{' + x + '}').join(v[x]); }); return s; };
  window.__ddCustT = (k, l) => tt(k, null, l);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const DD = () => window.__DD, SH = () => window.__ddShop;
  const price = (p) => parseFloat(String(p.salePrice || p.price).replace(/[^0-9.]/g, '')) || 0;
  const money = (n) => '$' + (Math.round(n * 100) / 100).toFixed(2);
  const isLb = (p) => /\(per lb\)/i.test(p.name || '') || !/\(per /i.test(p.name || '');
  const unitOf = (p) => { const m = /\(per (\w+)\)/i.exec(p.name || ''); return m ? m[1].toLowerCase() : 'lb'; };
  const minOf = (p) => Number(p && p.min_qty) || 0;
  const isCut = (p) => p.cat === 'Meat' && (p.sub === 'Beef' || p.sub === 'Lamb & Goat') && p.in_stock !== false;
  const quick = () => { const S0 = window.__DD_SETTINGS || {}; if (S0.qty_quick_on === false) return []; return [S0.qty_quick_1 == null ? 5 : S0.qty_quick_1, S0.qty_quick_2 == null ? 10 : S0.qty_quick_2, S0.qty_quick_3 == null ? 25 : S0.qty_quick_3].map(Number).filter((n) => n > 0); };
  const PRESETS = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8'];

  let root = null, sel = {}, lastFocus = null;

  function rowHTML(p) {
    const n = p.name, on = sel[n] != null, q = sel[n] || 0, pr = price(p), m = minOf(p), lang = L();
    const nm = DD().pName ? DD().pName(p, lang) : p.name;
    return '<div class="cz-item' + (on ? ' on' : '') + '" data-n="' + esc(n) + '">' +
      '<button type="button" class="cz-row" data-a="tog" aria-pressed="' + on + '"><span class="cz-th">' + (SH() ? SH().thumb(p) : '') + '</span>' +
      '<span class="cz-nm"><b>' + esc(nm) + '</b><small>' + (p.deal ? '<s>' + esc(p.price) + '</s> ' : '') + money(pr) + ' ' + (isLb(p) ? esc(tt('per')) : '/ ' + esc(unitOf(p))) + (m > 0 ? ' · ' + esc(tt('min', { n: m })) : '') + '</small></span>' +
      '<span class="cz-tick" aria-hidden="true">' + (on ? '✓' : '+') + '</span></button>' +
      (on ? '<div class="cz-q"><div class="qty"><button type="button" data-a="dec" aria-label="−">−</button><input class="q-in" type="number" inputmode="numeric" min="1" max="999" step="1" value="' + q + '" data-a="in" aria-label="' + esc(tt('qty')) + '"><button type="button" data-a="inc" aria-label="+">+</button></div>' +
        '<div class="qchips">' + quick().map((a) => '<button type="button" data-a="add" data-n="' + a + '">+' + a + '</button>').join('') + '</div>' +
        '<b class="cz-lt">' + money(pr * q) + '</b></div>' : '') + '</div>';
  }
  function listHTML() {
    const ps = DD().products.filter(isCut), g = (sub) => ps.filter((p) => p.sub === sub);
    const sec = (h, a) => a.length ? '<h3 class="cz-h">' + esc(h) + '</h3>' + a.map(rowHTML).join('') : '';
    return sec(tt('beef'), g('Beef')) + sec(tt('lg'), g('Lamb & Goat'));
  }
  function totals() {
    const ps = DD().products; let t = 0, lb = 0, n = 0;
    Object.keys(sel).forEach((k) => { const p = ps.find((x) => x.name === k); if (p) { t += price(p) * sel[k]; if (isLb(p) && window.__ddMin && window.__ddMin.counts(p)) lb += sel[k]; n++; } });
    return { t, lb, n };
  }
  function paintBar() {
    const x = totals(), bar = root.querySelector('.cz-bar');
    bar.querySelector('.cz-sum').textContent = x.n ? (x.lb ? tt('sel', { n: x.n, lb: x.lb }) : tt('sel', { n: x.n, lb: 0 }).split(' · ')[0]) : tt('none');
    bar.querySelector('.cz-tot b').textContent = money(x.t);
    bar.querySelector('[data-a="go"]').disabled = !x.n;
    const mm = bar.querySelector('.cz-min'), M = window.__ddMin;
    if (mm && M && M.min() && (M.active() || x.lb > 0)) { const left = Math.max(0, Math.round((M.min() - M.have() - x.lb) * 100) / 100); mm.className = 'cz-min' + (left ? '' : ' ok'); mm.textContent = left ? tt('minleft', { n: left, min: M.min() }) : tt('minok'); mm.hidden = false; } else if (mm) mm.hidden = true;
  }
  function paint(keepScroll) {
    const body = root.querySelector('.cz-body'), st = body.scrollTop, note = root.querySelector('#cz-note');
    const nv = note ? note.value : '';
    root.querySelector('.cz-list').innerHTML = listHTML();
    body.scrollTop = keepScroll ? st : body.scrollTop;
    paintBar();
    if (note) note.value = nv;
  }
  function toast(msg) { const el = document.getElementById('shop-toast'); if (!el) return; el.textContent = msg; el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 3200); }
  function setQ(n, q) {
    const p = DD().products.find((x) => x.name === n); if (!p) return; const m = minOf(p), cur = sel[n];
    q = Math.round(q) || 0;
    if (q <= 0) delete sel[n];
    else if (m > 0 && q < m) { if (cur != null && q < cur) delete sel[n]; else { toast(tt('minmsg', { name: p.name, n: m })); sel[n] = m; } }
    else sel[n] = Math.min(999, q);
    paint(true);
  }
  function syncCut() {
    const sl = root.querySelector('#cz-cut'), lab = root.querySelector('#cz-nlab'), ta = root.querySelector('#cz-note'), o = sl.value === 'other';
    lab.textContent = tt(o ? 'note_h2' : 'note_h'); ta.classList.toggle('cz-need', o); ta.required = o; if (!o) ta.classList.remove('cz-bad');
  }
  function build() {
    root = document.createElement('div'); root.className = 'cz'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-labelledby', 'cz-title');
    root.innerHTML = '<div class="cz-scrim" data-a="x"></div><div class="cz-sheet" tabindex="-1">' +
      '<div class="cz-head"><div><h2 id="cz-title">✂ ' + esc(tt('title')) + '</h2><p>' + esc(tt('sub')) + '</p></div><button type="button" class="cz-x" data-a="x" aria-label="' + esc(tt('close')) + '">×</button></div>' +
      '<div class="cz-body"><div class="cz-list"></div>' +
      '<label class="cz-nl" for="cz-cut">✂ ' + esc(tt('cut_h')) + '</label><select id="cz-cut" class="cz-cut"><option value="">' + esc(tt('cut_none')) + '</option>' + CUTS.map((c, i) => '<option value="' + i + '">' + esc(cutLabel(c, L())) + '</option>').join('') + '<option value="other">' + esc(tt('cut_other')) + '</option></select>' +
      '<label class="cz-nl" for="cz-note" id="cz-nlab">' + esc(tt('note_h')) + '</label><textarea id="cz-note" rows="3" maxlength="200" placeholder="' + esc(tt('note_ph')) + '"></textarea>' +
      '<div class="cz-ideas"><span>' + esc(tt('ideas')) + '</span>' + PRESETS.map((k) => '<button type="button" data-a="idea" data-k="' + k + '">' + esc(tt(k)) + '</button>').join('') + '</div></div>' +
      '<div class="cz-bar"><div><div class="cz-sum"></div><div class="cz-tot">' + esc(tt('total')) + ': <b>$0.00</b></div><div class="cz-min" hidden></div></div><button type="button" class="btn btn-primary" data-a="go">' + esc(tt('add')) + '</button></div></div>';
    root.addEventListener('click', onClick);
    root.querySelector('#cz-cut').addEventListener('change', syncCut);
    root.addEventListener('change', (e) => { const it = e.target.closest('.cz-item'); if (it && e.target.matches('input[data-a="in"]')) setQ(it.dataset.n, parseFloat(e.target.value)); });
    root.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    document.body.appendChild(root);
  }
  function onClick(e) {
    const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, it = b.closest('.cz-item'), n = it && it.dataset.n;
    if (a === 'x') return close();
    if (a === 'tog') { const p = DD().products.find((x) => x.name === n); if (sel[n] != null) delete sel[n]; else sel[n] = Math.max(1, minOf(p)); paint(true); return; }
    if (a === 'inc') return setQ(n, (sel[n] || 0) + 1);
    if (a === 'dec') return setQ(n, (sel[n] || 0) - 1);
    if (a === 'add') return setQ(n, (sel[n] || 0) + Number(b.dataset.n));
    if (a === 'idea') { const ta = root.querySelector('#cz-note'), w = tt(b.dataset.k); const parts = ta.value.split(/,\s*/).filter(Boolean); if (!parts.includes(w)) parts.push(w); ta.value = parts.join(', ').slice(0, 200); return; }
    if (a === 'go') {
      const list = Object.keys(sel).map((k) => ({ name: k, qty: sel[k] })); if (!list.length || !SH()) return;
      let comment = root.querySelector('#cz-note').value.trim(); const sl = root.querySelector('#cz-cut').value;
      if (sl === 'other' && !comment) { const ta = root.querySelector('#cz-note'); ta.classList.add('cz-bad'); ta.focus(); const sheet = root.querySelector('.cz-body'); sheet.scrollTop = sheet.scrollHeight; if (window.__ddShop && window.__ddShop.toast) window.__ddShop.toast(tt('cut_req')); else ta.placeholder = tt('cut_req'); return; }
      if (sl !== '' && sl !== 'other') { const c = CUTS[+sl]; comment = (L() === 'bn' ? c[1] : L() === 'ar' ? c[2] : c[0]) + (comment ? ' — ' + comment : ''); }
      close(); SH().addCustom(list, comment);
    }
  }
  function open(pre) {
    if (!DD() || !SH()) return;
    sel = {}; if (pre != null) { const p = DD().products[pre]; if (p && isCut(p)) sel[p.name] = Math.max(1, minOf(p)); }
    if (root) root.remove(); build(); lastFocus = document.activeElement;
    document.body.classList.add('cz-open'); paint(); requestAnimationFrame(() => { root.classList.add('show'); root.querySelector('.cz-sheet').focus(); });
    if (pre != null) setTimeout(() => { const el = root && root.querySelector('.cz-item.on'); if (el) el.scrollIntoView({ block: 'center' }); }, 120);
  }
  function close() {
    if (!root) return; const r = root; root = null; r.classList.remove('show'); document.body.classList.remove('cz-open');
    setTimeout(() => r.remove(), 250); if (lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch (e) { /* ignore */ }
  }
  window.__ddOpenCustom = open;

  /* the banner between the category menu and the products */
  function banner() {
    let b = document.getElementById('cz-banner');
    if (!b) {
      const host = document.querySelector('#shop .wrap'), tools = document.getElementById('meat-tools'); if (!host) return;
      b = document.createElement('div'); b.id = 'cz-banner'; b.className = 'cz-banner';
      host.insertBefore(b, tools || host.querySelector('.grid'));
      b.addEventListener('click', () => open());
    }
    b.innerHTML = '<span class="cz-ico" aria-hidden="true">✂</span><span class="cz-tx"><b>' + esc(tt('ban_h')) + '</b><small>' + esc(tt('ban_p')) + '</small></span><span class="cz-go">' + esc(tt('ban_b')) + ' →</span>';
    b.setAttribute('role', 'button'); b.tabIndex = 0;
    b.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } };
  }
  function vis() { const b = document.getElementById('cz-banner'), a = document.querySelector('#cat-menu .cat-pill.active'); if (b) b.hidden = !!(a && !['all', 'meat'].includes(a.dataset.cat)); }
  document.addEventListener('click', (e) => { const c = e.target.closest('[data-cust]'); if (c) { e.preventDefault(); open(Number(c.dataset.cust)); } });
  document.addEventListener('ddlang', () => {
    banner(); vis();
    if (root) { const st = Object.assign({}, sel), note = root.querySelector('#cz-note').value, cutv = root.querySelector('#cz-cut').value; root.remove(); root = null; build(); sel = st; root.classList.add('show'); paint(); root.querySelector('#cz-note').value = note; root.querySelector('#cz-cut').value = cutv; syncCut(); }
  });
  function init() { banner(); vis(); const m = document.getElementById('cat-menu'); if (m) new MutationObserver(vis).observe(m, { attributes: true, subtree: true, attributeFilter: ['class'] }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
