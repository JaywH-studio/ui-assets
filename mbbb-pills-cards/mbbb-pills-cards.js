/*! MBBB pills+cards v1.0 — from Multiple Buttons Bubble Bounce (MBBB).
 *  A ball rises, stretches into one long pill and splits into a row of chips (scrolls sideways).
 *  Tap a chip: the chips fade and a card grows up out of it. Tap an arrow bubble, swipe, or scroll
 *  sideways: the bubble stretches into the next card while the old card shrinks into the bubble on the
 *  other side, on the same clock, with a small bounce. × shrinks the card back into its chip. ↻ replays.
 *  Usage: const pc = MBBBPillsCards.create(el, { items: [{ label, icon: 'plus' | 'swatch', title, text, swatches? }] });
 *         el needs a size (width = screen width, height = room for the tallest card).
 *  No-JS plug-in: <div data-mbbb-pills-cards style="height:600px"><div data-label="Chip" data-title="Title." data-text="Card text"></div></div>
 *  Options: color, textColor, height (min height if the container has none), bottom (gap under the chips).
 *           refresh: false hides the ↻ replay button. trigger: 'load' plays without waiting to be scrolled into view.
 *  API:   pc.enter() pc.reset() pc.open(i) pc.next() pc.prev() pc.close() pc.destroy()
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MBBBPillsCards = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  // ---- entrance, traced from the reference (ms, pt). t = 0 when the ball first shows.
  var Y = [[0, 240], [360, -85], [620, 12], [800, -6], [960, 2], [1100, 0]];               // + is lower
  var LEAD = [[0, 180, 30, 62], [250, 178, 34, 52], [360, 175, 40, 40], [440, 140, 160, 38], [520, 110, 340, 36]]; // ball -> first pill
  var ROW = [[520, 110, 36], [600, 60, 42], [680, 35, 50], [760, 27, 56], [860, 25, 56], [1100, 25, 56]]; // [ms, left, height]
  var GLASS = 'var(--mpc-bg,#2a2a2d)', SOLID = GLASS, CARD = GLASS;
  var SW = ['#ebe7e1', '#8d9aaa', '#8a7563', '#cdb79a', '#3e3e42', '#b9bcc0', '#d8c07e', '#c9c6c1'];

  function smooth(K, t) { // monotone cubic through keys: continuous speed, no extra wobble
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
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ramp(t, a, b) { return clamp01((t - a) / (b - a)); }
  function eio(u) { return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }
  function ein(u) { return u * u * u; }
  function spring(u) { // eases out with a small (~2.5%) overshoot, zero speed at the start
    if (u >= 1) return 1; var a = 7, b = 6;
    return 1 - Math.exp(-a * u) * (Math.cos(b * u) + (a / b) * Math.sin(b * u));
  }
  function lerp(a, b, p) { return a + (b - a) * p; }
  // pill <-> card: width leads, height follows, so a card flattens to a pill before it shrinks
  function morph(A, B, p) {
    var ph = p, pv = p <= 0 ? p : Math.pow(Math.min(p, 1), 1.6) + Math.max(0, p - 1);
    return { l: lerp(A.l, B.l, ph), r: lerp(A.r, B.r, ph), t: lerp(A.t, B.t, pv), b: lerp(A.b, B.b, pv) };
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var styled = false, uid = 0;
  function css() {
    if (styled) return; styled = true;
    var s = document.createElement('style');
    s.textContent =
      '.mpc{position:relative;overflow:hidden;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",Inter,Roboto,sans-serif;color:var(--mpc-ink,#f5f5f7);-webkit-tap-highlight-color:transparent;-webkit-font-smoothing:antialiased}' +
      '.mpc *{box-sizing:border-box}.mpc-goo{position:absolute;inset:0;pointer-events:none}.mpc-blob{position:absolute;left:0;top:0;background:' + SOLID + '}' +
      '.mpc-row{position:absolute;left:0;right:0;height:56px;display:flex;gap:12px;padding:0 25px;overflow-x:auto;overflow-y:visible;scrollbar-width:none;-webkit-overflow-scrolling:touch;overscroll-behavior-x:contain}' +
      '.mpc-row::-webkit-scrollbar{display:none}.mpc-row::after{content:"";flex:0 0 13px}' +
      '.mpc-chip{flex:none;height:56px;border-radius:28px;border:0;margin:0;padding:0 30px 0 16px;display:flex;align-items:center;gap:20px;font:600 17px/1 inherit;font-family:inherit;color:inherit;background:transparent;cursor:pointer;white-space:nowrap;outline:none}' +
      '.mpc-chip.glass{background:' + GLASS + '}' +
      '.mpc-chip.glass:active{filter:brightness(1.25)}.mpc-chip:focus-visible{box-shadow:0 0 0 2px #f5f5f7}' +
      '.mpc-ic{width:23px;height:23px;flex:none;display:grid;place-items:center}.mpc-ic svg{width:23px;height:23px}' +
      '.mpc-sw{width:23px;height:23px;border-radius:50%;background:radial-gradient(circle at 38% 30%,#fff 0,#e9e5df 38%,#bdb7ae 100%)}' +
      '.mpc-card{position:absolute;left:0;top:0;touch-action:pan-y;border-radius:28px;background:' + CARD + ';overflow:hidden;visibility:hidden}' +
      '.mpc-body{position:absolute;left:0;bottom:0;padding:24px;font-size:17px;line-height:1.29;letter-spacing:-.01em}.mpc-body b{font-weight:700}' +
      '.mpc-sws{display:grid;grid-template-columns:repeat(4,27px);gap:13px 13px;justify-content:center;margin-top:20px}' +
      '.mpc-sws button{width:27px;height:27px;border-radius:50%;border:0;padding:0;cursor:pointer;box-shadow:inset 0 -4px 7px rgba(0,0,0,.35),inset 0 2px 3px rgba(255,255,255,.35)}' +
      '.mpc-sws button.on{box-shadow:0 0 0 3px var(--mpc-bg,#2a2a2d),0 0 0 5px var(--mpc-ink,#f5f5f7),inset 0 -4px 7px rgba(0,0,0,.35)}' +
      '.mpc-btn{position:absolute;left:0;top:0;width:48px;height:48px;margin:-24px 0 0 -24px;border-radius:50%;border:0;padding:0;background:' + GLASS + ';color:inherit;display:grid;place-items:center;cursor:pointer;visibility:hidden;outline:none}' +
      '.mpc-btn svg{width:20px;height:20px}.mpc-btn:focus-visible{box-shadow:0 0 0 2px #f5f5f7}.mpc-x{width:36px;height:36px;margin:-18px 0 0 -18px}.mpc-x svg{width:14px;height:14px}';
    document.head.appendChild(s);
  }
  var IC = {
    plus: '<svg viewBox="0 0 23 23" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="11.5" cy="11.5" r="10.6"/><path d="M11.5 6.6v9.8M6.6 11.5h9.8" stroke-width="2"/></svg>',
    left: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12.5 4 6.5 10l6 6"/></svg>',
    right: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7.5 4l6 6-6 6"/></svg>',
    replay: '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2.6 7a4.6 4.6 0 1 0 1.4-3.3"/><path d="M2.2 1.6v3h3"/></svg>',
    close: '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M2 2l10 10M12 2 2 12"/></svg>'
  };

  function PC(el, o) {
    css(); o = o || {};
    var self = this, id = 'mpcg' + (++uid);
    this.host = el; this.items = o.items || [];
    this.bottom = o.bottom == null ? 28 : o.bottom; // gap under the chip row
    this.onOpen = o.onOpen;
    this.el = document.createElement('div'); this.el.className = 'mpc';
    this.el.style.width = '100%'; this.el.style.height = '100%';
    if (o.color) this.el.style.setProperty('--mpc-bg', o.color);
    if (o.textColor) this.el.style.setProperty('--mpc-ink', o.textColor);
    if (!el.clientHeight) el.style.minHeight = (o.height || 560) + 'px'; // needs room for the cards
    this.el.innerHTML = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="' + id + '" x="-20%" y="-50%" width="140%" height="200%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b"/><feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" result="g"/><feComposite in="SourceGraphic" in2="g" operator="over"/></filter></svg>' +
      '<div class="mpc-goo" style="filter:url(#' + id + ')"></div><div class="mpc-row" role="list"></div>' +
      '<div class="mpc-card" role="dialog" aria-modal="false"><div class="mpc-body"></div></div><div class="mpc-card"><div class="mpc-body"></div></div>' +
      '<button class="mpc-btn" type="button" aria-label="Previous">' + IC.left + '</button><button class="mpc-btn" type="button" aria-label="Next">' + IC.right + '</button>' +
      '<button class="mpc-btn mpc-x" type="button" aria-label="Close">' + IC.close + '</button>' +
      '<button class="mpc-btn mpc-x mpc-re" type="button" aria-label="Replay">' + IC.replay + '</button>';
    el.appendChild(this.el);
    this.goo = this.el.querySelector('.mpc-goo'); this.row = this.el.querySelector('.mpc-row');
    var cards = this.el.querySelectorAll('.mpc-card'); this.cards = [cards[0], cards[1]];
    var b = this.el.querySelectorAll('.mpc-btn'); this.bL = b[0]; this.bR = b[1]; this.bX = b[2]; this.bRe = b[3];
    if (o.refresh !== false) { this.bRe.style.cssText = 'visibility:visible;left:34px;top:34px'; this.bRe.addEventListener('click', function () { self.enter(); }); }
    this.row.style.bottom = this.bottom + 'px';
    this.row.innerHTML = this.items.map(function (it, i) {
      var ic = it.icon === 'swatch' ? '<span class="mpc-sw"></span>' : IC.plus;
      return '<button class="mpc-chip" type="button" role="listitem" data-i="' + i + '"><span class="mpc-ic">' + ic + '</span><span class="mpc-lb">' + esc(it.label) + '</span></button>';
    }).join('');
    this.chips = [].slice.call(this.row.children);
    this.chips.forEach(function (c, i) { c.addEventListener('click', function () { self.open(i); }); });
    this.bL.addEventListener('click', function () { self.prev(); });
    this.bR.addEventListener('click', function () { self.next(); });
    this.bX.addEventListener('click', function () { self.close(); });
    this._key = function (e) {
      if (self.cur < 0) return;
      if (e.key === 'Escape') self.close(); else if (e.key === 'ArrowRight') self.next(); else if (e.key === 'ArrowLeft') self.prev();
    };
    document.addEventListener('keydown', this._key);
    // swipe or scroll sideways on a card to move through the carousel
    var sx0 = null, sy0 = 0, wheel = 0, wt = 0;
    this.el.addEventListener('pointerdown', function (e) { if (self.state === 'card' && !e.target.closest('.mpc-btn')) { sx0 = e.clientX; sy0 = e.clientY; } });
    this.el.addEventListener('pointerup', function (e) {
      if (sx0 == null) return; var dx = e.clientX - sx0, dy = e.clientY - sy0; sx0 = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) self.step(dx < 0 ? 1 : -1);
    });
    this.el.addEventListener('pointercancel', function () { sx0 = null; });
    this.el.addEventListener('wheel', function (e) {
      if (self.state !== 'card' || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault(); var now = Date.now(); if (now - wt > 250) wheel = 0; wt = now;
      wheel += e.deltaX; if (Math.abs(wheel) > 60) { self.step(wheel > 0 ? 1 : -1); wheel = 0; wt = now + 600; }
    }, { passive: false });
    this.cur = -1; this.busy = false; this.anims = []; this.raf = 0; this.state = 'hidden';
    this._f = function (now) { self.frame(now); };
    this.reset();
    if (o.trigger === 'load') this.enter();
    else if (window.IntersectionObserver) {
      this.io = new IntersectionObserver(function (es) {
        var e = es[es.length - 1];
        if (e.isIntersecting && self.state === 'hidden') self.enter();
        else if (!e.isIntersecting && self.state !== 'hidden') self.reset();
      }, { threshold: 0.45 });
      this.io.observe(el);
    } else this.enter();
  }

  // ---- tiny timeline
  PC.prototype.run = function (dur, fn, done) {
    var a = { t0: performance.now(), dur: dur, fn: fn, done: done };
    this.anims.push(a); fn(0);
    if (!this.raf) this.raf = requestAnimationFrame(this._f);
    return a;
  };
  PC.prototype.frame = function (now) {
    var list = this.anims.slice();
    list.forEach(function (a) { var t = now - a.t0; a.fn(Math.min(t, a.dur)); if (t >= a.dur) a.fin = true; });
    this.anims = this.anims.filter(function (a) { return !a.fin; });
    list.forEach(function (a) { if (a.fin && a.done && !a.dc) { a.dc = true; a.done(); } });
    this.raf = this.anims.length ? requestAnimationFrame(this._f) : 0;
  };
  PC.prototype.stopAll = function () { this.anims = []; cancelAnimationFrame(this.raf); this.raf = 0; };

  PC.prototype.W = function () { return this.el.clientWidth; };
  PC.prototype.H = function () { return this.el.clientHeight; };
  PC.prototype.rowY = function () { return this.H() - this.bottom - 28; }; // chip row center

  // ---- entrance
  PC.prototype.reset = function () {
    this.stopAll(); this.state = 'hidden'; this.cur = -1; this.busy = false;
    this.goo.innerHTML = ''; this.row.style.visibility = 'hidden'; this.row.scrollLeft = 0;
    this.row.style.transform = ''; this.row.style.opacity = 1; this.row.style.pointerEvents = '';
    this.chips.forEach(function (c) { c.classList.remove('glass'); c.style.opacity = ''; c.style.filter = ''; });
    this.cards.forEach(function (c) { c.style.visibility = 'hidden'; c.style.transform = ''; c.style.opacity = 1; });
    [this.bL, this.bR, this.bX].forEach(function (b) { b.style.visibility = 'hidden'; });
    this.bRe.style.visibility = this.bRe.style.left ? 'visible' : 'hidden'; this.bRe.style.opacity = 1; this.bRe.style.transform = '';
  };

  PC.prototype.enter = function () {
    this.reset(); this.state = 'entering';
    var self = this, W = this.W(), cy = this.rowY(), row = this.row;
    var rects = this.chips.map(function (c) { return { x: c.offsetLeft, w: c.offsetWidth }; });
    var lead = document.createElement('div'); lead.className = 'mpc-blob';
    var blobs = rects.map(function () { var d = document.createElement('div'); d.className = 'mpc-blob'; self.goo.appendChild(d); return d; });
    this.goo.appendChild(lead);
    var labels = this.chips.map(function (c) { return c.querySelector('.mpc-lb'); });
    var icons = this.chips.map(function (c) { return c.querySelector('.mpc-ic'); });
    var sx = W / 390; // scale the traced x positions to this width
    row.style.visibility = '';
    var put = function (d, x, w, h, y) {
      d.style.width = w + 'px'; d.style.height = h + 'px'; d.style.borderRadius = Math.min(w, h) / 2 + 'px';
      d.style.transform = 'translate(' + x + 'px,' + (cy + y - h / 2) + 'px)';
    };
    var T0 = 0, T1 = 1150;
    this.run(T1 - T0, function (k) {
      var t = k + T0, y = smooth(Y, t)[0];
      if (t < 520) {
        var l = smooth(LEAD, t);
        lead.style.display = ''; put(lead, l[0] * sx, l[1] * sx, l[2], y);
        blobs.forEach(function (d) { d.style.display = 'none'; });
      } else {
        lead.style.display = 'none';
        var r = smooth(ROW, t), dx = r[0] - 25, h = r[1], s = eio(ramp(t, 600, 780)), ext = (6 + h * 0.5) * (1 - s), last = rects.length - 1;
        blobs.forEach(function (d, i) { // before the split the chips overlap into one smooth pill
          var x = rects[i].x + dx - (i > 0 ? ext : 0), w = rects[i].w + (i > 0 ? ext : 0) + (i < last ? ext : 0);
          if (x > W + 40) { d.style.display = 'none'; return; }
          d.style.display = ''; put(d, x, w, h, y);
        });
      }
      var rdx = t < 520 ? 0 : smooth(ROW, t)[0] - 25;
      row.style.transform = 'translate(' + rdx + 'px,' + y + 'px)';
      var lo = eio(ramp(t, 660, 860)); // every chip's icon and label fade in together
      labels.forEach(function (lb) { lb.style.opacity = lo; });
      icons.forEach(function (ic) { ic.style.opacity = lo; });
    }, function () {
      // hand off from the blobs to the real chips without a blank frame
      self.chips.forEach(function (c) { c.classList.add('glass'); });
      row.style.transform = ''; self.state = 'open-row';
      requestAnimationFrame(function () { requestAnimationFrame(function () { if (self.state !== 'hidden') self.goo.innerHTML = ''; }); });
    });
  };

  // ---- cards
  PC.prototype.cardHtml = function (i) {
    var it = this.items[i], h = '<div><b>' + esc(it.title) + '</b> ' + esc(it.text) + '</div>';
    if (it.swatches) h += '<div class="mpc-sws">' + (it.swatches === true ? SW : it.swatches).map(function (c, k) {
      return '<button type="button" aria-label="Finish ' + (k + 1) + '" class="' + (k ? '' : 'on') + '" style="background:' + esc(c) + '"></button>';
    }).join('') + '</div>';
    return h;
  };
  PC.prototype.geom = function () {
    var W = this.W(), cw = Math.min(W - 81, 360), cl = W > 520 ? (W - cw) / 2 : 41;
    return { W: W, l: cl, w: cw, bot: this.H() - this.bottom, cy: this.rowY() };
  };
  PC.prototype.fill = function (card, i, g) {
    var body = card.firstChild;
    body.style.width = g.w + 'px'; body.innerHTML = this.cardHtml(i); body.style.opacity = 0;
    body.querySelectorAll('.mpc-sws button').forEach(function (b, k, all) {
      b.addEventListener('click', function () { all.forEach(function (x) { x.classList.toggle('on', x === b); }); });
    });
    return body.offsetHeight;
  };
  PC.prototype.rect = function (card, l, w, top, h) {
    var s = card.style; s.width = w + 'px'; s.height = h + 'px'; s.transform = 'translate(' + l + 'px,' + top + 'px)';
    s.borderRadius = Math.min(28, h / 2, w / 2) + 'px';
  };
  PC.prototype.pop = function (b, x, y, on) { b.style.left = x + 'px'; b.style.top = y + 'px'; b.style.visibility = on > 0.01 ? 'visible' : 'hidden'; b.style.opacity = on; b.style.transform = 'scale(' + (0.4 + 0.6 * on) + ')'; };
  PC.prototype.chipRect = function (i) {
    var c = this.chips[i], x = c.offsetLeft - this.row.scrollLeft, w = c.offsetWidth, W = this.W();
    x = Math.max(25, Math.min(W - w - 13, x));
    return { x: x, w: w };
  };
  PC.prototype.arrows = function (on, which) {
    var g = this.g, n = this.items.length, i = this.cur;
    if (which !== 'r') this.pop(this.bL, 11, g.cy, i > 0 ? on : 0);
    if (which !== 'l') this.pop(this.bR, g.W - 11, g.cy, i < n - 1 ? on : 0);
  };

  PC.prototype.box = function (card, R) { this.rect(card, R.l, Math.max(0, R.r - R.l), R.t, Math.max(0, R.b - R.t)); };
  PC.prototype.cardR = function (H) { var g = this.g; return { l: g.l, r: g.l + g.w, t: g.bot - H, b: g.bot }; };
  PC.prototype.arrowR = function (side) { var g = this.g, x = side < 0 ? 11 : g.W - 11; return { l: x - 24, r: x + 24, t: g.cy - 24, b: g.cy + 24 }; };
  PC.prototype.chipR = function (i) { var c = this.chipRect(i), g = this.g; return { l: c.x, r: c.x + c.w, t: g.bot - 56, b: g.bot }; };
  var DUR = 720;

  PC.prototype.open = function (i) {
    if (this.busy || this.state !== 'open-row' || !this.items[i]) return;
    var self = this, g = this.g = this.geom(), card = this.cards[0], H = this.fill(card, i, g);
    var A = this.chipR(i), B = this.cardR(H);
    this.busy = true; this.cur = i; this.front = 0; this.state = 'card';
    card.style.visibility = 'visible'; card.style.opacity = 1; card.style.zIndex = 2;
    card.setAttribute('aria-label', this.items[i].title);
    this.row.style.pointerEvents = 'none';
    this.run(DUR, function (t) {
      var u = t / DUR, p = spring(u);
      self.row.style.opacity = 1 - eio(ramp(u, 0, 0.3));
      self.box(card, morph(A, B, p));
      card.firstChild.style.opacity = eio(ramp(u, 0.35, 0.65));
      self.arrows(eio(ramp(u, 0.45, 0.75)));
      self.pop(self.bX, g.W - 34, 34, eio(ramp(u, 0.45, 0.75)));
    }, function () { self.busy = false; if (self.onOpen) self.onOpen(i); });
  };

  // next / previous: the arrow bubble stretches into the new card while the old card
  // shrinks into the bubble on the other side, on the same clock
  PC.prototype.step = function (d) {
    var j = this.cur + d;
    if (this.busy || this.state !== 'card' || j < 0 || j >= this.items.length) return;
    var self = this, g = this.g, n = this.items.length, oldC = this.cards[this.front], newC = this.cards[1 - this.front];
    var Hold = oldC.offsetHeight, H = this.fill(newC, j, g);
    var from = this.arrowR(d), to = this.arrowR(-d), Bold = this.cardR(Hold), Bnew = this.cardR(H);
    this.busy = true; this.front = 1 - this.front; this.cur = j;
    newC.style.visibility = 'visible'; newC.style.opacity = 1; newC.style.zIndex = 2; oldC.style.zIndex = 1;
    var bFrom = d > 0 ? this.bR : this.bL, bTo = d > 0 ? this.bL : this.bR;
    bFrom.style.visibility = 'hidden'; bTo.style.visibility = 'hidden';
    var showFrom = d > 0 ? j < n - 1 : j > 0; // a fresh bubble on the side the new card came from
    this.run(DUR, function (t) {
      var u = t / DUR, p = spring(u);
      self.box(newC, morph(from, Bnew, p));
      self.box(oldC, morph(to, Bold, 1 - p));
      newC.firstChild.style.opacity = eio(ramp(u, 0.4, 0.7));
      oldC.firstChild.style.opacity = 1 - eio(ramp(u, 0, 0.25));
      var on = eio(ramp(u, 0.6, 0.9)); // both arrows come in together
      self.pop(bFrom, d > 0 ? g.W - 11 : 11, g.cy, showFrom ? on : 0);
      self.pop(bTo, d > 0 ? 11 : g.W - 11, g.cy, on); // the old card turns into this bubble
      oldC.style.opacity = 1 - on;
    }, function () {
      oldC.style.visibility = 'hidden'; oldC.style.opacity = 1;
      self.busy = false; if (self.onOpen) self.onOpen(j);
    });
  };
  PC.prototype.next = function () { this.step(1); };
  PC.prototype.prev = function () { this.step(-1); };

  PC.prototype.close = function () {
    if (this.busy || this.state !== 'card') return;
    var self = this, g = this.g, card = this.cards[this.front], i = this.cur, c = this.chips[i];
    if (c.offsetLeft - this.row.scrollLeft < 25 || c.offsetLeft + c.offsetWidth - this.row.scrollLeft > g.W - 13) this.row.scrollLeft = Math.max(0, c.offsetLeft - 25);
    var A = this.cardR(card.offsetHeight), B = this.chipR(i);
    this.busy = true;
    this.run(DUR, function (t) {
      var u = t / DUR, p = spring(u);
      card.firstChild.style.opacity = 1 - ramp(u, 0, 0.2);
      self.box(card, morph(B, A, 1 - p));
      card.style.opacity = 1 - ramp(u, 0.75, 0.9);
      self.arrows(1 - eio(ramp(u, 0, 0.2)));
      self.pop(self.bX, g.W - 34, 34, 1 - eio(ramp(u, 0, 0.2)));
      var f = eio(ramp(u, 0.5, 0.85));
      self.row.style.opacity = f;
    }, function () {
      self.cards.forEach(function (x) { x.style.visibility = 'hidden'; });
      self.row.style.pointerEvents = ''; self.row.style.filter = '';
      self.cur = -1; self.state = 'open-row'; self.busy = false;
      [self.bL, self.bR, self.bX].forEach(function (b) { b.style.visibility = 'hidden'; });
      if (self.onOpen) self.onOpen(-1);
    });
  };

  PC.prototype.destroy = function () {
    this.stopAll(); if (this.io) this.io.disconnect();
    document.removeEventListener('keydown', this._key);
    if (this.el.parentNode) this.el.parentNode.removeChild(this.el);
  };

  // ---- plug-in: <div data-mbbb-pills-cards> with one child per chip, no JavaScript needed
  function fromHTML(el) {
    if (el._mbbb) return el._mbbb;
    var items = [].slice.call(el.querySelectorAll('[data-label]')).map(function (c) {
      return { label: c.getAttribute('data-label'), icon: c.getAttribute('data-icon') || 'plus',
        title: c.getAttribute('data-title') || c.getAttribute('data-label'), text: c.getAttribute('data-text') || c.textContent.trim(),
        swatches: c.hasAttribute('data-swatches') ? (c.getAttribute('data-swatches') ? c.getAttribute('data-swatches').split(',') : true) : undefined };
    });
    el.innerHTML = '';
    var d = el.dataset;
    el._mbbb = new PC(el, { items: items, color: d.color, textColor: d.textColor, trigger: d.trigger, refresh: d.refresh !== 'false',
      height: d.height ? +d.height : undefined, bottom: d.bottom ? +d.bottom : undefined });
    return el._mbbb;
  }
  function init(root) { return [].slice.call((root || document).querySelectorAll('[data-mbbb-pills-cards]')).map(fromHTML); }
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { init(); });
    else setTimeout(function () { init(); }, 0);
  }

  return { create: function (el, o) { return new PC(el, o); }, init: init, version: '1.1.0' };
});
