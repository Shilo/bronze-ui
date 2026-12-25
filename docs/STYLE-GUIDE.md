# Bronze theme style guide

Bronze UI v0.2.1. Shared visual and interaction contract. The showcase demonstrates the theme independently of any application backend.

## Ownership and native appearance

For a settings action whose related feature is enabled, use `data-active="true"` (or an empty attribute) on `.bu-action`. It is a visual-only accent foreground, not an ARIA toggle, tab selection, popover-open state or selected surface. Missing, false and unsupported values are inactive. Normal hover materials, disabled dimming, primary contrast and host geometry remain unchanged. Forced colors uses the same Highlight outline as selected actions. Accessible names and feature controls remain the host's responsibility. The foreground guarantee covers default, quiet and outlined actions; specialized variants such as rail keep their own descendant-icon styling.

`styles/base.css` contains optional document-wide defaults; `styles/tokens.css` owns semantic colors, typography, shared geometry, materials and preference fallbacks. `styles/components.css` owns reusable control recipes. `src/lib/*.svelte` owns repeated behavior: labelled fields, help, dialogs, exclusive choices and notices. `showcase.css` owns only this gallery's composition and the explicitly scoped bridge to the existing `RequestFields` component. `App.svelte` supplies local example data and interactions.

Dark and light are complete native modes. Set `data-theme` on the document root and its matching `color-scheme`. All authored UI uses semantic variables; native inputs, selects and scrollbars receive the same scheme. Default to dark, retain an explicit choice, and expose one ordinary sun/moon button labelled **Light mode** or **Dark mode**, naming the action. Do not expose palette names as switcher options. The lab uses a separate storage key from the application.

Never implement light mode by inverting, tinting or filtering a container. Theme changes replace scene assets and UI roles; actual source character pixels remain unchanged. Equipment palette colors are artwork data, not theme tokens. Reflection is a separate optional rendering layer, never a shader over the source sprite.

| Semantic role | Dark | Light | Use |
| --- | --- | --- | --- |
| Canvas | `#111317` | `#EEEAE2` | App backing and scene reading gradients |
| Surface / field | `#202329` | `#FAF7F0` | Work surfaces and legible inputs |
| Text | `#F2EEE6` | `#25282D` | Primary text and icons |
| Muted | `#B8B5AD` | `#5E625F` | Useful secondary text; never imply disabled by this role alone |
| Accent | `#C9A66B` | `#76562F` | Primary action, focus, selected marker |
| On accent | `#111317` | `#FFFFFF` | Text/icons on the filled action |
| Success | `#84C79A` | `#226C43` | Confirmed successful state |
| Warning | `#E7BC75` | `#775319` | Reviewable concern |
| Danger | `#F2A099` | `#A3312F` | Failure/destructive action |
| Information | `#9BBCE5` | `#345F8E` | Neutral explanation |

These values are documented here for review; CSS is their runtime source. Never copy these literals into a new control. Derive field borders from 80% muted + surface, decorative dividers from 27%, selected fill from 13% accent and hover fill from 7% text. A subtle divider is not a sufficiently visible field boundary. Status always includes readable text and, where appropriate, a distinct icon.

Use `<hr class="bu-separator">` for a quiet horizontal boundary between related groups, such as settings and actions. The recipe uses the decorative line role in both modes; the host owns surrounding spacing.

## Three material roles

1. **Scene:** open world with local reading gradients, no enclosing dashboard card. Identity on the left; equipment controls on the right on desktop. Preserve the character as the focal point.
2. **Floating:** a small playback bar or contextual popover. Toasts use the opaque feedback surface described below. Use 92% surface backing with a restrained 12 px backdrop blur, one rim and one small elevation shadow. Legibility must come from the backing, not the blur. Never nest floating filters or filter a sprite ancestor.
3. **Work:** opaque surface for forms, review, request data and dialogs. Long reading tasks do not benefit from distracting scenery through their text.

Apple Liquid Glass inspires separation of content and controls, not optical imitation. Material 3 Expressive informs semantic roles and emphasis, not a new visual identity. GlassKit remains a historical comparison, not a dependency of this implementation. The [research review](RESEARCH.md) records evidence and counterarguments.

## Typography, geometry and visual hierarchy

