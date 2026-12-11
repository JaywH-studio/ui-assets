# ui-assets

Reusable UI pieces I can plug into any project. Each asset is one file with no dependencies.

| Asset | What it does |
| --- | --- |
| [bubble-button-bounce](bubble-button-bounce/) | A circle shoots up, bounces and settles into a pill-shaped bar (2s) |
| [mbbb-pill-circle](mbbb-pill-circle/) | MBBB pill+circle: a ball bounces in and splits into a progress-dot pill and a play/pause circle (2s) |
| [mbbb-pills-cards](mbbb-pills-cards/) | MBBB pills+cards: a row of chips bounces in; each chip opens a card, with a swipeable card carousel |
| [mbbb-nav](mbbb-nav/) | MBBB nav: a bottom navigation bar; a ball bounces in and eases apart into separate pills. Optional full-screen pages that grow out of the pills |

## Using an asset from the CDN

Any file in this repo can be loaded straight from jsDelivr, with no copying:

```html
<script src="https://cdn.jsdelivr.net/gh/JaywH-studio/ui-assets@main/bubble-button-bounce/bubble-button-bounce.js"></script>
```

## Using an asset with npm (React, Base44, Vite…)

```bash
npm install github:JaywH-studio/ui-assets
```

```js
import MBBBPillsCards from 'ui-assets/pills-cards';
import MBBBPillCircle from 'ui-assets/pill-circle';
import MBBBNav from 'ui-assets/nav';
```

Each asset's folder has its own README with copy-paste setup.

## Claude skills

| Skill | What it does |
| --- | --- |
| [apple-design](skills/apple-design/) | Say "apply the Apple rules" or "make this Apple" and Claude applies Apple's Human Interface Guidelines, Liquid Glass and haptics rules to your project or idea |

To use it in Claude Code, copy `skills/apple-design/` into `~/.claude/skills/` (or your project's `.claude/skills/`). In claude.ai, upload the folder as a skill.

Repo: https://github.com/JaywH-studio/ui-assets
