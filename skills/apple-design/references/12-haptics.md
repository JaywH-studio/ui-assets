# 12 · Haptics (deep)

Sources: HIG "Playing haptics"; WWDC19 520 (Introducing Core Haptics), 223 (Expanding the sensory experience with Core Haptics), 810 (Designing audio-haptic experiences); WWDC21 10278 (Practice audio haptic design); Apple docs for SensoryFeedback, UIFeedbackGenerator family, CHHapticEngine.

## Why haptics exist
Haptics engage touch so people *feel* that an action happened. Done well, they add confirmation, realism and delight without the person ever thinking about them. Done badly, they are noise that drains battery and trust.

## The three design principles (WWDC19 810)
1. **Causality.** The feel must obviously come from something the person did or saw. Make the cause clear: same moment, same place, same energy.
2. **Harmony.** Haptic, sound and visual must feel like one event. A heavy thud animation gets a strong, low-sharpness tap; a light flick gets a crisp, light one. Haptic and audio share tempo even when the patterns differ.
3. **Utility.** Add a haptic only when it gives clear value. "Imagine using it 100 times a day." If it would annoy at the 100th time, cut it.

## HIG rules (Playing haptics)
- **Use system haptics for their documented meaning.** Success, warning, error, selection and impact mean specific things to people. Never play "success" for a non-success event.
- **Be consistent.** Same action, same feel, everywhere in the app. Build a small haptic vocabulary and stick to it.
- **Complement other feedback.** Match haptic intensity and sharpness to the animation and sound. Sync to the visual frame where the motion lands.
- **Avoid overuse.** Haptics are most effective when infrequent. Don't play one for every tap or scroll tick unless it's a picker/detent.
- **Prefer short haptics for discrete events.** Long continuous haptics are for continuous interactions (dragging, charging, holding).
- **Make haptics optional.** Respect system settings (System Haptics off), give an in-app toggle for heavy users or games, and make sure everything still works without them.
- **Don't disrupt camera, gyroscope or microphone.** Vibration can blur photos, skew motion data and pollute audio recording. Avoid or suppress haptics while those are active.
- **Haptics never carry information alone.** Pair with visual and/or audio for accessibility and for devices without a Taptic Engine.

## Building blocks
| Concept | Meaning |
|---|---|
| **Transient event** | Brief tap/impulse, like a click. Has intensity and sharpness. |
| **Continuous event** | Sustained vibration with a duration (up to 30 s). Has intensity and sharpness. |
| **Intensity (0–1)** | Strength. |
| **Sharpness (0–1)** | Character. Low = round, soft, organic, "thud". High = crisp, precise, mechanical, "tick". |
| **Audio events** | Continuous tone, transient tone, or custom audio file, played in sync with haptics. |
| **Parameter curves / dynamic parameters** | Change intensity/sharpness over time (fades, ramps) or live during playback. |

Pattern design tips (WWDC19/21):
- **Ghost / primer effect:** the first transient in a quick sequence may not be felt well. A tiny lead-in or spacing helps.
- **Contrast:** alternate strong/weak or sharp/soft to create rhythm (e.g. left/right steps, a heartbeat).
- **Anticipation:** a rising continuous ramp before a final sharp transient builds expectation (alarm, launch, charge-up).
- Apple Pay double-tap and Digital Crown detents are Apple's reference examples of causal, precise feedback.
- Design the sound and the haptic together; prototype on device (simulator plays none).

## Platforms
- **iPhone:** Taptic Engine, iPhone 8 and later. Full Core Haptics.
- **iPad / Mac trackpad:** limited. macOS uses `NSHapticFeedbackManager` patterns: `.alignment`, `.levelChange`, `.generic` (Force Touch trackpad only).
- **Apple Watch:** `WKInterfaceDevice.current().play(_:)` with `.notification, .directionUp, .directionDown, .success, .failure, .retry, .start, .stop, .click`. Crown detents are automatic for pickers.
- **Game controllers:** Core Haptics via `GCController.haptics?.createEngine(withLocality:)` (handles, triggers, default).
- **Apple Pencil Pro:** `UICanvasFeedbackGenerator` (iOS 17.5+) for alignment snaps and path completion.
- **visionOS:** no device haptics on the body; rely on sound and visuals.
- **Accessibility:** Music Haptics (iOS 18) plays haptics with music for deaf/hard-of-hearing users. Always pair haptic meaning with a visual change.

