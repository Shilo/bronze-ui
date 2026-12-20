<script>
  let { src } = $props();
  let mode = $state('pan');
  let offset = $state({ x: 0, y: 0 });
  let committedOffset = $state({ x: 0, y: 0 });
  let anchor = $state({ x: 32, y: 32 });
  let drag = $state(null);
  let frame;
  const id = $props.id();
  const steps = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const pixel = (value) => clamp(Math.floor(value), 0, 63);

  function pan(x, y) {
    offset = { x: clamp(x, -64, 64), y: clamp(y, -64, 64) };
  }
  function start(event) {
    if (!event.isPrimary || event.button !== 0) return;
    event.currentTarget.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    drag = { x: event.clientX, y: event.clientY, offset: { ...offset } };
  }
  function move(event) {
    if (mode !== 'pan' || !drag || !event.isPrimary) return;
    pan(drag.offset.x + event.clientX - drag.x, drag.offset.y + event.clientY - drag.y);
  }
  function finish(event) {
    if (!event.isPrimary || !drag) return;
    if (mode === 'anchor' && frame && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 8) {
      const bounds = frame.getBoundingClientRect();
      anchor = {
        x: pixel((event.clientX - bounds.left) * 64 / bounds.width),
        y: pixel((event.clientY - bounds.top) * 64 / bounds.height)
      };
    }
    stop();
  }
  function stop() {
    if (drag && mode === 'pan') committedOffset = offset;
    drag = null;
  }
  function nudge(event) {
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    const [dx, dy] = step;
    if (mode === 'pan') {
      pan(offset.x + 8 * dx, offset.y + 8 * dy);
      committedOffset = offset;
    }
    else anchor = { x: pixel(anchor.x + dx), y: pixel(anchor.y + dy) };
  }
</script>

<section class="specimen" aria-labelledby={id}>
  <h2 {id}>Canvas tools</h2>
  <div class="bu-actions" role="group" aria-label="Canvas tool">
    <button type="button" class="bu-btn" aria-pressed={mode === 'pan'} onclick={() => mode = 'pan'}>Pan</button>
    <button type="button" class="bu-btn" aria-pressed={mode === 'anchor'} onclick={() => mode = 'anchor'}>Place anchor</button>
  </div>
  <p class="bu-small bu-muted" id={id + '-hint'}>
    {mode === 'pan' ? 'Drag the frame to pan. With the frame focused, use the arrow keys.' : 'Click or tap to place the anchor. With the frame focused, use the arrow keys for pixel steps.'}
  </p>
  <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions (the frame viewport handles both pointer and keyboard editing) -->
  <div
    class="canvas-viewport bu-focus"
    data-mode={mode}
    data-dragging={drag && mode === 'pan' ? '' : undefined}
    role="application"
    aria-label="Frame viewport"
    aria-describedby={id + '-hint'}
    tabindex="0"
    onpointerdown={start}
    onpointermove={move}
    onpointerup={finish}
    onlostpointercapture={stop}
    onkeydown={nudge}
  >
    <div class="canvas-image" bind:this={frame} style:--pan-x={offset.x + 'px'} style:--pan-y={offset.y + 'px'}>
      {#if src}<img {src} alt="Adventurer walk frame" draggable="false" />{/if}
      <span class="canvas-anchor" style:left={(anchor.x + 0.5) * 100 / 64 + '%'} style:top={(anchor.y + 0.5) * 100 / 64 + '%'} aria-hidden="true"></span>
    </div>
  </div>
  <p class="bu-small bu-muted" aria-live="polite">
    {mode === 'pan' ? 'Offset' : 'Anchor'} {mode === 'pan' ? Math.round(committedOffset.x) : anchor.x}, {mode === 'pan' ? Math.round(committedOffset.y) : anchor.y}
  </p>
</section>

<style>
  .canvas-viewport {
    position: relative;
    width: min(100%, 192px);
    aspect-ratio: 1;
    overflow: hidden;
    border: 1px solid var(--bu-border);
    border-radius: var(--bu-radius-control);
    background: repeating-conic-gradient(var(--bu-hover) 0 25%, var(--bu-canvas) 0 50%) 0 / 16px 16px;
    touch-action: none;
    user-select: none;
    cursor: grab;
  }
  .canvas-viewport[data-dragging] { cursor: grabbing; }
  .canvas-viewport[data-mode='anchor'] { cursor: crosshair; }
  .canvas-image {
    position: absolute;
    width: 256px;
    aspect-ratio: 1;
    left: 50%;
    top: 50%;
    transform: translate(calc(-50% + var(--pan-x)), calc(-50% + var(--pan-y)));
    pointer-events: none;
  }
  img { display: block; width: 100%; image-rendering: pixelated; }
  .canvas-anchor {
    position: absolute;
    width: 12px;
    height: 12px;
    transform: translate(-50%, -50%);
    outline: 1px solid var(--bu-canvas);
    border: 2px solid var(--bu-text);
    border-radius: 50%;
  }
  @media (hover: hover) and (pointer: fine) and (forced-colors: none) and (prefers-contrast: no-preference) {
    .canvas-viewport { cursor: url('../assets/tool-cursor-grab.png?no-inline') 12 12, grab; }
    .canvas-viewport[data-dragging] { cursor: url('../assets/tool-cursor-grabbing.png?no-inline') 12 12, grabbing; }
    .canvas-viewport[data-mode='anchor'] { cursor: url('../assets/tool-cursor-aim.png?no-inline') 12 12, crosshair; }
  }
</style>
