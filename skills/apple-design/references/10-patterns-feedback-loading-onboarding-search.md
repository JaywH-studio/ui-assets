# Patterns: feedback, loading, onboarding, search

Sources: HIG Patterns index, Feedback, Loading, Onboarding; WWDC26 *Design intuitive search experiences* (292); HIG Designing for games; Accessibility.

The HIG Patterns index also covers: Charting data (see 11-charts.md), Collaboration and sharing, Drag and drop, Entering data, File management, Going full screen, Launching, Live-viewing apps, Managing accounts, Managing notifications, Modality, Multitasking, Offering help, Playing audio, Playing haptics (see 12-haptics.md), Playing video, Printing, Ratings and reviews, Searching, Settings, Undo and redo, Workouts. When reviewing a project that leans on one of these, consult the live HIG page (developer.apple.com/design/human-interface-guidelines/<slug>.md).

## Feedback

Feedback communicates status, success/failure, warnings about negative consequences, and chances to correct mistakes. **Match delivery to significance**: passive status for info people check when they want; interruptions only for things like data loss.

- **Multi-channel and accessible**: color + text + sound + haptics so it works silenced, looked-away, or with VoiceOver.
- **Integrate status in place** (Mail's toolbar subtitle "Updated just now · 3 unread").
- **Alerts only for critical, ideally actionable info**; overuse kills their impact.
- **Warn only for unexpected, irreversible data loss**; don't warn when loss is the expected result (deleting a file).
- **Confirm completion only for significant tasks** (Apple Pay success); otherwise people assume success and only need to hear about failure.
- **Explain why a command can't run** ("Can't get directions to and from the same location").
- Undo over confirmation for most destructive actions (Agency principle); confirm twice in Assistive Access.
- watchOS: no indeterminate spinners; promise a notification instead.

## Loading

"The best content-loading experience finishes before people become aware of it."
- **Show something immediately**: placeholders/skeletons that get replaced.
- Let people do other things while loading (background loading).
- Long waits: show tips, hints, new features; estimate time accurately.
- Large assets: Background Assets framework after install/update; games: playable within the initial install, download ≤30 min.
- Progress indicators: **determinate** when duration is known, **indeterminate** when not; custom loaders are fine in games.
- watchOS: avoid loaders; if 1–2 s needed, a loader beats a blank screen.

## Onboarding

Ideally unnecessary. If needed: **fast, fun, optional**, after launch (not part of it).
- **Teach by doing** (interactive, safe to try).
- Prefer **context-specific tips** near the relevant UI (TipKit) over one big flow.
- Required flows: brief, enjoyable, nothing to memorize.
- Tutorials optional; if skipped, never re-show automatically; keep findable in Help/Settings.
- Teach your app, not the device/OS.
- Splash screens brief; launch screens never branding.
- Don't block on downloads; no licensing text in onboarding.
- **Postpone setup and customization**; sensible defaults.
- Permissions: in onboarding only if the app can't function without them (explain the benefit); otherwise at first use.
- Ratings and purchase prompts only after real engagement.
- Typography in onboarding is now bolder and left-aligned.

## Search (WWDC26)

- Keep the search field's core look; magnifying glass is universal.
- **Placement**: iPhone bottom toolbar preferred (field animates up with keyboard); inline field stays at top; or a dedicated **Search tab** (room for suggestions before typing); or a toolbar button that opens the keyboard immediately when people know what they want (recent calls). Placement implies scope: make the scope obvious. iPad/Mac: toolbar top-trailing (results in detail view) or sidebar (filters sidebar content); keep iPad and Mac aligned.
- **Recent searches**: inline on focus (iOS), menu (iPad/Mac toolbar), alongside suggestions in a Search tab; be selective; let people delete them.
- Results fast as people type; **predictive suggestions** that complete the query, visually distinguishing typed vs predicted text; limit suggestions so results stay central.
- Start broad, then **narrow**: scope bar (All Mailboxes / Current), contextual filters only, **search tokens** (natural-language filters, combinable) paired with visible filters, never replacing them.
- **No results**: `ContentUnavailableView.search(text:)` with symbol, title, subtitle, and the query echoed to catch typos.
