# Nextide UI Component Map

Use the tables to find [components](#components), [blocks](#blocks) or
[hooks](#hooks). Prefix the listed paths with `@nextide/ui/`.

## Upstream Workflow

1. Search this map and [the library](../packages/ui/src) before creating an
   app-local control. Import an existing control through its
   [public subpath](#import-shape).
2. Fix reusable behavior here. Keep fetching, domain state, product copy and
   workflow composition in the app. Propose a shared component or block when
   multiple apps need the same interaction.
3. Exercise the public export in the [playground](../apps/playground) and check
   [responsive behavior](responsive-support.md). Update this map for additions,
   renames and substantial changes to components, blocks or hooks.
4. After a [release](../README.md#releasing), update the app dependency and
   commit the lockfile. Avoid copying library code into the app.

## Import Shape

See [installation](../packages/ui/README.md#install) and
[Base UI trigger composition](../packages/ui/README.md#use). Import the named
control even when its implementation spans several modules.

```tsx
import { Button } from "@nextide/ui/components/button"
import { SingleCalendarDateRangePicker } from "@nextide/ui/components/date-range-picker"
import { NavigationPanel } from "@nextide/ui/blocks/navigation-panel"
import { ProgressiveSummaryRail } from "@nextide/ui/blocks/progressive-summary-rail"
import { useStagedDrawer } from "@nextide/ui/hooks/use-staged-drawer"
```

## Where To Look First

| Change                           | Guide                                                                                                                                                   | Source                                                                                                                         |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Typography, status and selection | [Type and numbers](#type-and-numbers), [focus and glow](#focus-and-glow), [feedback](#feedback)                                                         | [Styles](../packages/ui/src/styles)                                                                                            |
| Forms and overlays               | [Fields](#form-focus-and-popup-placement), [currency strings](#currency-entry), [in-place amounts](#in-place-amounts), [dialogs](#dialogs-and-controls) | [Components](../packages/ui/src/components)                                                                                    |
| Navigation and scrolling         | [Shell layout](#shell-layout), [press and selection](#navigation-and-early-loading), [search and motion](#search-and-motion)                            | [Blocks](../packages/ui/src/blocks), [hooks](../packages/ui/src/hooks)                                                         |
| Charts and evidence              | [Tooltips](#charts-and-tooltips), [series data](#line-item-graphs), [calendar windows](#creator-calendars)                                              | [Components](../packages/ui/src/components), [blocks](../packages/ui/src/blocks)                                               |
| Creators and bookings            | [Transfer](#creator-transfer-and-campaign-scheduling), [schedule bounds](#schedule-bounds-and-zoom), [edits and locks](#booking-edits-and-locks)        | [Schedule](../packages/ui/src/blocks/campaign-schedule-matrix.tsx), [transfer](../packages/ui/src/blocks/creator-transfer.tsx) |

Use the export name shown above a playground example, such as `DurationPicker`,
to find its implementation.

## Components

| Need                       | Start with                                                                                                                                                                                                                                                                                                                                                                                        |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Actions and commands       | `components/button`, `components/edit-toggle`, `components/badge`, `components/status-badge`                                                                                                                                                                                                                                                                                                      |
| Forms and inputs           | `components/input`, `components/currency-input`, `components/money-picker`, `components/field`, `components/label`, `components/checkbox`, `components/switch`, `components/slider`, `components/select`, `components/select-menu`, `components/autocomplete`, `components/token-list-editor`                                                                                                     |
| Choice controls            | `components/segmented-control`, `components/tabs`, `components/collapsible`, `components/dropdown-menu`, `components/dialog`, `components/popover`, `components/tooltip`                                                                                                                                                                                                                          |
| Date and schedule controls | `components/date-range-picker`, `components/duration-picker`, `components/schedule-control`                                                                                                                                                                                                                                                                                                       |
| Layout and surfaces        | `components/surface`, `components/card`, `components/separator`, `components/scroll-area`, `components/carousel`, `components/table`, `components/alert`, `components/notice`, `components/metric`, `components/kbd`                                                                                                                                                                              |
| Identity and feedback      | `components/toast`, `components/avatar`, `components/empty`, `components/progress`, `components/processing-text`, `components/scramble-text`, `components/spinner`, `components/skeleton`                                                                                                                                                                                                         |
| Data visualization         | `components/graph-tooltip`, `components/donut-chart`, `components/line-graph`, `components/line-item-graph`, `components/trend-bar-chart`, `components/signal-ridge-chart`, `components/hourly-pacing-chart`, `components/score-threshold-meter`, `components/score-ring`, `components/sentiment-meter`, `components/creator-flow-chart`, `components/data-ledger`, `components/platform-cluster` |

## Blocks

| Need                        | Start with                                                                                                                                              |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| App frame and navigation    | `blocks/app-shell`, `blocks/navigation-panel`, `blocks/navigation-user-menu`, `blocks/workflow-stepper`, `blocks/signal-plate`, `blocks/settings-modal` |
| Report building and reading | `blocks/report-context-builder`, `blocks/progressive-summary-rail`, `blocks/report-reader`, `blocks/report-rail`, `blocks/export-workbench`             |
| Creator workflows           | `blocks/creator-transfer`, `blocks/creator-scope-panel`, `blocks/campaign-schedule-matrix`, `blocks/pacing-configurator`, `blocks/fit-leaderboard`      |
| Operations and dashboards   | `blocks/dashboard-filter-bar`, `blocks/run-monitor-table`, `blocks/stream-selector`, `blocks/intelligence-progression-chart`, `blocks/evidence-drawer`  |
| Live/event safety           | `blocks/liveguard-cockpit`, `blocks/liveguard-incident-review`, `blocks/live-event-timeline`, `blocks/live-event-proof-modal`                           |

`WorkflowStepper` accepts explicit per-step completion when progress must
survive revisits. `CreatorScopePanel` keeps row actions beside its selection
button and supports content around the creator heading. `StreamSelector` can
show the same creator-scope controls. Disabled creator and stream rows stay
visible without changing selection. `ReportContextBuilder` supports multiple or
single selection. Locked and disabled rows cannot change, while editable rows
can expose Add.

## Hooks

| Need                                             | Start with                                            |
| ------------------------------------------------ | ----------------------------------------------------- |
| Hand nested scroll back at edges                 | `hooks/use-contained-scroll`                          |
| Staged drawer and compact-icon motion            | `hooks/use-staged-drawer`, `hooks/use-staged-sidebar` |
| Distinguish pointer and keyboard focus in fields | `hooks/use-field-focus`                               |

## Shared styles and controls

### Type and numbers

Use the [product type scale](../DESIGN.md#hierarchy) and the
[optional display face](../packages/ui/README.md#install) within the
[display limits](../DESIGN.md#typography).

The global stylesheet defines the v2 typography utilities `text-ui-brand`,
`text-ui-display`, `text-ui-headline`, `text-ui-title`, `text-ui-body`,
`text-ui-label`, `text-ui-caption`, and `text-ui-micro`. Use the first two only
for the primary product lockup and rare intro or report mastheads. Reserve Micro
for short badges and dense chart labels. Shared controls and blocks should use
the semantic roles instead of arbitrary font sizes or baseline offsets. `cn`
treats these roles as font sizes: a role beside a text colour keeps both, and a
later role or Tailwind size in `className` replaces the component's role.

Long-form report and evidence content can use `.typeset`. Tune only
`--typeset-size`, `--typeset-leading`, and `--typeset-flow`. The shared CSS owns
the semantic element treatment and keeps headings at Medium weight.

Changing counters, axes, and dense metrics should use `lib/format-number`'s
compact notation with at most three significant digits. Keep exact values
available in detailed tables and tooltips when the precision matters to a
decision.

### Focus and glow

Every shared control uses one keyboard-focus look: the border and a thin ring in
the focus colour (`--nextide-focus-ring-width`, 0.5px by default) plus a tone
halo. In class form that is
`focus-visible:border-ring focus-visible:ring-(length:--nextide-focus-ring-width) focus-visible:ring-ring focus-visible:shadow-glow-focus focus-visible:outline-hidden`.
Stylesheets use `nextide-focus-ring`. The transparent outline appears only in
forced-colours mode, where shadows are not drawn. Destructive controls keep the
shared ring and take a destructive halo. Form fields draw the same ring inside
their border, as described under [field focus](#form-focus-and-popup-placement).
Invalid fields use a muted red border without an extra ring at rest. Keyboard
focus adds the same emphasis.

Use `blocks/signal-plate` for a top-level summary with a current status. Its
accent follows the semantic status tone. Use `components/surface` for ordinary
work areas, forms, and operational containers. Those stay visually plain.

Choosable cards, rows, and tiles use the shared glow states from the global
stylesheet. Add `nextide-glow` to the interactive element, or pass `selectable`
to `Card` or `Surface`. Selection follows `data-selected`, `aria-pressed`,
`aria-selected`, or `aria-checked` on that element. Hover, keyboard focus, and
selection glow in one tone, set with `--nextide-glow-tone` on the element or an
ancestor. Nothing lifts. Use `nextide-glow-selected` when selection is decided
in code, `nextide-tone-border` for status such as recommended or playing, and
`nextide-glow-wash` or `shadow-glow-overlay` for hero and overlay light. Buttons
carry the focus halo, and primary buttons the hover glow, without extra classes.

The selected look comes from tokens: `--nextide-glow-border`, `-ring`, `-halo`,
`-halo-size`, `-backlight`, `-backlight-size`, and `-layer`. The default is a
soft backlight that spills onto neighbouring items. The selected item sits on a
higher stacking layer (`-layer`, effective for grid and flex items or positioned
elements) but never moves. Set the tokens on `:root` to change the default, or
put `data-nextide-glow="halo"` on an ancestor for a tighter halo. The
playground's Glow states example switches between them.

Clickable hover feedback changes color, border, glow, or emphasis without moving
the control. Reserve hover translation or scaling for non-clickable data
feedback where the motion communicates the inspected value.

Apply `nextide-effect-layer` to a glow or shine that must paint above adjacent
surfaces. When a scroll viewport would clip the effect, render its
non-interactive effect layer outside that viewport while keeping the content
inside it.

### Feedback

[Mount one Toaster and send a notification](../packages/ui/README.md#notifications).
Notifications announce politely without moving focus, close after four seconds,
pause on hover or keyboard focus, and support close and swipe dismissal. The
stack sits above content at the bottom right on desktop and spans the available
width on mobile, respecting safe areas and reduced motion.

`components/status-badge` owns status tone, compact sizing, and optional
indicators. Use `indicator="pulse"` only for a currently live or running state.
Use `indicator="none"` for categorical labels such as Review or Queued.

`components/processing-text` adds a length-aware shimmer to concise progress
copy. Choose `variant="classic"`, `variant="aurora"`, or `variant="flame"`. Use
the neutral tone for ordinary work in progress and `tone="processing"` for the
shared purple active state. `travelSpeed` sets the approximate characters
crossed per second and defaults to `5`, so text length changes duration rather
than perceived speed. Give related lines the same `syncLength` to keep their
shimmer cycles aligned. Use the longest line's character count. Reduced-motion
and forced-color modes render static text.

### Form focus and popup placement

Input, Select and Autocomplete use the same control radius and draw the shared
focus ring inside their border, with the shared halo, on keyboard focus. Pointer
focus uses only the turquoise border and stays quiet while typing. Autocomplete
owns focus on the complete input group. Consumers should not add a second
outline to its inner input or a second focus treatment to shared controls.

Select popups open below the trigger and align to its starting edge by default.
Use SelectMenu for ordinary choice fields, including campaign time zones, and
Autocomplete for searchable suggestions. Select is the underlying composition
primitive. SelectMenu owns the standard menu spacing and option presentation.
Use SelectMenu's triggerId to associate a visible field label with its button.
Selected options keep their checkmark. Keyboard/pointer highlight is separate.
To overlay the selected item on the trigger, compose `Select` with
`<SelectContent alignItemWithTrigger />`. `SelectMenu` keeps this option off.

### Currency entry

`CurrencyInput` edits USD with live dollar, comma-grouping, and decimal-dot
formatting. Pass an unformatted decimal string through `value` and
`onValueChange`. An empty string clears the amount and a trailing dot is
retained while typing. It accepts up to two fraction digits without converting
the value to a JavaScript number. Numeric conversion and domain limits belong to
the consumer. Negative amounts are disabled unless `allowNegative` is set.
Standard input labels, refs, disabled/read-only, and error attributes use the
same `Input` surface.

### In-place amounts

`MoneyPicker` reads as a formatted amount until it is edited, like
`DurationPicker`. Clicking the amount or its pencil opens the field in place.
Enter, the check, or clicking away confirms, and Escape keeps the previous
amount. `value` is a number in major units (`null` when unset) and `onConfirm`
receives the confirmed amount only when it changes. Whole units are the default.
`cents` adds a separate cents field that the decimal separator jumps to.
`currency` (ISO 4217, default USD) and `locale` (default en-US) choose the
symbol, its position, and the separators. `suggestion` shows muted and italic
while no amount is set and as the placeholder while editing. Enter or the check
on an empty field takes it as the amount, while clicking away leaves the amount
unset. `size="compact"` fits 24px rows. Give each picker a `label` such as
"Campaign fee" so its toggle reads "Edit campaign fee".

`EditToggle` is the pencil-to-check button both pickers share. Use it for other
in-place editors so they open, confirm, and return focus the same way.

### Dialogs and controls

Use `components/dialog` for shared modal focus, backdrop, close, and motion
behavior. Product blocks such as `SettingsModal` and `LiveEventProofModal` own
their content layout but compose that primitive instead of styling Base UI
dialog parts directly. Standard dialogs include card background, responsive
padding, and close-button clearance. Use `layout="flush"` when the dialog's own
header and body sections provide their spacing.

Give each `blocks/live-event-proof-modal` `evidenceFields` entry a stable `id`
so evidence rows preserve their identity when the list changes. Provide
`onAudioPlay` when rendering the block. Its audio control is always actionable.

The `components/segmented-control` fill variant changes label contrast exactly
where its moving selection indicator overlaps the label. The quiet and underline
variants keep their simpler state-color transition. Its Base UI toggle group
owns roving focus and Arrow, Home, and End keyboard navigation.

`components/carousel` owns its previous and next `Button` controls. Consumers
may reposition them with `className`, but should not have to add button variants
or repair the pressed-state transform.

## Shell layout

`blocks/navigation-panel` is the canonical sidebar navigation block. The smaller
`SidebarBrand` and `SidebarToggleButton` exports in `blocks/sidebar` only
provide its shared brand and collapse chrome. They do not implement a second
navigation model.

`blocks/app-shell` is viewport-bound. Its sidebar stays within the available
height while the main workspace and optional inspector own their vertical scroll
independently. Keep scrolling inside the shell. The `aside` prop only shows its
inspector at `lg` and above. Provide
[another way to reach its actions and content](responsive-support.md) on
narrower screens.

Its main workspace and inspector use `components/scroll-area`. Their scrollbars
fade briefly as content becomes scrollable or fits again, without shifting the
content width. Reduced motion skips the fade. The scrolling main element is
`[data-slot="app-shell-workspace"] main[data-slot="scroll-area-viewport"]`.
`ScrollArea` accepts `viewportProps` for semantic elements, labels and refs.

`blocks/app-shell` and `blocks/navigation-panel` form one edge-to-edge desktop
shell. The product lockup and navigation share a full-height rectangular left
rail. `AppShell` can place a rectangular top bar above the rectangular main body
through its `header` prop. Borders separate these three layout regions. Mobile
composition remains the responsibility of each product workflow. Both blocks
accept the same `density`: `current` is presented as Large and preserves the
spacious Nextide lockup, `compact` is the playground default, and `ops` gives
the densest navigation. All three support the same brand lockup. Density does
not change product-body components or the selected navigation treatment. The
Large navigation rail uses a 16-pixel inset and section gap. Compact uses 12
pixels. Ops uses a 10-pixel horizontal inset with 12-pixel section spacing.
Product bodies keep their own gutters.

### Navigation and early loading

`NavigationPanel.selectionStyle` defaults to a slowly animated soft fill and can
also render the active item as a rail, outline, or dot. Keep route and record
selection visually distinct. Report history uses a contained outline.

`NavigationPanel.onItemIntent` reports a mouse, pen or touch press on an item,
with its pointer type, before its click, so a product can start loading the
destination early. It may return a release function, which the panel calls when
the press ends without a selection (a cancelled touch or scroll, a pointer
dragged off while pressed, the pressed item being removed, the next press, or
unmount). A click that selects the pressed item takes over the work. Keyboard
selection calls only `onSelectItem`.

### Search and motion

`blocks/navigation-panel` includes section-aware search through the shared
autocomplete surface. The Search field is the input itself. Focusing it or using
an explicitly supplied `commandShortcut` filters navigation results directly
beneath the field. When collapsed, the icon opens that same field beside the
rail without expanding the full sidebar. Matching is deliberately conservative
and requires direct text matches across labels and their visible context.
Selection navigates through `onSelectItem`, while Escape and outside clicks
clear the query. Navigation does not register or display a keyboard shortcut by
default.

Navigation items can expose one level of `children`, an `expanded` state, and a
separate `action`. Use `onToggleItem` for disclosure and `onActionItem` for the
item action so opening a saved destination, opening its workspace, and creating
a new record remain distinct controls. Closed children remain searchable. Set a
section's `pinned` flag when a workspace switch must remain at the bottom of the
desktop navigation, directly above its footer. Narrow layouts keep that section
in the existing horizontal navigation flow.

Collapsed desktop item tracks follow `density` (44px for `current`, 40px for
`compact`, 38px for `ops` at the default root size). Keep the search label and
shortcut together so neither stretches as the drawer changes width.
[`useStagedDrawer`](../packages/ui/src/hooks/use-staged-drawer.ts) hides text
before icons settle into compact positions. On expansion, icons return first.
Preserve a direct path for each icon through changes in heading space, row
height and gaps. Reduced motion applies the final state immediately.

Pass `userMenu` to `blocks/navigation-panel` for the shadcn-style sidebar
footer: the shared block owns the Avatar trigger, up/down glyph, compact avatar
state, and Base UI dropdown containing Settings and Logout. Consumers provide
identity copy and the two product callbacks only. Footer actions remain below
the horizontally scrollable navigation at narrow widths.

## Charts and tooltips

`components/graph-tooltip` owns graph tooltip portaling, viewport clamping,
right-first placement with edge flipping, scroll dismissal, and the shared
series-row treatment. Charts continue to own hit testing, guide geometry,
labels, and value content. `components/signal-ridge-chart` point labels and
value labels are text because the chart renders them into SVG and accessible
names as well as its tooltip.

`blocks/intelligence-progression-chart` measures each rendered node and attaches
its SVG connectors to the horizontal equator of the actual circle edges. Curves
can bend between branches, but they always leave and enter at cardinal side
points. When the chart is narrower than 640px it switches to a taller two-branch
composition. Use the same seven stage IDs at every width so nodes and connectors
line up.

- Start with `queue`.
- Supply `vod-ingest` and `vod-analyze` on one branch, `chat-ingest` and
  `chat-analyze` on the other.
- Finish with `fuse` and `assemble`.

### Line item graphs

`LineItemGraph` accepts a canvas `height` in pixels, preserving the existing
274px/306px defaults when omitted. Without compact, heights retain room for the
axes and five value ticks (minimum 156px, or 178px with angled labels). Series
controls expose `data-slot="line-item-graph-controls"` for scoped layout
styling.

`LineItemGraph` also accepts `compact` to reduce axis whitespace, `glow={false}`
to remove series halos and control shadows, and `showPoints={false}` to hide
painted point markers while retaining point/day tooltips and keyboard access.

`LineItemGraph edgePadding={0.5}` adds half a day to each end of the horizontal
domain without changing the plot insets. The default is zero. `angled-day`
explicitly angles labels. `day` and `weekday-day` adapt to available spacing.

For weekday prefixes, supply `day.weekday` separately from `day.label` and
choose `weekday-day` or `angled-day`. Compact axes render the weekday and
separator slightly smaller and quieter while preserving full-size dates and
tooltips.

`LineItemGraphSeries.previousValue` supplies a real observation one bucket
before the first visible bucket. It extends the clipped curve without adding an
axis label, hover target, scale value, or displayed total bucket. The total line
uses previous context only when every active series supplies it. Omit
unavailable context. Future observations are never inferred.

A controlled `activeSeriesIds` is shown as supplied, ignoring unavailable or
disabled IDs. If none remain, no line or total is drawn and the series controls
stay usable. Omit the prop to start from `defaultActiveSeriesIds` or every
available series.

### Creator calendars

`CreatorFlowChart` accepts caller-owned `title`, `description` (pass `null` to
hide), creator `avatar` and `name` nodes, and `compact` for a fluid, denser
calendar. Supply week labels through `days` and inclusive column indices through
sessions. Without `onSessionsChange`, sessions are read-only.
`onSessionSelect(session)` optionally makes them keyboard-accessible actions.
Editing retains move and resize.

In compact read-only calendars, `CreatorFlowSession.continuesBefore` opens and
fades the left edge of a session that started before the visible window. Set
`CreatorFlowChart continuationFade={1 / 14}` for a half-day fade in weekly
columns. The default is 0.1 column. Sessions continuing beyond the right
viewport edge receive the same open, faded edge. Real ends retain their rounded
cap. This styling never changes session indices.

Compact read-only `CreatorFlowChart` supports `visibleStartIndex`,
`visibleColumnCount`, and `onVisibleStartIndexChange` for a bounded full
timeline. Navigation pans without replacing campaign rows. Dragging pans both
axes and reports the final fractional column. Campaign labels stay fixed
horizontally and dates stay fixed vertically. Give the chart a height to enable
vertical scrolling.

## Planning

### Creator transfer and campaign scheduling

`CreatorTransfer` keeps each list independently scrollable with `listHeight`
(default `20rem`). Search + Enter transfers the first eligible result and clears
that search. `disabledReason` makes an available creator unavailable to add and
shows why. Selected creators can still be removed. Tab retains normal document
focus order. `searchText` adds searchable category or game terms without
displaying them. Search matches partial words, accents, and a one-character
typo. Incoming `creators` order determines the available list order. Optional
controlled `lockedIds` and `onLockedIdsChange` add a separate lock button to
selected rows. The consumer decides whether a locked creator may be removed.
Transfers animate inside a stable-height layout. `onSelectedIdsChange` reports
each accepted add or remove immediately, including while a previous transfer is
animating. Transfer lists hide scrollbar chrome while retaining scrolling and
keyboard access.

### Schedule bounds and zoom

`CampaignScheduleMatrix` remains controlled. Set `minimumRows={5}` for a stable
empty board. Placeholder rows do not count as creators. `showMetrics={false}`
hides summary metrics. `campaignStartIndex` and `campaignEndIndex` mark the
inclusive campaign range within `days`, independently of the inclusive
`editableStartIndex`/`editableEndIndex` bounds (by default, all supplied days).
Display padding is supplied as ordinary days.

`CampaignScheduleMatrix` accepts `rowLabel` for creative and other schedule
lanes. Its default is Creator.

Set `overlapLayout="stepped"` to keep overlapping bookings in one fixed-height
lane. Two bookings share complementary stepped shapes. Three or more show a
compact overlap list for selecting each booking. Drag and keyboard previews
update the shapes before committing.

`blocks/campaign-schedule-matrix` derives day/week/month/quarter headers from
each slot's ISO `date`. `defaultZoom` sets the opening scale: `"day"`, `"week"`
(default), `"month"`, or `"fit"`. A fixed scale with a `today` slot opens with
that day, week, or month after one visible unit of history. `"fit"` spans
exactly the supplied slots edge to edge, without trailing display dates or the
standard minimum width, at the most detailed scale whose units keep their
minimum width (88px per day, 112px per week, 176px per month) beside the creator
column. When no scale fits it uses months, narrowed only while every header
label stays readable, and scrolls beyond that. A partial week or month shorter
than half the longest one may hide its label rather than truncate it. It settles
before the first paint and follows container resizes until the viewer zooms with
the toolbar or wheel. That zoom switches to the standard board, with its
trailing month dates and minimum width. Changing `defaultZoom` after mount has
no effect. Remount with a `key` to reopen at another scale.

Month zoom extends the consecutive daily view with an equal number of trailing
dates, keeping the board full width while bookings become narrower. Added dates
are display-only: booking indices and editable bounds remain within the supplied
days. Campaign marker labels sit in their own row above the header, on separate
lines when the boundaries are close. Boards without markers omit the row.

Inside the schedule board, wheel interaction steps between day, week, and month
zoom only while another level is available, then hands scrolling back to the
page. The top and creator legends remain inert. Pointer users can drag the board
horizontally. A drag suppresses the booking click while an ordinary click still
selects it.

### Booking edits and locks

Set a booking's controlled `locked` field to retain its exact date range. With
`onBookingLockChange(booking, locked)`, a lock tool appears beside scissors and
eraser. Clicking a booking while armed requests the new lock state. Locked
bookings retain selection and focus but cannot move, resize, split, or delete by
pointer or keyboard. The same state and tool work in expanded view.

**Move or resize.** With no tool active and `onBookingChange` supplied, drag a
booking to move it without changing its duration, or drag either edge to resize
by whole days. Focus the body or either edge and use Left/Right to preview,
Enter to save, Escape or blur to cancel. Pointer cancellation also discards the
preview. Blank rows retain timeline panning. Booking `title` accepts a React
node or a function of the displayed booking, including uncommitted edits, so
duration labels can follow a resize preview.

**Reorder creators.** The dedicated creator handle uses drag or Up/Down, Enter,
and Escape and calls `onCreatorOrderChange` with the reordered creator IDs. Rows
preview their new order during a drag. Drop or Enter commits, while Escape or
blur restores the saved order.

**Split.** With scissors active, `onBookingSplit(booking, splitIndex)` requests
a cut before the indexed day. The two inclusive ranges are
`[startIndex, splitIndex - 1]` and `[splitIndex, endIndex]`. The consuming app
assigns the second booking's ID. The header scissors tool previews the nearest
interior day boundary and both resulting durations on the targeted booking.
Click to cut. Focus a booking and use Left/Right, Home, and End to choose a
boundary, then Enter to cut. Adjacent bookings retain separate identities and
move independently. Resize handles stay visible and switch back to resizing when
used.

**Delete.** With `onBookingDelete(booking)`, Delete or Backspace removes the
focused booking, and the header eraser tool deletes a clicked booking. When both
`onBookingSplit` and `onBookingDelete` are supplied, a scissors sweep from the
first day to the last day (or back) also deletes. Short bookings use their outer
quarters. Partial sweeps do nothing. Deletion keeps the creator row and returns
focus to its handle, or the timeline when reordering is unavailable. Tools turn
off on a second toggle, Escape, a click outside the matrix, or changing expanded
view. The chart suppresses text selection during gestures.

The schedule's Expand button opens the existing large dialog surface with one
editable timeline. Closing restores focus to Expand and preserves zoom and pan.
An armed cut is cancelled. `onBookingSelect` is optional: omitting it leaves
only focus and temporary edit feedback. Creator additions, removals, and
reordering animate while retaining the minimum row floor. Reduced motion skips
animation.

Check edits in the playground and the [schedule](../tests/schedule.e2e.ts) and
[boundary](../tests/schedule-boundaries.e2e.ts) tests. Include padded bounds,
cuts, reordering and clearing creators while retaining five empty rows.

## Reorganization Guidance

Keep focused controls in `components`, prop-driven compositions in `blocks` and
reusable behavior in `hooks`. Reorganize only for repeated lookup problems or
ambiguous imports. Improve examples and this map first. Consider generating a
catalogue only if the map drifts, and splitting folders only if they become too
broad to scan.
