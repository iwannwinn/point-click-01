// Mara's lines. She remembers what the player did: the line she says
// about a hotspot depends on what is already in her pack.
export const LINES = {
  intro: 'The sun is setting. The lamp must be lit before dark, or the ships won\'t find the shore.',
  keyTake: 'The brass key — the lighthouse door has waited all day for it.',
  keyGone: 'Just the empty hook now. The key is safe in my pack.',
  lampTake: 'My oil lamp, full and ready. A light needs oil and a flame.',
  lampGone: 'The table is bare. The lamp is safe in my pack.',
  doorLocked: 'Locked tight. The key hangs by the cottage door.',
  doorOpen: 'The door swings open. The stairs wind up to the lamp room.',
  needLamp: 'The lamp room is dark. I need my oil lamp first.',
  lit: 'Up the stairs... there. The lamp catches — the light is lit!',
  afterWin: 'The light is lit. The ships are safe tonight.',
  aboutKey: 'Heavy brass, warm from the cottage wall. It turns the lighthouse lock.',
  aboutLamp: 'Oil, wick and glass — everything a light needs.',
  walking: '...',
};

export function lineFor(key) {
  return LINES[key] || LINES.intro;
}

// The objective line in the inventory strip, kept honest about the next step.
export function objectiveFor(s) {
  if (s.won) return 'The light is lit. The ships are safe.';
  if (s.doorOpen) return 'Door open — climb up and light the lamp.';
  if (s.hasKey && s.hasLamp) return 'Key and lamp in pack — unlock the lighthouse door.';
  if (s.hasKey) return 'Key in pack — now the oil lamp.';
  if (s.hasLamp) return 'Lamp in pack — now the brass key.';
  return 'Goal: light the lighthouse lamp.';
}
