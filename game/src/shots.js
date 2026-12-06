// Deterministic screenshot scenes behind ?shot=start|mid|end.
// Each one drives the real game state (never a fake frame) to a fixed point,
// so a screenshot is what a player really sees at that moment.
//   start — the attic just opened: Pip mid-room, Bram's opening line on screen.
//   mid   — the cabinet open, the moon gear in the pocket, Pip by the cabinet.
//   end   — the clock fixed and chiming, the ending on screen.

import { SCREEN_ENDING, SCREEN_PLAY, clickHotspot, say, useItemOn } from './world.js';
import { OPENING_LINE } from './dialogue.js';

export const SHOT_NAMES = ['start', 'mid', 'end'];

/** Put `world` into the named scene and return the screen to show. */
export function stageShot(name, world) {
  world.screen = SCREEN_PLAY;
  world.dialogue = null;
  world.selectedItem = null;
  world.hoverHotspot = null;

  if (name === 'mid') {
    world.pipX = 1000;
    world.pipTargetX = 1000;
    world.pipFacing = 1;
    useItemOn(world, 'brass-key', 'cabinet');
    say(world, 'Pip', 'The key turns with a soft click — and there it is, wrapped in cloth: the moon gear!');
    return { shot: 'mid' };
  }

  if (name === 'end') {
    world.pipX = 260;
    world.pipTargetX = 260;
    world.pipFacing = 1;
    useItemOn(world, 'brass-key', 'cabinet');
    useItemOn(world, 'moon-gear', 'clock');
    world.screen = SCREEN_ENDING;
    say(world, 'Bram', 'There it is… the chime! Fifty years silent, and now — listen, Pip. Time moves again.');
    return { shot: 'end' };
  }

  // start (and any unknown name): the opening moment.
  world.pipX = 620;
  world.pipTargetX = 620;
  world.pipFacing = -1;
  clickHotspot(world, 'bram');
  say(world, OPENING_LINE.speaker, OPENING_LINE.text);
  return { shot: 'start' };
}

export { SCREEN_ENDING, SCREEN_PLAY };
