// Only this offering has a Studio overlay and a checked teaching schedule.
export const studioUnit = 'EDSE358';
export const studioTerm = 'T2-2026';
export const studioModule = 'moodle-blocks/science-teaching-studio.js?v=learn-lights-1';

export function studioOptions(entry) {
  if (entry !== 'calendar' && !(Number.isInteger(entry) && entry >= 1 && entry <= 8)) {
    throw new RangeError('Choose a teaching week from 1 to 8.');
  }
  const suffix = entry === 'calendar' ? 'full' : `week-${entry}`;
  return {
    forUnit: studioUnit, trimester: studioTerm, initialWeek: entry, companion: true,
    containerId: `lxdune-studio-edse358-t2-2026-${suffix}`,
  };
}

export function studioSnippet(base, entry) {
  const options = studioOptions(entry);
  return `<div id="${options.containerId}">Loading Science Teaching Studio…</div>
<script type="module">
  import { renderScienceTeachingStudio }
    from "${base}/${studioModule}";
  await renderScienceTeachingStudio(${JSON.stringify(options, null, 2).replaceAll('\n', '\n  ')});
</script>`;
}
