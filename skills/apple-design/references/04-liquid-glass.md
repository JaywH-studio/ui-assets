# Liquid Glass: how it works, the rules, and how to build it

Sources: HIG Materials + Color; "Adopting Liquid Glass" and "Applying Liquid Glass to custom views" (developer docs); Landmarks sample; WWDC25 *Meet Liquid Glass* (219), *Get to know the new design system* (356), *Build a SwiftUI / UIKit / AppKit app with the new design* (323/284/310); WWDC26 *What's new in SwiftUI* (269), *Modernize your UIKit app* (278), *Modernize your AppKit app* (289); Meet with Apple showcases (208, 254).

## 1. What it is

A "digital meta-material" that **bends and concentrates light (lensing)** instead of scattering it like old blur materials, and **moves like a lightweight liquid**. Visuals and motion were designed as one. It forms a **separate functional layer** for controls and navigation that floats above content. Goal: be clear, defer to content, stay legible.

How it's built (layers that adapt continuously to what's behind):
- **Lensing/refraction** defines the edge and shape without an opaque fill; objects *materialize* by ramping lensing, never a plain fade.
- **Highlights** from virtual light sources respond to geometry; move on interaction (lock/unlock) and with device motion.
- **Shadow** opacity increases over text, decreases over plain light backgrounds, to keep separation.
- **Tint and dynamic range** shift to keep labels legible; small elements **flip light/dark** based on content behind; symbols on them flip too.
- **Interaction**: illuminates from within, starting under the fingertip, spreading to nearby glass; gel-like flex, scale, bounce, shimmer.
- **Size-aware**: larger glass (menus, sidebars) simulates thicker material: deeper shadows, stronger lensing, softer light scatter, more opaque; does **not** flip light/dark (too distracting at that size). Ambient color from nearby content spills onto sidebars and into their shadows.
- **Focus-aware**: an inactive window's glass recedes (Mac, iPad). WWDC26: iPad windows dim icons/text when inactive (`appearsActive`).
- Morphing: controls shape-shift between app states, keeping "one floating plane"; menus pop open from their button; sheets, popovers, alerts, dialogs morph out of the control that presents them.

## 2. The core rules (review checklist)

