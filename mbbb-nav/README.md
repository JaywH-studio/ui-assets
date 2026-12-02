# MBBB nav

Part of **MBBB (Multiple Buttons Bubble Bounce)**. A bottom navigation bar of separate pills.

- **Intro (about 1.4 s):** a ball shoots up from below, stretches out from the center into one long pill on the way down, eases apart into the pills and settles with a soft bounce. Icons and labels fade in together.
- **Tap:** the pill becomes the active one (lighter, full-brightness icon) with a soft press bounce.

One file, no dependencies. Works with any number of pills (5 shown). Open `demo.html` to see it.

## Plug it in (no JavaScript)

```html
<nav data-mbbb-nav style="position:fixed;left:16px;right:16px;bottom:24px">
  <a data-label="Home" data-icon="home" href="/" data-active></a>
  <a data-label="Search" data-icon="search" href="/search"></a>
  <a data-label="Sleep" data-icon="moon" href="/sleep"></a>
  <a data-label="Stats" data-icon="chart" href="/stats"></a>
  <a data-label="Profile" data-icon="user" href="/profile"></a>
</nav>

<script src="https://cdn.jsdelivr.net/gh/JaywH-studio/ui-assets@main/mbbb-nav/mbbb-nav.js"></script>
```

That's it. Every `data-mbbb-nav` element on the page sets itself up. Place and size the `<nav>` however you like; the pills fill its width.

**On each pill**

| Attribute | What it does |
| --- | --- |
| `data-label` | Label under the icon (required) |
| `data-icon` | `home` `search` `moon` `chart` `user` `heart` `bell` `plus` `settings` |
| `href` | Makes the pill a real link. Leave it off for a button |
| `data-active` | Starts as the selected pill |

**On the nav (all optional)**

| Attribute | Default | What it does |
| --- | --- | --- |
| `data-color` | `#2a2a2d` | Pill color |
| `data-active-color` | `#3d3d42` | Selected pill color |
| `data-text-color` | `#f5f5f7` | Icon and label color |
| `data-height` | `52` | Pill height in px |
| `data-gap` | `8` | Space between pills in px |
| `data-labels` | `true` | `false` shows icons only |
| `data-trigger` | load | `scroll` waits until the bar is on screen, and replays when it comes back into view |

## Plug it in (JavaScript)

```html
<nav id="nav" style="position:fixed;left:16px;right:16px;bottom:24px"></nav>
<script src="https://cdn.jsdelivr.net/gh/JaywH-studio/ui-assets@main/mbbb-nav/mbbb-nav.js"></script>
<script>
  const nav = MBBBNav.create(document.getElementById('nav'), {
    items: [
      { label: 'Home', icon: 'home' },
      { label: 'Search', icon: 'search' },
      { label: 'Sleep', icon: 'moon' },
      { label: 'Stats', icon: 'chart' },
      { label: 'Profile', icon: 'user' }
    ],
    active: 0,
    onChange: (i) => console.log('tab', i)
  });
</script>
```

## React / Base44

```bash
npm install github:JaywH-studio/ui-assets
```

```jsx
import { useEffect, useRef } from 'react';
import MBBBNav from 'ui-assets/nav';

export default function BottomNav({ items, active = 0, onChange }) {
  const ref = useRef(null);
  useEffect(() => {
    const nav = MBBBNav.create(ref.current, { items, active, onChange });
    return () => nav.destroy();
  }, [items]);
  return <nav ref={ref} style={{ position: 'fixed', left: 16, right: 16, bottom: 24 }} />;
}
```

## API

`nav.enter()` replay the intro · `nav.select(i)` select pill i · `nav.reset()` hide it · `nav.destroy()` · `MBBBNav.init()` set up any `data-mbbb-nav` added after page load

## Pinning a version

`@main` always gets the latest, and the CDN can take up to 12 hours to pick up changes. To lock a project to today's version, swap `@main` for a commit id, for example `@abc1234`.
