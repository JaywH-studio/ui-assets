# Typography and SF Symbols

Sources: HIG Typography, SF Symbols; WWDC25 *What's new in SF Symbols 7* (337), *Design foundations* (359), *Get to know the new design system* (356).

## Typography rules

- **Default/min sizes**: iOS/iPadOS 17/11 pt, macOS 13/10, tvOS 29/23, visionOS 17/12, watchOS 16/12. Thin custom fonts → go larger.
- **Avoid Ultralight, Thin, Light** weights, especially small. Prefer Regular, Medium, Semibold, Bold.
- Hierarchy via **weight, size, color**; keep it intact when text size changes.
- **Minimize typefaces** (one family, maybe one display/brand face for titles).
- On larger text sizes, prioritize what people want to read (body, dialog), not chrome (tab titles, transient damage numbers).
- The new design: typography is **bolder and left-aligned** in key moments (alerts, onboarding).
- **System fonts**: SF (Pro, Compact on watch, Arabic, Armenian, Georgian, Hebrew, Mono; Rounded variants; Condensed/Expanded widths) and New York (serif). Variable with **dynamic optical sizes**; don't embed system fonts, use `Font.Design.default/.serif/.rounded/.monospaced`. SF Symbols weight-match SF text.
- **Use built-in text styles** (they bring Dynamic Type and Bold Text). Modify with symbolic traits (bold, loose/tight leading). Loose leading for wide/long passages; tight leading in height-constrained rows but **never for 3+ lines**.
- Custom fonts must implement Dynamic Type scaling and Bold Text (`Font.custom(_:size:relativeTo:)`, `UIFontMetrics`).
- **Dynamic Type layout**: everything must adapt up to AX5 (body 53 pt). Scale meaningful icons with text (SF Symbols do). Minimize truncation (`numberOfLines = 0`); don't truncate in scroll views unless there's a detail view. At accessibility sizes switch inline layouts to **stacked** (text above secondary items) and reduce columns (`isAccessibilityCategory`). Keep primary elements at top.
- macOS has no Dynamic Type; use dynamic font variants for control-matching text (`NSFont.controlContentFont`, `labelFont`, `menuFont`, `messageFont`, `toolTipsFont`, `userFont`, etc.).
- visionOS: bolder body/title, Extra Large Title 1/2; prefer 2D text; white text default; bold (not shadows) for text without a background; billboard spatial labels.
- watchOS: SF Compact; complications use SF Compact Rounded.
- Mockups: system font tracking changes per size; set tracking in design tools.

### iOS/iPadOS text styles at default "Large" size (pt: size/leading, weight)

| Style | Size/Leading | Weight (emphasized) |
|---|---|---|
| Large Title | 34/41 | Regular (Bold) |
| Title 1 | 28/34 | Regular (Bold) |
| Title 2 | 22/28 | Regular (Bold) |
| Title 3 | 20/25 | Regular (Semibold) |
| Headline | 17/22 | Semibold (Semibold) |
| Body | 17/22 | Regular (Semibold) |
| Callout | 16/21 | Regular (Semibold) |
| Subhead | 15/20 | Regular (Semibold) |
| Footnote | 13/18 | Regular (Semibold) |
| Caption 1 | 12/16 | Regular (Semibold) |
| Caption 2 | 11/13 | Regular (Semibold) |

Body across sizes: xSmall 14, Small 15, Medium 16, **Large 17 (default)**, xLarge 19, xxLarge 21, xxxLarge 23, AX1 28, AX2 33, AX3 40, AX4 47, AX5 53. (Large Title runs 31 → 60.)

### macOS text styles (size/line height)
Large Title 26/32, Title 1 22/26, Title 2 17/22, Title 3 15/20, Headline 13/16 **Bold**, Body 13/16, Callout 12/15, Subheadline 11/14, Footnote 10/13, Caption 1 10/13, Caption 2 10/13 Medium.

### tvOS text styles
Title 1 76/96, Title 2 57/66, Title 3 48/56, Headline 38/46, Subtitle 1 38/46, Callout 31/38, Body 29/36, Caption 1 25/32, Caption 2 23/30 (mostly Medium weight).

### watchOS (Large, 40–42 mm default)
Large Title 36, Title 1 34, Title 2 28, Title 3 19, Headline/Body 16, Caption 1 15, Caption 2 14, Footnotes 13/12 (approx.). Watch also has Footnote 1/2 styles.

