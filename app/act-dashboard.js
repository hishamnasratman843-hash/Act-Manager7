/* حالة المحل + إشعارات المدير + مؤشر أداء المحل بشكل البورصة */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = v => Number(v) || 0, fmt = n => Math.round(num(n)).toLocaleString('en-US');
  const key = n => 'actPhoneManager_' + n + '_' + (window.actCurrentUid ? window.actCurrentUid() : 'guest');
  const rd = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (_) { return d; } };
  const boss = () => !window.actAccess || !window.actAccess.isMgr || window.actAccess.isMgr();
  const day = v => { const d = new Date(v || 0); return isNaN(d) || !d.getTime() ? '' : d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const when = s => s.createdAt || s.date || s.saleDate || s.purchaseDate;
  const clock = v => new Date(v).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
  const branchRows = (name, id) => { try { return JSON.parse(window.actBranchGet(key(name), id) || '[]') || []; } catch (_) { return []; } };
  const modal = (title, html) => {
    const old = $('br-sheet'); if (old) old.remove();
    const el = document.createElement('div'); el.id = 'br-sheet'; el.dir = 'rtl'; el.className = 'br-small';
    el.innerHTML = '<div class="br-top"><b>' + title + '</b><button type="button" data-x>✕</button></div><div class="br-body">' + html + '</div>';
    el.addEventListener('click', e => { if (e.target.closest('[data-x]')) el.remove(); }); document.body.appendChild(el);
  };

  /* ---------- تنقلات الموظفين بين الفروع ---------- */
  const moves = () => rd(key('branchlog'), []);
  function seenAt() { return num(localStorage.getItem(key('branchlog_seen'))); }
  function moveDetails(m) {
    const next = moves().find(x => x.name === m.name && x.at > m.at), end = next ? next.at : Date.now();
    const done = branchRows('sales', m.to).filter(s => s.seller === m.name && new Date(when(s)).getTime() >= m.at && new Date(when(s)).getTime() <= end);
    modal('👤 ' + esc(m.name), '<div class="br-row on"><span><b>راح ' + esc(m.toName) + '</b><small>من ' + esc(m.fromName) + ' • ' + day(m.at) + ' ' + clock(m.at) + '</small></span></div><div class="br-title">عمل إيه هناك</div>' +
      (done.map(s => '<div class="br-row"><span><b>' + esc((s.items || []).map(i => i.name).join('، ') || 'بيعة') + '</b><small>' + clock(when(s)) + '</small></span><span><b>' + fmt(s.total) + ' ج</b></span></div>').join('') || '<p class="br-m">ما سجلش أي بيع في الفرع ده.</p>'));
  }

  /* ---------- حالة المحل ---------- */
  function alerts() {
    const out = [];
    if (boss()) moves().filter(m => m.at > seenAt()).slice(-5).reverse().forEach(m => out.push(['🚶', 'red', m.name + ' راح ' + m.toName, day(m.at) + ' • ' + clock(m.at), 'move', m.at]));
    const acc = rd(key('accessories'), []), min = a => num(a.minimum == null ? (a.minQuantity == null ? 3 : a.minQuantity) : a.minimum);
    const empty = acc.filter(a => num(a.quantity) <= 0), low = acc.filter(a => num(a.quantity) > 0 && num(a.quantity) <= min(a));
    if (empty.length) out.push(['📦', 'red', empty.length + ' صنف خلص', empty.slice(0, 3).map(a => a.name).join('، '), 'scan']);
    if (low.length) out.push(['⚠️', 'amber', low.length + ' صنف قرب يخلص', low.slice(0, 3).map(a => a.name).join('، '), 'scan']);
    const debt = rd(key('sales'), []).filter(s => num(s.remaining != null ? s.remaining : num(s.total) - num(s.paid != null ? s.paid : s.total)) > 0);
    if (debt.length) out.push(['💳', 'amber', debt.length + ' فاتورة عليها فلوس', fmt(debt.reduce((t, s) => t + num(s.remaining != null ? s.remaining : num(s.total) - num(s.paid)), 0)) + ' ج متبقي', 'sellers']);
    return out;
  }
  /* ---------- مؤشر الأداء ---------- */
  let range = 14, sig = '';
  function series(n) {
    const sales = rd(key('sales'), []), out = [], now = new Date();
    for (let i = n - 1; i >= 0; i--) { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i), k = day(d), l = sales.filter(s => day(when(s)) === k); out.push({ k, d, n: l.length, v: l.reduce((t, s) => t + num(s.total), 0) }); }
    return out;
  }
  const delta = (v, p) => (p ? Math.round((v - p) / p * 100) : v ? 100 : 0);
  const tag = x => (x > 0 ? '<b class="up">▲ ' + x + '%</b>' : x < 0 ? '<b class="dn">▼ ' + Math.abs(x) + '%</b>' : '<b class="eq">● 0%</b>');
  function chart(list) {
    const W = 640, H = 210, P = 12, max = Math.max(1, ...list.map(x => x.v)), step = (W - P * 2) / Math.max(1, list.length - 1);
    const pts = list.map((x, i) => [P + i * step, H - 26 - (x.v / max) * (H - 56)]);
    const up = list[list.length - 1].v >= list[0].v, col = up ? '#22c55e' : '#ef4444';
    const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" direction="ltr"><defs><linearGradient id="dsg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + col + '" stop-opacity=".35"/><stop offset="1" stop-color="' + col + '" stop-opacity="0"/></linearGradient></defs>' +
      [0.25, 0.5, 0.75].map(f => '<line x1="0" x2="' + W + '" y1="' + (H - 26 - f * (H - 56)) + '" y2="' + (H - 26 - f * (H - 56)) + '" stroke="#8883" stroke-dasharray="4 6"/>').join('') +
      '<path d="' + line + ' L' + pts[pts.length - 1][0] + ' ' + (H - 20) + ' L' + P + ' ' + (H - 20) + 'Z" fill="url(#dsg)"/><path d="' + line + '" fill="none" stroke="' + col + '" stroke-width="3" stroke-linejoin="round"/>' +
      pts.map((p, i) => { const rise = !i || list[i].v >= list[i - 1].v; return '<g data-ds-day="' + list[i].k + '" style="cursor:pointer"><rect x="' + (p[0] - step / 2) + '" y="0" width="' + step + '" height="' + H + '" fill="transparent"/><path d="' + (rise ? 'M' + p[0] + ' ' + (p[1] - 9) + 'l7 11h-14z' : 'M' + p[0] + ' ' + (p[1] + 9) + 'l7 -11h-14z') + '" fill="' + (rise ? '#22c55e' : '#ef4444') + '"/>' + (i % Math.ceil(list.length / 7) === 0 || i === list.length - 1 ? '<text x="' + p[0] + '" y="' + (H - 5) + '" text-anchor="middle" font-size="11" fill="currentColor" opacity=".6">' + list[i].d.getDate() + '/' + (list[i].d.getMonth() + 1) + '</text>' : '') + '</g>'; }).join('') + '</svg>';
  }
  function kpis(list) {
    const keys = new Set(list.map(x => x.k)), sales = rd(key('sales'), []), inRange = sales.filter(s => keys.has(day(when(s))));
    const total = list.reduce((t, x) => t + x.v, 0), best = list.reduce((a, x) => (x.v > a.v ? x : a), list[0]), qty = {};
    inRange.forEach(s => (s.items || []).forEach(i => { if (i.name) qty[i.name] = (qty[i.name] || 0) + num(i.qty || i.quantity || 1); }));
    const top = Object.keys(qty).sort((a, b) => qty[b] - qty[a])[0];
    const debt = sales.reduce((t, s) => t + Math.max(0, num(s.remaining != null ? s.remaining : num(s.total) - num(s.paid != null ? s.paid : s.total))), 0);
    const cell = (t, v) => '<div><small>' + t + '</small><b>' + esc(v) + '</b></div>';
    return '<div class="ds-kpi">' + cell('متوسط الفاتورة', fmt(inRange.length ? total / inRange.length : 0) + ' ج') + cell('أفضل يوم', best.v ? best.d.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'numeric' }) : '—') + cell('الأكثر مبيعًا', top ? top + ' (' + qty[top] + ')' : '—') + cell('فلوس لسه برا', fmt(debt) + ' ج') + '</div>';
  }
  function dayDetails(k) {
    const l = rd(key('sales'), []).filter(s => day(when(s)) === k), total = l.reduce((t, s) => t + num(s.total), 0);
    const buy = rd(key('independentPurchases'), []).filter(p => day(when(p)) === k).reduce((t, p) => t + num(p.total != null ? p.total : num(p.price) * num(p.quantity || 1)), 0);
    const prev = rd(key('sales'), []).filter(s => day(when(s)) === day(new Date(k + 'T12:00').getTime() - 86400000)).reduce((t, s) => t + num(s.total), 0);
    modal('📅 ' + k, '<div class="br-row on"><span><b>' + fmt(total) + ' ج</b><small>مبيعات اليوم • ' + l.length + ' فاتورة</small></span><span>' + tag(delta(total, prev)) + '<small>عن اليوم اللي قبله</small></span></div><div class="br-row"><span><b>المشتريات</b></span><span><b>' + fmt(buy) + ' ج</b></span></div><div class="br-title">العمليات</div>' +
      (l.map(s => '<div class="br-row"><span><b>' + esc((s.items || []).map(i => i.name + ' × ' + (i.qty || i.quantity || 1)).join('، ') || 'بيعة') + '</b><small>' + clock(when(s)) + (s.seller ? ' • ' + esc(s.seller) : '') + '</small></span><span><b>' + fmt(s.total) + ' ج</b></span></div>').join('') || '<p class="br-m">مفيش مبيعات في اليوم ده.</p>'));
  }

  function paint(force) {
    const home = $('home-section'); if (!home || !home.getClientRects().length) return;
    let box = $('ds-box');
    if (!box) {
      box = document.createElement('div'); box.id = 'ds-box'; box.dir = 'rtl';
      const anchor = home.querySelector('.dashboard-main-grid'); if (anchor) anchor.before(box); else home.appendChild(box);
      const onTap = e => {
        const r = e.target.closest('[data-ds-range]'); if (r) { range = num(r.dataset.dsRange); paint(true); return; }
        const d = e.target.closest('[data-ds-day]'); if (d) return dayDetails(d.dataset.dsDay);
        const a = e.target.closest('[data-ds-go]'); if (!a) return;
        if (a.dataset.dsGo === 'move') { const m = moves().find(x => String(x.at) === a.dataset.at); if (m) { localStorage.setItem(key('branchlog_seen'), String(m.at)); moveDetails(m); paint(true); } }
        else if (window.actBranches) window.actBranches[a.dataset.dsGo]();
      };
      box.addEventListener('click', onTap);
      const market = document.createElement('div'); market.id = 'ds-market-box'; market.dir = 'rtl'; market.addEventListener('click', onTap);
      const at = home.querySelector('#act-market-dashboard'); if (at) at.before(market); else box.after(market);
      force = true;
    }
    const al = alerts(), list = series(range), s = JSON.stringify([al, list.map(x => [x.k, x.v]), boss(), range]);
    if (!force && s === sig) return; sig = s;
    const last = list[list.length - 1], prev = list[list.length - 2], total = list.reduce((t, x) => t + x.v, 0);
    box.innerHTML = '<section class="ds-card ds-status"><header><i>' + (al.length ? '🔔' : '✅') + '</i><div><b>حالة المحل الآن</b><small>' + (al.length ? al.length + ' إشعار محتاج متابعتك' : 'كل حاجة تمام') + '</small></div><em>' + al.length + '</em></header>' +
      (al.map(a => '<button type="button" class="ds-note ' + a[1] + '" data-ds-go="' + a[4] + '" data-at="' + (a[5] || '') + '"><i>' + a[0] + '</i><span><b>' + esc(a[2]) + '</b><small>' + esc(a[3]) + '</small></span><u>‹</u></button>').join('') || '<div class="ds-ok">مفيش تنبيهات دلوقتي 👌</div>') + '</section>' +
      '<section class="ds-card ds-market"><header><i>📈</i><div><b>مؤشر أداء المحل</b><small>دوس على أي سهم تشوف يومه</small></div></header>' +
      '<div class="ds-ticker"><div><small>مبيعات النهارده</small><strong>' + fmt(last.v) + ' <span>ج</span></strong>' + tag(delta(last.v, prev.v)) + '</div><div><small>إجمالي ' + range + ' يوم</small><strong>' + fmt(total) + ' <span>ج</span></strong><b class="eq">' + list.reduce((t, x) => t + x.n, 0) + ' فاتورة</b></div></div>' +
      kpis(list) + '<div class="ds-range">' + [7, 14, 30].map(n => '<button type="button" class="' + (n === range ? 'on' : '') + '" data-ds-range="' + n + '">' + n + ' يوم</button>').join('') + '</div><div class="ds-chart">' + chart(list) + '</div>' +
      '<div class="ds-days">' + list.slice(-7).reverse().map((x, i) => { const p = list[list.length - 2 - i]; return '<button type="button" data-ds-day="' + x.k + '"><span>' + x.d.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'numeric' }) + '</span><b>' + fmt(x.v) + ' ج</b>' + tag(delta(x.v, p ? p.v : 0)) + '</button>'; }).join('') + '</div></section>';
    const market = $('ds-market-box'); if (market) { market.textContent = ''; const m = box.querySelector('.ds-market'); if (m) market.appendChild(m); }
  }
  window.actDashboard = { paint };
  setInterval(() => paint(), 1500);
  window.addEventListener('act-user-data-ready', () => setTimeout(() => paint(true), 100));
})();
