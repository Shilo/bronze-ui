<script>
  import ChevronDown from '@lucide/svelte/icons/chevron-down';
  import ChevronLeft from '@lucide/svelte/icons/chevron-left';
  import ChevronRight from '@lucide/svelte/icons/chevron-right';
  import Minus from '@lucide/svelte/icons/minus';
  import Plus from '@lucide/svelte/icons/plus';
  import ImagePlus from '@lucide/svelte/icons/image-plus';
  import Lock from '@lucide/svelte/icons/lock';
  import { edgeFade } from '@shilobuff/bronze-ui/svelte';
  import { arrows } from './arrows.js';
  /** @type {{ frames?: string[] }} */
  let { frames = [] } = $props();
  const sections = ['Describe', 'Game view', 'Timing', 'Advanced'];
  const MAX = 200;
  let current = $state('Describe'), description = $state('Freckled elf ranger'), model = $state('Standard');
  let count = $state(4), frame = $state(2), advanced = $state(false), jumps = $state(0);
  const models = [
    { name: 'Standard', note: '~2 gens' },
    { name: 'Pro', note: '~4 gens' },
    { name: 'Copy', note: 'Free', tone: 'success' }
  ];
  // Local pixel frames when the gallery has no demo art (the contract page): a 16 px figure stepping in place.
  const sample = $derived(frames.length ? frames : Array.from({ length: 10 }, (_, i) => {
    const c = document.createElement('canvas'); c.width = c.height = 16;
    const g = /** @type {CanvasRenderingContext2D} */ (c.getContext('2d'));
    g.fillStyle = '#c9a66b'; g.fillRect(6, 2 + (i % 2), 4, 4); g.fillStyle = '#5b7f99'; g.fillRect(5, 6 + (i % 2), 6, 5);
    g.fillStyle = '#3d4244'; g.fillRect(5 + (i % 3), 11, 2, 4); g.fillRect(9 - (i % 3), 11, 2, 4);
    return c.toDataURL();
  }));
  /** @param {string} name */
  const id = name => 'creation-' + name.toLowerCase().replace(' ', '-');
  /** @param {MouseEvent} event @param {string} name */
  function jump(event, name) {
    event.preventDefault();
    current = name;
    if (name === 'Advanced') advanced = true;
    document.getElementById(id(name))?.focus({ preventScroll: true });
  }
  /** @param {number} step */
  const move = step => { frame = Math.max(0, Math.min(sample.length - 1, frame + step)); };
</script>

