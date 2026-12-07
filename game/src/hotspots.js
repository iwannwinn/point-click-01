// The three hotspots of the scene, in canvas coordinates (1280 x 360).
// Each one looks usable: a soft golden ring marks it, hovering shows its
// name, and the cursor turns into a pointer over it.
export const HOTSPOTS = [
  {
    id: 'key',
    label: 'Brass Key',
    x: 196, y: 250, r: 36,
    walkTo: 262,
    visible: (s) => !s.hasKey,
  },
  {
    id: 'lamp',
    label: 'Oil Lamp',
    x: 372, y: 238, r: 38,
    walkTo: 438,
    visible: (s) => !s.hasLamp,
  },
  {
    id: 'door',
    label: 'Lighthouse Door',
    x: 1012, y: 282, r: 52,
    walkTo: 936,
    visible: () => true,
  },
];

export function labelFor(hotspot, state) {
  if (hotspot.id === 'door' && state.doorOpen && !state.won) {
    return 'Climb to the lamp room';
  }
  if (hotspot.id === 'door' && state.won) return 'The lit lighthouse';
  return hotspot.label;
}

// Nearest hotspot whose circle holds the point, or null.
export function hotspotAt(x, y, state) {
  let best = null;
  let bestD = Infinity;
  for (const h of HOTSPOTS) {
    if (!h.visible(state)) continue;
    const d = Math.hypot(x - h.x, y - h.y);
    if (d <= h.r && d < bestD) {
      best = h;
      bestD = d;
    }
  }
  return best;
}
