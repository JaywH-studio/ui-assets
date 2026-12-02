/*! MBBB nav v1.1 — bottom navigation bar from Multiple Buttons Bubble Bounce (MBBB).
 *  A ball shoots up from below, stretches into one long pill on the way down, splits into
 *  individual pills (5 by default) and settles with a small bounce. Tapping a pill makes it
 *  the active one with a soft press bounce.
 *  No-JS plug-in:
 *    <nav data-mbbb-nav>
 *      <a data-label="Home" data-icon="home" href="/" data-active></a>
 *      <a data-label="Search" data-icon="search" href="/search"></a> ...
 *    </nav>
 *  JS: const nav = MBBBNav.create(el, { items: [{ label, icon, href? }], active: 0, onChange: i => {} });
 *  Icons: home search moon chart user heart bell plus settings
 *  Options: color, activeColor, textColor, height (pill height, 52), gap (8), labels (true), trigger ('load' | 'scroll')
 *  Pages: give a pill content (child HTML, or items[i].page) and tapping it grows the pill into a
 *  full-screen page with the same soft bounce. Tap another pill and the open page shrinks back into
 *  its pill while the new one grows, on one clock. Tap the same pill, ×, Esc or swipe down to close;
 *  swipe sideways to go to the next / previous tab.
 *  Page options: pageColor ('#141416'), zIndex (900, the page layer; the bar sits just above it),
 *                startOpen (true: the current page rises in with the pills on every load, refresh or replay),
 *                remember (true: a refresh comes back to the tab you were on)
 *  API: nav.enter() nav.select(i) nav.openPage(i) nav.closePage() nav.reset() nav.destroy()
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MBBBNav = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  // Intro (ms). Y: offset from the bar's resting spot (+ is lower). Same motion as the other MBBB pieces.
  var Y = [[0, 240], [360, -80], [640, 12], [840, -5], [1040, 1.5], [1280, 0]];
  var BALL = [[0, 30, 62], [250, 34, 52], [360, 40, 40]];                       // [ms, width, height], centered
  var SPAN = [[360, 0.10, 40], [440, 0.42, 38], [520, 0.80, 38], [610, 1.03, 44], [760, 0.995, 52.6], [960, 1, 52], [1300, 1, 52]]; // [ms, width as share of the bar, height] - wobbles like jelly
  var END = 1380, RIPPLE = 12; // outer pills trail the center ones by RIPPLE ms each step

  function smooth(K, t) {
    var n = K.length;
    if (t <= K[0][0]) return K[0].slice(1);
    if (t >= K[n - 1][0]) return K[n - 1].slice(1);
    var i = 1; while (t > K[i][0]) i++;
    var a = K[i - 1], b = K[i], h = b[0] - a[0], u = (t - a[0]) / h, o = [];
    for (var j = 1; j < a.length; j++) {
      var sl = function (k) {
        if (k <= 0 || k >= n - 1) return 0;
        var d0 = (K[k][j] - K[k - 1][j]) / (K[k][0] - K[k - 1][0]), d1 = (K[k + 1][j] - K[k][j]) / (K[k + 1][0] - K[k][0]);
        return d0 * d1 <= 0 ? 0 : 2 / (1 / d0 + 1 / d1);
      };
      var m0 = sl(i - 1) * h, m1 = sl(i) * h, u2 = u * u, u3 = u2 * u;
      o.push((2 * u3 - 3 * u2 + 1) * a[j] + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * b[j] + (u3 - u2) * m1);
    }
    return o;
  }
  function ramp(t, a, b) { var v = (t - a) / (b - a); return v < 0 ? 0 : v > 1 ? 1 : v; }
  function eio(u) { return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function spring(u) { if (u >= 1) return 1; var a = 6.4, b = 6.6; return 1 - Math.exp(-a * u) * (Math.cos(b * u) + (a / b) * Math.sin(b * u)); }
  function lerp(a, b, p) { return a + (b - a) * p; }
  function springHard(u) { // ~13% overshoot: rises past its spot, then settles back with a bounce
    if (u >= 1) return 1; var a = 5.2, b = 8;
    return 1 - Math.exp(-a * u) * (Math.cos(b * u) + (a / b) * Math.sin(b * u));
  }
  // A -> B. Width follows the soft spring, height grows (or shrinks) on a lag, and the vertical position
  // uses the harder spring so the page overshoots, then settles. d leans it toward the direction of travel.
  function travel(A, B, pS, pH, d, shrinking) {
    var k = Math.max(0, Math.min(1, pS)), hp = shrinking ? 1 - Math.pow(1 - k, 1.6) : Math.pow(k, 1.6);
    var h = lerp(A.b - A.t, B.b - B.t, hp + Math.max(0, pS - 1)), top = lerp(A.t, B.t, pH);
    var xo = (d || 0) * innerWidth * 0.07 * (pH - pS + (shrinking ? pS : 1 - pS) * 0.35);
    var l = lerp(A.l, B.l, pS) + xo, r = lerp(A.r, B.r, pS) + xo;
    var sq = (pH - pS) * 0.05 * (r - l); // jelly: a touch wider at the top of the bounce, narrower on the way
    return { l: l - sq / 2, r: r + sq / 2, t: top, b: top + h };
  }
  var BOUNCE_V = [[0, 0], [0.37, 1.022], [0.62, 0.995], [0.84, 1.001], [1, 1]]; // small overshoot, soft settle
  var BOUNCE_W = [[0, 0], [0.35, 1.007], [1, 1]];
  function bv(u) { return u >= 1 ? 1 : smooth(BOUNCE_V, u)[0]; }
  function bw(u) { return u >= 1 ? 1 : smooth(BOUNCE_W, u)[0]; }
  function springB(u) { if (u >= 1) return 1; var a = 6, b = 8.5; return 1 - Math.exp(-a * u) * (Math.cos(b * u) + (a / b) * Math.sin(b * u)); }
  function morph(A, B, p) { // width leads, height follows: a page flattens toward a pill before it shrinks
    var pv = p <= 0 ? p : Math.pow(Math.min(p, 1), 1.6) + Math.max(0, p - 1);
    return { l: lerp(A.l, B.l, p), r: lerp(A.r, B.r, p), t: lerp(A.t, B.t, pv), b: lerp(A.b, B.b, pv) };
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var IC = {
    home: '<path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
    moon: '<path d="M19.5 14.6A8 8 0 1 1 9.4 4.5a6.4 6.4 0 0 0 10.1 10.1z"/>',
    chart: '<path d="M5 20V11M12 20V5M19 20v-6"/>',
    user: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.8 20a7.2 7.2 0 0 1 14.4 0"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>',
    bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15zM10 20.5a2 2 0 0 0 4 0"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4 18 18M6 18l1.6-1.6M16.4 7.6 18 6"/>'
  };
  var styled = false, uid = 0;
  function css() {
    if (styled) return; styled = true;
    var s = document.createElement('style');
    s.textContent =
      '.mbn{position:relative;width:100%;-webkit-tap-highlight-color:transparent;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",Inter,Roboto,sans-serif;color:var(--mbn-ink,#f5f5f7)}' +
      '.mbn *{box-sizing:border-box}.mbn-goo{position:absolute;inset:0;pointer-events:none;overflow:visible}.mbn-blob{position:absolute;left:0;top:0;background:var(--mbn-bg,#3a3a40)}' +
      '.mbn-row{position:absolute;inset:0;display:flex;gap:var(--mbn-gap,8px)}' +
      '.mbn-pill{flex:1 1 0;min-width:0;height:100%;border-radius:999px;border:0;margin:0;padding:0;background:transparent;color:inherit;font:600 11px/1.1 inherit;font-family:inherit;letter-spacing:.01em;text-decoration:none;' +
      'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;cursor:pointer;outline:none;transform-origin:50% 50%;user-select:none;-webkit-user-select:none}' +
      '.mbn-base{position:absolute;inset:0;pointer-events:none;visibility:hidden}.mbn-base i{position:absolute;left:0;top:0;border-radius:999px;background:var(--mbn-bg,#3a3a40);transform-origin:50% 50%}' +
      '.mbn-base b{position:absolute;left:0;top:0;border-radius:999px;background:var(--mbn-active,#5a5a63)}' +
      '.mbn-pill:focus-visible{box-shadow:0 0 0 2px var(--mbn-ink,#f5f5f7)}' +
      '.mbn-in{display:flex;flex-direction:column;align-items:center;gap:3px;opacity:.62;transition:opacity .25s}.mbn-pill.act .mbn-in{opacity:1}' +
      '.mbn-in svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}' +
      '.mbn-lb{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;padding:0 4px}' +
      '.mbn-layer{position:fixed;inset:0;pointer-events:none;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",Inter,Roboto,sans-serif;color:var(--mbn-ink,#f5f5f7)}' +
      '.mbn-page{position:absolute;left:0;top:0;overflow:hidden;visibility:hidden;pointer-events:auto;touch-action:pan-y}' +
      '.mbn-scroll{position:absolute;left:0;top:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;box-sizing:border-box;' +
      'padding:calc(72px + env(safe-area-inset-top)) 24px calc(var(--mbn-pad,120px) + env(safe-area-inset-bottom));font-size:17px;line-height:1.45}' +
      '.mbn-scroll h1{font-size:34px;line-height:1.1;margin:0 0 16px;letter-spacing:-.02em}.mbn-scroll h2{font-size:22px;margin:28px 0 8px}.mbn-scroll p{margin:0 0 14px;opacity:.85}' +
      '.mbn-x{position:absolute;top:calc(16px + env(safe-area-inset-top));right:16px;width:36px;height:36px;border-radius:50%;border:0;padding:0;background:var(--mbn-bg,#3a3a40);color:inherit;display:grid;place-items:center;cursor:pointer;z-index:1}' +
      '.mbn-x svg{width:14px;height:14px}.mbn-x:focus-visible{outline:2px solid currentColor}';
    document.head.appendChild(s);
  }

  function Nav(el, o) {
    css(); o = o || {};
    var self = this, id = 'mbng' + (++uid);
    this.host = el; this.items = o.items || []; this.active = o.active || 0; this.onChange = o.onChange;
    this.memKey = o.remember === false ? null : 'mbbb-nav:' + this.items.map(function (it) { return it.label; }).join('|');
    try { var saved = this.memKey && sessionStorage.getItem(this.memKey); if (saved != null && this.items[+saved]) this.active = +saved; } catch (e) {}
    this.h = o.height || 52; this.labels = o.labels !== false;
    this.el = document.createElement('div'); this.el.className = 'mbn'; this.el.style.height = this.h + 'px';
    if (o.color) this.el.style.setProperty('--mbn-bg', o.color);
    if (o.activeColor) this.el.style.setProperty('--mbn-active', o.activeColor);
    if (o.textColor) this.el.style.setProperty('--mbn-ink', o.textColor);
    if (o.gap != null) this.el.style.setProperty('--mbn-gap', o.gap + 'px');
    this.el.innerHTML = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="' + id + '" x="-20%" y="-100%" width="140%" height="300%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b"/><feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" result="g"/><feComposite in="SourceGraphic" in2="g" operator="over"/></filter></svg>' +
      '<div class="mbn-goo" style="filter:url(#' + id + ')"></div><div class="mbn-base"></div><div class="mbn-row" role="navigation"></div>';
    el.appendChild(this.el);
    this.goo = this.el.querySelector('.mbn-goo'); this.row = this.el.querySelector('.mbn-row');
    this.row.innerHTML = this.items.map(function (it, i) {
      var tag = it.href ? 'a' : 'button', at = it.href ? ' href="' + esc(it.href) + '"' : ' type="button"';
      var ic = IC[it.icon] ? '<svg viewBox="0 0 24 24" aria-hidden="true">' + IC[it.icon] + '</svg>' : '';
      return '<' + tag + at + ' class="mbn-pill" data-i="' + i + '" aria-label="' + esc(it.label) + '"><span class="mbn-in">' + ic +
        (self.labels ? '<span class="mbn-lb">' + esc(it.label) + '</span>' : '') + '</span></' + tag + '>';
    }).join('');
    this.pills = [].slice.call(this.row.children);
    this.base = this.el.querySelector('.mbn-base');
    this.base.innerHTML = this.pills.map(function () { return '<i></i>'; }).join('') + '<b></b>';
    this.bases = [].slice.call(this.base.querySelectorAll('i')); this.hl = this.base.querySelector('b');
    if (window.ResizeObserver) { this.ro = new ResizeObserver(function () { self.layoutBase(); }); this.ro.observe(this.el); }
    this.pills.forEach(function (p, i) {
      p.addEventListener('click', function (e) {
        if (!p.getAttribute('href') || self.items[i].page) e.preventDefault();
        self.select(i);
      });
    });
    this.anims = []; this.raf = 0; this._f = function (now) { self.frame(now); };
    this.o = o; this.cur = -1; this.busy = false;
    if (this.items.some(function (it) { return it.page; })) this.buildPages();
    this.reset();
    this.startOpen = !!(this.layer && o.startOpen !== false);
    if (o.trigger === 'scroll' && window.IntersectionObserver) {
      this.io = new IntersectionObserver(function (es) {
        var e = es[es.length - 1];
        if (e.isIntersecting && self.state === 'hidden') self.enter();
        else if (!e.isIntersecting && self.state !== 'hidden') self.reset();
      }, { threshold: 0.5 });
      this.io.observe(el);
    } else this.enter();
  }

  Nav.prototype.run = function (dur, fn, done) {
    var a = { t0: performance.now(), dur: dur, fn: fn, done: done };
    this.anims.push(a); fn(0);
    if (!this.raf) this.raf = requestAnimationFrame(this._f);
  };
  Nav.prototype.frame = function (now) {
    var list = this.anims.slice();
    list.forEach(function (a) { var t = now - a.t0; a.fn(Math.min(t, a.dur)); if (t >= a.dur) a.fin = true; });
    this.anims = this.anims.filter(function (a) { return !a.fin; });
    list.forEach(function (a) { if (a.fin && a.done && !a.dc) { a.dc = true; a.done(); } });
    this.raf = this.anims.length ? requestAnimationFrame(this._f) : 0;
  };

  Nav.prototype.reset = function () {
    this.anims = []; cancelAnimationFrame(this.raf); this.raf = 0; this.state = 'hidden';
    this.hlBusy = false;
    if (this.layer) { // any page animation was cut short: snap pages to a clean state so taps keep working
      var self = this;
      this.busy = false;
      this.pages.forEach(function (pg, k) {
        if (self.cur >= 0 && k === self.front) { self.drawPage(pg, self.fullR(), 1); pg.style.visibility = 'visible'; pg.style.opacity = ''; pg.firstChild.style.opacity = 1;
          [].forEach.call(pg.firstChild.children, function (c) { c.style.transition = 'none'; c.style.opacity = 1; c.style.transform = 'none'; c.style.filter = 'none'; }); }
        else { pg.style.visibility = 'hidden'; pg.style.opacity = ''; }
      });
    }
    this.goo.innerHTML = ''; this.row.style.visibility = 'hidden'; this.row.style.transform = '';
    if (this.base) this.base.style.visibility = 'hidden';
    var a = this.active;
    this.pills.forEach(function (p, i) { p.classList.remove('on'); p.classList.toggle('act', i === a); p.setAttribute('aria-current', i === a ? 'page' : 'false'); p.style.transform = ''; });
  };

  Nav.prototype.enter = function () {
    this.reset(); this.state = 'entering';
    var self = this, W = this.el.clientWidth, H = this.h, cx = W / 2, cy = H / 2, row = this.row;
    var base = this.el.getBoundingClientRect().left;
    var rects = this.pills.map(function (p) { var r = p.getBoundingClientRect(); return { x: r.left - base, w: r.width }; }); // exact sub-pixel sizes, so the hand-off doesn't shift
    var a = this.active;
    var blobs = rects.map(function (r, i) {
      var d = document.createElement('div'); d.className = 'mbn-blob';
      self.goo.appendChild(d); return d;
    });
    var ball = document.createElement('div'); ball.className = 'mbn-blob'; this.goo.appendChild(ball);
    var ins = this.pills.map(function (p) { return p.firstChild; });
    var put = function (d, x, w, h, y) {
      d.style.width = w + 'px'; d.style.height = h + 'px'; d.style.borderRadius = Math.min(w, h) / 2 + 'px';
      d.style.transform = 'translate(' + x + 'px,' + (cy + y - h / 2) + 'px)';
    };
    row.style.visibility = '';
    if (this.startOpen && this.items[this.active].page) { // the current page comes in with the pills, every time
      this.pages.forEach(function (pg) { pg.style.visibility = 'hidden'; });
      this.introPage(this.active);
    }
    var blur = this.el.querySelector('feGaussianBlur');
    this.run(END, function (t) {
      var y = smooth(Y, t)[0];
      blur.setAttribute('stdDeviation', (5 * (1 - eio(ramp(t, 520, 900)))).toFixed(2));
      if (t < 360) {
        var b = smooth(BALL, t); ball.style.display = ''; put(ball, cx - b[0] / 2, b[0], b[1], y);
        blobs.forEach(function (d) { d.style.display = 'none'; });
      } else {
        ball.style.display = 'none';
        var last = rects.length - 1, mid = last / 2;
        blobs.forEach(function (d, i) { // spread out from the center; overlap into one pill until the split
          var td = t - Math.abs(i - mid) * RIPPLE * ramp(t, 480, 620); // after the stretch, outer pills lag a touch
          var s = smooth(SPAN, td), k = s[0], h = s[1], yy = smooth(Y, td)[0];
          var sp = ramp(td, 500, 760); sp = 1 - Math.pow(1 - sp, 2.2); // separates early and eases apart, no snap
          var ext = (2 + h * 0.3) * (1 - sp);
          var x = cx + (rects[i].x - cx) * k, w = Math.max(h * 0.9, rects[i].w * k);
          if (k < 0.2) { x = cx - Math.max(40, W * k) / 2; w = Math.max(40, W * k); }
          var l = x - (i > 0 ? ext : 0), ww = w + (i > 0 ? ext : 0) + (i < last ? ext : 0);
          d.style.display = ''; put(d, l, ww, h, yy);
          ins[i].style.transform = 'translateY(' + (yy - y) + 'px)';
        });
      }
      row.style.transform = 'translateY(' + y + 'px)';
      var lo = eio(ramp(t, 700, 920)); // every pill's icon and label fade in together
      if (t >= 360) blobs[a].style.background = 'color-mix(in srgb, var(--mbn-active,#5a5a63) ' + Math.round(lo * 100) + '%, var(--mbn-bg,#3a3a40))';
      ins.forEach(function (n) { n.style.opacity = lo * (n.parentNode.classList.contains('act') ? 1 : 0.62); });
    }, function () {
      self.layoutBase(); self.base.style.visibility = 'visible';
      ins.forEach(function (n) { n.style.opacity = ''; n.style.transform = ''; });
      row.style.transform = ''; self.state = 'open';
      requestAnimationFrame(function () { requestAnimationFrame(function () { if (self.state === 'open') self.goo.innerHTML = ''; }); });
    });
  };

  Nav.prototype.prect = function (i) { var b = this.el.getBoundingClientRect(), r = this.pills[i].getBoundingClientRect(); return { l: r.left - b.left, r: r.right - b.left }; };
  Nav.prototype.setHL = function (l, r, h) {
    var s = this.hl.style, H = this.h; h = h == null ? H : h;
    s.width = (r - l) + 'px'; s.height = h + 'px'; s.transform = 'translate(' + l + 'px,' + (H - h) / 2 + 'px)';
  };
  Nav.prototype.layoutBase = function () {
    var self = this, H = this.h;
    this.bases.forEach(function (d, i) { var r = self.prect(i); d.style.width = (r.r - r.l) + 'px'; d.style.height = H + 'px'; d.style.left = r.l + 'px'; });
    if (!this.hlBusy) { var a = this.prect(this.active); this.setHL(a.l, a.r); }
  };
  // the highlight stretches toward the tapped pill (leading edge first, trailing edge catching up),
  // squashes a little while stretched, overshoots and bounces into place
  Nav.prototype.moveHL = function (from, to) {
    var self = this, A = this.prect(from), B = this.prect(to), d = to > from ? 1 : -1, H = this.h, span = Math.abs(B.l - A.l) || 1;
    var dur = 560 + Math.min(4, Math.abs(to - from)) * 40, lag = 0.16;
    this.hlBusy = true;
    this.run(dur, function (t) {
      var u = t / dur, lead = springB(u), trail = springB(Math.max(0, (u - lag) / (1 - lag)));
      var pl = d > 0 ? trail : lead, pr = d > 0 ? lead : trail;
      var l = lerp(A.l, B.l, pl), r = lerp(A.r, B.r, pr), w0 = lerp(A.r - A.l, B.r - B.l, u);
      var stretch = Math.max(0, (r - l) - w0) / span, h = H * (1 - 0.14 * Math.min(1, stretch * 1.6));
      self.setHL(l, r, h);
    }, function () { self.hlBusy = false; self.setHL(B.l, B.r); });
  };

  Nav.prototype.select = function (i) {
    if (!this.pills[i] || (this.layer && this.busy && performance.now() - this.busyT < 1600)) return; // never stay locked
    var self = this, prev = this.active, p = this.pills[i], bs = this.bases[i];
    this.active = i;
    try { if (this.memKey) sessionStorage.setItem(this.memKey, String(i)); } catch (e) {} // a refresh comes back to this tab
    this.pills.forEach(function (q, j) { q.classList.toggle('act', j === i); q.setAttribute('aria-current', j === i ? 'page' : 'false'); });
    if (prev !== i && this.state === 'open') this.moveHL(prev, i);
    // soft press bounce: squish, then spring back with a small overshoot
    this.run(520, function (t) {
      var u = t / 520, s = u < 0.18 ? 1 - 0.08 * eio(u / 0.18) : 0.92 + 0.08 * spring((u - 0.18) / 0.82), tf = 'scale(' + s.toFixed(4) + ')';
      p.style.transform = tf; bs.style.transform = tf;
    }, function () { p.style.transform = ''; bs.style.transform = ''; });
    if (prev !== i && this.onChange) this.onChange(i);
    if (this.layer) {
      if (this.cur === i) this.closePage();
      else if (this.cur < 0) this.openPage(i);
      else this.swapPage(i);
    }
  };

  // ---- full-screen pages
  // text: blocks softly fade up a few px, gently one after another, so the page motion stays the star
  var TXT_EASE = 'cubic-bezier(.3,.5,.25,1)';
  function textPrep(pg, dx) {
    var sc = pg.firstChild; sc.style.opacity = 1;
    [].forEach.call(sc.children, function (c) { c.style.transition = 'none'; c.style.opacity = 0; c.style.transform = 'translate(' + (dx ? (dx > 0 ? 1.5 : -1.5) : 0) + 'px,2px)'; c.style.filter = 'blur(1px)'; });
    void sc.offsetWidth;
  }
  function textIn(pg) {
    [].forEach.call(pg.firstChild.children, function (c, k) {
      var dl = Math.min(k, 8) * 18;
      c.style.transition = 'opacity .85s ' + TXT_EASE + ' ' + dl + 'ms, transform .9s ' + TXT_EASE + ' ' + dl + 'ms, filter .7s ' + TXT_EASE + ' ' + dl + 'ms';
      c.style.opacity = 1; c.style.transform = 'none'; c.style.filter = 'none';
    });
  }
  function textOut(pg) {
    [].forEach.call(pg.firstChild.children, function (c) { c.style.transition = 'opacity .25s ease-out'; c.style.opacity = 0; });
  }
  function once(fn) { var done = false; return function () { if (!done) { done = true; fn(); } }; }
  var PDUR = 950;
  Nav.prototype.buildPages = function () {
    var self = this, o = this.o, z = o.zIndex || 900;
    this.layer = document.createElement('div'); this.layer.className = 'mbn-layer'; this.layer.style.zIndex = z;
    ['--mbn-bg', '--mbn-ink'].forEach(function (k) { var v = self.el.style.getPropertyValue(k); if (v) self.layer.style.setProperty(k, v); });
    this.layer.style.setProperty('--mbn-pad', (this.h + 72) + 'px');
    this.pageColor = o.pageColor || '#141416';
    var X = '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M2 2l10 10M12 2 2 12"/></svg>';
    this.pages = [0, 1].map(function () {
      var pg = document.createElement('div'); pg.className = 'mbn-page'; pg.setAttribute('role', 'dialog');
      pg.innerHTML = '<div class="mbn-scroll"></div><button class="mbn-x" type="button" aria-label="Close">' + X + '</button>';
      pg.lastChild.addEventListener('click', function () { self.closePage(); });
      self.layer.appendChild(pg); return pg;
    });
    document.body.appendChild(this.layer);
    var cs = getComputedStyle(this.host);
    if (cs.zIndex === 'auto') this.host.style.zIndex = z + 1;
    if (cs.position === 'static') this.host.style.position = 'relative';
    this.front = 0;
    this._key = function (e) {
      if (self.cur < 0 || self.busy) return;
      if (e.key === 'Escape') self.closePage();
      else if (e.key === 'ArrowRight') self.stepPage(1); else if (e.key === 'ArrowLeft') self.stepPage(-1);
    };
    document.addEventListener('keydown', this._key);
    var x0 = null, y0 = 0;
    this.layer.addEventListener('pointerdown', function (e) { if (self.cur >= 0 && !e.target.closest('.mbn-x')) { x0 = e.clientX; y0 = e.clientY; } });
    this.layer.addEventListener('pointerup', function (e) {
      if (x0 == null) return; var dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
      var sc = self.pages[self.front].firstChild;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) self.stepPage(dx < 0 ? 1 : -1);
      else if (dy > 90 && Math.abs(dy) > Math.abs(dx) * 1.3 && sc.scrollTop <= 0) self.closePage();
    });
    this.layer.addEventListener('pointercancel', function () { x0 = null; });
  };
  Nav.prototype.fillPage = function (pg, i) {
    var it = this.items[i], sc = pg.firstChild, W = innerWidth, H = innerHeight;
    if (typeof it.page === 'string') sc.innerHTML = it.page;
    else if (it.page && it.page.nodeType) { sc.innerHTML = ''; sc.appendChild(it.page.cloneNode(true)); }
    else sc.innerHTML = '<h1>' + esc(it.label) + '</h1>';
    sc.style.width = W + 'px'; sc.style.height = H + 'px'; sc.scrollTop = 0; sc.style.opacity = 1;
    pg.setAttribute('aria-label', it.label);
  };
  Nav.prototype.pillR = function (i) { var r = this.pills[i].getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom }; };
  Nav.prototype.fullR = function () { return { l: 0, r: innerWidth, t: 0, b: innerHeight }; };
  Nav.prototype.drawPage = function (pg, R, p) { // p: 0 = pill, 1 = page
    var s = pg.style, w = Math.max(0, R.r - R.l), h = Math.max(0, R.b - R.t), k = Math.max(0, Math.min(1, p));
    s.width = w + 'px'; s.height = h + 'px'; s.transform = 'translate(' + R.l + 'px,' + R.t + 'px)';
    s.borderRadius = Math.min(w / 2, h / 2, lerp(this.h / 2, 0, k)) + 'px';
    s.background = 'color-mix(in srgb, ' + this.pageColor + ' ' + Math.round(k * 100) + '%, var(--mbn-bg,#3a3a40))';
    pg.lastChild.style.opacity = eio(ramp(p, 0.55, 0.9));
  };
  Nav.prototype.showPage = function (i) { // open instantly, no animation (the home page on load)
    var pg = this.pages[this.front];
    this.fillPage(pg, i); this.cur = i;
    pg.style.visibility = 'visible'; pg.style.zIndex = 2;
    this.drawPage(pg, this.fullR(), 1); pg.firstChild.style.opacity = 1;
  };
  // intro: the home page rises in with the pills, a softer echo of their bounce, and fades up
  // intro (load / refresh / replay): the page rises in with the pills, early and a little slower than a tab switch
  Nav.prototype.introPage = function (i) {
    var self = this, pg = this.pages[this.front], F = this.fullR(), T0 = 300, D = 1150;
    this.fillPage(pg, i); this.cur = i; this.busy = true; this.busyT = performance.now();
    pg.style.visibility = 'visible'; pg.style.zIndex = 2;
    textPrep(pg, 0); var tin = once(function () { textIn(pg); });
    this.run(T0 + D, function (t) {
      var u = ramp(t, T0, T0 + D), pv = u > 0 ? bv(u) : 0, pw = u > 0 ? bw(u) : 0;
      var lift = (1 - pv) * 56, sc = 0.95 + 0.05 * pw, w = F.r * sc, h = F.b * sc;
      self.drawPage(pg, { l: (F.r - w) / 2, r: (F.r + w) / 2, t: (F.b - h) / 2 + lift, b: (F.b + h) / 2 + lift }, 1);
      pg.style.borderRadius = Math.max(0, 26 * (1 - pv)) + 'px';
      pg.style.opacity = eio(ramp(u, 0, 0.4));
      if (u > 0.34) tin();
    }, function () { self.drawPage(pg, F, 1); pg.style.opacity = ''; self.busy = false; });
  };
  Nav.prototype.openPage = function (i) {
    if (!this.items[i].page) return;
    var self = this, pg = this.pages[this.front], A = this.pillR(i), B = this.fullR();
    this.fillPage(pg, i); this.busy = true; this.busyT = performance.now(); this.cur = i;
    textPrep(pg, 0); var tin = once(function () { textIn(pg); });
    pg.style.visibility = 'visible'; pg.style.zIndex = 2;
    this.run(PDUR, function (t) {
      var u = t / PDUR, p = bw(u);
      self.drawPage(pg, travel(A, B, p, bv(u), 0, false), p);
      if (u > 0.32) tin();
    }, function () { self.busy = false; });
  };
  Nav.prototype.closePage = function () {
    if (this.busy || this.cur < 0) return;
    var self = this, pg = this.pages[this.front], i = this.cur, A = this.fullR(), B = this.pillR(i);
    this.busy = true; this.busyT = performance.now();
    this.run(PDUR, function (t) {
      var u = t / PDUR, p = bw(u);
      self.drawPage(pg, travel(A, B, p, bv(u), 0, true), 1 - p);
      if (t === 0) textOut(pg);
      pg.style.opacity = 1 - ramp(u, 0.82, 0.97);
    }, function () { pg.style.visibility = 'hidden'; pg.style.opacity = ''; self.cur = -1; self.busy = false; });
  };
  // switch tabs: the open page shrinks into its pill while the new one grows, on the same clock
  Nav.prototype.swapPage = function (j) {
    if (this.busy || this.cur < 0 || !this.items[j].page) return;
    var self = this, oldP = this.pages[this.front], newP = this.pages[1 - this.front], i = this.cur;
    var F = this.fullR(), Ai = this.pillR(i), Aj = this.pillR(j), d = j > i ? 1 : -1; // direction of travel
    this.fillPage(newP, j); this.front = 1 - this.front; this.cur = j; this.busy = true; this.busyT = performance.now();
    textPrep(newP, 14 * (j > i ? 1 : -1)); textOut(oldP); // text drifts the way the pages move
    var tin = once(function () { textIn(newP); });
    newP.style.visibility = 'visible'; newP.style.zIndex = 2; oldP.style.zIndex = 1;
    var gap = 10, lagN = 0.07; // the old page starts making room a beat before the new one pushes in
    this.run(PDUR, function (t) {
      var u = t / PDUR, un = Math.max(0, (u - lagN) / (1 - lagN));
      var pn = un > 0 ? bw(un) : 0, hn = un > 0 ? bv(un) : 0, po = bw(u), ho = bv(u);
      var Rn = travel(Aj, F, pn, hn, -d, false), Ro = travel(F, Ai, po, ho, -d, true);
      if (d > 0) Ro.r = Math.min(Ro.r, Rn.l - gap); else Ro.l = Math.max(Ro.l, Rn.r + gap); // they share the width
      self.drawPage(newP, Rn, pn);
      self.drawPage(oldP, Ro, 1 - po);
      if (u > 0.34) tin();
      oldP.style.opacity = 1 - ramp(u, 0.75, 0.9);
    }, function () { oldP.style.visibility = 'hidden'; oldP.style.opacity = ''; self.busy = false; });
  };
  Nav.prototype.stepPage = function (d) {
    var j = this.cur + d;
    if (j >= 0 && j < this.items.length && this.items[j].page && !this.busy) this.select(j);
  };

  Nav.prototype.destroy = function () {
    this.anims = []; cancelAnimationFrame(this.raf); if (this.io) this.io.disconnect();
    if (this.ro) this.ro.disconnect();
    if (this.layer) { this.layer.remove(); document.removeEventListener('keydown', this._key); }
    if (this.el.parentNode) this.el.parentNode.removeChild(this.el);
  };

  // ---- plug-in: <nav data-mbbb-nav> with one child per pill
  function fromHTML(el) {
    if (el._mbbb) return el._mbbb;
    var act = 0;
    var items = [].slice.call(el.querySelectorAll('[data-label]')).map(function (c, i) {
      if (c.hasAttribute('data-active')) act = i;
      var tpl = c.querySelector('template'), html = tpl ? tpl.innerHTML : c.innerHTML;
      return { label: c.getAttribute('data-label'), icon: c.getAttribute('data-icon'), href: c.getAttribute('href') || c.getAttribute('data-href') || undefined,
        page: html.trim() ? html : undefined };
    });
    el.innerHTML = '';
    var d = el.dataset;
    el._mbbb = new Nav(el, { items: items, active: act, color: d.color, activeColor: d.activeColor, textColor: d.textColor,
      height: d.height ? +d.height : undefined, gap: d.gap ? +d.gap : undefined, labels: d.labels !== 'false', trigger: d.trigger,
      pageColor: d.pageColor, zIndex: d.zIndex ? +d.zIndex : undefined, startOpen: d.startOpen !== 'false', remember: d.remember !== 'false' });
    return el._mbbb;
  }
  function init(root) { return [].slice.call((root || document).querySelectorAll('[data-mbbb-nav]')).map(fromHTML); }
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { init(); });
    else setTimeout(function () { init(); }, 0);
  }
  return { create: function (el, o) { return new Nav(el, o); }, init: init, icons: Object.keys(IC), version: '1.1.0' };
});