- System UI (`Segoe UI`, system fallback), 16 px body and 14 px secondary text, line height 1.5. Use Georgia only for display names/section headings; action labels and dense dialog titles stay in the UI face. Monospace belongs to data/code. Numerals align with tabular figures where compared.
- Control / panel / dialog radii: 8 / 12 / 16 px. A switch and color swatch are deliberate circular exceptions. Avoid making every action a capsule. Corners express grouping, not a hierarchy of decoration.
- Spacing scale: 4, 8, 12, 16, 20, 24, 32 px (`--bu-space-1` to `--bu-space-8`; 20 px is `--bu-space-5` for comfortable side margins). Joined direction/mirror controls share their boundary; groups retain breathing room. Catalog cards are specimen groupings, not a proposal to put cards around every in-world control.
- Ordinary controls are at least 44 px high. Touch controls should be at least 44 × 44 px including landscape; a small icon may sit inside that target. Desktop compact controls can be narrower when clearly separated. Do not expand invisible targets into neighbours.
- Use a border for identifying an input; reserve shadows for elevation. Primary emphasis should be scarce. Disabled opacity is not a usable secondary-text treatment: show the reason nearby and retain context.
- Keyboard focus uses a 2 px accent outline with 3 px offset. Scrollports need at least 5 px paint room. Do not clip palette selection rings or focus to solve alignment problems.

## Canvas tool cursors

Use `cursor:var(--bu-cursor-grab)`, `var(--bu-cursor-grabbing)` and `var(--bu-cursor-aim)` only on a surface the pointer works on directly: a stage or image that is dragged, held or aimed at. Buttons, links, fields, sliders and resize handles keep the system cursors people know. Each role already names its system fallback, and touch, forced colors and any contrast preference get that fallback alone.

The drawings stay within 32 by 32 px, the largest size every browser shows near a window edge, with the hotspot in the center. They carry their own dark outline because the art below can be any brightness, so one set serves both appearances. Their colors are literals: a cursor image cannot read CSS variables. Pair a cursor with another sign of the tool, since touch and keyboard users never see it.

## Component and state contract

