// Mouse and keyboard input: hover highlights, clicks on hotspots, the
// inventory and the floor, and the keys that do the same without a mouse.

import { HOTSPOTS, INVENTORY_Y, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { clickHotspot, hasItem, stepPip, useItemOn } from './world.js';
import { itemAt } from './inventory.js';
import { walkAsideFor } from './dialogue.js';

/** The hotspot whose rectangle holds point (x, y), or null. */
export function hotspotAt(x, y) {
  for (const [id, spot] of Object.entries(HOTSPOTS)) {
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) return id;
  }
  return null;
}

/** Convert a mouse event on the canvas to logical 1280x800 coordinates. */
export function eventPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = VIEW_WIDTH / rect.width;
  const scaleY = VIEW_HEIGHT / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

/**
 * Handle one click at logical point (x, y). Returns the sound to play.
 * Title and ending screens: any click moves on. In play: an inventory
 * pocket selects an item, a hotspot is used or examined, the floor is walked to.
 */
export function handleClick(world, x, y) {
  if (world.screen === 'title') {
    world.screen = 'play';
    return 'click';
  }
  if (world.screen === 'ending') {
    return 'restart';
  }
  if (y >= INVENTORY_Y) {
    const itemId = itemAt(world.inventory, x, y);
    if (itemId) {
      world.selectedItem = world.selectedItem === itemId ? null : itemId;
      return 'click';
    }
    return 'none';
  }
  const hotspotId = hotspotAt(x, y);
  if (hotspotId) {
    if (world.selectedItem) return useItemOn(world, world.selectedItem, hotspotId);
    return clickHotspot(world, hotspotId);
  }
  // The floor: walk there, and let Pip mutter now and then.
  if (y > 470 && y < VIEW_HEIGHT) {
    world.pipTargetX = Math.max(60, Math.min(VIEW_WIDTH - 60, x));
    world.selectedItem = null;
    if (Math.abs(world.pipTargetX - world.pipX) > 120) {
      world.dialogue = { speaker: 'Pip', text: walkAsideFor(world.pipTargetX) };
    }
    return 'step';
  }
  return 'none';
}

/** Keyboard: Tab cycles the hotspots, Enter uses the focused one, Esc cancels. */
export function handleKey(world, key, focusState) {
  if (world.screen !== 'play') return 'none';
  const ids = Object.keys(HOTSPOTS);
  if (key === 'Tab') {
    const next = (focusState.index + 1) % ids.length;
    focusState.index = next;
    world.hoverHotspot = ids[next];
    return 'click';
  }
  if (key === 'Enter' && world.hoverHotspot) {
    if (world.selectedItem) return useItemOn(world, world.selectedItem, world.hoverHotspot);
    return clickHotspot(world, world.hoverHotspot);
  }
  if (key === 'Escape') {
    world.selectedItem = null;
    world.hoverHotspot = null;
    return 'click';
  }
  if (key >= '1' && key <= '3') {
    const itemId = world.inventory[Number(key) - 1];
    if (itemId) {
      world.selectedItem = world.selectedItem === itemId ? null : itemId;
      return 'click';
    }
  }
  return 'none';
}

export { stepPip, hasItem };
