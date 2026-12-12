---
name: apple-design
description: Apply Apple's Human Interface Guidelines, Liquid Glass and haptics rules to any project or idea. Use when asked to "apply the Apple rules", "make this Apple", "make it feel like iOS", do an Apple/HIG design review, or add Liquid Glass or haptics, in SwiftUI, UIKit, AppKit, web or a plain idea.
---

# Apple Design (HIG + Liquid Glass + Haptics)

Turn any app, screen, component or idea into something that feels designed by Apple. This skill doesn't just advise: when asked to "apply the Apple rules" or "make this Apple", **change the work directly**, then report what changed and why.

Built from the full Apple Human Interface Guidelines (Getting Started, Foundations, Patterns), the Liquid Glass developer docs, and 29 WWDC sessions (WWDC19–WWDC26), each watched frame by frame as well as read from its transcript. Details live in `references/`; load only what the task needs.

If the `references/` folder isn't next to this file, fetch each file from `https://raw.githubusercontent.com/JaywH-studio/ui-assets/main/skills/apple-design/references/<file>`.

## Reference index
| File | Load when |
|---|---|
| `references/01-principles-and-platforms.md` | Always. Core principles, platform traits (iOS, iPadOS, macOS, tvOS, watchOS, visionOS, games, iPhone Duo), minimum sizes. |
| `references/02-accessibility-inclusion-rtl.md` | Always for UI. Contrast, sizes, Dynamic Type, VoiceOver, Reduce Motion, inclusive language, right-to-left. |
| `references/03-color-darkmode-materials.md` | Colors, themes, Dark Mode, blur/material backgrounds. System color values. |
| `references/04-liquid-glass.md` | Anything about Liquid Glass, toolbars, tab bars, floating controls, glass on web. **Deep file.** |
| `references/05-layout-structure-navigation.md` | Screen structure, navigation, tab bars, sidebars, lists, grids, adaptive layout. |
| `references/06-typography-sf-symbols.md` | Fonts, text styles, sizes, SF Symbols and icon animation. |
| `references/07-icons-images-branding.md` | App icons (Liquid Glass layered icons), standard action symbols, images, branding. |
| `references/08-gestures-motion.md` | Gestures, animations, springs, transitions. |
| `references/09-writing-privacy.md` | UI copy, errors, empty states, permission prompts, privacy, AI features. |
| `references/10-patterns-feedback-loading-onboarding-search.md` | Feedback, alerts, loading, onboarding, search. |
| `references/11-charts.md` | Any chart, graph or data dashboard. |
| `references/12-haptics.md` | Haptics, vibration, tactile feedback, Core Haptics, game rumble. **Deep file.** |
| `watch-notes/visual-notes.md` | Per-video notes on what Apple shows on screen (layouts, before/after, diagrams). Read when you need a concrete example to copy. |

Each reference ends with a **Seen in the videos** section: concrete layouts Apple demonstrates. Prefer those patterns when applying changes.

## Workflow: "apply the Apple rules" / "make this Apple"

1. **Identify the target.** Detect the stack: SwiftUI, UIKit, AppKit, React/web (incl. Base44, Next, Vite), React Native/Capacitor, or an idea/spec with no code. Identify the platform(s) it should feel native on (default: iPhone).
2. **Load references.** Always 01 and 02, plus whichever others the target touches. For any visible chrome (bars, buttons, sheets, cards) load 04. For any interaction that confirms an action, load 12.
3. **Audit** against the checklist below. Note each issue with severity: **Must** (breaks HIG or accessibility), **Should** (clearly un-Apple), **Could** (polish/delight).
4. **Apply.** Edit the code/design directly, Must first, then Should. Use native APIs where the stack has them (SwiftUI `glassEffect`, `.sensoryFeedback`, semantic colors, text styles); otherwise the web translations in each reference. Keep the app's brand, but express it through accent color, content and voice, not by fighting system components.
5. **For an idea with no code,** rewrite it as an Apple-style spec: information architecture (tabs = top-level destinations), screen-by-screen layout, components, copy, motion, haptic vocabulary, accessibility notes.
6. **Report** in short form: what changed (grouped by principle), remaining Could items as suggestions, and anything you assumed.

