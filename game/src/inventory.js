// The inventory strip: two slots, one for the brass key and one for the
// oil lamp. Collected objects appear as small painted icons; clicking one
// asks Mara what it is. Empty slots stay dashed and quiet.
export function drawKeyIcon(ctx, s) {
  ctx.clearRect(0, 0, 48, 48);
  ctx.save();
  ctx.translate(24, 24);
  ctx.scale(s, s);
  ctx.strokeStyle = '#d9a441';
  ctx.fillStyle = '#d9a441';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  // Bow (ring) and shaft.
  ctx.beginPath();
  ctx.arc(-9, -8, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-3, -3);
  ctx.lineTo(12, 12);
  ctx.stroke();
  // Teeth.
  ctx.beginPath();
  ctx.moveTo(12, 12);
  ctx.lineTo(16, 8);
  ctx.moveTo(8, 16);
  ctx.lineTo(12, 12);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-9, -8, 2.5, 0, Math.PI * 2);
  ctx.fillStyle = '#8a6d3b';
  ctx.fill();
  ctx.restore();
}

export function drawLampIcon(ctx, s) {
  ctx.clearRect(0, 0, 48, 48);
  ctx.save();
  ctx.translate(24, 26);
  ctx.scale(s, s);
  // Glass body.
  ctx.fillStyle = '#7fb3c8';
  ctx.beginPath();
  ctx.ellipse(0, 6, 11, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a8d0de';
  ctx.beginPath();
  ctx.ellipse(-3, 4, 5, 3.5, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // Brass base and neck.
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(-7, 12, 14, 3);
  ctx.fillRect(-2, -8, 4, 8);
  // Handle.
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(12, 4, 6, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  // Flame.
  ctx.fillStyle = '#ffcf6e';
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.quadraticCurveTo(5, -10, 0, -6);
  ctx.quadraticCurveTo(-5, -10, 0, -18);
  ctx.fill();
  ctx.fillStyle = '#ff9d45';
  ctx.beginPath();
  ctx.moveTo(0, -13);
  ctx.quadraticCurveTo(2.5, -9, 0, -7);
  ctx.quadraticCurveTo(-2.5, -9, 0, -13);
  ctx.fill();
  ctx.restore();
}

function ensureIcon(slot, draw) {
  let c = slot.querySelector('canvas');
  if (!c) {
    c = document.createElement('canvas');
    c.width = 48;
    c.height = 48;
    slot.appendChild(c);
  }
  draw(c.getContext('2d'), 1);
}

// Refresh the strip from the puzzle state. Returns nothing.
export function renderInventory(state, slots) {
  const { keySlot, lampSlot } = slots;
  setSlot(keySlot, state.hasKey, drawKeyIcon);
  setSlot(lampSlot, state.hasLamp, drawLampIcon);
}

function setSlot(slot, full, draw) {
  slot.classList.toggle('full', full);
  const empty = slot.querySelector('.slot-empty');
  if (empty) empty.style.display = full ? 'none' : '';
  if (full) ensureIcon(slot, draw);
  else {
    const c = slot.querySelector('canvas');
    if (c) c.remove();
  }
}
