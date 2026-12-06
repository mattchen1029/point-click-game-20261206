// The inventory strip: what Pip carries, drawn as two (or three) little
// pockets along the bottom of the screen. Clicking a pocket selects the item;
// clicking a hotspot with an item selected uses it there.

import { ITEM_DEFS } from './world.js';
import { INVENTORY_HEIGHT, INVENTORY_Y, VIEW_WIDTH } from './config.js';

const SLOT = 58;
const GAP = 14;

/** Where each pocket is drawn, left to right, centred on the strip. */
export function slotRects(inventory) {
  const total = inventory.length * SLOT + (inventory.length - 1) * GAP;
  let x = (VIEW_WIDTH - total) / 2;
  return inventory.map((id) => {
    const rect = { x, y: INVENTORY_Y + 6, w: SLOT, h: SLOT, id };
    x += SLOT + GAP;
    return rect;
  });
}

/** The pocket under point (x, y), or null. */
export function itemAt(inventory, x, y) {
  for (const rect of slotRects(inventory)) {
    if (x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h) return rect.id;
  }
  return null;
}

/** Draw one item's little picture inside its pocket. */
export function drawItemIcon(ctx, itemId, x, y, size) {
  const cx = x + size / 2;
  const cy = y + size / 2;
  ctx.save();
  ctx.lineWidth = 2.5;
  if (itemId === 'brass-key') {
    // A brass key: ring, shaft, two teeth.
    ctx.strokeStyle = '#e8b64c';
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.arc(cx - 12, cy - 8, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 4, cy - 2);
    ctx.lineTo(cx + 16, cy + 12);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 8, cy + 5);
    ctx.lineTo(cx + 13, cy + 13);
    ctx.moveTo(cx + 13, cy + 8);
    ctx.lineTo(cx + 18, cy + 16);
    ctx.stroke();
  } else if (itemId === 'firefly-jar') {
    // A glass jar with a glowing firefly inside.
    ctx.strokeStyle = '#d8e6f2';
    ctx.fillStyle = 'rgba(216, 230, 242, 0.25)';
    ctx.beginPath();
    ctx.roundRect(cx - 13, cy - 14, 26, 30, 6);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#8a6a3a';
    ctx.beginPath();
    ctx.moveTo(cx - 13, cy - 14);
    ctx.lineTo(cx + 13, cy - 14);
    ctx.stroke();
    ctx.fillStyle = '#ffe27a';
    ctx.shadowColor = '#ffe27a';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(cx, cy + 4, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'moon-gear') {
    // A gear cut like a crescent moon.
    ctx.strokeStyle = '#c9a227';
    ctx.fillStyle = '#e8c85a';
    ctx.beginPath();
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      const r = i % 2 === 0 ? 17 : 12;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2a1c10';
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Draw the whole inventory strip: pockets, icons, names and the selection ring. */
export function drawInventory(ctx, world) {
  ctx.save();
  ctx.fillStyle = '#241708';
  ctx.fillRect(0, INVENTORY_Y, VIEW_WIDTH, INVENTORY_HEIGHT);
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(0, INVENTORY_Y, VIEW_WIDTH, 2);
  ctx.fillStyle = '#cbb98f';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('POCKET', 24, INVENTORY_Y + 30);
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillStyle = '#8a7a5c';
  const hint = world.selectedItem
    ? `Holding the ${ITEM_DEFS[world.selectedItem].name} — click something to use it.`
    : 'Click an item to pick it up, then click the room to use it.';
  ctx.fillText(hint, 24, INVENTORY_Y + 52);

  for (const rect of slotRects(world.inventory)) {
    const selected = world.selectedItem === rect.id;
    ctx.fillStyle = selected ? '#4a3517' : '#332412';
    ctx.strokeStyle = selected ? '#ffd97a' : '#8a6a3a';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.beginPath();
    ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 8);
    ctx.fill();
    ctx.stroke();
    drawItemIcon(ctx, rect.id, rect.x, rect.y, rect.w);
    ctx.fillStyle = selected ? '#ffd97a' : '#cbb98f';
    ctx.font = '12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEM_DEFS[rect.id].name, rect.x + rect.w / 2, rect.y + rect.h + 13);
  }
  ctx.restore();
}
