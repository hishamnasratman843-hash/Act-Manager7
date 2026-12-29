/* تعليمات أول دخول */
(function () {
  'use strict';
  const STEPS = [
    ['👋', 'أهلًا بيك', 'هنعرّفك على البرنامج في دقيقة. تقدر تتخطى في أي وقت.'],
    ['🏠', 'الرئيسية', 'فوق هتلاقي حالة المحل وإشعاراته، وتحتها مؤشر الأداء. دوس على أي سهم تشوف اليوم كله.'],
    ['🛒', 'البيع', 'من «المبيعات» أو «بيع سريع»: اختار الصنف، اكتب السعر، واحفظ. الوصل بيطلع باسم اللي باع.'],
    ['📷', 'اسكان الإكسسوار', 'افتح الاسكان علشان تبيع أو تزود المخزون. من جوه المنتج تطبع ملصق QR.'],
    ['📥', 'المشتريات والأجهزة', 'سجّل أي بضاعة أو جهاز بتشتريه من «المشتريات»، وهيروح لقسمه لوحده.'],
    ['🔧', 'الصيانة', 'استلم الجهاز باسم العميل ورقمه، وحدّث حالته لحد ما تسلّمه.'],
    ['👥', 'العمال والصلاحيات', 'ضيف العامل في «العاملين» أو «عمال اليومية»، وبعدين اعمله كلمة سر وحدد يفتح إيه.'],
    ['🏬', 'الفروع', 'من الرئيسية تضيف فرع وتتنقل بينهم. كل فرع ببياناته لوحده.'],
    ['⚙️', 'الإعدادات', 'غيّر شكل الأيقونات واللغة والمظهر. والتعليمات دي هتلاقيها هناك تاني.']
  ];
  function guide() {
    if (document.getElementById('gd')) return;
    let i = 0; const el = document.createElement('div'); el.id = 'gd'; el.dir = 'rtl';
    const paint = () => { const s = STEPS[i]; el.innerHTML = '<div class="gd-card"><button type="button" class="gd-skip" data-gd="x">تخطي</button><div class="gd-ic">' + s[0] + '</div><h2>' + s[1] + '</h2><p>' + s[2] + '</p><div class="gd-dots">' + STEPS.map((_, k) => '<i class="' + (k === i ? 'on' : '') + '"></i>').join('') + '</div><div class="gd-btns">' + (i ? '<button type="button" data-gd="-1">السابق</button>' : '') + '<button type="button" class="main" data-gd="1">' + (i === STEPS.length - 1 ? 'يلا نبدأ' : 'التالي') + '</button></div></div>'; };
    el.addEventListener('click', e => { const b = e.target.closest('[data-gd]'); if (!b) return; if (b.dataset.gd === 'x') return el.remove(); i += Number(b.dataset.gd); if (i >= STEPS.length) return el.remove(); paint(); });
    paint(); document.body.appendChild(el);
  }
  window.actGuide = guide;
  const css = document.createElement('style');
  css.textContent = '#gd{position:fixed;inset:0;z-index:2147481600;background:#000c;display:flex;align-items:center;justify-content:center;padding:18px}#gd .gd-card{position:relative;width:100%;max-width:380px;border-radius:26px;background:linear-gradient(160deg,#16203a,#0e1422);color:#eef2ff;padding:30px 22px 20px;text-align:center;border:1px solid #2b3b60}html[data-theme="light"] #gd .gd-card{background:#fff;color:#102a4c;border-color:#dbe6f6}#gd .gd-ic{width:96px;height:96px;margin:6px auto 14px;border-radius:30px;background:linear-gradient(135deg,#2563eb,#38bdf8);display:flex;align-items:center;justify-content:center;font-size:46px}#gd h2{margin:0 0 8px;font-size:21px}#gd p{min-height:76px;line-height:1.9;font-size:14.5px;opacity:.85;margin:0}#gd .gd-dots{display:flex;gap:6px;justify-content:center;margin:12px 0}#gd .gd-dots i{width:7px;height:7px;border-radius:7px;background:#64748b88}#gd .gd-dots i.on{width:22px;background:#3b82f6}#gd .gd-btns{display:flex;gap:8px}#gd button{font:inherit;color:inherit;border:1px solid #64748b66;background:none;border-radius:14px;padding:12px;cursor:pointer}#gd .gd-btns button{flex:1}#gd button.main{background:#2563eb;border-color:#2563eb;color:#fff;font-weight:800}#gd .gd-skip{position:absolute;top:12px;left:12px;padding:5px 12px;font-size:12px}';
  document.head.appendChild(css);
  /* مرة واحدة على الجهاز، أول ما يوصل للرئيسية */
  const timer = setInterval(() => {
    let done = false; try { done = !!localStorage.getItem('act_guide_seen'); } catch (_) {}
    if (done) return clearInterval(timer);
    const m = document.getElementById('main-page'), sub = document.getElementById('act-subscription-screen');
    if (!m || m.style.display !== 'block' || (sub && !sub.hidden) || document.getElementById('act-first-welcome') || document.getElementById('br-cover') || document.getElementById('act-who')) return;
    clearInterval(timer); try { localStorage.setItem('act_guide_seen', '1'); } catch (_) {} guide();
  }, 700);
})();
