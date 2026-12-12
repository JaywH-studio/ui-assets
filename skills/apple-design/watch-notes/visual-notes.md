# Visual notes from rewatching WWDC videos (watch skill, frames + timed transcript cues)

## wwdc2025-219 Meet Liquid Glass
- Media controls over a photo: three clear-glass circles; the primary (pause) is larger, prev/next smaller; content shows through with lensing at the rims.
- Press feedback: glass lights up from the touch point outward (glow under the finger), and the control scales up slightly.
- Mac toolbar: Back sits in its own capsule; related actions (Reply, Reply All) share one capsule; window controls sit inline at the leading edge.
- iPhone bottom toolbar: related actions (reply, folder, trash) grouped in one capsule on the left; primary action (compose) is a separate circle on the right.
- Scroll edge effect: a photo header fades/blurs under the title bar, so the title stays legible without an opaque bar.
- Tinting for emphasis: one tinted glass button (solid hue that still picks up the colors behind it); slide literally says "Use tinting for emphasis".
- Clear variant used only over media (photo, flower), with bold white/dark symbols; slide: "Clear: media-rich, dimming layer".
- Lock screen 9:41 numerals rendered in glass over wallpaper.

## meet-with-apple-201 (Liquid Glass / OS 26 day talk, ~1h35)
- Glass toolbar capsule over a blue/yellow gradient: back, add, and circle actions share one pill; the color behind visibly bends at the pill's edges (lensing).
- "Tinted glass" slide: the whole action capsule tinted pink (bookmark, reload, more), still translucent over the grid photo.
- Live demo of a controls palette (toggle, slider, stepper +, gradient slider) in glass: slider thumbs and toggle knobs turn into glass droplets while dragged.
- Code shown: GlassEffectContainer > VStack(spacing: 16) > ForEach(badges) + BadgeToggle, the pattern for expanding a stack of glass badges from one toggle.
- Search tab demo: TabView with Tab(role: .search) wrapping a NavigationStack, plus .searchable; the search field lands at the bottom on iPhone.
- Most of the session is stage footage; transcript already covers the rest.

## meet-with-apple-208 (design day, ~1h45)
- Mostly stage and panel footage. Visible slides: an app's information architecture tree (screens as boxes, nested), "Take bigger bolder bets", a list of brand levers "Voice, Tone, User Customization, Theming, Expressivity", and "Simplified layout, easier to reuse". Nothing visual beyond the transcript.

## meet-with-apple-254 (LTK case study, iOS 26 redesign)
- Stage slides only. Visible: the team's IA tree mapped every screen before redesign; "Design system + Native development" as the two pillars; before/after phone screens with full-bleed photos and floating controls; "The proof is in the numbers". No extra rules beyond transcript.

## wwdc2019-810 Designing audio-haptic experiences
- Envelope diagrams: a sharp sound transient is paired with one haptic transient at the exact onset; the haptic decays much faster than the sound's tail. Sound and haptic do not need equal length.
- "Sound building blocks": a single click sound → one haptic transient; a longer, textured (noisy) sound → two or three haptic transients at its loudest peaks, not one long continuous buzz.
- "Haptic priming" diagram: a short haptic ramp starts a beat before the sound, so the first hit is felt fully. This is how to beat the ghost/primer effect.
- "Contrast—Left": each sound event paired with a double haptic tap (two transients close together); a single tap means the other side. Distinct rhythm, not intensity, carries meaning.
- Real world vs digital world slide: visual + audio + haptic, and in digital you must add synchronization deliberately.
- Apple Pay at a counter and Apple Watch Digital Crown used as the reference examples.

## wwdc2019-223 Expanding the sensory experience with Core Haptics
- "Number of Events" slide: a pattern shown as 4 evenly spaced transient bars; demonstrates that counting taps is a readable signal (like a message count), so keep counts small.
- Haptics and Audio Duality: Haptic Home Button and Digital Crown shown as references of tactile-only "fake" mechanics that feel real because sound and haptic are tuned together.
- Collision demo (game: ball hitting walls): haptic strength is computed from the impact magnitude, then played "fire and forget" with start(atTime: CHHapticTimeImmediate). Rule: map physics values (speed, mass) to intensity/sharpness instead of using one fixed haptic.

