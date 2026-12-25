/* Chetta — winter theme: falling snow and a Santa hat on the owl.
 * To switch it off after the holidays, set ON to false. */
(function () {
  'use strict';
  var ON = true;
  if (!ON || window.__chettaSnow) return;
  window.__chettaSnow = true;

  var OWL = '/owl-santa.png?v=1';

  /* ---------- Santa hat ---------- */
  function dress() {
    document.querySelectorAll('.nav-logo img, img[src="/favicon.png"]').forEach(function (img) {
      if (img.getAttribute('src') !== OWL) img.setAttribute('src', OWL);
    });
    // pages whose logo is text only get the owl added in front of it
    document.querySelectorAll('nav .nav-logo, a.brand').forEach(function (el) {
      if (el.querySelector('img')) return;
      var img = document.createElement('img');
      img.src = OWL;
      img.alt = '';
      img.style.cssText = 'width:36px;height:36px;margin-right:6px;vertical-align:middle;flex:none';
      el.insertBefore(img, el.firstChild);
    });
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
  function snow() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var c = document.createElement('canvas');
    c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:2147483000';
    document.body.appendChild(c);
    var ctx = c.getContext('2d'), w, h, flakes = [], last = 0;

    function flake(y) {
      return { x: Math.random() * w, y: y, r: 1 + Math.random() * 2.4, s: 18 + Math.random() * 32, p: Math.random() * 6.28 };
    }
    function size() {
      var d = window.devicePixelRatio || 1;
      w = window.innerWidth; h = window.innerHeight;
      c.width = w * d; c.height = h * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      var n = Math.min(90, Math.round(w / 16));
      while (flakes.length < n) flakes.push(flake(Math.random() * h));
      flakes.length = n;
    }
    function frame(t) {
      var dt = Math.min(0.05, (t - last) / 1000 || 0);
      last = t;
      ctx.clearRect(0, 0, w, h);
      // white flakes would be invisible on the light theme, so use a pale blue there
      ctx.fillStyle = document.documentElement.getAttribute('data-theme') === 'dark' ? 'rgba(255,255,255,.75)' : 'rgba(140,175,225,.6)';
      ctx.beginPath();
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.y += f.s * dt;
        f.p += dt;
        f.x += Math.sin(f.p) * 12 * dt;
        if (f.y > h + 5) { flakes[i] = f = flake(-5); }
        ctx.moveTo(f.x + f.r, f.y);
        ctx.arc(f.x, f.y, f.r, 0, 6.2832);
      }
      ctx.fill();
      requestAnimationFrame(frame);
    }
    size();
    window.addEventListener('resize', size);
    requestAnimationFrame(frame);
  }

  function start() {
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