1. **Glass is for the navigation/control layer only.** Never on content (lists, table views, cards, app backgrounds). Use standard materials in the content layer. Exception: transient interactive parts (slider knob, toggle thumb) lift into glass *while touched*.
2. **Never glass on glass.** Things placed on glass use fills, transparency, vibrancy (thin overlay that's part of the material). Don't apply glass to both a parent and its children. Remove floating glass buttons when a glass sheet expands over them (Maps).
3. **Use sparingly.** Limit custom glass to the most important functional elements; it's GPU-costly; avoid in high-frequency areas (list cells, constant animations).
4. **Two variants, never mixed:**
   - **Regular** (default, ~all cases): fully adaptive, legible over anything, any size, anything can go on top.
   - **Clear**: permanently more transparent, *no adaptive behavior*. Use only when ALL three hold: (a) over media-rich content, (b) a dimming layer won't hurt the content, (c) content on top is bold and bright. Add a **~35% dark dimming layer** over bright content (localized dimming for small elements). Skip dimming if content is dark or AVKit controls already dim.
5. **Color sparingly.** Glass has no color of its own. Tint only primary actions/status (e.g. a red "View Bag" in a food app; system Done = accent-tinted checkmark). If everything is tinted, nothing stands out; put brand color in the **content layer** instead. Tint the **background** for emphasis, not just the symbol. Use the built-in tint (generates a tone range mapped to the brightness beneath, like stained glass); **never a solid opaque fill** on a glass button. Prefer monochrome bar icons over colorful content. Custom colors need light, dark, and increased-contrast variants.
6. **Separate content from glass at rest.** In steady states (launch, scroll top), avoid content intersecting glass; reposition or scale content. Controls sit on a system material or scroll edge effect, never directly on raw content.
7. **Remove custom bar/sheet backgrounds.** Delete `UIBarAppearance`/`backgroundColor` on nav bars and toolbars, `presentationBackground` on sheets, `NSVisualEffectView` sidebar materials, custom popover effect views, extra borders/backgrounds you added for button weight. **Hierarchy now comes from layout and grouping, not decoration.**
8. **Concentricity.** Shapes nest around a shared center. Three shape types: **fixed** (constant radius), **capsule** (radius = height/2), **concentric** (radius = parent radius − padding). Watch for "pinched" or "flared" corners in nested containers (artwork in a card). Near phone screen edges use a capsule with extra margin; on iPad/Mac use a concentric shape aligned to the window. Components that live both nested and standalone: concentric with a **fallback radius**.
9. **Capsules for touch.** Capsule geometry runs through sliders, switches, bars, buttons, grouped table corners. On macOS mini/small/medium controls stay rounded rectangles (density); large and the new **X-Large** are capsules. Use X-Large for the primary reason people open the app.
10. **Scroll edge effects, not dividers.** Soft (default, iOS/iPadOS; fades+blurs content under glass) or hard (mostly macOS; more opaque; for pinned column headers, interactive text, controls without backgrounds). One per view; never stack/mix; in split views each pane may have one, same height. Only where floating UI exists; it's not decoration or a darkening overlay. WWDC26 (iOS/macOS 27): `.automatic` now has its own visuals (macOS resolves to hard when free-floating text like a window title is present); revisit any override, especially `.soft`.
11. **Legibility & accessibility are automatic with system glass:** Reduce Transparency → frostier; Increase Contrast → mostly black/white with contrasting border; Reduce Motion → less intense, no elasticity. Users can also pick a preferred glass look; WWDC26 adds a system **Liquid Glass slider** that adjusts its tint. Always test custom elements with all of these.
12. **Accessibility labels for every icon**, since bars favor symbols over text.

## 3. Structure and navigation rules

- Clear navigation hierarchy that is distinct from content. Tab bar + sidebar are one navigational concept that scales with canvas size (`.sidebarAdaptable` / `UITabBarController.Mode.tabSidebar`). iOS 27: iPhone apps may opt into a sidebar (`sidebar.preferredPlacement = .sidebar`; check `isAvailable`).
- **Tab bar** floats; optionally minimizes on scroll (`.tabBarMinimizeBehavior(.onScrollDown)`). Accessory above it for persistent features only (mini player via `tabViewBottomAccessory`, read `tabViewBottomAccessoryPlacement` to show a compact inline version). Never put screen-specific actions (Checkout) in the accessory.
- **Search**: dedicated Search tab at the trailing end (`Tab(role: .search)` / `UISearchTab`); or search in the toolbar (bottom on iPhone, top-trailing on iPad/Mac); `.searchToolbarBehavior(.minimize)` if search is secondary. iOS 27: `Tab(role: .prominent)` for a distinguished trailing tab (e.g. Cart), always visible even when the tab bar collapses.
- **Toolbars**: items auto-group onto shared glass. Group by function and frequency; separate groups with `ToolbarSpacer(.fixed)` / `UIBarButtonItem.fixedSpace`; `ToolbarSpacer(.flexible)` to push apart. Don't group a text button with a symbol ("Select" + share looks like one button); text buttons get their own capsule; don't mix text and icons in one shared background. Primary action (Done) is separate and tinted. Crowded bar = remove things, move secondary actions into a More menu. `.sharedBackgroundVisibility(.hidden)` for an avatar. `.badge()` on items. Non-interactive toolbar items (titles, status) must not look like buttons: `isBordered = false` (AppKit). Hide the whole item, not the view inside it.
- iOS 27 toolbar overflow: `.visibilityPriority(.high)` on key groups, `ToolbarOverflowMenu { }` for rare actions, `.topBarPinnedTrailing` for always-visible Share; `.toolbarMinimizeBehavior(.onScrollDown, for: .navigationBar)`.
- **Sheets**: partial sheets inset with glass; at full height become opaque and anchor to edges. Check content near rounder corners. Morph from source button (`matchedTransitionSource` + `.navigationTransition(.zoom(...))`; UIKit `preferredTransition = .zoom { barButtonItem }`). Modal interruptions = glass + dimming layer; parallel tasks = glass without dimming.
- **Action sheets** spring from the source control (set `sourceItem`/`sourceView` on every device). Inline action sheets have no Cancel button (tap outside).
- **Menus**: icons on the leading edge in one column per section; standard selectors give standard icons; use one symbol to introduce a group of related actions, don't repeat/tweak icons. Top context-menu actions should match swipe actions. iOS 27: menu images may be hidden in menu bars; `preferredImageVisibility` to force.
- **Sidebars/inspectors**: sidebar floats as inset glass; inspector is edge-to-edge glass beside content. Let content flow under the sidebar: `backgroundExtensionEffect()` / `UIBackgroundExtensionView` / `NSBackgroundExtensionView` (mirrors + blurs hero art so nothing is clipped; keep text/controls as siblings above it). Horizontal scroll views extend under the sidebar by default.
- **Windows**: rounder corners (Mac toolbar windows larger radius); support arbitrary sizes and continuous resizing; use split views for fluid column reflow; respect safe areas and layout regions (`NSView.LayoutRegion` with corner adaptation).
- **Lists/forms**: larger rows/padding, rounder sections, **title-style capitalization in section headers** (no more ALL CAPS). Use grouped `Form`.
- **Navigation** transitions are interruptible; content-area back-swipe everywhere (custom gestures must coordinate with `interactiveContentPopGestureRecognizer`).
- **Controls**: capsule bordered buttons by default; slightly taller Mac controls (don't hard-code heights; `controlSize`, `prefersCompactControlSizeMetrics` for dense inspectors); sliders gain tick marks, `neutralValue`, momentum/stretch, thumbless style; macOS `tintProminence` (none/secondary/primary) e.g. destructive red at secondary.
- **App icons**: layered (foreground/middle/background), simple filled overlapping semi-transparent shapes; system applies reflection, refraction, shadow, blur, highlights; light/dark/clear/tinted variants; build in Icon Composer. (See 07-icons-images-branding.md.)
- watchOS: adopt standard toolbar APIs/button styles (watchOS 10). tvOS: glass appears on focus; use standard focus APIs; Apple TV 4K 2nd gen+.
- Opt-out escape hatch: `UIDesignRequiresCompatibility` Info.plist key (temporary; plan to adopt).

## 4. Code: SwiftUI

```swift
// System styles first
Button("Get Started") { }.buttonStyle(.glassProminent)   // tinted with accent
Button("Learn More")  { }.buttonStyle(.glass)

// Custom glass (default: .regular in a Capsule)
Label("Desert", systemImage: "sun.max.fill").padding()
    .glassEffect()                                   // capsule
    .glassEffect(in: .rect(cornerRadius: 16))        // larger components
    .glassEffect(.regular.tint(.green))              // meaning only, not decoration
    .glassEffect(.regular.interactive())             // custom controls: scale/bounce/shimmer
// .clear variant only over media; add ~35% dimming if media is bright
// Apply .glassEffect AFTER other appearance modifiers.

// Multiple glass elements: ALWAYS a container (glass can't sample glass; perf; shared adaptation)
@Namespace var ns
GlassEffectContainer(spacing: 40) {           // larger spacing = shapes merge sooner
    HStack(spacing: 40) {
        Image(systemName: "pencil").frame(width: 80, height: 80)
            .glassEffect().glassEffectID("pencil", in: ns)
        if isExpanded {
            Image(systemName: "eraser.fill").frame(width: 80, height: 80)
                .glassEffect().glassEffectID("eraser", in: ns)
        }
    }
}
// Toggle with withAnimation { isExpanded.toggle() } to morph.
// .glassEffectUnion(id:namespace:) merges several views into one shape at rest.
// .glassEffectTransition(.matchedGeometry) (default within spacing) or .materialize (farther apart).

// Concentric shapes
CustomControl().background(.tint, in: .rect(corner: .containerConcentric))
// ConcentricRectangle, .rect(corners:isUniform:)

// Custom bar with scroll edge effect
.safeAreaBar(edge: .bottom) { MyButtons() }
.scrollEdgeEffectStyle(.hard, for: .top)

// Structure
TabView { ...; Tab(role: .search) { NavigationStack { SearchView() } } }
    .searchable(text: $q)
    .tabBarMinimizeBehavior(.onScrollDown)
    .tabViewBottomAccessory { MiniPlayer() }
NavigationSplitView { Sidebar() } detail: { Detail() }
    .inspector(isPresented: $show) { Inspector() }
Image(hero).resizable().aspectRatio(contentMode: .fill).backgroundExtensionEffect()
.toolbar {
    ToolbarItem { ShareLink(item: url) }
    ToolbarSpacer(.fixed)
    ToolbarItemGroup { FavoriteButton(); CollectionsButton() }
    ToolbarItem { ProfileButton() }.sharedBackgroundVisibility(.hidden)
}
Slider(value: $speed, in: 0.5...2, step: 0.25, neutralValue: 1.0)
```

## 5. Code: UIKit

```swift
button.configuration = .glass()            // also .prominentGlass(), .clearGlass(), .prominentClearGlass()

let effectView = UIVisualEffectView()
let glass = UIGlassEffect()                 // glass.tintColor = .systemBlue; glass.isInteractive = true
UIView.animate { effectView.effect = glass } // materialize; set effect = nil to dematerialize (never animate alpha)
effectView.cornerConfiguration = .containerRelative()  // or .fixed(8); capsule by default
effectView.contentView.addSubview(label)    // content goes in contentView -> automatic vibrancy

let container = UIVisualEffectView(effect: UIGlassContainerEffect()) // .spacing = 20
container.contentView.addSubview(view1); container.contentView.addSubview(view2)

tabBarController.tabBarMinimizeBehavior = .onScrollDown
tabBarController.bottomAccessory = UITabAccessory(contentView: nowPlaying) // observe tabAccessoryEnvironment trait
navigationItem.subtitle = "49 Unread"; navigationItem.largeSubtitleView = filterButton
flag.tintColor = .systemOrange; flag.style = .prominent       // prominent tints background
let flex = UIBarButtonItem.flexibleSpace(); flex.hidesSharedBackground = false
let i = UIScrollEdgeElementContainerInteraction(); i.scrollView = sv; i.edge = .bottom; buttons.addInteraction(i)
scrollView.topEdgeEffect.style = .hard
vc.preferredTransition = .zoom { _ in folderBarButtonItem }
alert.popoverPresentationController?.sourceItem = barButtonItem
navigationItem.searchBarPlacementAllowsExternalIntegration = true
slider.trackConfiguration = .init(allowsTickValuesOnly: true, neutralValue: 0.2, numberOfTicks: 5); slider.sliderStyle = .thumbless
// iOS 27: tabBarController.prominentTabIdentifier; barMinimizationSafeAreaAdjustment = .never if you manage insets
```

## 6. Code: AppKit

```swift
let glass = NSGlassEffectView(); glass.contentView = myView  // content INSIDE, not a sibling behind
glass.cornerRadius = 999; glass.tintColor = ...
let container = NSGlassEffectContainerView(); container.contentView = stack // .spacing
button.bezelStyle = .glass; button.bezelColor = .systemBlue; button.borderShape = .capsule
button.tintProminence = .secondary
toolbarItem.isBordered = false            // non-interactive items
toolbarItem.style = .prominent; toolbarItem.backgroundTintColor = .systemGreen
toolbarItem.badge = NSItemBadge.count(4)  // .text("New"), .indicator
splitViewItem.automaticallyAdjustsSafeAreaInsets = true   // content under floating sidebar
let guide = layoutGuide(for: .safeArea(cornerAdaptation: .horizontal))
view.prefersCompactControlSizeMetrics = true
// macOS 27: interactive glass bounce on click (controls only); override cornerConfiguration -> .containerConcentric
```

## 7. Recreating the look on the web (React/HTML/CSS) — approximation, not Apple's material

The real material is native-only. For web prototypes, keep the *rules* above and approximate the *look*:

```css
:root { --glass-tint: rgb(255 255 255 / .18); --glass-stroke: rgb(255 255 255 / .45); }
@media (prefers-color-scheme: dark) { :root { --glass-tint: rgb(30 30 32 / .30); --glass-stroke: rgb(255 255 255 / .18); } }
.glass {
  background: var(--glass-tint);
  backdrop-filter: blur(14px) saturate(180%);
  -webkit-backdrop-filter: blur(14px) saturate(180%);
  border-radius: 9999px;                        /* capsule; concentric = parentRadius - padding */
  box-shadow: inset 0 1px 0 var(--glass-stroke),  /* specular top highlight */
              inset 0 -1px 0 rgb(0 0 0 / .06),
              0 8px 24px rgb(0 0 0 / .12);       /* stronger over text, lighter over plain bg */
}
.glass:active { transform: scale(1.04); transition: transform .25s cubic-bezier(.3,1.4,.5,1); } /* gel bounce */
@media (prefers-reduced-transparency: reduce) { .glass { background: rgb(245 245 247 / .94); backdrop-filter: none; } }
@media (prefers-contrast: more) { .glass { background: Canvas; border: 1px solid CanvasText; } }
@media (prefers-reduced-motion: reduce) { .glass:active { transform: none; } }
```
- Refraction/lensing: optional SVG `feDisplacementMap` filter via `backdrop-filter: url(#lens)` (Chromium only; fall back to blur).
- Keep glass to nav bars, tab bars, floating buttons, sheets; never cards/lists. One glass element per stack (no glass on glass). Scroll edge effect ≈ a `mask-image: linear-gradient(...)` + blur strip under floating bars, only when content is under them.
- Clear variant ≈ blur 2–4px, tint ~5%, plus a 35% black dimming layer over bright media.
- Morph: animate `border-radius`, `width`, `height` from the trigger button into the menu/popover (FLIP or View Transitions API) instead of fading in from nowhere.


## Seen in the videos (visual patterns)
Rewatched frame by frame; these are the layouts Apple actually shows.
- **Grouping:** related actions share one capsule (Reply + Reply All; reply/folder/trash). The primary action sits alone in its own circle on the opposite side (compose, +). Back sits in its own capsule. In UIKit a `.fixedSpace(0)` splits groups; in SwiftUI use `ToolbarSpacer`.
- **Done / confirm** becomes a tinted (blue) glass circle with a checkmark. Icon-only buttons are circles, never rounded squares; Edit (pencil) and Done (check) are equal-size circles.
- **Tab bar** floats as a capsule at the bottom; search is a separate circle to its right. It minimizes on scroll to a small capsule, and a mini player/accessory slides into the same row. On iPad the tab bar floats at top center and can morph into a sidebar.
- **Sidebars** are floating glass panels inset from the edges. Hero images continue underneath them (`backgroundExtensionEffect` / `UIBackgroundExtensionView` / `NSBackgroundExtensionView`), so the sidebar reads as a layer, not a gray column.
- **Press feedback:** glass lights up from the touch point and scales up slightly. Slider thumbs and toggle knobs turn into magnifying glass droplets while dragged.
- **Clear variant** only over photos/video (media controls over a flower photo: larger primary circle, smaller prev/next). Symbols on clear glass are bold.
- **Tinting** is for emphasis only: one tinted button (blue Done, pink action group). Apple's slide literally says "Use tinting for emphasis".
- **Scroll edge:** headers fade/blur under the title instead of using an opaque bar. Custom bottom button areas get it too (`UIScrollEdgeElementContainerInteraction`, edge `.bottom`). For 2027, prefer `.automatic` over `.soft`/`.hard`.
- **Selection** is drawn as a capsule inside a capsule (sidebar row, tab, segment): concentric shapes.
- **Zoom transition:** a sheet grows out of the toolbar button that opened it.
- **Avatar/profile** button in the toolbar sits without a glass background.
- **Mac/iPad windows:** toolbar wraps around the traffic-light window controls; window corners are larger and concentric, so keep corner buttons inside the corner-adapted safe area.
- Full per-video notes: `../watch-notes/visual-notes.md`.
