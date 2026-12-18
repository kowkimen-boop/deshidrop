/* Deshi Drop dashboard — printable receipts (Customer copy, Office copy, Vendor slip) + e-mail receipt button. */
(() => {
'use strict';
const D = window.__DDA, { S, esc, money, toast, must, ACT } = D;
const when = (t) => new Date(t).toLocaleString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
const dshort = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const cap = (s) => String(s || '').replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
const isLb = (i) => /\(per lb\)/i.test(i.name || '');
const num = (v) => Math.round(Number(v) * 100) / 100;
const payText = (o) => {
  const m = o.pay_method === 'card' ? 'Card' : 'Cash on delivery', st = { paid: 'paid', unpaid: 'not paid yet', authorized: 'card hold placed, charged after weighing', refunded: 'refunded', failed: 'failed' }[o.pay_status] || o.pay_status;
  return m + ' — ' + st;
};
function weekRange(o, set) {
  const w1 = set && set.week1_monday; if (!w1 || !o.week_no) return 'Week ' + (o.week_no || '');
  const d = new Date(w1 + 'T12:00:00'); d.setDate(d.getDate() + (o.week_no - 1) * 7); const e = new Date(d); e.setDate(e.getDate() + 6);
  return `Week ${o.week_no} (Mon ${dshort(d)} – Sun ${dshort(e)})`;
}
function copyHTML(kind, o, set, opt) {
  const items = o.order_items || [], lb = items.filter(isLb).reduce((a, i) => a + Number(i.qty), 0), codes = [...new Set(items.map((i) => i.item_code).filter(Boolean))];
  const titles = { customer: 'Customer receipt', office: 'Office copy', vendor: 'Vendor order slip' };
  const showPrice = kind !== 'vendor' || opt.vendorPrices;
  const rows = items.map((i) => `<tr><td class="c">${esc(i.item_code || '')}</td><td>${esc(i.name)}${Number(i.unit_price) === 0 ? ' <i>(free gift)</i>' : ''}</td><td class="r">${num(i.qty)}${isLb(i) ? ' lb' : ''}</td>${showPrice ? `<td class="r">${money(i.unit_price)}</td><td class="r">${money(i.qty * i.unit_price)}</td>` : ''}</tr>`).join('');
  const welcome = kind === 'customer' ? `<p class="hello"><b>Welcome to Deshi Drop!</b> Thank you for your order. Here is a summary of what you ordered.</p>` : kind === 'vendor' ? `<p class="hello"><b>Please prepare the items below.</b> Weigh each item, pack it fresh and mark it with the code shown.</p>` : `<p class="hello"><b>Office record.</b> Keep this copy with the day’s sales.</p>`;
  const totals = showPrice ? `<table class="tot"><tr><td>Items</td><td class="r">${money(o.subtotal)}</td></tr><tr><td>Delivery</td><td class="r">${Number(o.delivery_fee) ? money(o.delivery_fee) : 'Free'}</td></tr>${Number(o.card_fee) > 0 ? `<tr><td>Small card order fee</td><td class="r">${money(o.card_fee)}</td></tr>` : ''}<tr class="g"><td>TOTAL</td><td class="r">${money(o.total)}</td></tr></table>` : '';
  const sign = kind === 'office' ? `<div class="sig"><span>Received by</span><span>Delivered by</span><span>Money collected</span></div>` : kind === 'vendor' ? `<div class="sig"><span>Packed by</span><span>Checked by</span><span>Weight (lb)</span></div>` : '';
  return `<section class="copy"><header><h1>DESHI DROP</h1><div class="tag">Zabiha Halal · From Store to Door</div><div class="small">www.deshillc.com${set.shop_phone ? ' · ' + esc(set.shop_phone) : ''} · deshidrop.info@gmail.com</div></header>
  <h2>${titles[kind]}</h2>${welcome}
  <table class="kv"><tr><td>Order number</td><td><b>${esc(o.code)}</b></td></tr><tr><td>Date &amp; time</td><td>${esc(when(o.created_at))}</td></tr><tr><td>Business week</td><td>${esc(weekRange(o, set))}</td></tr>${kind !== 'customer' ? `<tr><td>Status</td><td>${esc(cap(o.status))}</td></tr>` : ''}${showPrice ? `<tr><td>Payment</td><td>${esc(payText(o))}</td></tr>` : ''}
  <tr><td>Customer</td><td><b>${esc(o.customer_name || '')}</b></td></tr><tr><td>Phone</td><td>${esc(o.phone || '—')}</td></tr><tr><td>Deliver to</td><td>${esc(o.address || '—')}</td></tr></table>
  <table class="items"><thead><tr><th>Code</th><th>Item</th><th class="r">Qty</th>${showPrice ? '<th class="r">Price</th><th class="r">Amount</th>' : ''}</tr></thead><tbody>${rows}</tbody></table>
  ${lb ? `<div class="small" style="margin:4px 0 8px">Total meat: <b>${num(lb)} lb</b>${codes.length ? ' · Codes: ' + esc(codes.join(', ')) : ''}</div>` : ''}${totals}
  ${o.notes ? `<div class="note"><b>Delivery notes:</b> ${esc(o.notes)}</div>` : ''}${o.custom_note ? `<div class="note cut"><b>${kind === 'customer' ? 'Your cutting instructions' : '✂ Customer’s cutting instructions'}:</b><br>${esc(o.custom_note).replace(/\n/g, '<br>')}</div>` : ''}
  ${sign}<footer>${kind === 'vendor' ? 'Thank you — Deshi Drop' : esc(set.receipt_note || 'Thank you for shopping with Deshi Drop!')}</footer></section>`;
}
const CSS = `.hide{display:none!important}*{box-sizing:border-box}body{margin:0;font:14px/1.45 -apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#111;background:#eef2ef}
.bar{position:sticky;top:0;background:#14532d;color:#fff;padding:10px 14px;display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;z-index:5}.bar label{display:flex;gap:5px;align-items:center;font-size:13px}.bar button{background:#fff;color:#14532d;border:0;border-radius:8px;padding:9px 16px;font-weight:700;font-size:14px;cursor:pointer}.bar select{padding:6px;border-radius:6px}
.copy{background:#fff;max-width:420px;margin:14px auto;padding:18px;border-radius:6px;box-shadow:0 1px 6px #0002}
header{text-align:center;border-bottom:2px dashed #999;padding-bottom:8px;margin-bottom:8px}h1{margin:0;font-size:24px;letter-spacing:.12em;color:#14532d}.tag{font-weight:700;font-size:12px}.small{font-size:12px;color:#444}
h2{text-align:center;margin:6px 0;font-size:15px;text-transform:uppercase;letter-spacing:.08em}.hello{margin:6px 0 10px;font-size:13px}
table{width:100%;border-collapse:collapse}.kv td{padding:2px 0;vertical-align:top;font-size:13px}.kv td:first-child{width:34%;color:#555}
.items{margin-top:8px}.items th{border-top:1px solid #000;border-bottom:1px solid #000;padding:4px 3px;font-size:12px;text-align:left}.items td{padding:4px 3px;border-bottom:1px dotted #bbb;font-size:13px;vertical-align:top}.r{text-align:right}.c{font-weight:700;white-space:nowrap}
.tot{margin-top:6px}.tot td{padding:2px 0}.tot .g td{border-top:2px solid #000;font-size:17px;font-weight:800;padding-top:5px}
.note{margin-top:8px;padding:6px 8px;border:1px solid #bbb;border-radius:4px;font-size:13px}.cut{border:2px solid #14532d;background:#f0faf3}
.sig{display:flex;gap:8px;margin-top:22px}.sig span{flex:1;border-top:1px solid #000;font-size:11px;padding-top:3px;text-align:center}
footer{margin-top:12px;border-top:2px dashed #999;padding-top:8px;text-align:center;font-weight:600;font-size:13px}
body.w80 .copy{max-width:302px;padding:8px;font-size:12px}body.w80 h1{font-size:19px}
@media print{body{background:#fff}.bar{display:none}.copy{box-shadow:none;margin:0 auto;border-radius:0;page-break-after:always;break-after:page;max-width:none}body.w80 .copy{width:72mm}.copy:last-child{page-break-after:auto}.hide{display:none!important}}`;
function pageHTML(o, set) {
  const c = (k, vp) => copyHTML(k, o, set, { vendorPrices: vp });
  return `<!doctype html><html><head><meta charset="utf-8"><title>Receipts ${esc(o.code)}</title><meta name="viewport" content="width=device-width,initial-scale=1"><style id="pg">@page{size:letter;margin:12mm}</style><style>${CSS}</style></head><body>
<div class="bar"><b>🖨 ${esc(o.code)}</b><label>Paper <select id="paper"><option value="letter">Regular paper (Letter)</option><option value="w80">Receipt printer (80 mm)</option></select></label>
<label><input type="checkbox" id="c-customer" checked> Customer copy</label><label><input type="checkbox" id="c-office" checked> Office copy</label><label><input type="checkbox" id="c-vendor" checked> Vendor slip</label><label><input type="checkbox" id="vp"> Show prices on vendor slip</label><button id="go">Print</button></div>
<div id="out"><div data-copy="customer">${c('customer')}</div><div data-copy="office">${c('office')}</div><div data-copy="vendor">${c('vendor', false)}</div></div>
</body></html>`;
}

/* ---------- WhatsApp messages (free: opens WhatsApp with the receipt typed in; tap Send) ---------- */
const digits = (v) => String(v || '').replace(/\D/g, '');
const waNum = (v) => { let d = digits(v); if (d.length === 10) d = '1' + d; return d; };
function waText(o, set, forOffice) {
  const items = o.order_items || [];
  const L = ['*DESHI DROP — ' + (forOffice ? 'NEW ORDER ' : 'Order ') + o.code + '*', when(o.created_at), '', '*Customer:* ' + (o.customer_name || ''), '*Phone:* ' + (o.phone || '—'), '*Deliver to:* ' + (o.address || '—'), ''];
  items.forEach((i) => L.push('• ' + i.name.replace(/\s*\(per lb\)/i, '') + ' — ' + num(i.qty) + (isLb(i) ? ' lb' : '') + ' × ' + money(i.unit_price) + ' = ' + money(i.qty * i.unit_price) + (i.item_code ? ' [' + i.item_code + ']' : '')));
  L.push('', 'Items: ' + money(o.subtotal), 'Delivery: ' + (Number(o.delivery_fee) ? money(o.delivery_fee) : 'Free'));
  if (Number(o.card_fee) > 0) L.push('Card fee: ' + money(o.card_fee));
  L.push('*TOTAL: ' + money(o.total) + '*', 'Payment: ' + payText(o));
  if (o.notes) L.push('', 'Delivery notes: ' + o.notes);
  if (o.custom_note) L.push('', '✂ Cutting instructions: ' + o.custom_note);
  L.push('', forOffice ? weekRange(o, set) : (set.receipt_note || 'Thank you for shopping with Deshi Drop!'));
  return L.join('\n');
}
async function getSettings() { const set = {}; try { must(await S.sb.from('settings').select('*')).forEach((r) => { set[r.key] = r.value; }); } catch (e) { /* defaults */ } return set; }
const findOrder = (id) => S.orders.find((x) => x.id === id) || (S.mine || []).find((x) => x.id === id) || D.__lastOrder;
ACT['o-wa-office'] = async (a) => {
  const o = findOrder(a.dataset.id), set = await getSettings(), n = waNum(set.shop_whatsapp || set.shop_phone);
  if (!n) return void toast('Add your WhatsApp number first: Settings → Shop WhatsApp number');
  window.open('https://wa.me/' + n + '?text=' + encodeURIComponent(waText(o, set, true)), '_blank', 'noopener');
};
ACT['o-wa-cust'] = async (a) => {
  const o = findOrder(a.dataset.id), set = await getSettings(), n = waNum(o.phone);
  if (!n) return void toast('This order has no phone number');
  window.open('https://wa.me/' + n + '?text=' + encodeURIComponent(waText(o, set, false)), '_blank', 'noopener');
};

/* ---------- PDF receipt + "Text receipt" (opens the phone's Messages app with a link; free with your own unlimited texting) ---------- */
const latin = (t) => String(t == null ? '' : t).replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-').replace(/[^\x20-\x7e\xa0-\xff]/g, '?');
function loadPdfLib() {
  if (window.jspdf) return Promise.resolve(window.jspdf);
  return new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = '../js/vendor/jspdf.umd.min.js?v=1'; sc.onload = () => (window.jspdf ? res(window.jspdf) : rej(new Error('PDF tool did not load'))); sc.onerror = () => rej(new Error('Could not load the PDF tool')); document.head.appendChild(sc); });
}
async function makePdf(o, set) {
  const { jsPDF } = await loadPdfLib(), doc = new jsPDF({ unit: 'pt', format: 'letter' }), W = 612, M = 48; let y = 56;
  const G = [28, 107, 60], K = [30, 40, 35], Mu = [110, 120, 115];
  const T = (txt, x, yy, o2 = {}) => { doc.setFont('helvetica', o2.b ? 'bold' : 'normal'); doc.setFontSize(o2.s || 10.5); doc.setTextColor(...(o2.c || K)); doc.text(latin(txt), x, yy, { align: o2.a || 'left', maxWidth: o2.w }); };
  doc.setFillColor(...G); doc.rect(0, 0, W, 92, 'F');
  T('DESHI DROP', M, 50, { b: 1, s: 24, c: [255, 255, 255] }); T('Halal groceries, delivered fresh' + (set.shop_phone ? '  |  ' + set.shop_phone : ''), M, 70, { s: 10.5, c: [214, 243, 226] });
  T('RECEIPT', W - M, 50, { b: 1, s: 20, c: [255, 255, 255], a: 'right' }); T('Order ' + o.code, W - M, 70, { s: 11, c: [214, 243, 226], a: 'right' });
  y = 124; T('Date', M, y, { c: Mu, s: 9 }); T('Customer', 220, y, { c: Mu, s: 9 }); T('Deliver to', 380, y, { c: Mu, s: 9 });
  T(when(o.created_at), M, y + 15, { w: 150 }); T(o.customer_name || '', 220, y + 15, { b: 1, w: 150 }); T(o.phone || '', 220, y + 29, { c: Mu, w: 150 }); doc.setFontSize(10.5); const addr = doc.splitTextToSize(latin(o.address || '-'), W - M - 380); T(addr.join('\n'), 380, y + 15);
  y = 190; doc.setFillColor(233, 246, 238); doc.rect(M, y, W - 2 * M, 24, 'F');
  T('ITEM', M + 8, y + 16, { b: 1, s: 9, c: G }); T('QTY', 340, y + 16, { b: 1, s: 9, c: G, a: 'right' }); T('PRICE', 430, y + 16, { b: 1, s: 9, c: G, a: 'right' }); T('AMOUNT', W - M - 8, y + 16, { b: 1, s: 9, c: G, a: 'right' }); y += 24;
  (o.order_items || []).forEach((i) => {
    if (y > 690) { doc.addPage(); y = 56; }
    const nm = i.name.replace(/\s*\(per lb\)/i, '') + (i.item_code ? '  [' + i.item_code + ']' : '');
    T(nm, M + 8, y + 18, { w: 270 }); T(num(i.qty) + (isLb(i) ? ' lb' : ''), 340, y + 18, { a: 'right' }); T(money(i.unit_price), 430, y + 18, { a: 'right' }); T(money(i.qty * i.unit_price), W - M - 8, y + 18, { a: 'right', b: 1 });
    doc.setDrawColor(222, 230, 225); doc.line(M, y + 28, W - M, y + 28); y += 30;
  });
  y += 12; const row = (a, b, big) => { T(a, 400, y, { s: big ? 13 : 10.5, b: big, c: big ? G : K }); T(b, W - M - 8, y, { s: big ? 13 : 10.5, b: big, a: 'right', c: big ? G : K }); y += big ? 22 : 17; };
  row('Items', money(o.subtotal)); row('Delivery', Number(o.delivery_fee) ? money(o.delivery_fee) : 'Free'); if (Number(o.card_fee) > 0) row('Card fee', money(o.card_fee)); row('TOTAL', money(o.total), true);
  y += 6; T('Payment: ' + payText(o), M, y, { b: 1 }); y += 18;
  if (o.notes) { T('Delivery notes: ' + o.notes, M, y, { w: W - 2 * M, c: Mu }); y += 18; }
  if (o.custom_note) { T('Cutting instructions: ' + o.custom_note, M, y, { w: W - 2 * M, c: Mu }); y += 18; }
  T(set.receipt_note || 'Thank you for shopping with Deshi Drop!', W / 2, 740, { a: 'center', b: 1, c: G, s: 12 }); T('www.deshillc.com', W / 2, 758, { a: 'center', c: Mu, s: 9.5 });
  return doc.output('blob');
}
const hex = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), (b) => b.toString(16).padStart(2, '0')).join('');
ACT['o-sms'] = async (a) => {
  const o = findOrder(a.dataset.id); if (!o) return toast('Order not found');
  const d = digits(o.phone), to = d.length === 10 ? '+1' + d : d.length === 11 && d[0] === '1' ? '+' + d : d ? '+' + d : '';
  if (!to) return toast('This order has no phone number');
  const old = a.textContent; a.disabled = true; a.textContent = 'Making PDF…';
  try {
    const set = await getSettings(), blob = await makePdf(o, set), path = o.code.replace(/[^A-Za-z0-9-]/g, '') + '-' + hex() + '.pdf';
    must(await S.sb.storage.from('receipts').upload(path, blob, { contentType: 'application/pdf', cacheControl: '31536000' }));
    const url = S.sb.storage.from('receipts').getPublicUrl(path).data.publicUrl;
    const body = 'Deshi Drop receipt ' + o.code + ' (total ' + money(o.total) + '). View or download your PDF: ' + url + ' - Thank you!';
    const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (mobile) { location.href = 'sms:' + to + '?&body=' + encodeURIComponent(body); toast('Messages opened — tap Send'); }
    else { try { await navigator.clipboard.writeText(body); toast('Receipt link copied. Open this page on your phone, or paste it into a text to ' + to); } catch (e) { window.prompt && 0; toast(url); } }
  } catch (e) { toast(/bucket|not found|policy|row-level/i.test(String(e.message)) ? 'Run phase15.sql in Supabase first (see UPLOAD-GUIDE)' : 'Could not make the receipt: ' + (e.message || e)); }
  a.disabled = false; a.textContent = old;
};
/* ---------- print many: route sheet + all receipts ---------- */
const SHEET_CSS = CSS + `.sheet{background:#fff;max-width:1000px;margin:14px auto;padding:18px;border-radius:6px}.sheet h1{text-align:left;font-size:20px}.sheet table{font-size:12.5px}.sheet th{border-bottom:2px solid #000;text-align:left;padding:5px 4px}.sheet td{border-bottom:1px solid #bbb;padding:6px 4px;vertical-align:top}.sheet tr{break-inside:avoid}@media print{.sheet{margin:0;max-width:none;padding:0}}`;
function openDoc(title, body) {
  const w = window.open('', '_blank'); if (!w) { toast('Please allow pop-ups for this page, then try again'); return null; }
  w.document.open(); w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><meta name="viewport" content="width=device-width,initial-scale=1"><style>@page{size:letter;margin:12mm}</style><style>${SHEET_CSS}</style></head><body><div class="bar"><b>🖨 ${esc(title)}</b><button id="go">Print</button></div>${body}</body></html>`); w.document.close();
  w.document.getElementById('go').onclick = () => w.print(); return w;
}
D.printRouteSheet = (orders) => {
  const rows = orders.slice().sort((a, b) => String(a.address || '').localeCompare(String(b.address || ''))).map((o, n) => {
    const its = (o.order_items || []).map((i) => esc(i.name.replace(/\s*\(per lb\)/i, '')) + ' ' + num(i.qty) + (isLb(i) ? 'lb' : '')).join(', ');
    return `<tr><td>${n + 1}</td><td><b>${esc(o.code)}</b></td><td><b>${esc(o.customer_name || '')}</b><br>${esc(o.phone || '')}</td><td>${esc(o.address || '')}${o.notes ? '<br><i>' + esc(o.notes) + '</i>' : ''}</td><td>${its}${o.custom_note ? '<br><b>✂ ' + esc(o.custom_note) + '</b>' : ''}</td><td class="r">${money(o.total)}</td><td>${o.pay_method === 'cod' && o.pay_status !== 'paid' ? '<b>COLLECT</b>' : 'Paid'}</td><td>☐</td></tr>`;
  }).join('');
  const cash = orders.filter((o) => o.pay_method === 'cod' && o.pay_status !== 'paid').reduce((s, o) => s + Number(o.total), 0);
  openDoc('Delivery route sheet', `<div class="sheet"><h1>DESHI DROP — Delivery route sheet</h1><div class="small">${esc(new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }))} · ${orders.length} orders · Cash to collect: <b>${money(cash)}</b></div><table style="margin-top:10px"><thead><tr><th>#</th><th>Order</th><th>Customer</th><th>Address</th><th>Items</th><th class="r">Total</th><th>Pay</th><th>Done</th></tr></thead><tbody>${rows}</tbody></table></div>`);
};
D.printManyReceipts = async (orders) => {
  const set = await getSettings();
  openDoc('Receipts (' + orders.length + ')', orders.map((o) => copyHTML('customer', o, set, {}) + copyHTML('office', o, set, {})).join(''));
};
D.receiptCopyHTML = copyHTML;
async function openReceipts(o) {
  const w = window.open('', '_blank'); if (!w) { toast('Please allow pop-ups for this page, then press Print again'); return; }
  const set = {}; try { must(await S.sb.from('settings').select('*')).forEach((r) => { set[r.key] = r.value; }); } catch (e) { /* defaults */ }
  w.document.open(); w.document.write(pageHTML(o, set)); w.document.close();
  wire(w, o, set);   // the page's own scripts would be blocked by the dashboard's security rules, so the buttons are wired from here
}
function wire(w, o, set) {
  const D2 = w.document, out = D2.getElementById('out'), vend = out.querySelector('[data-copy=vendor]'), plain = vend.innerHTML, alt = copyHTML('vendor', o, set, { vendorPrices: true });
  const sync = () => ['customer', 'office', 'vendor'].forEach((k) => out.querySelector('[data-copy=' + k + ']').classList.toggle('hide', !D2.getElementById('c-' + k).checked));
  ['customer', 'office', 'vendor'].forEach((k) => { D2.getElementById('c-' + k).onchange = sync; });
  D2.getElementById('vp').onchange = (e) => { vend.innerHTML = e.target.checked ? alt : plain; };
  D2.getElementById('paper').onchange = (e) => { const r = e.target.value === 'w80'; D2.body.classList.toggle('w80', r); D2.getElementById('pg').textContent = r ? '@page{size:80mm auto;margin:3mm}' : '@page{size:letter;margin:12mm}'; };
  D2.getElementById('go').onclick = () => { sync(); w.print(); };
}
ACT['o-print'] = (a) => { const o = S.orders.find((x) => x.id === a.dataset.id) || (S.mine || []).find((x) => x.id === a.dataset.id) || D.__lastOrder; if (o) return openReceipts(o); };
D.openReceipts = openReceipts;
D.emailReceipt = async (id, force) => {
  const { data, error } = await S.sb.functions.invoke('send-receipt', { body: { order_id: id, force: !!force } });
  if (error) { let m = error.message; try { const j = await error.context.json(); if (j && j.error) m = j.error; } catch (e) { /* keep */ } throw new Error(m); }
  return data;
};
ACT['o-email'] = async (a) => {
  a.disabled = true;
  try { const r = await D.emailReceipt(a.dataset.id, true); toast(r.sent ? 'Receipt e-mailed' : (r.note || 'Nothing to send')); const o = S.orders.find((x) => x.id === a.dataset.id); if (o) o.receipt_emailed_at = new Date().toISOString(); }
  finally { a.disabled = false; }
};
})();
