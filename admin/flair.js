/* Deshi Drop dashboard — overview hero, daily goal ring, busiest hours, top customers, quick actions */
(() => {
'use strict';
const D = window.__DDA, { S, esc, money, money0, VIEWS, ACT, must, toast } = D;
const orig = VIEWS.overview;
const GK = 'dd_goal';
const goal = () => { try { return Number(localStorage.getItem(GK)) || 500; } catch (e) { return 500; } };
const dk = (t) => { const d = new Date(t); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };
function ring(p) {
  const r = 46, c = 2 * Math.PI * r, v = Math.min(1, p) * c;
  return `<svg viewBox="0 0 120 120" width="118" height="118" role="img" aria-label="Daily goal ${Math.round(p * 100)} percent"><defs><linearGradient id="gg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#b9f0cd"/></linearGradient></defs><circle cx="60" cy="60" r="${r}" fill="none" stroke="#ffffff30" stroke-width="12"/><circle cx="60" cy="60" r="${r}" fill="none" stroke="url(#gg)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${v} ${c}" transform="rotate(-90 60 60)"/><text x="60" y="66" text-anchor="middle" style="font:800 22px Manrope,sans-serif;fill:#fff">${Math.round(p * 100)}%</text></svg>`;
}
async function decorate() {
  const v = document.getElementById('view'); if (!v || S.view !== 'overview') return;
  const since = new Date(); since.setDate(since.getDate() - 30); since.setHours(0, 0, 0, 0);
  const rows = must(await S.sb.from('orders').select('id,code,status,customer_name,phone,total,pay_method,pay_status,created_at').gte('created_at', since.toISOString()).order('created_at', { ascending: false }).limit(3000));
  const live = rows.filter((o) => o.status !== 'cancelled'), today = dk(Date.now()), td = live.filter((o) => dk(o.created_at) === today);
  const sum = (a) => a.reduce((s, o) => s + Number(o.total), 0), sales = sum(td), g = goal(), p = g ? sales / g : 0;
  const waiting = rows.filter((o) => o.status === 'new').length, out = rows.filter((o) => o.status === 'out_for_delivery').length;
  const cash = rows.filter((o) => o.pay_method === 'cod' && o.pay_status !== 'paid' && ['confirmed', 'packing', 'out_for_delivery', 'new'].includes(o.status)).reduce((s, o) => s + Number(o.total), 0);
  const hours = Array(24).fill(0); live.forEach((o) => { hours[new Date(o.created_at).getHours()]++; });
  const hmax = Math.max(1, ...hours), peak = hours.indexOf(Math.max(...hours));
  const fh = (h) => (h % 12 || 12) + (h < 12 ? 'a' : 'p');
  const byC = {}; live.forEach((o) => { const k = (o.phone || o.customer_name || '?').replace(/\D/g, '') || o.customer_name; (byC[k] = byC[k] || { n: o.customer_name, c: 0, t: 0 }); byC[k].c++; byC[k].t += Number(o.total); });
  const top = Object.values(byC).sort((a, b) => b.t - a.t).slice(0, 5);
  const hero = `<section class="hero"><div class="hero-t"><div class="hello">${greet()}, ${esc((S.me.name || '').split(/[ @]/)[0])} 👋</div><h3>${td.length ? `${td.length} order${td.length > 1 ? 's' : ''} so far today` : 'No orders yet today — let’s get the first one!'}</h3>
    <div class="hero-s"><span><b>${waiting}</b> waiting to confirm</span><span><b>${out}</b> out for delivery</span><span><b>${money0(Math.round(cash))}</b> cash to collect</span></div>
    <div class="hero-a"><button class="hb" data-nav="orders">🧾 Open orders${waiting ? ` <i>${waiting}</i>` : ''}</button><button class="hb" data-nav="neworder">➕ New order</button><button class="hb" data-act="fx-route">🗺 Today’s route sheet</button></div></div>
    <div class="hero-g"><div class="ringw">${ring(p)}</div><div><small>Today’s goal</small><b>${money0(Math.round(sales))} <em>/ ${money0(g)}</em></b><label class="gl">Change goal $<input type="number" min="0" step="50" value="${g}" data-chg="fx-goal"></label>${p >= 1 ? '<div class="done">🎉 Goal reached!</div>' : `<div class="mute2">${money0(Math.max(0, Math.round(g - sales)))} to go</div>`}</div></div></section>`;
  const extra = `<div class="grid g2 mt"><div class="card"><h3>Busiest hours <span class="mute small">(last 30 days${live.length ? ' · peak ' + fh(peak) : ''})</span></h3><div class="hrs">${hours.map((n, h) => `<div class="hc" title="${fh(h)}: ${n} orders"><i style="height:${Math.max(3, n / hmax * 100)}%" class="${h === peak && n ? 'pk' : ''}"></i><span>${h % 3 === 0 ? fh(h) : ''}</span></div>`).join('')}</div><p class="small mute" style="margin:8px 0 0">Tip: be ready to confirm orders around the tallest bars.</p></div>
    <div class="card"><h3>Top customers <span class="mute small">(30 days)</span></h3>${top.length ? top.map((c, i) => `<div class="tc"><span class="av">${['🥇', '🥈', '🥉', '⭐', '⭐'][i]}</span><div class="grow"><b>${esc(c.n)}</b><div class="mute small">${c.c} order${c.c > 1 ? 's' : ''}</div></div><b>${money(c.t)}</b></div>`).join('') : '<div class="empty">No orders yet</div>'}</div></div>`;
  v.insertAdjacentHTML('afterbegin', hero); v.insertAdjacentHTML('beforeend', extra);
}
VIEWS.overview = async () => { await orig(); await decorate(); };
ACT['fx-goal'] = (el) => { try { localStorage.setItem(GK, String(Math.max(0, Number(el.value) || 0))); } catch (e) { /* ok */ } toast('Goal saved'); D.go('overview'); };
ACT['fx-route'] = async () => {
  const d = new Date(); d.setHours(0, 0, 0, 0);
  const rows = must(await S.sb.from('orders').select('*, order_items(id,name,qty,unit_price,item_code)').gte('created_at', d.toISOString()).order('created_at', { ascending: false }).limit(300)).filter((o) => ['new', 'confirmed', 'packing', 'out_for_delivery'].includes(o.status));
  if (!rows.length) return toast('No active orders today'); D.printRouteSheet(rows);
};
})();
