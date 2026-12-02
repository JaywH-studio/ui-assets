# MBBB pills+cards

Part of **MBBB (Multiple Buttons Bubble Bounce)**. A row of pill chips that bounces in, and each chip opens a card.

- **Intro:** a ball shoots up from below, stretches into one long pill on the way down, splits into chips and settles. It plays whenever the row scrolls into view.
- **Open:** tap a chip and a card grows up out of it with a small bounce.
- **Carousel:** tap the ‹ › bubbles, swipe, or scroll sideways. The bubble stretches into the next card while the old card shrinks into the bubble on the other side, on the same clock.
- **Close:** × shrinks the card back into its chip. ↻ replays the intro. Esc and the arrow keys work too.

One file, no dependencies. Open `demo.html` to see it.

## Plug it in (no JavaScript)

Give a div a height, add one child per chip, and load the script:

```html
<div data-mbbb-pills-cards style="height:600px">
  <div data-label="Lantern" data-icon="swatch" data-title="Lantern.">Card text goes here.</div>
  <div data-label="Harbor" data-title="Harbor.">Card text goes here.</div>
  <div data-label="Velvet" data-title="Velvet.">Card text goes here.</div>
</div>

<script src="https://cdn.jsdelivr.net/gh/JaywH-studio/ui-assets@main/mbbb-pills-cards/mbbb-pills-cards.js"></script>
```

That's it. Every `data-mbbb-pills-cards` div on the page sets itself up.

**On each chip**

| Attribute | What it does |
| --- | --- |
| `data-label` | Text on the chip (required) |
| `data-title` | Bold first words of the card (defaults to the label) |
| `data-icon` | `plus` (default) or `swatch` (a color dot) |
| `data-swatches` | Adds a row of color dots to the card. Leave empty for the default 8, or list colors: `"#fff,#c9c6c1,#3e3e42"` |
| the child's text | The card's text (or use `data-text`) |

**On the container (all optional)**

| Attribute | Default | What it does |
| --- | --- | --- |
| `data-color` | `#2a2a2d` | Chip, card and button color |
| `data-text-color` | `#f5f5f7` | Text and icon color |
| `data-trigger` | scroll | `load` plays the intro right away instead of waiting until it's scrolled into view |
| `data-refresh` | `true` | `false` hides the ↻ replay button |
| `data-bottom` | `28` | Space under the chip row, in px |

The container needs a height so the cards have room. If it has none, it gets a 560px minimum.

## Plug it in (JavaScript)

```html
<div id="chips" style="height:600px"></div>
<script src="https://cdn.jsdelivr.net/gh/JaywH-studio/ui-assets@main/mbbb-pills-cards/mbbb-pills-cards.js"></script>
<script>
  const pc = MBBBPillsCards.create(document.getElementById('chips'), {
    items: [
      { label: 'Lantern', icon: 'swatch', title: 'Lantern.', text: 'Card text goes here.' },
      { label: 'Harbor', title: 'Harbor.', text: 'Card text goes here.' }
    ],
    color: '#2a2a2d',
    textColor: '#f5f5f7',
    onOpen: (i) => console.log('showing card', i)   // -1 when closed
  });
</script>
```

Added chips to the page after it loaded? Call `MBBBPillsCards.init()` to set up any new `data-mbbb-pills-cards` divs.

## React / Base44

```bash
npm install github:JaywH-studio/ui-assets
```

```jsx
import { useEffect, useRef } from 'react';
import MBBBPillsCards from 'ui-assets/pills-cards';

export default function PillsCards({ items, height = 600, onOpen }) {
  const ref = useRef(null);
  useEffect(() => {
    const pc = MBBBPillsCards.create(ref.current, { items, onOpen });
    return () => pc.destroy();
  }, [items]);
  return <div ref={ref} style={{ height }} />;
}
```

Or skip npm and copy `mbbb-pills-cards.js` into your project, then `import MBBBPillsCards from './mbbb-pills-cards.js'`.

## API

`pc.enter()` replay the intro · `pc.open(i)` open card i · `pc.next()` · `pc.prev()` · `pc.close()` · `pc.reset()` hide everything · `pc.destroy()`

## Specs

| Part | Value |
| --- | --- |
| Chips | 56 px tall, 12 px apart, 25 px from the left edge, scroll sideways |
| Cards | up to 360 px wide, 28 px corners, 24 px padding, 17 px text |
| Arrow bubbles | 48 px circles, half off each screen edge, level with the chips |
| Intro | about 1.1 s |
| Open / swap / close | 0.72 s, about 2.5% overshoot |

## Pinning a version

`@main` always gets the latest, and the CDN can take up to 12 hours to pick up changes. To lock a project to today's version, swap `@main` for a commit id, for example `@abc1234`.