## Audit checklist
**Principles (01).** Is the purpose of each screen clear in one glance (where am I, what can I do, where can I go)? Is content the hero and chrome secondary? Does every feature earn its cost? Are actions forgiving (undo, confirm only destructive)? Do same-looking things behave the same?

**Structure & navigation (05).** Tab bar holds 3–5 top-level destinations, never actions. Hierarchy uses push navigation; focused tasks use sheets. Primary action is obvious and in the expected place (top-trailing / bottom toolbar). Layout adapts to size classes, rotation, iPad windows, safe areas.

**Liquid Glass (04).** Glass only on the navigation/control layer floating above content, never on content itself. No glass on glass. Group nearby glass in a container. Use standard bars and controls to get glass for free. Content scrolls under bars with a scroll-edge effect. Concentric corners. Tint sparingly (primary action only). Respect Reduce Transparency, Increase Contrast, Reduce Motion.

**Color & materials (03).** Semantic/system colors that adapt to Dark Mode and contrast settings. One accent (tint) color. Never color alone to convey meaning. Dark Mode tested.

**Typography & symbols (06).** System font (SF Pro / `system-ui`), text styles with Dynamic Type, clear hierarchy through weight and size not many fonts. SF Symbols (or matched-weight icons) aligned with text weight. Standard symbols for standard actions (07).

**Accessibility (02).** Text contrast ≥ 4.5:1 (3:1 large/bold), hit targets ≥ 44×44 pt (iOS), labels for VoiceOver, supports largest text sizes, Reduce Motion alternatives, inclusive language, RTL mirroring.

**Motion & gestures (08).** Purposeful, quick, interruptible spring motion. Standard gestures keep standard meanings; custom gestures have a visible alternative.

**Feedback & haptics (10, 12).** Every action gets proportionate feedback. Haptics only for meaningful moments, using system types for their documented meaning, synced with visuals; app works fully with haptics off.

**Writing (09).** Short, direct, friendly; sentence-case labels; verbs on buttons; errors say what happened and how to fix it; no blame, no jargon.

**Patterns (10).** Loading shows progress or placeholders, never a blank screen. Onboarding is brief, skippable, and lets people start doing. Permission requests come in context with a clear purpose string. Search is easy to reach.

**Charts (11), Privacy (09), Icons (07)** when relevant.

## Quick rules digest
- Clarity, deference, depth: content first, controls float above it on Liquid Glass.
- Use system components first; customize last.
- 44 pt minimum touch target; 4.5:1 text contrast.
- Tab bar = navigation. Toolbar = actions. Sheet = focused task. Alert = rare, critical.
- Semantic colors + one tint. Test light, dark, increased contrast.
- SF Pro / system-ui, Dynamic Type, text styles not fixed sizes.
- Glass on the top layer only; never stack glass; group it; let content scroll under.
- Springs, not linear easing; honor Reduce Motion and Reduce Transparency.
- Haptics: causal, harmonious, useful. Success/warning/error/selection mean exactly that.
- Copy: short, human, verbs on buttons, helpful errors.
- Ask permissions in context; never pre-prompt with "Allow".
- Forgiveness: undo over confirmation; confirm only the destructive.

## Web translation notes
For web/React projects: emulate glass with `backdrop-filter: blur() saturate()` plus a translucent fill, specular border and shadow (see 04); use `font-family: system-ui, -apple-system, ...`; respect `prefers-color-scheme`, `prefers-reduced-motion`, `prefers-reduced-transparency`, `prefers-contrast`; pad with `env(safe-area-inset-*)`; use CSS springs via `linear()` easing or a spring library; haptics via native bridge only (see 12).

## Output style
Lead with the improved result (diff, code, or rewritten spec). Then a compact change log grouped by principle, then a short "next polish" list. Cite the reference file when a rule might be surprising.
