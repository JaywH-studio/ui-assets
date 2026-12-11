# Color, Dark Mode, materials

Sources: HIG Color, Dark Mode, Materials. (Liquid Glass deep-dive is in 04-liquid-glass.md.)

## Color rules

- **One color = one meaning.** If brand color marks interactive text, never use it on non-interactive text.
- Every color must work in **light, dark, and Increase Contrast** (4 variants per custom color). Even single-appearance apps must supply light and dark colors so Liquid Glass can adapt.
- Test in bright sun (colors look darker, muted) and dim light (brighter, saturated); on True Tone, P3 vs sRGB, many TVs.
- Artwork affects nearby colors (Maps: light UI on map, dark UI on satellite). Colors shift behind translucent bars.
- Use the system color picker (`ColorPicker`) when people choose colors.
- **Never rely on color alone**; check color-blind pairings; check cultural meanings (red = danger vs luck).
- **Never hard-code system color values**; use `Color.red`, `UIColor.systemRed`, etc. Values change per release and context.
- Use **semantic dynamic colors** by purpose and never repurpose (don't use `separator` as text color or `secondaryLabel` as a background).
- Wide color: Display P3 at 16 bits/channel, PNG export; provide sRGB variants when two P3 colors or gradients would clip.

### Semantic colors (iOS/iPadOS)

- Backgrounds: `systemBackground` / `secondarySystemBackground` / `tertiarySystemBackground`; grouped table views use `systemGroupedBackground` / `secondary…` / `tertiary…`. Primary = whole view, secondary = groups within, tertiary = groups within groups.
- Foreground: `label`, `secondaryLabel`, `tertiaryLabel`, `quaternaryLabel`, `placeholderText`, `separator` (translucent), `opaqueSeparator`, `link`.
- macOS has a richer set (`controlAccentColor`, `windowBackgroundColor`, `selectedContentBackgroundColor`, `keyboardFocusIndicatorColor`, `alternatingContentBackgroundColors`, `underPageBackgroundColor`, etc.). macOS app accent colors apply only when the user's accent setting is "multicolor"; fixed-color sidebar icons keep their color.
- tvOS: small palette coordinated with logo; focus shown by scale and motion, never color alone.
- visionOS: color sparingly on glass; color in bold text and large areas; balance brightness in immersive scenes (no bright flashing object on black).
- watchOS: background color should communicate (Activity ring backgrounds), not decorate; avoid full-screen color in long-lived views (workouts); graphic complications may render tinted.

### System color reference values (sRGB, for design mockups only: R,G,B)

| Color | Light | Dark | Inc. contrast light | Inc. contrast dark |
|---|---|---|---|---|
| Red | 255,56,60 | 255,66,69 | 233,21,45 | 255,97,101 |
| Orange | 255,141,40 | 255,146,48 | 197,83,0 | 255,160,86 |
| Yellow | 255,204,0 | 255,214,0 | 161,106,0 | 254,223,67 |
| Green | 52,199,89 | 48,209,88 | 0,137,50 | 74,217,104 |
| Mint | 0,200,179 | 0,218,195 | 0,133,117 | 84,223,203 |
| Teal | 0,195,208 | 0,210,224 | 0,129,152 | 59,221,236 |
| Cyan | 0,192,232 | 60,211,254 | 0,126,174 | 109,217,255 |
| Blue | 0,136,255 | 0,145,255 | 30,110,244 | 92,184,255 |
| Indigo | 97,85,245 | 109,124,255 | 86,74,222 | 167,170,255 |
| Purple | 203,48,224 | 219,52,242 | 176,47,194 | 234,141,255 |
| Pink | 255,45,85 | 255,55,95 | 231,18,77 | 255,138,196 |
| Brown | 172,127,94 | 183,138,102 | 149,109,81 | 219,166,121 |
| Gray | 142,142,147 | 142,142,147 | 108,108,112 | 174,174,178 |
| Gray 2 | 174,174,178 | 99,99,102 | 142,142,147 | 124,124,128 |
| Gray 3 | 199,199,204 | 72,72,74 | 174,174,178 | 84,84,86 |
| Gray 4 | 209,209,214 | 58,58,60 | 188,188,192 | 68,68,70 |
| Gray 5 | 229,229,234 | 44,44,46 | 216,216,220 | 54,54,56 |
| Gray 6 | 242,242,247 | 28,28,30 | 235,235,240 | 36,36,38 |

visionOS uses the dark values. Web/CSS projects: define these as CSS custom properties with `prefers-color-scheme` and `prefers-contrast: more` variants.

## Dark Mode

- **No app-specific appearance toggle**; follow the system (Auto can switch while the app runs).
- Dark palette = dimmer backgrounds, brighter foregrounds; **not simple inversion**.
- Contrast ≥ **4.5:1** minimum; aim **7:1** for custom colors, especially small text.
- Test Dark + Increase Contrast + Reduce Transparency (separately and together).
- Soften white-background images slightly so they don't glow.
- SF Symbols adapt automatically; make separate light/dark icon assets when needed (moon needs outline on light, oil drop needs edge on dark).
- Use system label colors and system text views.
- Permanently dark UI only in rare immersive media cases.
- iOS: **base vs elevated** backgrounds; foreground layers (sheets, popovers) automatically get elevated (brighter) backgrounds. Custom backgrounds break this; prefer system backgrounds.
- macOS: graphite accent → desktop tinting; give neutral-state custom component backgrounds some transparency (not colored states).
- No Dark Mode on visionOS (glass adapts) or watchOS.

## Materials

Two kinds: **Liquid Glass** (functional layer for controls/navigation floating above content) and **standard materials** (blur, vibrancy, blending: structure *within* the content layer).

- **No Liquid Glass in the content layer.** Exception: transient interactive parts of content-layer controls (slider thumb, toggle) turn glass while being touched.
- Use Liquid Glass sparingly on custom controls; only the most important functional elements.
- **Regular** glass: blurs and adjusts luminosity; default; use for text-heavy components (alerts, sidebars, popovers) or busy backgrounds.
- **Clear** glass: highly translucent; only over visually rich media (photos, video). Add a **35% dark dimming layer** if content beneath is bright; not needed if dark or if AVKit controls supply their own dimming.
- Choose standard materials by **semantic purpose**, not by the color they appear to give.
- Always put **vibrant** system colors on materials.
- Thicker = more opaque, better for fine text; thinner = more context.
- iOS standard materials: `ultraThin`, `thin`, `regular` (default), `thick`. Vibrancy: label/secondary/tertiary/quaternary (avoid quaternary on thin/ultraThin), fill/secondary/tertiary, one separator.
- macOS: `NSVisualEffectView` materials by purpose; blending behind-window vs within-window.
- tvOS: glass on navigation, Top Shelf, Control Center, and on focused image views/buttons. ultraThin = full-screen light; thin = light overlay; regular = overlay; thick = dark overlay.
- visionOS: windows use unmodifiable system glass; prefer translucency over opaque; thin = interactive elements, regular = section separation, thick = dark element on regular. Vibrancy label/secondary/tertiary (tertiary only for inactive).
- watchOS: keep default material backgrounds on full-screen modals.