## wwdc2019-520 Introducing Core Haptics
- Event types slide: Transient = "think striking; momentary, instantaneous" (hammer icon). Continuous = "think bowing; can be background texture, richer set of knobs" (violin icon).
- Classes: content = CHHapticPattern / CHHapticEvent / CHHapticParameter; playback = CHHapticEngine owns and vends pattern players and advanced pattern players.
- Recommended flow, in order: 1 create content, 2 create engine, 3 create player, 4 start engine, 5 start player, 6 optionally wait for finish.
- Collision code: a transient haptic plus an audioContinuous event whose volume and decayTime scale with the impact, sustained = 0.
- "Dynamic parameter and event parameter interaction" chart: a row of transients followed by a continuous block; a dynamic intensity curve multiplies both, so one control can fade a whole pattern.
- AHAP example: second event at Time 0.5, HapticContinuous, duration 0.25, intensity 0.8, sharpness 0.4.
- HapticSampler sample app (grid of patterns: heartbeats, rumble, etc.) is Apple's playground for feel.

## wwdc2020-10614 Advancements in Game Controllers
- Controller haptics flow diagram: GCController → createEngine(withLocality: .default) → CHHapticEngine driving both handle motors.
- Live rumble pattern: one continuous event (intensity 1, duration ∞) in a looping player; each frame, update() sends a CHHapticDynamicParameter (.hapticIntensityControl, e.g. 0.25 then 0.3) mapped to game state such as engine RPM. Damage hits are separate fire-and-forget transients scaled by damage magnitude.
- Input glyphs use SF Symbols (A/B/X/Y, L1/R1/L2/R2, sticks, d-pad), so on-screen prompts match the connected controller.

## wwdc2021-10278 Practice audio haptic design
- "Harmony: it feels the way it looks and the way it sounds." Demo: ball on a phone screen with HapticIntensity = 0.3 tied to its size/speed.
- AHAP files previewed in Finder Quick Look show intensity and sharpness tracks (e.g. Sparkle.ahap: 21 transients, 1 continuous, 2 parameter curves). Designers can review feel visually without code.
- Shield design spec written as three lines, one per sense: Visual = 500 ms, springy and snappy; Haptic = transformation, significant new state; Audio = gain in energy, feels robust and protected. Then several candidate assets (ShieldTransient.ahap, ShieldContinuous.ahap, ShieldA.wav, ShieldB.wav) are auditioned and the best pair is chosen (a rising continuous ramp + ShieldA.wav).
- Rolling texture: a ball rolling over a dotted background plays a texture haptic; texture density follows the image (Coarse.png ↔ Texture.ahap), and it toggles on tap. Haptic texture should match the visible surface.

## wwdc2022-110340 Design an effective chart
- Marks: for 30 daily values, points showed the pattern but bars were chosen because each day is a discrete total; bars stay thin with tight gaps so 30 fit a phone width.
- Axes: start with no axes, then add a few gridlines (0, 20, 40, 60 at the trailing edge) and only first/last date labels (May 8 … June 6). The "Range" vs "Value" needs decide how many gridlines.
- Final card layout: a bold title "Total Sales" with the big number "1,234 Pancakes" as the headline, then a light gray chart; one bar highlighted with a rounded selection outline on scrub.
- Accessibility label shown on screen: "June 1, 36 pancakes" (succinct, spell entire words, no abbreviations).
- Health app heart rate: range bars (floating min–max capsules) in pink, header "41–204 BPM" with the date range; tapping a list row ("Range 47–186 BPM") highlights matching data and shows MAX/MIN annotations.
- Two-series line chart: legend uses shape plus color (circle = San Francisco, square = Cupertino), and the unselected series dims while the selected one is drawn in bright magenta. Color is never the only cue.

