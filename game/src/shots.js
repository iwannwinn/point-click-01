// Screenshot and self-test helpers, driven by the page URL. These only
// run when a query is present, so normal play is untouched.
//   ?state=mid       both objects in the pack, door still shut
//   ?state=unlocked  door open, lamp not yet lit
//   ?state=win       the lamp is lit, the win card shows
//   ?shot=1          freeze the animation clock for a steady picture
//   ?autoplay=1      play the whole puzzle through the real click handlers
import { lineFor } from './dialogue.js';

const PRESETS = {
  opening: {},
  mid: { hasKey: true, hasLamp: true, maraX: 936 },
  unlocked: { hasKey: true, hasLamp: true, doorOpen: true, maraX: 936 },
  win: { hasKey: true, hasLamp: true, doorOpen: true, lit: true, won: true, maraX: 936 },
};

export function shotTime(params) {
  return params.has('shot') ? 2.0 : null;
}

export function applyUrlParams(game) {
  const params = new URLSearchParams(location.search);
  const preset = PRESETS[params.get('state')];
  if (preset) {
    const { maraX, ...puzzleState } = preset;
    Object.assign(game.puzzle.state, puzzleState);
    if (maraX !== undefined) {
      game.mara.x = maraX;
      game.mara.facing = 1;
    }
    if (preset.won) {
      game.puzzle.state.clicks = 4;
      game.say('lit');
      game.showWin();
    } else if (preset.doorOpen) {
      game.say('doorOpen');
    } else if (preset.hasKey && preset.hasLamp) {
      game.say('keyTake');
    }
    game.refresh();
  }
  if (params.has('autoplay')) {
    // Play the whole puzzle through the real click handlers, waiting for
    // Mara to arrive before the next click (the walk to the lighthouse
    // door takes almost two seconds).
    const steps = ['key', 'lamp', 'door', 'door'];
    let i = 0;
    const waitIdle = (fn) => {
      if (!game.busy()) return fn();
      setTimeout(() => waitIdle(fn), 150);
    };
    const next = () => {
      if (i >= steps.length) return;
      waitIdle(() => {
        game.clickHotspot(steps[i]);
        i += 1;
        setTimeout(next, 250);
      });
    };
    setTimeout(next, 600);
  }
  return shotTime(params);
}

export function stateLine(name) {
  return lineFor(name);
}
