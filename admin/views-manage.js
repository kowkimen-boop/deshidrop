/* Dashboard views (admin): Products, Deals, Site text, Money, People, Settings, Activity */
(() => {
'use strict';
const D = window.__DDA, { S, $, $$, esc, money, money0, fmtDT, fmtD, photo, toast, must, fail, ACT, VIEWS, overlay, closeOv, safeUrl } = D;
const adminOnly = (fn) => async () => { if (!D.isAdmin()) { $('#view').innerHTML = '<div class="empty">Admins only.</div>'; return; } await fn(); };

/* ---------- Products ---------- */
const reloadProducts = async () => { S.products = must(await S.sb.from('products').select('*').order('sort').order('id')); };
VIEWS.products = adminOnly(async () => {
  await reloadProducts();
  $('#va').innerHTML = '<button class="btn" data-act="p-new">+ Add product</button>';
  const cats = [...new Set(S.products.map((p) => p.category).filter(Boolean))];
  $('#view').innerHTML = `<div class="row wrap" style="margin-bottom:12px"><input id="pq" placeholder="Search products…" style="max-width:280px"><span class="mute small">${S.products.length} products · click a price to change it, tick boxes to switch stock / visibility</span></div>
  <div class="card scroll"><table class="tbl"><thead><tr><th></th><th>Product</th><th>Category</th><th>Price</th><th>In stock</th><th>Visible</th><th></th></tr></thead><tbody id="pt"></tbody></table></div>`;
  const draw = () => { const q = $('#pq').value.toLowerCase(); $('#pt').innerHTML = S.products.filter((p) => !q || p.name.toLowerCase().includes(q) || (p.category || '').toLowerCase().includes(q)).map((p) => `<tr>
    <td><img class="thumb" src="${esc(photo(p))}" alt="" loading="lazy"></td><td><b>${esc(p.name)}</b><div class="mute small">${p.halal ? 'Halal · ' : ''}${esc(p.unit)}${p.tag ? ' · ' + esc(p.tag) : ''}</div></td><td>${esc(p.category || '')}<div class="mute small">${esc(p.sub || '')}</div></td>
    <td><input class="pp" data-id="${p.id}" type="number" min="0" step="0.01" value="${p.price}" style="width:96px" aria-label="Price"></td>
    <td><input type="checkbox" data-act="p-flag" data-f="in_stock" data-id="${p.id}" ${p.in_stock ? 'checked' : ''} aria-label="In stock"></td><td><input type="checkbox" data-act="p-flag" data-f="active" data-id="${p.id}" ${p.active ? 'checked' : ''} aria-label="Visible"></td>
    <td><button class="btn ghost sm" data-act="p-edit" data-id="${p.id}">Edit</button></td></tr>`).join(''); };
  $('#pq').oninput = draw; draw();
  $('#pt').addEventListener('change', async (e) => {
    try {
      if (e.target.classList.contains('pp')) { const v = Number(e.target.value); if (!(v >= 0)) throw new Error('Enter a valid price'); must(await S.sb.from('products').update({ price: v }).eq('id', e.target.dataset.id)); toast('Price saved'); }
      else if (e.target.dataset.act === 'p-flag') { must(await S.sb.from('products').update({ [e.target.dataset.f]: e.target.checked }).eq('id', e.target.dataset.id)); toast('Saved'); }
    } catch (x) { fail(x); D.go('products'); }
  });
});
const PF = [['name_bn', 'Name (Bangla)'], ['name_ar', 'Name (Arabic)'], ['category_bn', 'Category (Bangla)'], ['category_ar', 'Category (Arabic)'], ['sub', 'Sub-category (optional, e.g. Beef, Chicken, Shrimp)']];
/* free automatic translation (MyMemory). The unit part "(per lb)" is handled by a small glossary because machine translation gets it wrong. */
const GLOSS = { bn: { 'per lb': 'প্রতি পাউন্ড', 'per piece': 'প্রতি পিস', 'dozen': 'ডজন', 'bunch': 'আঁটি', '1 gal': '১ গ্যালন' }, ar: { 'per lb': 'للرطل', 'per piece': 'للحبة', 'dozen': 'دزينة', 'bunch': 'حزمة', '1 gal': '١ غالون' } };
const DIG = { bn: '০১২৩৪৫৬৭৮৯', ar: '٠١٢٣٤٥٦٧٨٩' };
async function translate(text, lang) {
  text = String(text || '').trim(); if (!text) return '';
  let unit = ''; const m = text.match(/\s*\(([^)]*)\)\s*$/); let core = text;
  if (m) { core = text.slice(0, m.index).trim(); const raw = m[1].trim(); unit = ' (' + (GLOSS[lang][raw.toLowerCase()] || raw.replace(/\d/g, (d) => DIG[lang][d]).replace(/\blb\b/gi, lang === 'bn' ? 'পাউন্ড' : 'رطل').replace(/\bkg\b/gi, lang === 'bn' ? 'কেজি' : 'كجم')) + ')'; }
  const r = await fetch('https://api.mymemory.translated.net/get?q=' + encodeURIComponent(core) + '&langpair=en|' + lang);
  const j = await r.json(); let out = j && j.responseData && j.responseData.translatedText || '';
  if (!out || /MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(out)) throw new Error('translation service busy');
  return (out.replace(/&#39;/g, "'").replace(/&quot;/g, '"') + unit).trim();
}
D.translate = translate;
let trTimer = 0;
async function autoTr(force) {
  const en = ($('#pm-name') || {}).value || ''; const st = $('#pm-trs'); if (!en.trim()) return;
  const jobs = [['name_bn', 'bn', en], ['name_ar', 'ar', en]];
  const cs = $('#pm-cat'); const catEn = cs ? (cs.value === '__new' ? ($('#pm-newcat').value || '') : cs.value) : '';
  const known = S.products.find((x) => x.category === catEn && x.category_bn);
  if (catEn) { if (known) { setK('category_bn', known.category_bn, force); setK('category_ar', known.category_ar, force); } else { jobs.push(['category_bn', 'bn', catEn], ['category_ar', 'ar', catEn]); } }
  if (st) st.textContent = 'Translating…';
  try { await Promise.all(jobs.map(async ([k, l, t]) => { const el = document.querySelector('.modal [data-k="' + k + '"]'); if (!el || (el.dataset.touched && !force)) return; el.value = await translate(t, l); })); if (st) st.textContent = 'Translated — please check the Bangla and Arabic and fix anything that looks wrong.'; }
  catch (e) { if (st) st.textContent = 'Could not translate automatically (' + e.message + '). Please type the Bangla and Arabic names.'; }
}
function setK(k, v, force) { const el = document.querySelector('.modal [data-k="' + k + '"]'); if (el && (!el.dataset.touched || force)) el.value = v || ''; }
ACT['p-new'] = () => pModal(null);
ACT['p-edit'] = (a) => pModal(S.products.find((p) => String(p.id) === a.dataset.id));
function catOpts(cur) {
  const cs = [...new Set(S.products.map((x) => x.category).filter(Boolean))]; if (cur && !cs.includes(cur)) cs.push(cur);
  return '<option value="">Choose a category…</option>' + cs.map((c) => `<option value="${esc(c)}" ${c === cur ? 'selected' : ''}>${esc(c)}</option>`).join('') + '<option value="__new">➕ New category…</option>';
}
function pModal(p) {
  const v = p || { unit: 'lb', halal: true, in_stock: true, active: true, sort: S.products.length + 1, price: 0 };
  overlay(`<div class="modal"><button class="x" data-act="close" aria-label="Close">×</button><h2>${p ? 'Edit product' : 'New product'}</h2>
  <div class="row mt"><img class="picbox" id="pm-img" src="${esc(photo(v))}" alt=""><div><label>Picture</label><input type="file" id="pm-file" accept="image/jpeg,image/png,image/webp"><div class="mute small">JPG/PNG/WebP — resized automatically. Leave empty to keep the current picture.</div></div></div>
  <div class="f mt"><div class="full"><label>Product name (English only) — this is the product's ID, so it can't be changed later</label><input id="pm-name" value="${esc(v.name || '')}" ${p ? 'disabled' : ''}></div>
  <div class="full mute small" id="pm-trs">${p ? '' : 'Type the English name — Bangla and Arabic are filled in automatically.'}</div>
  <div><label>Category</label><select id="pm-cat" data-k="category">${catOpts(v.category)}</select></div><div id="pm-newc" hidden><label>New category name (English)</label><input id="pm-newcat" maxlength="40"></div>
  <div><label>Tag</label><select data-k="tag">${['', 'Popular', 'Fresh', 'New'].map((t) => `<option value="${t}" ${(v.tag || '') === t ? 'selected' : ''}>${t || 'No tag'}</option>`).join('')}</select></div>
  ${PF.map(([k, l]) => `<div><label>${l}</label><input data-k="${k}" value="${esc(v[k] || '')}"></div>`).join('')}
  <div><label>Price ($)</label><input id="pm-price" type="number" min="0" step="0.01" value="${v.price}"></div><div><label>Unit</label><select id="pm-unit">${['lb', 'piece', 'each', 'pack'].map((u) => `<option ${v.unit === u ? 'selected' : ''}>${u}</option>`).join('')}</select></div><div><label>Minimum quantity (0 = none)</label><input id="pm-min" type="number" min="0" step="0.5" value="${v.min_qty || 0}"></div>
  <div><label>Sort order</label><input id="pm-sort" type="number" value="${v.sort || 0}"></div><div><label>Code letter (B = beef → BW23)</label><input data-k="code_letter" maxlength="3" value="${esc(v.code_letter || '')}" placeholder="auto"></div></div>
  <div class="row wrap mt"><label class="chk"><input type="checkbox" id="pm-halal" ${v.halal ? 'checked' : ''}> Halal</label><label class="chk"><input type="checkbox" id="pm-stock" ${v.in_stock ? 'checked' : ''}> In stock</label><label class="chk"><input type="checkbox" id="pm-active" ${v.active ? 'checked' : ''}> Visible on website</label></div>
  <div class="row mt">${p ? `<button class="btn red ghost" data-act="p-del" data-id="${p.id}">Delete</button>` : ''}<span class="grow"></span><button class="btn" data-act="p-save" data-id="${p ? p.id : ''}">Save</button></div></div>`, 'c');
  const nm = $('#pm-name'), cat = $('#pm-cat');
  $$('.modal [data-k]').forEach((i) => { if (/^(name_|category_)/.test(i.dataset.k)) i.addEventListener('input', () => { i.dataset.touched = '1'; }); });
  if (!p) nm.addEventListener('input', () => { clearTimeout(trTimer); trTimer = setTimeout(() => autoTr(false), 700); });
  cat.addEventListener('change', () => { $('#pm-newc').hidden = cat.value !== '__new'; if (cat.value !== '__new') autoTr(false); });
  $('#pm-newcat').addEventListener('input', () => { clearTimeout(trTimer); trTimer = setTimeout(() => autoTr(false), 700); });
  $('#pm-file').onchange = (e) => { const f = e.target.files[0]; if (f) $('#pm-img').src = URL.createObjectURL(f); };
}
function resizeImg(file, max = 900) {
  return new Promise((res, rej) => { const img = new Image(); img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); c.toBlob((b) => b ? res(b) : rej(new Error('Could not read the image')), 'image/jpeg', 0.86); }; img.onerror = () => rej(new Error('That file is not a usable image')); img.src = URL.createObjectURL(file); });
}
async function uploadPic(file, folder) {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 12e6) throw new Error('Use a JPG, PNG or WebP image under 12 MB');
  const blob = await resizeImg(file), path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`;
  must(await S.sb.storage.from('media').upload(path, blob, { contentType: 'image/jpeg', cacheControl: '31536000' }));
  return S.sb.storage.from('media').getPublicUrl(path).data.publicUrl;
}
D.uploadPic = uploadPic;
ACT['p-save'] = async (a) => {
  const id = a.dataset.id, row = {}; $$('.modal [data-k]').forEach((i) => { row[i.dataset.k] = i.value.trim() || null; });
  Object.assign(row, { price: Number($('#pm-price').value), unit: $('#pm-unit').value, min_qty: Math.max(0, Number($('#pm-min').value) || 0), sort: Number($('#pm-sort').value) || 0, halal: $('#pm-halal').checked, in_stock: $('#pm-stock').checked, active: $('#pm-active').checked });
  if (row.code_letter) row.code_letter = row.code_letter.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3) || null;
  if (row.category === '__new') { row.category = ($('#pm-newcat').value || '').trim() || null; }
  if (!row.category) throw new Error('Choose a category');
  if (!(row.price >= 0)) throw new Error('Enter a valid price');
  if (!id) { row.name = $('#pm-name').value.trim(); if (!row.name) throw new Error('Name is required'); }
  a.disabled = true;
  try {
    const f = $('#pm-file').files[0]; if (f) row.image_url = await uploadPic(f, 'products');
    if (id) must(await S.sb.from('products').update(row).eq('id', id)); else must(await S.sb.from('products').insert(row));
    toast('Saved — the website shows it right away'); closeOv(); D.go('products');
  } finally { a.disabled = false; }
};
ACT['p-del'] = async (a) => { if (!confirm('Delete this product? Old orders keep their lines.')) return; must(await S.sb.from('products').delete().eq('id', a.dataset.id)); toast('Deleted'); closeOv(); D.go('products'); };

/* ---------- Deals ---------- */
VIEWS.deals = adminOnly(async () => {
  await reloadProducts();
  const [d, st] = await Promise.all([S.sb.from('deals').select('*').order('sort').order('id'), S.sb.from('settings').select('*').eq('key', 'deals_page_size').maybeSingle()]);
  const deals = must(d), ps = Number(must(st)?.value) || 4, name = (id) => S.products.find((p) => p.id === id)?.name || '(deleted)';
  const live = (x) => x.active && (!x.starts_at || new Date(x.starts_at) <= new Date()) && (!x.ends_at || new Date(x.ends_at) > new Date());
  const shown = deals.filter(live), pages = Math.max(1, Math.ceil(shown.length / ps));
  $('#view').innerHTML = `<div class="grid g-main"><div class="card scroll"><h3>Deal list <span class="mute small">(top = first on the website)</span></h3><table class="tbl"><thead><tr><th></th><th>Product</th><th>Off</th><th>Starts</th><th>Ends</th><th>On</th><th></th></tr></thead><tbody>
  ${deals.map((x, i) => `<tr><td><button class="btn ghost sm" data-act="d-mv" data-id="${x.id}" data-dir="-1" ${i === 0 ? 'disabled' : ''} aria-label="Move up">↑</button> <button class="btn ghost sm" data-act="d-mv" data-id="${x.id}" data-dir="1" ${i === deals.length - 1 ? 'disabled' : ''} aria-label="Move down">↓</button></td>
    <td><b>${esc(name(x.product_id))}</b>${live(x) ? '' : ' <span class="pill s-cancelled">not live</span>'}</td><td>-${x.pct}%</td><td class="small">${x.starts_at ? fmtD(x.starts_at) : '—'}</td><td class="small">${x.ends_at ? fmtD(x.ends_at) : '—'}</td>
    <td><input type="checkbox" data-act="d-flag" data-id="${x.id}" ${x.active ? 'checked' : ''} aria-label="Active"></td><td><button class="btn ghost sm red" data-act="d-del" data-id="${x.id}">✕</button></td></tr>`).join('') || '<tr><td colspan="7" class="empty">No deals yet</td></tr>'}</tbody></table></div>
  <div class="grid" style="align-content:start"><div class="card"><h3>Add a deal</h3><div class="f"><div class="full"><label>Product</label><select id="dn-p">${S.products.map((p) => `<option value="${p.id}">${esc(p.name)} (${money(p.price)})</option>`).join('')}</select></div>
  <div><label>% off</label><input id="dn-pct" type="number" min="1" max="90" value="20"></div><div></div><div><label>Starts (optional)</label><input id="dn-s" type="date"></div><div><label>Ends (optional)</label><input id="dn-e" type="date"></div></div><button class="btn mt" data-act="d-add">Add deal</button></div>
  <div class="card"><h3>Page layout</h3><label>Products per page on the website</label><div class="row"><input id="dn-ps" type="number" min="1" max="24" value="${ps}" style="width:90px"><button class="btn sm" data-act="d-ps">Save</button></div>
  <p class="mute small">${shown.length} live deal(s) → <b>${pages}</b> page(s). The last page holds the remaining ${shown.length - (pages - 1) * ps || 0}.</p></div></div></div>`;
  const pr = await S.sb.from('promos').select('*').order('id');
  if (!pr.error) $('#view').insertAdjacentHTML('beforeend', `<div class="card mt scroll"><h3>Free-item offers <span class="mute small">(like “Buy 5, get 1 free” — added to the order automatically; the customer pays only for the bought items)</span></h3><table class="tbl"><thead><tr><th>Offer</th><th>Rule</th><th>Free qty</th><th>Ends</th><th>On</th><th></th></tr></thead><tbody>
    ${pr.data.map((x) => `<tr><td><b>${esc(x.title || x.kind)}</b></td><td class="small">${x.kind === 'buy_get' ? `Buy ${x.buy_qty} of ${esc(name(x.product_id))} → ${x.free_qty} free` : `${x.min_lb}+ lb → ${x.free_qty} × ${esc(name(x.free_product_id))} free`}</td>
    <td><input type="number" min="1" max="99" value="${x.free_qty}" style="width:70px" data-chg="pm-qty" data-id="${x.id}"></td>
    <td><input type="date" value="${x.ends_at ? new Date(x.ends_at).toISOString().slice(0, 10) : ''}" data-chg="pm-end" data-id="${x.id}"></td>
    <td><input type="checkbox" data-act="pm-on" data-id="${x.id}" ${x.active ? 'checked' : ''} aria-label="On"></td><td><button class="btn ghost sm red" data-act="pm-del" data-id="${x.id}">✕</button></td></tr>`).join('') || '<tr><td colspan="6" class="empty">No offers yet</td></tr>'}</tbody></table>
    <h3 class="mt">Add an offer</h3><div class="f"><div><label>Type</label><select id="pn-k"><option value="buy_get">Buy N, get some free (same product)</option><option value="free_item">Free item when the order has X lb or more</option></select></div>
    <div><label>Name shown to you</label><input id="pn-t" maxlength="80" placeholder="Buy 5 get 1 free"></div>
    <div id="pn-a"><label>Product they buy (Buy N type)</label><select id="pn-p">${S.products.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select></div>
    <div><label>Buy this many (Buy N type)</label><input id="pn-b" type="number" min="1" value="5"></div>
    <div><label>Minimum lb in the order (Free item type)</label><input id="pn-m" type="number" min="1" value="100"></div>
    <div><label>Free product (Free item type — leave the same as above for Buy N)</label><select id="pn-f">${S.products.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select></div>
    <div><label>How many free</label><input id="pn-q" type="number" min="1" max="99" value="1"></div><div><label>Ends (optional)</label><input id="pn-e" type="date"></div></div>
    <button class="btn mt" data-act="pm-add">Add offer</button>
    <p class="mute small">Clear an end date for an offer that never expires. Turn the tick off to pause an offer without deleting it.</p></div>`);
});
ACT['pm-add'] = async () => {
  const k = $('#pn-k').value, q = Math.max(1, Math.min(99, Math.round(Number($('#pn-q').value)) || 1)), e = $('#pn-e').value, t = $('#pn-t').value.trim() || (k === 'buy_get' ? 'Buy N get free' : 'Free item offer');
  const row = { kind: k, title: t, free_qty: q, ends_at: e ? new Date(e + 'T23:59:59').toISOString() : null };
  if (k === 'buy_get') { row.product_id = Number($('#pn-p').value); row.free_product_id = Number($('#pn-p').value); row.buy_qty = Math.max(1, Math.round(Number($('#pn-b').value)) || 1); }
  else { row.free_product_id = Number($('#pn-f').value); row.min_lb = Math.max(1, Number($('#pn-m').value) || 100); }
  must(await S.sb.from('promos').insert(row)); toast('Offer added — it works on the website right away'); D.go('deals');
};
ACT['pm-del'] = async (a) => { if (!confirm('Delete this offer?')) return; must(await S.sb.from('promos').delete().eq('id', a.dataset.id)); D.go('deals'); };
ACT['pm-on'] = async (a) => { must(await S.sb.from('promos').update({ active: a.checked }).eq('id', a.dataset.id)); toast('Saved'); };
ACT['pm-qty'] = async (a) => { const n = Math.max(1, Math.min(99, Math.round(Number(a.value)) || 1)); must(await S.sb.from('promos').update({ free_qty: n }).eq('id', a.dataset.id)); toast('Saved'); };
ACT['pm-end'] = async (a) => { must(await S.sb.from('promos').update({ ends_at: a.value ? new Date(a.value + 'T23:59:59').toISOString() : null }).eq('id', a.dataset.id)); toast('Saved'); };
ACT['d-add'] = async () => { const e = $('#dn-e').value, s = $('#dn-s').value;
  must(await S.sb.from('deals').insert({ product_id: Number($('#dn-p').value), pct: Number($('#dn-pct').value), starts_at: s ? new Date(s + 'T00:00:00').toISOString() : null, ends_at: e ? new Date(e + 'T23:59:59').toISOString() : null, sort: 999 })); toast('Deal added'); D.go('deals'); };
ACT['d-flag'] = async (a) => { must(await S.sb.from('deals').update({ active: a.checked }).eq('id', a.dataset.id)); toast('Saved'); D.go('deals'); };
ACT['d-del'] = async (a) => { if (!confirm('Remove this deal?')) return; must(await S.sb.from('deals').delete().eq('id', a.dataset.id)); D.go('deals'); };
ACT['d-ps'] = async () => { const n = Math.max(1, Math.min(24, Number($('#dn-ps').value) || 4)); must(await S.sb.from('settings').upsert({ key: 'deals_page_size', value: n })); toast('Saved'); D.go('deals'); };
ACT['d-mv'] = async (a) => {
  const rows = must(await S.sb.from('deals').select('id').order('sort').order('id')).map((r) => r.id), i = rows.indexOf(Number(a.dataset.id)), j = i + Number(a.dataset.dir);
  if (i < 0 || j < 0 || j >= rows.length) return; [rows[i], rows[j]] = [rows[j], rows[i]];
  for (let k = 0; k < rows.length; k++) must(await S.sb.from('deals').update({ sort: k + 1 }).eq('id', rows[k])); D.go('deals');
};

/* ---------- Site text ---------- */
VIEWS.content = adminOnly(async () => {
  const rows = must(await S.sb.from('site_content').select('*').order('key')); S.content = rows;
  $('#view').innerHTML = `<div class="card"><p class="mute" style="margin-top:0">Change any wording on the website in English, Bangla and Arabic. Changes appear for visitors on their next page load. Leave a language empty to keep the built-in text.</p>
  <input id="cq" placeholder="Search text or key…" style="max-width:320px;margin-bottom:12px"><div id="cl"></div></div>`;
  const draw = () => { const q = $('#cq').value.toLowerCase(); $('#cl').innerHTML = rows.filter((r) => !q || r.key.toLowerCase().includes(q) || [r.en, r.bn, r.ar].some((x) => (x || '').toLowerCase().includes(q))).slice(0, 80).map((r) => `<div class="card" style="box-shadow:none;border:1px solid var(--line);margin-bottom:10px" data-key="${esc(r.key)}"><div class="row sp"><code class="small mute">${esc(r.key)}</code><button class="btn sm" data-act="c-save">Save</button></div>
    <div class="f mt">${['en', 'bn', 'ar'].map((l) => `<div><label>${{ en: 'English', bn: 'বাংলা', ar: 'العربية' }[l]}</label><textarea rows="2" data-l="${l}" ${l === 'ar' ? 'dir="rtl"' : ''}>${esc(r[l] || '')}</textarea></div>`).join('')}</div></div>`).join('') || '<div class="empty">Nothing found</div>'; };
  $('#cq').oninput = draw; draw();
});
ACT['c-save'] = async (a) => { const card = a.closest('[data-key]'), row = { key: card.dataset.key }; $$('[data-l]', card).forEach((t) => { row[t.dataset.l] = t.value.trim() || null; }); must(await S.sb.from('site_content').upsert(row)); toast('Text saved'); };

/* ---------- Money ---------- */
const CATS = ['Inventory / stock purchase', 'Delivery & fuel', 'Packaging', 'Rent', 'Marketing', 'Salary / driver pay', 'Equipment', 'Website & software', 'Other'];
VIEWS.money = adminOnly(async () => {
  const rows = must(await S.sb.from('expenses').select('*').order('spent_on', { ascending: false }).order('id', { ascending: false }).limit(500)); S.exp = rows;
  const ord = must(await S.sb.from('orders').select('total,created_at,status').neq('status', 'cancelled').gte('created_at', new Date(Date.now() - 190 * 864e5).toISOString()).limit(5000));
  $('#va').innerHTML = '<button class="btn ghost sm" data-act="csv-exp">⬇ Export CSV</button>';
  const months = [], now = new Date(); for (let i = 5; i >= 0; i--) { const d = new Date(now.getFullYear(), now.getMonth() - i, 1); months.push({ k: d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'), l: d.toLocaleDateString('en-US', { month: 'short' }), s: 0, e: 0, i: 0 }); }
  const mk = (t) => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
  ord.forEach((o) => { const m = months.find((x) => x.k === mk(o.created_at)); if (m) m.s += Number(o.total); });
  rows.forEach((r) => { const m = months.find((x) => x.k === r.spent_on.slice(0, 7)); if (m) m[r.kind === 'expense' ? 'e' : 'i'] += Number(r.amount); });
  const totE = rows.filter((r) => r.kind === 'expense').reduce((s, r) => s + Number(r.amount), 0), totI = rows.filter((r) => r.kind === 'investment').reduce((s, r) => s + Number(r.amount), 0);
  const byCat = {}; rows.filter((r) => r.kind === 'expense').forEach((r) => { byCat[r.category || 'Other'] = (byCat[r.category || 'Other'] || 0) + Number(r.amount); });
  $('#view').innerHTML = `<div class="grid g3"><div class="card kpi"><div class="l">Expenses (all time)</div><div class="v">${money0(totE)}</div></div><div class="card kpi"><div class="l">Investment (all time)</div><div class="v">${money0(totI)}</div></div>
  <div class="card kpi"><div class="l">Sales − expenses − investment (6 mo)</div><div class="v ${months.reduce((s, m) => s + m.s - m.e - m.i, 0) >= 0 ? 'up' : 'dn'}">${money0(months.reduce((s, m) => s + m.s - m.e - m.i, 0))}</div></div></div>
  <div class="grid g-main mt"><div class="card"><h3>Sales vs expenses vs investment</h3>${D.charts.barLine(months.map((m) => m.l), months.map((m) => m.s), months.map((m) => m.e), { label: 'monthly', lineName: 'expenses' })}
  <div class="legend"><span><i style="background:var(--brand)"></i>Sales</span><span><i style="background:var(--red)"></i>Expenses</span><span class="mute">Investment this month: ${money0(months[5].i)}</span></div></div>
  <div class="card"><h3>Where money goes</h3>${D.charts.hbars(Object.entries(byCat).sort((a, b) => b[1] - a[1]).map(([l, v]) => ({ l, v })), money0)}</div></div>
  <div class="grid g-main mt"><div class="card scroll"><h3>Entries</h3><table class="tbl"><thead><tr><th>Date</th><th>Type</th><th>Category</th><th>Note</th><th class="right">Amount</th><th></th></tr></thead><tbody>${rows.map((r) => `<tr><td>${fmtD(r.spent_on + 'T12:00:00')}</td><td><span class="pill ${r.kind === 'investment' ? 's-confirmed' : 's-new'}">${r.kind}</span></td><td>${esc(r.category || '')}</td><td class="mute">${esc(r.note || '')}</td><td class="right"><b>${money(r.amount)}</b></td><td><button class="btn ghost sm red" data-act="e-del" data-id="${r.id}">✕</button></td></tr>`).join('') || '<tr><td colspan="6" class="empty">Nothing recorded yet — add your first expense →</td></tr>'}</tbody></table></div>
  <div class="card" style="align-self:start"><h3>Add entry</h3><div class="f"><div><label>Type</label><select id="ex-k"><option value="expense">Expense</option><option value="investment">Investment</option></select></div><div><label>Date</label><input id="ex-d" type="date" value="${new Date().toLocaleDateString('en-CA')}"></div>
  <div><label>Category</label><select id="ex-c">${CATS.map((c) => `<option>${c}</option>`).join('')}</select></div><div><label>Amount ($)</label><input id="ex-a" type="number" min="0" step="0.01"></div><div class="full"><label>Note</label><input id="ex-n"></div></div><button class="btn mt" data-act="e-add">Save entry</button></div></div>`;
});
ACT['e-add'] = async () => { const amt = Number($('#ex-a').value); if (!(amt > 0)) throw new Error('Enter an amount'); must(await S.sb.from('expenses').insert({ kind: $('#ex-k').value, spent_on: $('#ex-d').value, category: $('#ex-c').value, amount: amt, note: $('#ex-n').value.trim() || null, created_by: S.me.id })); toast('Saved'); D.go('money'); };
ACT['e-del'] = async (a) => { if (!confirm('Delete this entry?')) return; must(await S.sb.from('expenses').delete().eq('id', a.dataset.id)); D.go('money'); };
ACT['csv-exp'] = () => D.downloadCSV('expenses.csv', ['Date', 'Type', 'Category', 'Amount', 'Note'], (S.exp || []).map((r) => [r.spent_on, r.kind, r.category, r.amount, r.note]));

/* ---------- People ---------- */
VIEWS.people = adminOnly(async () => {
  const rows = must(await S.sb.rpc('admin_users')); S.people = rows;
  $('#va').innerHTML = '<button class="btn" data-act="u-new">+ Add user</button>';
  $('#view').innerHTML = `<div class="card"><div class="row wrap" style="margin-bottom:12px"><input id="uq" placeholder="Search name, email, phone…" style="max-width:300px"><span class="grow"></span>
  <input id="ur-e" type="email" placeholder="Email of an existing account" style="max-width:240px"><select id="ur-r" style="width:auto"><option>staff</option><option>driver</option><option>admin</option><option>customer</option></select><button class="btn sm" data-act="u-role">Set role</button></div>
  <div class="scroll"><table class="tbl"><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Orders</th><th>Spent</th><th>Joined</th><th>Active</th><th></th></tr></thead><tbody id="ut"></tbody></table></div>
  <p class="mute small">Use <b>+ Add user</b> to create a staff, driver or admin account yourself (you choose a first password and give it to them). Or let them sign up on the website and use <b>Set role</b>. You cannot change your own role.</p></div>`;
  const draw = () => { const q = $('#uq').value.toLowerCase(); $('#ut').innerHTML = rows.filter((u) => !q || [u.full_name, u.email, u.phone].some((x) => (x || '').toLowerCase().includes(q))).map((u) => `<tr><td><b>${esc(u.full_name || '—')}</b><div class="mute small">${esc(u.address || '')}</div></td><td>${esc(u.email || '')}</td><td>${esc(u.phone || '')}</td>
    <td><span class="pill ${u.role === 'customer' ? '' : 's-confirmed'}">${u.role}</span></td><td>${u.orders}</td><td>${money(u.spent)}</td><td class="small">${fmtD(u.created_at)}</td><td><input type="checkbox" data-act="u-active" data-id="${u.id}" ${u.active ? 'checked' : ''} ${u.id === S.me.id ? 'disabled' : ''} aria-label="Active"></td><td><button class="btn ghost sm" data-act="u-pw" data-id="${u.id}" data-n="${esc(u.full_name || u.email || '')}">Password</button></td></tr>`).join(''); };
  $('#uq').oninput = draw; draw();
});
ACT['u-role'] = async () => { const r = must(await S.sb.rpc('admin_set_role', { p_email: $('#ur-e').value, p_role: $('#ur-r').value })); toast(`${r.email} is now ${r.role}`); D.go('people'); };
ACT['u-active'] = async (a) => { must(await S.sb.from('profiles').update({ active: a.checked }).eq('id', a.dataset.id)); toast(a.checked ? 'Account enabled' : 'Account blocked'); };

/* ---------- Settings ---------- */
const SET = [['min_order_lb', 'Minimum order (lb)', 'number', 10, 'Applies only when the cart has beef, chicken, lamb or goat sold by the pound — together they must reach this many lb. Chicken Hard pieces, fish and other items have no minimum. 0 = no minimum.'], ['qty_quick_on', 'Quick-add buttons (+5 +10 +25) on products and in the cart', 'bool', true, 'Lets customers add a big amount with one tap. They can also type the quantity.'], ['qty_quick_1', '— quick-add button 1 (lb/units)', 'number', 5, '0 hides this button.'], ['qty_quick_2', '— quick-add button 2', 'number', 10, '0 hides this button.'], ['qty_quick_3', '— quick-add button 3', 'number', 25, '0 hides this button.'], ['card_small_below', 'Small card order limit ($)', 'number', 50, 'Card orders under this amount (items + delivery) get a small fee. Orders at or above it pay nothing extra.'], ['card_small_pct', 'Small card order fee (% of the limit)', 'number', 2.5, '2.5 on a $50 limit = $1.25. Set 0 to switch the fee off.'], ['delivery_fee', 'Flat delivery fee ($) — backup only', 'number', 10, 'Used only if the distance-based fees in Dashboard → Delivery are missing.'], ['free_delivery_lb', 'Free delivery from (lb)', 'number', 100, 'Orders with this many lb or more get free delivery.'], ['first_order_free', 'First order delivery is free', 'bool', true, 'For new customers.'], ['deals_page_size', 'Deals per page', 'number', 4, 'How many deal cards show per page on the website.'], ['card_enabled', 'Accept card payments (Stripe)', 'bool', false, 'Turn ON only after Stripe is connected (see STRIPE-SETUP.md). Customers can then choose card at checkout.'], ['card_hold_buffer_pct', 'Card hold: extra % above the order total', 'number', 15, 'Covers weight differences. The card is charged only the exact final amount; the rest is released.'], ['cod_enabled', 'Allow cash on delivery', 'bool', false, 'OFF = customers must pay by card (turn card payments ON first, or nobody can order).'], ['products_per_page', 'Products per page', 'number', 10, 'How many products show on each page of the shop (most popular first).'], ['sticky_menu', 'Keep the category menu (All, Meat, Fish…) pinned while shopping', 'bool', true, 'The menu stays at the top of the screen only while the customer is in the product section.'],
  ['anim_enabled', 'Slideshow button animations', 'bool', true, 'A short animation (fish swimming, animals walking…) plays before the page scrolls to the products.'], ['anim_meat', '— animation for Meat (chicken, desi bull, goat)', 'bool', true, ''], ['anim_fish', '— animation for Fish (swimming fish)', 'bool', true, ''], ['anim_grocery', '— animation for Grocery (rice, milk, eggs)', 'bool', true, ''], ['anim_produce', '— animation for Fresh produce (tomato, carrot, spinach)', 'bool', true, ''],
  ['max_orders_per_hour', 'Max orders per customer per hour', 'number', 8, 'Spam protection.'], ['week1_monday', 'Week 1 starts on (a Monday)', 'date', '2026-07-06', 'Item codes like BW23 count weeks from this Monday. Week 23 = the week of Dec 7, 2026. Change only if you want to restart the count.'], ['shop_phone', 'Shop phone (printed on receipts)', 'text', '', 'Optional.'], ['shop_whatsapp', 'Shop WhatsApp number (orders are sent here)', 'text', '', 'With country code, e.g. +1 947 376 4749. Shown to customers as a “Send my order to WhatsApp” button, and used by the dashboard’s WhatsApp buttons.'], ['receipt_note', 'Thank-you note on receipts', 'text', 'Thank you for shopping with Deshi Drop! Fresh, zabiha halal, from store to door.', 'Printed at the bottom of the customer receipt.'], ['receipt_email_on', 'E-mail every new order receipt to the shop', 'bool', true, 'Sends to deshidrop.info@gmail.com with the subject starting [TodaySale] (needs the send-receipt function, see UPLOAD-GUIDE).']];
VIEWS.settings = adminOnly(async () => {
  const cur = {}; must(await S.sb.from('settings').select('*')).forEach((r) => { cur[r.key] = r.value; });
  $('#view').innerHTML = `<div class="card" style="max-width:640px"><div class="f">${SET.map(([k, l, t, d, h]) => t === 'bool' ? `<div class="full"><label class="chk"><input type="checkbox" data-s="${k}" ${(cur[k] ?? d) ? 'checked' : ''}> ${l}</label><div class="mute small">${h}</div></div>` : `<div class="${t === 'text' ? 'full' : ''}"><label>${l}</label><input data-s="${k}" type="${t === 'number' ? 'number' : t}" ${t === 'number' ? 'step="0.01"' : ''} value="${esc(cur[k] ?? d)}"><div class="mute small">${h}</div></div>`).join('')}</div><button class="btn mt" data-act="s-save">Save settings</button>
  <p class="mute small">Note: some checkout sentences on the website still say “from $9.99”; the amount actually charged always follows this page.</p></div>`;
});
ACT['s-save'] = async () => { const rows = $$('[data-s]').map((i) => ({ key: i.dataset.s, value: i.type === 'checkbox' ? i.checked : (i.type === 'number' ? Number(i.value) : i.value.trim()) })); must(await S.sb.from('settings').upsert(rows)); toast('Settings saved'); };

/* ---------- Activity (plain language, grouped by day) ---------- */
const ACT_SETTING = Object.fromEntries(SET.map((s) => [s[0], s[1].replace(/\s*\(\$\)/, '')]));
Object.assign(ACT_SETTING, { carousel: 'Homepage slideshow', cod_enabled: 'Cash on delivery', sticky_menu: 'Sticky category menu', qty_quick_on: 'Quick-add buttons', qty_quick_1: 'Quick-add button 1', qty_quick_2: 'Quick-add button 2', qty_quick_3: 'Quick-add button 3', card_small_below: 'Small card order limit', card_small_pct: 'Small card order fee %', week1_monday: 'Start date of Week 1', shop_timezone: 'Shop time zone', shop_phone: 'Shop phone', receipt_note: 'Receipt thank-you note', receipt_email_on: 'E-mail receipts', site_images: 'Site pictures' });
const ACT_MONEY = ['delivery_fee', 'card_small_below'];
const ACT_FIELD = { name: 'name', name_bn: 'Bangla name', name_ar: 'Arabic name', category: 'category', sub: 'type', unit: 'unit', tag: 'tag', icon: 'icon', halal: 'halal label', sort: 'position', min_qty: 'minimum order', code_letter: 'code letter', description: 'description', pct: 'discount %', label: 'label' };
const cap = (s) => { s = String(s ?? '').replace(/_/g, ' '); return s.charAt(0).toUpperCase() + s.slice(1); };
const q = (s) => '“' + s + '”';
const onoff = (v) => (v ? 'ON' : 'OFF');
const plainVal = (k, v) => {
  if (v === null || v === undefined || v === '') return 'empty';
  if (v === true || v === false) return onoff(v);
  if (typeof v === 'number') return ACT_MONEY.includes(k) || k === 'price' ? money(v) : String(v);
  if (typeof v === 'object') return 'new settings';
  const s = String(v); return s.length > 60 ? s.slice(0, 57) + '…' : s;
};
function describeAudit(r, names) {
  const d = r.detail || {}, n = d.new || {}, o = d.old || {}, t = r.table_name, a = r.action;
  const nm = (src) => src.name || names[t + ':' + r.row_id] || '';
  if (a === 'set_role') return ['🔑', `${d.email || 'A user'} was given the role “${cap(d.role)}”.`];
  if (t === 'orders') {
    const code = n.code || o.code || names['orders:' + r.row_id] || 'an order';
    if (a === 'insert') return ['🧾', `New order ${code} was created${n.customer_name ? ' for ' + n.customer_name : ''}${n.total != null ? ' (' + money(n.total) + ')' : ''}.`];
    if (a === 'delete') return ['🗑️', `Order ${code} was deleted.`];
    const out = [];
    if ('status' in n) out.push(`Order ${code} moved from ${q(cap(o.status))} to ${q(cap(n.status))}.`);
    if ('pay_status' in n) out.push(`Payment for order ${code} changed from ${q(cap(o.pay_status))} to ${q(cap(n.pay_status))}.`);
    if ('driver_id' in n) out.push(n.driver_id ? `A driver was assigned to order ${code}.` : `The driver was removed from order ${code}.`);
    if ('total' in n) out.push(`Total of order ${code} changed from ${money(o.total)} to ${money(n.total)}.`);
    if ('receipt_emailed_at' in n) out.push(`Receipt for order ${code} was e-mailed.`);
    if (!out.length) out.push(`Order ${code} was updated.`);
    return ['🧾', out.join(' ')];
  }
  if (t === 'products') {
    const p = q(nm(n) || nm(o) || 'a product');
    if (a === 'insert') return ['➕', `New product added: ${p}${n.price != null ? ' at ' + money(n.price) : ''}.`];
    if (a === 'delete') return ['🗑️', `Product ${p} was deleted.`];
    const out = [];
    Object.keys(n).forEach((k) => {
      if (k === 'price') out.push(`Price of ${p} changed from ${money(o.price)} to ${money(n.price)}.`);
      else if (k === 'in_stock') out.push(n.in_stock ? `${p} is back in stock.` : `${p} was marked out of stock.`);
      else if (k === 'active') out.push(n.active ? `${p} is now shown on the website.` : `${p} was hidden from the website.`);
      else if (k === 'sort') out.push(`${p} was moved in the product list.`);
      else if (k === 'image_url' || k === 'photo_key') out.push(`The picture of ${p} was changed.`);
      else if (k === 'min_qty') out.push(Number(n.min_qty) > 0 ? `Minimum order of ${p} set to ${n.min_qty}.` : `Minimum order of ${p} was removed.`);
      else out.push(`The ${ACT_FIELD[k] || cap(k).toLowerCase()} of ${p} changed from ${q(plainVal(k, o[k]))} to ${q(plainVal(k, n[k]))}.`);
    });
    return ['📦', out.join(' ') || `${p} was updated.`];
  }
  if (t === 'deals') {
    const p = q(names['deals:' + r.row_id] || 'a deal');
    if (a === 'insert') return ['🏷️', `A new deal was added${n.pct ? ' (' + n.pct + '% off)' : ''}.`];
    if (a === 'delete') return ['🗑️', 'A deal was deleted.'];
    const out = [];
    Object.keys(n).forEach((k) => {
      if (k === 'sort') out.push(`The order of the deals was changed (${p} moved).`);
      else if (k === 'active') out.push(n.active ? `Deal ${p} was turned on.` : `Deal ${p} was turned off.`);
      else if (k === 'pct') out.push(`Discount of deal ${p} changed from ${o.pct}% to ${n.pct}%.`);
      else if (k === 'starts_at' || k === 'ends_at') out.push(`The ${k === 'starts_at' ? 'start' : 'end'} date of deal ${p} was changed.`);
      else out.push(`Deal ${p}: ${ACT_FIELD[k] || cap(k).toLowerCase()} was changed.`);
    });
    return ['🏷️', out.join(' ') || `Deal ${p} was updated.`];
  }
  if (t === 'settings') {
    const k = r.row_id || n.key || o.key, lab = q(ACT_SETTING[k] || cap(k));
    if (a === 'delete') return ['⚙️', `Setting ${lab} was removed.`];
    const nv = n.value, ov = o.value;
    if (nv !== null && typeof nv === 'object') return ['⚙️', `${ACT_SETTING[k] || cap(k)} was edited.`];
    if (a === 'insert') return ['⚙️', `Setting ${lab} was set to ${plainVal(k, nv)}.`];
    if (typeof nv === 'boolean') return ['⚙️', `${ACT_SETTING[k] || cap(k)} was turned ${onoff(nv)}.`];
    return ['⚙️', `Setting ${lab} changed from ${plainVal(k, ov)} to ${plainVal(k, nv)}.`];
  }
  if (t === 'site_content') {
    const k = r.row_id || n.key || o.key;
    return ['✏️', a === 'delete' ? `Website text ${q(k)} was reset to the default.` : `Website text ${q(k)} was ${a === 'insert' ? 'added' : 'edited'}.`];
  }
  return ['📝', `${cap(a)} in ${cap(t || 'the system')}.`];
}
VIEWS.activity = adminOnly(async () => {
  const rows = must(await S.sb.from('audit_log').select('*').order('at', { ascending: false }).limit(200)), who = {}, names = {};
  must(await S.sb.from('profiles').select('id,full_name').in('role', ['admin', 'staff', 'driver'])).forEach((p) => { who[p.id] = p.full_name || ''; });
  const ids = (tb) => [...new Set(rows.filter((r) => r.table_name === tb && r.row_id).map((r) => r.row_id))].slice(0, 150);
  try {
    const pi = ids('products'); if (pi.length) must(await S.sb.from('products').select('id,name').in('id', pi)).forEach((p) => { names['products:' + p.id] = p.name; });
    const oi = ids('orders'); if (oi.length) must(await S.sb.from('orders').select('id,code').in('id', oi)).forEach((o) => { names['orders:' + o.id] = o.code; });
    const di = ids('deals'); if (di.length) {
      const dl = must(await S.sb.from('deals').select('id,product_id').in('id', di)), pids = [...new Set(dl.map((x) => x.product_id).filter(Boolean))];
      const pm = {}; if (pids.length) must(await S.sb.from('products').select('id,name').in('id', pids)).forEach((p) => { pm[p.id] = p.name; });
      dl.forEach((x) => { names['deals:' + x.id] = pm[x.product_id] || ''; });
    }
  } catch (e) { /* names are a nicety; the log still works without them */ }
  const dayLab = (t) => { const d = new Date(t), td = new Date(), y = new Date(Date.now() - 864e5), same = (a, b) => a.toDateString() === b.toDateString(); return same(d, td) ? 'Today' : same(d, y) ? 'Yesterday' : d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }); };
  const tm = (t) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  let last = '', html = '';
  rows.forEach((r) => {
    const dl = dayLab(r.at); if (dl !== last) { html += `<h3 class="alog-day">${esc(dl)}</h3>`; last = dl; }
    const [ico, txt] = describeAudit(r, names), me = S.me && r.user_id === S.me.id;
    html += `<div class="alog-row"><span class="alog-ico" aria-hidden="true">${ico}</span><div class="alog-body"><div class="alog-txt">${esc(txt)}</div><div class="alog-meta">${esc(me ? 'You' : (who[r.user_id] || 'A team member'))} · ${esc(tm(r.at))}</div></div></div>`;
  });
  $('#view').innerHTML = `<p class="mute small" style="margin:0 0 10px">What changed on the website and dashboard, newest first (last 200 changes).</p><div class="card alog">${html || '<div class="empty">Nothing yet</div>'}</div>`;
});

/* add a user (staff / driver / admin / customer) through the admin-users function */
const genPw = () => { const c = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789'; const a = new Uint32Array(12); crypto.getRandomValues(a); return [...a].map((n) => c[n % c.length]).join(''); };
const userCall = async (body) => {
  const { data, error } = await S.sb.functions.invoke('admin-users', { body });
  if (error) { let m = error.message; try { const j = await error.context.json(); if (j && j.error) m = j.error; } catch (e) { /* keep */ } throw new Error(m); }
  return data;
};
ACT['u-new'] = () => overlay(`<div class="modal"><button class="x" data-act="close" aria-label="Close">×</button><h2>Add user</h2>
  <div class="f mt"><div><label>Full name</label><input id="nu-n" maxlength="120" autocomplete="off"></div><div><label>Email</label><input id="nu-e" type="email" autocomplete="off"></div>
  <div><label>Phone (optional)</label><input id="nu-p" type="tel" autocomplete="off"></div>
  <div><label>Role</label><select id="nu-r"><option value="staff">Staff — handles orders</option><option value="driver">Driver — sees deliveries</option><option value="admin">Admin — full access</option><option value="customer">Customer</option></select></div>
  <div class="full"><label>First password (they can change it later)</label><div class="row"><input id="nu-w" type="text" value="${genPw()}" autocomplete="off" style="flex:1"><button class="btn ghost sm" type="button" data-act="u-gen">New</button></div></div></div>
  <div class="err" id="nu-err"></div><p class="mute small">The account is ready immediately (no email confirmation). Write the password down and give it to them — it is not shown again.</p>
  <div class="row mt"><span class="grow"></span><button class="btn" data-act="u-create">Create account</button></div></div>`, 'c');
ACT['u-gen'] = () => { $('#nu-w').value = genPw(); };
ACT['u-create'] = async (a) => {
  const e = $('#nu-err'); e.textContent = ''; a.disabled = true;
  try {
    const r = await userCall({ action: 'create', full_name: $('#nu-n').value, email: $('#nu-e').value, phone: $('#nu-p').value, role: $('#nu-r').value, password: $('#nu-w').value });
    const pw = $('#nu-w').value; closeOv(); toast(`${r.email} created as ${r.role}`);
    overlay(`<div class="modal"><h2>Account created</h2><p>Give these sign-in details to <b>${esc(r.email)}</b> (${esc(r.role)}):</p><div class="card" style="box-shadow:none;border:1px solid var(--line)"><div>Email: <b>${esc(r.email)}</b></div><div>Password: <b>${esc(pw)}</b></div></div><p class="mute small">Staff and drivers sign in at the dashboard link. The password is not shown again.</p><div class="row mt"><span class="grow"></span><button class="btn" data-act="close">Done</button></div></div>`, 'c');
    D.go('people');
  } catch (x) { e.textContent = x.message; } finally { a.disabled = false; }
};
ACT['u-pw'] = async (a) => {
  const pw = prompt(`New password for ${a.dataset.n} (8 or more characters):`, genPw()); if (pw === null) return;
  if (pw.length < 8) throw new Error('Use at least 8 characters');
  await userCall({ action: 'set_password', user_id: a.dataset.id, password: pw }); toast('Password changed — tell them the new one');
};

/* ---------------- Jumu'ah mosque list (shown on the website on Fridays) ---------------- */
const clk = (t) => { const [h, m] = String(t).split(':').map(Number); return ((h % 12) || 12) + ':' + String(m).padStart(2, '0') + (h >= 12 ? ' PM' : ' AM'); };
VIEWS.juma = adminOnly(async () => {
  const r = await S.sb.from('jumuah_mosques').select('*').order('city').order('name');
  if (r.error) { $('#view').innerHTML = `<div class="card"><h3>Jumu'ah list not set up yet</h3><p>Run <b>supabase/phase12.sql</b> in the Supabase SQL Editor, then open this page again.</p></div>`; return; }
  S.juma = r.data;
  $('#view').innerHTML = `<div class="head"><h2>🕌 Jumu'ah mosques</h2></div>
  <p class="mute">Visitors to the website see this list on <b>Fridays between Sunrise and Asr</b>: they type their Michigan ZIP and get the next Jumu'ah (1st, 2nd, 3rd…) at the nearest mosques. Only enter times the mosque itself published.</p>
  <div class="card mt scroll"><table class="tbl"><thead><tr><th>Mosque</th><th>City · ZIP</th><th>Jumu'ah times</th><th>Auto-update</th><th>Show</th><th></th></tr></thead><tbody>
  ${S.juma.map((m) => `<tr><td><b>${esc(m.name)}</b><div class="mute small">${esc(m.address)}</div></td><td>${esc(m.city)} · ${esc(m.zip)}</td>
  <td class="small">${(m.sessions || []).map((x, i) => `<b>${i + 1}.</b> ${clk(x.t)}${x.label ? ' (' + esc(x.label) + ')' : ''}`).join('<br>') || '<span class="mute">not added</span>'}</td>
  <td class="small">${m.source_url ? `🔄 <a href="${esc(m.source_url)}" target="_blank" rel="noopener">website</a><div class="mute">${m.source_checked_at ? 'checked ' + new Date(m.source_checked_at).toLocaleDateString() : 'not checked yet'}</div>${m.source_note ? `<div class="mute">${esc(m.source_note)}</div>` : ''}` : '<span class="mute">manual</span>'}</td>
  <td><input type="checkbox" data-act="jm-on" data-id="${m.id}" ${m.active ? 'checked' : ''} aria-label="Show"></td>
  <td><button class="btn ghost sm" data-act="jm-edit" data-id="${m.id}">Edit</button> <button class="btn ghost sm red" data-act="jm-del" data-id="${m.id}">✕</button></td></tr>`).join('') || '<tr><td colspan="5" class="empty">No mosques yet</td></tr>'}</tbody></table></div>
  <div class="row mt"><button class="btn ghost" data-act="jm-check">🔄 Check mosque websites now</button><span class="mute small">Runs automatically every week for mosques that have a website address below.</span></div>
  <div class="card mt" id="jm-form"><h3 id="jm-ft">Add a mosque</h3><input type="hidden" id="jm-id">
  <div class="f"><div class="full"><label>Mosque name</label><input id="jm-n" maxlength="120" placeholder="Masjid name"></div>
  <div class="full"><label>Street address</label><input id="jm-a" maxlength="160" placeholder="9945 W Vernor Hwy"></div>
  <div><label>City</label><input id="jm-c" maxlength="80" placeholder="Dearborn"></div><div><label>ZIP code (Michigan)</label><input id="jm-z" maxlength="5" inputmode="numeric" placeholder="48120"></div>
  ${[1, 2, 3, 4].map((i) => `<div><label>${['1st', '2nd', '3rd', '4th'][i - 1]} Jumu'ah time (leave empty if none)</label><input id="jm-t${i}" type="time"></div><div><label>${['1st', '2nd', '3rd', '4th'][i - 1]} label (optional: English, Arabic…)</label><input id="jm-l${i}" maxlength="30"></div>`).join('')}
  <div class="full"><label>Auto-update from website (optional — the mosque page that shows “1st Jumu'ah … 2nd Jumu'ah …” times; must start with https://)</label><input id="jm-src" maxlength="200" placeholder="https://ionamasjid.org/"></div>
  <div class="full"><label>Note (optional, e.g. “Summer times”)</label><input id="jm-no" maxlength="200"></div></div>
  <div class="row mt"><button class="btn" data-act="jm-save">Save mosque</button><button class="btn ghost" data-act="jm-new">Clear form</button></div>
  <p class="mute small">The website sorts by the next prayer and then by distance from the visitor's ZIP. Times change with the season — update them here whenever a mosque changes its schedule.</p></div>`;
});
ACT['jm-edit'] = (a) => { const m = S.juma.find((x) => String(x.id) === String(a.dataset.id)); if (!m) return; $('#jm-ft').textContent = 'Edit mosque'; $('#jm-id').value = m.id; $('#jm-n').value = m.name; $('#jm-a').value = m.address; $('#jm-c').value = m.city; $('#jm-z').value = m.zip; $('#jm-no').value = m.note || ''; $('#jm-src').value = m.source_url || '';
  for (let i = 1; i <= 4; i++) { const x = (m.sessions || [])[i - 1]; $('#jm-t' + i).value = x ? x.t : ''; $('#jm-l' + i).value = x ? x.label || '' : ''; } $('#jm-form').scrollIntoView({ behavior: 'smooth' }); };
ACT['jm-new'] = () => D.go('juma');
ACT['jm-save'] = async () => {
  const zip = $('#jm-z').value.trim(), name = $('#jm-n').value.trim(); if (!name) return toast('Please type the mosque name'); if (!/^\d{5}$/.test(zip)) return toast('Please enter a 5-digit ZIP code'); if ($('#jm-src').value.trim() && !/^https:\/\//.test($('#jm-src').value.trim())) return toast('The website address must start with https://');
  const sessions = []; for (let i = 1; i <= 4; i++) { const t = $('#jm-t' + i).value; if (t) sessions.push({ t, label: $('#jm-l' + i).value.trim() }); } sessions.sort((x, y) => x.t.localeCompare(y.t));
  const row = { name, address: $('#jm-a').value.trim(), city: $('#jm-c').value.trim(), zip, sessions, note: $('#jm-no').value.trim(), source_url: $('#jm-src').value.trim() || null, updated_at: new Date().toISOString() }, id = $('#jm-id').value;
  must(id ? await S.sb.from('jumuah_mosques').update(row).eq('id', id) : await S.sb.from('jumuah_mosques').insert(row)); toast('Saved — visitors see it right away'); D.go('juma');
};
ACT['jm-check'] = async () => { toast('Checking the websites…'); const { data, error } = await S.sb.functions.invoke('refresh-jumuah', { body: {} }); if (error || !data || data.error) return toast('Could not check now — is the refresh-jumuah function deployed? (see UPLOAD-GUIDE)'); toast(`Checked ${data.checked} website(s); ${data.results.filter((x) => x.updated).length} updated`); D.go('juma'); };
ACT['jm-on'] = async (a) => { must(await S.sb.from('jumuah_mosques').update({ active: a.checked }).eq('id', a.dataset.id)); toast('Saved'); };
ACT['jm-del'] = async (a) => { if (!confirm('Delete this mosque?')) return; must(await S.sb.from('jumuah_mosques').delete().eq('id', a.dataset.id)); D.go('juma'); };

/* ---------------- Delivery fees by distance ---------------- */
const dMiles = (o, d, f) => { const r = Math.PI / 180, a = Math.sin((d[0] - o[0]) * r / 2) ** 2 + Math.cos(o[0] * r) * Math.cos(d[0] * r) * Math.sin((d[1] - o[1]) * r / 2) ** 2; return 3958.8 * 2 * Math.asin(Math.sqrt(a)) * Math.max(1, f || 1); };
const DEF_TIERS = { origin: '48092', factor: 1, tiers: [{ upto: 10, fee: 10 }, { upto: 15, fee: 15 }, { upto: 20, fee: 20 }], beyond: 25 };
const dtRead = () => ({ origin: $('#dt-o').value.trim(), factor: 1 + Math.max(0, Number($('#dt-f').value) || 0) / 100,
  tiers: $$('.dt-row:not(.dt-last)').map((r) => ({ upto: Number(r.querySelector('.dt-m').value), fee: Number(r.querySelector('.dt-p').value) })), beyond: Number($('#dt-b').value) });
const dtRow = (x) => `<div class="dt-row"><span class="dt-l">Up to</span><label class="dt-in"><input class="dt-m" type="number" min="1" step="1" value="${x.upto}" inputmode="decimal"><i>miles</i></label><span class="dt-ar">→</span><label class="dt-in dt-$"><i>$</i><input class="dt-p" type="number" min="0" step="0.5" value="${x.fee}" inputmode="decimal"></label><button class="btn ghost sm red" data-act="dt-del" title="Remove this band" type="button">✕</button></div>`;
function dtTest() {
  const G = window.__MI_ZIPS || {}, c = dtRead(), out = $('#dt-res'), z = $('#dt-z').value.trim(); if (!out) return;
  if (!/^\d{5}$/.test(z)) { out.className = 'dt-res'; out.innerHTML = '<span class="mute">Type a 5-digit ZIP above to see what that customer would pay.</span>'; return; }
  const o = G[c.origin], d = G[z]; if (!o) { out.className = 'dt-res bad'; out.textContent = 'Your shop ZIP ' + c.origin + ' is not in the Michigan ZIP list.'; return; }
  if (!d) { out.className = 'dt-res'; out.innerHTML = `ZIP <b>${esc(z)}</b> is outside the Michigan list → pays the top fee <b>${money(c.beyond)}</b>`; return; }
  const mi = dMiles(o, d, c.factor); let fee = c.beyond; c.tiers.slice().sort((a, b) => a.upto - b.upto).some((x) => { if (mi <= x.upto) { fee = x.fee; return true; } return false; });
  out.className = 'dt-res ok'; out.innerHTML = `ZIP <b>${esc(z)}</b> is about <b>${mi.toFixed(1)} mi</b> from ${esc(c.origin)} → delivery <b>${money(fee)}</b>`;
}
VIEWS.delivery = adminOnly(async () => {
  const r = await S.sb.from('settings').select('value').eq('key', 'delivery_tiers').maybeSingle();
  const c = r.data && r.data.value && Array.isArray(r.data.value.tiers) ? r.data.value : DEF_TIERS;
  const miss = !r.data;
  $('#view').innerHTML = `<div class="head"><h2>🚚 Delivery fees</h2></div>
  ${miss ? `<div class="card warn"><b>One-time setup:</b> run <b>supabase/phase14.sql</b> in the Supabase SQL Editor so the website and the order system use this table. Until then customers pay the flat fee from Settings.</div>` : ''}
  <p class="mute">The delivery fee depends on how far the customer's ZIP code is from your shop. The customer types their ZIP in the address at checkout and sees the fee before ordering. Free-delivery rules (first order, big orders) are in <b>Settings</b>.</p>
  <div class="card mt"><h3>Distance bands</h3>
  <div class="f"><div><label>Your shop ZIP code (distance starts here)</label><input id="dt-o" maxlength="5" inputmode="numeric" value="${esc(c.origin || '48092')}"></div>
  <div><label>Extra % for road distance (0 = straight line)</label><input id="dt-f" type="number" min="0" max="100" step="1" value="${Math.round(((c.factor || 1) - 1) * 100)}"></div></div>
  <div class="dt-wrap" id="dt-rows">${c.tiers.slice().sort((a, b) => a.upto - b.upto).map(dtRow).join('')}</div>
  <div class="row mt"><button class="btn ghost sm" data-act="dt-add" type="button">＋ Add a distance band</button></div>
  <div class="dt-row dt-last"><span class="dt-l">Farther than the last band</span><span class="dt-ar">→</span><label class="dt-in dt-$"><i>$</i><input id="dt-b" type="number" min="0" step="0.5" value="${c.beyond}" inputmode="decimal"></label></div>
  <p class="mute small">Distance is measured in a straight line between the two ZIP codes' centres (Michigan ZIPs). ZIPs outside Michigan pay the last fee.</p></div>
  <div class="card mt"><h3>Try a ZIP code</h3><div class="f"><div><label>Customer ZIP</label><input id="dt-z" maxlength="5" inputmode="numeric" placeholder="48126"></div></div><div class="dt-res" id="dt-res"></div></div>
  <div class="row mt"><button class="btn" data-act="dt-save">Save delivery fees</button><span class="mute small">Customers see the new fees right away.</span></div>`;
  $('#view').addEventListener('input', dtTest); dtTest();
});
ACT['dt-add'] = () => { const rows = $$('.dt-row:not(.dt-last)'), last = rows[rows.length - 1], lm = last ? Number(last.querySelector('.dt-m').value) || 0 : 0, lp = last ? Number(last.querySelector('.dt-p').value) || 0 : 10; $('#dt-rows').insertAdjacentHTML('beforeend', dtRow({ upto: lm + 5, fee: lp + 5 })); dtTest(); };
ACT['dt-del'] = (a) => { a.closest('.dt-row').remove(); dtTest(); };
ACT['dt-save'] = async () => {
  const c = dtRead(); if (!/^\d{5}$/.test(c.origin) || !(window.__MI_ZIPS || {})[c.origin]) return toast('Please enter your shop ZIP (a Michigan 5-digit ZIP)');
  if (!c.tiers.length) return toast('Add at least one distance band');
  if (c.tiers.some((x) => !(x.upto > 0) || !(x.fee >= 0)) || !(c.beyond >= 0)) return toast('Every band needs miles above 0 and a fee of 0 or more');
  c.tiers.sort((a, b) => a.upto - b.upto); for (let i = 1; i < c.tiers.length; i++) if (c.tiers[i].upto === c.tiers[i - 1].upto) return toast('Two bands have the same miles — change one');
  c.factor = Math.round(c.factor * 100) / 100; must(await S.sb.from('settings').upsert({ key: 'delivery_tiers', value: c })); toast('Saved — customers see these fees now'); D.go('delivery');
};
})();
