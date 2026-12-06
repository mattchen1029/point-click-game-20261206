// All the painting for The Clockmaker's Attic: the attic room, Pip, Bram,
// the three hotspots, the dialogue box, and the title and ending screens.
// Everything is drawn with canvas paths and gradients — no image files.

import {
  DIALOGUE_HEIGHT,
  DIALOGUE_Y,
  FLOOR_Y,
  HOTSPOTS,
  PALETTE,
  SCENE_HEIGHT,
  VIEW_HEIGHT,
  VIEW_WIDTH,
  WINDOW,
} from './config.js';
import { ENDING_LINES, ENDING_TITLE, TITLE_LINES } from './dialogue.js';
import { drawInventory } from './inventory.js';

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/** Wrap text to fit `maxWidth`, returning the lines. */
function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width <= maxWidth || line === '') line = trial;
    else {
      lines.push(line);
      line = word;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

/** The room itself: walls, roof beams, floorboards, rug, window, bookshelf. */
function drawRoom(ctx, world, timeMs) {
  // Walls with a warm vertical gradient.
  const wallGrad = ctx.createLinearGradient(0, 0, 0, SCENE_HEIGHT);
  wallGrad.addColorStop(0, PALETTE.wallLight);
  wallGrad.addColorStop(1, PALETTE.wallDark);
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, VIEW_WIDTH, SCENE_HEIGHT);

  // Slanted roof beams.
  ctx.strokeStyle = PALETTE.beam;
  ctx.lineWidth = 26;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(300, 150);
  ctx.moveTo(VIEW_WIDTH, 0);
  ctx.lineTo(VIEW_WIDTH - 300, 150);
  ctx.stroke();
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(0, 150);
  ctx.lineTo(VIEW_WIDTH, 150);
  ctx.stroke();

  // Floorboards.
  ctx.fillStyle = PALETTE.floor;
  ctx.fillRect(0, FLOOR_Y, VIEW_WIDTH, SCENE_HEIGHT - FLOOR_Y);
  ctx.strokeStyle = PALETTE.floorLight;
  ctx.lineWidth = 2;
  for (let y = FLOOR_Y + 26; y < SCENE_HEIGHT; y += 26) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_WIDTH, y);
    ctx.stroke();
  }

  // Round window with the moon, stars and a shaft of moonlight.
  const wx = WINDOW.x;
  const wy = WINDOW.y;
  const wr = WINDOW.r;
  ctx.save();
  ctx.beginPath();
  ctx.arc(wx, wy + 60, wr, 0, Math.PI * 2);
  ctx.clip();
  const sky = ctx.createLinearGradient(wx, wy - 20, wx, wy + 140);
  sky.addColorStop(0, '#1c2f4d');
  sky.addColorStop(1, '#4a6a94');
  ctx.fillStyle = sky;
  ctx.fillRect(wx - wr, wy - wr, wr * 2, wr * 2);
  ctx.fillStyle = '#ffffff';
  for (const [sx, sy, sr] of [[-40, -30, 2], [30, -45, 1.6], [55, 10, 2], [-55, 25, 1.5], [5, -55, 1.8], [45, 45, 1.4]]) {
    ctx.beginPath();
    ctx.arc(wx + sx, wy + 60 + sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.moon;
  ctx.shadowColor = PALETTE.moonGlow;
  ctx.shadowBlur = 24;
  ctx.beginPath();
  ctx.arc(wx + 18, wy + 30, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.restore();
  ctx.strokeStyle = PALETTE.beam;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(wx, wy + 60, wr, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(wx - wr, wy + 60);
  ctx.lineTo(wx + wr, wy + 60);
  ctx.moveTo(wx, wy + 60 - wr);
  ctx.lineTo(wx, wy + 60 + wr);
  ctx.stroke();

  // Moonlight shaft across the floor (brighter once the clock is fixed).
  const moonAlpha = world.flags.clockFixed ? 0.22 : 0.1;
  ctx.fillStyle = `rgba(157, 184, 217, ${moonAlpha})`;
  ctx.beginPath();
  ctx.moveTo(wx - 40, wy + 130);
  ctx.lineTo(wx + 40, wy + 130);
  ctx.lineTo(wx + 150, SCENE_HEIGHT);
  ctx.lineTo(wx - 110, SCENE_HEIGHT);
  ctx.closePath();
  ctx.fill();

  // Bookshelf with crooked, colourful books.
  ctx.fillStyle = PALETTE.cabinetDark;
  ctx.fillRect(392, 210, 120, 220);
  const bookColors = ['#a33d3d', '#3d6aa3', '#3d8a4f', '#c9a227', '#7a4a9e', '#b06a2e'];
  for (let shelf = 0; shelf < 3; shelf += 1) {
    let bx = 400;
    while (bx < 500) {
      const bw = 12 + ((bx * 7 + shelf * 13) % 14);
      const bh = 44 + ((bx * 3 + shelf * 11) % 18);
      ctx.fillStyle = bookColors[(bx + shelf) % bookColors.length];
      ctx.fillRect(bx, 252 + shelf * 62 - bh + 22, bw, bh);
      bx += bw + 2;
    }
    ctx.fillStyle = PALETTE.beam;
    ctx.fillRect(392, 252 + shelf * 62 + 22, 120, 6);
  }

  // Round rug in the middle of the floor.
  ctx.fillStyle = PALETTE.rug;
  ctx.beginPath();
  ctx.ellipse(640, 566, 190, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.rugTrim;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 566, 168, 20, 0, 0, Math.PI * 2);
  ctx.stroke();

  // A lantern on a side table beside Bram's chair, warm and steady.
  ctx.fillStyle = PALETTE.cabinetDark;
  ctx.fillRect(700, 470, 10, 66);
  ctx.fillRect(678, 466, 54, 8);
  const flicker = 0.75 + 0.25 * Math.sin(timeMs / 300);
  ctx.fillStyle = `rgba(255, 154, 60, ${0.25 * flicker})`;
  ctx.beginPath();
  ctx.arc(705, 440, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a1c10';
  ctx.beginPath();
  ctx.roundRect(694, 424, 22, 34, 4);
  ctx.fill();
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath();
  ctx.arc(705, 441, 6, 0, Math.PI * 2);
  ctx.fill();
}

/** The old clock: stopped at midnight until the moon gear wakes it. */
function drawClock(ctx, world, timeMs) {
  const cx = 190;
  const cy = 150;
  ctx.save();
  // Wooden case and round face.
  ctx.fillStyle = PALETTE.clockWood;
  ctx.beginPath();
  ctx.roundRect(cx - 94, cy - 94, 188, 232, 14);
  ctx.fill();
  ctx.strokeStyle = '#3d2712';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = PALETTE.clockFace;
  ctx.beginPath();
  ctx.arc(cx, cy, 74, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Hour marks.
  ctx.fillStyle = '#3d2712';
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * 62, cy + Math.sin(a) * 62, i % 3 === 0 ? 4 : 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // The crescent gear slot: empty while the gear is missing, filled once fixed.
  if (world.flags.clockFixed) {
    ctx.fillStyle = '#e8c85a';
    ctx.beginPath();
    ctx.arc(cx, cy + 34, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2a1c10';
    ctx.beginPath();
    ctx.arc(cx, cy + 34, 4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy + 34, 12, Math.PI * 0.15, Math.PI * 1.35);
    ctx.stroke();
  }
  // Hands: frozen at midnight, or turning with the seconds once fixed.
  const minuteAngle = world.flags.clockFixed
    ? ((timeMs / 1000 / 60) % 1) * Math.PI * 2 - Math.PI / 2
    : -Math.PI / 2;
  const hourAngle = world.flags.clockFixed
    ? (((timeMs / 1000 / 3600) % 12) / 12) * Math.PI * 2 - Math.PI / 2
    : -Math.PI / 2;
  ctx.strokeStyle = '#2a1c10';
  ctx.lineCap = 'round';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(hourAngle) * 34, cy + Math.sin(hourAngle) * 34);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(minuteAngle) * 52, cy + Math.sin(minuteAngle) * 52);
  ctx.stroke();
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(cx, cy, 6, 0, Math.PI * 2);
  ctx.fill();
  // Pendulum below the face, swinging only when the clock lives.
  const swing = world.flags.clockFixed ? Math.sin(timeMs / 450) * 0.35 : 0;
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 78);
  ctx.lineTo(cx + Math.sin(swing) * 30, cy + 118);
  ctx.stroke();
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(cx + Math.sin(swing) * 30, cy + 122, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** The cabinet: locked shut, then open with a warm glow inside. */
function drawCabinet(ctx, world) {
  const x = 1000;
  const y = 168;
  const w = 196;
  const h = 276;
  ctx.save();
  ctx.fillStyle = PALETTE.cabinetWood;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = '#3d2712';
  ctx.lineWidth = 3;
  ctx.stroke();
  if (world.flags.cabinetOpen) {
    // Open doors, swung outward, and a warm empty inside.
    const glow = ctx.createLinearGradient(x, y, x, y + h);
    glow.addColorStop(0, '#ffd97a');
    glow.addColorStop(1, '#8a5a20');
    ctx.fillStyle = glow;
    ctx.fillRect(x + 14, y + 14, w - 28, h - 28);
    ctx.fillStyle = PALETTE.cabinetDark;
    ctx.fillRect(x + 14, y + 120, w - 28, 6);
    ctx.fillStyle = '#5a3719';
    ctx.beginPath();
    ctx.moveTo(x + 6, y + 10);
    ctx.lineTo(x - 34, y + 34);
    ctx.lineTo(x - 34, y + h - 24);
    ctx.lineTo(x + 6, y + h - 10);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + w - 6, y + 10);
    ctx.lineTo(x + w + 34, y + 34);
    ctx.lineTo(x + w + 34, y + h - 24);
    ctx.lineTo(x + w - 6, y + h - 10);
    ctx.closePath();
    ctx.fill();
  } else {
    // Closed double doors, a brass keyhole and a little crescent moon carved in.
    ctx.strokeStyle = '#5a3719';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + 10);
    ctx.lineTo(x + w / 2, y + h - 10);
    ctx.stroke();
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2a1c10';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#e8b64c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 44, 10, Math.PI * 0.15, Math.PI * 1.35);
    ctx.stroke();
  }
  ctx.restore();
}

/** Bram, the old clockmaker, dozing (then smiling) in his armchair. */
function drawBram(ctx, world, timeMs) {
  const x = 853;
  const y = 552;
  ctx.save();
  // Armchair.
  ctx.fillStyle = '#6e2f2f';
  ctx.beginPath();
  ctx.roundRect(x - 78, y - 148, 156, 150, 18);
  ctx.fill();
  ctx.fillStyle = '#7d3838';
  ctx.beginPath();
  ctx.roundRect(x - 92, y - 60, 34, 62, 10);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(x + 58, y - 60, 34, 62, 10);
  ctx.fill();
  // Body: shawl over a round belly.
  ctx.fillStyle = '#4a5a7a';
  ctx.beginPath();
  ctx.ellipse(x, y - 78, 52, 58, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a2f2f';
  ctx.beginPath();
  ctx.moveTo(x - 46, y - 118);
  ctx.quadraticCurveTo(x, y - 132, x + 46, y - 118);
  ctx.lineTo(x + 40, y - 92);
  ctx.quadraticCurveTo(x, y - 104, x - 40, y - 92);
  ctx.closePath();
  ctx.fill();
  // Head, white hair, long beard; a soft snore bubble while he dozes.
  const breathing = Math.sin(timeMs / 900) * 2;
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(x, y - 148 + breathing, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2f2f2';
  ctx.beginPath();
  ctx.arc(x, y - 168 + breathing, 30, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 26, y - 128 + breathing);
  ctx.quadraticCurveTo(x, y - 96 + breathing, x + 26, y - 128 + breathing);
  ctx.lineTo(x + 18, y - 118 + breathing);
  ctx.quadraticCurveTo(x, y - 108 + breathing, x - 18, y - 118 + breathing);
  ctx.closePath();
  ctx.fill();
  // Eyes: closed while dozing, open and smiling once the clock chimes.
  ctx.strokeStyle = '#2a1c10';
  ctx.lineWidth = 2;
  if (world.flags.clockFixed) {
    ctx.beginPath();
    ctx.arc(x - 11, y - 150 + breathing, 4, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + 11, y - 150 + breathing, 4, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y - 134 + breathing, 7, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(x - 16, y - 150 + breathing);
    ctx.lineTo(x - 6, y - 150 + breathing);
    ctx.moveTo(x + 6, y - 150 + breathing);
    ctx.lineTo(x + 16, y - 150 + breathing);
    ctx.stroke();
    ctx.fillStyle = 'rgba(245, 234, 210, 0.85)';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('z z z', x + 38, y - 178 + breathing);
  }
  ctx.restore();
}

/** Pip, the young apprentice: cap, coat and a silhouette that reads at a glance. */
function drawPip(ctx, world, timeMs) {
  const x = world.pipX;
  const feetY = 566;
  const bob = world.pipWalking ? Math.abs(Math.sin(timeMs / 120)) * 3 : Math.sin(timeMs / 900) * 1.5;
  const dir = world.pipFacing;
  ctx.save();
  ctx.translate(x, feetY - bob);
  // Legs.
  ctx.strokeStyle = '#2e2118';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  const legSwing = world.pipWalking ? Math.sin(timeMs / 120) * 8 : 0;
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(-6 + legSwing, 0);
  ctx.moveTo(0, -34);
  ctx.lineTo(6 - legSwing, 0);
  ctx.stroke();
  // Coat: teal, flared, with a brass button.
  ctx.fillStyle = '#2e6a6a';
  ctx.beginPath();
  ctx.moveTo(-16, -34);
  ctx.quadraticCurveTo(-20, -72, -10, -76);
  ctx.lineTo(10, -76);
  ctx.quadraticCurveTo(20, -72, 16, -34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.arc(0, -58, 3, 0, Math.PI * 2);
  ctx.fill();
  // Head and flat cap.
  ctx.fillStyle = '#f0c39a';
  ctx.beginPath();
  ctx.arc(dir * 2, -88, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a2e2e';
  ctx.beginPath();
  ctx.arc(dir * 2, -92, 13, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(dir * 2 - 13, -94, 26, 4);
  ctx.fillRect(dir * 2 + (dir > 0 ? 8 : -16), -92, 9, 3);
  // One eye, looking the way Pip faces.
  ctx.fillStyle = '#2a1c10';
  ctx.beginPath();
  ctx.arc(dir * 6, -88, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Gold shimmer rings and labels over the three hotspots. */
function drawHotspotHints(ctx, world, timeMs, shotMode) {
  for (const id of Object.keys(HOTSPOTS)) {
    const spot = HOTSPOTS[id];
    const hovered = world.hoverHotspot === id;
    const pulse = 0.55 + 0.35 * Math.sin(timeMs / 500);
    ctx.save();
    ctx.strokeStyle = `rgba(255, 217, 122, ${hovered || shotMode ? 0.95 : 0.45 * pulse})`;
    ctx.lineWidth = hovered || shotMode ? 3 : 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.roundRect(spot.x - 6, spot.y - 6, spot.w + 12, spot.h + 12, 12);
    ctx.stroke();
    ctx.setLineDash([]);
    // A little sparkle dot so a hotspot reads as usable even at a glance.
    ctx.fillStyle = `rgba(255, 217, 122, ${hovered || shotMode ? 1 : 0.6 * pulse})`;
    ctx.beginPath();
    ctx.arc(spot.x + spot.w - 8, spot.y + 8, 5, 0, Math.PI * 2);
    ctx.fill();
    if (hovered || shotMode) {
      ctx.font = 'bold 15px Georgia, serif';
      const label = spot.label;
      const tw = ctx.measureText(label).width;
      const lx = Math.min(Math.max(spot.x + spot.w / 2 - tw / 2 - 10, 8), VIEW_WIDTH - tw - 28);
      const ly = spot.y - 30;
      ctx.fillStyle = 'rgba(29, 19, 11, 0.92)';
      ctx.beginPath();
      ctx.roundRect(lx, ly, tw + 20, 24, 12);
      ctx.fill();
      ctx.strokeStyle = PALETTE.dialogueBorder;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = PALETTE.accent;
      ctx.textAlign = 'left';
      ctx.fillText(label, lx + 10, ly + 17);
    }
    ctx.restore();
  }
}

/** The dialogue box: speaker in gold, the line wrapped below. */
function drawDialogueBox(ctx, world) {
  ctx.save();
  ctx.fillStyle = PALETTE.dialogueBg;
  ctx.beginPath();
  ctx.roundRect(24, DIALOGUE_Y, VIEW_WIDTH - 48, DIALOGUE_HEIGHT, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.dialogueBorder;
  ctx.lineWidth = 2;
  ctx.stroke();
  if (world.dialogue) {
    ctx.fillStyle = PALETTE.accent;
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(world.dialogue.speaker, 48, DIALOGUE_Y + 28);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '19px Georgia, serif';
    const lines = wrapText(ctx, world.dialogue.text, VIEW_WIDTH - 96);
    lines.slice(0, 3).forEach((line, i) => {
      ctx.fillText(line, 48, DIALOGUE_Y + 56 + i * 24);
    });
  } else {
    ctx.fillStyle = PALETTE.textDim;
    ctx.font = 'italic 17px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('Click the room to look around — click Bram, the clock, or the cabinet.', 48, DIALOGUE_Y + 56);
  }
  ctx.restore();
}

/** Title screen: the room dimmed behind big painted letters. */
function drawTitle(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 12, 6, 0.72)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 64px Georgia, serif';
  ctx.shadowColor = '#000000';
  ctx.shadowBlur = 18;
  ctx.fillText(TITLE_LINES.title, VIEW_WIDTH / 2, 300);
  ctx.shadowBlur = 0;
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillText(TITLE_LINES.subtitle, VIEW_WIDTH / 2, 350);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '19px Georgia, serif';
  ctx.fillText(TITLE_LINES.hint, VIEW_WIDTH / 2, 430);
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('▶  Click anywhere to begin', VIEW_WIDTH / 2, 500);
  ctx.restore();
}

/** Ending screen: the fixed clock, the lines, and a way back in. */
function drawEnding(ctx, world) {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 12, 6, 0.66)';
  ctx.fillRect(0, 0, VIEW_WIDTH, 560);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 52px Georgia, serif';
  ctx.shadowColor = '#000000';
  ctx.shadowBlur = 16;
  ctx.fillText(ENDING_TITLE, VIEW_WIDTH / 2, 210);
  ctx.shadowBlur = 0;
  ctx.fillStyle = PALETTE.text;
  ctx.font = '21px Georgia, serif';
  ENDING_LINES.forEach((line, i) => {
    ctx.fillText(line, VIEW_WIDTH / 2, 280 + i * 36);
  });
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('▶  Click anywhere to play again', VIEW_WIDTH / 2, 450);
  ctx.restore();
}

/** One full frame. `shotMode` forces hotspot labels on for screenshots. */
export function drawFrame(ctx, world, timeMs, shotMode) {
  ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = '#11141b';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  drawRoom(ctx, world, timeMs);
  drawClock(ctx, world, timeMs);
  drawCabinet(ctx, world);
  drawBram(ctx, world, timeMs);
  drawPip(ctx, world, timeMs);
  // Hotspot hints belong to the play screen only: the title and ending
  // overlays dim the room, and a label poking through them would sit on text.
  if (world.screen === 'play') drawHotspotHints(ctx, world, timeMs, shotMode);
  drawDialogueBox(ctx, world);
  drawInventory(ctx, world);
  if (world.screen === 'title') drawTitle(ctx);
  if (world.screen === 'ending') drawEnding(ctx, world);
}
