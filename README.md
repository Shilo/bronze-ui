# Bronze UI

**Give your app a bronze finish.** A CSS theme and UI component library for game tools, character creators and other web apps, with styled buttons, forms, dialogs and notices, light and dark modes, and optional Svelte 5 components.

**[Live component showcase](https://shilo.github.io/bronze-ui/)** · [Style guide](https://github.com/Shilo/bronze-ui/blob/main/docs/STYLE-GUIDE.md) · [npm](https://www.npmjs.com/package/@shilobuff/bronze-ui) · [Releases](https://github.com/Shilo/bronze-ui/releases) · [MIT license](LICENSE)

## Install

```sh
npm install @shilobuff/bronze-ui
```

The CSS has **zero JavaScript dependencies**. Only the [Svelte components](#optional-svelte-5-components) need the two optional peers.

### GitHub archives and existing imports

Each [GitHub release](https://github.com/Shilo/bronze-ui/releases) includes a built `.tgz` with CSS, Svelte components and declarations. You can install it directly.

```sh
npm install https://github.com/Shilo/bronze-ui/releases/download/v0.4.8/shilo-bronze-ui-0.4.8.tgz
```

Archives through 0.4.7 still use `@shilo/bronze-ui`. Existing pins need no changes. From 0.4.8, the package name is `@shilobuff/bronze-ui` on both channels. To update from an older archive and keep all your current imports, use an npm alias.

```sh
npm install @shilo/bronze-ui@npm:@shilobuff/bronze-ui@0.4.8
```

To keep using GitHub with the old imports, update only the archive URL under the existing `@shilo/bronze-ui` key in `package.json` and run `npm install`. Commit the manifest and lockfile together. Run `npm ci` in CI.

## CSS quick start

An action that opens settings for an enabled feature can use `class="bu-action" data-active="true"` for the normal accent highlight without claiming toggle-button semantics. Empty or `"true"` is active; absent, `"false"` and other values are inactive. The host still supplies the accessible name and real interaction semantics. This state changes only the foreground (and a forced-colors outline), preserves hover/disabled behavior and does not change primary-button contrast. The foreground guarantee covers default, quiet and outlined actions; specialized variants such as rail keep their own descendant-icon styling.

```js
import '@shilobuff/bronze-ui/style.css';
```

```html
<html lang="en" data-theme="dark">
  <!-- Set data-theme="light" to switch both custom and native controls. -->
  <button type="button" class="bu-btn" data-variant="primary">Create character</button>
  <label class="bu-field">Name <input class="bu-input" /></label>
</html>
```

For existing applications, import **tokens + components** and keep your existing page resets/layout:

```js
import '@shilobuff/bronze-ui/tokens.css';
import '@shilobuff/bronze-ui/components.css';
// Optional: document-wide body/type/icon/reset defaults.
// import '@shilobuff/bronze-ui/base.css';
```

`style.css` opts into all three files. Tokens set root color roles, native color-scheme and transparent-track scrollbars. Component selectors use the `bu-` namespace. `base.css` intentionally changes document typography and native element defaults: do not import it blindly into an established app. Theme state/persistence belong to your application; the showcase demonstrates a single Light mode / Dark mode action.

## Appearance without layout migration

Use `.bu-action` on host-sized buttons and links. Its `data-variant` values are `primary`, `outline`, `tile`, `field`, `row`, `direction` and `tab`. The package owns their surfaces, borders, colors and interaction states; the host retains width, height, padding, placement and typography. `.bu-btn` remains the full control recipe when shared dimensions are desired. Set a readable inherited foreground for unfilled actions; filled variants provide their own foreground.

Disabled primary actions use an opaque neutral fill so labels and estimates stay readable. Both `disabled` and `aria-disabled="true"` receive this treatment.

Use `<input type="range" class="bu-range">` for a native slider with the theme accent and keyboard focus ring. The host sets its dimensions. Importing `base.css` also applies the accent to plain range inputs.

`.bu-select` provides closed native field and progressive picker appearance without input dimensions. Use `data-variant="quiet"` inside an already bounded toolbar to keep its closed surface transparent while retaining the themed picker and keyboard focus. `.bu-dialog-surface` supplies opaque work material without dialog geometry or behavior. `.bu-focus` adds the shared keyboard focus indicator to an existing interactive element; `--bu-focus-offset` optionally moves it inside a fullscreen canvas (default `3px`, inset example `-3px`). `.bu-swatch-flat` colors an existing host-sized swatch using `--swatch` without imposing dimensions.

Use `.bu-joined` for a pair of adjacent controls sharing one border seam. `data-stack="small"` stacks that pair at widths up to 380px. It is a two-control recipe; a single child retains its corners. The host chooses sizes, accessible labels and state/keyboard behavior. Root `--bu-reading-start` and `--bu-reading-end` roles support scene reading gradients without copying theme colors into the host. See the [style guide](docs/STYLE-GUIDE.md) for the ownership contract.

## Optional Svelte 5 components

Use `SegmentedControl` for a few short, mutually exclusive field values, not for navigation or on/off settings. Pass a group `label`, `options` as `{ value, label }` pairs, the selected `value`, and `onchange` to update it. Keep values independent of translated labels.

CSS does not need Svelte. Consumers of the Svelte entry must install **both optional peers**:

```sh
npm install svelte@5.57.2 @lucide/svelte@1.61.0
```

```svelte
<script>
  import { ChoiceGroup, Help } from '@shilobuff/bronze-ui/svelte';
  import '@shilobuff/bronze-ui/style.css';
  let view = $state('Preview');
</script>
<ChoiceGroup label="View" options={['Preview', 'Top-down', 'Side-scroller']} bind:value={view} />
<Help label="View help" text="Preview keeps the character stationary." />
```

The Svelte entry exports `ChoiceGroup`, `Field`, `Help`, `Notice`, `Dialog`, `Ring` and `SegmentedControl` with generated TypeScript declarations. Import the shared CSS separately. All internal action buttons use `type="button"`. Choice groups remain keyboard-reachable when initially unselected. For `Dialog`, pass `returnTo={event.currentTarget}` when opening it so pointer activation restores focus consistently in WebKit; otherwise it falls back to the active element. If the opener can be removed, provide a focusable host `<main tabindex="-1">` for the final fallback. Labels, content and actual workflow validation remain consumer responsibilities.

Framework-neutral behaviors are exported from the same entry: `edgeFade` (scroll-edge fades only where more content exists), `stickyFade` (content fades under pinned `.bu-section-head` headers) and `scrollToTop` (jump a section to the top, instant under reduced motion, resolving on `scrollend`) and `fitSelects` (theme selects keep the width of their longest option; attach once near the root). Each returns a cleanup function, so it works with Svelte `{@attach}` or any host lifecycle. Keyboard focus movement (arrows, Home, End) stays with the host:

```svelte
<nav class="bu-scroll-hidden bu-edge-fade" aria-label="Sections" {@attach edgeFade()}>…</nav>
<div class="list" {@attach stickyFade({ inside: 10, outside: 10 })}>…</div>
```

## Design contract

Use `data-variant="quiet"` on `.bu-notice` for a transparent informational notice. For navigation, pair `data-actionable` with a `.bu-btn.bu-notice-activate[data-variant="quiet"]` anchor to retain hover, pressed and keyboard focus feedback without a resting fill.

The optional Notice indicator snippet replaces the leading tone icon inside a decorative, nonshrinking 20 × 20px slot. Supply a noninteractive visual sized to that slot, and keep the status in the message text. Omit the snippet to retain the default icon.

`Ring` is the one circular progress indicator. `<Ring />` spins; `<Ring value={37} />` shows a share from 0 to 100, and 0 is an empty waiting ring. `size` sets the square in px (default 20) and the stroke follows it. It is drawn as vector strokes at the display's own resolution: the track stays still and only the arc turns. Reduced motion stops the arc. It is decorative, so keep the status in nearby text.

Without Svelte, write the same markup: `<svg class="bu-ring" data-spin width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle class="bu-ring-track" cx="10" cy="10" r="8.75" stroke-width="2"/><circle class="bu-ring-arc" cx="10" cy="10" r="8.75" stroke-width="2" pathLength="100"/></svg>`. Drop `data-spin` and set `stroke-dasharray="37 100"` on the arc for a share. Set `--bu-ring-arc` and `--bu-ring-track` on it for other colors; primary buttons do this already.

- Complete semantic dark/light pairs; no inversion filters or artwork recoloring.
- Three roles: open scene, restrained floating controls, opaque work surfaces.
- 8 / 12 / 16 px corners, 16 px body and 14 px secondary type; shared visible focus and states.
- Quiet themed scrollbar thumbs with **transparent tracks**, native width and high-contrast system fallback.
- Reduced-motion/transparency and forced-colors support. Blur is an enhancement, never the source of legibility.
- Native fields, dialogs, disclosures and popovers; no custom window manager or scrolling engine.

This is a theme and a small set of behaviors, not a complete application framework or an accessibility certification. See [coverage and limits](docs/COVERAGE.md). Physical mobile performance and assistive-technology combinations need testing in each host application.

## Develop and verify

Use Node 24.22.1 (`.nvmrc`) and npm 11.19.1 with the committed lockfile.

```sh
npm ci
npm run package
npm run dev
# http://127.0.0.1:5204/bronze-ui/
npm run check
npm run build
npm test
npx playwright install chromium webkit
npm run preview
# in a second terminal:
npm run e2e
npm run test:contracts
```

The showcase is a standalone Vite/Svelte site. Its six sections cover Scene, Controls, Creator, Library, Feedback and Overlays with genuine states, local demo artwork and no account/API connection. Actions labelled sample are local simulations. Assets are committed with [provenance](showcase/assets/README.md), so a clean checkout builds independently. It is deployed from `site/` using GitHub Actions Pages with the `/bronze-ui/` base path.

## Repository layout

`styles/` owns reusable CSS; `src/lib/` owns optional Svelte behaviors; `dist/` is generated package output; `showcase/` owns the independent gallery and demo art; `tests/` covers the package/browser contract; `docs/` records design, scope and reviews. Built site, evidence, node_modules and release archives are not committed.

Pull requests run checks, package validation, build and offline browser tests. Main deploys Pages after checks. Tags matching `v*` publish a verified archive on GitHub. A maintainer [publishes that same archive to npm](https://github.com/Shilo/bronze-ui/blob/main/CONTRIBUTING.md#release).

## License and attribution

MIT © 2026 Shilo. Originated in [PixelDoll](https://github.com/Shilo/PixelDoll). Lucide/Feather and demo-media provenance are documented in [NOTICE.md](NOTICE.md). Showcase artwork is not part of the reusable theme package. See also [Terms & privacy](https://github.com/Shilo/Shilo/blob/main/TERMS.md).
