// Bootstrap and game loop for The Clockmaker's Attic.
// Wires the canvas, the input, the sounds and the animation frame together,
// and stages a deterministic screenshot scene when ?shot= is given.

import { VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { SCREEN_ENDING, SCREEN_PLAY, createWorld, isEnding, say, stepPip } from './world.js';
import { OPENING_LINE } from './dialogue.js';
import { drawFrame } from './render.js';
import { ensureAudio, playSound } from './audio.js';
import { eventPoint, handleClick, handleKey, hotspotAt } from './input.js';
import { itemAt } from './inventory.js';
import { SHOT_NAMES, stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

const world = createWorld();
const focusState = { index: -1 };
let shotMode = false;
let lastFrameMs = performance.now();

/** Size the canvas to the window while keeping the 1280x800 logical space. */
function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_WIDTH, window.innerHeight / VIEW_HEIGHT);
  canvas.width = Math.floor(VIEW_WIDTH * scale * window.devicePixelRatio);
  canvas.height = Math.floor(VIEW_HEIGHT * scale * window.devicePixelRatio);
  canvas.style.width = `${Math.floor(VIEW_WIDTH * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW_HEIGHT * scale)}px`;
  ctx.setTransform(canvas.width / VIEW_WIDTH, 0, 0, canvas.height / VIEW_HEIGHT, 0, 0);
}

/** Keep the screen-reader status line in step with the dialogue. */
function announceDialogue() {
  if (statusLine) {
    statusLine.textContent = world.dialogue
      ? `${world.dialogue.speaker}: ${world.dialogue.text}`
      : '';
  }
}

/** The cursor says what answers back: pointer over anything usable. */
function updateCursor(x, y) {
  const overHotspot = hotspotAt(x, y) !== null;
  const overItem = y >= 716 && itemAt(world.inventory, x, y) !== null;
  canvas.style.cursor = overHotspot || overItem ? 'pointer' : 'default';
}

function onFrame(nowMs) {
  const dt = Math.min((nowMs - lastFrameMs) / 1000, 0.05);
  lastFrameMs = nowMs;
  stepPip(world, dt);
  if (world.screen === SCREEN_PLAY && isEnding(world)) {
    world.screen = SCREEN_ENDING;
  }
  drawFrame(ctx, world, nowMs, shotMode);
  requestAnimationFrame(onFrame);
}

canvas.addEventListener('pointermove', (event) => {
  const { x, y } = eventPoint(canvas, event);
  world.hoverHotspot = world.screen === SCREEN_PLAY ? hotspotAt(x, y) : null;
  updateCursor(x, y);
});

canvas.addEventListener('pointerdown', (event) => {
  ensureAudio();
  const { x, y } = eventPoint(canvas, event);
  const sound = handleClick(world, x, y);
  if (sound === 'restart') {
    const fresh = createWorld();
    Object.assign(world, fresh);
    world.screen = SCREEN_PLAY;
    say(world, OPENING_LINE.speaker, OPENING_LINE.text);
    playSound('click');
  } else {
    playSound(sound);
  }
  announceDialogue();
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'Tab') event.preventDefault();
  ensureAudio();
  const sound = handleKey(world, event.key, focusState);
  playSound(sound);
  announceDialogue();
});

window.addEventListener('resize', fitCanvas);

/** A ?shot= name stages that scene; anything else starts at the title. */
function startFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot && SHOT_NAMES.includes(shot)) {
    shotMode = true;
    stageShot(shot, world);
  }
  announceDialogue();
}

fitCanvas();
startFromUrl();
requestAnimationFrame(onFrame);
