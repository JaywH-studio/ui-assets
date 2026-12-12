# Accessibility, inclusion, right-to-left

Sources: HIG Accessibility, Inclusion, Right to left; WWDC25 "Principles of inclusive app design".

An accessible interface is **intuitive** (familiar, consistent), **perceivable** (never one channel only: sight, hearing, speech, touch), **adaptable** (system features + personalization). Audit with Accessibility Inspector; declare support via App Store Accessibility Nutrition Labels.

## Hard numbers

- Text: default/min per platform: iOS 17/11 pt, macOS 13/10, tvOS 29/23, visionOS 17/12, watchOS 16/12. Allow enlarging text to **≥200%** (watchOS 140%). Dynamic Type. Thin custom weights → go larger than minimums.
- Contrast (WCAG AA as used by Accessibility Inspector): ≤17 pt text **4.5:1**; ≥18 pt **3:1**; bold any size **3:1**. If defaults fall short, at minimum provide a higher-contrast scheme when Increase Contrast is on. Check light AND dark.
- Controls: iOS/iPadOS 44×44 pt default (28 min), macOS 28×28 (20), tvOS 66×66 (56), visionOS 60×60 (28), watchOS 44×44 (28).
- Spacing: ~**12 pt** padding around bezeled elements; ~**24 pt** around unbezeled elements' visible edges.

## Rules by need

**Vision:** prefer system colors (they have accessible variants for Increase Contrast and dark); never color alone (red-green, blue-orange problems): add shape/icon/label; let people customize chart/game colors; label everything for VoiceOver.

**Hearing:** captions, subtitles, audio descriptions, transcripts (customizable presentation). Pair every audio cue (success chime, error sound) with a matching **haptic**; consider Music Haptics and Audio Graphs. Pair audio cues with visual cues, especially for off-screen events.

**Mobility:** simplest gesture for frequent actions; no custom multi-finger/multi-hand gestures for common tasks; every gesture has an onscreen alternative (swipe-to-dismiss also gets a button); label for Voice Control; Siri/Shortcuts/Action button integration; support AssistiveTouch, Full Keyboard Access, Pointer Control, Switch Control.

**Speech:** full keyboard navigation; never override system shortcuts; Switch Control.

**Cognitive:** familiar system gestures; avoid auto-dismissing timed UI (prefer explicit dismissal); difficulty options in games; never autoplay audio/video without controls (respect `isVideoAutoplayEnabled`); respect Dim Flashing Lights; limit fast/blinking animation.
- **Reduce Motion** response: tighten springs (less bounce), track animation directly to the gesture, don't animate z-depth changes, replace x/y/z transitions with fades, don't animate into/out of blurs.
- **Assistive Access:** strip to core function, one interaction per screen, confirm twice before hard-to-recover actions.

**visionOS comfort:** keep UI in field of view, prefer horizontal layouts, slow peripheral motion, gentle camera motion, don't head-anchor content, avoid large repetitive gestures.

## Inclusive design mindset (WWDC25)

- Disability is a spectrum ("*some* vision") and is born from the **inclusion gap** between what a body can do and what the environment expects. Permanent, temporary, situational (noisy train, sticky hands).
- "Nothing about us without us": involve disabled people.
- Four practices: **support multiple senses** (visual + audio + haptic + voice input; e.g. import a recipe from text, photo, or camera; hands-free mode); **provide customization** (dense ↔ minimal layouts, text size, colors, fonts); **adopt Accessibility APIs** (labels/actions power VoiceOver, Switch Control, Voice Control; Larger Text goes up to ~3×); **track inclusion debt** as a known backlog.

## Inclusion (content and copy)

- Address people as **you/your**, not "the user". Reserve **we/our** for the company/app.
- Plain language; define jargon; no colloquialisms (culture-specific, hard to translate, some exclusionary); be careful with humor.
- Avoid unnecessary gender ("Subscribers can post recipes" not "his or her"). Non-gendered generic-person imagery (SF Symbols `person`, `figure`). If gender is required: offer nonbinary, self-identify, decline to state; allow pronouns.
- Portray diverse people; avoid stereotypes (roles, families, affluence); security questions should rest on universal experiences.
- People-first disability language; never use disability to express a negative.
- Internationalize early; color meanings differ by culture (white = mourning in some places).
- Approachable: no prerequisite knowledge; optional, skippable onboarding.

## Right to left (Arabic, Hebrew)

System components flip automatically. Fine-tune:
- Text: alignment follows interface direction for 1–2 lines; a **paragraph (3+ lines) aligns to its own language**; all list items share one alignment.
- Numbers: never reverse digits within a number (phone, card, "541"). Do reverse numeral **sequences** that show progress/order (slider labels, ratings). Arabic may use Western or Eastern Arabic numerals by region.
- Flip: progress controls (sliders, progress bars and their end glyphs), navigation in fixed order (Back points right, next/previous).
- Don't flip: controls that mean a real direction ("to the right"), photos/illustrations/art (make a new version if needed), logos, universal marks (checkmark), real-world objects (clocks), right-handed tools.
- Flip icons that represent text/reading direction or forward/backward motion (speaker waves). Localize icons containing text (signature, rich text); replace text-in-icons unrelated to reading.
- Reverse positions of images when their order is meaningful.
- Complex icons: consider components separately (keep slashes consistent; flip badges that depict UI; rebalance).
- Arabic/Hebrew next to ALL-CAPS Latin: bump RTL size ~2 pt.
- iPhone Duo: vertical side controls stay on the same hardware side in RTL.


## Seen in the videos
- Design for five areas, shown as symbols: Vision, Hearing, Motor, Speech, Cognitive. Disability can be temporary or situational.
- Close the "inclusion gap": support multiple senses (read or listen), offer customization (e.g. a Customize Layout button), adopt Accessibility APIs, and track inclusion debt like tech debt.
- Assistive Access layout: big title, simple grid, one large full-width Back button.
- On touch Macs (2027) targets must be larger than pointer-only targets.
