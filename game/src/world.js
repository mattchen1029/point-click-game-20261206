// The game state and the puzzle rules for The Clockmaker's Attic.
// The world holds only facts (flags, inventory, dialogue); rendering reads it.

import { PIP_START_X } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_ENDING = 'ending';

export const ITEM_KEY = 'brass-key';
export const ITEM_JAR = 'firefly-jar';
export const ITEM_GEAR = 'moon-gear';

export const ITEM_DEFS = {
  [ITEM_KEY]: { id: ITEM_KEY, name: 'Brass Key', blurb: 'Warm from your pocket. It fits the cabinet.' },
  [ITEM_JAR]: { id: ITEM_JAR, name: 'Firefly Jar', blurb: 'A jar with one sleepy firefly inside.' },
  [ITEM_GEAR]: { id: ITEM_GEAR, name: 'Moon Gear', blurb: 'A gear cut like a crescent moon.' },
};

/** A fresh world: title screen, Pip by the rug, two items in the pocket. */
export function createWorld() {
  return {
    screen: SCREEN_TITLE,
    pipX: PIP_START_X,
    pipTargetX: PIP_START_X,
    pipFacing: -1,
    pipWalking: false,
    hoverHotspot: null,
    hoverItem: null,
    selectedItem: null,
    dialogue: null,
    flags: {
      metBram: false,
      cabinetOpen: false,
      gearTaken: false,
      clockFixed: false,
      fireflyShown: false,
      jarGlowed: false,
    },
    inventory: [ITEM_KEY, ITEM_JAR],
    chimeAt: 0,
    startedAt: Date.now(),
  };
}

export function hasItem(world, itemId) {
  return world.inventory.includes(itemId);
}

export function addItem(world, itemId) {
  if (!hasItem(world, itemId)) world.inventory.push(itemId);
}

export function removeItem(world, itemId) {
  world.inventory = world.inventory.filter((id) => id !== itemId);
}

/** Put a dialogue line on screen. `speaker` is shown in front of the line. */
export function say(world, speaker, text) {
  world.dialogue = { speaker, text };
}

/** Move Pip toward his target; called every animation frame. */
export function stepPip(world, dtSeconds) {
  const dx = world.pipTargetX - world.pipX;
  if (Math.abs(dx) < 2) {
    world.pipX = world.pipTargetX;
    world.pipWalking = false;
    return;
  }
  const step = 260 * dtSeconds;
  world.pipX += Math.sign(dx) * Math.min(step, Math.abs(dx));
  world.pipFacing = dx > 0 ? 1 : -1;
  world.pipWalking = true;
}

/**
 * What happens when the player clicks a hotspot. Pip walks over first; the
 * words answer at once so the game never leaves the player waiting.
 * Returns the sound to play: 'click', 'unlock', 'chime' or 'none'.
 */
export function clickHotspot(world, hotspotId) {
  const f = world.flags;
  world.pipTargetX = { clock: 190, cabinet: 1060, bram: 800 }[hotspotId] ?? world.pipX;

  if (hotspotId === 'bram') {
    if (f.clockFixed) {
      say(world, 'Bram', 'Listen… tick, tock, tick, tock. You gave the attic its heartbeat back, Pip.');
      return 'click';
    }
    if (f.gearTaken) {
      say(world, 'Bram', 'The moon gear! Fit it into the old clock, lad — gently, now. It has waited fifty years.');
      return 'click';
    }
    if (f.cabinetOpen) {
      say(world, 'Bram', 'The cabinet is open? Then the gear is yours. The clock only needs its moon gear back.');
      return 'click';
    }
    if (!f.metBram) {
      f.metBram = true;
      say(world, 'Bram', 'Ah, Pip. The old clock stopped at midnight, and its moon gear is locked in my cabinet. The brass key is yours — go on.');
      return 'click';
    }
    say(world, 'Bram', 'The key opens the cabinet, the gear wakes the clock. That is the whole of it, lad.');
    return 'click';
  }

  if (hotspotId === 'cabinet') {
    if (f.cabinetOpen) {
      say(world, 'Pip', 'The cabinet stands open, empty now but for dust and the smell of old oil.');
      return 'click';
    }
    say(world, 'Pip', 'Locked tight. The keyhole is brass, shaped like a tiny crescent moon.');
    return 'click';
  }

  // The old clock.
  if (f.clockFixed) {
    say(world, 'Pip', 'Tick, tock. The hands turn again, and moonlight pours through the window.');
    return 'click';
  }
  if (f.jarGlowed) {
    say(world, 'Pip', 'By the firefly’s glow I can see it clearly now: the gear slot is empty, shaped like a crescent moon.');
    return 'click';
  }
  say(world, 'Pip', 'The old clock is stopped at midnight. A gear is missing from its heart — the slot is shaped like a crescent moon.');
  return 'click';
}