## wwdc2022-110342 Design app experiences with charts
- The chart's key information is written as a sentence above it ("Sales for the past 30 days totaled 1,234 pancakes.") so the takeaway reads before the graphic.
- Chart card + list of supporting facts below (Daily Average 41, Weekday Average 36, Weekend Average 53, Best Sales Day). Details move into rows, not into a cluttered chart.
- Chart variations: same layout reused for different metrics and time spans, each with its own color (green for pancakes 30 days, blue for toppings 12 months) to build a consistent chart system.
- Sales overview screen: a stack of compact chart cards with different headlines ("Most Sold Pancake… Cachapa", "Best Day + Location… Sundays in San Francisco") leading to "View All Sales". Each card answers one question.
- Apple Watch Activity rings shown as the example of a glanceable, iconic chart.

## wwdc2025-208 Elevate the design of your iPad app
- Mail on iPad: a floating glass sidebar (rounded, inset from the screen edges) with a selected row drawn as a rounded glass pill; toolbar actions float at the top of each column, not in a full-width bar.
- Music on iPad: the tab bar sits at the top center as a floating capsule (sidebar toggle, Home, New, Radio, Albums, search) and morphs into a sidebar on demand; content keeps full width beneath it.
- "Wrap your toolbar around window controls": in windowed mode, the toolbar items start after the traffic-light window controls on the leading edge instead of pushing them into a separate strip.
- Windowed iPad: Stage-style overlapping windows with their own toolbars; new menu bar at top (Mail, File, Edit, View, Mailbox, Message, Format, Window, Help) appears when the pointer reaches the top edge. Mirror every toolbar command in the menu bar.
- Corners of windows are concentric with the device's rounded display corner.

## wwdc2025-220 Say hello to the new look of app icons
- Icons are rebuilt as flat layered artwork (e.g. Messages bubble, Mail envelope, Home house) on a soft gradient, with the system adding specular edge highlights, depth and translucency.
- Before/after: old Home icon had stacked hard-edged houses; new one simplifies to fewer, softer layers with a frosted inner glow. Mail moved from a hard white envelope to a frosted translucent envelope with a light-to-dark gradient background (arrow indicates top-light, bottom-darker).
- Weather icon shown in three looks: default (blue), dark (dark background, colored symbol), and tinted (single hue over a wallpaper). Design so the foreground still reads when color is removed.
- System Light and System Dark backgrounds provided as neutral icon canvases.
- Watch icons are circular versions of the same layered artwork.
- Topics: Layering, Translucency, Simplifying, Backgrounds.

## wwdc2025-243 What's new in UIKit
- iPad menu bar callouts: "Supports all menu features" and "Shows commands without shortcuts" (Safari View menu with submenus, checkmarks, toggles). Every command in the app should be reachable from the menu bar, including ones without shortcuts.
- Main menu configured with UIMainMenuSystem.shared.setBuildConfiguration; "Menu bars in storyboards no longer supported; provide alternatives for actions inside menus".
- Badges on bar buttons (folderButton.badge = .count(n)) driven by @Observable models and updateProperties(); animate with UIView.animate(options: .flushUpdates).
- HDR color: UIColor(red:1, green:0, blue:0, alpha:1, linearExposure: 2.5) to accent interfaces beyond SDR white. Use sparingly for emphasis.

## wwdc2025-256 What's new in SwiftUI
- iPad app shown with floating glass sidebar and an inspector-style detail; in a resized window the content collapses into a single floating glass card with a compact toolbar (back, up/down, more) at the top.
- Assistive Access scene: big title "What's New", a simple photo grid, and one large full-width "← Back" button at the bottom. Large targets, one action per screen.
- watchOS Control Center: glass circular controls in a 2-column grid; active one (Wi-Fi) filled blue.
- Drag and drop on Mac: .dragContainer + .dragConfiguration(allowMove: false, allowDelete: true) + .dragPreviewsFormation(.stack) so multiple items stack visually while dragging.
- WebView(url:) embeds web content in SwiftUI; hike detail page shows pill-shaped metadata chips (Difficulty, Distance, Duration, Elevation) under a hero photo.
- Final slide: "Audit your apps for the new design."

