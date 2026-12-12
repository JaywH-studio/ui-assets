# Design principles and platform fit

Source: HIG "Design principles" (reintroduced June 2026), Designing for iOS / iPadOS / macOS / tvOS / watchOS / games / iPhone Duo.

## The eight design principles (use as the lens for every review)

| Principle | One-liner | What to check |
|---|---|---|
| Purpose | Make something meaningful | Is the core job obvious? Are the 1–3 key features great, or is effort spread thin? Does it re-create an existing solution without a twist? |
| Agency | Let people do things their own way | Can people skip/escape guided flows? Is there undo/recovery? No forced modes. "Stay out of the way": get people to the task/content directly. |
| Responsibility | Act in people's best interest | Clear rationale for permissions; collect only what's needed; anticipate misuse. |
| Familiarity | Build on what people know | Standard patterns and controls; consistent look/behavior once established; clear feedback for state changes; system alerts for choices. |
| Flexibility | Adapt to diverse contexts and needs | Accessibility from day one; multiple inputs (touch, keyboard, voice, pointer); preserve context across sizes/platforms; give every platform equal care. |
| Simplicity | Be clear and direct | "Simplicity isn't minimalism": keep important things close, let others fall away. Concise words. Clear hierarchy. Every element earns its place. |
| Craft | Care about every detail | Deliberate visuals, smooth animation, precise wording, thoughtful audio. Prototype, test in the real world, keep current with platform changes. |
| Delight | Make it human | Name the emotion (energize, calm, thrill). Create defining moments (even an error message). Delight is not decoration; it never blocks the task. |

## Platform characteristics

| Platform | Display / distance | Primary input | Session shape | Must-dos |
|---|---|---|---|---|
| iOS | Medium, 1–2 ft | Multi-Touch, keyboard, voice | Seconds to hours, frequent app switching | Few onscreen controls; secondary actions discoverable; adapt to orientation, Dark Mode, Dynamic Type; key controls in middle/bottom (thumb reach); swipe-back and swipe row actions; use platform data (Apple Pay, Face ID, location) instead of asking people to type. |
| iPadOS | Large, up to ~3 ft | Touch, keyboard, trackpad, Apple Pencil, voice | Quick to hours, multitasking, drag and drop | Elevate content; minimize modals and full-screen transitions; size/density by viewing distance; support combined inputs; adapt to multitasking/window sizes; run well on Mac. |
| macOS | Large, multiple displays, desk | Keyboard + pointer; touch for brief intentional taps (Mac with touch display, Oct 2026) | Minutes to hours of deep work | More content in fewer nested levels, less modality; resizable/movable windows + full screen; menu bar holds every command; keyboard shortcuts; precision editing; customizable toolbars; on touch Macs use larger tap targets/controls that expand on touch while keeping density. |
| tvOS | Very large, 8+ ft | Siri Remote, game controller, voice | Long immersive sessions, PiP | Embrace the focus system (highlight + expand); edge-to-edge artwork; legible from across the room; easy, infrequent sign-in and profile switching. |
| watchOS | Small, wrist | Digital Crown, tap/swipe, Action button | Under a minute, glanceable, Always On | Single-screen glanceable interactions; shallow hierarchy; Crown for vertical navigation; complications and notifications often matter more than the app; anticipate needs with on-device data; app works independently. |
| Games | All | Platform default (touch on iPhone, kbd/mouse on Mac, remote on TV) | Immersive | Playable right after install (download ≤30 min, rest in background); great defaults from device info; teach through play; defer permission/rating requests to the moment they're needed; full-screen; Game Center; GameSave across devices; Core Haptics; Spatial Audio. |

### Minimum sizes (from Designing for games, applies broadly)

| Platform | Default text | Min text | Default button | Min button |
|---|---|---|---|---|
| iOS/iPadOS | 17 pt | 11 pt | 44×44 pt | 28×28 pt |
| macOS | 13 pt | 10 pt | 28×28 pt | 20×20 pt |
| tvOS | 29 pt | 23 pt | 66×66 pt | 56×56 pt |
| visionOS | 17 pt | 12 pt | 60×60 pt | 28×28 pt |
| watchOS | 16 pt | 12 pt | 44×44 pt | 28×28 pt |

