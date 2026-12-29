/* ACT TRAINING PLUS — مركز تدريب: متدربين، كورسات، حضور، اختبارات، مصاريف، شهادات، مهتمين */
(function () {
  'use strict';
  const M = window.actMaintUtil; if (!M) return;
  const { $, esc, num, fmt, K, rd, wr, rid, today, dayName } = M;
  const KEY = () => K('training_plus');
  const load = () => Object.assign({ courses: [], students: [], pays: [], exams: [], leads: [] }, rd(KEY(), {}));
  const boss = () => !window.actAccess || !window.actAccess.isMgr || window.actAccess.isMgr();
  const T = { tab: 'home', id: '', q: '', photo: '', last: '' };
  const TABS = [['home', '🏠', 'الرئيسية', '#0f766e,#2dd4bf'], ['students', '🧑‍🎓', 'المتدربين', '#2563eb,#38bdf8'], ['courses', '📚', 'الكورسات', '#7c3aed,#c084fc'], ['att', '🗓️', 'الحضور', '#0891b2,#22d3ee'], ['exams', '📝', 'الاختبارات', '#ea580c,#fbbf24'], ['money', '💳', 'المصاريف', '#059669,#34d399'], ['leads', '📞', 'المهتمين', '#be185d,#f472b6'], ['trainers', '👨‍🏫', 'المدربين', '#be123c,#fb7185']];
  const left = s => Math.max(0, num(s.total) - num(s.paid));
  const card = (h, c) => '<div class="tp-card ' + (c || '') + '">' + h + '</div>';
  const row = h => '<div class="tp-row">' + h + '</div>';
  const mut = h => '<span class="tp-m">' + h + '</span>';
  const btn = (t, a, c) => '<button type="button" class="tp-b ' + (c || '') + '" ' + a + '>' + t + '</button>';
  const inp = (id, ph, type, val) => '<input class="tp-in" id="' + id + '" type="' + (type || 'text') + '" placeholder="' + ph + '" value="' + esc(val || '') + '">';
  const sel = (id, opts, val) => '<select class="tp-in" id="' + id + '">' + opts.map(o => '<option value="' + esc(o[0]) + '"' + (o[0] === val ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select>';
  const bar = p => '<div class="tp-bar" style="flex:1"><i style="width:' + Math.min(100, p) + '%"></i></div>';
  const empty = t => card(mut(t));
  const course = (d, id) => d.courses.find(c => c.id === id) || { name: 'بدون كورس' };
  const pic = s => s.photo ? '<img class="tp-pic" alt="" data-ref="' + esc(s.photo) + '">' : '<span class="tp-pic">' + esc((s.name || '؟').charAt(0)) + '</span>';
  /* نسبة الحضور = أيام حضوره ÷ أيام المحاضرات المسجلة للكورس */
  const sessions = (d, cid) => new Set(d.students.filter(s => s.courseId === cid).flatMap(s => Object.keys(s.att || {})));
  const rate = (d, s) => { const n = sessions(d, s.courseId).size; return n ? Math.round(Object.keys(s.att || {}).length / n * 100) : 0; };
  const person = (d, s, extra) => card(row('<button type="button" class="tp-who" data-tp-open="' + esc(s.id) + '">' + pic(s) + '<span><b>' + esc(s.name) + '</b><small>' + esc(course(d, s.courseId).name) + ' • ' + esc(s.phone || 'بدون رقم') + '</small></span></button>' + (extra || '')));
  const courseOpts = d => [['', '— اختر الكورس —']].concat(d.courses.map(c => [c.id, c.name + ' — ' + fmt(c.price) + ' ج']));

  const VIEW = {
    home(d) {
      const t = today(), present = d.students.filter(s => (s.att || {})[t]).length, late = d.students.filter(s => left(s) > 0);
      return card('<b>📅 ' + esc(dayName(t)) + ' ' + t + '</b>' + row(mut('حاضرين النهارده: ' + present + ' من ' + d.students.length))) +
        '<h3 class="tp-h">الكورسات الشغالة</h3>' + (d.courses.map(c => { const n = d.students.filter(s => s.courseId === c.id).length; return card(row('<b style="flex:1">📚 ' + esc(c.name) + '</b>' + mut(n + ' متدرب')) + row(mut('🕒 ' + esc(c.schedule || 'المواعيد مش متحددة') + ' • 🚪 ' + esc(c.room || '—')))); }).join('') || empty('ابدأ بإضافة كورس من «الكورسات».')) +
        (boss() ? '<h3 class="tp-h">عليهم مصاريف (' + late.length + ')</h3>' + (late.slice(0, 5).map(s => person(d, s, mut(fmt(left(s)) + ' ج'))).join('') || empty('مفيش متأخرات.')) : '');
    },
    students(d) {
      const q = T.q.toLowerCase(), list = d.students.filter(s => !q || [s.name, s.phone, s.nationalId, course(d, s.courseId).name].join(' ').toLowerCase().includes(q));
      return card('<b>➕ تسجيل متدرب</b>' + row(inp('tp-sn', 'الاسم بالكامل') + inp('tp-sp', 'رقم الواتساب', 'tel')) + row(inp('tp-si', 'الرقم القومي') + inp('tp-sg', 'رقم ولي الأمر', 'tel')) + row(sel('tp-sc', courseOpts(d)) + inp('tp-sd', 'المدفوع مقدمًا', 'number')) + row('<label class="tp-b g">📷 صورة المتدرب<input type="file" accept="image/*" hidden data-tp-photo></label>' + (T.photo ? mut('✅ الصورة اتضافت') : '') + btn('💾 تسجيل المتدرب', 'data-tp-adds'))) +
        row(inp('tp-q', 'ابحث بالاسم أو الرقم أو الكورس', 'search', T.q)) + '<div id="tp-results">' + (list.map(s => person(d, s, mut('حضور ' + rate(d, s) + '%'))).join('') || empty('مفيش متدربين.')) + '</div>';
    },
    profile(d) {
      const s = d.students.find(x => x.id === T.id); if (!s) { T.tab = 'students'; return VIEW.students(d); }
      const c = course(d, s.courseId), grades = d.exams.filter(e => e.courseId === s.courseId), money = boss();
      return row(btn('→ كل المتدربين', 'data-tp-tab="students"', 'g')) +
        card(row(pic(s) + '<span style="flex:1"><b>' + esc(s.name) + '</b><br>' + mut(esc(c.name)) + '</span>') + row(mut('📞 ' + esc(s.phone || '—') + ' • ولي الأمر ' + esc(s.guardian || '—'))) + row(mut('🪪 ' + esc(s.nationalId || '—') + ' • انضم ' + esc(s.joined || '—'))) + row('<label class="tp-b g">📷 تغيير الصورة<input type="file" accept="image/*" hidden data-tp-photo="' + esc(s.id) + '"></label>' + (s.phone ? btn('📲 واتساب', 'data-tp-wa="' + esc(s.id) + '"', 'ok') : ''))) +
        card('<b>🗓️ الحضور: ' + rate(d, s) + '%</b>' + row(bar(rate(d, s)) + mut(Object.keys(s.att || {}).length + ' من ' + sessions(d, s.courseId).size + ' محاضرة'))) +
        card('<b>📝 الدرجات</b>' + (grades.map(e => row('<span style="flex:1">' + esc(e.name) + '</span>' + mut((e.scores[s.id] ?? '—') + ' / ' + e.max))).join('') || row(mut('لسه مفيش اختبارات.')))) +
        (money ? card('<b>💳 المصاريف</b>' + row(mut('المطلوب ' + fmt(s.total) + ' • المدفوع ' + fmt(s.paid) + ' • الباقي ' + fmt(left(s)) + ' ج')) + row(inp('tp-pay', 'دفعة جديدة', 'number') + btn('💵 تسجيل', 'data-tp-pay="' + esc(s.id) + '"', 'ok')) + d.pays.filter(p => p.studentId === s.id).reverse().map(p => row('<span style="flex:1">' + fmt(p.amount) + ' ج</span>' + mut(esc(p.date)) + btn('🧾 إيصال', 'data-tp-rec="' + esc(p.id) + '"', 'g'))).join('')) : '') +
        card('<b>📌 ملاحظات</b>' + row(inp('tp-note', 'اكتب ملاحظة', 'text', s.note) + btn('حفظ', 'data-tp-note="' + esc(s.id) + '"'))) +
        row(btn('🏅 شهادة إتمام', 'data-tp-cert="' + esc(s.id) + '"') + (money ? btn('🗑 حذف المتدرب', 'data-tp-dels="' + esc(s.id) + '"', 'bad') : ''));
    },
    courses(d) {
      return card('<b>➕ كورس جديد</b>' + row(inp('tp-cn', 'اسم الكورس') + inp('tp-ct', 'المدرب')) + row(inp('tp-cs', 'الأيام والساعة (السبت 6م)') + inp('tp-cr', 'القاعة')) + row(inp('tp-cf', 'تاريخ البداية', 'date') + inp('tp-cl', 'عدد المحاضرات', 'number')) + row(inp('tp-cm', 'المقاعد', 'number') + inp('tp-cp', 'السعر', 'number') + btn('💾 إضافة', 'data-tp-addc'))) +
        (d.courses.map(c => { const n = d.students.filter(s => s.courseId === c.id).length, done = sessions(d, c.id).size, seats = num(c.seats); return card(row('<b style="flex:1">📚 ' + esc(c.name) + '</b>' + mut(fmt(c.price) + ' ج') + (boss() ? btn('🗑', 'data-tp-delc="' + esc(c.id) + '"', 'bad') : '')) + row(mut('👨‍🏫 ' + esc(c.trainer || '—') + ' • 🕒 ' + esc(c.schedule || '—') + ' • 🚪 ' + esc(c.room || '—') + ' • يبدأ ' + esc(c.start || '—'))) + row(mut('المتدربين ' + n + (seats ? ' من ' + seats : '')) + bar(seats ? n / seats * 100 : 0)) + row(mut('المحاضرات ' + done + (c.lectures ? ' من ' + c.lectures : '')) + bar(c.lectures ? done / c.lectures * 100 : 0))); }).join('') || empty('لسه مفيش كورسات.'));
    },
    att(d) {
      const date = T.date || today(), list = d.students.filter(s => !T.course || s.courseId === T.course);
      return card(row(sel('tp-ac', [['', 'كل الكورسات']].concat(d.courses.map(c => [c.id, c.name])), T.course) + inp('tp-ad', '', 'date', date)) + row(mut('حاضر ' + list.filter(s => (s.att || {})[date]).length + ' من ' + list.length) + btn('✅ الكل حاضر', 'data-tp-all', 'g'))) +
        (list.map(s => person(d, s, btn((s.att || {})[date] ? '✅ حاضر' : 'غايب', 'data-tp-att="' + esc(s.id) + '"', (s.att || {})[date] ? 'ok' : 'g'))).join('') || empty('مفيش متدربين.'));
    },
    exams(d) {
      return card('<b>➕ اختبار جديد</b>' + row(inp('tp-en', 'اسم الاختبار') + sel('tp-ec', courseOpts(d)) + inp('tp-em', 'الدرجة النهائية', 'number') + btn('💾 إضافة', 'data-tp-adde'))) +
        (d.exams.slice().reverse().map(e => card(row('<b style="flex:1">📝 ' + esc(e.name) + ' — ' + esc(course(d, e.courseId).name) + '</b>' + mut('من ' + e.max) + (boss() ? btn('🗑', 'data-tp-dele="' + esc(e.id) + '"', 'bad') : '')) + d.students.filter(s => s.courseId === e.courseId).map(s => row('<span style="flex:1">' + esc(s.name) + '</span><input class="tp-in tp-score" type="number" data-tp-score="' + esc(e.id) + '|' + esc(s.id) + '" value="' + esc(e.scores[s.id] ?? '') + '" placeholder="الدرجة">')).join(''))).join('') || empty('لسه مفيش اختبارات.'));
    },
    money(d) {
      const m = today().slice(0, 7), sum = a => a.reduce((t, p) => t + num(p.amount), 0);
      return card('<b>محصل النهارده: ' + fmt(sum(d.pays.filter(p => p.date === today()))) + ' ج</b>' + row(mut('الشهر ده ' + fmt(sum(d.pays.filter(p => String(p.date).startsWith(m)))) + ' ج • الباقي على المتدربين ' + fmt(d.students.reduce((t, s) => t + left(s), 0)) + ' ج'))) +
        '<h3 class="tp-h">المتأخرين</h3>' + (d.students.filter(s => left(s) > 0).map(s => person(d, s, mut(fmt(left(s)) + ' ج') + (s.phone ? btn('📲 تذكير', 'data-tp-wa="' + esc(s.id) + '"', 'g') : ''))).join('') || empty('مفيش متأخرات.')) +
        '<h3 class="tp-h">آخر الدفعات</h3>' + (d.pays.slice(-30).reverse().map(p => card(row('<b style="flex:1">' + fmt(p.amount) + ' ج — ' + esc((d.students.find(s => s.id === p.studentId) || {}).name || 'محذوف') + '</b>' + mut(esc(p.date)) + btn('🧾', 'data-tp-rec="' + esc(p.id) + '"', 'g')))).join('') || empty('لا توجد دفعات.'));
    },
    leads(d) {
      return card('<b>➕ شخص مهتم</b>' + row(inp('tp-ln', 'الاسم') + inp('tp-lp', 'الموبايل', 'tel') + inp('tp-lc', 'مهتم بإيه') + btn('💾 حفظ', 'data-tp-addl'))) +
        (d.leads.slice().reverse().map(l => card(row('<b style="flex:1">' + esc(l.name) + '</b>' + mut(esc(l.interest || '—') + ' • ' + esc(l.date))) + row(btn('📲 واتساب', 'data-tp-wal="' + esc(l.id) + '"', 'ok') + btn('✅ سجّله متدرب', 'data-tp-conv="' + esc(l.id) + '"') + btn('🗑', 'data-tp-dell="' + esc(l.id) + '"', 'bad')))).join('') || empty('سجل هنا اللي بيسأل ولسه ما اشتركش.'));
    },
    trainers() { return ''; }
  };

  function html(d) {
    const m = today().slice(0, 7), stats = [['المتدربين', d.students.length], ['الكورسات', d.courses.length], ['حضور اليوم', d.students.filter(s => (s.att || {})[today()]).length]];
    if (boss()) stats.push(['محصل الشهر', fmt(d.pays.filter(p => String(p.date).startsWith(m)).reduce((t, p) => t + num(p.amount), 0))]);
    const hero = '<div class="pu-hero" style="background:linear-gradient(135deg,#064e3b,#059669 60%,#34d399)"><div class="pu-hero-top"><div><small>TRAINING</small><h2>🎓 مركز التدريب</h2><p>التسجيل والمجموعات والحضور والاختبارات والشهادات</p></div></div><div class="pu-tiles">' + stats.map(t => '<div><span>' + t[0] + '</span><b>' + t[1] + '</b></div>').join('') + '</div></div>';
    const cur = T.tab === 'profile' ? 'students' : T.tab;
    const tabs = '<div class="pu-cats" style="margin:10px 0">' + TABS.filter(t => t[0] !== 'money' || boss()).map(t => '<button type="button" class="pu-cc' + (cur === t[0] ? ' on' : '') + '" data-tp-tab="' + t[0] + '"><span class="pu-ci" style="background:linear-gradient(135deg,' + t[3] + ')">' + t[1] + '</span><strong>' + t[2] + '</strong></button>').join('') + '</div>';
    if (T.tab === 'money' && !boss()) T.tab = 'home';
    return hero + tabs + '<div class="tp-list">' + VIEW[T.tab](d) + '</div>';
  }
  function paint(force) {
    const sec = $('training-section'); if (!sec) return; let box = $('act-tp');
    if (!box) { box = document.createElement('div'); box.id = 'act-tp'; box.className = 'tp'; const h = sec.querySelector('.act-module-heading'); if (h) h.after(box); else sec.appendChild(box);
      box.addEventListener('click', onClick); box.addEventListener('change', onChange); box.addEventListener('input', e => { if (e.target.id !== 'tp-q') return; T.q = e.target.value; const h2 = document.createElement('div'); h2.innerHTML = VIEW.students(load()); $('tp-results').innerHTML = h2.querySelector('#tp-results').innerHTML; hydrate(box); }); force = true; }
    const sig = JSON.stringify(load()) + boss() + today();
    if (!force && sig === T.last) return;
    const ae = document.activeElement; if (!force && ae && box.contains(ae) && /INPUT|SELECT/.test(ae.tagName)) return;
    T.last = sig; box.innerHTML = html(load()); hydrate(box);
    [...sec.children].forEach(c => { if (c === box || c.classList.contains('act-extra-back') || c.classList.contains('act-module-heading')) return; c.style.display = T.tab === 'trainers' ? '' : 'none'; });
  }
  const hydrate = box => { try { window.actHydrateImages && window.actHydrateImages(box); } catch (_) {} };
  const v = id => (($(id) || {}).value || '').trim();
  const wa = (phone, text) => window.actMaintOpenWA && window.actMaintOpenWA(phone, text);
  function sheet(title, body) {
    const w = window.open('', '_blank'); if (!w) { alert('اسمح بالنوافذ المنبثقة.'); return; }
    w.document.write('<html dir="rtl"><head><meta charset="utf-8"><title>' + title + '</title><style>body{font-family:Tahoma,Arial;text-align:center;padding:50px;border:10px double #2563eb;margin:20px}h1{color:#1d4ed8}h2{font-size:30px}p{font-size:19px}</style></head><body><h1>' + title + '</h1>' + body + '<p style="margin-top:50px">التوقيع: ______________</p><script>setTimeout(function(){print()},400)<\/script></body></html>'); w.document.close();
  }
  function done(d, force) { if (wr(KEY(), d) !== false) paint(force !== false); }
  async function onChange(e) {
    const t = e.target;
    if (t.id === 'tp-ac') { T.course = t.value; paint(true); return; }
    if (t.id === 'tp-ad') { T.date = t.value; paint(true); return; }
    if (t.dataset.tpScore) { const [eid, sid] = t.dataset.tpScore.split('|'), d = load(), x = d.exams.find(a => a.id === eid); if (t.value === '') delete x.scores[sid]; else x.scores[sid] = Math.min(x.max, Math.max(0, num(t.value))); t.value = x.scores[sid] ?? ''; wr(KEY(), d); T.last = JSON.stringify(load()) + boss() + today(); return; }
    if (t.hasAttribute('data-tp-photo') && t.files[0]) {
      let ref = '';
      try { const data = await window.actReadImage(t.files[0], 600); ref = data && await window.actImgDB.put(data); } catch (_) {}
      if (!ref) { alert('تعذر قراءة الصورة.'); return; }
      const id = t.getAttribute('data-tp-photo');
      if (id) { const d = load(); d.students.find(s => s.id === id).photo = ref; done(d); }
      else { T.photo = ref; t.closest('.tp-row').insertAdjacentHTML('beforeend', mut('✅ الصورة اتضافت')); }
    }
  }
  function onClick(e) {
    const t = e.target.closest('button'); if (!t) return; const d = load(), ds = t.dataset, has = a => t.hasAttribute(a);
    const st = id => d.students.find(x => x.id === id);
    if (ds.tpTab) { T.tab = ds.tpTab; T.photo = ''; paint(true); return; }
    if (ds.tpOpen) { T.tab = 'profile'; T.id = ds.tpOpen; paint(true); $('act-tp').scrollIntoView(); return; }
    if ((ds.tpPay || ds.tpDels || ds.tpDelc || ds.tpDele || ds.tpRec) && !boss()) { alert('العملية دي للمدير بس 🔒'); return; }
    if (has('data-tp-addc')) { if (!v('tp-cn')) return alert('اكتب اسم الكورس.'); d.courses.push({ id: rid('co'), name: v('tp-cn'), trainer: v('tp-ct'), schedule: v('tp-cs'), room: v('tp-cr'), start: v('tp-cf'), lectures: num(v('tp-cl')), seats: num(v('tp-cm')), price: num(v('tp-cp')) }); return done(d); }
    if (has('data-tp-adds')) {
      const c = d.courses.find(x => x.id === v('tp-sc')); if (!v('tp-sn')) return alert('اكتب اسم المتدرب.'); if (!c) return alert('اختر الكورس.');
      if (num(c.seats) && d.students.filter(s => s.courseId === c.id).length >= num(c.seats)) return alert('الكورس اكتمل.');
      const first = Math.min(num(c.price), Math.max(0, num(v('tp-sd'))));
      const s = { id: rid('stu'), name: v('tp-sn'), phone: v('tp-sp'), nationalId: v('tp-si'), guardian: v('tp-sg'), courseId: c.id, total: num(c.price), paid: first, joined: today(), att: {}, photo: T.photo };
      if (first) d.pays.push({ id: rid('pay'), studentId: s.id, amount: first, date: today() });
      d.students.push(s); d.leads = d.leads.filter(l => l.id !== T.lead); T.lead = ''; T.photo = ''; return done(d);
    }
    if (ds.tpPay) { const a = num(v('tp-pay')), s = st(ds.tpPay); if (a <= 0 || a > left(s)) return alert('اكتب مبلغ لا يزيد عن الباقي (' + fmt(left(s)) + ' ج).'); s.paid = num(s.paid) + a; d.pays.push({ id: rid('pay'), studentId: s.id, amount: a, date: today() }); try { window.actLogEvent && window.actLogEvent('training-pay', '💵 دفعة متدرب — ' + s.name, fmt(a) + ' ج', { amount: a }); } catch (_) {} return done(d); }
    if (ds.tpNote) { st(ds.tpNote).note = v('tp-note'); done(d); return; }
    if (ds.tpAtt || has('data-tp-all')) { const date = T.date || today(), list = ds.tpAtt ? [st(ds.tpAtt)] : d.students.filter(s => !T.course || s.courseId === T.course); list.forEach(s => { s.att = s.att || {}; if (ds.tpAtt && s.att[date]) delete s.att[date]; else s.att[date] = true; }); return done(d); }
    if (has('data-tp-adde')) { if (!v('tp-en') || !v('tp-ec') || num(v('tp-em')) <= 0) return alert('اكتب الاسم واختر الكورس والدرجة النهائية.'); d.exams.push({ id: rid('ex'), name: v('tp-en'), courseId: v('tp-ec'), max: num(v('tp-em')), date: today(), scores: {} }); return done(d); }
    if (has('data-tp-addl')) { if (!v('tp-ln')) return alert('اكتب الاسم.'); d.leads.push({ id: rid('ld'), name: v('tp-ln'), phone: v('tp-lp'), interest: v('tp-lc'), date: today() }); return done(d); }
    if (ds.tpConv) { const l = d.leads.find(x => x.id === ds.tpConv); T.tab = 'students'; T.lead = l.id; paint(true); $('tp-sn').value = l.name; $('tp-sp').value = l.phone || ''; return; }
    if (ds.tpWal) { const l = d.leads.find(x => x.id === ds.tpWal); return wa(l.phone, 'أهلًا ' + l.name + ' 👋 بخصوص استفسارك عن ' + (l.interest || 'كورساتنا')); }
    if (ds.tpWa) { const s = st(ds.tpWa); return wa(s.phone, 'مرحبًا ' + s.name + ' 👋' + (boss() && left(s) ? '\nتذكير بمتبقي مصاريف الكورس: ' + fmt(left(s)) + ' ج.' : '')); }
    if (ds.tpRec) { const p = d.pays.find(x => x.id === ds.tpRec), s = st(p.studentId) || {}; return sheet('إيصال استلام', '<h2>' + esc(s.name || '') + '</h2><p>المبلغ: ' + fmt(p.amount) + ' ج</p><p>' + esc(course(d, s.courseId).name) + ' • ' + esc(p.date) + '</p>'); }
    if (ds.tpCert) { const s = st(ds.tpCert); return sheet('شهادة إتمام كورس', '<p>تشهد إدارة المركز بأن</p><h2>' + esc(s.name) + '</h2><p>أتم كورس</p><h2>' + esc(course(d, s.courseId).name) + '</h2><p>' + today() + '</p>'); }
    if (ds.tpDels && confirm('حذف المتدرب وسجله؟')) { d.students = d.students.filter(s => s.id !== ds.tpDels); T.tab = 'students'; return done(d); }
    if (ds.tpDelc && confirm('حذف الكورس؟')) { d.courses = d.courses.filter(c => c.id !== ds.tpDelc); return done(d); }
    if (ds.tpDele && confirm('حذف الاختبار؟')) { d.exams = d.exams.filter(x => x.id !== ds.tpDele); return done(d); }
    if (ds.tpDell && confirm('حذف؟')) { d.leads = d.leads.filter(x => x.id !== ds.tpDell); return done(d); }
  }
  setInterval(() => { const s = $('training-section'); if (s && getComputedStyle(s).display !== 'none') paint(); }, 1000);
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#more-training')) { T.tab = 'home'; setTimeout(() => paint(true), 60); } }, true);
})();