| Family | Shared recipe / behavior | Required states and rules |
| --- | --- | --- |
| Actions | `.bu-btn`, primary / quiet / danger | Default, hover, pressed, focus, disabled, busy. Preserve an action label while busy; stop duplicate activation. Destructive actions use explicit consequences and confirmation where warranted. |
| Text/search/password/number/select/textarea | `Field`, `.bu-input`, `.bu-unit` | Persistent label, hint/error association, editable, disabled; invalid text + visual marker on the joined wrapper. Readonly is a demonstrated extension, not an assertion that every current form uses it. |
| Checkbox / switch | Native inputs, `.bu-check`, `.bu-switch` | Label is part of the target. Switch is an immediate on/off setting, checkbox a form choice. Keep keyboard semantics and visible on/off shape. |
| Exclusive choices | `ChoiceGroup` | Radios with checked state, checkmark and roving focus; arrows/Home/End operate the group. Do not announce radio semantics without implementing behavior. |
| Tabs | `.bu-tabs` + creator tab handler; host-sized `.bu-action[data-variant=tab]` | Active marker, `aria-selected`, matching labelled panels retained with `hidden`, roving focus and arrows/Home/End (host behavior). Put Help outside the tablist. A switch between views without panels is a `role=group` of `aria-pressed` buttons, not tabs. Tabs that fill their row wrap their content in `.bu-tab-label`, so the whole cell is a target and the underline stays under the label. Wrap tab text in `.bu-tab-text` with the same text in `data-text` so it keeps its selected width and never shifts its neighbors. A section index that scrolls one page instead of switching panels is a labelled `<nav>` of ordinary links with `class="bu-action" data-variant="tab"`; mark the current one with `aria-current` (`location` or `true`) instead of `aria-selected`. It looks exactly like the tab row, has no underline on its links and keeps the shared focus ring; it has no tab panels and no arrow-key roving. `data-changed` on a `.bu-tabs` button, a tab or an index link adds a 6px accent dot 4px after its label for a section whose values differ from their defaults (inside `.bu-tab-label` when present, so the underline runs under it). The dot is decorative: put "Changed" in `aria-describedby` so the name stays stable. `data-changed="false"` shows none. |
| Navigation rail | `.bu-action[data-variant=rail]`, `.bu-rail-label`, `.bu-rail-dot` | Jumps within one continuous list, so it is navigation, not tabs: a labelled `<nav>` holding a list of buttons, the current one with `aria-current` (`location` or `true`; `aria-pressed` also styles). The current entry marks its label (accent text and a 1px underline); an optional `.bu-rail-dot` shows a filled state with `data-filled`. Host keeps arrows/Home/End focus movement if offered. |
| Item tiles | `.bu-tile`, `.bu-tile-art`, `.bu-tile-label`, `.bu-tile-check`, `.bu-tile-status`, `.bu-tile-more` | Art above a label on a shared bottom baseline; selected via `aria-pressed` (accent border, selected fill, check); `data-selected` marks a tile shown in details but not on (a plain border, no accent); `data-variant=empty` is dashed for removing an item, `data-variant=add` uses the outline material for creating one. `.bu-tile-status[data-tone=warning\|hidden]` is a glyph slot whose words also go in the tile's accessible name; `data-dim` marks an item that is not visible right now (hidden by another item, or absent from what is shown) with the empty tile's dashed border and muted label plus grayscale art at 60% opacity, so it reads without color; a selected one keeps its accent label and border color but stays dashed. Put the reason in the accessible name. `.bu-tile-more` is an always-visible options button (no hover-only reveal) that sits beside the tile button in a shared wrapper, never nested; give it `aria-haspopup`, `aria-expanded` and a name such as "More options for {item}", and a 44px hit area (coarse pointers get a `--bu-control` minimum from the theme). Host sets tile size, grid and corner placement. Radio tiles (`role=radio`) select on `aria-checked=true` with the same accent border, fill, hover, dim and forced-colors outline as `aria-pressed`; never put both attributes on one tile. Tile-like actions (`outline`, `tile`, `field`, `row`, `direction`) accept `aria-checked` the same way. Only `role=radio` selects this way: a checked checkbox tile or menu radio keeps the host's own look. `.bu-tile-note` is a second line for a price or note: muted, 87.5% of the tile's text, tabular numbers, accent when the tile is selected, and `data-tone="success"` for a free price. |
| Continuous sections | `.bu-section-head`, `.bu-section-title`, `.bu-section-count`, `stickyFade()`, `scrollToTop()` | Sticky header with no backing; content fades across its lower edge only while it is pinned (10px inside, 10px below by default). `data-current` marks the section a rail or tab points at. Trailing actions are ordinary quiet icon actions (`.bu-action`) with accessible names, muted at rest and accent on hover; disabled actions keep the shared disabled state. |
| Creation controls | `.bu-action[data-variant=value]`, `.bu-action[data-variant=disclosure]`, `.bu-stepper`, `.bu-frame-strip`, `.bu-input-frame` | See "Creation controls" below. |
| Scroll edges | `.bu-edge-fade` + `edgeFade()`, `.bu-scroll-hidden` | Fade only toward remaining content. Hide a scrollbar only on a short rail that also fades and stays wheel, touch and keyboard scrollable; never on a reading list. |
| Direction/mirror | Joined buttons | Independent pressed/selected semantics, accessible direction labels, reversible mirror action, coarse-pointer targets. This lab is a style sample, not production rig logic. |
| Color / ramps | Native color input, `.bu-swatch`, `.bu-ramp` | Accessible names, selected ring, unclipped focus, real Reset. Art ramp colors remain outside semantic UI palette. |
| File | Native file input | Reachable browser picker and visible filename. A custom wrapper must not break native selection or imply an upload occurred. |
| Lists/cards | `.bu-row`, `.bu-list-item` | South-frame thumbnail, stable item identity through filtering, selected vs worn state, empty/search states. Separate row actions from selection; do not nest buttons. |
| Disclosure/data | Native `details`, `.bu-data`, `.bu-table`, `.bu-code` | Long text wrapping, named keyboard-scroll regions, readable identifiers. The showcase adapts the original MIT `RequestFields.svelte` with a scoped token bridge. |
| Activity | Native progress, `Ring`, `.bu-steps` | Determinate progress only with known values; text for indeterminate and reduced-motion states. Distinguish queued, running, failed, completed, cancelled and unknown outcomes. |
| Feedback | `Notice`, `.bu-badge`, `.bu-toast` | Severity has text/icon, not hue alone. Announce new relevant feedback, not every static showcase notice. Keep recovery information after a toast disappears. |
| Dialog | `Dialog` / native `showModal()` | Named modality, contained keyboard focus, reachable scrolling/footer, Escape, explicit close and focus return. Return to the visible popup owner if launched from its action list. |
| Action/API popovers | Native `popover=auto` | Light dismiss and Escape; allow Tab to leave. Native `popovertarget` supplies relationships. Do not claim menu semantics for a generic action list. |
| Help | `Help` / native manual popover | Pointer hover, keyboard focus and activation/tap; readable hoverable content; outside pointer or Escape dismisses it. First Escape closes help before its parent dialog. |

