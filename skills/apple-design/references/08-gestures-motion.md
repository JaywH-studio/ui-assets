# Gestures and motion

Sources: HIG Gestures, Motion; Accessibility (Reduce Motion); WWDC25 UIKit session (interruptible transitions, content back-swipe).

## Gestures

- **Standard gestures mean standard things everywhere**: tap = activate/select; swipe = reveal actions, dismiss, scroll; drag = move; touch-and-hold = more controls/context menu; double tap = zoom (or primary action on Apple Watch S9+/Ultra 2+); pinch = zoom; two-finger rotate = rotate. Never repurpose a familiar gesture for an app-unique action; never invent a gesture for a standard action.
- iOS/iPadOS extras people expect: three-finger swipe left/right = undo/redo; three-finger pinch in/out = copy/paste; shake = undo; four-finger swipe = app switch (iPad).
- **Always more than one way**: voice, keyboard, Switch Control, onscreen button alternatives.
- Respond immediately; feedback during the gesture predicts the result and shows how far to go.
- **Show when a gesture isn't available** (locked object, disabled button clearly distinct).
- **Custom gestures** only for frequent specialized tasks (games, drawing). Must be discoverable, easy, distinct, and never the only path. Teach them in context; if hard to describe simply, it's too hard. Shortcuts supplement (edge swipe back + Back button).
- Don't conflict with system gestures (screen edges, watch edge swipe, visionOS palm/hand roll for system overlays). Defer system gestures only in games/immersive contexts.
- Allow simultaneous recognition only where useful (game joystick + fire).
- iOS 26+: back-swipe works from anywhere in content; custom gestures must set failure requirements on `interactiveContentPopGestureRecognizer`. Transitions are interruptible; app must be interactive at all times.
- **macOS touch (Mac with touch display, Oct 2026)**: keep layout and control sizes unchanged; enlarge **tap targets**, not controls; expandable temporary touch variants for small dense controls (steppers/sliders/dials get it automatically); never touch-only features; provide touch equivalents for hover/modifier-drag; custom gestures work on both touch and trackpad. Trackpad ↔ touch: click ↔ tap, double-click ↔ double tap, two-finger scroll ↔ one-finger scroll, secondary click ↔ touch and hold, click-drag ↔ hold then drag.
- **visionOS**: indirect (look + pinch) for UI; direct touch for close-up objects and infrequent use; no required body positions; no specific-hand gestures; comfort first; reserve palm area for system overlays; careful with wrist roll motions.
- **watchOS double tap**: set a primary action (most-used button, e.g. play/pause) only in non-scrolling views; never in lists/scroll views/vertical tabs.

## Motion

- **Purposeful**: never motion for its own sake. **Optional**: never the only carrier of information; pair with haptics and audio.
- **Realistic and gesture-consistent**: a view pulled down from the top dismisses upward, not sideways. Liquid Glass motion is stronger for direct touch, subdued for trackpad.
- **Brief and precise** feedback animations.
- **Don't animate frequent interactions** in custom elements; system controls already have subtle motion.
- **Cancelable/interruptible**: never make people wait for an animation, especially repeated ones.
- Use SF Symbol animations for small state feedback.
- Games: steady 30–60 fps by default; let people trade visuals for battery/performance.
- **Reduce Motion**: tighten springs, track the gesture directly, no z-depth animation, replace x/y/z slides with fades, no animating into/out of blurs; Liquid Glass loses elasticity automatically.
- visionOS: no peripheral motion (or match brightness), translucent/low-contrast large moving objects, fade-relocate instead of moving, never rotate the world, stationary frame of reference, avoid ~**0.2 Hz** sustained oscillation.
- watchOS animations have built-in easing you can't change.

### Recommended feel (practical values for custom work)

- Prefer **springs** over linear/ease curves: SwiftUI `.spring(duration: 0.35, bounce: 0.15)` for UI, `.smooth` for subtle, `.snappy` for quick toggles, `.bouncy` only for playful moments. Morphs: `withAnimation(.bouncy)` with `glassEffectID`.
- Hand off gesture velocity into the spring so motion continues the finger's momentum.
- Web: `transition: transform 0.35s cubic-bezier(0.32, 0.72, 0, 1)` (iOS sheet-like) or spring libraries (Motion/Framer `type: "spring", bounce: 0.15`); wrap in `@media (prefers-reduced-motion: no-preference)`; use the View Transitions API so elements morph from their source.
