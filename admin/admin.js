/* Deshi Drop — admin dashboard. Talks to Supabase directly; every permission is enforced by the database (RLS),
   so hiding a button here is only for convenience — it is never the security. */
(() => {
'use strict';
const C = window.DD_BACKEND || {};
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (n) => { n = Number(n) || 0; return (n < 0 ? '-$' : '$') + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
const money0 = money;   // always show cents
const STATUS = { new: 'New', confirmed: 'Confirmed', packing: 'Packing', out_for_delivery: 'Out for delivery', delivered: 'Delivered', cancelled: 'Cancelled' };
const FLOW = ['new', 'confirmed', 'packing', 'out_for_delivery', 'delivered'];
const dayKey = (d) => { d = new Date(d); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const fmtDT = (t) => new Date(t).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
const fmtD = (t) => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const photo = (o) => safeUrl(o.image_url) || (o.photo_key && /^[a-z0-9_-]+$/i.test(o.photo_key) ? '../img/p/' + o.photo_key + '.jpg' : '../img/logo.jpg');
function safeUrl(u) { return /^https:\/\//i.test(u || '') ? u : ''; }
function toast(msg, bad) { const t = document.createElement('div'); t.className = 'toast' + (bad ? ' err' : ''); t.textContent = msg; $('#toasts').appendChild(t); setTimeout(() => t.remove(), bad ? 6000 : 3200); }
const S = { sb: null, me: null, role: null, view: null, range: 30, products: [], orders: [], newCount: 0, seen: new Set(), poll: null };
const isAdmin = () => S.role === 'admin', isStaff = () => S.role === 'admin' || S.role === 'staff';
const must = (r) => { if (r.error) throw new Error(r.error.message || String(r.error)); return r.data; };
const fail = (e) => toast(e.message || String(e), true);

/* ------------------------------------------------------------------ boot + auth */
async function boot() {
  if (!C.url || !C.anonKey) return void ($('#app').innerHTML = '<div class="boot">The backend is not connected yet. Fill in <b>js/backend-config.js</b> (Supabase URL + anon key) and reload.</div>');
  S.sb = window.supabase.createClient(String(C.url).replace(/\/(rest|auth)\/v1.*$/,'').replace(/\/+$/,''), C.anonKey, { auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true } });
  const { data } = await S.sb.auth.getSession();
  if (data.session) await enter(); else loginView();
  S.sb.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_OUT') loginView(); });
}
function loginView(msg) {
  clearInterval(S.poll); clearTimeout(idleT); S.me = null;
  $('#app').innerHTML = `<div class="login"><form class="box" id="lf"><img src="../img/logo.jpg" alt=""><h1>Deshi Drop</h1><p>Team dashboard — sign in</p>
    <label for="em">Email</label><input id="em" type="email" autocomplete="username" required>
    <label for="pw" class="mt">Password</label><input id="pw" type="password" autocomplete="current-password" required>
    <button class="btn mt" style="width:100%" id="go">Sign in</button><div class="err" id="le">${esc(msg || '')}</div></form></div>`;
  $('#lf').onsubmit = async (e) => {
    e.preventDefault(); $('#go').disabled = true; $('#le').textContent = '';
    const { error } = await S.sb.auth.signInWithPassword({ email: $('#em').value.trim(), password: $('#pw').value });
    if (error) { $('#le').textContent = error.message; $('#go').disabled = false; } else enter();
  };
}
/* sign out automatically after 10 minutes without any activity */
const IDLE_MS = 10 * 60 * 1000; let idleT = 0;
function idleStart() {
  const bump = () => { clearTimeout(idleT); idleT = setTimeout(async () => { try { await S.sb.auth.signOut(); } catch (e) { /* ignore */ } loginView('You were signed out after 10 minutes of inactivity. Please sign in again.'); }, IDLE_MS); };
  if (!S.idleOn) { S.idleOn = true; ['click', 'keydown', 'touchstart', 'scroll', 'mousemove'].forEach((ev) => window.addEventListener(ev, () => { if (S.me) bump(); }, { passive: true })); }
  bump();
}
async function enter() {
  try {
    const { data: u } = await S.sb.auth.getUser();
    if (!u.user) return loginView();
    const p = must(await S.sb.from('profiles').select('id,role,full_name,active').eq('id', u.user.id).maybeSingle());
    if (!p || !p.active || !['admin', 'staff', 'driver'].includes(p.role)) {
      await S.sb.auth.signOut(); return loginView('This account does not have dashboard access. Ask the owner to give you a role.');
    }
    S.me = { id: u.user.id, email: u.user.email, name: p.full_name || u.user.email }; S.role = p.role;
    S.products = must(await S.sb.from('products').select('*').order('sort').order('id'));
    shell(); idleStart();
    go(S.role === 'driver' ? 'deliveries' : 'overview');
    S.poll = setInterval(pollOrders, 30000);
  } catch (e) { loginView(e.message); }
}
const NAV = {
  admin: [['overview', '📊', 'Overview'], ['orders', '🧾', 'Orders'], ['neworder', '➕', 'New order'], ['products', '🥩', 'Products'], ['deals', '🏷️', 'Deals'], ['delivery', '🚚', 'Delivery'], ['juma', '🕌', "Jumu'ah"], ['slides', '🎞️', 'Slideshow'], ['content', '✏️', 'Site text'], ['money', '💰', 'Money'], ['reports', '📈', 'Reports'], ['people', '👥', 'People'], ['settings', '⚙️', 'Settings'], ['siteimages', '🖼️', 'Site pictures'], ['activity', '🕘', 'Activity']],
  staff: [['overview', '📊', 'Overview'], ['orders', '🧾', 'Orders'], ['neworder', '➕', 'New order']],
  driver: [['deliveries', '🚚', 'My deliveries']]
};
function shell() {
  setTimeout(() => applyTheme(getTheme()), 0); try { document.body.classList.toggle('collapsed', !!localStorage.getItem('dd_side')); } catch (e) { /* ok */ }
  $('#app').innerHTML = `<div class="shell"><aside class="side" id="side"><div class="brand"><img src="../img/logo.jpg" alt=""><span class="bn">Deshi Drop</span><button class="coll" data-act="collapse" title="Collapse menu" aria-label="Collapse menu">«</button></div><button class="srch" data-act="palette"><span>🔍</span><span class="bn">Quick find</span><kbd>Ctrl K</kbd></button>
    <nav class="nav">${NAV[S.role].map(([k, i, l]) => `<button data-nav="${k}"><span class="ic">${i}</span>${l}${k === 'orders' ? '<span class="bd" id="nb" hidden></span>' : ''}</button>`).join('')}</nav>
    <div class="nav"><button data-open="site"><span class="ic">🌐</span>View website</button><button data-act="theme"><span class="ic" id="th-ic">🌙</span><span id="th-tx">Dark mode</span></button><button data-act="chpw"><span class="ic">🔑</span>Change password</button><button data-act="logout"><span class="ic">🚪</span>Sign out</button></div>
    <div class="me"><b>${esc(S.me.name)}</b>${esc(S.role)}</div></aside>
    <main class="main"><div class="top"><button class="btn ghost menu-btn" data-act="menu">☰</button><div class="tt"><h2 id="vt"></h2><div class="sub" id="vs"></div></div><div id="va" class="row"></div><button class="btn ghost sm bell" data-act="sound" title="Order sound on/off">🔔</button></div><div id="view"></div></main></div>`;
}
document.addEventListener('click', (e) => {
  const sd = $('#side'); if (sd && sd.classList.contains('open') && !e.target.closest('#side') && !e.target.closest('[data-act="menu"]')) sd.classList.remove('open');   // tap anywhere outside the menu closes it
  const n = e.target.closest('[data-nav]'); if (n) { $('#side')?.classList.remove('open'); return go(n.dataset.nav); }
  const a = e.target.closest('[data-act]'); const stp = e.target.closest('[data-stop]'); if (a && stp && a.contains(stp) && a !== stp) return;   // clicks on checkboxes/buttons inside a clickable row don't open the row
  if (!a) { if (e.target.closest('[data-open=site]')) location.href = '../'; return; }
  const f = ACT[a.dataset.act]; if (f) { Promise.resolve(f(a, e)).catch(fail); }
});
document.addEventListener('change', (e) => { const c = e.target.closest && e.target.closest('[data-chg]'); if (!c) return; const f = ACT[c.dataset.chg]; if (f) Promise.resolve(f(c, e)).catch(fail); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeOv();
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || ''));
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && S.me) { e.preventDefault(); openPalette(); }
  else if (e.key === '/' && !typing && S.me) { e.preventDefault(); if (S.view !== 'orders') go('orders'); setTimeout(() => { const q = document.getElementById('oq'); if (q) q.focus(); }, 400); }
});
const THEME_KEY = 'dd_admin_theme';
const getTheme = () => { try { return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light'; } catch (e) { return 'light'; } };
function applyTheme(t) { document.documentElement.setAttribute('data-theme', t); const i = document.getElementById('th-ic'), x = document.getElementById('th-tx'); if (i) i.textContent = t === 'dark' ? '☀️' : '🌙'; if (x) x.textContent = t === 'dark' ? 'Light mode' : 'Dark mode'; }
applyTheme(getTheme());
const ACT = {
  theme: () => { const t = getTheme() === 'dark' ? 'light' : 'dark'; try { localStorage.setItem(THEME_KEY, t); } catch (e) { /* ignore */ } applyTheme(t); },
  menu: () => $('#side').classList.toggle('open'),
  collapse: () => { const c = document.body.classList.toggle('collapsed'); try { localStorage.setItem('dd_side', c ? '1' : ''); } catch (e) { /* ok */ } },
  sound: () => { let off = false; try { off = localStorage.getItem('dd_sound') === 'off'; localStorage.setItem('dd_sound', off ? 'on' : 'off'); } catch (e) { /* ok */ } toast(off ? '🔔 Order sound on' : '🔕 Order sound off'); if (off) ding(); },
  palette: () => openPalette(),
  'pal-go': (a) => { closeOv(); go(a.dataset.v); },
  logout: async () => { await S.sb.auth.signOut(); },
  close: () => closeOv(),
  chpw: () => { overlay(`<div class="modal"><button class="x" data-act="close" aria-label="Close">×</button><h2>Change password</h2>
    <div class="f mt"><div class="full"><label>Current password</label><input id="cp0" type="password" autocomplete="current-password"></div>
    <div class="full"><label>New password (at least 8 characters)</label><input id="cp1" type="password" autocomplete="new-password"></div>
    <div class="full"><label>Repeat new password</label><input id="cp2" type="password" autocomplete="new-password"></div></div>
    <div class="err" id="cpe"></div><div class="row mt"><span class="grow"></span><button class="btn" data-act="chpw-save">Change password</button></div></div>`, 'c'); },
  'chpw-save': async (a) => {
    const e = $('#cpe'), p0 = $('#cp0').value, p1 = $('#cp1').value; e.textContent = '';
    if (p1.length < 8) return void (e.textContent = 'Use at least 8 characters.');
    if (p1 !== $('#cp2').value) return void (e.textContent = 'The two new passwords do not match.');
    if (p1 === p0) return void (e.textContent = 'The new password must be different.');
    a.disabled = true;
    try {
      const ck = await S.sb.auth.signInWithPassword({ email: S.me.email, password: p0 });
      if (ck.error) return void (e.textContent = 'Current password is not correct.');
      const r = await S.sb.auth.updateUser({ password: p1 });
      if (r.error) return void (e.textContent = r.error.message);
      closeOv(); toast('Password changed');
    } finally { a.disabled = false; }
  }
};
function openPalette() {
  const items = NAV[S.role].map(([k, i, l]) => ({ k, i, l }));
  const ov = overlay(`<div class="pal"><input id="pq" placeholder="Jump to… (type a page name, or an order code / customer)" autocomplete="off"><div id="pl"></div></div>`, 'pw');
  const draw = () => { const q = $('#pq').value.trim().toLowerCase();
    const pages = items.filter((x) => !q || x.l.toLowerCase().includes(q));
    const ord = q.length > 1 ? (S.orders || []).filter((o) => [o.code, o.customer_name, o.phone].some((x) => (x || '').toLowerCase().includes(q))).slice(0, 6) : [];
    $('#pl').innerHTML = pages.map((x) => `<button data-act="pal-go" data-v="${x.k}"><span>${x.i}</span>${x.l}</button>`).join('') + ord.map((o) => `<button data-act="odetail" data-id="${o.id}"><span>🧾</span>${esc(o.code)} · ${esc(o.customer_name)} <em>${money(o.total)}</em></button>`).join('') || '<div class="empty">No match</div>'; };
  $('#pq').oninput = draw; draw(); $('#pq').focus();
  $('#pq').onkeydown = (e) => { if (e.key === 'Enter') { const b = $('#pl button'); if (b) b.click(); } };
}
function closeOv() { $$('.ov').forEach((o) => o.remove()); }
function overlay(html, cls) { closeOv(); const o = document.createElement('div'); o.className = 'ov ' + (cls || ''); o.innerHTML = html; o.addEventListener('mousedown', (e) => { if (e.target === o) closeOv(); }); document.body.appendChild(o); return o; }
function go(v) {
  S.view = v; $$('[data-nav]').forEach((b) => b.classList.toggle('on', b.dataset.nav === v));
  const T = { overview: 'Overview', orders: 'Orders', neworder: 'New order', products: 'Products', deals: 'Deals', delivery: 'Delivery fees', juma: "Jumu'ah times", slides: 'Slideshow', content: 'Site text', money: 'Money', reports: 'Reports', people: 'People', settings: 'Settings', siteimages: 'Site pictures', activity: 'Activity log', deliveries: 'My deliveries' };
  const SUB = { neworder: 'Phone call or walk-in order', slides: 'The slides on your homepage', money: 'Expenses & investment', reports: 'Daily, weekly and monthly', siteimages: 'Logo, slider and gallery', delivery: 'Charge by distance from your shop' };
  $('#vt').textContent = T[v] || (v.charAt(0).toUpperCase() + v.slice(1)); { const sb = $('#vs'); if (sb) sb.textContent = SUB[v] || ''; } $('#va').innerHTML = ''; $('#view').innerHTML = '<div class="skl"><i></i><i></i><i></i></div>';
  (VIEWS[v] || (() => {}))().catch((e) => { $('#view').innerHTML = `<div class="empty">Something went wrong: ${esc(e.message)}</div>`; });
}
const VIEWS = {};
window.__DDA = { S, $, $$, esc, money, money0, STATUS, FLOW, dayKey, fmtDT, fmtD, photo, toast, must, fail, ACT, VIEWS, overlay, closeOv, go, isAdmin, isStaff, safeUrl };

/* ------------------------------------------------------------------ order polling (new order alert) */
function ding() { try { if (localStorage.getItem('dd_sound') === 'off') return; const c = new (window.AudioContext || window.webkitAudioContext)(), g = c.createGain(); g.connect(c.destination); [880, 1320].forEach((f, i) => { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.connect(g); g.gain.setValueAtTime(0.0001, c.currentTime + i * 0.18); g.gain.exponentialRampToValueAtTime(0.18, c.currentTime + i * 0.18 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + i * 0.18 + 0.3); o.start(c.currentTime + i * 0.18); o.stop(c.currentTime + i * 0.18 + 0.32); }); } catch (e) { /* sound is a bonus */ } }
async function pollOrders() {
  if (!S.me || S.role === 'driver') return;
  try {
    const rows = must(await S.sb.from('orders').select('id,code,status,customer_name,total,created_at').order('created_at', { ascending: false }).limit(30));
    if (!S.seen.size) { rows.forEach((r) => S.seen.add(r.id)); }
    const fresh = rows.filter((r) => !S.seen.has(r.id));
    fresh.forEach((r) => { S.seen.add(r.id); ding(); toast(`🔔 New order ${r.code} — ${r.customer_name} ${money(r.total)}`); });
    S.newCount = rows.filter((r) => r.status === 'new').length;
    const b = $('#nb'); if (b) { b.hidden = !S.newCount; b.textContent = S.newCount; }
    document.title = (S.newCount ? `(${S.newCount}) ` : '') + 'Deshi Drop — Dashboard';
    if (fresh.length && (S.view === 'orders' || S.view === 'overview')) go(S.view);
  } catch (e) { /* offline blip — try again next tick */ }
}
window.__DDA.pollOrders = pollOrders;
window.addEventListener("load", boot);
})();
