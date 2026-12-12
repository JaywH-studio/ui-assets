# Icons, app icons, images, branding

Sources: HIG Icons, App icons, Images, Branding; WWDC25 *Say hello to the new look of app icons* (220), *Create icons with Icon Composer* (361).

## Interface icons (glyphs)

- One concept, highly simplified, familiar metaphor directly tied to the action/content.
- Consistent size, detail, stroke weight, perspective across all icons; adjust dimensions for visual weight. Match icon weight to adjacent text.
- **Optical centering**: asymmetric icons (download arrow) need padding baked in so geometric centering looks centered.
- Don't make selected-state variants for system bars/buttons; the system handles it.
- Inclusive, gender-neutral figures; avoid culture-specific images. Text inside icons only when essential (formatting), localized; abstract text lines need an RTL flipped version.
- Vector (PDF/SVG) for custom icons, or custom SF Symbols. Always accessibility labels. No replicas of Apple hardware.
- Bars now favor symbols over text; text label when no clear symbol exists.

### Standard symbols for common actions (use these, don't invent)

| Action | Symbol | Action | Symbol |
|---|---|---|---|
| Cut | `scissors` | Copy | `document.on.document` |
| Paste | `document.on.clipboard` | Done / Save | `checkmark` |
| Cancel / Close | `xmark` | Delete | `trash` |
| Undo / Redo | `arrow.uturn.backward` / `.forward` | Compose | `square.and.pencil` |
| Duplicate | `plus.square.on.square` | Rename | `pencil` |
| Move to / Folder | `folder` | Attach | `paperclip` |
| Add | `plus` | More (overflow only) | `ellipsis` |
| Select | `checkmark.circle` | Deselect | `xmark` |
| Search | `magnifyingglass` | Find / Replace | `text.page.badge.magnifyingglass` |
| Filter | `line.3.horizontal.decrease` | Share / Export | `square.and.arrow.up` |
| Print | `printer` | Account / Profile | `person.crop.circle` |
| Like / Dislike | `hand.thumbsup` / `hand.thumbsdown` | Bold/Italic/Underline | `bold` `italic` `underline` |
| Align | `text.alignleft` `text.aligncenter` `text.justify` `text.alignright` | Super/Subscript | `textformat.superscript` / `.subscript` |
| Bring to front / back | `square.3.layers.3d.top.filled` / `.bottom.filled` | Forward / Backward | `square.2.layers.3d.top.filled` / `.bottom.filled` |
| Alarm / Archive / Calendar | `alarm` `archivebox` `calendar` | | |

Never use the trash metaphor for anything but delete; don't restyle the delete icon (WWDC26 familiarity).

macOS document icons: background fill and/or center image (half the canvas, ~10% margin, ~80% occupied) + short term instead of an odd extension; nothing important in the top-right (folded corner); simplify small sizes (down to 16×16 px). Sizes 16–512 @1x/@2x.

## App icons (Liquid Glass era)

- **Layered**: one background + 1–4 foreground layers (Icon Composer's sweet spot is up to 4). System adds specular highlights, refraction, translucency, frostiness, per-layer and chromatic shadows; "lit from within". tvOS: 2–5 layers, parallax. visionOS: background + 1–2 layers, 3D emboss.
- Design flat, opaque, simple source art; split by Z-depth and by color for control; **don't bake in** highlights, shadows, bevels, blur, glows (system effects are dynamic). Clearly defined edges, no feathering. Vary opacity in foreground layers for depth (adjust in Icon Composer). Avoid sharp corners and thin lines.
- Export SVG for vectors (outline text), PNG for gradients/raster. **Never include the mask** (rounded rect/circle) in exports; supply square (tvOS rectangular) unmasked layers. Keep content centered (circular masks on watch/visionOS).
- Background: solid color or gradient set in Icon Composer; soft light-to-dark gradients harmonize with system lighting; use **System Light / System Dark** gradients instead of pure white/black; lean into **colored backgrounds** for better dark-mode distinction. Full-bleed opaque if imported.
- Simplicity: one core idea, minimal shapes, simple background; filled overlapping shapes with transparency/blur; dimensional shapes used consciously.
- **No text** unless essential (no "Play", "Watch", "New"); prefer illustration over photos; don't replicate UI or screenshots; no Apple hardware.
- **Six appearances** (iOS/iPadOS/macOS): Default, Dark, Clear light, Clear dark, Tinted light, Tinted dark. Annotate default, dark, and mono. Keep core features identical across appearances; dark derived from light, subdued, not overly bright; for mono make the most recognizable element white.
- Consistent design across platforms. Alternate icons need their own dark/clear/tinted variants and must stay closely related.
- Bitmap-only icons get auto-segmented into two layers; glass is applied only to large simple shapes. Use Icon Composer files for control.
- Specs: iOS/iPadOS/macOS 1024×1024 px square → rounded rect; tvOS 800×480 px; visionOS 1024 circular; watchOS **1088×1088** circular (don't use a black background; lighten it). Color spaces sRGB, Gray Gamma 2.2, Display P3. New simpler, evenly spaced grid with rounder corners concentric to UI and hardware.

## Images

- Points vs pixels; scale factors: iOS @2x/@3x; iPadOS, watchOS @2x; macOS, tvOS @1x/@2x; visionOS @2x+ (prefer vectors; raster above @6x hurts performance; high-quality filtering).
- Design at lowest resolution, control points on whole values, scale up.
- Formats: de-interlaced PNG (raster), 8-bit palette PNG when possible, JPEG/HEIC photos, stereo HEIC for spatial, PDF/SVG for flat art.
- Embed color profiles; test on real devices.
- tvOS layered images: foreground (characters, text), middle (secondary, shadows), opaque background; subtle parallax; safe zone; preview on a real TV.
- visionOS spatial photos/scenes: standalone views (sheets/windows), not inline; feathered glass background for text over them; minimal UI when immersive; large and centered; few at once.
- watchOS: avoid transparency except template images; autoscaling PDFs (38mm 90%, 40/42mm 100%, 41mm 106%, 44mm 110%, 45/49mm 119%).

## Branding

- Brand voice in all writing. Custom font OK for headlines/subheads (must support Bold Text + Dynamic Type); system font for body/captions.
- **Accent color judiciously**: primary actions, status (unread badges), selected tab icon. Move brand color into the **content layer** so glass picks it up.
- Express brand through **familiar components**; keep sizing, placement, behavior standard. Standard symbols, navigation, modality.
- Branding defers to content: no space wasted on logos; don't repeat the logo throughout.
- **Launch screen is not for branding**; put branding in a welcome/onboarding screen.
- No Apple trademarks in app name or images.


## Seen in the videos (icons)
- New icons are a few flat vector layers on a soft gradient; the system adds specular edges, frosted translucency and depth. Old hard-edged stacked art was simplified (Home, Mail).
- One Icon Composer file makes default, dark, clear and tinted (light/dark) for iOS, iPadOS, macOS, plus the round watchOS version. Check the mono/tinted preview: the foreground must still read in gray.
- Per-group glass settings in Icon Composer: specular, blur, translucency (e.g. 60%), shadow neutral or chromatic, opacity, blend mode, fill. Convert any text to outlines before export. Keep using the icon grid for alignment.
