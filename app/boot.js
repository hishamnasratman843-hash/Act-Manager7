/* التخزين: قاعدة بيانات مستقلة للإصدار ده بمساحة الجهاز، وبعدها تشغيل البرنامج بالترتيب */
(async function () {
  'use strict';
  const DB = 'act-data-v75', STORE = 'kv', raw = window.localStorage, data = new Map();
  let db = null;
  const req = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  try {
    const o = indexedDB.open(DB, 1); o.onupgradeneeded = () => o.result.createObjectStore(STORE); db = await req(o);
    const s = db.transaction(STORE).objectStore(STORE);
    const [keys, vals] = await Promise.all([req(s.getAllKeys()), req(s.getAll())]);
    keys.forEach((k, i) => data.set(k, vals[i]));
    if (!data.has('__migrated')) {
      /* أول تشغيل: ننسخ بيانات النسخة القديمة من غير ما نلمسها */
      const tx = db.transaction(STORE, 'readwrite'), st = tx.objectStore(STORE);
      for (let i = 0; i < raw.length; i++) { const k = raw.key(i), v = raw.getItem(k); data.set(k, v); st.put(v, k); }
      data.set('__migrated', '1'); st.put('1', '__migrated');
      await new Promise((ok, no) => { tx.oncomplete = ok; tx.onerror = tx.onabort = () => no(tx.error); });
    }
  } catch (e) { db = null; console.error('ACT storage', e); }

  /* الفروع: كل فرع بمفاتيح تخزين لوحدها. الحساب والإعدادات والصلاحيات مشتركة */
  const GLOBAL = /_syncQueue_|_branches_|_account_profile_|_access_|_branchlog_|_theme$|_language$|authMode|workspace|act_layout|act_branch|act_guide_seen|act_login_guard|act_sub_seen|act_img_up|act_pending_shop|act_manager_installation|act_warning_seen|actFix|actGate|actKnown/;
  let branch = ''; try { branch = raw.getItem('act_branch') || ''; } catch (_) {}
  const scoped = k => /^act/i.test(k) && !GLOBAL.test(k);
  const phys = k => (branch && scoped(k) && k.indexOf('@br_') < 0 ? k + '@br_' + branch : k);
  window.actBranch = () => branch;
  /* للمزامنة: نقرأ ونكتب المفتاح السحابي زي ما هو، من غير ما يتحول للفرع المفتوح */
  window.actRawGet = k => { const v = db ? data.get(k) : raw.getItem(k); return v == null ? null : v; };
  window.actRawSet = (k, v) => raw.setItem(k, v);
  window.actPhys = k => phys(String(k));
  window.actBranchGet = (k, id) => { const full = id && scoped(k) ? k + '@br_' + id : k; const v = db ? data.get(full) : raw.getItem(full); return v == null ? null : v; };
  window.actSetBranch = (id, name) => { raw.setItem('act_branch', id); try { sessionStorage.setItem('act_switching', name || 'الفرع'); } catch (_) {} cover(name || 'الفرع'); setTimeout(() => location.reload(), 250); };
  function cover(name) {
    if (document.getElementById('br-cover')) return;
    const c = document.createElement('div'); c.id = 'br-cover'; c.dir = 'rtl';
    c.style.cssText = 'position:fixed;inset:0;z-index:2147483600;background:' + (raw.getItem('actPhoneManager_theme') === 'light' ? '#eef4fd;color:#0f3a75' : '#0f1115;color:#fff') + ';display:flex;align-items:center;justify-content:center;font:700 18px sans-serif';
    c.textContent = (name === 'ACT Manager' ? '' : '🏬 ') + name + '…';
    document.documentElement.appendChild(c);
  }
  /* اللي مسجل دخول قبل كده ما يشوفش شاشة الدخول وهو بيفتح */
  try {
    if (raw.getItem('act_has_session') === '1' && !sessionStorage.getItem('act_switching')) {
      const hide = document.createElement('style'); hide.textContent = '#login-page{visibility:hidden!important}'; document.documentElement.appendChild(hide);
      cover('ACT Manager');
      const t0 = Date.now(), timer = setInterval(() => {
        const main = document.getElementById('main-page'), sub = document.getElementById('act-subscription-screen'), splash = document.getElementById('act-first-welcome');
        const ready = (main && main.style.display === 'block') || (sub && !sub.hidden);
        if (ready || raw.getItem('act_has_session') !== '1' || Date.now() - t0 > 15000) { clearInterval(timer); hide.remove(); const c = document.getElementById('br-cover'); if (c) c.remove(); }
        else if (splash) splash.style.zIndex = 2147483647;
      }, 100);
    }
  } catch (_) {}
  try {
    const sw = sessionStorage.getItem('act_switching');
    if (sw) {
      sessionStorage.removeItem('act_switching'); window.actSwitched = true; cover(sw);
      const t0 = Date.now(), timer = setInterval(() => {
        const main = document.getElementById('main-page'), ready = main && main.style.display === 'block';
        if (ready || Date.now() - t0 > 30000) { clearInterval(timer); const c = document.getElementById('br-cover'); if (c) c.remove(); }
      }, 100);
    }
  } catch (_) {}

  /* السيمة اللي اختارها المستخدم هي الوحيدة، من أول لحظة ومن غير رمشة */
  const root = document.documentElement;
  const wanted = () => {
    let t = null; try { t = localStorage.getItem('actPhoneManager_theme'); } catch (_) {}
    if (t) { try { raw.setItem('act_theme_cache', t); } catch (_) {} }
    else { try { t = raw.getItem('act_theme_cache') || raw.getItem('actPhoneManager_theme'); } catch (_) {} }
    return t === 'light' ? 'light' : 'dark';
  };
  const keepTheme = () => { const t = wanted(); if (root.getAttribute('data-theme') !== t) root.setAttribute('data-theme', t); };
  try { root.setAttribute('data-theme', (raw.getItem('act_theme_cache') || raw.getItem('actPhoneManager_theme')) === 'light' ? 'light' : 'dark'); } catch (_) {}
  new MutationObserver(() => keepTheme()).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  window.actKeepTheme = keepTheme;

  if (db) {
    const channel = 'BroadcastChannel' in window ? new BroadcastChannel(DB) : null;
    const save = (k, v) => {
      try {
        const tx = db.transaction(STORE, 'readwrite'), st = tx.objectStore(STORE);
        if (v === undefined) st.delete(k); else st.put(v, k);
        tx.onabort = () => alert('مساحة الجهاز خلصت، وآخر تعديل ماتحفظش. فضّي مساحة وحاول تاني.');
      } catch (e) { console.error('ACT storage', e); }
      if (channel) channel.postMessage([k, v]);
    };
    if (channel) channel.onmessage = e => { const [k, v] = e.data; if (v === undefined) data.delete(k); else data.set(k, v); };
    const names = () => Array.from(data.keys()).filter(k => k !== '__migrated' && (branch ? k.indexOf('@br_') < 0 ? !scoped(k) : k.endsWith('@br_' + branch) : k.indexOf('@br_') < 0)).map(k => k.split('@br_')[0]);
    window.actRawSet = (k, v) => { data.set(k, String(v)); save(k, String(v)); };
    const api = {
      getItem: k => (data.has(phys(String(k))) ? data.get(phys(String(k))) : null),
      setItem: (k, v) => { k = String(k); v = String(v); if (window.actBeforeSave) v = window.actBeforeSave(k, v); const logical = k; if (k === 'actPhoneManager_theme') raw.setItem('act_theme_cache', v); if (k === 'actKnownSignedIn') raw.setItem('act_has_session', '1'); k = phys(k); const same = data.get(k) === v; data.set(k, v); save(k, v); if (!same && window.actAfterSave) window.actAfterSave(logical); },
      removeItem: k => { if (String(k) === 'actKnownSignedIn') raw.removeItem('act_has_session'); k = phys(String(k)); data.delete(k); save(k, undefined); },
      clear: () => names().forEach(api.removeItem),
      key: i => names()[i] || null
    };
    const store = new Proxy(api, {
      get: (t, p) => (p === 'length' ? names().length : p in t ? t[p] : data.has(p) ? data.get(p) : undefined),
      set: (t, p, v) => { api.setItem(p, v); return true; },
      deleteProperty: (t, p) => { api.removeItem(p); return true; },
      ownKeys: () => names(),
      getOwnPropertyDescriptor: (t, p) => (data.has(p) ? { configurable: true, enumerable: true, value: data.get(p), writable: true } : undefined)
    });
    Object.defineProperty(window, 'localStorage', { configurable: true, get: () => store });
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  }

  /* تشغيل سكربتات البرنامج بنفس ترتيبها، وبعدها أحداث بداية الصفحة */
  const queue = { DOMContentLoaded: [], load: [] }, add = [document.addEventListener, window.addEventListener];
  [document, window].forEach((target, i) => { target.addEventListener = function (type, fn, opt) { if (queue[type]) queue[type].push([target, fn]); else add[i].call(target, type, fn, opt); }; });
  for (const old of Array.from(document.querySelectorAll('script[type="text/act"]'))) {
    const s = document.createElement('script');
    for (const a of old.attributes) if (!['type', 'defer', 'data-type'].includes(a.name)) s.setAttribute(a.name, a.value);
    if (old.dataset.type) s.type = old.dataset.type;
    s.async = false;
    if (old.src) await new Promise(done => { s.onload = s.onerror = done; old.replaceWith(s); });
    else { s.textContent = old.textContent; old.replaceWith(s); }
  }
  document.addEventListener = add[0]; window.addEventListener = add[1];
  const fire = type => queue[type].forEach(([t, fn]) => { try { const e = new Event(type); if (typeof fn === 'function') fn.call(t, e); else fn.handleEvent(e); } catch (err) { console.error(err); } });
  fire('DOMContentLoaded');
  if (document.readyState === 'complete') fire('load'); else window.addEventListener('load', () => fire('load'));
})();
