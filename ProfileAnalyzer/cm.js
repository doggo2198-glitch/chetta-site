/* Profile Analyzer — page logic. Depends on: unis-data.js (CHETTA_UNIS), engine.js (ChettaChance), cm-i18n.js (CM_I18N), cm-sample.js (CM_SAMPLE). */
(function () {
  "use strict";

  var API = "https://chetta-site.onrender.com";
  var KEY = { draft: "chetta_cm_draft", reviews: "chetta_cm_reviews", state: "chetta_cm_state", hist: "chetta_cm_hist", saved: "chetta_saved" };
  var UNIS = window.CHETTA_UNIS || [];
  var ENGINE = window.ChettaChance;
  var MAX_SCHOOLS = 12;
  var MAX_FILE = 30 * 1024 * 1024;
  // Free users get a preview; Pro / Lifetime users get the full analysis.
  function isPro() { return window.chettaPlan === "pro" || window.chettaPlan === "lifetime"; }

  /* ---------- tiny helpers ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(v) { return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function uid() { return "r" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function dayNum() { return Math.floor(Date.now() / 86400000); }
  function pctText(p) { return p < 0.01 ? "<1%" : Math.round(p * 100) + "%"; }
  function pctNum(p) { return p < 0.01 ? "<1" : String(Math.round(p * 100)); }
  function uniById(id) { for (var i = 0; i < UNIS.length; i++) if (UNIS[i].id === id) return UNIS[i]; return null; }

  var lang = "en";
  try { var sl = localStorage.getItem("cl"); if (sl === "uz" || sl === "ru" || sl === "en") lang = sl; } catch (e) {}
  function t(k) { var d = window.CM_I18N; return (d[lang] && d[lang][k] != null) ? d[lang][k] : (d.en[k] != null ? d.en[k] : k); }

  /* ---------- icons ---------- */
  var IC = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    doc: '<svg class="cm-quick-ic" viewBox="0 0 24 24"><path d="M6 2h8l5 5v13a2 2 0 01-2 2H6a2 2 0 01-2-2V4a2 2 0 012-2z" fill="#38bdf8"/><path d="M14 2v5h5" fill="#bae6fd"/><path d="M8 13h8M8 17h5" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>',
    shield: '<svg class="cm-quick-ic" viewBox="0 0 24 24"><path d="M12 2l8 3v6c0 5-3.4 9.3-8 11-4.6-1.7-8-6-8-11V5l8-3z" fill="#38bdf8"/><path d="M8.5 12l2.5 2.5L16 9.5" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    chev: '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    good: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="#16a34a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="M8 12.5l3 3 5-6"/></svg>',
    bad: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="#e11d48" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9.5"/><path d="M9 9l6 6M15 9l-6 6"/></svg>',
    tick: '<svg class="k" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    x: '<svg class="k" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    back: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    cap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9l10-5 10 5-10 5L2 9z"/><path d="M6 11.5V16c3 2.5 9 2.5 12 0v-4.5"/></svg>',
    person: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.5 4.5-6 8-6s7 1.5 8 6"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8v5a4 4 0 01-8 0V4zM8 6H4v1a3 3 0 003 3M16 6h4v1a3 3 0 01-3 3M12 13v4M8 21h8M10 17h4"/></svg>',
    pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l4-1 11-11-3-3L5 16l-1 4z"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>',
    flame: "🔥"
  };
  var CAT_ICON = { academics: IC.cap, activities: IC.person, awards: IC.trophy, essays: IC.pen, context: IC.globe };

  /* ---------- state ---------- */
  var S = {
    view: "form",           // form | loading | report
    selected: [],
    query: "", region: "all", shown: 60,
    open: { ctx: true },
    draft: null,
    report: null,           // current review object
    isExample: false,
    planFilter: "all",
    wi: { sat: null, acad: 0, act: 0, award: 0, essay: 0 },
    busy: false
  };

  function emptyDraft() {
    return {
      majors: "", regions: [], citizen: "", aid: "", round: "", grade: "", curr: "",
      gpa: "", scale: "", grading: "", sat: "", act: "", engTest: "IELTS", engScore: "", courses: "", acadNotes: "",
      acts: [], awards: [], essay: "", essayNotes: "", research: "", context: "", docText: "", docName: ""
    };
  }
  function loadDraft() {
    var d = lsGet(KEY.draft, null);
    var base = emptyDraft();
    if (d && typeof d === "object") {
      Object.keys(base).forEach(function (k) { if (d.draft && d.draft[k] != null) base[k] = d.draft[k]; });
      if (d.selected && d.selected.length) S.selected = d.selected.filter(function (id) { return uniById(id); }).slice(0, MAX_SCHOOLS);
      S.hadDraft = !!(d.draft && (d.draft.gpa || d.draft.essay || (d.draft.acts && d.draft.acts.length) || S.selected.length));
    }
    S.draft = base;
  }
  var saveTimer = null;
  function saveDraft() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () { lsSet(KEY.draft, { draft: S.draft, selected: S.selected }); }, 300);
  }

  /* ---------- gamification state ---------- */
  function gState() {
    var s = lsGet(KEY.state, null) || {};
    s.streak = s.streak || 0; s.last = s.last || ""; s.xp = s.xp || 0; s.badges = s.badges || {}; s.done = s.done || {}; s.actions = s.actions || 0; s.reviews = s.reviews || 0;
    return s;
  }
  function gSave(s) { lsSet(KEY.state, s); }
  function liveStreak(s) {
    if (!s.last) return 0;
    var today = dayKey(), y = dayKey(new Date(Date.now() - 86400000));
    return (s.last === today || s.last === y) ? s.streak : 0;
  }
  function touchStreak(s) {
    var today = dayKey(), y = dayKey(new Date(Date.now() - 86400000));
    if (s.last === today) return;
    s.streak = (s.last === y) ? s.streak + 1 : 1;
    s.last = today;
  }
  function addXp(s, n) { s.xp += n; }
  var BADGES = ["first", "streak3", "streak7", "actions5", "actions25", "improved", "saved3"];
  var BADGE_ICON = { first: "🎯", streak3: "🔥", streak7: "⚡", actions5: "✅", actions25: "🏅", improved: "📈", saved3: "📚" };
  function checkBadges(s, extra) {
    var got = [];
    function give(k) { if (!s.badges[k]) { s.badges[k] = dayKey(); got.push(k); } }
    if (s.reviews >= 1) give("first");
    if (s.streak >= 3) give("streak3");
    if (s.streak >= 7) give("streak7");
    if (s.actions >= 5) give("actions5");
    if (s.actions >= 25) give("actions25");
    if (extra && extra.improved) give("improved");
    if (lsGet(KEY.reviews, []).length >= 3) give("saved3");
    return got;
  }
  function toastBadges(list) { if (list.length) toast("🏆 " + list.map(function (k) { return t("b_" + k); }).join(", ")); }

  /* ---------- toast / confetti / modal ---------- */
  var toastTimer = null;
  function toast(msg, action) {
    var el = $("#cmToast"); if (!el) return;
    el.innerHTML = "<span>" + esc(msg) + "</span>" + (action || "");
    el.classList.add("show"); el.style.pointerEvents = action ? "auto" : "none";
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.classList.remove("show"); }, 3800);
  }
  function confetti() {
    var c = document.createElement("canvas"); c.className = "cm-confetti"; document.body.appendChild(c);
    var w = c.width = innerWidth, h = c.height = innerHeight, ctx = c.getContext("2d");
    var cols = ["#38bdf8", "#2563eb", "#22c55e", "#f59e0b", "#f43f5e"];
    var ps = []; for (var i = 0; i < 70; i++) ps.push({ x: w / 2, y: h * 0.7, vx: (Math.random() - 0.5) * 12, vy: -Math.random() * 13 - 4, s: 4 + Math.random() * 5, c: cols[i % 5], r: Math.random() * 6 });
    var f = 0;
    (function tick() {
      ctx.clearRect(0, 0, w, h); f++;
      ps.forEach(function (p) { p.x += p.vx; p.y += p.vy; p.vy += 0.38; p.r += 0.2; ctx.fillStyle = p.c; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6); ctx.restore(); });
      if (f < 90) requestAnimationFrame(tick); else c.remove();
    })();
  }
  function openModal(title, body, buttons) {
    var m = $("#cmModal");
    m.innerHTML = '<div class="cm-modal-box"><h3>' + esc(title) + "</h3><p>" + esc(body) + '</p><div style="display:flex;gap:.6rem;justify-content:flex-end">' + (buttons || '<button class="cm-btn sm" data-act="closeModal">' + esc(t("close")) + "</button>") + "</div></div>";
    m.classList.add("open");
  }
  function closeModal() { $("#cmModal").classList.remove("open"); }

  /* ---------- school picker ---------- */
  var REGION_FILTERS = ["all", "usa", "uk", "canada", "europe", "asia", "australia", "other"];
  function regionOf(u) { return ["usa", "uk", "canada", "europe", "asia", "australia"].indexOf(u.r) >= 0 ? u.r : "other"; }
  function hue(str) { var h = 0; for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 360; return h; }
  function initials(u) { var s = (u.s || u.n || "?").replace(/[^A-Za-zА-Яа-я0-9 ]/g, ""); var p = s.split(/\s+/).filter(Boolean); return (p.length > 1 ? p[0][0] + p[1][0] : s.slice(0, 2)).toUpperCase(); }
  // Each school's own logo, looked up across several sources (best resolution wins). No emojis: a school with no
  // reachable logo shows a colored initials tile instead.
  var LOGO = {};
  function logoCandidates(h) {
    return [
      "https://t1.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&url=https://" + h + "&size=128",
      "https://" + h + "/apple-touch-icon.png",
      "https://www." + h + "/apple-touch-icon.png",
      "https://icons.duckduckgo.com/ip3/" + h + ".ico"
    ];
  }
  function probeImg(url) {
    return new Promise(function (res) {
      var im = new Image(); im.referrerPolicy = "no-referrer";
      im.onload = function () { res({ url: url, w: im.naturalWidth }); };
      im.onerror = function () { res(null); };
      im.src = url;
    });
  }
  var logoSlots = 0, logoQueue = [];
  function logoRun(fn) { return new Promise(function (res) { logoQueue.push({ fn: fn, res: res }); logoPump(); }); }
  function logoPump() {
    while (logoSlots < 10 && logoQueue.length) {
      var job = logoQueue.shift(); logoSlots++;
      (function (j) { j.fn().then(function (v) { logoSlots--; j.res(v); logoPump(); }); })(job);
    }
  }
  function resolveLogo(h) {
    if (LOGO[h] !== undefined) return Promise.resolve(LOGO[h]);
    return logoRun(async function () {
      var weak = null, list = logoCandidates(h);
      for (var k = 0; k < list.length; k++) {
        var r = await probeImg(list[k]);
        if (!r) continue;
        if (r.w >= 64) { LOGO[h] = r.url; return r.url; }
        if (!weak || r.w > weak.w) weak = r;
      }
      LOGO[h] = weak ? weak.url : null;
      return LOGO[h];
    });
  }
  function hydrateLogos(root) {
    $$("img.cm-lg[data-h]:not([src])", root || document).forEach(function (im) {
      resolveLogo(im.getAttribute("data-h")).then(function (url) {
        if (url && im.isConnected) { im.src = url; im.parentNode.classList.add("ok"); }
      });
    });
  }
  function logoHtml(u) {
    var host = u.h || "", cached = host && LOGO[host], hh = hue(u.n || "");
    return '<div class="cm-logo cm-logo-img' + (cached ? " ok" : "") + '"><span class="fb" style="background:linear-gradient(135deg,hsl(' + hh + ',60%,55%),hsl(' + ((hh + 40) % 360) + ',65%,42%));color:#fff;font-weight:700;font-size:1rem">' + esc(initials(u)) + "</span>" +
      (host ? '<img class="cm-lg" alt="" referrerpolicy="no-referrer" data-h="' + esc(host) + '"' + (cached ? ' src="' + esc(cached) + '"' : "") + ">" : "") + "</div>";
  }
  function navLogoSrc() { var im = document.querySelector("nav .nav-logo img"); return im ? im.getAttribute("src") : ""; }
  function myListIds() { var a = lsGet(KEY.saved, []); return Array.isArray(a) ? a.filter(function (id) { return uniById(id); }) : []; }

  function renderPicker() {
    var chips = REGION_FILTERS.map(function (r) { return '<button type="button" class="cm-chip' + (S.region === r ? " on" : "") + '" data-act="region" data-v="' + r + '">' + esc(t("r_" + r)) + "</button>"; }).join("");
    var my = myListIds();
    var allMy = my.length && my.every(function (id) { return S.selected.indexOf(id) >= 0; });
    var head =
      '<label class="cm-search">' + IC.search + '<input id="cmQuery" type="text" placeholder="' + esc(t("s1_search")) + '" value="' + esc(S.query) + '" autocomplete="off"></label>' +
      '<button type="button" class="cm-opt' + (allMy ? " on" : "") + '" data-act="useMyList"' + (my.length ? "" : " disabled") + ' style="margin-top:.8rem">' +
      '<div class="cm-logo cm-logo-img">' + (navLogoSrc() ? '<img alt="" src="' + esc(navLogoSrc()) + '" style="object-fit:contain;padding:5px">' : '<span class="fb">🎓</span>') + '</div><div class="meta"><div class="nm">' + esc(t("s1_list_title")) + '</div><div class="sub">' + esc(my.length ? t("s1_list_sub") + " · " + my.length : t("s1_list_empty")) + '</div></div><span class="cm-radio"></span></button>' +
      '<div class="cm-or">' + esc(t("s1_or")) + '</div><div class="cm-chips">' + chips + "</div>";
    var sel = "";
    if (S.selected.length) {
      sel = '<div class="cm-selbar"><b>' + S.selected.length + "/" + MAX_SCHOOLS + " " + esc(t("s1_selected")) + ":</b>" +
        S.selected.map(function (id) { var u = uniById(id); return u ? '<span class="cm-selchip">' + esc(u.s || u.n) + '<button type="button" data-act="toggleSchool" data-id="' + id + '" aria-label="remove">×</button></span>' : ""; }).join("") + "</div>";
    }
    $("#cmPicker").innerHTML = head + sel + '<div class="cm-list" id="cmList"></div>';
    renderSchoolList();
    var q = $("#cmQuery");
    q.addEventListener("input", function () { S.query = q.value; S.shown = 60; renderSchoolList(); });
  }
  function filteredUnis() {
    var q = S.query.trim().toLowerCase();
    return UNIS.filter(function (u) {
      if (S.region !== "all" && regionOf(u) !== S.region) return false;
      if (!q) return true;
      return (u.n + " " + (u.s || "") + " " + u.l).toLowerCase().indexOf(q) >= 0;
    });
  }
  function renderSchoolList() {
    var list = filteredUnis(), box = $("#cmList"); if (!box) return;
    if (!list.length) { box.innerHTML = '<div class="cm-empty">' + esc(t("s1_none")) + "</div>"; return; }
    var html = list.slice(0, S.shown).map(function (u) {
      var on = S.selected.indexOf(u.id) >= 0;
      return '<button type="button" class="cm-opt' + (on ? " on" : "") + '" data-act="toggleSchool" data-id="' + u.id + '">' + logoHtml(u) +
        '<div class="meta"><div class="nm">' + esc(u.n) + '</div><div class="sub">' + esc(u.l) + '</div></div><span class="acc">' + esc(u.a) + '%</span><span class="cm-radio"></span></button>';
    }).join("");
    if (list.length > S.shown) html += '<button type="button" class="cm-btn ghost sm" data-act="moreSchools" style="margin:.3rem auto 0;display:flex">+ ' + (list.length - S.shown) + "</button>";
    box.innerHTML = html;
    hydrateLogos(box);
  }
  function toggleSchool(id) {
    var i = S.selected.indexOf(id);
    if (i >= 0) S.selected.splice(i, 1);
    else { if (S.selected.length >= MAX_SCHOOLS) { toast(t("s1_max")); return; } S.selected.push(id); }
    saveDraft(); var y = $("#cmList") ? $("#cmList").scrollTop : 0; renderPicker(); if ($("#cmList")) $("#cmList").scrollTop = y;
  }
  function useMyList() {
    var my = myListIds().slice(0, MAX_SCHOOLS);
    var allOn = my.every(function (id) { return S.selected.indexOf(id) >= 0; });
    if (allOn) S.selected = S.selected.filter(function (id) { return my.indexOf(id) < 0; });
    else my.forEach(function (id) { if (S.selected.indexOf(id) < 0 && S.selected.length < MAX_SCHOOLS) S.selected.push(id); });
    saveDraft(); renderPicker();
  }

  /* ---------- upload ---------- */
  function loadScript(src) {
    return new Promise(function (res, rej) { var s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = function () { rej(new Error("load " + src)); }; document.head.appendChild(s); });
  }
  function readAsArrayBuffer(file) { return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(r.result); }; r.onerror = rej; r.readAsArrayBuffer(file); }); }
  async function extractText(file) {
    var name = file.name.toLowerCase();
    if (/\.pdf$/.test(name)) {
      if (!window.pdfjsLib) await loadScript("https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js");
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
      var pdf = await window.pdfjsLib.getDocument({ data: await readAsArrayBuffer(file) }).promise;
      var out = "";
      for (var p = 1; p <= Math.min(pdf.numPages, 25); p++) {
        var page = await pdf.getPage(p), tc = await page.getTextContent();
        out += tc.items.map(function (i) { return i.str; }).join(" ") + "\n";
        if (out.length > 9000) break;
      }
      return out;
    }
    if (/\.docx$/.test(name)) {
      if (!window.mammoth) await loadScript("https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js");
      var r = await window.mammoth.extractRawText({ arrayBuffer: await readAsArrayBuffer(file) });
      return r.value || "";
    }
    if (/\.(png|jpe?g)$/.test(name)) {
      if (!window.Tesseract) await loadScript("https://cdn.jsdelivr.net/npm/tesseract.js@5.1.0/dist/tesseract.min.js");
      var rr = await window.Tesseract.recognize(file, "eng+rus");
      return (rr && rr.data && rr.data.text) || "";
    }
    throw new Error("type");
  }
  async function handleFile(file) {
    var box = $("#cmFileBox");
    if (!file) return;
    if (file.size > MAX_FILE) { box.innerHTML = '<div class="cm-file"><b>' + esc(file.name) + '</b><span class="st bad">' + esc(t("up_big")) + "</span></div>"; return; }
    if (!/\.(pdf|docx|png|jpe?g)$/i.test(file.name)) { box.innerHTML = '<div class="cm-file"><b>' + esc(file.name) + '</b><span class="st bad">' + esc(t("up_type")) + "</span></div>"; return; }
    box.innerHTML = '<div class="cm-file"><b>' + esc(file.name) + '</b><span class="st">' + esc(t("up_reading")) + "</span></div>";
    try {
      var txt = (await extractText(file)).replace(/\s+/g, " ").trim();
      if (txt.length < 20) throw new Error("empty");
      S.draft.docText = txt.slice(0, 6000); S.draft.docName = file.name; saveDraft();
      box.innerHTML = '<div class="cm-file"><b>' + esc(file.name) + '</b><span class="st ok">' + esc(t("up_done")) + '</span><button class="cm-link" data-act="removeDoc">' + esc(t("up_remove")) + "</button></div>";
    } catch (e) {
      box.innerHTML = '<div class="cm-file"><b>' + esc(file.name) + '</b><span class="st bad">' + esc(t("up_fail")) + "</span></div>";
    }
  }
  function renderUpload() {
    var has = S.draft.docName && S.draft.docText;
    $("#cmUpload").innerHTML =
      '<div class="cm-drop" id="cmDrop"><svg class="big" viewBox="0 0 96 96" fill="none"><rect x="12" y="10" width="46" height="62" rx="9" fill="#f1f5f9" stroke="#e2e8f0" stroke-width="3"/><rect x="38" y="16" width="46" height="62" rx="9" fill="#fff" stroke="#e2e8f0" stroke-width="3"/><rect x="48" y="26" width="26" height="20" rx="4" fill="#e2e8f0"/><rect x="48" y="54" width="26" height="5" rx="2.5" fill="#e2e8f0"/><rect x="21" y="25" width="26" height="5" rx="2.5" fill="#e2e8f0"/><rect x="21" y="36" width="26" height="5" rx="2.5" fill="#e2e8f0"/></svg>' +
      "<h4>" + esc(t("up_drag")) + "</h4><p>" + esc(t("up_hint")) + '</p><div class="row"><button type="button" class="cm-pill" data-act="browse" style="border:2px solid var(--cm-line);background:var(--cm-card)">' + esc(t("up_browse")) + '</button><button type="button" class="cm-pill" data-act="tutorial" style="border:2px solid var(--cm-line);background:var(--cm-card)">▷ ' + esc(t("up_tutorial")) + "</button></div>" +
      '<input type="file" id="cmFile" accept=".pdf,.docx,.png,.jpg,.jpeg" hidden></div><div id="cmFileBox">' +
      (has ? '<div class="cm-file"><b>' + esc(S.draft.docName) + '</b><span class="st ok">' + esc(t("up_done")) + '</span><button class="cm-link" data-act="removeDoc">' + esc(t("up_remove")) + "</button></div>" : "") + "</div>";
    var drop = $("#cmDrop"), inp = $("#cmFile");
    inp.addEventListener("change", function () { handleFile(inp.files[0]); inp.value = ""; });
    ["dragenter", "dragover"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add("over"); }); });
    ["dragleave", "drop"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove("over"); }); });
    drop.addEventListener("drop", function (e) { handleFile(e.dataTransfer.files[0]); });
  }

  /* ---------- manual form ---------- */
  var REGIONS = ["usa", "uk", "canada", "europe", "asia", "australia"];
  function seg(k, opts) {
    return '<div class="cm-seg">' + opts.map(function (o) { return '<button type="button" class="cm-chip' + (S.draft[k] === o[0] ? " on" : "") + '" data-act="pick" data-k="' + k + '" data-v="' + esc(o[0]) + '">' + esc(t(o[1])) + "</button>"; }).join("") + "</div>";
  }
  function inp(label, k, ph, extra) { return '<div class="cm-f"><label>' + esc(t(label)) + '</label><input class="cm-in" data-b="' + k + '" value="' + esc(S.draft[k]) + '" placeholder="' + esc(ph ? t(ph) : "") + '" ' + (extra || "") + "></div>"; }
  function ta(label, k, ph, rows) { return '<div class="cm-f"><label>' + esc(t(label)) + '</label><textarea class="cm-ta" data-b="' + k + '" placeholder="' + esc(ph ? t(ph) : "") + '" rows="' + (rows || 3) + '">' + esc(S.draft[k]) + "</textarea></div>"; }

  function secCtx() {
    return inp("f_majors", "majors", "f_majors_ph") +
      '<div class="cm-f"><label>' + esc(t("f_regions")) + '</label><div class="cm-seg">' + REGIONS.map(function (r) { return '<button type="button" class="cm-chip' + (S.draft.regions.indexOf(r) >= 0 ? " on" : "") + '" data-act="toggleRegion" data-v="' + r + '">' + esc(t("r_" + r)) + "</button>"; }).join("") + "</div></div>" +
      inp("f_citizen", "citizen", "f_citizen_ph") +
      '<div class="cm-f"><label>' + esc(t("f_aid")) + "</label>" + seg("aid", [["no", "aid_no"], ["some", "aid_some"], ["full", "aid_full"]]) + "</div>" +
      '<div class="cm-f"><label>' + esc(t("f_round")) + "</label>" + seg("round", [["early", "round_ed"], ["regular", "round_rd"], ["unsure", "round_unsure"]]) + "</div>" +
      '<div class="cm-f"><label>' + esc(t("f_grade")) + "</label>" + seg("grade", [["9", "grade_9"], ["10", "grade_10"], ["11", "grade_11"], ["12", "grade_12"], ["gap", "grade_gap"]]) + "</div>" +
      '<div class="cm-f"><label>' + esc(t("f_curr")) + "</label>" + seg("curr", [["national", "curr_national"], ["IB", "curr_ib"], ["A-Levels", "curr_alevel"], ["AP", "curr_ap"], ["other", "curr_other"]]) + "</div>";
  }
  function secAcad() {
    return '<div class="cm-grid2">' + inp("f_gpa", "gpa", "f_gpa_ph") + inp("f_scale", "scale", "f_scale_ph") + "</div>" +
      ta("f_grading", "grading", "f_grading_ph", 2) +
      '<div class="cm-grid2">' + inp("f_sat", "sat", null, 'inputmode="numeric" placeholder="1410"') + inp("f_act", "act", null, 'inputmode="numeric" placeholder="32"') + "</div>" +
      '<div class="cm-grid2"><div class="cm-f"><label>' + esc(t("f_eng")) + '</label><select class="cm-sel" data-b="engTest">' + ["IELTS", "TOEFL", "Duolingo", "Cambridge"].map(function (x) { return "<option" + (S.draft.engTest === x ? " selected" : "") + ">" + x + "</option>"; }).join("") + "</select></div>" + inp("f_eng_score", "engScore", "f_eng_ph") + "</div>" +
      ta("f_courses", "courses", "f_courses_ph", 2) + ta("f_acad_notes", "acadNotes", null, 2);
  }
  function secActs() {
    var html = S.draft.acts.length ? "" : '<div class="cm-empty">' + esc(t("act_empty")) + "</div>";
    S.draft.acts.forEach(function (a, i) {
      html += '<div class="cm-card2"><div class="hd"><span>' + esc(t("act_n")) + " " + (i + 1) + '</span><button type="button" class="cm-link" data-act="delAct" data-i="' + i + '">' + esc(t("remove")) + "</button></div>" +
        '<div class="cm-grid2"><div class="cm-f"><label>' + esc(t("act_name")) + '</label><input class="cm-in" data-b="acts.' + i + '.name" value="' + esc(a.name) + '"></div><div class="cm-f"><label>' + esc(t("act_role")) + '</label><input class="cm-in" data-b="acts.' + i + '.role" value="' + esc(a.role) + '"></div></div>' +
        '<div class="cm-f"><label>' + esc(t("act_grades")) + '</label><div class="cm-seg">' + ["9", "10", "11", "12"].map(function (g) { return '<button type="button" class="cm-chip' + (a.grades.indexOf(g) >= 0 ? " on" : "") + '" data-act="actGrade" data-i="' + i + '" data-v="' + g + '">' + g + "</button>"; }).join("") + "</div></div>" +
        '<div class="cm-grid2"><div class="cm-f"><label>' + esc(t("act_hours")) + '</label><input class="cm-in" inputmode="numeric" data-b="acts.' + i + '.hours" value="' + esc(a.hours) + '"></div><div class="cm-f"><label>' + esc(t("act_weeks")) + '</label><input class="cm-in" inputmode="numeric" data-b="acts.' + i + '.weeks" value="' + esc(a.weeks) + '"></div></div>' +
        '<div class="cm-f" style="margin-bottom:0"><label>' + esc(t("act_desc")) + '</label><textarea class="cm-ta" rows="2" data-b="acts.' + i + '.desc">' + esc(a.desc) + "</textarea></div></div>";
    });
    if (S.draft.acts.length < 10) html += '<button type="button" class="cm-add" data-act="addAct">＋ ' + esc(t("act_add")) + "</button>";
    return html;
  }
  function secAwards() {
    var html = S.draft.awards.length ? "" : '<div class="cm-empty">' + esc(t("aw_empty")) + "</div>";
    S.draft.awards.forEach(function (a, i) {
      html += '<div class="cm-card2"><div class="hd"><span>' + esc(t("aw_n")) + " " + (i + 1) + '</span><button type="button" class="cm-link" data-act="delAward" data-i="' + i + '">' + esc(t("remove")) + "</button></div>" +
        '<div class="cm-f"><label>' + esc(t("aw_name")) + '</label><input class="cm-in" data-b="awards.' + i + '.name" value="' + esc(a.name) + '"></div>' +
        '<div class="cm-f"><label>' + esc(t("aw_level")) + '</label><div class="cm-seg">' + [["school", "lvl_school"], ["regional", "lvl_regional"], ["national", "lvl_national"], ["international", "lvl_intl"]].map(function (l) { return '<button type="button" class="cm-chip' + (a.level === l[0] ? " on" : "") + '" data-act="awLevel" data-i="' + i + '" data-v="' + l[0] + '">' + esc(t(l[1])) + "</button>"; }).join("") + "</div></div>" +
        '<div class="cm-grid2"><div class="cm-f"><label>' + esc(t("aw_grade")) + '</label><input class="cm-in" inputmode="numeric" data-b="awards.' + i + '.grade" value="' + esc(a.grade) + '"></div></div>' +
        '<div class="cm-f" style="margin-bottom:0"><label>' + esc(t("aw_desc")) + '</label><textarea class="cm-ta" rows="2" data-b="awards.' + i + '.desc">' + esc(a.desc) + "</textarea></div></div>";
    });
    if (S.draft.awards.length < 10) html += '<button type="button" class="cm-add" data-act="addAward">＋ ' + esc(t("aw_add")) + "</button>";
    return html;
  }
  function wordCount(s) { var m = String(s || "").trim().match(/\S+/g); return m ? m.length : 0; }
  function secEssay() {
    return '<div class="cm-f"><label>' + esc(t("f_essay")) + '</label><textarea class="cm-ta" rows="9" data-b="essay" placeholder="' + esc(t("f_essay_ph")) + '">' + esc(S.draft.essay) + '</textarea><div class="cm-wc" id="cmWc">' + wordCount(S.draft.essay) + " " + esc(t("words")) + "</div></div>" + ta("f_essay_notes", "essayNotes", null, 2);
  }
  function secExtra() { return ta("f_research", "research", "f_research_ph", 3) + ta("f_context", "context", "f_context_ph", 4); }

  var SECTIONS = [
    { id: "ctx", n: "3.1", title: "sec_context", body: secCtx, done: function (d) { return !!(d.majors.trim() && (d.regions.length || d.citizen.trim())); } },
    { id: "acad", n: "3.2", title: "sec_academics", body: secAcad, done: function (d) { return !!(d.gpa.trim() || d.sat.trim() || d.act.trim() || d.engScore.trim()); } },
    { id: "acts", n: "3.3", title: "sec_activities", body: secActs, done: function (d) { return d.acts.some(function (a) { return a.name.trim(); }); } },
    { id: "awards", n: "3.4", title: "sec_awards", body: secAwards, done: function (d) { return d.awards.some(function (a) { return a.name.trim(); }); } },
    { id: "essay", n: "3.5", title: "sec_essays", body: secEssay, done: function (d) { return wordCount(d.essay) >= 80; } },
    { id: "extra", n: "3.6", title: "sec_extra", body: secExtra, done: function (d) { return !!(d.research.trim() || d.context.trim()); } }
  ];
  function renderAccordion() {
    $("#cmAcc").innerHTML = SECTIONS.map(function (s) {
      return '<div class="cm-acc-item' + (S.open[s.id] ? " open" : "") + '" data-sec="' + s.id + '"><button type="button" class="cm-acc-head" data-act="toggleSec" data-id="' + s.id + '"><span class="n">' + s.n + '</span><span class="t">' + esc(t(s.title)) + '</span><span class="ck' + (s.done(S.draft) ? " ok" : "") + '">' + IC.check + "</span>" + IC.chev + '</button><div class="cm-acc-body">' + s.body() + "</div></div>";
    }).join("");
  }
  function updateChecks() {
    SECTIONS.forEach(function (s) { var ck = $('[data-sec="' + s.id + '"] .ck'); if (ck) ck.classList.toggle("ok", s.done(S.draft)); });
  }
  function setPath(path, val) {
    var p = path.split("."), o = S.draft;
    for (var i = 0; i < p.length - 1; i++) o = o[p[i]];
    o[p[p.length - 1]] = val;
  }

  /* ---------- payload ---------- */
  function buildPayload() {
    var d = S.draft;
    var schools = S.selected.map(uniById).filter(Boolean).map(function (u) { return { name: u.n, loc: u.l, acc: u.a, sat: u.sat, diff: u.d }; });
    var acts = d.acts.filter(function (a) { return a.name.trim(); });
    var awards = d.awards.filter(function (a) { return a.name.trim(); });
    return {
      // legacy keys (kept so the existing API contract never changes)
      gpa: d.gpa, sat: d.sat, ielts: d.engScore, major: d.majors, country: d.regions.join(", ") || d.citizen, budget: d.aid,
      activities: acts.map(function (a) { return a.name + (a.role ? " (" + a.role + ")" : ""); }),
      awards: awards.map(function (a) { return a.name; }),
      research: d.research,
      // richer keys used by the new prompt
      language: lang, majors: d.majors.split(/[,;\n]/).map(function (x) { return x.trim(); }).filter(Boolean), regions: d.regions, citizenship: d.citizen,
      aid: d.aid, round: d.round, gradeLevel: d.grade, curriculum: d.curr, gpaScale: d.scale, gradingContext: d.grading, act: d.act, englishTest: d.engTest,
      courses: d.courses, academicNotes: d.acadNotes, activitiesList: acts, awardsList: awards, essay: d.essay, essayNotes: d.essayNotes, context: d.context,
      documentText: d.docText, schools: schools
    };
  }

  /* ---------- review flow ---------- */
  function showView(v) {
    S.view = v;
    $$(".cm-view").forEach(function (el) { el.hidden = el.getAttribute("data-view") !== v; });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  /* Sections the student left empty score 0 (and drag the overall score down) instead of being skipped.
     Overall = weighted average of the five section scores, so an empty section really costs something. */
  var SEC_WEIGHT = { academics: 0.35, activities: 0.25, awards: 0.15, essays: 0.15, context: 0.10 };
  function emptySections(d) {
    var out = {};
    out.academics = !(d.gpa.trim() || d.sat.trim() || d.act.trim() || d.engScore.trim());
    out.activities = !d.acts.some(function (a) { return a.name.trim(); });
    out.awards = !d.awards.some(function (a) { return a.name.trim(); });
    out.essays = wordCount(d.essay) < 20;
    out.context = !(d.research.trim() || d.context.trim());
    return out;
  }
  function applyEmptyZeros(analysis, d) {
    if (d.docText) return analysis;   // a document was uploaded: the AI may have read these sections from it
    var empty = emptySections(d), names = [];
    Object.keys(SEC_WEIGHT).forEach(function (k) {
      if (!empty[k]) return;
      analysis.sections[k] = { provided: true, forced: true, score: 0, summary: "", positives: [], concerns: [] };
      names.push(t("cat_" + k));
    });
    var total = 0;
    Object.keys(SEC_WEIGHT).forEach(function (k) { total += SEC_WEIGHT[k] * (analysis.sections[k].score || 0); });
    if (names.length) {
      analysis.aiOverall = analysis.overallScore;
      analysis.overallScore = Math.round(total);
      names.slice().reverse().forEach(function (n) { analysis.weaknesses.unshift(t("weak_empty").replace("{sec}", n)); });
      analysis.weaknesses = analysis.weaknesses.slice(0, 6);
    }
    return analysis;
  }

  function computeResults(analysis, draftSat, needsAid, schoolIds) {
    var sat = parseInt(draftSat, 10) || null;
    var comp = analysis.dataQuality ? analysis.dataQuality.completeness : 60;
    return schoolIds.map(function (id) {
      var u = uniById(id); if (!u) return null;
      var c = ENGINE.chance(analysis.overallScore, u, { sat: sat, needsAid: needsAid, completeness: comp });
      return { id: id, n: u.n, s: u.s, l: u.l, a: u.a, p: c.p, low: c.low, high: c.high, tier: c.tier };
    }).filter(Boolean).sort(function (a, b) { return a.p - b.p; });
  }

  var ldTimers = [], tipTimer = null;
  function setLoadStep(n) {
    $$("#cmLd .cm-ld").forEach(function (el, i) { el.classList.toggle("done", i < n); el.classList.toggle("active", i === n); });
  }
  function startLoading() {
    var hasDoc = !!S.draft.docText;
    $("#cmLd").innerHTML = ["ld1", "ld2", "ld3", "ld4"].map(function (k, i) { return '<div class="cm-ld"><span class="ic"></span><span>' + esc(i === 0 && !hasDoc ? t("ld1b") : t(k)) + "</span></div>"; }).join("");
    $("#cmErrBox").hidden = true; $("#cmLdBox").hidden = false; $("#cmLong").classList.remove("show");
    setLoadStep(0);
    ldTimers.forEach(clearTimeout); ldTimers = [];
    ldTimers.push(setTimeout(function () { setLoadStep(1); }, 1400));
    ldTimers.push(setTimeout(function () { setLoadStep(2); }, 3400));
    ldTimers.push(setTimeout(function () { $("#cmLong").classList.add("show"); }, 35000));
    var tips = ["tip1", "tip2", "tip3", "tip4"], ti = 0; $("#cmTip").textContent = t(tips[0]);
    clearInterval(tipTimer); tipTimer = setInterval(function () { ti = (ti + 1) % tips.length; $("#cmTip").textContent = t(tips[ti]); }, 6000);
  }
  function stopLoading() { ldTimers.forEach(clearTimeout); ldTimers = []; clearInterval(tipTimer); }

  async function submit() {
    if (S.busy) return;
    var err = $("#cmSubmitErr"); err.classList.remove("show");
    if (!S.selected.length) { err.textContent = t("err_schools"); err.classList.add("show"); $("#cmPicker").scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    var d = S.draft;
    if (!(d.gpa.trim() || d.sat.trim() || d.act.trim() || d.engScore.trim() || d.docText)) { err.textContent = t("err_profile"); err.classList.add("show"); S.open.acad = true; renderAccordion(); $('[data-sec="acad"]').scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    S.busy = true;
    var payload = buildPayload(), ids = S.selected.slice();
    showView("loading"); startLoading();
    try {
      // No client-side timeout on purpose: a careful review takes as long as it takes.
      var res = await fetch(API + "/api/profile", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      var data = await res.json().catch(function () { return {}; });
      if (!res.ok || data.success === false || !data.analysis) throw new Error(data.error || ("HTTP " + res.status));
      var analysis = typeof data.analysis === "string" ? JSON.parse(data.analysis) : data.analysis;
      if (!analysis || typeof analysis.overallScore !== "number" || !analysis.sections) throw new Error("bad shape");
      setLoadStep(3);
      analysis = applyEmptyZeros(analysis, d);
      var results = computeResults(analysis, d.sat, d.aid === "full", ids);
      var rev = { id: uid(), t: Date.now(), lang: lang, schoolIds: ids, profile: stripProfile(d), analysis: analysis, results: results, outlook: ENGINE.outlook(results) };
      await new Promise(function (r) { setTimeout(r, 900); });
      stopLoading();
      afterReview(rev);
    } catch (e) {
      console.error(e); stopLoading();
      $("#cmLdBox").hidden = true; $("#cmErrBox").hidden = false; $("#cmErrMsg").textContent = t("ld_err") + " " + t("ld_err_hint");
    } finally { S.busy = false; }
  }
  function stripProfile(d) { var c = JSON.parse(JSON.stringify(d)); c.docText = c.docText ? c.docText.slice(0, 1500) : ""; return c; }

  function afterReview(rev) {
    var hist = lsGet(KEY.hist, []);
    var prev = hist.length ? hist[hist.length - 1] : null;
    rev.prev = prev;
    var s = gState(); s.reviews += 1; addXp(s, 25); touchStreak(s);
    var improved = prev && rev.analysis.overallScore - prev.overall >= 5;
    hist.push({ id: rev.id, t: rev.t, overall: rev.analysis.overallScore, sections: pickScores(rev.analysis), actions: rev.analysis.dailyActions || [] });
    lsSet(KEY.hist, hist.slice(-25));
    var got = checkBadges(s, { improved: improved }); gSave(s);
    S.report = rev; S.isExample = false; S.wi = { sat: parseInt(S.draft.sat, 10) || null, acad: 0, act: 0, award: 0, essay: 0 };
    renderReport(); showView("report"); renderHero(); confetti(); toastBadges(got);
  }
  function pickScores(a) { var o = {}; Object.keys(a.sections).forEach(function (k) { o[k] = a.sections[k].score; }); return o; }

  /* ---------- report pieces ---------- */
  function gaugeSvg(p) {
    var v = Math.round(p * 100);
    return '<svg class="cm-gauge" width="260" height="150" viewBox="0 0 220 130"><path d="M 20 110 A 90 90 0 0 1 200 110" fill="none" stroke="var(--cm-soft)" stroke-width="22" stroke-linecap="round" pathLength="100"/><path class="cm-anim" d="M 20 110 A 90 90 0 0 1 200 110" fill="none" stroke="#1da1f2" stroke-width="22" stroke-linecap="round" pathLength="100" stroke-dasharray="0 100" data-dash="' + Math.max(v, 3) + '" style="transition:stroke-dasharray 1.1s cubic-bezier(.2,.8,.2,1)"/><text x="110" y="98" text-anchor="middle" font-size="46" font-weight="600" fill="currentColor" style="letter-spacing:-2px">' + v + '%</text></svg>';
  }
  function ringSvg(p, color) {
    var v = Math.round(p * 100), r = 24, c = 2 * Math.PI * r;
    return '<svg width="64" height="64" viewBox="0 0 64 64"><circle cx="32" cy="32" r="' + r + '" fill="none" stroke="var(--cm-soft)" stroke-width="6"/><circle cx="32" cy="32" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="6" stroke-linecap="round" stroke-dasharray="' + (c * v / 100) + " " + c + '" transform="rotate(-90 32 32)"/><text x="32" y="36" text-anchor="middle" font-size="13" font-weight="600" fill="currentColor">' + v + "%</text></svg>";
  }
  function outlookPanel(o) {
    var tiers = ["reach", "target", "safety"], colors = { reach: "#1da1f2", target: "#1da1f2", safety: "#1da1f2" };
    return '<div class="cm-panel"><h3>' + esc(t("outlook_title")) + "</h3>" + gaugeSvg(o.avg) + '<div style="text-align:center;color:var(--cm-mute);margin-top:-.2rem">' + esc(t("avg_chance")) + '</div><div class="cm-rings">' +
      tiers.map(function (k) { return '<div class="cm-ring">' + ringSvg(o[k].avg, colors[k]) + "<b>" + esc(t(k)) + "</b>" + o[k].n + " " + esc(o[k].n === 1 ? t("school") : t("schools")) + "</div>"; }).join("") + "</div></div>";
  }
  function radarSvg(traits) {
    var keys = ["intellectualCuriosity", "selfDirectedInitiative", "resilienceAdaptability", "communityContribution", "academicDiscipline", "strategicSelfAwareness"];
    var cx = 150, cy = 125, R = 78, pts = [], rings = "", axes = "", labels = "";
    function pt(i, f) { var a = -Math.PI / 2 + i * Math.PI / 3; return [cx + Math.cos(a) * R * f, cy + Math.sin(a) * R * f]; }
    [0.25, 0.5, 0.75, 1].forEach(function (f) { rings += '<polygon points="' + keys.map(function (_, i) { return pt(i, f).join(","); }).join(" ") + '" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="1"/>'; });
    keys.forEach(function (k, i) {
      var p = pt(i, 1); axes += '<line x1="' + cx + '" y1="' + cy + '" x2="' + p[0] + '" y2="' + p[1] + '" stroke="rgba(255,255,255,.2)"/>';
      pts.push(pt(i, Math.max(0.04, (traits[k].score || 0) / 100)).join(","));
      var lp = pt(i, 1.5), anchor = Math.abs(lp[0] - cx) < 8 ? "middle" : (lp[0] > cx ? "start" : "end");
      var words = t("tr_" + k).split(" "), mid = Math.ceil(words.length / 2), l1 = words.slice(0, mid).join(" "), l2 = words.slice(mid).join(" ");
      labels += '<text x="' + lp[0] + '" y="' + (lp[1] - (l2 ? 4 : -4)) + '" text-anchor="' + anchor + '" font-size="10.5" font-weight="700" fill="#fff">' + esc(l1) + (l2 ? '<tspan x="' + lp[0] + '" dy="12">' + esc(l2) + "</tspan>" : "") + "</text>";
    });
    return '<svg class="cm-radar" viewBox="0 0 300 260" width="100%" height="260">' + rings + axes + '<polygon points="' + pts.join(" ") + '" fill="rgba(255,255,255,.18)" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"/>' + pts.map(function (p) { var q = p.split(","); return '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="3.2" fill="#fff"/>'; }).join("") + labels + "</svg>";
  }
  function archetypePanel(a) {
    var keys = ["intellectualCuriosity", "selfDirectedInitiative", "resilienceAdaptability", "communityContribution", "academicDiscipline", "strategicSelfAwareness"];
    return '<div class="cm-panel cm-arch"><h3>' + esc(a.archetype.name) + '</h3><div class="tag">' + esc(a.archetype.tagline || t("arch_balanced")) + '</div><div class="desc">' + esc(a.archetype.description) + "</div>" + radarSvg(a.traits) +
      keys.map(function (k) { var tr = a.traits[k]; return '<div class="cm-trait"><div class="row"><span class="nm">' + esc(t("tr_" + k)) + "</span><b>" + tr.score + '</b><button type="button" class="det" data-act="trait">' + esc(t("details")) + ' ▾</button></div><div class="bar"><i style="width:0" data-w="' + tr.score + '"></i></div><div class="sum">' + esc(tr.summary) + "</div></div>"; }).join("") + "</div>";
  }
  function swPanel(a) {
    function col(list, icon) {
      var shown = isPro() ? list : list.slice(0, 2), rest = isPro() ? [] : list.slice(2);
      var h = shown.map(function (x) { return '<div class="cm-pt">' + icon + "<span>" + esc(x) + "</span></div>"; }).join("");
      if (rest.length) h += gate(rest.map(function (x) { return '<div class="cm-pt">' + icon + "<span>" + esc(x) + "</span></div>"; }).join(""));
      return h;
    }
    return '<div class="cm-panel"><h3>' + esc(t("sw_title")) + '</h3><div class="cm-sw"><div><h4>' + esc(t("strengths")) + "</h4>" + col(a.strengths, IC.good) + "</div><div><h4>" + esc(t("weaknesses")) + "</h4>" + col(a.weaknesses, IC.bad) + "</div></div></div>";
  }
  function foldList(items, ok) {
    return items.map(function (x) { return '<div class="cm-fold"><button type="button" data-act="fold">' + (ok ? IC.tick : IC.x) + "<span>" + esc(x.title) + "</span>" + IC.chev + '</button><div class="body">' + esc(x.detail || "") + "</div></div>"; }).join("");
  }
  function catPanel(key, sec) {
    var head = '<div class="top"><h3>' + CAT_ICON[key] + esc(t("cat_" + key)) + '</h3><span class="sc">' + (sec.provided ? sec.score + "/100" : "—") + "</span></div>";
    if (!sec.provided) return '<div class="cm-panel cm-cat">' + head + '<div class="na">' + esc(t("not_provided")) + "</div></div>";
    if (sec.forced) return '<div class="cm-panel cm-cat">' + head + '<div class="cm-track"><div class="cm-fill" data-w="0"></div><div class="cm-knob" data-l="0" style="left:0">' + miniMascot() + '</div></div><div class="cm-scale"><span>0</span><span>50</span><span>100</span></div><div class="na">' + esc(t("empty_zero")) + "</div></div>";
    return '<div class="cm-panel cm-cat">' + head + '<div class="cm-track"><div class="cm-fill" data-w="' + sec.score + '"></div><div class="cm-knob" data-l="' + sec.score + '" style="left:0">' + miniMascot() + '</div></div><div class="cm-scale"><span>0</span><span>50</span><span>100</span></div><p class="sum">' + esc(sec.summary) + "</p>" + gate(foldList(sec.positives, true) + foldList(sec.concerns, false)) + "</div>";
  }
  function miniMascot() { return '<svg width="30" height="30" viewBox="0 0 40 40"><rect x="4" y="6" width="32" height="30" rx="13" fill="#38bdf8"/><circle cx="15" cy="21" r="3.6" fill="#0b1220"/><circle cx="26" cy="21" r="3.6" fill="#0b1220"/><circle cx="16.2" cy="19.8" r="1.1" fill="#fff"/><circle cx="27.2" cy="19.8" r="1.1" fill="#fff"/><path d="M2 12l18-9 18 9-18 8z" fill="#2563eb"/></svg>'; }

  function schoolsPanel(rev) {
    var notes = {}; (rev.analysis.schoolNotes || []).forEach(function (n) { notes[n.name.toLowerCase()] = n; });
    var rows = rev.results.slice().sort(function (a, b) { return b.p - a.p; }).map(function (r) {
      var n = notes[r.n.toLowerCase()] || null; if (!n) { var key = Object.keys(notes).filter(function (k) { return k.indexOf((r.s || r.n).toLowerCase()) >= 0 || r.n.toLowerCase().indexOf(k) >= 0; })[0]; n = key ? notes[key] : null; }
      var body = '<div class="cm-range"><i style="left:' + Math.min(r.low, 1) * 100 + "%;width:" + Math.max(2, (r.high - r.low) * 100) + '%"></i><b style="left:' + r.p * 100 + '%"></b></div><div style="font-size:.8rem;color:var(--cm-mute)">' + esc(t("sch_range")) + ": " + pctText(r.low) + " – " + pctText(r.high) + " · " + r.a + "%</div>";
      if (n && !isPro()) body += lockedRow();
      else if (n) body += "<dl><dt>" + esc(t("sch_fit")) + "</dt><dd>" + esc(n.fit) + "</dd><dt>" + esc(t("sch_gap")) + "</dt><dd>" + esc(n.gap) + "</dd><dt>" + esc(t("sch_tip")) + "</dt><dd>" + esc(n.tip) + "</dd></dl>";
      return '<div class="cm-sch"><button type="button" class="cm-sch-head" data-act="fold" data-open="sch">' + logoHtml(uniById(r.id) || { n: r.n, s: r.s }) + '<div class="meta"><div class="nm">' + esc(r.n) + '</div><div class="sub"><span class="cm-tier ' + r.tier + '">' + esc(t("tier_" + r.tier)) + "</span>" + esc(r.l) + '</div></div><div class="cm-pct">' + pctNum(r.p) + "%<small>" + esc(t("avg_chance")).toLowerCase() + "</small></div></button>" + '<div class="cm-sch-body">' + body + "</div></div>";
    }).join("");
    return '<div class="cm-panel"><h3>' + esc(t("sch_title")) + "</h3>" + rows + "</div>";
  }
  function planPanel(a) {
    var cats = ["all", "academics", "activities", "awards", "essays", "context"];
    var f = S.planFilter;
    var chips = cats.map(function (c) { return '<button type="button" class="cm-chip' + (f === c ? " on" : "") + '" data-act="planFilter" data-v="' + c + '">' + esc(c === "all" ? t("plan_all") : t("cat_" + c)) + "</button>"; }).join("");
    function card(r) {
      return '<div class="cm-rec"><h4>' + esc(r.title) + "</h4><p>" + esc(r.detail) + '</p><div class="cm-tags"><span class="cm-tag ' + r.impact + '">' + esc(t("impact_" + r.impact)) + '</span><span class="cm-tag">' + esc(t("tf_" + r.timeframe.replace(/ /g, "_"))) + '</span><span class="cm-tag">' + esc(t("cat_" + r.category)) + "</span></div></div>";
    }
    var list = a.recommendations.filter(function (r) { return f === "all" || r.category === f; });
    var free = isPro() ? list : list.slice(0, 2), rest = isPro() ? [] : list.slice(2);
    var recs = free.map(card).join("") + (rest.length ? gate(rest.map(card).join("")) : "");
    return '<div class="cm-panel" id="cmPlan"><h3>' + esc(t("plan_title")) + '</h3><div class="cm-filters">' + chips + "</div>" + (recs || '<div class="cm-empty">—</div>') + "</div>";
  }
  // Blurs content for free users and puts an unlock button on top.
  function gate(html) {
    if (isPro()) return html;
    return '<div class="cm-lockwrap"><div class="cm-locked">' + html + '</div><a href="/Pricing/" class="cm-btn sm cm-unlock">🔒 ' + esc(t("unlock")) + "</a></div>";
  }
  function lockedRow() { return '<a href="/Pricing/" class="cm-lockrow">🔒 ' + esc(t("locked_row")) + "</a>"; }

  /* what-if */
  var WEIGHTS = { acad: 0.3, act: 0.25, award: 0.15, essay: 0.2 };
  function wiScore(rev) {
    var w = S.wi, a = rev.analysis, secs = a.sections;
    function room(k) { return secs[k] && secs[k].provided ? Math.max(0, 100 - secs[k].score) : 0; }
    var d = Math.min(w.acad, room("academics")) * WEIGHTS.acad + Math.min(w.act, room("activities")) * WEIGHTS.act + Math.min(w.award, room("awards")) * WEIGHTS.award + Math.min(w.essay, room("essays")) * WEIGHTS.essay;
    return Math.min(99, a.overallScore + d);
  }
  function wiCompute(rev) {
    var a = rev.analysis, sat0 = parseInt(rev.profile.sat, 10) || null, ids = rev.schoolIds;
    var comp = a.dataQuality ? a.dataQuality.completeness : 60, aid = rev.profile.aid === "full";
    var now = rev.results, after = ids.map(function (id) {
      var u = uniById(id); if (!u) return null;
      var c = ENGINE.chance(wiScore(rev), u, { sat: S.wi.sat || sat0, needsAid: aid, completeness: comp });
      return { id: id, n: u.n, p: c.p, tier: c.tier };
    }).filter(Boolean);
    return { now: ENGINE.outlook(now).avg, after: ENGINE.outlook(after).avg, best: after.map(function (x) { var n = now.filter(function (y) { return y.id === x.id; })[0]; return { n: x.n, d: x.p - (n ? n.p : x.p) }; }).sort(function (a, b) { return b.d - a.d; })[0] };
  }
  function slider(id, label, min, max, step, val, suffix) { return '<div class="cm-sl"><div class="row"><span>' + esc(t(label)) + '</span><span id="wiv-' + id + '">' + (suffix || "") + val + '</span></div><input type="range" data-wi="' + id + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '"></div>'; }
  function wiPanel(rev) {
    var a = rev.analysis, sat0 = parseInt(rev.profile.sat, 10) || null, secs = a.sections;
    var html = '<div class="cm-panel cm-wi"><h3>' + esc(t("wi_title")) + '</h3><div class="sub">' + esc(t("wi_sub")) + "</div>";
    html += sat0 ? slider("sat", "wi_sat", 400, 1600, 10, S.wi.sat || sat0, "") : '<div class="cm-empty">' + esc(t("wi_none")) + "</div>";
    if (secs.academics.provided) html += slider("acad", "wi_acad", 0, 30, 1, S.wi.acad, "+");
    if (secs.activities.provided) html += slider("act", "wi_act", 0, 30, 1, S.wi.act, "+");
    if (secs.awards.provided) html += slider("award", "wi_award", 0, 30, 1, S.wi.award, "+");
    if (secs.essays.provided) html += slider("essay", "wi_essay", 0, 30, 1, S.wi.essay, "+");
    html += '<div class="cm-wi-res" id="cmWiRes"></div><button type="button" class="cm-btn ghost sm" data-act="wiReset" style="margin-top:.8rem">' + esc(t("wi_reset")) + "</button></div>";
    return gate(html);
  }
  function updateWi() {
    var rev = S.report, box = $("#cmWiRes"); if (!rev || !box) return;
    var r = wiCompute(rev), diff = r.after - r.now;
    box.innerHTML = '<div><b>' + pctText(r.now) + "</b><span>" + esc(t("wi_now")) + '</span></div><div class="' + (diff > 0.004 ? "up" : diff < -0.004 ? "down" : "") + '"><b>' + pctText(r.after) + "</b><span>" + esc(t("wi_if")) + (r.best && r.best.d > 0.004 ? " · " + esc(r.best.n) + " +" + Math.round(r.best.d * 100) + "%" : "") + "</span></div>";
  }

  /* boost / progress / badges / quality */
  function boostActions(actions, count) {
    if (!actions || !actions.length) return [];
    var n = Math.min(count || 3, actions.length), out = [], off = dayNum() % actions.length;
    for (var i = 0; i < n; i++) out.push({ i: (off + i) % actions.length, text: actions[(off + i) % actions.length] });
    return out;
  }
  function boostPanel(revId, actions) {
    var s = gState(), key = dayKey() + ":" + revId, done = s.done[key] || [], list = boostActions(actions, 3);
    if (!list.length) return '<div class="cm-panel cm-boost"><h3>⚡ ' + esc(t("boost_title")) + '</h3><div class="cm-empty">' + esc(t("boost_none")) + "</div></div>";
    var all = list.every(function (x) { return done.indexOf(x.i) >= 0; });
    return '<div class="cm-panel cm-boost" data-rev="' + esc(revId) + '"><h3>⚡ ' + esc(t("boost_title")) + '</h3><div class="sub">' + esc(t("boost_sub")) + " · " + esc(t("boost_xp")) + "</div>" +
      list.map(function (x) { return '<button type="button" class="cm-todo' + (done.indexOf(x.i) >= 0 ? " done" : "") + '" data-act="todo" data-i="' + x.i + '" data-rev="' + esc(revId) + '"><span class="bx"></span><span class="tx">' + esc(x.text) + "</span></button>"; }).join("") +
      (all ? '<div class="cm-allgood">🎉 ' + esc(t("boost_done")) + "</div>" : "") + "</div>";
  }
  function toggleTodo(revId, i, btn) {
    var s = gState(), key = dayKey() + ":" + revId; s.done[key] = s.done[key] || [];
    var pos = s.done[key].indexOf(i);
    if (pos >= 0) { s.done[key].splice(pos, 1); s.actions = Math.max(0, s.actions - 1); s.xp = Math.max(0, s.xp - 10); }
    else { s.done[key].push(i); s.actions += 1; addXp(s, 10); touchStreak(s); }
    var keep = {}; Object.keys(s.done).slice(-40).forEach(function (k) { keep[k] = s.done[k]; }); s.done = keep;
    var got = pos >= 0 ? [] : checkBadges(s); gSave(s);
    var hist = lsGet(KEY.hist, []); var h = hist.filter(function (x) { return x.id === revId; })[0];
    var acts = (S.report && S.report.id === revId) ? S.report.analysis.dailyActions : (h ? h.actions : []);
    var panel = btn.closest(".cm-boost"); var tmp = document.createElement("div"); tmp.innerHTML = boostPanel(revId, acts); panel.replaceWith(tmp.firstChild);
    renderHero(); toastBadges(got);
    if (pos < 0 && (s.done[key].length >= 3)) confetti();
  }
  function progressPanel(rev) {
    var prev = rev.prev; if (!prev) return '<div class="cm-panel"><h3>📈 ' + esc(t("prog_title")) + '</h3><div class="cm-empty">' + esc(t("prog_none")) + "</div></div>";
    var chips = [], d0 = rev.analysis.overallScore - prev.overall;
    function chip(label, d) { return '<span class="cm-dl ' + (d > 0 ? "up" : d < 0 ? "down" : "") + '">' + esc(label) + " " + (d > 0 ? "+" : "") + d + "</span>"; }
    chips.push(chip(t("prog_overall"), d0));
    Object.keys(rev.analysis.sections).forEach(function (k) { var a = rev.analysis.sections[k].score, b = prev.sections ? prev.sections[k] : null; if (a != null && b != null) chips.push(chip(t("cat_" + k), a - b)); });
    return '<div class="cm-panel"><h3>📈 ' + esc(t("prog_title")) + '</h3><div class="cm-delta">' + chips.join("") + "</div></div>";
  }
  function badgesPanel() {
    var s = gState();
    return '<div class="cm-panel"><h3>🏆 ' + esc(t("badges_title")) + '</h3><div class="cm-badges">' + BADGES.map(function (k) { return '<div class="cm-badge' + (s.badges[k] ? " on" : "") + '"><span>' + BADGE_ICON[k] + "</span>" + esc(t("b_" + k)) + "</div>"; }).join("") + "</div></div>";
  }
  function qualityPanel(a) {
    var dq = a.dataQuality || { completeness: 50, missing: [] };
    return '<div class="cm-panel cm-qual"><h3>' + esc(t("quality_title")) + '</h3><div style="font-weight:600">' + dq.completeness + "% " + esc(t("completeness")) + '</div><div class="m"><i style="width:' + dq.completeness + '%"></i></div>' +
      (dq.missing.length ? "<div style='font-weight:600;font-size:.9rem'>" + esc(t("missing")) + "</div><ul>" + dq.missing.map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("") + "</ul>" : "") +
      (a.honestyNote ? "<div style='font-weight:600;font-size:.9rem'>" + esc(t("honesty")) + "</div><p style='color:var(--cm-mute);font-size:.92rem;line-height:1.6;margin:.3rem 0 0'>" + esc(a.honestyNote) + "</p>" : "") + "</div>";
  }

  function renderReport() {
    var rev = S.report; if (!rev) return;
    var a = rev.analysis, saved = isSaved(rev.id);
    var left = [
      '<div class="cm-panel cm-assess"><h3>' + IC.person.replace("<svg", '<svg width="20" height="20"') + esc(t("assess_title")) + "</h3><p>“" + esc(a.assessment) + "”</p></div>",
      swPanel(a), schoolsPanel(rev), planPanel(a),
      ["academics", "activities", "awards", "essays", "context"].map(function (k) { return catPanel(k, a.sections[k]); }).join(""),
      qualityPanel(a)
    ].join("");
    var right = [outlookPanel(rev.outlook), archetypePanel(a), S.isExample ? "" : boostPanel(rev.id, a.dailyActions), S.isExample ? "" : progressPanel(rev), wiPanel(rev), S.isExample ? "" : badgesPanel()].join("");
    $("#cmReport").innerHTML =
      '<div class="cm-rep-top"><button type="button" class="cm-back" data-act="backToForm" aria-label="back">' + IC.back + "</button><h1>" + esc(t("rep_title")) + "</h1>" +
      (S.isExample ? "" : '<button type="button" class="cm-btn sm' + (saved ? "" : "") + '" id="cmSaveBtn" data-act="' + (saved ? "deleteCurrent" : "saveCurrent") + '"' + (saved ? ' style="background:#16a34a"' : "") + ">" + (saved ? "✓ " + esc(t("saved_dash")) : "💾 " + esc(t("save_dash"))) + "</button>") +
      '<button type="button" class="cm-btn ghost sm" data-act="newReview">' + esc(t("new_review")) + '</button><button type="button" class="cm-btn ghost sm" data-act="print">' + esc(t("export_pdf")) + "</button></div>" +
      (S.isExample ? '<div class="cm-banner">' + esc(t("example_banner")) + "</div>" : "") +
      (!S.isExample && !isPro() ? '<div class="cm-banner cm-pro-banner">🔒 ' + esc(t("preview_banner")) + ' <a href="/Pricing/">' + esc(t("unlock")) + "</a></div>" : "") +
      '<div class="cm-cols"><div class="cm-col">' + left + '</div><div class="cm-col">' + right + '</div></div><p class="cm-disc">' + esc(t("disclaimer")) + "</p>" +
      (saved && !S.isExample ? '<div style="text-align:center;margin-top:1rem"><button class="cm-link" data-act="deleteCurrent">🗑 ' + esc(t("remove_saved")) + "</button></div>" : "");
    requestAnimationFrame(function () { setTimeout(animateReport, 60); });
    hydrateLogos($("#cmReport"));
    updateWi();
  }
  function animateReport() {
    $$("[data-dash]").forEach(function (el) { el.setAttribute("stroke-dasharray", el.getAttribute("data-dash") + " 100"); });
    $$(".cm-fill").forEach(function (el) { el.style.width = el.getAttribute("data-w") + "%"; });
    $$(".cm-knob").forEach(function (el) { el.style.left = "calc(" + el.getAttribute("data-l") + "% - " + (el.getAttribute("data-l") * 0.42) + "px + 21px)"; });
    $$(".cm-trait .bar i").forEach(function (el) { el.style.width = el.getAttribute("data-w") + "%"; });
  }

  /* ---------- save / delete ---------- */
  function isSaved(id) { return lsGet(KEY.reviews, []).some(function (r) { return r.id === id; }); }
  function saveCurrent() {
    var rev = S.report; if (!rev || S.isExample) return;
    var list = lsGet(KEY.reviews, []).filter(function (r) { return r.id !== rev.id; });
    var copy = JSON.parse(JSON.stringify(rev)); delete copy.prev;
    copy.prevOverall = rev.prev ? rev.prev.overall : null;
    list.unshift(copy);
    if (!lsSet(KEY.reviews, list.slice(0, 30))) { toast("Storage is full — delete an old review first."); return; }
    var s = gState(); var got = checkBadges(s); gSave(s);
    renderReport(); toast(t("saved_toast"), '<a href="/Dashboard/#analyzer" style="color:#7dd3fc;font-weight:600;white-space:nowrap">' + esc(t("saved_open")) + "</a>");
    toastBadgesLater(got);
  }
  function toastBadgesLater(got) { if (got.length) setTimeout(function () { toastBadges(got); }, 4000); }
  function deleteReview(id) {
    lsSet(KEY.reviews, lsGet(KEY.reviews, []).filter(function (r) { return r.id !== id; }));
    lsSet(KEY.hist, lsGet(KEY.hist, []).filter(function (h) { return h.id !== id; }));
  }
  function confirmDelete() {
    var rev = S.report; if (!rev) return;
    openModal(t("remove_saved"), t("confirm_delete"), '<button class="cm-btn ghost sm" data-act="closeModal">' + esc(t("cancel")) + '</button><button class="cm-btn sm" style="background:#e11d48" data-act="doDelete">' + esc(t("delete")) + "</button>");
  }

  /* ---------- hero ---------- */
  function heroArt() {
    return '<svg class="cm-hero-art" viewBox="0 0 420 190" fill="none"><defs><linearGradient id="cmg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7dd3fc"/><stop offset="1" stop-color="#2563eb"/></linearGradient></defs>' +
      '<path d="M70 150 C 110 20, 260 -10, 330 70" stroke="url(#cmg1)" stroke-width="22" stroke-linecap="round" opacity=".35" fill="none"/>' +
      '<g transform="translate(300 60)"><circle r="46" fill="#fff" stroke="#bae6fd" stroke-width="3"/><circle r="32" fill="#e0f2fe"/><circle r="18" fill="#fff"/><circle r="7" fill="#f43f5e"/><path d="M0 0L40 -34" stroke="#0b1220" stroke-width="3" stroke-linecap="round"/><path d="M40 -34l-12 1 3 9z" fill="#0b1220"/></g>' +
      '<g transform="translate(120 70) rotate(-14)"><rect x="-44" y="-38" width="88" height="82" rx="34" fill="#38bdf8"/><ellipse cx="0" cy="22" rx="30" ry="14" fill="#7dd3fc"/><ellipse cx="-16" cy="-6" rx="8" ry="10" fill="#0b1220"/><ellipse cx="14" cy="-6" rx="8" ry="10" fill="#0b1220"/><circle cx="-13" cy="-10" r="3" fill="#fff"/><circle cx="17" cy="-10" r="3" fill="#fff"/><path d="M-52 -34l52 -26 52 26-52 24z" fill="#2563eb"/><path d="M42 -34v22" stroke="#f59e0b" stroke-width="3" stroke-linecap="round"/><circle cx="42" cy="-10" r="4" fill="#f59e0b"/></g>' +
      '<path d="M205 40l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill="#fff"/><circle cx="250" cy="24" r="4" fill="#fff" opacity=".8"/><circle cx="60" cy="40" r="3" fill="#fff" opacity=".8"/></svg>';
  }
  function renderHero() {
        // landing: today's boost for the latest review
    var hist = lsGet(KEY.hist, []), last = hist[hist.length - 1], box = $("#cmLanding");
    if (last && last.actions && last.actions.length) box.innerHTML = boostPanel(last.id, last.actions) + badgesPanel();
    else box.innerHTML = "";
  }

  /* ---------- static text ---------- */
  function applyStatic() {
    $$("[data-i]").forEach(function (el) { el.innerHTML = t(el.getAttribute("data-i")); });
    document.title = t("nav_chance") + " · Chetta";
    $$("[data-i-nav]").forEach(function (el) { el.textContent = t("nav_chance"); });
    $("#cmSubmit").textContent = t("submit"); $("#cmHint").textContent = t("submit_hint");
    $("#cmRetry").textContent = t("ld_retry"); $("#cmBackAns").textContent = t("ld_back");
    $("#cmLong").textContent = t("ld_long");
  }
  function renderForm() { renderPicker(); renderUpload(); renderAccordion(); renderDraftNote(); }
  function renderDraftNote() {
    var n = $("#cmDraftNote"); if (!n) return;
    n.innerHTML = S.hadDraft ? '<div class="cm-draft">💾 ' + esc(t("draft_restored")) + '<button type="button" class="cm-link" data-act="clearDraft" style="color:var(--cm-blue)">' + esc(t("clear_draft")) + "</button></div>" : "";
  }
  function renderAll() { applyStatic(); renderHero(); renderForm(); if (S.view === "report" && S.report) renderReport(); }

  /* ---------- sample report ---------- */
  function loadExample() {
    var sm = window.CM_SAMPLE && window.CM_SAMPLE[lang] || (window.CM_SAMPLE && window.CM_SAMPLE.en); if (!sm) return;
    var ids = [1, 5, 7, 6].filter(uniById);
    var an = JSON.parse(JSON.stringify(sm));
    var results = computeResults(an, "1410", false, ids);
    S.report = { id: "example", t: Date.now(), lang: lang, schoolIds: ids, profile: { sat: "1410", aid: "no" }, analysis: an, results: results, outlook: ENGINE.outlook(results), prev: null };
    S.isExample = true; S.wi = { sat: 1410, acad: 0, act: 0, award: 0, essay: 0 };
    renderReport(); showView("report");
  }

  /* ---------- events ---------- */
  function onClick(e) {
    var el = e.target.closest("[data-act]"); if (!el) return;
    var act = el.getAttribute("data-act");
    switch (act) {
      case "region": S.region = el.getAttribute("data-v"); S.shown = 60; renderPicker(); break;
      case "toggleSchool": toggleSchool(parseInt(el.getAttribute("data-id"), 10)); break;
      case "moreSchools": S.shown += 60; renderSchoolList(); break;
      case "useMyList": useMyList(); break;
      case "browse": $("#cmFile").click(); break;
      case "tutorial": openModal(t("up_tutorial"), t("up_tutorial_body")); break;
      case "removeDoc": S.draft.docText = ""; S.draft.docName = ""; saveDraft(); renderUpload(); break;
      case "toggleSec": var id = el.getAttribute("data-id"); S.open[id] = !S.open[id]; el.parentNode.classList.toggle("open", !!S.open[id]); break;
      case "pick": var k = el.getAttribute("data-k"), v = el.getAttribute("data-v"); S.draft[k] = S.draft[k] === v ? "" : v; saveDraft(); $$('[data-act="pick"][data-k="' + k + '"]', el.parentNode).forEach(function (b) { b.classList.toggle("on", S.draft[k] === b.getAttribute("data-v")); }); updateChecks(); break;
      case "toggleRegion": var rv = el.getAttribute("data-v"), ri = S.draft.regions.indexOf(rv); if (ri >= 0) S.draft.regions.splice(ri, 1); else S.draft.regions.push(rv); el.classList.toggle("on"); saveDraft(); updateChecks(); break;
      case "addAct": S.draft.acts.push({ name: "", role: "", grades: [], hours: "", weeks: "", desc: "" }); saveDraft(); renderAccordion(); break;
      case "delAct": S.draft.acts.splice(+el.getAttribute("data-i"), 1); saveDraft(); renderAccordion(); break;
      case "actGrade": var a = S.draft.acts[+el.getAttribute("data-i")], gv = el.getAttribute("data-v"), gi = a.grades.indexOf(gv); if (gi >= 0) a.grades.splice(gi, 1); else a.grades.push(gv); el.classList.toggle("on"); saveDraft(); break;
      case "addAward": S.draft.awards.push({ name: "", level: "", grade: "", desc: "" }); saveDraft(); renderAccordion(); break;
      case "delAward": S.draft.awards.splice(+el.getAttribute("data-i"), 1); saveDraft(); renderAccordion(); break;
      case "awLevel": var aw = S.draft.awards[+el.getAttribute("data-i")]; aw.level = el.getAttribute("data-v"); saveDraft(); $$('[data-act="awLevel"][data-i="' + el.getAttribute("data-i") + '"]').forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-v") === aw.level); }); break;
      case "submit": submit(); break;
      case "retry": submit(); break;
      case "backAnswers": stopLoading(); showView("form"); break;
      case "backToForm": showView("form"); break;
      case "newReview": S.report = null; showView("form"); break;
      case "print": window.print(); break;
      case "trait": el.closest(".cm-trait").classList.toggle("open"); break;
      case "fold": el.parentNode.classList.toggle("open"); break;
      case "planFilter": S.planFilter = el.getAttribute("data-v"); var pp = $("#cmPlan"); if (pp) { var tmp = document.createElement("div"); tmp.innerHTML = planPanel(S.report.analysis); pp.replaceWith(tmp.firstChild); } break;
      case "todo": toggleTodo(el.getAttribute("data-rev"), +el.getAttribute("data-i"), el); break;
      case "wiReset": S.wi = { sat: parseInt(S.report.profile.sat, 10) || null, acad: 0, act: 0, award: 0, essay: 0 }; $$("[data-wi]").forEach(function (r) { var k2 = r.getAttribute("data-wi"); r.value = k2 === "sat" ? (S.wi.sat || 0) : 0; $("#wiv-" + k2).textContent = (k2 === "sat" ? "" : "+") + r.value; }); updateWi(); break;
      case "saveCurrent": saveCurrent(); break;
      case "deleteCurrent": confirmDelete(); break;
      case "doDelete": var rid = S.report.id; deleteReview(rid); closeModal(); renderReport(); toast(t("deleted_toast")); break;
      case "closeModal": closeModal(); break;
      case "example": loadExample(); break;
      case "privacy": openModal(t("priv_title"), t("priv_body")); break;
      case "clearDraft": S.draft = emptyDraft(); S.selected = []; S.hadDraft = false; lsSet(KEY.draft, null); renderForm(); break;
    }
  }
  function onInput(e) {
    var el = e.target;
    if (el.hasAttribute("data-b")) { setPath(el.getAttribute("data-b"), el.value); saveDraft(); updateChecks(); if (el.getAttribute("data-b") === "essay") { var w = $("#cmWc"); if (w) w.textContent = wordCount(el.value) + " " + t("words"); } }
    else if (el.hasAttribute("data-wi")) {
      var k = el.getAttribute("data-wi"); S.wi[k] = parseInt(el.value, 10); $("#wiv-" + k).textContent = (k === "sat" ? "" : "+") + el.value; updateWi();
    }
  }

  /* ---------- init ---------- */
  function init() {
    if (!UNIS.length || !ENGINE) { console.error("Profile Analyzer: data/engine missing"); return; }
    loadDraft();
    var root = $("#cmRoot");
    root.addEventListener("click", onClick);
    root.addEventListener("input", onInput);
    root.addEventListener("change", onInput);
    $("#cmModal").addEventListener("click", function (e) { if (e.target.id === "cmModal") closeModal(); else onClick(e); });
    $("#cmToast").addEventListener("click", function () { $("#cmToast").classList.remove("show"); });
    var prevSetLang = window.setLang;
    window.setLang = function (l) {
      if (typeof prevSetLang === "function") { try { prevSetLang(l); } catch (e) {} }
      if (l !== "en" && l !== "uz" && l !== "ru") return;
      lang = l; try { localStorage.setItem("cl", l); } catch (e) {}
      renderAll();
    };
    document.addEventListener("chettaPlanResolved", function () { if (S.view === "report" && S.report) renderReport(); });
    renderAll();
    // deep link from the Dashboard
    var q = new URLSearchParams(location.search), rid = q.get("review");
    if (rid) {
      var rev = lsGet(KEY.reviews, []).filter(function (r) { return r.id === rid; })[0];
      if (rev) { S.report = rev; S.isExample = false; S.wi = { sat: parseInt(rev.profile && rev.profile.sat, 10) || null, acad: 0, act: 0, award: 0, essay: 0 }; if (rev.prevOverall != null) rev.prev = { overall: rev.prevOverall, sections: null }; renderReport(); showView("report"); }
    } else if (q.get("example")) loadExample();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
