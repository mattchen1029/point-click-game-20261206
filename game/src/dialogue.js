// All the words the game speaks that are not answers to a click:
// the opening line, the ending, and the small asides Pip mutters.

export const OPENING_LINE = {
  speaker: 'Bram',
  text: 'Ah, Pip. The old clock stopped at midnight, and its moon gear is locked in my cabinet. The brass key is yours — go on.',
};

export const ENDING_LINES = [
  'The old clock chimes midnight — and then one, and keeps on going.',
  'Moonlight pours through the round window. Bram closes his eyes and smiles.',
  'Time moves again in the clockmaker’s attic.',
];

export const ENDING_TITLE = 'Time Moves Again';

export const TITLE_LINES = {
  title: 'The Clockmaker’s Attic',
  subtitle: 'a small point-and-click tale',
  hint: 'Click to begin — then click the room, talk to Bram, and use what you carry.',
};

export const WALK_ASIDES = [
  'Floorboards creak under Pip’s boots.',
  'Dust drifts in the moonlight.',
  'Somewhere, a mouse is also awake.',
];

/** Pick a walk aside by where Pip is standing, so it is stable, not random. */
export function walkAsideFor(x) {
  const index = Math.floor(x / 420) % WALK_ASIDES.length;
  return WALK_ASIDES[index];
}