Mobile dialogs become bottom sheets; shallow landscape uses a side panel. These are the same shell and behavior, not duplicate implementations. Work fields retain the same tokens in every presentation. Blocking dismissal during the short local export simulation demonstrates a busy state; production must decide cancelability based on the actual operation, especially paid work. This is not blanket permission to trap a user in a long request.

## Creation controls

A **recap value** (`button.bu-action[data-variant=value]`) is a value inside a line of text that jumps to where it is set, such as "8 directions · Low top-down · 64 px". It shows the text color with a dotted muted underline, turns accent with a solid-color underline on hover and keyboard focus, uses the shared focus ring 2px out and the shared pressed tint, and dims when disabled. It sets no size: the host places it in the line and writes the middle dots (`aria-hidden`). On coarse pointers a pseudo-element gives it a 44px-tall hit area without changing the line's height; keep neighboring lines far enough apart that those areas do not swallow each other.

A **disclosure row** (`button.bu-action[data-variant=disclosure]` with `aria-expanded` and `aria-controls`) closes one section in place: `.bu-disclosure-title` (weight 600), `.bu-disclosure-summary` (one muted line that ellipsizes) and a trailing `svg`, such as Lucide `chevron-down`, that turns over when `aria-expanded=true` (instantly under reduced motion). It is full width with quiet action hover, pressed and disabled states; the host sets its height, padding and font size.

A **stepper** (`.bu-stepper`, a `role=group` with a name) joins a minus `.bu-action[data-variant=field]`, a narrow number field and a plus action with shared 1px seams and outer corners only. The field is `.bu-unit` (number input plus its unit label, centered tabular digits, native spin buttons hidden) or a plain `input.bu-input`. Disable an end at its limit; the host keeps the input's own `min` and `max`, widths and 44px targets.

A **frame strip** (`.bu-frame-strip`, a `role=radiogroup`) is a row of `.bu-frame` radio buttons holding one `img` or `canvas` each, drawn pixelated. Cells use the tile border and material; `aria-checked=true` takes the accent border and selected fill; forced colors adds a Highlight outline. The strip scrolls sideways and keeps 5px of focus paint room; pair it with `.bu-edge-fade` (`data-axis="x"`, `edgeFade({ axis: 'x' })`) and, for a short strip, `.bu-scroll-hidden`. Previous and next buttons and arrow-key roving are the host's.

A **description field** (`.bu-input-frame`) wraps a `textarea.bu-input` and a `.bu-input-foot` row in one field border: the frame takes the field's border, background, invalid marker, readonly dash, disabled dimming and the focus ring while the textarea has keyboard focus; the textarea inside loses its own border and ring. Footer text (reference image action, character count) is muted, 14px and tabular; footer actions keep their own focus ring and do not ring the frame. The host sets the textarea's rows and the footer's padding.

## Accessibility and rendering fallbacks

