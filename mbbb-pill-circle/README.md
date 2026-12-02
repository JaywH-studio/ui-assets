# MBBB pill+circle

Part of **MBBB (Multiple Buttons Bubble Bounce)**: one ball that bounces into place and splits into buttons.

This piece is a pill (7 progress dots) and a circle (play / pause) — a slideshow control bar.

## The motion (2 seconds)

1. A ball shoots up from below the screen, stretched tall by its speed, and goes past its spot.
2. Right after it turns to fall, it starts stretching into one long, thin bar.
3. At its longest, just before the bottom, it shrinks and the circle splits off the end.
4. Both pop back up a little high while growing to full size, dip barely low, then settle.

## Use it

From the CDN, no copying:

```html
<script src="https://cdn.jsdelivr.net/gh/JaywH-studio/ui-assets@main/mbbb-pill-circle/mbbb-pill-circle.js"></script>
```

Or save `mbbb-pill-circle.js` next to your page:

```html
<div id="mbbb" style="width:296px;height:56px"></div>
<script src="mbbb-pill-circle.js"></script>
<script>
  const pc = MBBBPillCircle.create(document.getElementById('mbbb'), {
    count: 7,          // number of dots / slides
    duration: 5.33,    // seconds per slide
    autoEnter: true,   // play the entrance right away (false = call pc.enter() yourself)
    onChange: (i) => { /* move your carousel to slide i */ },
    onState: (playing) => {}
  });
</script>
```

Play the entrance when it scrolls into view:

```js
const pc = MBBBPillCircle.create(el, { autoEnter: false });
new IntersectionObserver(([e], io) => {
  if (e.isIntersecting) { pc.enter(); io.disconnect(); }
}, { threshold: 0.6 }).observe(el);
```

React:

```jsx
import { useEffect, useRef } from 'react';
import MBBBPillCircle from './mbbb-pill-circle.js';

export default function PillCircle({ count = 7, duration = 5.33, onChange }) {
  const ref = useRef(null);
  useEffect(() => {
    const pc = MBBBPillCircle.create(ref.current, { count, duration, onChange });
    return () => pc.destroy();
  }, [count, duration]);
  return <div ref={ref} style={{ width: 296, height: 56 }} />;
}
```

## API

`pc.enter()` replay the entrance · `pc.go(i)` jump to slide i · `pc.play()` · `pc.pause()` · `pc.toggle()` · `pc.setSpeed(x)` slow motion · `pc.destroy()`

## Specs

| Part | Value |
| --- | --- |
| Pill | 224 × 56 pt, `#201f21` |
| Circle | 56 pt, 16 pt gap |
| Dots | 8 pt, 16 pt apart, `#636264` |
| Active bar | 32 × 8 pt, white fill grows across one slide |
| Entrance | 2 s |

Open `demo.html` to see it. Tap the background to replay.