## wwdc2025-284 Build a UIKit app with the new design
- Music on iPhone: the tab bar minimizes on scroll into a small capsule, and the mini player (accessory) slides into the same row beside it.
- iPad TV app: hero image extends under the glass sidebar using UIBackgroundExtensionView (content mirrored/blurred behind the sidebar so the sidebar floats over art, not a gray gutter).
- Toolbar grouping: by default bar buttons group into one capsule; inserting .fixedSpace(0) splits them into separate capsules (e.g. Select | share, info, folder, flag | Done). The Done button becomes a tinted blue circle with a checkmark.
- Nav bar titles: large title "Inbox" with a subtitle "49 Unread" under it (navigationItem.subtitle).
- Custom bottom button area (Erase iPhone sheet) gets a scroll edge effect via UIScrollEdgeElementContainerInteraction (edge = .bottom) so text blurs under the buttons.
- "Content backswipe": the whole content area can be swiped to go back, so avoid conflicting horizontal gestures in content.
- Weather app list: search field pinned at the bottom as a glass capsule.
- Neutral sliders: tick marks plus a neutralValue (fill grows from the neutral point, not from the leading edge), with turtle/rabbit icons at the ends.
- Tinted glass on a label (UIGlassEffect.tintColor = .systemBlue) animated in UIView.animate.

## wwdc2025-310 Build an AppKit app with the new design
- Mac windows with floating glass sidebars inset from the window edge; toolbar items float as glass groups.
- Toolbar item groups: NSToolbarItemGroup for related view-mode buttons; spacer items create separation between groups.
- Toolbar badges: NSItemBadge.count(4) red number, .text("New") red pill, .indicator small red dot.
- Content under the sidebar: NSBackgroundExtensionView extends content beyond the safe area with a visual effect.
- Window corner radius is larger and concentric; buttons near the corner should use layoutGuide(for: .safeArea(cornerAdaptation: .horizontal)) so a "New Folder" button doesn't collide with the rounded corner.
- Control metrics: controls got taller; NSView.prefersCompactControlSizeMetrics keeps older dense layouts.
- NSGlassEffectContainerView groups multiple NSGlassEffectViews.

## wwdc2025-316 Make your Mac app more accessible / inclusive design practices (WWDC25)
- Disability types shown as five SF Symbols: Vision (eye), Hearing (ear), Motor (hand), Speech (person with sound), Cognitive (head). Use as a checklist of senses to design for.
- "Temporary hearing loss" slide: disability can be situational or temporary, not only permanent.
- "Inclusion gap" curve: the blue area under the ideal arc shows users left out; the job is to close the gap.
- Weather demo with a "Customize Layout" button and filter pills (Temp, Feels Like, Precip Chance) to show user customization.
- Reader app with a big audio player at the bottom: support multiple senses (read or listen).
- Full list of features to test: Assistive Access, VoiceOver, Background Sounds, Switch Control, Personal Voice, Larger Text, Assistive Touch, Live Speech, Eye Tracking, Vocal Shortcuts, Full Keyboard Access, Point and Speak, Display Settings, Music Haptics, Sound Recognition, Hearing Aid, Voice Control, Magnifier, Spoken Content.
- Steps: support multiple senses, provide customization, adopt Accessibility API, track inclusion debt.

## wwdc2025-323 Build a SwiftUI app with the new design
- Landmarks Mac app: hero photo extends under the glass sidebar via .backgroundExtensionEffect(); the sidebar floats over the image.
- TV app on iPhone: hero art behind a transparent nav bar, white "Play First Episode" capsule; tab bar minimized at bottom left with search circle at bottom right.
- Zoom transition: a toolbar button morphs into a sheet (.matchedTransitionSource + .navigationTransition(.zoom(sourceID:))). The sheet grows out of the button that opened it.
- ToolbarItem with ProfileButton: avatar sits alone without a glass background (sharedBackgroundVisibility hidden) top right.
- Toolbar badge on a bell button (.badge(count)) shown in the Mac toolbar as a small red dot-number.
- Minimized search: .searchToolbarBehavior(.minimize) turns search into a glass circle in the bottom toolbar of Mail beside a "Filtered by" chip and compose button.
- Button sizes: capsule buttons "Play Episode" (gray), "Shuffle" (pink tint), "New Call" (green), "Record" (red), all with symbol + label. Extra-large size exists for prominent actions.
- Slider with min/max value labels (zoom out/in symbols) and SliderTick at 0.60 and 0.90.
- Slider thumb becomes glass and magnifies while dragged (circle lens over the track).

