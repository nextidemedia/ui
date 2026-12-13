# Responsive Support

Check layouts at 320 CSS pixels (narrow mobile), 390 (common mobile), 768
(tablet or narrow desktop) and 1440 (desktop). Choose breakpoints for the
content. Layouts must reflow between the four checkpoints too.

## What must still work

- Keep every required action and piece of information available after stacking,
  collapsing or moving content behind a disclosure.
- Keep horizontal scrolling inside bounded tables, timelines, charts or other
  content that cannot usefully stack. The page itself must fit the viewport.
  [Hand scrolling back at the edges](../DESIGN.md#scrolling).
- Check keyboard operation, visible and restored focus, touch targets, wrapping,
  safe areas, reduced motion and 200% zoom. Nothing should clip or become
  unreachable. Apply the
  [full accessibility requirements](../PRODUCT.md#accessibility--inclusion).

## Who verifies it

Check each changed responsive boundary in the
[playground](../README.md#run-the-playground) at every affected width. The
[browser targets](../e2e.config.ts) start at 390 and 1440. Some tests, such as
[dashboard selection](../tests/selection.e2e.ts), also resize to 320 and 768.
Check which widths your interaction actually exercises.

The consuming application verifies the complete workflow at all four widths,
including the mobile composition it owns.
