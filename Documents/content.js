/* Chetta Documents - editable content layer.
 * Built-in content lives in data.js and info-*.js. Admin edits are stored in Firestore (collection "docContent")
 * and are applied on top of the built-in content here, on the public pages and in the admin editor.
 * Requires data.js (DL, DOCS, COUNTRIES) to be loaded first.
 */
(function () {
  'use strict';
  var LANGS = ['en', 'uz', 'ru'];
  var CACHE_KEY = 'chetta-doc-ovr-v1';
  var pristine = JSON.parse(JSON.stringify({ DL: DL, DOCS: DOCS, COUNTRIES: COUNTRIES }));

  window.DOC_OVR = {};                       // "region__id" -> override object
  var DC = window.DocContent = { loaded: false, pristine: pristine, list: [] };

  DC.keyOf = function (r, id) { return r + '__' + id; };
  DC.listFor = function (r) {
    for (var i = 0; i < COUNTRIES.length; i++) if (COUNTRIES[i].id === r) return COUNTRIES[i].docs;
    return DOCS[r] || null;
  };
  DC.safeUrl = function (u) { u = String(u || '').trim(); return /^https?:\/\//i.test(u) ? u : ''; };

  function resetAll() {
    LANGS.forEach(function (l) {
      Object.keys(DL[l]).forEach(function (k) { delete DL[l][k]; });
      Object.assign(DL[l], pristine.DL[l]);
    });
    Object.keys(pristine.DOCS).forEach(function (r) {
      DOCS[r].length = 0;
      pristine.DOCS[r].forEach(function (e) { DOCS[r].push(e.slice()); });
    });
    COUNTRIES.forEach(function (c, i) {
      c.docs.length = 0;
      pristine.COUNTRIES[i].docs.forEach(function (e) { c.docs.push(e.slice()); });
    });
    window.DOC_OVR = {};
  }

  /* list = array of override objects (each with r, id) */
  DC.applyList = function (list) {
    resetAll();
    DC.list = list || [];
    var customs = [];
    DC.list.forEach(function (o) {
      if (!o || !o.r || !o.id) return;
      var arr = DC.listFor(o.r); if (!arr) return;
      var key = DC.keyOf(o.r, o.id);
      window.DOC_OVR[key] = o;
      if (o.custom) { customs.push(o); return; }
      var idx = -1; arr.forEach(function (e, i) { if (e[1] === o.id) idx = i; });
      if (idx < 0) return;
      if (o.hidden) { arr.splice(idx, 1); return; }
      if (o.badge) arr[idx][2] = o.badge;
      if (o.icon) arr[idx][0] = o.icon;
      setText(o);
    });
    customs.sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    customs.forEach(function (o) {
      var arr = DC.listFor(o.r); if (!arr || o.hidden) return;
      arr.push([o.icon || 'file', o.id, o.badge || 'req', 0]);
      setText(o);
    });
  };

  function setText(o) {
    LANGS.forEach(function (l) {
      if (o.t && o.t[l]) DL[l]['d_' + o.r + '_' + o.id + '_t'] = o.t[l];
      if (o.d && o.d[l]) DL[l]['d_' + o.r + '_' + o.id + '_d'] = o.d[l];
    });
  }

  /* effective detail info for a document in a language: admin override first, then built-in kind content */
  DC.infoFor = function (r, id, lang) {
    var key = id === 'visa' ? 'v_' + r : (window.DOC_KIND || {})[id];
    var I = window.DOC_INFO || {};
    var base = (I[lang] && I[lang][key]) || (I.en && I.en[key]) || null;
    var o = window.DOC_OVR[DC.keyOf(r, id)] || {};
    function pick(f) {
      var v = o[f] && (o[f][lang] || o[f].en);
      if (f === 's' || f === 'tp') return (v && v.length) ? v : null;
      return v ? v : null;
    }
    var w = pick('w'), s = pick('s'), t = pick('tp'), tm = pick('tm');
    if (!base && !w && !s && !t && !tm) return null;
    return {
      w: w || (base && base.w) || '',
      s: s || (base && base.s) || [],
      t: t || (base && base.t) || [],
      tm: tm || (base && base.tm) || ''
    };
  };

  DC.sourceFor = function (r, id) {
    var o = window.DOC_OVR[DC.keyOf(r, id)];
    if (o && o.src && DC.safeUrl(o.src.u)) return [o.src.n || o.src.u, DC.safeUrl(o.src.u)];
    if (id === 'visa' && window.DOC_SRC && DOC_SRC[r]) return DOC_SRC[r];
    return null;
  };

  /* ---- public pages: apply the cached copy right away, then refresh from Firestore ---- */
  function fromCache() {
    try { var c = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null'); if (Array.isArray(c)) DC.applyList(c); } catch (e) {}
  }
  function notify() { try { document.dispatchEvent(new Event('docContentUpdated')); } catch (e) {} }

  DC.fetchAll = async function () {
    var appMod = await import('https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js');
    var fsMod = await import('https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js');
    var cfg = {
      apiKey: 'AIzaSyDPkGPVQOS46RcH8sQk2VbMCzFXyQCQZCY', authDomain: 'chetta-81630.firebaseapp.com', projectId: 'chetta-81630',
      storageBucket: 'chetta-81630.firebasestorage.app', messagingSenderId: '504724785390', appId: '1:504724785390:web:3e0abeaec0cd16a2ea8bff'
    };
    var app = appMod.getApps().length ? appMod.getApp() : appMod.initializeApp(cfg);
    var db = fsMod.getFirestore(app);
    var snap = await fsMod.getDocs(fsMod.collection(db, 'docContent'));
    var out = [];
    snap.forEach(function (d) {
      var x = d.data() || {}; x._docId = d.id;
      if (x.updatedAt && x.updatedAt.toMillis) x.updatedAt = x.updatedAt.toMillis();
      out.push(x);
    });
    return out;
  };

  if (!window.DOC_ADMIN) {
    fromCache();
    DC.fetchAll().then(function (list) {
      try { localStorage.setItem(CACHE_KEY, JSON.stringify(list)); } catch (e) {}
      DC.applyList(list); DC.loaded = true; notify();
    }).catch(function () { DC.loaded = true; notify(); });
  }
})();
