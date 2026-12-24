/* Chetta — shared vertical sidebar navigation.
 * Included on every page except the home page. Self-contained: injects its own CSS and markup.
 * Shown on screens >= 1100px; below that the page's own top navigation / hamburger menu is used as before.
 */
(function () {
  'use strict';
  if (window.__chettaSidebar) return;
  var topNav = document.querySelector('body > nav');
  if (!topNav) return;            // page has no standard top bar -> do nothing
  window.__chettaSidebar = true;

  var W = 240;                    // sidebar width (px)
  var NAV_H = 58;                 // height of the existing top bar (px)

  /* ---------- i18n ---------- */
  var T = {
    en: { home: 'Home', community: 'Community', resources: 'Resources', tools: 'Tools', pricing: 'Pricing', feedback: 'Feedback', back: 'Back',
      universities: 'Universities', scholarships: 'Scholarships', interviews: 'Interviews', activities: 'Activities',
      truecost: 'True Cost', studentprofiles: 'Student Profiles', ai: 'Profile Analyzer', practice: 'SAT Prep',
      extracurriculars: 'Extracurriculars', essays: 'Essays', documents: 'Documents' },
    uz: { home: 'Bosh sahifa', community: 'Hamjamiyat', resources: 'Resurslar', tools: 'Vositalar', pricing: 'Narxlar', feedback: 'Fikr-mulohaza', back: 'Orqaga',
      universities: 'Universitetlar', scholarships: 'Stipendiyalar', interviews: 'Intervyular', activities: 'Faoliyatlar',
      truecost: 'Haqiqiy xarajat', studentprofiles: 'Talaba profillari', ai: 'Profil Tahlilchisi', practice: 'SAT Tayyorgarlik',
      extracurriculars: "Qo'shimcha faoliyat", essays: 'Esselar', documents: 'Hujjatlar' },
    ru: { home: 'Главная', community: 'Сообщество', resources: 'Ресурсы', tools: 'Инструменты', pricing: 'Тарифы', feedback: 'Обратная связь', back: 'Назад',
      universities: 'Университеты', scholarships: 'Стипендии', interviews: 'Интервью', activities: 'Активности',
      truecost: 'Реальная стоимость', studentprofiles: 'Профили студентов', ai: 'Анализатор профиля', practice: 'Подготовка к SAT',
      extracurriculars: 'Внеучебная деятельность', essays: 'Эссе', documents: 'Документы' }
  };

  var ICONS = {
    universities: '<path d="M12 3 2 8v2h20V8L12 3zM4 11v7h3v-7H4zm6 0v7h4v-7h-4zm7 0v7h3v-7h-3zM2 20v2h20v-2H2z"/>',
    scholarships: '<path d="M12 3 1 9l11 6 9-4.9V17h2V9L12 3zM5 13.2v4L12 21l7-3.8v-4L12 17l-7-3.8z"/>',
    interviews: '<path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1A7 7 0 0 0 19 11h-2z"/>',
    activities: '<path fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm4.5 5.5-2.1 6.9-6.9 2.1 2.1-6.9 6.9-2.1zM12 10.8a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z"/>',
    truecost: '<path fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 15v1.2h-2V17c-1.3-.2-2.2-1-2.4-2.2h2c.1.5.6.8 1.4.8.8 0 1.3-.3 1.3-.8 0-.5-.4-.7-1.6-1-1.6-.4-2.7-.9-2.7-2.4 0-1.1.9-1.9 2-2.1V7h2v1c1.1.2 1.9.9 2.1 2h-2c-.1-.4-.5-.7-1.2-.7-.7 0-1.1.3-1.1.7 0 .4.3.6 1.5.9 1.7.4 2.8.9 2.8 2.4 0 1.2-.9 2-2.1 2.3z"/>',
    studentprofiles: '<path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM9 13c-3 0-7 1.5-7 4.5V20h14v-2.5C16 14.5 12 13 9 13zm8 .2c-.4 0-.8 0-1.2.1 1.2.9 2.2 2.1 2.2 4.2V20h4v-2.3c0-2.3-3.1-4.5-5-4.5z"/>',
    ai: '<path d="M12 2l2.2 6.3L21 10.5l-6.8 2.2L12 19.5l-2.2-6.8L3 10.5l6.8-2.2L12 2zM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z"/>',
    practice: '<path fill-rule="evenodd" d="M6 2h8l6 6v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm7 1.5V9h5.5L13 3.5zM8 13h8v1.5H8V13zm0 3.5h8V18H8v-1.5z"/>',
    extracurriculars: '<path d="M12 2l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 16.8 6.1 20l1.2-6.5L2.5 8.9 9.1 8 12 2z"/>',
    documents: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/>',
    essays: '<path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>'
  };

  var NAV = [
    { href: '/', key: 'home' },
    { href: '/Community/', key: 'community' },
    { group: 'resources', items: [
      ['/Universities/', 'universities'], ['/Scholarships/', 'scholarships', '/scholarshipprofile'], ['/Interviews/', 'interviews'],
      ['/Activities/', 'activities'], ['/TrueCost/', 'truecost'], ['/StudentProfiles/', 'studentprofiles'], ['/Documents/', 'documents'] ] },
    { group: 'tools', items: [
      ['/ProfileAnalyzer/', 'ai'], ['/SatPrep/', 'practice'], ['/Extracurriculars/', 'extracurriculars', null, true], ['/Essays/', 'essays'] ] },
    { href: '/Pricing/', key: 'pricing' },
    { href: '/Feedback/', key: 'feedback' }
  ];

  /* ---------- helpers ---------- */
  var path = location.pathname.toLowerCase().replace(/index\.html$/, '');
  if (path.charAt(path.length - 1) !== '/') path += '/';
  function isOn(href, alt) {
    var h = href.toLowerCase();
    if (h === '/') return path === '/';
    return path.indexOf(h) === 0 || (alt && path.indexOf(alt) === 0);
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function getLang() {
    var l = null;
    var lbl = document.getElementById('clbl');
    if (lbl) { var x = (lbl.textContent || '').trim().toUpperCase(); l = x === 'UZ' ? 'uz' : x === 'RU' ? 'ru' : x === 'ENG' || x === 'EN' ? 'en' : null; }
    if (!l) { try { l = localStorage.getItem('cl'); } catch (e) {} }
    return T[l] ? l : 'en';
  }
  var VKEY = 'chetta-side-view';
  function readView() { try { return sessionStorage.getItem(VKEY) || null; } catch (e) { return null; } }
  function writeView(v) { try { if (v) sessionStorage.setItem(VKEY, v); else sessionStorage.removeItem(VKEY); } catch (e) {} }

  /* ---------- CSS ---------- */
  var css =
    '.cs-side{display:none;position:fixed;top:' + NAV_H + 'px;left:0;bottom:0;width:' + W + 'px;z-index:800;flex-direction:column;gap:2px;padding:14px 14px 28px;overflow-y:auto;background:#fff;border-right:1px solid var(--g200,#e5e7eb);font-family:"DM Sans",system-ui,-apple-system,"Segoe UI",sans-serif;box-sizing:border-box}' +
    '.cs-side a,.cs-side button{font:inherit;text-decoration:none;box-sizing:border-box}' +
    '.cs-side button{background:none;border:0;cursor:pointer;color:inherit}' +
    '.cs-side .cs-i,.cs-side .cs-g{display:flex;align-items:center;width:100%;padding:10px 12px;border-radius:10px;font-size:.92rem;font-weight:500;color:var(--g600,#4b5563);text-align:left;transition:background .12s,color .12s}' +
    '.cs-side .cs-g{justify-content:space-between}' +
    '.cs-side .cs-i:hover,.cs-side .cs-g:hover{background:var(--g100,#f3f4f6);color:var(--g900,#111827)}' +
    '.cs-side .on{background:var(--g100,#f3f4f6);color:var(--g900,#111827)}' +
    '.cs-side .cs-g svg{width:15px;height:15px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none;opacity:.65}' +
    '.cs-side .cs-ic{gap:14px;padding:10px 12px}' +
    '.cs-side .cs-ic svg{width:19px;height:19px;fill:currentColor;flex:none;color:var(--g400,#9ca3af)}' +
    '.cs-side .cs-ic:hover svg,.cs-side .cs-ic.on svg{color:var(--g900,#111827)}' +
    '.cs-side .cs-back{display:flex;align-items:center;gap:10px;width:100%;padding:4px 6px 14px;margin-bottom:6px;border-bottom:1px solid var(--g200,#e5e7eb);font-size:1rem;font-weight:700;color:var(--g900,#111827);text-align:left}' +
    '.cs-side .cs-back .bi{display:grid;place-items:center;width:28px;height:28px;border-radius:8px;color:var(--g500,#6b7280);transition:background .12s}' +
    '.cs-side .cs-back:hover .bi{background:var(--g100,#f3f4f6);color:var(--g900,#111827)}' +
    '.cs-side .cs-back svg{width:15px;height:15px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}' +
    'html[data-theme="dark"] .cs-side{background:var(--d-bg,#0a0e1a);border-right-color:var(--d-border,#272f4c)}' +
    'html[data-theme="dark"] .cs-side .cs-i,html[data-theme="dark"] .cs-side .cs-g{color:var(--d-text-dim,#9aa3c4)}' +
    'html[data-theme="dark"] .cs-side .cs-i:hover,html[data-theme="dark"] .cs-side .cs-g:hover,html[data-theme="dark"] .cs-side .on{background:var(--d-surface,#141a2e);color:var(--d-text,#e8eaf3)}' +
    'html[data-theme="dark"] .cs-side .cs-ic svg{color:var(--d-text-mute,#6b7494)}' +
    'html[data-theme="dark"] .cs-side .cs-ic:hover svg,html[data-theme="dark"] .cs-side .cs-ic.on svg{color:var(--d-text,#e8eaf3)}' +
    'html[data-theme="dark"] .cs-side .cs-back{color:var(--d-text,#e8eaf3);border-bottom-color:var(--d-border,#272f4c)}' +
    'html[data-theme="dark"] .cs-side .cs-back:hover .bi{background:var(--d-surface,#141a2e);color:var(--d-text,#e8eaf3)}' +
    '@media (min-width:1100px){' +
      '.cs-side{display:flex}' +
      'html.cs-on body{padding-left:' + W + 'px}' +
      'html.cs-on body>nav{margin-left:-' + W + 'px}' +
      'html.cs-on body>nav .nav-links{display:none}' +
      'html.cs-on body>nav .nav-right{margin-left:auto}' +
    '}';
  var st = document.createElement('style');
  st.id = 'chetta-side-css';
  st.textContent = css;
  document.head.appendChild(st);

  /* ---------- markup ---------- */
  var view = readView();
  var side = document.createElement('aside');
  side.className = 'cs-side';
  side.setAttribute('aria-label', 'Main navigation');

  function link(href, key, on, extra) {
    return '<a class="cs-i' + (on ? ' on' : '') + '" href="' + href + '"' + (on ? ' aria-current="page"' : '') + (extra || '') + '>' + esc(L()[key]) + '</a>';
  }
  var curLang = getLang();
  function L() { return T[curLang]; }

  function render() {
    curLang = getLang();
    var h = '';
    var g = NAV.filter(function (n) { return n.group === view; })[0];
    if (g) {
      h += '<button class="cs-back" id="cs-back" aria-label="' + esc(L().back) + '"><span class="bi"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></span><span>' + esc(L()[g.group]) + '</span></button>';
      g.items.forEach(function (i) {
        var on = isOn(i[0], i[2]);
        h += '<a class="cs-i cs-ic' + (on ? ' on' : '') + '" href="' + i[0] + '"' + (on ? ' aria-current="page"' : '') + (i[3] ? ' data-gate="1"' : '') + '>' +
          '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICONS[i[1]] + '</svg><span>' + esc(L()[i[1]]) + '</span></a>';
      });
    } else {
      NAV.forEach(function (n) {
        if (n.group) {
          var has = n.items.some(function (i) { return isOn(i[0], i[2]); });
          h += '<button class="cs-g' + (has ? ' on' : '') + '" data-g="' + n.group + '"><span>' + esc(L()[n.group]) + '</span><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>';
        } else {
          h += link(n.href, n.key, isOn(n.href));
        }
      });
    }
    side.innerHTML = h;
  }

  side.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button,a') : null;
    if (!b) return;
    if (b.classList.contains('cs-g')) { view = b.getAttribute('data-g'); writeView(view); render(); return; }
    if (b.id === 'cs-back') { view = null; writeView(null); render(); return; }
    if (b.getAttribute('data-gate')) {            // Extracurriculars is a Pro feature (same rule as the top nav)
      var p = window.chettaPlan, ov = document.getElementById('upgradeOv');
      if (ov && p !== 'pro' && p !== 'lifetime') { e.preventDefault(); ov.classList.add('open'); }
    }
  });

  /* if this page is not inside a group, start on the main list */
  var onGroup = NAV.some(function (n) { return n.group && n.group === view && n.items.some(function (i) { return isOn(i[0], i[2]); }); });
  if (!onGroup) { view = null; writeView(null); }

  render();
  document.body.appendChild(side);
  document.documentElement.classList.add('cs-on');

  /* keep labels in sync when the visitor switches language */
  document.addEventListener('click', function () { setTimeout(function () { if (getLang() !== curLang) render(); }, 80); }, true);
})();
