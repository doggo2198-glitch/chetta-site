/* Chetta — segmented EN | UZ | RU language toggle.
 * Replaces the language dropdown on every page except Home. The original dropdown stays in the DOM (hidden)
 * so each page's own language code keeps working; the toggle just clicks the matching option.
 */
(function () {
  'use strict';
  if (window.__chettaLangSeg) return;
  var dd = document.getElementById('langSw');
  if (!dd || dd.classList.contains('lang-seg')) return;
  window.__chettaLangSeg = true;

  var css =
    '.lang-seg{display:inline-flex;align-items:center;gap:2px;background:var(--g100,#f3f4f6);border-radius:14px;padding:4px;flex-shrink:0}' +
    '.lang-seg-btn{border:0;background:transparent;color:var(--g500,#6b7280);font-family:"DM Sans",system-ui,-apple-system,"Segoe UI",sans-serif;font-size:.85rem;font-weight:600;line-height:1.2;padding:.42rem .95rem;border-radius:11px;cursor:pointer;transition:background .15s,color .15s,box-shadow .15s}' +
    '.lang-seg-btn:hover{color:var(--g900,#111827)}' +
    '.lang-seg-btn.on{background:#fff;color:var(--g900,#111827);box-shadow:0 1px 4px rgba(0,0,0,.12)}' +
    'html[data-theme="dark"] .lang-seg{background:var(--d-surface2,#1c2338)}' +
    'html[data-theme="dark"] .lang-seg-btn{color:var(--d-text-mute,#6b7494)}' +
    'html[data-theme="dark"] .lang-seg-btn:hover{color:var(--d-text,#e8eaf3)}' +
    'html[data-theme="dark"] .lang-seg-btn.on{background:var(--d-border,#272f4c);color:var(--d-text,#e8eaf3);box-shadow:none}' +
    '@media(max-width:560px){.lang-seg{padding:3px;border-radius:12px}.lang-seg-btn{padding:.36rem .55rem;font-size:.76rem;border-radius:9px}}' +
    '@media(max-width:440px){.lang-seg{padding:2px;gap:0}.lang-seg-btn{padding:.3rem .38rem;font-size:.7rem}}';
  var st = document.createElement('style');
  st.id = 'chetta-langseg-css';
  st.textContent = css;
  document.head.appendChild(st);

  var seg = document.createElement('div');
  seg.className = 'lang-seg';
  seg.setAttribute('role', 'group');
  seg.setAttribute('aria-label', 'Language');
  ['en', 'uz', 'ru'].forEach(function (l) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'lang-seg-btn';
    b.setAttribute('data-l', l);
    b.textContent = l.toUpperCase();
    seg.appendChild(b);
  });
  dd.parentNode.insertBefore(seg, dd);
  dd.style.display = 'none';           // original dropdown stays in the DOM for the page's own language code

  function cur() {
    var lbl = document.getElementById('clbl'), l = null;
    if (lbl) { var x = (lbl.textContent || '').trim().toUpperCase(); l = x === 'UZ' ? 'uz' : x === 'RU' ? 'ru' : x === 'ENG' || x === 'EN' ? 'en' : null; }
    if (!l) { try { l = localStorage.getItem('cl'); } catch (e) {} }
    return l === 'uz' || l === 'ru' ? l : 'en';
  }
  function sync() {
    var c = cur();
    Array.prototype.forEach.call(seg.children, function (b) {
      var on = b.getAttribute('data-l') === c;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  seg.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.lang-seg-btn') : null;
    if (!b) return;
    var l = b.getAttribute('data-l');
    var opt = document.getElementById('lang-' + l);
    if (opt) opt.click();
    else if (typeof window.setLang === 'function') window.setLang(l);
    sync();
    setTimeout(sync, 120);
  });

  var lbl = document.getElementById('clbl');
  if (lbl && window.MutationObserver) new MutationObserver(sync).observe(lbl, { childList: true, characterData: true, subtree: true });
  sync();
  window.addEventListener('load', sync);
})();