## wwdc2025-337 What's new in SF Symbols 7
- Draw animations: arrows draw along their stroke path; the correct version keeps the arrowhead drawn as one continuous motion with the shaft (green check), not as separate pieces.
- Signature symbol draws "Individually" (each stroke in order), and RTL scripts draw right to left (Arabic text-format symbol with a leading arrow).
- Custom symbol guide points: start + end points for a line; additional guide points for curvy scribbles; multiple start/end points for parallel lines; attachment guide so an arrowhead rides along a circular arrow; circles use the same start and end point.
- Guide points are set at Ultralight, Regular and Black weights; heavier weights may need corner points (red markers) to keep the path clean.
- "Path A & B" diagram: two strokes can share a start and split (arrow.trianglehead.pull).
- Variable Draw toggle: a thermometer symbol fills its column by value (variable draw), with Gradients rendering enabled in the inspector.

## wwdc2025-356 Get to know the new design system
- "Seamless, scalable, and powerful."
- Structure goals: depict relationships, reflect navigation focus, elevate controls, organize for legibility.
- Reminders bottom toolbar: three related actions (calendar, bell, filter) in one capsule on the left; the primary "+" alone in a circle on the right; red "↗ High" pill on a row for priority.
- Shopping app: tab bar (Home selected in red, Cart, Wallet, Orders) floats as a capsule with search as a separate circle on the right; a full-width red "Add to cart" button sits above it while content scrolls behind; quantity stepper with trash / 1 / + in a small capsule.
- Sidebar glass panel floats beside a leaf image; image continues behind it (background extension) so the sidebar reads as a layer, not a column.
- Layout blueprint: background extension effect at top and bottom of a hero, scroll view of cards in between.
- Edit (pencil) and Done (check) as equal-size glass circles over a dotted pattern: icon-only buttons are circles, not rounded squares.
- Menu row anatomy: selection indicator (check), accessory (symbol), title, disclosure indicator (chevron) in fixed columns so rows align.
- Selected states drawn as capsules inside capsules (sidebar row, tab, segment): concentric shapes for selection.

## wwdc2025-359 Design foundations from idea to interface
- Before: a vinyl app with a busy, hand-lettered header ("your jams ready to spin"), a crowded 5-item tab bar (Records, Crates, Add, Swaps, Saves) and no clear title. Fixes shown step by step.
- "Where can I go?" → tab bar trimmed: "Add" removed from tabs (it is an action), leaving Records, Swaps, Saves. Tabs are places, not actions.
- After: large plain title "Records" at top left, actions (+, crate, more) as glass items top right; a "Today's Pick" card with a sparkle; grouped sections ("Record Groups", "All Records").
- Detail screen annotated: navigation control (back chevron) at top left, actions at top right, large title "Record Groups" with subtitle "6 Groups • 20 Records".
- Collections shown as horizontal shelves with section headers and one-line descriptions ("Country gold, summer soul").
- "Time" calendar symbol: group content by time when it matters.
- Visual design ends on semantic colors and a vibrant grid of playlist tiles with counts as badges.

## wwdc2025-361 Create icons with Icon Composer
- One icon file produces all appearances: default, dark, clear (light/dark) and tinted (light/dark) for iOS/iPadOS and macOS; watchOS gets the circular version.
- Icon grid (rounded square with circles and diagonals) still used for alignment; draw flat vector layers on a 1024 canvas.
- Layers panel: Background + foreground groups; keep layers few and simple (e.g. Freeform: blue square, orange circle, black scribble).
- Text in icons: convert text to outlines before export ("A" glyph → paths).
- Icon Composer inspector: per-group Liquid Glass toggles for specular, blur, translucency (e.g. 60%), shadow (Neutral or Chromatic), plus opacity, blend mode, fill. Phone icon uses neutral shadow; Dictionary icon uses a solid dark-red fill.
- Mono/tinted preview: Phone, Calendar ("Wed 28"), Home, Shortcuts, Camera all read clearly in gray. Test your icon in mono.

