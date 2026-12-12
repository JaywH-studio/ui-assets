# Layout, structure, navigation

Sources: HIG Layout; WWDC25 *Design foundations from idea to interface* (359), *Elevate the design of your iPad app* (208), *Get to know the new design system* (356); WWDC26 *Principles of great design* (250).

## The three questions every screen must answer (WWDC25 359)

1. **Where am I?** A toolbar title naming the screen (not a menu, not a branding logo).
2. **What can I do?** Screen-specific actions visible in the toolbar, as recognizable SF Symbols.
3. **Where can I go from here?** Clear navigation (tab bar, back button, disclosure).

If the answer only appears at the bottom of the screen or after scrolling, the structure has failed.

## Information architecture process

1. List everything the app does (features, flows, nice-to-haves).
2. Imagine real use: when, where, routine, what helps vs. gets in the way.
3. Remove non-essentials, rename unclear things, group what belongs together. "If you don't have clarity on what's essential, you can't communicate it in the app."

## Navigation rules

- **Tab bar = navigation, never actions.** No "Add" tab; put Add inside the section where it's used (toolbar). Each extra tab = another decision; merge tabs that are just sub-views (Crates → Records). Labels direct and literal; icons from SF Symbols.
- iPad: sidebar for many sub-views/deep content (Mail flattens hierarchy); tab bar is compact and can morph into a sidebar. **Not sure? start with a tab bar.** Layout changes on resize must be **non-destructive** and revert when possible. Wrap the toolbar around window controls (don't rely on compatibility safe area). Open each document in **its own window** with a descriptive window name.
- Toolbar holds title + screen-specific actions + back button.
- **Progressive disclosure**: show a few items with a disclosure control ("See All") to reveal the rest; the next screen arranges content the same way so it feels like an expansion.
- Menus (iPad/Mac menu bar): populate every relevant action; order by **frequency, not alphabet**; group into sections; submenus for secondary; give each item a symbol matching the app; keyboard shortcuts for common actions; View menu gets tabs + sidebar toggle; **never hide menus or items by context: dim them** (spatial memory).
- iPad pointer: glass hover platter highlights; no magnetism; test custom hover.

## Content presentation

- Separate mixed content types into titled sections.
- **List** for structured, text-heavy, scannable info (less vertical space, handles long text). **Collection/grid** for many visual items (photos, products), consistent spacing, little text.
- Grid wrong for two items with long titles; use a list.
- Organize large sets by **time** (recents, continue watching, seasonal), **progress** (drafts, in-progress), **patterns** (related, genre). Reduces choice overload, feels anticipatory.
- Use Apple Design Resources templates rather than designing components from scratch.

## Visual hierarchy

- **Squint test**: where does your eye go first? It must be the most important thing. Make it larger/higher contrast; demote heavy, colorful but secondary elements.
- Order by importance in reading order: top and leading side first.
- Align to aid scanning; **indent to show subordination**; group with negative space, containers, or separators.
- **Differentiate controls from content** with Liquid Glass + scroll edge effect, not solid/semi-opaque bars. Extend full-screen backgrounds under sidebars, toolbars, tab bars; use background extension effect if a sidebar would cover the important part of an image.
- Text over images: add a subtle gradient or blur behind text for legibility.
- Build a cohesive visual style: small palette with rules (e.g. 4 brand colors + shapes), a distinct display font for group titles; but use **semantic system colors** for text, backgrounds, icons; accent color only on buttons/controls/selection.

## Adaptability

Handle: compact/regular size classes (horizontal & vertical), screen sizes, orientations/aspect ratios, Dynamic Island, external displays, Display Zoom, resizable windows (iPad, Mac, iPhone Mirroring, iPhone apps fully resizable in iOS 27), Dynamic Type, RTL, locale formatting and text length.

- **Lay out by size class, never by device idiom or orientation.** Consider every combination.
- **Same functionality at every size**; only the amount visible changes (tab bar → sidebar; overflow items exposed in wider layouts). Keep layout recognizable to the platform.
- Respect safe areas, layout margins, readable-width guides.
- **Dynamic Type**: horizontal stacks may need to become vertical; rows grow; single-line rows wrap; never crop or overlap text. Test smallest and largest sizes and long localizations (Xcode Device Hub).
- Background art: never distort aspect ratio; scale to fill; art may need to extend beyond the usual visible area for very wide/tall windows.
- Even orientation-locked games must resize well.

## Platform specifics

- **macOS**: don't put controls or critical info at the bottom of a window (often off-screen); avoid content behind the camera housing.
- **tvOS**: safe area inset **60 pt top/bottom, 80 pt sides**; padding so focused (enlarged) items don't overlap; grids with 40 pt horizontal spacing and ≥100 pt vertical: 2 col 860 pt, 3 col 560, 4 col 410, 5 col 320, 6 col 260, 7 col 217, 8 col 184, 9 col 160 unfocused width; extra space for titled rows; symmetric partially-hidden edge items.
- **visionOS**: support resizing (min/max only to prevent overlap, not to block resizing); center content at large sizes; 3D in windows sparingly and inset; supplemental content in an adjacent window, not an ornament; button centers ≥ **60 pt** apart.
- **watchOS**: ≤3 glyph buttons or ≤2 text buttons per row; full-width text buttons preferred; autorotate views meant to be shown to others (QR codes, images).

## Web translation

Size classes ≈ container queries / breakpoints on available width (not user agent). Safe areas ≈ `env(safe-area-inset-*)` with `viewport-fit=cover`. Dynamic Type ≈ rem-based type that respects browser text size, and layouts that reflow at 200% zoom. Bottom tab bar on mobile, sidebar ≥ ~768px wide, same destinations in both.


## Seen in the videos
- **Before/after (WWDC25 Design foundations):** a 5-tab bar with "Add" in it was cut to 3 tabs (Records, Swaps, Saves); Add moved to a + in the top-right toolbar. Tabs are places, actions are buttons.
- **Screen anatomy:** navigation control (back) top-left, actions (+, more) top-right as glass items, large plain title with an optional subtitle ("6 Groups • 20 Records", "49 Unread").
- **Collections:** horizontal shelves with a section header and a one-line description; a featured card ("Today's Pick") at the top.
- **Shopping-style layout:** full-width primary button ("Add to cart") floats above the tab bar while content scrolls behind; quantity as a small capsule stepper.
- **iPad:** content keeps full width under a floating top tab bar; in a narrow window the layout collapses to one floating card. Every toolbar command is mirrored in the menu bar, including ones without shortcuts.
- **iPhone landscape (2027):** the tab bar can become a sidebar. Never use device idiom for layout (iPad and iPhone Mirroring may report `.phone`); use size classes or bounds.
- **Content backswipe:** the whole content area swipes back, so avoid horizontal gestures that conflict.
- **Search placement** (WWDC26): bottom glass bar for lists you search often (Mail); a circle at top right when secondary (Stocks); a dedicated tab for discovery (TV); a scoped field under the title for one list (Albums); trailing toolbar field on Mac. While active: field at top, (x) cancel circle, scope control, suggestions with typed text bold and completion gray, tokens for filters.
