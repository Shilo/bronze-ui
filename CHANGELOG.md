# Changelog

## 0.4.8

- Publish Bronze UI to npm as `@shilobuff/bronze-ui`. The CSS, optional Svelte components and export paths are unchanged from 0.4.7. Existing GitHub archive pins still work. See the [install guide](README.md#install) to keep `@shilo/bronze-ui` imports when updating.

## 0.4.7

- Draw a select's arrow as the 16px chevron the other disclosure controls use, turned over while its list is open, instead of the browser's filled triangle.

## 0.4.6

- Give segmented choices and `.bu-row` the same pressed tint as `.bu-action`, and dim a disabled segmented choice, which no longer answers hover or press.

## 0.4.5

- Add canvas tool cursors as roles: `--bu-cursor-grab`, `--bu-cursor-grabbing` and `--bu-cursor-aim`. An ivory glove with a bronze cuff opens and closes, and an open-center ring aims. They are 32px vector drawings that stay sharp at every pixel density. Touch, forced colors and changed contrast keep the system cursors.

## 0.4.4

- Keep the selected fill and border visible while hovering direction controls, selected buttons, choices, and rows.

## 0.4.3

- Keep disabled primary actions and prices readable in both themes. Use the theme accent for native ranges with base styles or the .bu-range class.

## 0.4.2

- Keep a busy `Dialog` open through repeated Escape presses. Chromium closed it after focus left the dialog, as happens when the button that started the work becomes disabled.

## 0.4.1

- Keep the `Ring` stroke and fill on its circles, so a host rule that styles every `svg` icon cannot thin or fill it, and leave rings out of the shared icon sizes so `size` holds in notices, buttons and pages with `base.css`.

## 0.4.0

- Add `Ring`, the one spinner and circular progress indicator, drawn as vector strokes with a still track and a round-capped arc that turns by itself. It is sharp at every size and pixel density, unlike the rotated gradient it replaces, and the stroke follows its `size`.
- **Breaking:** `.bu-ring` is now an SVG recipe with `.bu-ring-track` and `.bu-ring-arc`. Use `<Ring />` for `.bu-ring.spin` and `<Ring value={n} />` for `--p`. `.bu-spinner` is removed; use `Ring`.

## 0.3.18

- Select tiles and tile-like actions on `aria-checked=true` only for `role=radio`. In 0.3.17 a checked checkbox tile or a checked menu radio row also took the selected accent and fill, which changed hosts that style those themselves. Specificity is unchanged.

## 0.3.17

- Select radio tiles on `aria-checked=true`: `.bu-tile` and the `outline`, `tile`, `field`, `row` and `direction` action variants now treat it like `aria-pressed=true` for color, border, fill, hover, dim, `data-selected` and forced colors. Existing `aria-pressed` users are unchanged.
- Add the section index: links with `.bu-action[data-variant=tab]` mark the current one with `aria-current` (`location` or `true`) exactly like a selected tab, without link underlines. Tabs keep their underline and focus ring.
- Add `data-changed` to `.bu-tabs` buttons, tabs and index links: a 6px accent dot 4px after the label for a section that differs from its default (CanvasText in forced colors). Decorative; describe the change with `aria-describedby`.
- Add `.bu-tile-note`, a muted second tile line for a price or note with tabular numbers, accent on a selected tile and `data-tone="success"` for a free price.
- Add `.bu-action[data-variant=value]`, a pressable value in a line of text with a dotted muted underline, accent hover and focus, and a 44px-tall hit area on coarse pointers that leaves the line unchanged.
- Add `.bu-action[data-variant=disclosure]` with `.bu-disclosure-title` and `.bu-disclosure-summary`: a full-width closed-section row whose trailing chevron turns over on `aria-expanded=true`.
- Add `.bu-stepper`, a joined minus, number field (`.bu-unit` or `.bu-input`) and plus group with shared seams and hidden native spin buttons.
- Add `.bu-frame-strip` and `.bu-frame`, a sideways-scrolling radio strip of pixelated frames with the tile border and an accent checked frame.
- Add `.bu-input-frame` and `.bu-input-foot`, a field frame around a borderless textarea and a muted inner footer, ringed only while the textarea has focus.

## 0.3.16

- Add a compact inline notice, `.bu-notice[data-size=compact]` (and `size="compact"` on `Notice`): 8px by 12px padding, control corners, the 3px tone stripe, an opaque 8% tone tint, 14px text and a 16px icon centered on the first line. It replaces host-made inline notices so sheets and toasts share one notice look.
- Add `data-tone="neutral"` to notices for plain information that needs no status color (muted stripe and icon).
- Set notice titles (`.bu-notice-content > strong`) to weight 600, the action weight, instead of the browser's bold.
- Give enabled tiles and tile option buttons the same pressed tint as `.bu-action`.

## 0.3.15

- Show an enabled gesture toggle (`.bu-gesture-track[aria-pressed=true]`) with an accent border and a new `--bu-gesture-toggle` fill: half the held thumb's opacity, so off, on and held step evenly in lightness, and the icon keeps the text color. Increased contrast and reduced transparency use an opaque 68% accent mix instead; forced colors use `Highlight` with `HighlightText`. This replaces 0.3.14's solid accent fill.

## 0.3.14

- Fill an enabled gesture toggle with the accent color and give its icon the on-accent color.

## 0.3.13

- Add `data-tone="accent"` to `.bu-popover-anchor`: the pointed popover's rim and arrow outline use the accent color, so a callout such as a first-run tip stands out from the controls it overlaps in both appearances. Neutral popovers are unchanged.

## 0.3.12

- Make quiet action hover follow the style guide (7% text) as a translucent tint, so it shows on sheets, menus and stage art alike; it was a surface fill that disappeared on surface-colored hosts.
- Add a pressed state to every `.bu-action` variant and to theme selects: one `--bu-action-press` tint over the action's own fill.
- Give theme selects a pointer cursor and the field hover fill.
- Add `fitSelects()`, which keeps theme selects at least as wide as their longest option (capped at the container and at a host's pixel `max-width`) because Chromium's `base-select` otherwise resizes to each chosen option. It remeasures on option, text (language) and visibility changes.

## 0.3.11

- Give `.bu-tile[data-dim]` the empty tile's dashed border and muted label, so a tile that is not visible right now reads without relying on art color (dark art, color blindness). A selected dimmed tile keeps its accent label and border color but stays dashed. Raise the grayscale art from 40% to 60% opacity, since the border and label now carry the state and 40% washed out light art and hid dark art.

## 0.3.10

- Make `.bu-tile[data-dim]` art grayscale at 40% opacity, so a tile that is not visible right now reads clearly in both appearances, including dark art on dark tiles. Selected borders, status glyphs and forced-colors styling are unchanged.

## 0.3.9

- Add `SegmentedControl` for short, mutually exclusive choices, with 48px minimum touch targets, native radio keyboard behavior, and a visible selection check.

## 0.3.6 - 2026-11-13

- Add the shared `.bu-ring` progress recipe with antialiased circular edges at small sizes, determinate percentages, and reduced-motion-aware spinning.

## 0.3.5 - 2026-11-13

- Add a `danger` tone to `.bu-tile-status` for a status that blocks the tile's action (red in both appearances, Highlight in forced colors). No breaking changes.

## 0.3.4 - 2026-11-13

- Add an optional indicator snippet to Notice, replacing its tone icon in a decorative 20px slot. Default icons, toast alignment, activation, and dismissal are unchanged.
- Verify custom/default icon sizing, tone colors, and actionable hit targets in Chromium and WebKit, plus the packaged Svelte type contract.

## 0.3.3 - 2026-11-11

- Own the translucent bronze joystick recipe in `.bu-gesture-track` and `.bu-gesture-thumb`: a lightly tinted track and 70% accent knob with a single accent edge, no neutral keyline and no drop shadow. Hosts retain geometry and input handling.
- Make the track backing solid for reduced transparency and increased contrast, and preserve explicit system-color materials in forced colors. Add Chromium/WebKit gesture material contracts.

## 0.3.2 - 2026-11-11

- Add `.bu-tab-text` (with `data-text`): tab text reserves its selected bold width, so selecting a tab never resizes it or shifts content-sized neighbors. No breaking changes.

## 0.3.1 - 2026-11-11

- Add `.bu-tab-label`: a tab that fills its row wraps its content in it, so the whole cell stays clickable (no dead gaps between targets) while the underline stays under the label. No breaking changes.

## 0.3.0 - 2026-11-11

- No breaking changes for upgraders from 0.2.8: everything here is additive (the `roving()` helper removed during development never shipped in a release).
- Add a vertical navigation rail appearance (`.bu-action[data-variant=rail]`, `.bu-rail-label`, `.bu-rail-dot` with `data-filled`): icon over a short label in a labelled `nav` list, with the current entry (`aria-current`, or `aria-pressed`) marked by accent text and a thin underline under the label.
- Add item tiles (`.bu-tile`, `.bu-tile-art`, `.bu-tile-label`, `.bu-tile-check`) with selected (`aria-pressed`), viewed-but-not-on (`data-selected`, a plain border), `empty` and `add` variants and a shared label baseline.
- Add tile status and options: `.bu-tile-status` (`data-tone=warning|hidden`) glyphs, `.bu-tile[data-dim]` dimmed art for an item hidden by another, and `.bu-tile-more`, an always-visible options button placed beside (never inside) the tile button; host sets size and position, and coarse pointers always get at least a `--bu-control` (44px) target. Forced colors keeps the status glyph and dashes dimmed tiles.
- Add sticky section headers (`.bu-section-head`, `.bu-section-title`, `.bu-section-count`, `data-current`) for one continuous list, with no header backing; `.bu-action` header actions are muted and take the accent on hover.
- Add framework-neutral behaviors exported from `@shilo/bronze-ui/svelte`: `edgeFade` (scroll-edge fades only toward remaining content, reacting to content size changes, `.bu-edge-fade`), `stickyFade` (content fades under pinned section headers, 10px inside and 10px below by default, read-then-write per frame) and `scrollToTop` (reduced-motion aware jump that resolves on the real `scrollend`). Keyboard focus movement stays host-owned.
- Add `.bu-scroll-hidden` for short rails that scroll without a visible bar, paired with edge fades.
- Add `.bu-toast-region`, a top-anchored toast stack centered over a host column, sized to its message and capped at 420px wide.
- Add `--bu-space-5` (20px) to the spacing scale.
- Forced colors removes the fade masks, outlines selected tiles, marks the current rail label and section header with Highlight (the header also underlined) and keeps tile options and status visible with system colors.
- Showcase: an equipment panel sample on Library; contracts: `tests/navigation.mjs` in both engines.

## 0.2.8 - 2026-10-27

- Add a theme-owned horizontal separator for grouping settings and actions, with host-owned spacing and dark/light contract coverage.

## 0.2.4 — 2026-10-26

- Keep disabled checkbox and switch labels visually inert on hover and press, with a disabled cursor while preserving pointer hit-testing for tooltips.
- Apply the same disabled-state guard to host-sized actions, native selects, rows and file controls, including semantic aria-disabled actions.
- Cover disabled controls in the independent no-base Chromium and WebKit contract across dark/light and narrow/wide viewports.

## 0.2.3 — 2026-10-26

- Add an optional four-side pointed popover shell whose arrow joins the surface border without a seam.
- Give the Help tooltip and the showcase API inspector matching pointers that track their triggers.

## 0.2.2 — 2026-10-23

- Keep floating-material blur in minified Chromium builds: author `-webkit-backdrop-filter` before standard `backdrop-filter`, because some CSS minifiers drop a standard declaration that precedes its prefixed alias. The packed-consumer test now asserts the minified output.
- Vertically center the selected value of customizable (`base-select`) selects when a host sets a taller fixed height.

## 0.2.1 — 2026-10-23

- Prevent repeated Escape from dismissing a busy Svelte Dialog; retain normal close/focus-return after completion.
- Allow host geometry to place the shared focus ring inside a fullscreen canvas with `--bu-focus-offset`.
- Use the field-boundary role for standalone selects and add a host-sized quiet select variant for bounded toolbars.
- Support ordinary element resets without base.css; fix independent badge/steps icon sizing and field-message/dialog-heading spacing.
- Give existing translucent action materials shared roles with opaque/system preference fallbacks.
- Make showcase scene tiles consume the shared tile recipe and demonstrate quiet native playback selection.
- Replace the stale coverage link with current standalone gates, retain historical extraction evidence, and document recipes/cascade/native-control limits.

## 0.2.0 — 2026-10-23

- Add host-sized `.bu-action` appearance variants, closed `.bu-select` fields, opaque `.bu-dialog-surface`, `.bu-focus` and flat swatch appearance.
- Share two-control joined seams through `.bu-joined`, including the optional small-screen stack; replace the showcase's duplicate seam recipes.
- Add scene sheet, diagram, gesture and tile material roles with opaque/system preference fallbacks.
- Add semantic scene reading roles and document the package appearance / consumer geometry boundary.
- Extend the independent no-base consumer contract with dark/light action states, hostile foregrounds, compact host geometry, joined controls and opaque dialogs.

## 0.1.1 — 2026-10-23

- Fix multiline `.bu-code` surfaces fragmenting inside ordinary disclosure containers.
- Move native select option/picker theming into shared scoped recipes; add `.bu-select` for compact host-sized selects.
- Cover plain-container code layout, light/dark selects and unrelated host controls in browser regression tests.

## 0.1.0 — 2026-10-23

Initial CSS-first Bronze theme with native light/dark modes, transparent-track scrollbars, semantic states and optional Svelte Field, ChoiceGroup, Help, Notice and Dialog components. Includes independent component showcase and package/browser verification.
