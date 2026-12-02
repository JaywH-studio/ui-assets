# MBBB nav

Part of **MBBB (Multiple Buttons Bubble Bounce)**. A bottom navigation bar of separate pills.

- **Intro (about 1.4 s):** a ball shoots up from below, stretches out from the center into one long pill on the way down, eases apart into the pills and settles with a soft bounce. Icons and labels fade in together.
- **Tap:** the highlight stretches over to the tapped pill and bounces into place, with a soft press bounce on the pill.

- **Pages (optional):** give a pill a page and tapping it grows the pill into a full-screen page with a soft bounce. Switch tabs and the pages push each other: the old one sinks back into its pill while the new one rises out of its own. The text softly fades in.

One file, no dependencies. Works with any number of pills (5 shown). Open `demo.html` for the bar on its own and `demo-pages.html` for the bar with pages.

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
| `data-color` | `#3a3a40` | Pill color |
| `data-active-color` | `#5a5a63` | Selected pill color |
| `data-text-color` | `#f5f5f7` | Icon and label color |
| `data-height` | `52` | Pill height in px |
| `data-gap` | `8` | Space between pills in px |
| `data-labels` | `true` | `false` shows icons only |
| `data-trigger` | load | `scroll` waits until the bar is on screen, and replays when it comes back into view |

## Add pages

Put a `<template>` inside any pill. Whatever is in it becomes that pill's full-screen page:

```html
<nav data-mbbb-nav style="position:fixed;left:16px;right:16px;bottom:24px">
  <div data-label="Home" data-icon="home" data-active>
    <template><h1>Home</h1><p>Your home page content…</p></template>
  </div>
  <div data-label="Sleep" data-icon="moon">
    <template><h1>Sleep</h1><p>…</p></template>
  </div>
  <!-- a pill without a template stays a plain nav link -->
  <a data-label="Profile" data-icon="user" href="/profile"></a>
</nav>
<script src="https://cdn.jsdelivr.net/gh/JaywH-studio/ui-assets@main/mbbb-nav/mbbb-nav.js"></script>
```

How the pages behave:

- **Load and refresh:** the pills shoot up and the current page rises in with them. A refresh comes back to the tab you were on.
- **Tap another pill:** the old page sinks into its pill while the new page rises out of its own, sharing the screen as they pass. The highlight slides along the pills at the same time.
- **Close:** tap the same pill again, tap ×, swipe down from the top of the page, or press Esc.
- **Swipe sideways or use the ← → keys** to go to the next or previous tab.

Pages scroll. `h1`, `h2` and `p` are styled for you, and anything else you put in is fine too.

**Extra options on the nav (all optional)**

| Attribute | Default | What it does |
| --- | --- | --- |
| `data-page-color` | `#141416` | Page background |
| `data-start-open` | `true` | `false` starts with no page open |
| `data-remember` | `true` | `false` always starts on the `data-active` tab after a refresh |
| `data-z-index` | `900` | Layer for the pages; the bar sits just above it |

In JavaScript, pass `page: '<h1>…</h1>'` on any item (or `pageColor`, `startOpen`, `remember`, `zIndex` as options).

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

`nav.enter()` replay the intro · `nav.select(i)` select pill i · `nav.openPage(i)` · `nav.closePage()` · `nav.reset()` hide it · `nav.destroy()` · `MBBBNav.init()` set up any `data-mbbb-nav` added after page load

## Pinning a version

`@main` always gets the latest, and the CDN can take up to 12 hours to pick up changes. To lock a project to today's version, swap `@main` for a commit id, for example `@abc1234`.
