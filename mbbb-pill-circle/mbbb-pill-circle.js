/*! MBBB pill+circle v1.0 — from Multiple Buttons Bubble Bounce (MBBB).
 *  2 s entrance: a ball shoots up from below the screen past its spot, starts stretching just after it
 *  turns to fall, into a long thin bar that splits into pill + button at its longest, then bounces: pops back up a little high while
 *  growing to full size, dips barely low, then settles.
 *  Usage: const pc = MBBBPillCircle.create(el, { count: 7, duration: 5.33, onChange: i => {} });
 *  API:   pc.enter() pc.go(i) pc.play() pc.pause() pc.toggle() pc.setSpeed(x) pc.destroy()
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MBBBPillCircle = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  // pt, relative to the group's left edge. Group = 224 pill + 16 gap + 56 button = 296 x 56.
  // Y = offset from the resting spot (+ is lower).
  var Y = [[0, 460], [380, -44], [880, 24], [1220, -12], [1560, 3], [2000, 0]];
  //          [ms,   left, width, height]
  var PILL = [[0, 129, 38, 74], [270, 126, 44, 66], [380, 122, 52, 52], [470, 119, 58, 50], [650, 70, 150, 42], [840, -16, 278, 38], [960, -8, 230, 44], [1220, 0, 224, 56], [2000, 0, 224, 56]];
  var BTN = [[0, 129, 38, 74], [270, 126, 44, 66], [380, 122, 52, 52], [470, 127, 50, 50], [650, 170, 50, 42], [840, 262, 50, 38], [960, 242, 54, 46], [1220, 240, 56, 56], [2000, 240, 56, 56]];
  var END = 2000, GW = 296, GH = 56;
  var C = { bg: '#201f21', dot: '#636264', track: '#686769', fill: '#ecebed', icon: '#f3f2f4' };

  function ease(u) { return 0.5 - 0.5 * Math.cos(Math.PI * u); }      // turning points have zero speed
  function launch(u) { return 1 - (1 - u) * (1 - u); }                  // fast off-screen launch
  function key(K, t) {
    if (t <= K[0][0]) return K[0].slice(1);
    for (var i = 1; i < K.length; i++) if (t <= K[i][0]) {
      var a = K[i - 1], b = K[i], u = (t - a[0]) / (b[0] - a[0]), o = [];
      u = i === 1 ? launch(u) : ease(u);
      for (var j = 1; j < a.length; j++) o.push(a[j] + (b[j] - a[j]) * u);
      return o;
    }
    return K[K.length - 1].slice(1);
  }
  function smooth(K, t) { // monotone cubic through the keys (Fritsch-Carlson): continuous speed, no extra wobble
    var n = K.length;
    if (t <= K[0][0]) return K[0].slice(1);
    if (t >= K[n - 1][0]) return K[n - 1].slice(1);
    var i = 1; while (t > K[i][0]) i++;
    var a = K[i - 1], b = K[i], h = b[0] - a[0], u = (t - a[0]) / h, o = [];
    for (var j = 1; j < a.length; j++) {
      var m = function (k) {
        if (k <= 0 || k >= n - 1) return 0;
        var d0 = (K[k][j] - K[k - 1][j]) / (K[k][0] - K[k - 1][0]), d1 = (K[k + 1][j] - K[k][j]) / (K[k + 1][0] - K[k][0]);
        return d0 * d1 <= 0 ? 0 : 2 / (1 / d0 + 1 / d1);
      };
      var m0 = m(i - 1) * h, m1 = m(i) * h, u2 = u * u, u3 = u2 * u;
      o.push((2 * u3 - 3 * u2 + 1) * a[j] + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * b[j] + (u3 - u2) * m1);
    }
    return o;
  }
  function easeIO(u) { return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; }

  var styled = false, uid = 0;
  function css() {
    if (styled) return; styled = true;
    var s = document.createElement('style');
    s.textContent = '.mbc{position:relative;width:' + GW + 'px;height:' + GH + 'px;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}' +
      '.mbc-goo,.mbc-ui{position:absolute;inset:0;overflow:visible}.mbc-b{position:absolute;left:0;top:0;background:' + C.bg + '}' +
      '.mbc-clip{position:absolute;left:0;top:0;overflow:hidden}.mbc-in{position:absolute;left:0;top:0}' +
      '.mbc-dot{position:absolute;top:24px;height:8px;border-radius:4px;background:' + C.dot + ';overflow:hidden;cursor:pointer}' +
      '.mbc-dot i{position:absolute;left:0;top:0;bottom:0;background:' + C.fill + ';border-radius:4px}' +
      '.mbc-btn{position:absolute;left:0;top:0;width:56px;height:56px;border:0;padding:0;margin:0;background:none;color:' + C.icon + ';display:grid;place-items:center;cursor:pointer;border-radius:50%;outline:none}' +
      '.mbc-btn:focus-visible{box-shadow:0 0 0 2px ' + C.icon + '}.mbc-btn svg{width:22px;height:22px}' +
      '.mbc-dots{position:absolute;left:0;top:0;width:224px;height:56px}';
    document.head.appendChild(s);
  }
  var ICON = {
    pause: '<svg viewBox="0 0 22 22"><rect x="4" y="2.5" width="6" height="17" rx="1.6" fill="currentColor"/><rect x="12" y="2.5" width="6" height="17" rx="1.6" fill="currentColor"/></svg>',
    play: '<svg viewBox="0 0 22 22"><path d="M6 3.2v15.6c0 .9 1 1.5 1.8 1l12.4-7.8c.7-.5.7-1.5 0-2L7.8 2.2C7 1.7 6 2.3 6 3.2z" fill="currentColor"/></svg>',
    replay: '<svg viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 11a6.5 6.5 0 1 0 2-4.7"/><path d="M4 3v4.5h4.5"/></svg>'
  };

  function Ctl(el, o) {
    css(); o = o || {};
    var self = this, k, id = 'mbcg' + (++uid);
    this.n = Math.max(2, o.count || 7); this.dur = (o.duration || 5.33) * 1000; this.speed = 1;
    this.onChange = o.onChange; this.onState = o.onState;
    this.i = 0; this.p = 0; this.playing = true; this.ended = false; this.t = -1; this.tw = null;
    this.w = []; for (k = 0; k < this.n; k++) this.w.push(k === 0 ? 32 : 8);
    this.el = document.createElement('div'); this.el.className = 'mbc';
    this.el.innerHTML = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="' + id + '" x="-50%" y="-50%" width="200%" height="200%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation="4" result="b"/><feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" result="g"/><feComposite in="SourceGraphic" in2="g" operator="over"/></filter></svg>' +
      '<div class="mbc-goo"><div class="mbc-b"></div><div class="mbc-b"></div></div>' +
      '<div class="mbc-ui"><div class="mbc-clip"><div class="mbc-in"><div class="mbc-dots" role="tablist" aria-label="Slides"></div></div></div>' +
      '<div class="mbc-clip"><button class="mbc-btn" type="button" aria-label="Pause">' + ICON.pause + '</button></div></div>';
    el.appendChild(this.el);
    this.fid = id;
    this.goo = this.el.querySelector('.mbc-goo'); this.ui = this.el.querySelector('.mbc-ui');
    var bs = this.el.querySelectorAll('.mbc-b'), cl = this.el.querySelectorAll('.mbc-clip');
    this.bPill = bs[0]; this.bBtn = bs[1]; this.cPill = cl[0]; this.cBtn = cl[1];
    this.inner = this.el.querySelector('.mbc-in'); this.btn = this.el.querySelector('.mbc-btn');
    var dl = this.el.querySelector('.mbc-dots'), h = '';
    for (k = 0; k < this.n; k++) h += '<div class="mbc-dot" role="tab" aria-label="Slide ' + (k + 1) + '"><i></i></div>';
    dl.innerHTML = h; this.dots = [].slice.call(dl.children);
    this.dots.forEach(function (d, k) { d.addEventListener('click', function () { self.go(k); }); });
    this.btn.addEventListener('click', function () { self.toggle(); });
    this._f = function (now) { self.frame(now); };
    this.last = performance.now(); this.raf = requestAnimationFrame(this._f);
    this.draw();
    if (o.autoEnter !== false) this.enter();
  }

  Ctl.prototype.enter = function () {
    this.t = 0; this.i = 0; this.p = 0; this.ended = false; this.playing = true; this.tw = null; this.icon('pause');
    for (var k = 0; k < this.n; k++) this.w[k] = k === 0 ? 32 : 8;
    if (this.onChange) this.onChange(0);
  };
  Ctl.prototype.setSpeed = function (s) { this.speed = s; };
  Ctl.prototype.icon = function (n) { this.btn.innerHTML = ICON[n]; this.btn.setAttribute('aria-label', n === 'pause' ? 'Pause' : n === 'play' ? 'Play' : 'Replay'); };
  Ctl.prototype.play = function () { if (this.ended) { this.ended = false; this.go(0); } this.playing = true; this.icon('pause'); if (this.onState) this.onState(true); };
  Ctl.prototype.pause = function () { this.playing = false; this.icon('play'); if (this.onState) this.onState(false); };
  Ctl.prototype.toggle = function () { if (this.ended || !this.playing) this.play(); else this.pause(); };
  Ctl.prototype.go = function (k) {
    if (k === this.i && !this.ended) { this.p = 0; return; }
    var to = [];
    for (var j = 0; j < this.n; j++) to.push(j === k ? 32 : 8);
    this.tw = { from: this.w.slice(), to: to, t: 0 };
    this.i = k; this.p = 0;
    if (this.ended) { this.ended = false; this.playing = true; this.icon('pause'); }
    if (this.onChange) this.onChange(k);
  };

  Ctl.prototype.frame = function (now) {
    var dt = Math.min(50, now - this.last) * this.speed; this.last = now;
    if (this.t >= 0 && this.t < END) this.t = Math.min(END, this.t + dt);
    if (this.t > 1000 && this.playing && !this.ended) {
      this.p += dt / this.dur;
      if (this.p >= 1) {
        if (this.i < this.n - 1) this.go(this.i + 1);
        else { this.p = 1; this.ended = true; this.playing = false; this.icon('replay'); if (this.onState) this.onState(false); }
      }
    }
    if (this.tw) {
      var tw = this.tw; tw.t += dt / 480;
      var u = Math.min(1, tw.t), e = easeIO(u);
      for (var k = 0; k < this.n; k++) this.w[k] = tw.from[k] + (tw.to[k] - tw.from[k]) * e;
      if (u >= 1) this.tw = null;
    }
    this.draw();
    this.raf = requestAnimationFrame(this._f);
  };

  Ctl.prototype.draw = function () {
    var t = this.t;
    if (t < 0) { this.el.style.visibility = 'hidden'; return; }
    this.el.style.visibility = '';
    var y = key(Y, t)[0], P = smooth(PILL, t), B = smooth(BTN, t), tf = 'translateY(' + y.toFixed(2) + 'px)';
    this.goo.style.filter = t < 1300 ? 'url(#' + this.fid + ')' : 'none';
    this.goo.style.transform = tf; this.ui.style.transform = tf;
    this.box(this.bPill, P); this.box(this.bBtn, B); this.box(this.cPill, P); this.box(this.cBtn, B);
    this.inner.style.transform = 'translate(' + (-P[0]) + 'px,' + (-(GH - P[2]) / 2) + 'px)';
    this.inner.style.opacity = Math.max(0, Math.min(1, (t - 900) / 180));
    this.btn.style.transform = 'translate(' + ((B[1] - 56) / 2) + 'px,' + ((B[2] - 56) / 2) + 'px)';
    this.btn.style.opacity = Math.max(0, Math.min(1, (t - 970) / 180));
    var x = 24;
    for (var k = 0; k < this.n; k++) {
      var d = this.dots[k], w = this.w[k], act = k === this.i;
      d.style.left = x + 'px'; d.style.width = w + 'px';
      d.style.background = act || w > 9 ? C.track : C.dot;
      d.firstChild.style.width = act ? (Math.max(0, Math.min(1, this.p)) * Math.max(8, w)) + 'px' : '0px';
      d.setAttribute('aria-selected', act ? 'true' : 'false');
      x += w + 16;
    }
  };
  Ctl.prototype.box = function (e, r) {
    var s = e.style, w = Math.max(0, r[1]), h = Math.max(0, r[2]);
    s.width = w + 'px'; s.height = h + 'px';
    s.borderRadius = w < h * 1.3 ? '50%' : Math.min(w, h) / 2 + 'px';
    s.transform = 'translate(' + r[0] + 'px,' + ((GH - h) / 2) + 'px)';
  };
  Ctl.prototype.destroy = function () { cancelAnimationFrame(this.raf); if (this.el.parentNode) this.el.parentNode.removeChild(this.el); };

  return { create: function (el, o) { return new Ctl(el, o); }, size: { width: GW, height: GH } };
});
