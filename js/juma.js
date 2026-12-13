/* Deshi Drop — Jumu'ah finder. Shows on Fridays (Detroit time) between Sunrise and Asr, inside the prayer popup.
   Visitor types a Michigan ZIP -> mosques sorted by the next Jumu'ah, then distance. */
(function () {
  const TZ = 'America/Detroit', FMT = new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' });
  const T = {
    en: { h: "Find Jumu'ah near you", sub: 'Friday prayer — type your Michigan ZIP code', ph: 'ZIP code, e.g. 48126', go: 'Search', bad: 'Please enter a 5-digit Michigan ZIP code.', nozip: "We couldn't find that ZIP in Michigan.", near: "Jumu'ah near {z}", next: 'NEXT', in: 'in {t}', past: 'finished', mi: 'mi', dir: 'Directions', copy: 'Copy address', copied: 'Copied', none: "Times not added yet — please call the mosque.", conf: "Times can change — please confirm with the mosque.", add: 'Know a mosque or a new time? Tell us on WhatsApp', n1: '1st Jumu\'ah', n2: '2nd Jumu\'ah', n3: '3rd Jumu\'ah', n4: '4th Jumu\'ah', closed: "Today's Jumu'ah prayers have finished for the mosques nearby.", live: 'Now' },
    bn: { h: 'আপনার কাছের জুমা খুঁজুন', sub: 'শুক্রবারের নামাজ — মিশিগানের জিপ কোড লিখুন', ph: 'জিপ কোড, যেমন 48126', go: 'খুঁজুন', bad: 'মিশিগানের ৫-সংখ্যার জিপ কোড লিখুন।', nozip: 'মিশিগানে এই জিপ কোড পাওয়া যায়নি।', near: '{z} এর কাছের জুমা', next: 'পরবর্তী', in: '{t} পরে', past: 'শেষ', mi: 'মাইল', dir: 'দিকনির্দেশ', copy: 'ঠিকানা কপি', copied: 'কপি হয়েছে', none: 'সময় এখনো যোগ করা হয়নি — মসজিদে ফোন করুন।', conf: 'সময় বদলাতে পারে — মসজিদে নিশ্চিত হয়ে নিন।', add: 'নতুন মসজিদ বা সময় জানেন? হোয়াটসঅ্যাপে জানান', n1: '১ম জুমা', n2: '২য় জুমা', n3: '৩য় জুমা', n4: '৪র্থ জুমা', closed: 'কাছের মসজিদগুলোর আজকের জুমা শেষ হয়েছে।', live: 'এখন' },
    ar: { h: 'ابحث عن صلاة الجمعة قربك', sub: 'صلاة الجمعة — اكتب الرمز البريدي في ميشيغان', ph: 'الرمز البريدي مثل 48126', go: 'بحث', bad: 'أدخل رمزًا بريديًا من 5 أرقام في ميشيغان.', nozip: 'لم نجد هذا الرمز البريدي في ميشيغان.', near: 'الجمعة قرب {z}', next: 'التالية', in: 'بعد {t}', past: 'انتهت', mi: 'ميل', dir: 'الاتجاهات', copy: 'نسخ العنوان', copied: 'تم النسخ', none: 'لم تُضف المواعيد بعد — يرجى الاتصال بالمسجد.', conf: 'قد تتغير المواعيد — يرجى التأكد من المسجد.', add: 'تعرف مسجدًا أو موعدًا جديدًا؟ أخبرنا عبر واتساب', n1: 'الجمعة الأولى', n2: 'الجمعة الثانية', n3: 'الجمعة الثالثة', n4: 'الجمعة الرابعة', closed: 'انتهت صلوات الجمعة اليوم في المساجد القريبة.', live: 'الآن' }
  };
  let lang = document.documentElement.lang || 'en', box = null, cache = null, lastZip = '';
  const L = () => T[lang] ? lang : 'en', tt = (k, v) => { let s = T[L()][k] || T.en[k] || k; Object.keys(v || {}).forEach((x) => { s = s.split('{' + x + '}').join(v[x]); }); return s; };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (s) => { s = String(s); return L() === 'bn' ? s.replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]) : L() === 'ar' ? s.replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]) : s; };

  function now() { const p = {}; FMT.formatToParts(new Date()).forEach((x) => { p[x.type] = x.value; }); return { wd: p.weekday, min: (+p.hour) * 60 + (+p.minute) }; }
  function cellMin(k) { const li = document.querySelector('#wl-prayer-row li[data-p="' + k + '"] .pt'); const m = li && /(\d+):(\d+)\s*(AM|PM)/i.exec(li.textContent); if (!m) return null; let h = (+m[1]) % 12; if (/pm/i.test(m[3])) h += 12; return h * 60 + (+m[2]); }
  function inWindow() { const n = now(); if (n.wd !== 'Fri') return false; const sr = cellMin('sunrise') ?? 420, as = cellMin('asr') ?? 900; return n.min >= sr && n.min < as; }
  const clock = (t) => { const [h, m] = String(t).split(':').map(Number); const ap = h >= 12 ? 'PM' : 'AM'; return num(((h % 12) || 12) + ':' + String(m).padStart(2, '0')) + ' ' + ap; };
  const mins = (t) => { const [h, m] = String(t).split(':').map(Number); return h * 60 + m; };
  const dist = (a, b) => { const R = 3958.8, r = Math.PI / 180, dl = (b[0] - a[0]) * r, dg = (b[1] - a[1]) * r, x = Math.sin(dl / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dg / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };
  const dur = (m) => { const h = Math.floor(m / 60), r = m % 60; return h ? num(h + 'h ' + r + 'm') : num(r + ' min'); };

  async function data() {
    if (cache) return cache;
    let rows = null;
    try { if (window.DDB && window.DDB.enabled) { await window.DDB.ready; const c = window.DDB.client; if (c) { const r = await c.from('jumuah_mosques').select('*').eq('active', true); if (!r.error && r.data && r.data.length) rows = r.data; } } } catch (e) { /* use the built-in list */ }
    return (cache = rows || window.__JUMA_SEED || []);
  }

  function build() {
    const anchor = document.querySelector('.welcome-card .wl-prayer'); if (!anchor || document.getElementById('juma-card')) return;
    box = document.createElement('section'); box.id = 'juma-card'; box.className = 'jm wl-in'; box.hidden = true; box.setAttribute('aria-labelledby', 'jm-h');
    anchor.insertAdjacentElement('afterend', box); paintShell();
    box.addEventListener('submit', (e) => { e.preventDefault(); search(box.querySelector('input').value); });
    box.addEventListener('click', (e) => { const cp = e.target.closest('[data-copy]'); if (cp) { const t = cp.dataset.copy, done = () => { const o = cp.textContent; cp.textContent = '✓ ' + tt('copied'); setTimeout(() => { cp.textContent = o; }, 1600); }; try { navigator.clipboard.writeText(t).then(done, () => fb(t, done)); } catch (er) { fb(t, done); } return; } const c = e.target.closest('[data-zip]'); if (c) { box.querySelector('input').value = c.dataset.zip; search(c.dataset.zip); } });
  }
  function fb(t, done) { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (e) { /* ignore */ } a.remove(); done(); }
  function paintShell() {
    const z = lastZip || '';
    box.innerHTML = '<div class="jm-glow" aria-hidden="true"></div><h3 id="jm-h" class="jm-h"><span class="jm-ic" aria-hidden="true">🕌</span><span>' + esc(tt('h')) + '</span></h3><p class="jm-sub">' + esc(tt('sub')) + '</p>' +
      '<form class="jm-form" autocomplete="off"><input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="5" placeholder="' + esc(tt('ph')) + '" value="' + esc(z) + '" aria-label="ZIP code" dir="ltr"><button type="submit">' + esc(tt('go')) + '</button></form><div class="jm-out" aria-live="polite"></div>';
    if (z) search(z, true);
  }
  async function search(zip, quiet) {
    zip = String(zip || '').replace(/\D/g, '').slice(0, 5); const out = box.querySelector('.jm-out');
    if (zip.length !== 5) { if (!quiet) out.innerHTML = '<p class="jm-msg">' + esc(tt('bad')) + '</p>'; return; }
    const Z = window.__MI_ZIPS || {}, me = Z[zip];
    if (!me) { out.innerHTML = '<p class="jm-msg">' + esc(tt('nozip')) + '</p>'; return; }
    lastZip = zip; try { localStorage.setItem('dd_juma_zip', zip); } catch (e) { /* ignore */ }
    const rows = await data(), n = now();
    const list = rows.map((r) => {
      const c = Z[String(r.zip || '').slice(0, 5)], d = c ? dist(me, c) : 999;
      const ss = (Array.isArray(r.sessions) ? r.sessions : []).filter((x) => x && /^\d{1,2}:\d{2}/.test(x.t)).sort((a, b) => mins(a.t) - mins(b.t));
      const nx = ss.find((x) => mins(x.t) + 45 > n.min && mins(x.t) >= n.min - 0);
      return { r, d, ss, nxt: nx ? mins(nx.t) : 9999 };
    }).sort((a, b) => (a.ss.length ? 0 : 1) - (b.ss.length ? 0 : 1) || a.nxt - b.nxt || a.d - b.d);
    // the very next prayer around the visitor (within ~25 mi) is highlighted
    const near = list.filter((x) => x.d <= 25 && x.nxt < 9999).sort((a, b) => a.nxt - b.nxt || a.d - b.d)[0];
    out.innerHTML = '<div class="jm-near">' + esc(tt('near', { z: num(zip) })) + '</div><ul class="jm-list">' + list.slice(0, 8).map((x, i) => card(x, n, near && x === near, i)).join('') + '</ul>' +
      '<p class="jm-conf">' + esc(tt('conf')) + '</p><a class="jm-wa" href="https://wa.me/19473764749?text=' + encodeURIComponent("Assalamu alaikum, Jumu'ah update for the Deshi Drop mosque list: ") + '" target="_blank" rel="noopener">💬 ' + esc(tt('add')) + '</a>';
  }
  const mapUrl = (a) => /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent) && 'ontouchend' in document ? 'https://maps.apple.com/?daddr=' + encodeURIComponent(a) : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(a);
  function card(x, n, hot, i) {
    const r = x.r, addr = [r.address, r.city, 'MI', r.zip].filter(Boolean).join(', ');
    let nextIdx = -1; x.ss.some((s, k) => { if (mins(s.t) + 45 > n.min) { nextIdx = k; return true; } return false; });
    const chips = x.ss.length ? x.ss.map((s, k) => {
      const m = mins(s.t), isNext = k === nextIdx, past = m + 45 <= n.min;
      const nm = tt('n' + Math.min(k + 1, 4));
      return '<li class="jm-s' + (isNext ? ' next' : '') + (past ? ' past' : '') + '"><b>' + esc(nm) + '</b><span class="jm-t" dir="ltr">' + clock(s.t) + '</span>' + (s.label ? '<em>' + esc(s.label) + '</em>' : '') +
        (isNext ? '<i class="jm-in">' + (m <= n.min ? esc(tt('live')) : esc(tt('next') + ' · ' + tt('in', { t: dur(m - n.min) }))) + '</i>' : past ? '<i class="jm-in">' + esc(tt('past')) + '</i>' : '') + '</li>';
    }).join('') : '<li class="jm-none">' + esc(tt('none')) + '</li>';
    return '<li class="jm-card' + (hot ? ' hot' : '') + '" style="--k:' + i + '"><div class="jm-top"><b class="jm-nm">' + esc(r.name) + '</b>' + (x.d < 999 ? '<span class="jm-d">' + num(x.d.toFixed(1)) + ' ' + esc(tt('mi')) + '</span>' : '') + '</div>' +
      '<div class="jm-ad">' + esc(addr) + '</div><ul class="jm-ss">' + chips + '</ul>' + (r.note ? '<div class="jm-note">' + esc(r.note) + '</div>' : '') +
      '<div class="jm-acts"><a class="jm-dir" href="' + esc(mapUrl(addr)) + '" target="_blank" rel="noopener">➜ ' + esc(tt('dir')) + '</a><button type="button" class="jm-copy" data-copy="' + esc(addr) + '">⧉ ' + esc(tt('copy')) + '</button></div></li>';
  }
  function refresh() { if (!box) return; const on = inWindow(); box.hidden = !on; }
  function init() {
    build(); if (!box) return;
    try { lastZip = localStorage.getItem('dd_juma_zip') || ''; } catch (e) { /* ignore */ }
    paintShell(); refresh();
    setInterval(() => { refresh(); if (!box.hidden && lastZip && !box.contains(document.activeElement)) search(lastZip, true); }, 30000);
    document.addEventListener('ddlang', (e) => { lang = (e.detail || document.documentElement.lang || 'en'); paintShell(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(init, 400)); else setTimeout(init, 400);
})();
