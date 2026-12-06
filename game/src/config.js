// Shared constants for The Clockmaker's Attic: canvas size, palette and hotspot geometry.
// Everything is drawn in a fixed 1280x800 logical space and scaled to fit the window.

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 800;

// The scene (walls, floor, window) occupies the top; the dialogue box and the
// inventory strip sit at the bottom.
export const SCENE_HEIGHT = 596;
export const DIALOGUE_Y = 604;
export const DIALOGUE_HEIGHT = 104;
export const INVENTORY_Y = 716;
export const INVENTORY_HEIGHT = 84;
export const FLOOR_Y = 520;

export const PALETTE = {
  wallDark: '#3d2a1a',
  wall: '#5a3d24',
  wallLight: '#7a5636',
  floor: '#4a3220',
  floorLight: '#5d4028',
  beam: '#2e1f12',
  moon: '#e8eef7',
  moonGlow: '#9db8d9',
  fireGlow: '#ff9a3c',
  fireDeep: '#c85a1e',
  clockFace: '#f3e6c8',
  clockWood: '#6e4520',
  cabinetWood: '#7c4f27',
  cabinetDark: '#5a3719',
  rug: '#7a2e2e',
  rugTrim: '#c9a227',
  dialogueBg: '#1d130b',
  dialogueBorder: '#c9a227',
  text: '#f5ead2',
  textDim: '#cbb98f',
  accent: '#ffd97a',
};

export const HOTSPOT_IDS = ['clock', 'cabinet', 'bram'];

// Clickable regions, in logical coordinates. Each hotspot is one of the three
// usable things the screenshots must show.
export const HOTSPOTS = {
  clock: { x: 96, y: 56, w: 188, h: 196, label: 'The Old Clock', standX: 190, standY: 512 },
  cabinet: { x: 1000, y: 168, w: 196, h: 276, label: 'The Locked Cabinet', standX: 1060, standY: 512 },
  bram: { x: 748, y: 356, w: 210, h: 196, label: 'Old Bram', standX: 800, standY: 512 },
};

export const WINDOW = { x: 560, y: 60, r: 78 };

// Where Pip stands when the game opens, and how fast he walks (pixels per second).
export const PIP_START_X = 620;
export const PIP_WALK_SPEED = 260;