### SF Pro tracking (iOS) for mockups, size → tracking (em ×1000 / pt)
11 → +6/+0.06, 12 → 0, 13 → −6/−0.08, 15 → −16/−0.23, 17 → −26/−0.43, 20 → −23/−0.45, 22 → −12/−0.26, 28 → +14/+0.38, 34 → +12/+0.40, 48 → +8/+0.35, 80+ → 0.

### Web translation
`font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", system-ui, sans-serif;` (`ui-serif` for New York, `ui-rounded` for SF Rounded, `ui-monospace` for SF Mono). On Apple devices, `font: -apple-system-body` / `-apple-system-headline` etc. give Dynamic Type sizes in Safari. Use rem units; base 17px body on mobile; never below 11px; letter-spacing negative around 15–22px (e.g. `-0.022em` at 17px).

## SF Symbols rules

- Use symbols for concepts/objects in toolbars, tab bars, menus, inline in text. Never in app icons, logos, or trademarks; don't customize Apple-product symbols.
- **Rendering modes**: monochrome (one color), hierarchical (one color, layered opacity: use for depth), palette (one color per layer), multicolor (intrinsic meaning colors: green leaf, red trash.slash). Use system colors so modes adapt. Verify the mode at each size/background. Bars use monochrome in the new design; tint only to convey meaning.
- **Gradients** (SF Symbols 7): linear gradient from one color; best at large sizes, for depth/dimension.
- **Variable color / variable draw**: communicate change over time (volume, signal, progress), never depth.
- **Weights** (9, ultralight → black) match SF text weights; **scales** small/medium/large relative to cap height to adjust emphasis without breaking weight matching.
- **Variants**: outline (default; toolbars, lists, next to text), fill (emphasis: iOS tab bars, swipe actions, selection), slash (unavailable), enclosed (legibility at small sizes). Containers often choose automatically. Language/script variants localize automatically.
- **Animations** (use judiciously, each with a clear purpose and matching app tone):
  - Appear / Disappear; **Bounce** (action happened/needed; returns); **Scale** (persists; selection); **Pulse** (opacity; ongoing activity); **Variable color** (progress, connecting, playback; cumulative/iterative; open vs closed loop); **Replace** (down-up = state change, up-up = forward progress, off-up = emphasize next state); **Magic Replace** (default; related shapes, slashes/badges/enclosures; now with Draw); **Wiggle** (call attention to an overlooked change/CTA, directional emphasis); **Breathe** (opacity + size; ongoing recording); **Rotate** (in progress; by layer, e.g. fan blades); **Draw On / Draw Off** (SF Symbols 7: handwriting-like; by layer, whole symbol, or individually; progress such as downloads; draws in script direction).
- **Custom symbols**: start from an exported template of a similar symbol; match detail, optical weight, alignment, perspective; simple, recognizable, inclusive, directly related. Annotate layers (hierarchy/colors, draw guide points, attachments for arrowheads drawn as separate paths). Draw whole shapes with erase layers instead of cutouts so animations work. Negative side margins for badged symbols. Use the component library for enclosures/badges instead of baking them in. Provide accessibility labels. Never replicate Apple products.
- One symbol per concept, used consistently across devices. If no clear symbol exists (Select, Edit), use a text label. For related actions (several copy variants), one symbol introduces the group, text differentiates.

### Web translation
Apple licensing restricts SF Symbols to Apple-platform UIs and mockups; on the web use a similar outline icon set (e.g. Lucide, Phosphor, Heroicons) at a consistent stroke weight matched to text weight, `aria-label` on icon-only buttons, filled variant for selected tab.


## Seen in the videos (SF Symbols 7)
- Draw animations follow the stroke: an arrow's head and shaft draw as one continuous motion; signatures draw stroke by stroke ("Individually"); RTL symbols draw right to left.
- Custom symbols need guide points: start/end for lines, extra points for curves, multiple start/end for parallel strokes, an attachment guide for arrowheads that ride a path, same start/end for circles. Set them at Ultralight, Regular and Black.
- Variable Draw fills a symbol by value (thermometer level). Combine with Gradients rendering.
- Game controller prompts use SF Symbols glyphs (A/B/X/Y, L1/R1, sticks) so they match the connected controller.
