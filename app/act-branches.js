/* الفروع، بيانات المحل، شاشة الدخول، اسكان الإكسسوار، سجل البائعين */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = v => Number(v) || 0, fmt = n => num(n).toLocaleString('en-US');
  const uid = () => (window.actCurrentUid ? window.actCurrentUid() : 'guest');
  const key = n => 'actPhoneManager_' + n + '_' + uid();
  const rd = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (_) { return d; } };
  const wr = (k, v) => { const s = JSON.stringify(v); localStorage.setItem(k, s); try { window.actSaveCloud && window.actSaveCloud(k, s); } catch (_) {} };
  const boss = () => !window.actAccess || !window.actAccess.isMgr || window.actAccess.isMgr();
  const can = p => !window.actAccess || !window.actAccess.configured() || window.actAccess.can(p);
  const profile = () => rd(key('shop_profile'), {});
  const branches = () => rd(key('branches'), [{ id: '', name: 'الفرع الرئيسي' }]);
  const current = () => (window.actBranch ? window.actBranch() : '');
  const branchName = () => (branches().find(b => b.id === current()) || branches()[0]).name;
  const seller = () => { let s = null; try { s = window.actAccess && window.actAccess.session(); } catch (_) {} if (s && s.type === 'staff') return s.name; const m = window.actAccess && window.actAccess.mgr ? window.actAccess.mgr() : {}; return (m && m.name) || profile().owner || 'المدير'; };
  const dayOf = s => { const d = new Date(s.createdAt || s.date || s.saleDate || 0); return isNaN(d) ? '' : d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const today = () => dayOf({ createdAt: Date.now() });
  const photoTag = (ref, cls) => ref ? '<img class="' + cls + '" alt="" data-ref="' + esc(ref) + '">' : '<span class="' + cls + '">🏪</span>';
  const hydrate = el => { try { window.actHydrateImages && window.actHydrateImages(el); } catch (_) {} };
  async function savePhoto(file) { const data = await window.actReadImage(file, 600); return data ? window.actImgDB.put(data) : ''; }

  /* ---------- البائع بيتسجل على كل بيعة جديدة ---------- */
  /* البرنامج ممكن يحفظ البيعة أكتر من مرة، فبنفتكر البائع لكل فاتورة ونرجّعه لو اتمسح */
  const known = {}, sold = {};
  window.actBeforeSave = function (k, v) {
    if (!/^actPhoneManager_sales_/.test(k)) return v;
    try {
      const rows = JSON.parse(v); if (!Array.isArray(rows)) return v;
      let old = known[k];
      if (!old) old = known[k] = new Set((JSON.parse(localStorage.getItem(k) || '[]') || []).map(x => String(x.id)));
      let changed = false;
      rows.forEach(r => { const id = String(r.id); if (!old.has(id)) { old.add(id); if (!r.seller) sold[id] = seller(); } if (!r.seller && sold[id]) { r.seller = sold[id]; changed = true; } });
      return changed ? JSON.stringify(rows) : v;
    } catch (_) { return v; }
  };

  /* ---------- نافذة عامة ---------- */
  function sheet(title, html, onClick, onChange) {
    close();
    const el = document.createElement('div'); el.id = 'br-sheet'; el.dir = 'rtl';
    el.innerHTML = '<div class="br-top"><b>' + title + '</b><button type="button" data-br-close>✕</button></div><div class="br-body">' + html + '</div>';
    el.addEventListener('click', e => { if (e.target.closest('[data-br-close]')) return close(); const t = e.target.closest('button'); if (t && onClick) onClick(t, el); });
    if (onChange) el.addEventListener('change', e => onChange(e.target, el));
    document.body.appendChild(el); hydrate(el); return el;
  }
  const close = () => { const e = $('br-sheet'); if (e) e.remove(); };
  const field = (id, label, type, val) => '<label class="br-f"><span>' + label + '</span><input id="' + id + '" type="' + (type || 'text') + '" value="' + esc(val == null ? '' : val) + '"></label>';
  const val = id => (($(id) || {}).value || '').trim();

  /* ---------- الفروع ---------- */
  function stats(id) {
    const get = n => { try { return JSON.parse(window.actBranchGet(key(n), id) || '[]') || []; } catch (_) { return []; } };
    const sales = get('sales').filter(s => dayOf(s) === today());
    return { n: sales.length, total: sales.reduce((t, s) => t + num(s.total), 0), low: get('accessories').filter(a => num(a.quantity) <= num(a.minimum == null ? (a.minQuantity == null ? 3 : a.minQuantity) : a.minimum)).length };
  }
  const mayMove = () => boss() || can('branches');
  function switchTo(id) {
    if (!mayMove()) return alert('التنقل بين الفروع لصاحب المحل بس 🔒'); if (id === current()) return;
    const to = (branches().find(b => b.id === id) || {}).name;
    if (!boss()) { const log = rd(key('branchlog'), []); log.push({ at: Date.now(), name: seller(), from: current(), fromName: branchName(), to: id, toName: to }); wr(key('branchlog'), log.slice(-200)); }
    window.actSetBranch(id, to);
  }
  function clearBranch() {
    if (!boss() || !current()) return;
    if (!confirm('هتمسح كل بيانات «' + branchName() + '» وتبدأه فاضي. متأكد؟')) return;
    Object.keys(localStorage).filter(k => /^actPhoneManager_/.test(k) && !/_(branches|account_profile|access|branchlog|syncQueue)_|_theme$|_language$|authMode/.test(k)).forEach(k => wr(k, /profile|_plus_/.test(k) ? {} : []));
    setTimeout(() => window.actSetBranch(current(), branchName()), 1200);
  }
  function addBranch() {
    if (!boss()) return alert('إضافة الفروع للمدير بس 🔒');
    sheet('➕ فرع جديد', field('br-name', 'اسم الفرع') + field('br-addr', 'العنوان والتليفون') + '<p class="br-m">الفرع بيبدأ فاضي: مخزن وفلوس وعمال ومبيعات لوحده.</p><button type="button" class="br-main" data-br-save>فتح الفرع</button>', t => {
      if (!t.hasAttribute('data-br-save')) return; const name = val('br-name'); if (!name) return alert('اكتب اسم الفرع.');
      const list = branches(); list.push({ id: 'b' + Date.now().toString(36), name, address: val('br-addr') }); wr(key('branches'), list); close(); paintHome(true);
    });
  }
  function editShop() {
    if (!boss()) return alert('للمدير بس 🔒');
    const p = profile(); let photo = p.photo || '';
    sheet('🏪 بيانات المحل', '<div class="br-center">' + photoTag(photo, 'br-ph') + '<label class="br-alt">📷 صورة المحل<input type="file" accept="image/*" hidden></label></div>' + field('br-shop', 'اسم المحل', 'text', p.name) + field('br-owner', 'صاحب المحل', 'text', p.owner) + field('br-phone', 'رقم الموبايل', 'tel', p.phone) + field('br-adr', 'العنوان', 'text', p.address) + '<button type="button" class="br-main" data-br-save>حفظ</button>',
      t => { if (!t.hasAttribute('data-br-save')) return; wr(key('shop_profile'), Object.assign(p, { name: val('br-shop'), owner: val('br-owner'), phone: val('br-phone'), address: val('br-adr'), photo })); close(); paintHome(true); },
      async (t, el) => { if (t.type !== 'file' || !t.files[0]) return; photo = await savePhoto(t.files[0]); const c = el.querySelector('.br-ph'); c.outerHTML = photoTag(photo, 'br-ph'); hydrate(el); });
  }
  let sig = '';
  function paintHome(force) {
    const home = $('home-section'); if (!home) return;
    let box = $('br-home');
    if (!box) { box = document.createElement('div'); box.id = 'br-home'; box.dir = 'rtl'; home.prepend(box); force = true;
      box.addEventListener('click', e => { const t = e.target.closest('button'); if (!t) return; if (t.dataset.brGo != null) switchTo(t.dataset.brGo); else if (t.dataset.brAct === 'add') addBranch(); else if (t.dataset.brAct === 'clear') clearBranch(); else if (t.dataset.brAct === 'shop') editShop(); else if (t.dataset.brAct === 'scan') quickScan(); else if (t.dataset.brAct === 'sellers') sellers(); }); }
    if (home.firstElementChild !== box) home.prepend(box);
    const list = branches(), p = profile(), rows = list.map(b => Object.assign({ b }, stats(b.id)));
    const s = JSON.stringify([rows, p, current(), boss(), mayMove(), window.actAccess && window.actAccess.configured()]); if (!force && s === sig) return; sig = s;
    box.innerHTML = '<div class="br-head">' + photoTag(p.photo, 'br-mini') + '<div><b>' + esc(p.name || branchName()) + '</b><small>' + esc(branchName()) + '</small></div>' + (boss() ? '<button type="button" data-br-act="shop">⚙ بيانات المحل</button>' : '') + '</div>' +
      (mayMove() ? '<div class="br-title">🏬 الفروع <small>' + list.length + '</small></div>' + rows.map(r => '<button type="button" class="br-row' + (r.b.id === current() ? ' on' : '') + '" data-br-go="' + esc(r.b.id) + '"><span><b>' + esc(r.b.name) + '</b><small>' + r.n + ' فاتورة النهارده • ' + r.low + ' صنف ناقص</small></span><span><b>' + fmt(r.total) + ' ج</b><small>' + (r.b.id === current() ? 'الفرع الحالي' : 'دخول ‹') + '</small></span></button>').join('') + (boss() ? '<button type="button" class="br-add" data-br-act="add">➕ إضافة فرع</button>' + (current() ? '<button type="button" class="br-add" data-br-act="clear">🧹 فضّي بيانات الفرع ده</button>' : '') + (window.actAccess && !window.actAccess.configured() ? '<div class="br-warn">اعمل كلمة سر للمدير من «الموظفين والصلاحيات» علشان الموظفين ما يشوفوش الفروع.</div>' : '') : '') : '') +
      '<div class="br-two"><button type="button" data-br-act="scan">📷 اسكان إكسسوار</button><button type="button" data-br-act="sellers">📅 سجل البائعين</button></div>';
    hydrate(box);
  }

  /* ---------- اسكان الإكسسوار ---------- */
  const store = () => window.actAccessoryStore;
  const codeOf = a => String(a.code || 'ACC:' + a.id);
  const minOf = a => num(a.minimum == null ? (a.minQuantity == null ? 3 : a.minQuantity) : a.minimum);
  function scan() {
    if (!can('sales') && !can('inventory')) return alert('مش مصرح ليك 🔒');
    const items = store() ? store().read() : [];
    sheet('📷 اسكان إكسسوار', '<button type="button" class="br-main" data-br-cam>📷 افتح الكاميرا</button><p class="br-m">أو اختار المنتج:</p>' + (items.map(a => '<button type="button" class="br-row" data-br-item="' + esc(a.id) + '"><span><b>' + esc(a.name) + '</b><small>' + esc(codeOf(a)) + '</small></span><span><b class="' + (num(a.quantity) <= minOf(a) ? 'br-low' : '') + '">المخزون ' + num(a.quantity) + '</b></span></button>').join('') || '<p class="br-m">ضيف إكسسوارات من قسم الإكسسوارات الأول.</p>'),
      t => {
        if (t.dataset.brItem) return product(t.dataset.brItem, 'sell');
        if (t.hasAttribute('data-br-cam')) window.actProScan().then(code => { if (!code) return; const hit = store().read().find(a => codeOf(a) === code || String(a.code) === code); if (hit) product(hit.id, 'sell'); else alert('مفيش منتج بالكود ده: ' + code); });
      });
  }
  /* نافذة صغيرة: الكاميرا بتفتح على طول، ولو قفلتها تختار بالاسم أو الكود */
  function quickScan() {
    if (!can('sales') && !can('inventory')) return alert('مش مصرح ليك 🔒');
    const find = q => { q = String(q).trim().toLowerCase(); return store() ? store().read().filter(a => !q || String(a.name).toLowerCase().includes(q) || codeOf(a).toLowerCase().includes(q)) : []; };
    const list = q => find(q).slice(0, 6).map(a => '<button type="button" class="br-row" data-br-item="' + esc(a.id) + '"><span><b>' + esc(a.name) + '</b><small>' + esc(codeOf(a)) + '</small></span><span><b>' + num(a.quantity) + '</b></span></button>').join('') || '<p class="br-m">مفيش منتج.</p>';
    const open = code => { const hit = store().read().find(a => codeOf(a) === code || String(a.code) === code); if (hit) product(hit.id, 'sell'); else alert('مفيش منتج بالكود ده: ' + code); };
    const camera = () => { document.body.classList.add('br-quick'); return window.actProScan().then(code => { document.body.classList.remove('br-quick'); if (code) open(code); }); };
    const el = sheet('📷 اسكان', '<button type="button" class="br-main" data-br-cam>📷 الكاميرا</button><label class="br-f"><input id="br-q" placeholder="أو اكتب اسم المنتج أو الكود"></label><div id="br-list">' + list('') + '</div>', t => { if (t.dataset.brItem) product(t.dataset.brItem, 'sell'); else if (t.hasAttribute('data-br-cam')) camera(); });
    el.classList.add('br-small');
    el.addEventListener('input', e => { if (e.target.id === 'br-q') $('br-list').innerHTML = list(e.target.value); });
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.actProScan) camera();
  }
  function product(id, mode) {
    const a = store().read().find(x => String(x.id) === String(id)); if (!a) return;
    const small = !!document.querySelector('#br-sheet.br-small') || window.innerWidth > 0;
    let qty = 1; const low = num(a.quantity) <= minOf(a);
    const moves = store().readMovements().filter(m => String(m.itemId) === String(a.id)).slice(0, 8);
    const form = mode === 'sell'
      ? field('br-price', 'اتباع بكام (للقطعة)', 'number', a.price) + field('br-cust', 'اسم العميل (اختياري)') + field('br-cphone', 'رقم العميل (اختياري)', 'tel') + '<label class="br-f"><span>طريقة الدفع</span><select id="br-pay"><option value="cash">كاش</option><option value="credit">آجل</option></select></label>' + field('br-note', 'ملاحظات')
      : field('br-cost', 'سعر الشراء (للقطعة)', 'number', a.cost) + field('br-price', 'سعر البيع', 'number', a.price) + field('br-supp', 'المورد', 'text', a.supplier) + field('br-min', 'الحد الأدنى للتنبيه', 'number', minOf(a)) + field('br-note', 'ملاحظات');
    sheet('🎧 ' + esc(a.name), '<div class="br-row ' + (low ? 'bad' : 'on') + '"><span><b>المخزون ' + num(a.quantity) + '</b><small>' + esc(codeOf(a)) + (low ? ' • قرب يخلص' : '') + '</small></span><button type="button" class="br-alt" data-br-label>🏷 ملصق QR</button></div>' +
      '<div class="br-two"><button type="button" class="' + (mode === 'sell' ? 'on' : '') + '" data-br-mode="sell">➖ بيع (نقص)</button><button type="button" class="' + (mode === 'add' ? 'on' : '') + '" data-br-mode="add">➕ إضافة (زيادة)</button></div>' +
      '<div class="br-qty"><span>الكمية</span><button type="button" data-br-q="1">+</button><b id="br-qv">1</b><button type="button" data-br-q="-1">−</button></div><p class="br-m">البائع / المستلم: <b>' + esc(seller()) + '</b></p>' + form +
      '<button type="button" class="br-main" data-br-ok>' + (mode === 'sell' ? '✅ تأكيد البيع والوصل' : '✅ تأكيد الإضافة') + '</button>' +
      '<div class="br-title">سجل المنتج</div>' + (moves.map(m => '<div class="br-row"><span><b>' + (m.kind === 'sale' ? '➖ بيع ' : '➕ إضافة ') + num(m.quantity) + (m.by ? ' • ' + esc(m.by) : '') + '</b><small>' + esc(new Date(m.createdAt || m.date || Date.now()).toLocaleString('ar-EG')) + '</small></span></div>').join('') || '<p class="br-m">لسه مفيش حركة.</p>'),
      t => {
        if (t.dataset.brMode) return product(id, t.dataset.brMode);
        if (t.dataset.brQ) { qty = Math.max(1, qty + num(t.dataset.brQ)); $('br-qv').textContent = qty; return; }
        if (t.hasAttribute('data-br-label')) return label(a);
        if (!t.hasAttribute('data-br-ok')) return;
        if (mode === 'sell') {
          if (!can('sales')) return alert('مش مصرح ليك بالبيع 🔒');
          if (qty > num(a.quantity)) return alert('المتاح ' + num(a.quantity) + ' بس.');
          const price = num(val('br-price')), method = val('br-pay'); if (price <= 0) return alert('اكتب سعر البيع.'); if (method === 'credit' && !val('br-cust')) return alert('اكتب اسم العميل للآجل.');
          const sid = window.actFillSale && window.actFillSale({ customer: val('br-cust'), phone: val('br-cphone'), items: [{ type: 'accessory', name: a.name, serial: '', qty, price }], discount: 0, paid: method === 'cash' ? price * qty : 0, method, notes: val('br-note') || 'اسكان إكسسوار', extra: { method } });
          if (!sid) return;
          const mv = store().readMovements(); if (mv[0] && mv[0].kind === 'sale') { mv[0].by = seller(); mv[0].unitPrice = price; store().saveMovements(mv); }
          const s = rd(key('sales'), []).find(x => String(x.id) === String(sid));
          const left = num(a.quantity) - qty; if (left <= minOf(a)) alert('⚠️ ' + a.name + ' فاضل منه ' + left + ' بس.');
          close(); if (s && window.actSalesPrint) window.actSalesPrint.invoice(s);
        } else {
          if (!can('inventory')) return alert('مش مصرح ليك بتعديل المخزن 🔒');
          const rows = store().read(), x = rows.find(r => String(r.id) === String(id));
          x.quantity = num(x.quantity) + qty; x.cost = num(val('br-cost')); x.price = num(val('br-price')); x.supplier = val('br-supp'); x.minimum = num(val('br-min')); x.minQuantity = x.minimum; x.updatedAt = new Date().toISOString();
          store().save(rows);
          const mv = store().readMovements(); mv.unshift({ id: 'accmove_' + Date.now(), itemId: x.id, name: x.name, kind: 'purchase', quantity: qty, unitPrice: x.cost, by: seller(), note: val('br-note'), createdAt: new Date().toISOString() }); store().saveMovements(mv);
          try { store().render(); } catch (_) {}
          product(id, 'add');
        }
        paintHome(true);
      });
    const box = $('br-sheet'); if (box && small) box.classList.add('br-small');
  }
  function label(a) {
    const holder = document.createElement('div'); new window.QRCode(holder, { text: codeOf(a), width: 160, height: 160 });
    setTimeout(() => { const c = holder.querySelector('canvas'), img = holder.querySelector('img'); const src = c ? c.toDataURL() : img && img.src;
      window.actSalesPrint.printHtml('ملصق ' + a.name, '<div style="text-align:center"><img src="' + src + '" style="width:160px"><h3>' + esc(a.name) + '</h3><p>' + fmt(a.price) + ' ج</p></div>'); }, 120);
  }

  /* ---------- سجل البائعين ---------- */
  function sellers(date, who) {
    const all = rd(key('sales'), []), d = date || today();
    const day = all.filter(s => dayOf(s) === d), by = {};
    day.forEach(s => { const n = s.seller || 'غير مسجل'; (by[n] = by[n] || []).push(s); });
    const total = l => l.reduce((t, s) => t + num(s.total), 0);
    const items = s => (s.items || []).map(i => esc(i.name) + ' × ' + num(i.qty || i.quantity || 1)).join('، ') || esc(s.productName || '');
    const days = Array.from(new Set(all.map(dayOf).filter(Boolean))).sort().reverse().slice(0, 14);
    sheet('📅 سجل البائعين', '<label class="br-f"><span>اليوم</span><input type="date" id="br-date" value="' + d + '"></label><div class="br-row on"><span><b>' + (who ? esc(who) : 'مبيعات اليوم') + '</b><small>' + (who ? (by[who] || []).length : day.length) + ' فاتورة</small></span><span><b>' + fmt(total(who ? by[who] || [] : day)) + ' ج</b></span></div>' +
      (who ? '<button type="button" class="br-alt" data-br-back>→ كل البائعين</button>' + (by[who] || []).map(s => '<div class="br-row"><span><b>' + items(s) + '</b><small>' + esc(new Date(s.createdAt || Date.now()).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })) + ' • فاتورة ' + esc(s.invoiceNumber || '') + '</small></span><span><b>' + fmt(s.total) + ' ج</b></span></div>').join('')
        : (Object.keys(by).map(n => '<button type="button" class="br-row" data-br-who="' + esc(n) + '"><span><b>👤 ' + esc(n) + '</b><small>' + by[n].length + ' فاتورة</small></span><span><b>' + fmt(total(by[n])) + ' ج ‹</b></span></button>').join('') || '<p class="br-m">مفيش مبيعات في اليوم ده.</p>') +
          '<div class="br-title">الأيام السابقة</div>' + days.filter(x => x !== d).map(x => { const l = all.filter(s => dayOf(s) === x); return '<button type="button" class="br-row" data-br-day="' + x + '"><span><b>' + x + '</b><small>' + l.length + ' فاتورة</small></span><span><b>' + fmt(total(l)) + ' ج ‹</b></span></button>'; }).join('')),
      t => { if (t.dataset.brWho) sellers(d, t.dataset.brWho); else if (t.dataset.brDay) sellers(t.dataset.brDay); else if (t.hasAttribute('data-br-back')) sellers(d); },
      t => { if (t.id === 'br-date' && t.value) sellers(t.value); });
  }

  /* ---------- شاشة الدخول والتسجيل ---------- */
  const norm = n => String(n).trim().toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/[\s\/.#$\[\]]+/g, '-');
  function buildLogin() {
    const page = $('login-page'); if (!page || $('br-login')) return;
    document.documentElement.dataset.theme = localStorage.getItem('actPhoneManager_theme') === 'light' ? 'light' : 'dark';
    const box = document.createElement('div'); box.id = 'br-login'; box.dir = 'rtl';
    const f = (id, l, type, ph, opt) => '<label for="' + id + '">' + l + '<em class="' + (opt ? 'o' : '') + '">' + (opt ? 'اختياري' : 'إجباري') + '</em></label><div class="br-in"><input id="' + id + '" type="' + type + '" placeholder="' + ph + '">' + (type === 'password' ? '<button type="button" data-br-eye="' + id + '">👁</button>' : '') + '</div>';
    box.innerHTML = '<div class="br-card act-login-card-new"><div class="act-login-logo"><span>ACT</span><i></i></div><div class="act-login-title">ACT <span>Manager</span></div><div class="act-login-subtitle">COMPLETE SHOP MANAGEMENT SYSTEM</div><div class="act-login-slogan">إدارة أسهل .. نجاح أكبر</div><button type="button" class="br-theme" data-br-theme>🌓</button><button type="button" class="br-lang" data-br-lang>EN / ع</button><div id="br-msg" role="alert" hidden></div><div class="br-tabs"><button type="button" class="on" data-br-tab="in">تسجيل الدخول</button><button type="button" data-br-tab="up">إنشاء حساب جديد</button></div>' +
      '<div data-br-pane="in">' + f('br-email', 'البريد الإلكتروني', 'email', 'name@example.com') + f('br-pass', 'كلمة المرور', 'password', '••••••••') + '<button type="button" class="br-link" data-br-proxy="reset-password-button">نسيت كلمة المرور؟</button><button type="button" class="br-main" data-br-login>تسجيل الدخول</button><button type="button" class="br-alt" data-br-proxy="google-login-button">الدخول بحساب Google</button><button type="button" class="br-link" data-br-proxy="act-prelogin-support-link">💬 محتاج مساعدة؟ كلم الدعم</button></div>' +
      '<div data-br-pane="up" hidden>' + f('br-own', 'اسم صاحب الحساب', 'text', 'مثال: أحمد محمد') + f('br-sn', 'اسم المحل', 'text', 'مثال: معرض النور') + '<div class="br-warn" id="br-dup" hidden>⚠ يوجد محل مسجل بنفس الاسم، تقدر تكمل عادي.</div><label>صورة المحل<em class="o">اختياري</em></label><label class="br-up"><span id="br-upt">📷 صوّر المحل أو اختار صورة</span><input type="file" accept="image/*" id="br-file" hidden></label><label for="br-field">مجال النشاط<em>إجباري</em></label><div class="br-in"><select id="br-field"><option value="">اختر مجال تجارتك…</option><option>موبايلات وصيانة</option><option>إكسسوارات</option><option>قطع غيار</option><option>مركز تدريب</option><option>أخرى</option></select></div>' +
      f('br-ph', 'رقم الموبايل', 'tel', '01XXXXXXXXX') + f('br-em2', 'البريد الإلكتروني', 'email', 'name@example.com') + f('br-ad', 'العنوان', 'text', 'المحافظة، المدينة، الشارع') + f('br-p1', 'كلمة المرور', 'password', '8 خانات على الأقل') + f('br-p2', 'تأكيد كلمة المرور', 'password', '••••••••') + '<button type="button" class="br-main" data-br-signup>إنشاء الحساب</button></div></div>';
    (page.querySelector('.act-login-center') || page).insertBefore(box, page.querySelector('.act-login-footer')); page.classList.add('br-skin');
    let photo = '';
    /* رسائل البرنامج بتظهر جوه الكارت كمان، مش بس في نافذة منبثقة */
    const say = m => { const n = $('br-msg'); n.textContent = m || ''; n.hidden = !m; if (m) n.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
    const native = window.alert.bind(window);
    window.alert = m => { if (page.style.display !== 'none' && page.getClientRects().length) say(String(m)); else native(m); };
    const busy = () => { const pairs = [['email-login-button', '[data-br-login]', 'تسجيل الدخول'], ['create-account-button', '[data-br-signup]', 'إنشاء الحساب']]; pairs.forEach(x => { const o = $(x[0]), m = box.querySelector(x[1]); if (o && m) { m.disabled = o.disabled; m.textContent = o.disabled ? 'ثانية واحدة…' : x[2]; } }); };
    ['email-login-button', 'create-account-button'].forEach(id => { const o = $(id); if (o) new MutationObserver(busy).observe(o, { attributes: true, childList: true }); });
    box.addEventListener('click', () => say(''), true);
    const tab = t => { box.querySelectorAll('[data-br-tab]').forEach(b => b.classList.toggle('on', b.dataset.brTab === t)); box.querySelectorAll('[data-br-pane]').forEach(p => { p.hidden = p.dataset.brPane !== t; }); };
    const fill = (email, pass) => { $('login-email').value = email; $('login-password').value = pass; };
    box.addEventListener('click', e => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.hasAttribute('data-br-theme')) { const n = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light'; localStorage.setItem('actPhoneManager_theme', n); document.documentElement.dataset.theme = n; return; }
      if (t.hasAttribute('data-br-lang')) { localStorage.setItem('actPhoneManager_language', localStorage.getItem('actPhoneManager_language') === 'en' ? 'ar' : 'en'); location.reload(); return; }
      if (t.dataset.brTab) return tab(t.dataset.brTab);
      if (t.dataset.brEye) { const i = $(t.dataset.brEye); i.type = i.type === 'password' ? 'text' : 'password'; return; }
      if (t.dataset.brProxy) { if (val('br-email')) $('login-email').value = val('br-email'); const o = $(t.dataset.brProxy); if (o) o.click(); return; }
      if (t.hasAttribute('data-br-login')) { fill(val('br-email'), $('br-pass').value); $('email-login-button').click(); return; }
      if (t.hasAttribute('data-br-signup')) {
        const d = { owner: val('br-own'), name: val('br-sn'), field: val('br-field'), phone: val('br-ph'), address: val('br-ad'), photo }, email = val('br-em2'), p = $('br-p1').value;
        if (!d.owner || !d.name || !d.field || !d.phone || !d.address || !email) return alert('كمّل الخانات الإجبارية.');
        if (p.length < 8 || /^(0123456789|1234567890)/.test(p) || '01234567890123456789'.includes(p) || /^(.)\1+$/.test(p)) return alert('كلمة المرور 8 خانات على الأقل ومش متسلسلة.');
        if (p !== $('br-p2').value) return alert('كلمتا المرور غير متطابقتين.');
        localStorage.setItem('act_pending_shop:' + email.toLowerCase(), JSON.stringify(d));
        fill(email, p); $('create-account-button').click();
      }
    });
    box.addEventListener('change', async e => {
      if (e.target.id === 'br-file' && e.target.files[0]) { photo = await savePhoto(e.target.files[0]); if (photo) $('br-upt').textContent = '✅ الصورة اتضافت'; }
      if (e.target.id === 'br-sn' && val('br-sn') && window.actShopNames) window.actShopNames.exists(norm(val('br-sn'))).then(x => { $('br-dup').hidden = !x; }).catch(() => {});
    });
  }
  /* بيانات التسجيل بتتربط بالحساب أول ما يدخل */
  function applyPending() {
    const email = window.actAuthEmail ? String(window.actAuthEmail() || '').toLowerCase() : ''; if (!email) return;
    const raw = localStorage.getItem('act_pending_shop:' + email); if (!raw) return;
    const d = JSON.parse(raw); if (!profile().name) wr(key('shop_profile'), d);
    localStorage.removeItem('act_pending_shop:' + email);
    try { window.actShopNames && window.actShopNames.add(norm(d.name)).catch(() => {}); } catch (_) {}
  }

  window.actBranches = { scan: quickScan, fullScan: scan, sellers, addBranch, editShop, profile, branchName, list: branches, switchTo };
  const tick = () => { buildLogin(); try { applyPending(); } catch (_) {} const m = $('main-page'); if (m && m.getClientRects().length) paintHome(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tick); else tick();
  setInterval(tick, 2000);
})();
