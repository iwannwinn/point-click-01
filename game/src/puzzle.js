// Puzzle state for Mara and the Lighthouse: one small winnable puzzle.
// Three hotspots (key, lamp, door). The key unlocks the door; the lamp
// lights the lamp room. Nothing combines with anything else — the story
// decides what works, and every click answers with a line of dialogue.
export function createPuzzle() {
  const state = {
    hasKey: false,
    hasLamp: false,
    doorOpen: false,
    lit: false,
    won: false,
    clicks: 0,
  };

  function takeKey() {
    state.clicks += 1;
    if (state.hasKey) return { kind: 'already', line: 'keyGone' };
    state.hasKey = true;
    return { kind: 'took', item: 'key', line: 'keyTake' };
  }

  function takeLamp() {
    state.clicks += 1;
    if (state.hasLamp) return { kind: 'already', line: 'lampGone' };
    state.hasLamp = true;
    return { kind: 'took', item: 'lamp', line: 'lampTake' };
  }

  function useDoor() {
    state.clicks += 1;
    if (state.won) return { kind: 'done', line: 'afterWin' };
    if (!state.hasKey) return { kind: 'locked', line: 'doorLocked' };
    if (!state.doorOpen) {
      state.doorOpen = true;
      return { kind: 'opened', line: 'doorOpen' };
    }
    if (!state.hasLamp) return { kind: 'needLamp', line: 'needLamp' };
    state.lit = true;
    state.won = true;
    return { kind: 'win', line: 'lit' };
  }

  function about(item) {
    state.clicks += 1;
    if (item === 'key') return { kind: 'about', line: 'aboutKey' };
    return { kind: 'about', line: 'aboutLamp' };
  }

  function reset() {
    state.hasKey = false;
    state.hasLamp = false;
    state.doorOpen = false;
    state.lit = false;
    state.won = false;
    state.clicks = 0;
  }

  return { state, takeKey, takeLamp, useDoor, about, reset };
}