<div class="creation-sample" data-testid="creation-contract">
  <nav class="creation-index" aria-label="Sections">
    {#each sections as s}<a class="bu-action" data-variant="tab" href="#{id(s)}" aria-current={current === s ? 'location' : undefined} data-changed={s === 'Game view' || s === 'Timing' ? '' : undefined} aria-describedby={s === 'Game view' || s === 'Timing' ? 'creation-changed' : undefined} onclick={e => jump(e, s)}><span class="bu-tab-label"><span class="bu-tab-text" data-text={s}>{s}</span></span></a>{/each}
  </nav>
  <span id="creation-changed" class="bu-sr">Changed</span>

  <h3 id="creation-describe" tabindex="-1" class="bu-sr">Describe</h3>
  <div class="bu-input-frame creation-describe">
    <textarea class="bu-input" aria-label="Description" maxlength={MAX} rows="3" bind:value={description}></textarea>
    <div class="bu-input-foot"><button type="button" class="bu-action"><ImagePlus />Add reference image</button><span class="creation-count">{description.length} / {MAX}</span></div>
  </div>

  <h3 id="creation-game-view" tabindex="-1" class="creation-head">Model</h3>
  <div class="creation-tiles" role="radiogroup" aria-label="Model" {@attach arrows({ selector: '[role=radio]' })}>
    {#each models as m}<button type="button" class="bu-tile" role="radio" aria-checked={model === m.name} tabindex={model === m.name ? 0 : -1} onclick={() => model = m.name}><span class="bu-tile-label">{m.name}</span><span class="bu-tile-note" data-tone={m.tone}>{m.note}</span></button>{/each}
    <button type="button" class="bu-tile" role="radio" aria-checked="false" tabindex="-1" disabled><span class="bu-tile-label">Max</span><span class="bu-tile-note">Needs Pro</span></button>
  </div>

  <h3 id="creation-timing" tabindex="-1" class="creation-head">Timing</h3>
  <div class="bu-stepper creation-stepper" role="group" aria-label="Frames">
    <button type="button" class="bu-action" data-variant="field" aria-label="Fewer frames" disabled={count <= 4} onclick={() => count--}><Minus /></button>
    <span class="bu-unit"><input type="number" aria-label="Frame count" min="4" max="16" bind:value={count} /><span>frames</span></span>
    <button type="button" class="bu-action" data-variant="field" aria-label="More frames" disabled={count >= 16} onclick={() => count++}><Plus /></button>
  </div>
  <div class="creation-strip">
    <button type="button" class="bu-action" aria-label="Previous frame" disabled={frame === 0} onclick={() => move(-1)}><ChevronLeft /></button>
    <div class="bu-frame-strip bu-edge-fade bu-scroll-hidden" data-axis="x" role="radiogroup" aria-label="Start frame" {@attach edgeFade({ axis: 'x' })} {@attach arrows({ selector: '[role=radio]' })}>
      {#each sample as src, i}<button type="button" class="bu-frame" role="radio" aria-checked={frame === i} aria-label="Frame {i + 1}" tabindex={frame === i ? 0 : -1} onclick={() => frame = i}><img {src} alt="" /></button>{/each}
    </div>
    <button type="button" class="bu-action" aria-label="Next frame" disabled={frame === sample.length - 1} onclick={() => move(1)}><ChevronRight /></button>
  </div>

  <h3 id="creation-advanced" tabindex="-1" class="bu-sr">Advanced</h3>
  <button type="button" class="bu-action creation-disclosure" data-variant="disclosure" aria-expanded={advanced} aria-controls="creation-advanced-body" onclick={() => advanced = !advanced}><span class="bu-disclosure-title">Advanced</span><span class="bu-disclosure-summary">V3 · auto frame · random seed · no reference</span><ChevronDown /></button>
  <div id="creation-advanced-body" hidden={!advanced}><p class="bu-small bu-muted">Local sample. Nothing is generated.</p></div>

  <p class="creation-recap"><span class="creation-lead"><Lock aria-hidden="true" />Hard to change later:</span>
    <button type="button" class="bu-action" data-variant="value" onclick={() => jumps++}>8 directions</button><span aria-hidden="true">·</span>
    <button type="button" class="bu-action" data-variant="value" onclick={() => jumps++}>Low top-down</button><span aria-hidden="true">·</span>
    <button type="button" class="bu-action" data-variant="value" onclick={() => jumps++}>{count} frames</button>
  </p>
  <output class="bu-sr" data-testid="creation-jumps">{jumps}</output>
</div>

<style>
  .creation-sample { display:grid; gap:12px; min-width:0; color:var(--bu-text); }
  .creation-index { display:flex; min-width:0; }
  .creation-index > .bu-action { flex:1 1 0; justify-content:center; min-width:44px; min-height:44px; padding:0 2px; font-size:15px; line-height:1.2; }
  .creation-index .bu-tab-label { padding:10px 0 9px; }
  .creation-head { margin:12px 0 0; font:600 var(--bu-small)/1.3 var(--bu-font); }
  .creation-describe textarea { min-height:0; padding:10px 12px 4px; resize:none; }
  .creation-describe .bu-input-foot { padding:0 4px 4px; }
  .creation-describe .bu-input-foot .bu-action { display:inline-flex; align-items:center; gap:6px; min-height:36px; padding:0 8px; }
  .creation-describe .bu-input-foot :global(svg) { width:16px; height:16px; }
  .creation-count { margin-inline-start:auto; padding:0 8px; }
  .creation-tiles { display:grid; grid-template-columns:repeat(auto-fill,minmax(88px,1fr)); gap:8px; }
  .creation-tiles .bu-tile { min-height:64px; justify-content:center; padding:8px; }
  .creation-stepper { width:max-content; }
  .creation-stepper .bu-action { display:grid; place-items:center; width:44px; min-height:44px; padding:0; }
  .creation-stepper .bu-unit { width:128px; }
  .creation-stepper :global(svg) { width:18px; height:18px; }
  .creation-strip { display:grid; grid-template-columns:44px minmax(0,1fr) 44px; align-items:center; gap:4px; }
  .creation-strip > .bu-action { display:grid; place-items:center; height:44px; padding:0; }
  .creation-strip .bu-frame { width:44px; height:44px; padding:3px; }
  .creation-disclosure { min-height:52px; padding:8px 8px 8px 0; font-size:var(--bu-small); }
  .creation-recap { display:flex; flex-wrap:wrap; align-items:center; column-gap:6px; margin:0; color:var(--bu-muted); font-size:var(--bu-small); line-height:1.4; }
  .creation-lead { display:inline-flex; align-items:center; gap:6px; }
  .creation-lead :global(svg) { width:14px; height:14px; }
</style>
