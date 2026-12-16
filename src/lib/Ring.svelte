<script>
  /**
   * Circular progress. Omit `value` for an indeterminate spinner; pass 0 to 100 for a fixed share.
   * Decorative: keep the status in nearby text. The arc turns on its own so the track never shimmers.
   * @type {{ value?: number, size?: number, class?: import('svelte/elements').ClassValue } & Omit<import('svelte/elements').SVGAttributes<SVGSVGElement>, 'class' | 'width' | 'height' | 'viewBox'>}
   */
  let { value, size = 20, class: className, ...rest } = $props();
  const center = $derived(size / 2);
  // Small rings keep a relatively heavier stroke: 1.5px at 12, 2px at 20, 2.5px at 28.
  // Set on the circles, so a host's icon rules for svg cannot change it.
  const stroke = $derived(0.75 + size / 16);
  // The quarter-pixel inset keeps the antialiased outer edge inside the box.
  const r = $derived(center - stroke / 2 - 0.25);
  // A full ring is undashed: a 100% dash leaves a hairline where its ends meet.
  const share = $derived(value === undefined ? undefined : Math.min(100, Math.max(0, value)));
</script>
<svg aria-hidden="true" {...rest} class={['bu-ring', className]} data-spin={share === undefined ? '' : undefined} width={size} height={size} viewBox="0 0 {size} {size}">
  <circle class="bu-ring-track" cx={center} cy={center} {r} stroke-width={stroke} />
  <circle class="bu-ring-arc" cx={center} cy={center} {r} stroke-width={stroke} pathLength="100" stroke-dasharray={share === undefined || share === 100 ? undefined : `${share} 100`} />
</svg>