## Choosing the right haptic
| Situation | iOS / SwiftUI choice |
|---|---|
| Task finished OK (sent, saved, paid) | `.success` / `UINotificationFeedbackGenerator .success` |
| Something needs attention but isn't failure | `.warning` |
| Action failed / invalid input | `.error` (with visible error text) |
| Value in picker/segmented/wheel changes | `.selection` |
| Item snaps into place / aligns to guide | `.alignment` (or `UICanvasFeedbackGenerator.alignmentOccurred`) |
| Crossing a threshold (pull-to-refresh trigger, zoom limit) | `.impact(weight: .medium)` or `.levelChange` |
| Stepper/slider goes up/down a step | `.increase` / `.decrease` |
| Physical collision in UI (card drops, drawer closes) | `.impact(weight:intensity:)`, light→heavy by visual mass; `.impact(flexibility: .rigid/.soft)` by material |
| Start/stop of a recording, timer, workout | `.start` / `.stop` |
| Drawing a path that closes | `.pathComplete` |
| Button / toggle press feel (OS 26+) | `.press(.button)`, `.press(.toggle)`, `.release(.slider)` |
| Hitting min/max of a range (OS 26+) | `.selection(.minimum)` / `.selection(.maximum)` |
| Toggle on/off (OS 26+) | `.selection(.on)` / `.selection(.off)` |
| Plain list taps, navigation, scrolling | **No haptic.** |
| Game hits, engines, textures, music rhythm | Custom Core Haptics pattern |

## SwiftUI (iOS 17+)
```swift
@State private var saved = false
Button("Save") { save(); saved.toggle() }
    .sensoryFeedback(.success, trigger: saved)

// Conditional / computed feedback
.sensoryFeedback(trigger: result) { old, new in
    switch new { case .ok: .success; case .failed: .error; default: nil }
}

// Weighted impact
.sensoryFeedback(.impact(weight: .heavy, intensity: 0.8), trigger: dropped)

// OS 26+
Toggle("Wi‑Fi", isOn: $on).sensoryFeedback(.selection(on ? .on : .off), trigger: on)
```
Built-in controls (Toggle, Picker, Slider in some contexts) already give system feedback; don't double it.

## UIKit
```swift
let impact = UIImpactFeedbackGenerator(style: .medium, view: cardView) // iOS 17.5+ view init
impact.prepare()                       // wake the Taptic Engine just before (e.g. touchesBegan)
impact.impactOccurred(intensity: 0.7, at: point)

let notify = UINotificationFeedbackGenerator(view: view)
notify.notificationOccurred(.success)

let select = UISelectionFeedbackGenerator(view: picker)
select.selectionChanged()

let canvas = UICanvasFeedbackGenerator(view: canvasView)  // Pencil / drawing
canvas.alignmentOccurred(at: location)
```
Call `prepare()` a moment before the event (prepared state lasts ~seconds). Don't keep generators prepared permanently.

## Core Haptics (custom patterns)
```swift
import CoreHaptics

final class Haptics {
    private var engine: CHHapticEngine?
    var supported: Bool { CHHapticEngine.capabilitiesForHardware().supportsHaptics }

    func start() {
        guard supported else { return }
        engine = try? CHHapticEngine()
        engine?.playsHapticsOnly = true            // no audio events → lower latency
        engine?.stoppedHandler = { reason in print("stopped", reason) }
        engine?.resetHandler = { [weak self] in try? self?.engine?.start() } // server reset
        try? engine?.start()
    }

    func thud() {
        let e = CHHapticEvent(eventType: .hapticTransient, parameters: [
            .init(parameterID: .hapticIntensity, value: 1.0),
            .init(parameterID: .hapticSharpness, value: 0.2)], relativeTime: 0)
        let ramp = CHHapticEvent(eventType: .hapticContinuous, parameters: [
            .init(parameterID: .hapticIntensity, value: 0.5),
            .init(parameterID: .hapticSharpness, value: 0.4)], relativeTime: 0.05, duration: 0.3)
        let fade = CHHapticParameterCurve(parameterID: .hapticIntensityControl, controlPoints: [
            .init(relativeTime: 0.05, value: 1), .init(relativeTime: 0.35, value: 0)], relativeTime: 0)
        guard let pattern = try? CHHapticPattern(events: [e, ramp], parameterCurves: [fade]),
              let player = try? engine?.makePlayer(with: pattern) else { return }
        try? player.start(atTime: CHHapticTimeImmediate)
    }

    // Looping / live-modulated (e.g. engine rumble tied to a drag)
    func rumble(pattern: CHHapticPattern) throws -> CHHapticAdvancedPatternPlayer? {
        let p = try engine?.makeAdvancedPlayer(with: pattern)
        p?.loopEnabled = true
        try p?.start(atTime: CHHapticTimeImmediate)
        return p   // later: try p?.sendParameters([.init(parameterID: .hapticIntensityControl, value: x, relativeTime: 0)], atTime: 0)
    }
}
```
Lifecycle: start the engine when a haptic screen appears, stop it (or use `isAutoShutdownEnabled = true`) when idle to save power. Handle `resetHandler` (server crash) and `stoppedHandler` (app backgrounded, audio interruption).

