/* Chetta — winter theme: falling snow and a Santa hat on the owl.
 * To switch it off after the holidays, set ON to false. */
(function () {
  'use strict';
  var ON = true;
  if (!ON || window.__chettaSnow) return;
  window.__chettaSnow = true;

  var OWL = '/owl-santa.png?v=3';
  var SCENE = '/owl-holiday.png?v=2'; // owl with the New Year tree and presents, for the header

  /* ---------- Santa hat ---------- */
  function dress() {
    // the header logo gets the whole scene
    document.querySelectorAll('nav .nav-logo, a.brand').forEach(function (el) {
      var img = el.querySelector('img');
      if (!img) { // pages whose logo is text only
        img = document.createElement('img');
        img.alt = '';
        el.insertBefore(img, el.firstChild);
      }
      if (img.getAttribute('src') !== SCENE) {
        img.setAttribute('src', SCENE);
        img.className = 'holiday-logo';
      }
    });
    // everywhere else the logo appears (e.g. loading screens) it is just the owl and hat
    document.querySelectorAll('img[src="/favicon.png"]').forEach(function (img) { img.setAttribute('src', OWL); });
  }

  function logoStyle() {
    var st = document.createElement('style');
    st.textContent =
      'nav img.holiday-logo,a.brand img.holiday-logo{width:auto!important;height:52px!important;max-width:none;flex:none;object-fit:contain;margin-right:4px;vertical-align:middle}' +
      '@media(max-width:560px){nav img.holiday-logo,a.brand img.holiday-logo{height:34px!important;margin-right:0}}' +
      // narrow phones: keep the whole header, including "Get started", on screen
      '@media(max-width:440px){nav img.holiday-logo,a.brand img.holiday-logo{height:26px!important}body>nav{padding-left:.5rem!important;padding-right:.5rem!important;gap:.3rem!important}body>nav .nav-logo{gap:.25rem!important;font-size:1.2rem!important}body>nav .nav-right{gap:.3rem!important}body>nav .btn-ghost,body>nav .btn-blue{padding-left:.55rem!important;padding-right:.55rem!important;white-space:nowrap}}';
    document.head.appendChild(st);
  }

  function favicon() {
    var links = document.querySelectorAll('link[rel~="icon"]');
    if (!links.length) {
      var l = document.createElement('link');
      l.rel = 'icon';
      document.head.appendChild(l);
      links = [l];
    }
    Array.prototype.forEach.call(links, function (l) { l.type = 'image/png'; l.removeAttribute('sizes'); l.href = OWL; });
  }

  /* ---------- snow ---------- */
  // Phones: a few flakes moved by CSS alone. Redrawing a full-screen canvas every frame made pages lag.
  function lightSnow() {
    var flake = function (color) {
      var arm = '<path d="M0 0V-29M0-13l-8-8M0-13l8-8M0-22l-5-5M0-22l5-5"/>', arms = '';
      for (var i = 0; i < 6; i++) arms += '<g transform="rotate(' + i * 60 + ')">' + arm + '</g>';
      return 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="-32 -32 64 64" fill="none" stroke="' + color + '" stroke-width="4" stroke-linecap="round">' + arms + '</svg>') + '")';
    };
    var st = document.createElement('style');
    st.textContent =
      '.cf-snow{position:fixed;top:0;left:0;width:0;height:0;pointer-events:none;z-index:2147483000}' +
      '.cf-snow i{position:fixed;top:-20px;background:' + flake('rgba(120,165,225,.75)') + ' center/contain no-repeat;animation:cfFall linear infinite;will-change:transform}' +
      'html[data-theme="dark"] .cf-snow i{background-image:' + flake('rgba(255,255,255,.85)') + '}' +
      '@keyframes cfFall{from{transform:translate3d(0,0,0) rotate(0deg)}to{transform:translate3d(30px,calc(100vh + 40px),0) rotate(240deg)}}';
    document.head.appendChild(st);
    var box = document.createElement('div');
    box.className = 'cf-snow';
    box.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 14; i++) {
      var f = document.createElement('i');
      var size = 9 + Math.random() * 8, time = 11 + Math.random() * 12;
      f.style.cssText = 'left:' + ((i + Math.random()) * 100 / 14) + '%;width:' + size + 'px;height:' + size + 'px;animation-duration:' + time + 's;animation-delay:-' + (Math.random() * time) + 's';
      box.appendChild(f);
    }
    document.body.appendChild(box);
  }

  function snow() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia && window.matchMedia('(pointer: coarse), (max-width: 768px)').matches) { lightSnow(); return; }
    var c = document.createElement('canvas');
    c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:2147483000';
    document.body.appendChild(c);
    var ctx = c.getContext('2d'), w, h, flakes = [], last = 0;

    function flake(y) {
      return { x: Math.random() * w, y: y, r: 4 + Math.random() * 5, s: 18 + Math.random() * 32, p: Math.random() * 6.28,
        a: Math.random() * 6.28, v: (Math.random() - 0.5) * 0.9 };
    }
    // a six-armed snowflake, drawn once per colour and then reused for every flake
    var sprites = {};
    function sprite(color) {
      if (sprites[color]) return sprites[color];
      var s = document.createElement('canvas');
      s.width = s.height = 64;
      var g = s.getContext('2d');
      g.translate(32, 32);
      g.strokeStyle = color;
      g.lineWidth = 4;
      g.lineCap = 'round';
      for (var i = 0; i < 6; i++) {
        g.beginPath();
        g.moveTo(0, 0); g.lineTo(0, -29);
        g.moveTo(0, -13); g.lineTo(-8, -21);
        g.moveTo(0, -13); g.lineTo(8, -21);
        g.moveTo(0, -22); g.lineTo(-5, -27);
        g.moveTo(0, -22); g.lineTo(5, -27);
        g.stroke();
        g.rotate(Math.PI / 3);
      }
      return (sprites[color] = s);
    }
    function size() {
      var d = window.devicePixelRatio || 1;
      w = window.innerWidth; h = window.innerHeight;
      c.width = w * d; c.height = h * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      var n = Math.min(60, Math.round(w / 22));
      while (flakes.length < n) flakes.push(flake(Math.random() * h));
      flakes.length = n;
    }
    function frame(t) {
      var dt = Math.min(0.05, (t - last) / 1000 || 0);
      last = t;
      ctx.clearRect(0, 0, w, h);
      // white flakes would be invisible on the light theme, so use a soft blue there
      var img = sprite(document.documentElement.getAttribute('data-theme') === 'dark' ? 'rgba(255,255,255,.85)' : 'rgba(120,165,225,.75)');
      var d = window.devicePixelRatio || 1;
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.s * dt;
        f.p += dt;
        f.a += f.v * dt;
        f.x += Math.sin(f.p) * 12 * dt;
        if (f.y > h + f.r) { flakes[i] = f = flake(-f.r); }
        ctx.setTransform(d, 0, 0, d, f.x * d, f.y * d);
        ctx.rotate(f.a);
        ctx.drawImage(img, -f.r, -f.r, f.r * 2, f.r * 2);
      }
      ctx.setTransform(d, 0, 0, d, 0, 0);
      requestAnimationFrame(frame);
    }
    size();
    window.addEventListener('resize', size);
    requestAnimationFrame(frame);
  }

  function start() {
    logoStyle();
    dress();
    favicon();
    snow();
    // some pages draw their header from JavaScript after loading
    var queued = false;
    new MutationObserver(function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; dress(); });
    }).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
