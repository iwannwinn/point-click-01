// Mara and the Lighthouse: bootstrap, game loop, walking, input.
// Mara walks to a hotspot when it is clicked, then the puzzle answers.
// The dialogue bar always says what just happened; the inventory strip
// shows what she carries; the lamp room lights when the puzzle is solved.
import { createPuzzle } from './puzzle.js';
import { lineFor, objectiveFor } from './dialogue.js';
import { HOTSPOTS, hotspotAt, labelFor } from './hotspots.js';
import { renderInventory } from './inventory.js';
import { drawScene } from './scene.js';
import { playPickup, playUnlock, playWin } from './audio.js';
import { applyUrlParams } from './shots.js';

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
const gameEl = document.getElementById('game');
const lineEl = document.getElementById('line');
const objectiveEl = document.getElementById('objective');
const hoverEl = document.getElementById('hover-label');
const winEl = document.getElementById('win');
const winSub = document.getElementById('win-sub');
const slots = {
  keySlot: document.getElementById('slot-key'),
  lampSlot: document.getElementById('slot-lamp'),
};

const puzzle = createPuzzle();
const mara = { x: 300, facing: 1, walking: false, bob: 0 };
let walkTarget = null;
let pendingAction = null;
let frozenTime = null;
let startTime = performance.now();
let lastNow = startTime;

function say(key) {
  lineEl.textContent = lineFor(key);
}

function refresh() {
  renderInventory(puzzle.state, slots);
  objectiveEl.textContent = objectiveFor(puzzle.state);
}

function showWin() {
  winSub.textContent = `Mara did it in ${puzzle.state.clicks} clicks.`;
  winEl.hidden = false;
}

function runAction(hotspot) {
  let ev;
  if (hotspot.id === 'key') ev = puzzle.takeKey();
  else if (hotspot.id === 'lamp') ev = puzzle.takeLamp();
  else ev = puzzle.useDoor();
  say(ev.line);
  if (ev.kind === 'took') playPickup();
  if (ev.kind === 'opened') playUnlock();
  if (ev.kind === 'win') {
    playWin();
    showWin();
  }
  refresh();
}

// Start Mara walking to a hotspot; the action fires when she arrives.
// Returns false when the click cannot start a walk.
function clickHotspot(id) {
  const h = HOTSPOTS.find((x) => x.id === id);
  if (!h || !h.visible(puzzle.state)) return false;
  if (walkTarget !== null) return false;
  if (puzzle.state.won) {
    say('afterWin');
    return true;
  }
  say('walking');
  walkTarget = h.walkTo;
  pendingAction = h;
  mara.facing = h.walkTo >= mara.x ? 1 : -1;
  mara.walking = true;
  return true;
}

function canvasPoint(e) {
  const r = canvas.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}

canvas.addEventListener('mousemove', (e) => {
  const p = canvasPoint(e);
  const h = hotspotAt(p.x, p.y, puzzle.state);
  if (h && walkTarget === null && !puzzle.state.won) {
    canvas.style.cursor = 'pointer';
    hoverEl.hidden = false;
    hoverEl.textContent = labelFor(h, puzzle.state);
    const gr = gameEl.getBoundingClientRect();
    hoverEl.style.left = `${e.clientX - gr.left}px`;
    hoverEl.style.top = `${e.clientY - gr.top}px`;
  } else {
    canvas.style.cursor = 'default';
    hoverEl.hidden = true;
  }
});

canvas.addEventListener('mouseleave', () => {
  hoverEl.hidden = true;
  canvas.style.cursor = 'default';
});

canvas.addEventListener('click', (e) => {
  const p = canvasPoint(e);
  const h = hotspotAt(p.x, p.y, puzzle.state);
  if (h) clickHotspot(h.id);
});

function bindSlot(slotEl, item) {
  slotEl.addEventListener('click', () => {
    const has = item === 'key' ? puzzle.state.hasKey : puzzle.state.hasLamp;
    if (!has) return;
    const ev = puzzle.about(item);
    say(ev.line);
    slots.keySlot.classList.toggle('selected', item === 'key');
    slots.lampSlot.classList.toggle('selected', item === 'lamp');
  });
}
bindSlot(slots.keySlot, 'key');
bindSlot(slots.lampSlot, 'lamp');

document.getElementById('again').addEventListener('click', () => {
  puzzle.reset();
  winEl.hidden = true;
  mara.x = 300;
  mara.facing = 1;
  walkTarget = null;
  pendingAction = null;
  slots.keySlot.classList.remove('selected');
  slots.lampSlot.classList.remove('selected');
  say('intro');
  refresh();
});

function frame(now) {
  const dt = Math.min((now - lastNow) / 1000, 0.05);
  lastNow = now;
  const t = frozenTime !== null ? frozenTime : (now - startTime) / 1000;
  if (walkTarget !== null && frozenTime === null) {
    const dx = walkTarget - mara.x;
    const step = 280 * dt;
    if (Math.abs(dx) <= step) {
      mara.x = walkTarget;
      walkTarget = null;
      mara.walking = false;
      mara.bob = 0;
      const h = pendingAction;
      pendingAction = null;
      if (h) runAction(h);
    } else {
      mara.x += Math.sign(dx) * step;
      mara.bob = Math.abs(Math.sin(t * 10)) * 2.5;
    }
  }
  const beamAngle = -0.45 + Math.sin(t * 0.35) * 0.4;
  drawScene(ctx, {
    state: puzzle.state,
    mara,
    time: t,
    beamAngle,
    hotspots: HOTSPOTS.filter((h) => h.visible(puzzle.state)),
  });
  requestAnimationFrame(frame);
}

const game = {
  puzzle,
  mara,
  clickHotspot,
  say,
  refresh,
  showWin,
  busy: () => walkTarget !== null,
};
window.__game = game;

frozenTime = applyUrlParams(game);
refresh();
requestAnimationFrame(frame);
