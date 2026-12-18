/* Deshi Drop dashboard — shared page layer: intro banners, sortable tables, mobile cards, collapsible sections, back-to-top */
(() => {
'use strict';
const D = window.__DDA, { VIEWS, S, esc } = D;
const INFO = {
  neworder: ['➕', 'Take an order by phone or walk-in. Prices and deals are applied automatically.', null],
  products: ['🥩', 'Tap a price to change it. Use the switches to show or hide an item on the website.', ['product', 'products']],
  deals: ['🏷️', 'Create a discount for a product with start and end dates. The website shows it automatically.', ['deal', 'deals']],
  slides: ['🎞️', 'Edit the big banner slides: words, pictures, colours and buttons. Changes show right away.', ['slide', 'slides']],
  content: ['✏️', 'Change any text on the website in English, Bangla and Arabic.', null],
  money: ['💰', 'Track expenses and investment, and see what is left after costs.', ['entry', 'entries']],
  reports: ['📈', 'Daily, weekly and monthly sales — look at them here or export.', null],
  people: ['👥', 'Customers, staff and drivers. Give someone a role or block an account.', ['person', 'people']],
  settings: ['⚙️', 'Minimum order, payments, free-delivery rules and receipt details. Remember to press Save.', null],
  siteimages: ['🖼️', 'Replace the logo, slider and gallery pictures. Square pictures work best.', null],
  activity: ['🕘', 'Who changed what, newest first.', null],
  deliveries: ['🚚', 'Your orders for today. Tap one to see the address and mark it delivered.', ['delivery', 'deliveries']]
};
function banner(k) {
  const v = document.getElementById('view'), i = INFO[k]; if (!v || !i || S.view !== k || v.querySelector('.intro')) return;
  let text = i[1]; const own = v.querySelector(':scope > p.mute, :scope > p:first-child'); if (own && own.textContent.trim().length > 20) { text = own.textContent.trim(); own.remove(); }
  const rows = v.querySelectorAll('.tbl tbody tr:not(:has(.empty))').length;
  const chip = i[2] && rows ? `<span class="ichip"><b>${rows}</b> ${i[2][rows === 1 ? 0 : 1]}</span>` : '';
  v.insertAdjacentHTML('afterbegin', `<div class="intro"><div class="ii">${i[0]}</div><div class="it"><span>${esc(text)}</span></div>${chip}<button class="ix" data-act="intro-x" title="Hide tips" aria-label="Hide tips">×</button></div>`);
}
D.ACT['intro-x'] = () => { try { localStorage.setItem('dd_tips', 'off'); } catch (e) { /* ok */ } document.querySelectorAll('.intro').forEach((x) => x.remove()); D.toast('Tips hidden — turn back on in Settings page footer'); };
const tipsOn = () => { try { return localStorage.getItem('dd_tips') !== 'off'; } catch (e) { return true; } };
Object.keys(INFO).forEach((k) => { const f = VIEWS[k]; if (!f) return; VIEWS[k] = async (...a) => { const r = await f(...a); if (tipsOn()) banner(k); enhance(); return r; }; });
['overview', 'orders'].forEach((k) => { const f = VIEWS[k]; if (f) VIEWS[k] = async (...a) => { const r = await f(...a); enhance(); return r; }; });

/* ---- enhancers (re-run after every render) ---- */
const num = (t) => { const n = parseFloat(String(t).replace(/[^0-9.\-]/g, '')); return Number.isFinite(n) && /\d/.test(t) ? n : null; };
function enhance() {
  const v = document.getElementById('view'); if (!v) return;
  v.querySelectorAll('table.tbl').forEach((t) => {
    if (t.dataset.enh) return; t.dataset.enh = '1'; t.classList.add('stack');
    const heads = [...t.querySelectorAll('thead th')];
    t.querySelectorAll('tbody tr').forEach((tr) => [...tr.children].forEach((td, i) => { const h = heads[i] && heads[i].textContent.trim(); if (h && !td.hasAttribute('colspan')) td.setAttribute('data-label', h); }));
    if (S.view === 'orders') return;
    heads.forEach((th, i) => { if (!th.textContent.trim()) return; th.classList.add('srt'); th.onclick = () => {
      const dir = th.dataset.d === 'a' ? 'd' : 'a'; heads.forEach((h) => { delete h.dataset.d; }); th.dataset.d = dir;
      const body = t.tBodies[0], rows = [...body.rows].filter((r) => !r.querySelector('td[colspan]'));
      const val = (r) => { const c = r.cells[i]; if (!c) return ''; const inp = c.querySelector('input:not([type=checkbox]),select'); return inp ? inp.value : c.textContent.trim(); };
      rows.sort((a, b) => { const x = val(a), y = val(b), nx = num(x), ny = num(y); const c = nx !== null && ny !== null ? nx - ny : String(x).localeCompare(String(y), undefined, { numeric: true }); return dir === 'a' ? c : -c; });
      rows.forEach((r) => body.appendChild(r)); }; });
  });
  if (S.view !== 'orders' && S.view !== 'overview') v.querySelectorAll('.card').forEach((c) => {
    if (c.dataset.cc) return; const h = c.firstElementChild; if (!h || h.tagName !== 'H3' || c.children.length < 3) return; c.dataset.cc = '1'; c.classList.add('cc'); h.classList.add('cch');
    h.addEventListener('click', (e) => { if (e.target.closest('a,button,input,select')) return; c.classList.toggle('collapsed'); });
  });
}
new MutationObserver(() => { clearTimeout(enhance.t); enhance.t = setTimeout(enhance, 60); }).observe(document.getElementById('app') || document.body, { childList: true, subtree: true });
/* back to top */
const up = document.createElement('button'); up.className = 'totop'; up.textContent = '↑'; up.title = 'Back to top'; up.setAttribute('aria-label', 'Back to top'); up.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' }); document.body.appendChild(up);
window.addEventListener('scroll', () => up.classList.toggle('on', window.scrollY > 500), { passive: true });
})();
