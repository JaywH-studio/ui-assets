/*! MBBB nav v1.0 — bottom navigation bar from Multiple Buttons Bubble Bounce (MBBB).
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
 *  API: nav.enter() nav.select(i) nav.reset() nav.destroy()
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
  function spring(u) { if (u >= 1) return 1; var a = 7, b = 6; return 1 - Math.exp(-a * u) * (Math.cos(b * u) + (a / b) * Math.sin(b * u)); }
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
      '.mbn *{box-sizing:border-box}.mbn-goo{position:absolute;inset:0;pointer-events:none;overflow:visible}.mbn-blob{position:absolute;left:0;top:0;background:var(--mbn-bg,#2a2a2d)}' +
      '.mbn-row{position:absolute;inset:0;display:flex;gap:var(--mbn-gap,8px)}' +
      '.mbn-pill{flex:1 1 0;min-width:0;height:100%;border-radius:999px;border:0;margin:0;padding:0;background:transparent;color:inherit;font:600 11px/1.1 inherit;font-family:inherit;letter-spacing:.01em;text-decoration:none;' +
      'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;cursor:pointer;outline:none;transform-origin:50% 50%;user-select:none;-webkit-user-select:none}' +
      '.mbn-pill.on{background:var(--mbn-bg,#2a2a2d)}.mbn-pill.on.act{background:var(--mbn-active,#3d3d42)}' +
      '.mbn-pill:focus-visible{box-shadow:0 0 0 2px var(--mbn-ink,#f5f5f7)}' +
      '.mbn-in{display:flex;flex-direction:column;align-items:center;gap:3px;opacity:.62;transition:opacity .25s}.mbn-pill.act .mbn-in{opacity:1}' +
      '.mbn-in svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}' +
      '.mbn-lb{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;padding:0 4px}';
    document.head.appendChild(s);
  }

  function Nav(el, o) {
    css(); o = o || {};
    var self = this, id = 'mbng' + (++uid);
    this.host = el; this.items = o.items || []; this.active = o.active || 0; this.onChange = o.onChange;
    this.h = o.height || 52; this.labels = o.labels !== false;
    this.el = document.createElement('div'); this.el.className = 'mbn'; this.el.style.height = this.h + 'px';
    if (o.color) this.el.style.setProperty('--mbn-bg', o.color);
    if (o.activeColor) this.el.style.setProperty('--mbn-active', o.activeColor);
    if (o.textColor) this.el.style.setProperty('--mbn-ink', o.textColor);
    if (o.gap != null) this.el.style.setProperty('--mbn-gap', o.gap + 'px');
    this.el.innerHTML = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="' + id + '" x="-20%" y="-100%" width="140%" height="300%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b"/><feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" result="g"/><feComposite in="SourceGraphic" in2="g" operator="over"/></filter></svg>' +
      '<div class="mbn-goo" style="filter:url(#' + id + ')"></div><div class="mbn-row" role="navigation"></div>';
    el.appendChild(this.el);
    this.goo = this.el.querySelector('.mbn-goo'); this.row = this.el.querySelector('.mbn-row');
    this.row.innerHTML = this.items.map(function (it, i) {
      var tag = it.href ? 'a' : 'button', at = it.href ? ' href="' + esc(it.href) + '"' : ' type="button"';
      var ic = IC[it.icon] ? '<svg viewBox="0 0 24 24" aria-hidden="true">' + IC[it.icon] + '</svg>' : '';
      return '<' + tag + at + ' class="mbn-pill" data-i="' + i + '" aria-label="' + esc(it.label) + '"><span class="mbn-in">' + ic +
        (self.labels ? '<span class="mbn-lb">' + esc(it.label) + '</span>' : '') + '</span></' + tag + '>';
    }).join('');
    this.pills = [].slice.call(this.row.children);
    this.pills.forEach(function (p, i) {
      p.addEventListener('click', function (e) { if (!p.getAttribute('href')) e.preventDefault(); self.select(i); });
    });
    this.anims = []; this.raf = 0; this._f = function (now) { self.frame(now); };
    this.reset();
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
    this.goo.innerHTML = ''; this.row.style.visibility = 'hidden'; this.row.style.transform = '';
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
      if (t >= 360) blobs[a].style.background = 'color-mix(in srgb, var(--mbn-active,#3d3d42) ' + Math.round(lo * 100) + '%, var(--mbn-bg,#2a2a2d))';
      ins.forEach(function (n) { n.style.opacity = lo * (n.parentNode.classList.contains('act') ? 1 : 0.62); });
    }, function () {
      self.pills.forEach(function (p) { p.classList.add('on'); });
      ins.forEach(function (n) { n.style.opacity = ''; n.style.transform = ''; });
      row.style.transform = ''; self.state = 'open';
      requestAnimationFrame(function () { requestAnimationFrame(function () { if (self.state === 'open') self.goo.innerHTML = ''; }); });
    });
  };

  Nav.prototype.select = function (i) {
    if (!this.pills[i]) return;
    var self = this, prev = this.active, p = this.pills[i];
    this.active = i;
    this.pills.forEach(function (q, j) { q.classList.toggle('act', j === i); q.setAttribute('aria-current', j === i ? 'page' : 'false'); });
    // soft press bounce: squish, then spring back with a small overshoot
    this.run(520, function (t) {
      var u = t / 520, s = u < 0.18 ? 1 - 0.08 * eio(u / 0.18) : 0.92 + 0.08 * spring((u - 0.18) / 0.82);
      p.style.transform = 'scale(' + s.toFixed(4) + ')';
    }, function () { p.style.transform = ''; });
    if (prev !== i && this.onChange) this.onChange(i);
  };

  Nav.prototype.destroy = function () {
    this.anims = []; cancelAnimationFrame(this.raf); if (this.io) this.io.disconnect();
    if (this.el.parentNode) this.el.parentNode.removeChild(this.el);
  };

  // ---- plug-in: <nav data-mbbb-nav> with one child per pill
  function fromHTML(el) {
    if (el._mbbb) return el._mbbb;
    var act = 0;
    var items = [].slice.call(el.querySelectorAll('[data-label]')).map(function (c, i) {
      if (c.hasAttribute('data-active')) act = i;
      return { label: c.getAttribute('data-label'), icon: c.getAttribute('data-icon'), href: c.getAttribute('href') || c.getAttribute('data-href') || undefined };
    });
    el.innerHTML = '';
    var d = el.dataset;
    el._mbbb = new Nav(el, { items: items, active: act, color: d.color, activeColor: d.activeColor, textColor: d.textColor,
      height: d.height ? +d.height : undefined, gap: d.gap ? +d.gap : undefined, labels: d.labels !== 'false', trigger: d.trigger });
    return el._mbbb;
  }
  function init(root) { return [].slice.call((root || document).querySelectorAll('[data-mbbb-nav]')).map(fromHTML); }
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { init(); });
    else setTimeout(function () { init(); }, 0);
  }
  return { create: function (el, o) { return new Nav(el, o); }, init: init, icons: Object.keys(IC), version: '1.0.0' };
});