Scrollbars use one shared pair: muted Bronze thumb (60% secondary text + 40% accent), transparent track, as explicitly requested. The thumb sits over the existing page/panel instead of adding a background strip. The result is warm and quiet in both modes without bright glow, gradients or decorative glass. Standard `scrollbar-color` inherits through nested scrollports; keep `scrollbar-width:auto` so the browser retains native hit areas and platform scrollbar sizing where supported. Track transparency does not promise overlay scrollbars: classic-versus-overlay is controlled by the OS/browser, and the prefixed fallback can use classic gutters. Do not hide scrolling or shrink the grab target just to look minimal. Browsers without standard color support use a 14 px prefixed fallback with an inset rounded thumb. Forced colors returns to `auto`. Native popup/OS picker chrome remains browser controlled. [MDN scrollbar color](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/scrollbar-color), [Chrome scrollbar styling](https://developer.chrome.com/docs/css-ui/scrollbar-styling).

Normal body text targets 4.5:1 against its actual backing; meaningful boundaries/focus/state indicators target 3:1 where the criterion applies. Decorative dividers need not meet the same threshold. Test composited text/fill contexts, not only token swatches. Contrast math does not replace keyboard and screen-reader verification. [WAI text contrast](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html), [non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html).

With reduced transparency or increased contrast, floating surfaces become opaque and lose the blur. Unsupported backdrop filtering also receives opaque backing. Forced colors replaces semantic colors with system colors in **both** schemes; necessary selection outlines remain. Reduced motion removes decorative transitions/spinners while labelled user-controlled sprite playback remains available. Browser propagation of OS preferences varies; default styling must already be legible.

Use native HTML first. Prefer real buttons, labels, details, dialog and popover to recreated generic div controls. Still test labels, focus restoration and custom keyboard behavior: native elements do not solve application state mistakes. [MDN color-scheme](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/color-scheme), [WAI dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/), [hover/focus content](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html), [target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html).

## Behaviors (`@shilobuff/bronze-ui/svelte`)

`edgeFade`, `stickyFade`, `scrollToTop` and `fitSelects` are plain DOM functions that return cleanup, usable as Svelte attachments. `fitSelects` measures a hidden copy of each `select.bu-input`/`select.bu-select` with every option chosen and sets `--bu-select-fit`, which the theme applies as a minimum width capped at 100% of the container (and at a host's own pixel `max-width`); it watches the root for new selects and option or text changes, and measures a hidden select once it has a size. Keyboard focus movement is host behavior. `edgeFade` sets `--bu-fade-start` and `--bu-fade-end` on scroll, on resizes of the container or any child, and on content changes. `stickyFade` masks the siblings that follow each header from `inside` px above its lower edge to `outside` px below it, only while the header is pinned, and clears the mask otherwise; each frame reads all geometry before writing, and it corrects for scaled ancestors. `scrollToTop` scrolls a target to the top of its container (smooth, or instant under reduced motion) and resolves on the real `scrollend` (a long safety timeout only; a short delay where `scrollend` is unsupported; immediately when instant), so hosts can suspend scroll-spy during the jump. Forced colors removes both masks; selection outlines and the current header's underline remain.

## Adding a control

1. Find its existing family in the inventory and reuse its recipe/behavior. A one-off layout is not a reason for a new generic framework component.
2. Add a semantic role only when existing roles cannot express its purpose. Define both themes and preference fallbacks together.
3. Add its real states to the showcase with clear local sample behavior. Do not fabricate paid results, progress or coverage.
4. Verify dark/light, keyboard, touch portrait/landscape, 320 px reflow, long text, native overlays, errors and high contrast. Capture equal-size evidence and request independent review.
5. Update this guide and the coverage matrix. Do not claim the whole app migrated when only a specimen was added.

See [README](../README.md) for commands, test evidence and limits. Physical-device GPU/battery, full assistive-technology testing, actual paid/recovery workflows and specialized production layouts are outside this isolated proof.

## Native menus and code surfaces

Selects with `.bu-input` use shared dark/light option colors and a styled native top-layer picker where supported; other browsers retain their OS picker. Use `.bu-select` alone when the host owns compact control dimensions, such as animation playback. Neither recipe styles unrelated host selects. Keep picker materials in `styles/components.css`, not a consumer override.

`.bu-code` is a block surface for multiline data, including code inside a disclosure. It owns padding, wrapping and one continuous border without relying on a grid parent to change its display. Use plain `code` for inline identifiers.

Scene scrim placement, canvas centering, panel stacking, popover anchors and screen-specific spacing remain consumer layout. Changes to shared colors, native field/picker appearance or generic code surfaces belong here and require a versioned release plus consumer lockfile update.


## Appearance-only integration (0.2.0)

Existing interfaces can adopt shared appearance without adopting the gallery composition or full control dimensions. Import tokens and components, leaving `base.css` optional. Place layout, font sizes, target sizes, spacing, popup z-order and responsive breakpoints in the host stylesheet. The package owns the following appearance contracts:

| Recipe | Package ownership | Host responsibility |
| --- | --- | --- |
| `.bu-action` | Inherited type, corners, hover/disabled/focus/pressed states; `primary`, `outline`, `tile`, `field`, `row`, `direction`, `tab` variants | Element semantics, readable inherited text for unfilled actions, width/height/padding, grouping and activation |
| `.bu-select` | Closed field colors/border/corners and scoped native option/picker styling | Closed control dimensions, persistent name, selected value and change handling |
| `.bu-dialog-surface` | Opaque surface, text, rim, radius and shadow | Native dialog behavior, naming, size, padding, scrolling and focus return |
| `.bu-joined` | One seam and adjacent inner corners for two controls; optional `data-stack="small"` at 380px | Two-control pair, widths, target sizes and labels; not an arbitrary toolbar abstraction |
| `.bu-focus` | Shared `:focus-visible` outline | A genuinely interactive, keyboard-reachable element and unclipped outline space |
| `.bu-swatch-flat` | Circular corners, artwork `--swatch` fill, hover/pressed/focus/disabled treatment | Dimensions, artwork value, selection state and accessible name |
| `--bu-reading-start`, `--bu-reading-end` | Theme-dependent scene reading colors, including preference fallbacks | Gradient direction, stops and scene placement |

Use `.bu-btn` when package dimensions are desired. Do not combine `.bu-btn` with `.bu-action` to request compact geometry. A `tab` appearance alone supplies no ARIA tab semantics or keyboard controller; retain real buttons unless the host implements a complete tab pattern. Likewise, CSS on a dialog surface does not create modality. Filled actions provide their own text role even on a host with an unrelated foreground. Host-sized controls must still provide appropriate touch targets; the compact contract fixture intentionally proves geometry independence and is not a recommended touch size.

The independent `contract.html` entry imports no base reset. Browser contracts cover both appearances, normal/pressed/disabled/focus states, hostile inherited foreground, unchanged compact dimensions, joined seams in row/stacked forms, native fields and opaque host-sized dialogs. The showcase's direction/mirror pairs consume `bu-joined`; showcase CSS retains their dimensions, not copied seam/radius recipes.


Additional scene-material roles keep existing appearances shared: `--bu-sheet` (99% surface), `--bu-sheet-soft` (86% surface), `--bu-diagram` (15% surface), `--bu-gesture-track` (6% accent), `--bu-gesture-track-border` (50% accent) and `--bu-gesture-thumb` (70% accent). Their opaque/system fallbacks live with the theme tokens. Hosts choose where these materials appear and their geometry; they should not copy these percentages into consumer CSS.

Use `.bu-gesture-track` and `.bu-gesture-thumb` for a passive joystick overlay with one bronze outline, no neutral keyline and no shadow. The track is circular, or capsule-shaped with `data-axis="x"`. The host owns positioning, dimensions, border widths, thumb movement and input handling; these classes add no interactive semantics. Reduced transparency and increased contrast use a solid surface track and solid accent thumb/borders; forced colors uses Canvas, CanvasText and Highlight. Normal translucency intentionally allows scene artwork to show through and is not a guarantee of contrast against arbitrary artwork.


## No-base imports and cascade limits

Namespaced defaults give package-owned geometry border-box sizing, inherited control typography, shared icon sizes and field-message spacing without `base.css`. Ordinary universal/element resets such as `* {box-sizing:content-box}`, `button {all:revert}` and `p {margin:28px}` are regression-tested even when loaded later. Higher-specificity selectors, later equal-specificity rules, `!important`, and unlayered host styles over a layered theme can intentionally override these recipes. This is a bounded CSS contract, not encapsulation against arbitrary hostile styles.

For an established application, put broad resets in a lower cascade layer than Bronze, and explicit application overrides above it:

```css
@layer reset, bronze, app;
@import '@shilobuff/bronze-ui/tokens.css' layer(bronze);
@import '@shilobuff/bronze-ui/components.css' layer(bronze);
@layer reset { * { box-sizing: border-box; } }
@layer app { /* deliberate local geometry and appearance overrides */ }
```

Unlayered declarations outrank layered declarations; wrapping Bronze alone in a layer does not protect it from an unlayered reset. Token imports intentionally set root `color-scheme` and scrollbar colors. Consumers requiring different document defaults must override them deliberately.

## Recipe reference

| Classes | Purpose and composition |
| --- | --- |
| `.bu-btn`, `.bu-action`, `.bu-focus` | Complete control, host-sized appearance, independent focus respectively; variants above |
| `.bu-field`, `.bu-input`, `.bu-unit`, `.bu-error` | Field layout, field appearance, joined unit control and associated message |
| `.bu-check`, `.bu-switch`, `.bu-file`, `.bu-color` | Native choice/switch, file-button and color-field recipes |
| `.bu-choice-group`, `.bu-tabs`, `.bu-joined` | Exclusive choices, tab appearance and two-control seam; semantics/keyboard require the behavior described above |
| `.bu-select` | Host-sized native select; default border uses the meaningful field-boundary role |
| `.bu-select[data-variant=quiet]` | Transparent closed field for a labelled select in an already bounded toolbar; inherited type, focus and opaque picker preserved; host owns all dimensions |
| `.bu-floating`, `.bu-popover` | Floating material and popover geometry. Combine `class="bu-popover bu-floating"` for that material; native attributes/host behavior still required |
| `.bu-popover-anchor`, `.bu-popover-surface`, `.bu-popover-arrow` | Optional pointed popover shell. The native `[popover]` element uses `.bu-popover-anchor`; a direct `.bu-popover-surface.bu-floating` child owns the scrollable material, and a direct decorative SVG `.bu-popover-arrow` child covers the surface border at its base. The host sets `data-side` to the actual `top`, `right`, `bottom` or `left` placement and `--bu-arrow-x` or `--bu-arrow-y` to the pointer's offset. Placement and focus remain host behavior. Help tooltips and the showcase inspector use this shell; native selects and modal dialogs retain their own interaction patterns. |
| `.bu-dialog`, `.bu-dialog-head`, `.bu-dialog-body`, `.bu-dialog-foot`, `.bu-dialog-surface` | Complete modal shell sections, or appearance-only surface; use the Svelte `Dialog` for shared behavior |
| `.bu-help`, `.bu-tooltip` | Help trigger wrapper and top-layer help surface used by `Help` |
| `.bu-toast-region` | Top-anchored fixed stack of `.bu-toast` children. Host sets `--bu-toast-top` (usually under its top bar), `--bu-toast-center` (the column's center x) and `--bu-toast-room` (the column's usable width); it sizes to its message, up to `min(--bu-toast-max, room)` with a 420px default, height capped by `--bu-toast-height` and scrollable |
| `.bu-action[data-variant=rail]`, `.bu-rail-label`, `.bu-rail-dot` | Vertical icon-over-label navigation entry; current via `aria-current`, filled via `data-filled` on the same button |
| `.bu-tile`, `.bu-tile-art`, `.bu-tile-label`, `.bu-tile-check` | Selectable item tile with `empty` and `add` variants and `data-dim`; host owns dimensions |
| `.bu-tile-status`, `.bu-tile-more` | Tile status glyph (`data-tone=warning\|hidden`) and sibling options button; appearance only, host owns size and position |
| `.bu-tile-note`, `[data-changed]` on tabs | Priced tile line (`data-tone=success`) and the changed dot after a tab label |
| `.bu-action[data-variant=value]`, `.bu-action[data-variant=disclosure]`, `.bu-disclosure-title`, `.bu-disclosure-summary` | Recap value in a line of text; closed-section row with summary and turning chevron |
| `.bu-stepper`, `.bu-frame-strip`, `.bu-frame`, `.bu-input-frame`, `.bu-input-foot` | Joined number stepper, pixel frame radio strip, and a field frame with an inner footer |
| `.bu-section-head`, `.bu-section-title`, `.bu-section-count` | Sticky section header for one continuous list; pair with `stickyFade` |
| `.bu-edge-fade`, `.bu-scroll-hidden`, `.bu-section-head ~ [data-bu-fade]` | Scroll-edge mask (vars from `edgeFade`), bar-less rail scrolling, and the sticky-header fade target set by `stickyFade` |
| `.bu-notice`, `.bu-badge`, `.bu-toast` | Feedback block, inline status and toast; tone values `info` (notice/toast default), `success`, `warning`, `danger`; include readable state text |
| `.bu-progress`, `.bu-ring`, `.bu-steps` | Native determinate progress, circular spinner or share (`Ring`) beside its status text and ordered activity steps |
| `.bu-row`, `.bu-row-label`, `.bu-list-item` | Selectable thumbnail row with flexible label; simpler divided list item |
| `.bu-details`, `.bu-data`, `.bu-code`, `.bu-table` | Disclosure, description list, block code and data table |
| `.bu-palette`, `.bu-swatch`, `.bu-swatch-flat`, `.bu-ramp` | Art-color group, complete swatch, host-sized swatch and ramp; `--swatch` is user artwork |
| `.bu-muted`, `.bu-small`, `.bu-number`, `.bu-sr`, `.bu-actions`, `.bu-stack` | Text utilities, screen-reader text, wrapping action row and vertical stack |


`Notice` accepts an optional `title`, body content, `class`, `onactivate`, and `ondismiss` callbacks. Use `class="bu-toast"` for a compact notification with an opaque tinted surface, semantic icon/edge, and optional close button. Existing severity and material tokens own both themes; no separate notification palette is needed. The host owns toast placement, lifetime and announcement timing. Description-only messages omit `title`. Toast status icons are vertically centered; inline notices retain top alignment. The close button stays at the top so a long scrolling message remains dismissible. With `onactivate`, a separate native button covers the notice surface and is named by its content; omit interactive body content in this mode. The close button only calls `ondismiss`. Hosts run their primary action and dismiss in `finally`, preserving errors and newer notifications.

For a pointed popover, place this exact decorative SVG before the scrollable surface. The host positions the native popover, sets `data-side` to its final placement, and sets `--bu-arrow-x` for top/bottom or `--bu-arrow-y` for left/right. Offsets are measured from the popover's left or top edge to the SVG's 12 px box. Hide the pointer when it cannot point at the trigger by adding `data-arrow-hidden` to the popover. Add `data-tone="accent"` to the anchor for a callout that must stand out from the controls it overlaps, such as a first-run tip: its rim and pointer outline take the accent color; menus and help keep the neutral rim.

```html
<div id="actions" popover="auto" class="bu-popover-anchor" data-side="bottom" style="--bu-arrow-x:24px">
  <svg class="bu-popover-arrow" viewBox="0 0 12 12" aria-hidden="true">
    <path d="M6 0 12 8 12 12H0V8Z" />
    <path d="M0 8 6 0 12 8" />
  </svg>
  <div class="bu-popover bu-floating bu-popover-surface">…</div>
</div>
```

`--bu-tab-stroke` optionally overrides the appearance-only tab underline (default 1px); it changes decoration, not selection semantics. Existing translucent action surfaces use `--bu-action-hover`, `--bu-outline`, `--bu-row-stroke`, `--bu-row-selected`, and `--bu-direction-selected`, with opaque reduced-transparency/increased-contrast and system-color fallbacks. Geometry constants need not each become a token.

System UI and Georgia display fallbacks are deliberate dependency-free defaults. Different OS metrics are expected. Applications may override `--bu-font`, `--bu-display` and `--bu-mono` when a bundled brand face is required; adding a font is a product design choice. Muted text is checked against theme work surfaces; text over host artwork still needs composited contrast checks and local reading backing. A single global token cannot guarantee contrast over arbitrary imagery.

Native select indicators remain browser-owned affordances. A triangle differing from Lucide is not itself an accessibility defect; do not replace it solely to satisfy an icon-uniformity assertion. The picker still uses shared foreground/material where supported and OS UI where not.


The shared focus recipe accepts `--bu-focus-offset` (default `3px`) as host geometry. On an interactive fullscreen canvas with `.bu-focus`, set `--bu-focus-offset:-3px` to draw the theme's 2px ring inside its viewport bounds. This changes ring placement only; the host must still make the canvas keyboard-reachable and label it. Keep the default offset for ordinary controls with available paint room.