Games also: never rely on color alone; subtitles for cutscenes; let players customize type size, control mapping, motion intensity, sound balance; avoid stereotypes; inclusive avatars; support controllers but always offer alternatives (touch controls on iPhone/iPad); in-game menus adapt to 16:10, 19.5:9, 4:3 with relative constraints.

## iPhone Duo (new, Sept 2026)

Two displays (outer: wider and shorter than other iPhones; inner: large, folds at a center hinge), each with a front camera. Still iPhone: iOS guidance applies.

- **Build to resize.** Use size classes (compact width = outer, regular width = inner), layout margins, safe areas. No fixed widths or display-specific code. Don't reinvent the layout per pose; let it expand.
- **Consistent across displays.** Same functionality and state; optionally one extra hierarchy level on the inner display (Mail: list OR message closed, both side by side open).
- **Vertical controls.** On the outer display and inner-landscape, toolbars, tab bars, nav controls, status bar and Dynamic Island move to the side. Inner portrait keeps horizontal bars. In Split View each app puts controls on its outer edge. Vertical controls stay on the same side in RTL (aligned to hardware).
  - Top of the vertical axis: primary navigation (Back/Close), then prominent actions (Done); keep original groupings.
  - Overflow goes bottom to top; set `ToolbarItemVisibilityPriority` / `UIBarButtonItemVisibilityPriority`; keep frequent and badged items visible longest.
  - Don't override default bar placement. Full-width layouts OK for non-scrolling immersive UIs (Calculator) if they avoid Dynamic Island/status bar.
  - Use `ToolbarItemGroup` / `UIBarButtonItemGroup`, never manual spacing. Give every item a title AND a symbol (`Label`); minimize text buttons (text items stay horizontal).
  - Keep controls near the content they affect (Mail list controls stay above the list pane).
  - Space-limited: navigation-focused views keep the tab bar (toolbar items overflow, default); task-focused views minimize the tab bar (`ToolbarVerticalCompressionBehavior` / `UIVerticalBarCompressionBehavior`).
  - Use the system overflow menu (`ToolbarOverflowMenu`, `additionalOverflowItems`); ellipsis symbol is reserved for overflow.
- **Reserved regions:** outer camera (always; expands to Dynamic Island), inner camera (only when active; UI moves aside), folding region (when partially open). Alerts, menus, sheets, split views adapt automatically; custom UI uses `ReservedRegion` (SwiftUI) / `UIView.ReservedRegion`.
- **Folding:** prefer self-adapting containers; even column counts in grids; small adjustments, never dramatic rearrangement.
- **Arrangement views** (`ArrangementView` / `UIArrangementViewController`): split (divides by aspect) or overlay (stacked; moves to each side when folded). HStack/VStack → split; ZStack → overlay. Keep navigation containers outside them.
- **Games:** playable in every pose; fill the screen; prefer changing aspect ratio over letter/pillarboxing (else fill padding with art).
- Preview poses with Xcode Device Hub.

## Principles of great design (WWDC26 "Principles of great design")
- **Design is intention.** Every pixel, word and behaviour should be a deliberate choice, not a default you forgot to question.
- **Every feature costs time, attention and trust.** Add only what earns that cost; remove what doesn't.
- **Forgiveness.** Make actions reversible (undo, confirm only destructive steps, autosave). People explore more when mistakes are cheap.
- **Metaphors** should be familiar but not too literal (skeuomorphic clutter) nor too abstract (meaningless shapes).
- **Consistency of behaviour:** things that look the same must behave the same; things that behave differently must look different.
- **Simple ≠ minimal.** Removing labels or context can make things harder. Sometimes the simpler experience adds a word, a hint or a step.
- **Craft:** precise alignment, motion that respects physics, copy that sounds human, details that hold up on the 100th use.
- **Delight isn't confetti.** It comes from things working beautifully and anticipating needs, not from decoration.


## Seen in the videos (WWDC26 Principles)
- Forgiveness: when quitting would lose work, the safe choice ("Keep Going") is the blue default and the destructive one is red.
- One field, one action: a single capsule input with one send button.
- Metaphor slider "Literal ↔ Abstract": aim for the middle.
- Consistency: a row of icon buttons all the same circle, size and weight; an unlabeled hamburger is the ambiguous one to avoid.
