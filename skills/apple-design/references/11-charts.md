# Charts and data visualization

Sources: HIG Charting data, Charts; WWDC22 *Design app experiences with charts* (110342) and *Design an effective chart* (110340).

## When to chart (app level)

- Chart when you want to **highlight** something: historical/predicted change, part-of-whole/progress toward a goal, comparison across categories. If people just need the data, use a sortable/searchable **list or table** instead.
- Charts are a strong attention signal: only the **most important** information becomes a chart. Ask how the chart serves the app's core goal (turn a transaction list into actionable insight).
- An effective chart is **focused** (few key insights, designed with intention), **approachable**, and **accessible**.

## Chart sizes and progressive disclosure

| Size | Behavior | Elements |
|---|---|---|
| Small / static (complications, Stocks thumbnails, Health trend platters) | Preview, tap to expand | No grid lines, labels, or interactivity |
| Medium / interactive (full width, not full height) | Precise values on touch, change time range | Axis lines + labels, selection tooltip |
| Large / exploratory | Deep investigation | Overlays, summary statistics, scopes |

- Link a small chart higher in the hierarchy to its expanded version; the expanded one must **preserve shape, values, colors, context, state**. Add information, never show something different.
- Offer summary rows under a chart (daily average, weekday vs weekend, best day) that update the chart when tapped.

## Design process (5 steps)

1. **Marks** (bar, line, point, area, stacked, grouped). Choose by goal and **test with real, messy data early** and edge cases (gaps/zeros).
   - Bar: compare categories, part of whole, sums over time; handles zeros/gaps gracefully.
   - Line: rate of change/trend; misleading over gaps (long connecting segments dominate).
   - Point: outliers, clusters, relationships between two properties.
   - Combine (line + points) for trend + individual values. Horizontal bars to differentiate a category-comparison chart from a time chart and to fit long labels.
2. **Axes**: **fixed** range when bounds are meaningful (battery 0–100%); **dynamic** when values vary widely (steps). Bars start at **zero**; non-bar charts may use a non-zero lower bound when differences live far from zero (heart rate). **Familiar tick sequences** (0, 20, 40…; 7-day steps for 30 days). Tune grid density (~4 horizontal lines for a medium chart; none for previews; fewer and lighter labels when interactive). Short vertical-axis labels in compact widths; units in the title; long category labels inside the plot area.
3. **Descriptions**: a title/summary that is informative in isolation, preferably with the **key takeaway** and a value ("Total Sales: 1,234 Pancakes", "Sales for the past 30 days are up 12%, totaling 1,234 pancakes", "Light rain expected to start in 9 minutes"). Use surrounding UI (screen title, segmented control "30 Days") for context. Descriptions don't replace accessibility labels.
4. **Interaction**: details on demand (scrub tooltip, time-range toggles), but **never require interaction to reveal critical info**. **Hit targets span the full plot height** and include padding, not the mark size. Support every input: touch, pointer, keyboard/Full Keyboard Access, Voice Control, Switch Control, VoiceOver; large focus indicators; logical navigation path (along X; or subsets for huge datasets) via `accessibilityRespondsToUserInteraction`, accessibility containers. Animate data changes **and** announce them (accessibility notifications) for VoiceOver/Reduce Motion users.
5. **Color**: enhance, never sole carrier. Add **shapes/patterns** (circles vs squares per series; Health's two blood-pressure point shapes); legends when needed. Color can mean something (battery red/green; stock gains are green in the US but **red in China**). **Balance visual weight** (equalize saturation/luminosity so no series looks primary) unless you intentionally highlight (recent period). Colors distinct by **name** (purple vs green, not purple vs pinkish purple), contrasting with each other and the background; test with color-blindness filters; Dark Mode, Light Mode, Increase Contrast. Separators between contiguous stacked segments. Removing color can highlight (Health min/max).

## Chart design system (multiple charts)

- **Familiar forms** (bar, line) for supporting charts; novel forms only if central to the app and **introduced explicitly** (Activity rings onboarding).
- **Consistency** for similar purposes; **intentional differences** signal different meaning: change only the description for a new time scope; add a distinct color for a different metric; change mark styling for a different subject + metric + range.
- Continuity among charts of the same dataset: same type, colors, annotations, layout, text.

## Layout

- Data most prominent; axes and descriptions support without competing.
- Maximize plot width in compact layouts. Align the chart's leading edge with surrounding views: put vertical grid labels on their trailing side; consider a trailing Y axis; anchor stray labels with ticks.
- Match size to function and detail.

## Accessibility labels for charts

- Swift Charts gives default per-mark elements + **Audio Graphs**; customize with a chart title and summary. Without Audio Graphs, describe chart type, what each axis represents, and bounds.
- Label each important element (or meaningful groups, e.g. Maps elevation "From 3.6 miles to 4.4 miles: climb 100 feet, descend 5 feet"; or one label for a tiny preview button).
- Context first, then value: "June 1, 36 pancakes". Spell out (June 6, not 6/6; 60 minutes, not 60m). No subjective words (rapidly, almost); use actual values. Describe what series represent, not their colors. Consistent axis order. Hide visible axis/tick labels from assistive tech.
- watchOS: glanceable, avoid complex interactions; defer depth to iPhone.

## Web translation

For React/JS projects use a charting library (Recharts, Chart.js, D3, Observable Plot) but apply the same rules: summary headline with takeaway, zero baseline for bars, ~4 gridlines, full-height hover/touch targets, keyboard-focusable data points with `aria-label="June 1, 36 pancakes"`, a visually hidden data table or `role="img"` + `aria-describedby` summary, shapes plus color, respects `prefers-color-scheme`/`prefers-contrast`.


## Seen in the videos
- Card pattern: small gray label ("Total Sales in Past 30 Days"), big bold value ("1,234 Pancakes"), then the chart, then rows of supporting facts (Daily Average, Weekday Average, Best Sales Day). Details go in rows, not on the chart.
- Write the takeaway as a sentence above the chart when it matters ("Sales for the past 30 days totaled 1,234 pancakes.").
- Axes: few gridlines on the trailing edge (0/20/40/60) and only first/last date labels. Thin bars with tight gaps for 30 values.
- Scrubbing highlights one bar with a rounded outline; VoiceOver label reads like "June 1, 36 pancakes" (no abbreviations).
- Two series: shape + color legend (circle vs square), and dim the unselected series.
- Range data uses floating min–max capsules (Health heart rate). Tapping a summary row highlights matching data with MIN/MAX callouts.
- A chart system reuses the same card for every metric, each with its own color (green, blue).