## wwdc2026-250 Principles of great design
- Forgiveness example: Keynote's quit-during-presentation alert, "Do you want to end the presentation and quit Keynote? … You can't undo this action. This seems like a mistake." with "Keep Going" as the blue default and "End Presentation" red. The safe choice is the prominent one.
- Simple input field: a single yellow capsule "2+2=?" with one round send arrow; one field, one action.
- Metaphor slider: "Literal ↔ Abstract" with the thumb a bit toward literal. Aim for the middle.
- Shapes demo: a tab bar with circle, triangle, square, pentagon; same shape, same behaviour.
- Icon pair: couch vs running person to show how one symbol carries a clear meaning (rest vs activity).
- Consistency: five round icon buttons (bell, tag, store, search, basket) all the same size, shape and weight; a hamburger in a circle is shown as the ambiguous one to avoid.
- Type: "Aa" on baseline/x-height guides; legible system type.

## wwdc2026-269 What's new in SwiftUI (2027 releases)
- "Refreshed look and feel": a document toolbar row of plain glyphs (bag, photo, add photo, layers, undo, redo, share, sidebar) floating over a canvas, no boxes around each icon.
- Document-based apps: document creation context, performance, URL access; WritableDocument/ReadableDocument diagrams.
- Sticker grid demo (pets on purple) for AsyncImage performance.
- "Next steps: build your project for the 2027 releases; check the refined look and feel of Liquid Glass in your app."

## wwdc2026-278 What's new in UIKit (2027)
- "Use size classes": idiom is .phone on iPad and iPhone Mirroring, so never use idiom for layout; use size classes or view bounds. UIRequiresFullscreen is honored only on iPhone; iPad apps get discrete resizing.
- Health on iPhone landscape: tab bar turns into a sidebar (tabBarController.sidebar.preferredPlacement = .sidebar) with colorful category tiles; in portrait the tab bar floats at the bottom with search as its own circle.
- Scroll edge effect: "Review your UI. Favor .automatic over .soft & .hard." Shortcuts gallery shows color tiles fading under the nav bar.
- Menu image visibility: images in menus are not always shown, so menu text must stand alone.

## wwdc2026-289 What's new in AppKit (2027)
- Context menu leads with "Ask Siri" then Cut/Copy/Paste/Delete, Select All after a divider.
- Window traffic lights shown large: close (gray when disabled), minimize (yellow), zoom (green); window.preventsApplicationTerminationWhenModal.
- Menu bar extra with an expanded interface: a floating glass panel (color wheel) drops from the menu bar item.
- Touch on Mac: a small weather badge on a map grows a touch ripple (blue ring) where tapped; the green dot shows touch input. Hit targets on touch Macs must be larger than pointer-only targets.

## wwdc2026-292 Design great search experiences
- Search field anatomy: glass capsule, magnifier on the leading side, clear (x) button on the trailing side while typing.
- Mail: search sits at the bottom of the list in a glass bar beside filter and compose. Stocks: search is a glass circle at top right. TV: a dedicated Search tab with the field at top and big genre tiles below. Music Albums: "Search Albums" field scoped to the current list, under the title and above Play/Shuffle.
- Mac Mail: search field at the trailing end of the toolbar.
- Active search on iPhone: field moves to the top with a separate (x) circle to cancel, scope segmented control under it (Apple Podcasts | Library), suggestions with the typed part in bold and the completion in gray, then rich results with artwork and a + action.
- Maps: search in a bottom sheet with filter chips (All Lengths, All Route Types) and results with thumbnails.
- Photos: search tokens inside the field ("Joshua Tree", "2021" as highlighted tokens), field at the bottom between a mode button and an (x).

## wwdc2026-322 Create custom visual effects in SwiftUI
- Design breakdown as a pipeline: original UI → cover art, playback info, transcript layers composed into a richer effect.
- Album-art background: a cover image blurred and warped by a Metal layerEffect shader (offset → noise → domain warping) into a soft flowing gradient behind the player.
- Shader types: colorEffect (per-pixel color), distortionEffect (move pixels), layerEffect (sample the layer).
- Transcript: large bold title text lines; timestamps aligned with alignment guides to the bottom-leading corner of each line.
- Message: small visual details add up; effects should support content, not replace it.
