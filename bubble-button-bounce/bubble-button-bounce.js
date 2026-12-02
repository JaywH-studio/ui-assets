/*!
 * Bubble Button Bounce (BBB) — single bar — v2.0
 * A drop-in web component. No dependencies, no build step.
 *
 * USAGE
 *   <script src="bubble-button-bounce.js"></script>
 *   <bubble-button-bounce></bubble-button-bounce>
 *
 * ATTRIBUTES (all optional)
 *   width     final bar width in px        (default 192)
 *   height    final bar height in px       (default 44)
 *   duration  total animation time in ms   (default 2000)
 *   color     bar color                    (default #262628)
 *   trigger   "visible" (play when scrolled into view, default)
 *             "load"    (play as soon as it's on the page)
 *             "manual"  (only when you call .play())
 *
 * CONTENT (optional)
 *   Anything inside the tag shows centered in the bar and fades in at the end:
 *   <bubble-button-bounce><span>Hello</span></bubble-button-bounce>
 *
 * JAVASCRIPT
 *   el.play()                                   // replay from the start
 *   el.addEventListener('bbb-done', e => ...)   // animation finished
 *
 * TIMELINE (fractions of duration)
 *   0.00–0.24  circle rises from off-screen, stretched by the motion, overshoots ABOVE final spot
 *   0.24–0.46  drops BELOW final spot, bar grows LONGER and SKINNIER than final
 *   0.46–0.68  rises slightly ABOVE final, shrinks to final width, grows to final height
 *   0.68–0.85  dips barely below final
 *   0.85–1.00  settles up into its final position
 */
(function () {
  if (customElements.get('bubble-button-bounce')) return;

  const SMOOTH = 'cubic-bezier(.45,0,.55,1)';
  const LAUNCH = 'cubic-bezier(.15,.75,.35,1)';

  class BubbleButtonBounce extends HTMLElement {
    static get observedAttributes() { return ['width', 'height', 'color']; }

    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this._anims = [];
    }

    _num(name, fallback) {
      const v = parseFloat(this.getAttribute(name));
      return Number.isFinite(v) ? v : fallback;
    }

    get _cfg() {
      return {
        w: this._num('width', 192),
        h: this._num('height', 44),
        dur: this._num('duration', 2000),
        color: this.getAttribute('color') || '#262628'
      };
    }

    connectedCallback() {
      this._render();
      const trigger = this.getAttribute('trigger') || 'visible';
      if (trigger === 'load') {
        requestAnimationFrame(() => this.play());
      } else if (trigger === 'visible') {
        this._bar.style.opacity = '0';
        this._io = new IntersectionObserver((entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            this._io.disconnect();
            this.play();
          }
        }, { threshold: 0.5 });
        this._io.observe(this);
      }
    }

    disconnectedCallback() {
      if (this._io) this._io.disconnect();
      this._anims.forEach((a) => a.cancel());
    }

    attributeChangedCallback() {
      if (this._bar) this._render();
    }

    _render() {
      const c = this._cfg;
      this.shadowRoot.innerHTML = `
        <style>
          :host { display: inline-block; position: relative; width: ${c.w}px; height: ${c.h}px; vertical-align: middle; }
          .bar {
            position: absolute; left: 50%; top: 50%;
            width: ${c.w}px; height: ${c.h}px; translate: -50% -50%;
            background: ${c.color}; border-radius: 999px; overflow: hidden;
            will-change: transform, width, height;
          }
          .content {
            position: absolute; left: 50%; top: 50%; translate: -50% -50%;
            display: flex; align-items: center; gap: 8px; white-space: nowrap;
          }
        </style>
        <div class="bar" part="bar"><div class="content"><slot></slot></div></div>`;
      this._bar = this.shadowRoot.querySelector('.bar');
      this._content = this.shadowRoot.querySelector('.content');
    }

    play() {
      if (!this._bar) this._render();
      this._anims.forEach((a) => a.cancel());
      this._bar.style.opacity = '';

      if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this.dispatchEvent(new CustomEvent('bbb-done'));
        return;
      }

      const { w, h, dur } = this._cfg;
      const rect = this.getBoundingClientRect();
      const startY = Math.max(window.innerHeight - rect.top + h, h * 4);   // just below the screen
      const opts = { duration: dur, fill: 'both' };
      const Y = (y) => `translateY(${y}px)`;

      this._anims = [
        // position: the bounce
        this._bar.animate([
          { offset: 0,    transform: Y(startY),    easing: LAUNCH }, // off-screen
          { offset: 0.24, transform: Y(-h * 1.6),  easing: SMOOTH }, // above final
          { offset: 0.46, transform: Y(h * 0.6),   easing: SMOOTH }, // below final
          { offset: 0.68, transform: Y(-h * 0.2),  easing: SMOOTH }, // slightly above
          { offset: 0.85, transform: Y(h * 0.05),  easing: SMOOTH }, // barely below
          { offset: 1,    transform: Y(0) }                           // final
        ], opts),

        // shape: circle → long & skinny → final bar
        this._bar.animate([
          { offset: 0,    width: `${h * 0.86}px`,  height: `${h * 2.1}px`,  easing: LAUNCH }, // stretched upward
          { offset: 0.24, width: `${h}px`,         height: `${h * 1.14}px`, easing: SMOOTH }, // ~round at peak
          { offset: 0.46, width: `${w * 1.25}px`,  height: `${h * 0.73}px`, easing: SMOOTH }, // longer + skinnier
          { offset: 0.68, width: `${w}px`,         height: `${h}px` },                       // final size
          { offset: 1,    width: `${w}px`,         height: `${h}px` }
        ], opts),

        // optional content fades in once the bar has its shape
        this._content.animate([
          { offset: 0, opacity: 0 }, { offset: 0.55, opacity: 0 },
          { offset: 0.8, opacity: 1 }, { offset: 1, opacity: 1 }
        ], opts)
      ];

      this._anims[0].finished
        .then(() => this.dispatchEvent(new CustomEvent('bbb-done')))
        .catch(() => {});
    }
  }

  customElements.define('bubble-button-bounce', BubbleButtonBounce);
})();