### AHAP file (designer-editable)
```json
{ "Version": 1.0,
  "Pattern": [
    { "Event": { "Time": 0.0, "EventType": "HapticTransient",
      "EventParameters": [ {"ParameterID":"HapticIntensity","ParameterValue":1.0},
                           {"ParameterID":"HapticSharpness","ParameterValue":0.3} ] } },
    { "Event": { "Time": 0.1, "EventType": "HapticContinuous", "EventDuration": 0.4,
      "EventParameters": [ {"ParameterID":"HapticIntensity","ParameterValue":0.6},
                           {"ParameterID":"HapticSharpness","ParameterValue":0.5} ] } },
    { "ParameterCurve": { "ParameterID": "HapticIntensityControl", "Time": 0.1,
      "ParameterCurveControlPoints": [ {"Time":0,"ParameterValue":1}, {"Time":0.4,"ParameterValue":0} ] } }
  ] }
```
Play with `try engine.playPattern(from: Bundle.main.url(forResource: "thud", withExtension: "ahap")!)`. Keep AHAPs in the bundle so designers can tweak feel without code changes.

## Web / hybrid apps
- `navigator.vibrate()` does **not** work in iOS Safari (works on Android Chrome only). Never rely on it for meaning.
- iOS 18 Safari added the native switch control `<input type="checkbox" switch>`; on iPhone, toggling it is reported to play the system haptic. Treat this as a nice-to-have, not a guaranteed API, and test on device.
- For real haptics in a wrapped web app use the native bridge: Capacitor `@capacitor/haptics` (`Haptics.impact({ style: ImpactStyle.Medium })`, `Haptics.notification({ type: NotificationType.Success })`, `Haptics.selectionStart/Changed/End`), or React Native `expo-haptics`. Map them with the table above.
- Wrap in a single `haptic(kind)` helper so it no-ops gracefully, respects an app setting, and stays consistent.
```js
export function haptic(kind = 'light') {
  if (localStorage.getItem('haptics') === 'off') return;
  if (window.Capacitor?.Plugins?.Haptics) { /* map kind → Capacitor call */ return; }
  if ('vibrate' in navigator) navigator.vibrate(kind === 'error' ? [30, 40, 30] : 10); // Android only
}
```

## Review checklist
- [ ] Every haptic has a clear visible/audible cause at the same moment.
- [ ] System types are used only for their documented meaning.
- [ ] One consistent vocabulary across the app (document it).
- [ ] No haptics on routine taps, scrolling or navigation.
- [ ] Intensity/sharpness match the animation's weight and material.
- [ ] Built-in controls aren't double-buzzing.
- [ ] Works fully with haptics off; info never carried by haptics alone.
- [ ] Quiet during camera, mic recording, gyro use.
- [ ] Core Haptics: capability check, `prepare`/engine lifecycle, reset handler, auto-shutdown.
- [ ] Tested on a real device; "100 times a day" test passed.


## Seen in the videos (diagrams)
- A sharp sound onset gets one transient at the exact same moment; the haptic decays much faster than the sound's tail.
- A long textured sound maps to two or three transients at its loudest peaks, not a continuous buzz.
- Priming: start a short haptic ramp a beat before the first hit so it's fully felt.
- Contrast: a double tap (two close transients) vs a single tap distinguishes left/right or two states; rhythm carries meaning better than intensity.
- Write a three-line spec per effect, one per sense, then audition candidates and pick the best pair. Apple's "Shield" example: Visual = 500 ms, springy and snappy; Haptic = transformation, significant new state; Audio = gain in energy, robust and protected. The winner was a rising continuous ramp plus one sound.
- Texture haptics should match the visible surface (dots image ↔ texture AHAP).
- Game controller rumble: one infinite continuous event in a looping player, modulated every frame with a dynamic intensity parameter; hits are separate fire-and-forget transients scaled by damage.
- AHAP files preview in Finder Quick Look with intensity and sharpness tracks, so designers can review them without code.
