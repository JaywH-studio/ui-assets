# Writing and privacy

Sources: HIG Writing, Privacy, Inclusion (copy); WWDC26 *Principles of great design* (Responsibility).

## Writing (UX copy)

- **Voice**: decide who you're talking to and how they should feel (bank = trust, game = fun). Keep a **term list**; same word for the same thing everywhere.
- **Tone matches context**: serious and direct for errors/health; light and congratulatory for goals.
- **Clear and short**: every word earns its place; read it aloud. Plain language, no jargon, no gendered terms, localization-ready.
- Most important info first; split multiple ideas across screens.
- **Buttons and links are verbs**: "Send", not "Let's do it!". No "Click here"; descriptive link text ("Learn more about UX writing").
- **Consistent capitalization per element type** (e.g. title case for alerts, sentence case for headlines). Section headers in lists are now title-style (not ALL CAPS).
- **Multi-step flows**: start with "Get Started", move with "Continue"/"Next" (pick one), end with "Done".
- **Possessives sparingly**: "Favorites", not "Your Favorites". **Never "we"** in errors ("Unable to load content", not "We're having trouble..."). (Inclusion page: use *you* to address people; reserve *we* for the company when needed.)
- Device-correct verbs: **tap** on touch, **click** on Mac; brevity on watch and TV; TV screens are shared, so think about who's addressed.
- **Empty states**: welcome, explain, and give a button for the next action; don't put crucial info there.
- **Error messages**: prevent first; show next to the problem; no blame; say how to fix ("Choose a password with at least 8 characters" not "Password too short"); no "Oops!"/"Uh-oh"; frequent errors mean redesign the interaction.
- **Delivery method** by urgency: inline, notification, alert, action sheet.
- **Settings labels**: practical; describe what ON does; link directly to settings instead of describing the path.
- **Text fields**: label every field; hint/placeholder with format examples ("name@example.com"); inline errors that instruct ("Use only letters for your name") rather than scold or robotic ("Invalid name").

## Privacy

- **Ask only for what you need, only when needed**: request at the moment of use (tap on a feature), not at launch, unless the app can't function without it (navigation needs location).
- **Purpose strings**: brief, complete, active, specific, sentence case, ending with a period. Good: "The app records during the night to detect snoring sounds." Bad: "Microphone access is needed for a better experience." / "Turn on microphone access."
- **Pre-permission screens** (optional): exactly **one button** that opens the system alert, titled "Continue" or "Next" (**never "Allow"**); no close/cancel/skip; no extra actions unless legally required.
- **Tracking (ATT)**: never precede with misleading screens: no incentives, no fake request UI, no image of the alert, no annotations behind it. Show the system alert before collecting any tracking data.
- **Location button** (`LocationButton`) for one-off location use (attach location, find a store); customizable title, glyph fill, colors, radius; must stay legible and fit at all text sizes/languages.
- Respect Hide My Email and Mail Privacy Protection. Process on-device where possible. Use CloudKit encryption, Keychain for secrets, never plain-text passwords.
- **Auth**: passkeys first; Sign in with Apple; Password AutoFill; 2FA if passwords; Face ID/Touch ID/Optic ID to protect logged-in apps; never custom auth schemes.
- macOS: Developer ID signing, sandboxing, don't assume who's signed in (fast user switching). visionOS: ARKit data and hand tracking need Full Space + permission; gaze is private (system hover effects); no real back-camera feed.
- **Responsibility (WWDC26)**: ask "How could this be misused? Who'd be harmed? How do I prevent it?" For AI features anticipate wrong/unsafe outputs (e.g. allergens in recipes): previews, confirmations, disclaimers, or drop the feature if risk outweighs value.
- App Store privacy details (nutrition labels) must match reality.
