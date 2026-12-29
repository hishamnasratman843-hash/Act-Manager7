/* تبديل مكان الأيقونات: الشكل القديم / الجديد */
(function () {
  'use strict';
  const VERSION = 'إصدار 90', KEY = 'act_layout', root = document.documentElement, $ = id => document.getElementById(id);
  const P = {
    home: 'M3 11l9-8 9 8M5 10v10h14V10', cart: 'M3 4h2l2.5 12h11L21 7H6M9 20h.01M17 20h.01', phone: 'M7 2h10v20H7zM11 18h2',
    wrench: 'M15 4a5 5 0 00-5 6.5L3 17.5 6.5 21l7-7A5 5 0 0020 9l-3 3-4-1-1-4z', menu: 'M4 6h16M4 12h16M4 18h16', box: 'M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8',
    wallet: 'M3 6h16v14H3zM3 6l13-3v3M15 13h.01', chart: 'M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3', user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6',
    gear: 'M12 15a3 3 0 100-6 3 3 0 000 6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2', dot: 'M12 8a4 4 0 100 8 4 4 0 000-8z',
    moon: 'M20 14A8 8 0 019 3a9 9 0 1011 11z', chat: 'M4 4h16v13H9l-5 4z', out: 'M10 4H4v16h6M9 12h11M16 8l4 4-4 4'
  };
  const svg = n => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + P[n] + '"/></svg>';
  /* [الاسم، الأيقونة، زر الشريط أو بداية عنوان كارت المزيد] */
  const GROUPS = [
    ['الرئيسية', [['الصفحة الرئيسية', 'home', '#nav-home'], ['بيع سريع', 'cart', 'بيع سريع'], ['اسكان إكسسوار', 'phone', '!scan'], ['سجل البائعين', 'chart', '!sellers']]],
    ['البيع والشراء', [['المبيعات', 'cart', '#nav-sales'], ['المشتريات والموردين', 'box', 'المشتريات والموردين'], ['الأجهزة', 'phone', '#nav-devices'], ['المقايضة', 'phone', 'المقايضة'], ['الأقساط', 'wallet', 'الأقساط'], ['مركز التذكيرات', 'chat', 'مركز التذكيرات']]],
    ['المخزن', [['الإكسسوارات', 'box', 'الإكسسوارات'], ['قطع الغيار', 'gear', 'قطع الغيار'], ['الجرد وملصقات الأسعار', 'box', 'الجرد وملصقات']]],
    ['الصيانة والأمان', [['الصيانة والعملاء', 'wrench', 'العملاء والصيانة'], ['سجل الصيانة', 'wrench', 'سجل الصيانة'], ['جواز الجهاز', 'phone', 'جواز الجهاز'], ['فحص الجهاز', 'phone', 'فحص الجهاز'], ['موبايلي مسروق', 'phone', 'موبايلي مسروق']]],
    ['الحسابات والتقارير', [['الخزنة والمحفظة', 'wallet', 'الخزنة والمحفظة'], ['الورديات', 'wallet', 'الورديات'], ['إقفال اليوم', 'chart', 'إقفال اليوم'], ['سجل العمليات', 'chart', 'سجل العمليات'], ['تقرير الأرباح', 'chart', 'تقرير الأرباح'], ['تقارير المحل', 'chart', 'تقارير المحل']]],
    ['العاملين', [['العاملين', 'user', 'العاملين حضور'], ['عمّال اليومية', 'user', 'عمّال اليومية'], ['الأهداف والعمولات', 'chart', 'الأهداف'], ['الموظفين والصلاحيات', 'user', 'الموظفين والصلاحيات'], ['مركز التدريب', 'user', 'مركز التدريب']]],
    ['البرنامج', [['المساعد الذكي', 'dot', 'المساعد الذكي'], ['النسخ الاحتياطي', 'box', 'نسخة احتياطية'], ['الإعدادات', 'gear', 'الإعدادات'], ['حسابي', 'user', '#nav-account']]]
  ];
  const BOTTOM = [['الرئيسية', 'home', '#nav-home'], ['المبيعات', 'cart', '#nav-sales'], ['الأجهزة', 'phone', '#nav-devices'], ['الصيانة', 'wrench', 'العملاء والصيانة'], ['المزيد', 'menu', '#nav-more']];
  const btn = i => '<button type="button" data-al="' + i[2] + '">' + svg(i[1]) + '<span>' + i[0] + '</span></button>';
  const get = () => { try { return localStorage.getItem(KEY) === 'old' ? 'old' : 'new'; } catch (_) { return 'new'; } };

  function target(key) {
    if (key[0] === '#') return document.querySelector(key);
    return Array.from(document.querySelectorAll('#more-section [data-more-go]')).find(e => (e.dataset.t || '').indexOf(key) === 0);
  }
  function run(key) {
    /* أقسام «المزيد» بتتفتح من صفحة المزيد نفسها زي الأصل */
    if (key[0] !== '#') { const m = $('nav-more'); if (m) m.click(); }
    const el = target(key); if (el) el.click();
  }
  /* نبدأ دايمًا من الرئيسية علشان مفيش قسم يفضل ظاهر تحت التاني */
  function open(key) { if (key !== '#nav-home') { const h = $('nav-home'); if (h) h.click(); } run(key); }
  const can = key => !window.actAccess || !window.actAccess.allowed || window.actAccess.allowed(key);
  /* الأقسام المقفولة على الموظف مش بتظهر أصلًا */
  function locks() { document.querySelectorAll('#al-side [data-al],#al-bottom [data-al]').forEach(b => { const k = b.dataset.al; if (k.charAt(0) !== '!') { const off = !can(k); if (b.hidden !== off) b.hidden = off; } }); }
  function go(key) {
    if (!can(key)) { window.actAccess.deny(key); return; }
    const page = $('pro-page');
    if (page && !page.hidden && window.actProClose) {
      /* ننتظر رجوع المتصفح قبل فتح القسم الجديد */
      let done = false; const next = () => { if (done) return; done = true; window.removeEventListener('popstate', next); setTimeout(() => open(key), 30); };
      window.addEventListener('popstate', next); setTimeout(next, 400); if (window.actNoReturnToMore) window.actNoReturnToMore(); window.actProClose();
    } else open(key);
    document.querySelectorAll('[data-al]').forEach(b => b.classList.toggle('on', b.dataset.al === key));
  }
  function theme() {
    const t = $('theme-toggle');
    if (t) t.click();
    else { const n = root.dataset.theme === 'light' ? 'dark' : 'light'; try { localStorage.setItem('actPhoneManager_theme', n); } catch (_) {} root.dataset.theme = n; }
    const s = $('act-settings-theme'); if (s) s.value = root.dataset.theme;
  }
  function setMode(m) { try { localStorage.setItem(KEY, m); } catch (_) {} apply(); }

  /* كارت الحساب: الصورة والاسم والصفة والحالة */
  function userCard() {
    let ses = null; try { ses = window.actAccess && window.actAccess.session(); } catch (_) {}
    const staff = !!ses && ses.type === 'staff';
    const nameEl = $('top-profile-name'), img = $('top-profile-photo');
    const mg = (!staff && window.actAccess && window.actAccess.mgr && window.actAccess.mgr()) || {};
    const name = (staff && ses.name) || mg.name || (nameEl && (nameEl.dataset.owner !== undefined ? nameEl.dataset.owner : nameEl.textContent.trim())) || 'حسابي';
    const src = (window.actAccess && window.actAccess.photo && window.actAccess.photo()) || (!staff && img && img.getAttribute('src')) || '';
    const state = navigator.onLine ? 'نشط' : 'نشط · بدون نت';
    const sig = [name, src, staff, state].join('|');
    document.querySelectorAll('.al-user').forEach(c => {
      if (c.dataset.sig === sig) return; c.dataset.sig = sig;
      const pic = document.createElement(src ? 'img' : 'i'); if (src) { pic.src = src; pic.alt = ''; } else pic.textContent = name.charAt(0);
      const info = document.createElement('span'), b = document.createElement('b'), sm = document.createElement('small'), em = document.createElement('em');
      b.textContent = name; sm.textContent = staff ? 'موظف' : 'مدير الحساب'; em.textContent = state; info.append(b, sm);
      c.replaceChildren(pic, info, em);
    });
  }
  function moreCard() {
    const m = $('more-section'); if (!m || m.querySelector('.al-user')) return;
    const c = document.createElement('button'); c.type = 'button'; c.className = 'al-user'; c.dir = 'rtl';
    c.addEventListener('click', () => go('#nav-account')); m.prepend(c);
  }
  function build() {
    if ($('al-side')) return;
    const a = document.createElement('aside'); a.id = 'al-side'; a.dir = 'rtl';
    a.innerHTML = '<div class="al-head"><b>ACT</b><span>ACT Manager · ' + VERSION + '</span></div><button type="button" class="al-user" data-al="#nav-account"></button><div class="al-scroll">' +
      GROUPS.map((g, i) => '<details open><summary>' + g[0] + '</summary>' + g[1].map(btn).join('') + '</details>').join('') +
      '</div><div class="al-foot">' + btn(['فاتح / داكن', 'moon', '!theme']) + '<div>' + btn(['الدعم', 'chat', '!help']) + btn(['تسجيل الخروج', 'out', '!out']) + '</div></div>';
    const n = document.createElement('nav'); n.id = 'al-bottom'; n.dir = 'rtl'; n.innerHTML = BOTTOM.map(btn).join('');
    document.body.append(a, n);
    [a, n].forEach(box => box.addEventListener('click', e => {
      const b = e.target.closest('[data-al]'); if (!b) return; const k = b.dataset.al;
      if (k === '!theme') theme();
      else if (k === '!scan') window.actBranches.scan();
      else if (k === '!sellers') window.actBranches.sellers();
      else if (k === '!help') { const h = $('act-owner-contact-launch'); if (h) h.click(); }
      else if (k === '!out') { const o = $('mobile-nav-logout'); if (o) o.click(); }
      else go(k);
    }));
  }
  function chooser() {
    const old = $('al-pick'); if (old) old.remove();
    const el = document.createElement('div'); el.id = 'al-pick'; el.dir = 'rtl';
    const phone = m => '<i class="al-mini ' + m + '"><u></u><u></u><u></u><s></s></i>';
    const item = (m, t, d) => '<button type="button" data-al-mode="' + m + '" class="' + (get() === m ? 'on' : '') + '">' + phone(m) + '<b>' + t + '</b><small>' + d + '</small><em>' + (get() === m ? '✓ شغال دلوقتي' : 'اختار') + '</em></button>';
    el.innerHTML = '<div class="al-sheet"><header><b>شكل الأيقونات</b><button type="button" data-al-x>✕</button></header><p>دوس على الشكل اللي يعجبك، وهيتغير على طول. بياناتك مش بتتأثر، وتقدر ترجع في أي وقت.</p><div class="al-opts">' +
      item('new', 'الشكل الجديد', 'الأيقونات في شريط تحت على التليفون، وقايمة على الجنب في اللابتوب') + item('old', 'الشكل القديم', 'الأيقونات فوق زي ما البرنامج كان') + '</div></div>';
    el.addEventListener('click', e => { if (e.target === el || e.target.closest('[data-al-x]')) return el.remove(); const b = e.target.closest('[data-al-mode]'); if (b) { setMode(b.dataset.alMode); el.remove(); } });
    document.body.appendChild(el);
  }
  window.actLayoutChooser = chooser;
  function settingsCard() {
    const s = $('settings-section'); if (!s || $('al-card')) return;
    const c = document.createElement('div'); c.id = 'al-card'; c.dir = 'rtl';
    c.innerHTML = '<button type="button" data-al-open><i>🧩</i><span><b>شكل الأيقونات</b><small>الجديد أو القديم</small></span><u>‹</u></button><button type="button" data-al-help><i>🎓</i><span><b>تعليمات البرنامج</b><small>اعرف كل حاجة بتتعمل منين</small></span><u>‹</u></button>';
    c.addEventListener('click', e => { if (e.target.closest('[data-al-open]')) chooser(); else if (e.target.closest('[data-al-help]') && window.actGuide) window.actGuide(); });
    s.insertBefore(c, s.children[1] || null);
  }
  function paintChoice() {}
  const shown = id => { const e = $(id); return !!e && !e.hidden && getComputedStyle(e).display !== 'none'; };
  function apply() {
    if (!document.body) return;
    build(); settingsCard(); moreCard(); userCard(); locks(); appIcons(); ownerBrand();
    const inside = shown('main-page') && !shown('login-page') && !shown('act-subscription-screen');
    root.classList.toggle('al-new', inside && get() === 'new');
    paintChoice();
  }
  /* زرار الثلاث شرط على التليفون بيفتح القائمة الجديدة */
  const drawer = on => root.classList.toggle('al-drawer', on);
  document.addEventListener('click', e => {
    if (e.target.closest && e.target.closest('#mobile-nav-menu-toggle')) { e.preventDefault(); e.stopImmediatePropagation(); build(); locks(); userCard(); appIcons(); ownerBrand(); drawer(!root.classList.contains('al-drawer')); return; }
    if (root.classList.contains('al-drawer') && (e.target.id === 'al-shade' || e.target.closest('#al-side [data-al]'))) drawer(false);
  }, true);
  /* أيقونات البرنامج الملونة بدل الأيقونات الخطية */
  const G = { o: '#ea580c,#fbbf24', b: '#2563eb,#38bdf8', g: '#059669,#34d399', p: '#7c3aed,#c084fc', s: '#475569,#94a3b8' };
  const OWN = { '#nav-home': ['🏠', G.b], '#nav-sales': ['🛒', G.o], '#nav-devices': ['📱', G.p], '#nav-account': ['👤', G.s], '#nav-more': ['☰', G.s], '!scan': ['📷', G.g], '!sellers': ['📅', G.p] };
  function appIcons() {
    document.querySelectorAll('#al-side .al-scroll button[data-al], #al-bottom button[data-al]').forEach(b => {
      if (b.querySelector('.al-ic')) return;
      const k = b.dataset.al; let icon = OWN[k], emoji, bg;
      if (icon) { emoji = icon[0]; bg = 'linear-gradient(135deg,' + icon[1] + ')'; }
      else { const tile = target(k), i = tile && tile.querySelector('i'); if (!i) return; emoji = i.textContent; bg = i.style.background; }
      const n = document.createElement('i'); n.className = 'al-ic'; n.textContent = emoji; n.style.background = bg;
      const old = b.querySelector('svg'); if (old) old.replaceWith(n);
    });
  }
  /* اسم وصورة صاحب المحل مكان اسم البرنامج */
  function ownerBrand() {
    const br = window.actBranches; if (!br) return;
    const p = br.profile(), name = p.name || '';
    const head = document.querySelector('#al-side .al-head');
    const sig = [name, p.photo, p.owner, br.branchName()].join('|');
    if (head && head.dataset.sig !== sig) {
      head.dataset.sig = sig;
      head.innerHTML = (p.photo ? '<img class="br-mini" alt="">' : '<b>🏪</b>') + '<span><strong></strong><br><small></small></span>';
      head.querySelector('strong').textContent = name || 'اسم محلك';
      head.querySelector('small').textContent = name ? [br.branchName(), p.owner].filter(Boolean).join(' • ') : 'دوس هنا وضيف الاسم والصورة';
      const im = head.querySelector('img'); if (im) { im.dataset.ref = p.photo; try { window.actHydrateImages(head); } catch (_) {} }
      head.style.cursor = 'pointer'; head.onclick = () => { drawer(false); br.editShop(); };
    }
    if (!name) return;
    document.querySelectorAll('.header-content h1, #act-nav-brand strong').forEach(e => { if (e.textContent.trim() !== name) e.textContent = name; });
    document.querySelectorAll('.header-icon, .act-nav-brand-icon').forEach(e => {
      if (e.dataset.ref === (p.photo || '') || !p.photo) return; e.dataset.ref = p.photo;
      const im = document.createElement('img'); im.dataset.ref = p.photo; im.alt = ''; im.style.cssText = 'width:100%;height:100%;object-fit:cover;border-radius:inherit';
      e.replaceChildren(im); try { window.actHydrateImages(e); } catch (_) {}
    });
  }
  function start() {
    if (!$('al-shade')) { const sh = document.createElement('div'); sh.id = 'al-shade'; document.body.appendChild(sh); }
    /* رقم الإصدار على شاشة الدخول علشان تتأكد إن النسخة الجديدة هي اللي شغالة */
    const l = $('login-page');
    if (l && !$('al-version')) { const v = document.createElement('div'); v.id = 'al-version'; v.textContent = VERSION; l.appendChild(v); }
    apply();
    const o = new MutationObserver(apply);
    ['main-page', 'login-page', 'act-subscription-screen'].forEach(id => { const e = $(id); if (e) o.observe(e, { attributes: true, attributeFilter: ['style', 'class', 'hidden'] }); });
    setInterval(apply, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