/**
 * What happens when the player uses the selected inventory item on a hotspot.
 * Returns the sound to play.
 */
export function useItemOn(world, itemId, hotspotId) {
  const f = world.flags;
  world.selectedItem = null;

  if (itemId === ITEM_KEY && hotspotId === 'cabinet') {
    if (f.cabinetOpen) {
      say(world, 'Pip', 'Already open. The key has done its work.');
      return 'click';
    }
    f.cabinetOpen = true;
    f.gearTaken = true;
    addItem(world, ITEM_GEAR);
    say(world, 'Pip', 'The key turns with a soft click — and there it is, wrapped in cloth: the moon gear!');
    return 'unlock';
  }

  if (itemId === ITEM_GEAR && hotspotId === 'clock') {
    if (f.clockFixed) {
      say(world, 'Pip', 'The clock already ticks. No need to fix it twice.');
      return 'click';
    }
    f.clockFixed = true;
    removeItem(world, ITEM_GEAR);
    world.chimeAt = Date.now();
    say(world, 'Bram', 'There it is… the chime! Fifty years silent, and now — listen, Pip. Time moves again.');
    return 'chime';
  }

  if (itemId === ITEM_JAR && hotspotId === 'bram') {
    if (f.fireflyShown) {
      say(world, 'Bram', 'Your firefly still glows, lad. Summer nights, bottled.');
      return 'click';
    }
    f.fireflyShown = true;
    say(world, 'Bram', 'A firefly! Oh, that takes me back — summer nights, when the attic was young and so was I.');
    return 'click';
  }

  if (itemId === ITEM_JAR && hotspotId === 'clock') {
    if (f.jarGlowed) {
      say(world, 'Pip', 'The firefly’s light still shows the empty gear slot.');
      return 'click';
    }
    f.jarGlowed = true;
    say(world, 'Pip', 'I hold the jar up to the clock. The firefly’s glow shows the empty gear slot — shaped like a crescent moon.');
    return 'click';
  }

  // Wrong pairing: a gentle nudge, never a dead end.
  const pairing = {
    [`${ITEM_KEY}:clock`]: 'The key does not fit the clock. The cabinet is what it opens.',
    [`${ITEM_KEY}:bram`]: 'Bram waves the key away. “The cabinet, lad. The cabinet.”',
    [`${ITEM_GEAR}:cabinet`]: 'The gear belongs in the clock, not back in the cabinet.',
    [`${ITEM_GEAR}:bram`]: 'Bram takes the gear, turns it over, and hands it back. “Into the clock, gently.”',
    [`${ITEM_JAR}:cabinet`]: 'The firefly bumps the glass, uninterested in the cabinet.',
  }[`${itemId}:${hotspotId}`] ?? 'Nothing happens. Perhaps it belongs somewhere else.';
  say(world, 'Pip', pairing);
  return 'click';
}

/** The ending is reached the moment the clock is fixed. */
export function isEnding(world) {
  return world.flags.clockFixed;
}
