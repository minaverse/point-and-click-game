// The renderer: everything the player sees, painted on one canvas.
// The lamp room, the storm window, Maren, Bramble, the workbench, the dialogue
// bar and the inventory strip are all drawn here from the world's state — no
// image files, no fonts from the network, only canvas shapes and system fonts.

import { SCENE_WIDTH, SCENE_HEIGHT, HOTSPOTS } from './world.js';
import { itemInfo } from './inventory.js';
import { GAME_TITLE, GAME_SUBTITLE, INTRO_LINES, WIN_LINES } from './story.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WON = 'won';

const DIALOGUE_Y = 640;
const DIALOGUE_H = 64;
const INVENTORY_Y = 704;
const INVENTORY_H = 96;
const SLOT_W = 92;
const SLOT_X0 = 40;

/** Split text into lines that fit maxWidth, for the dialogue bar and title. */
function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

/** A soft radial glow, used for the lamp, the stove and hover highlights. */
function glow(ctx, x, y, radius, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.globalAlpha = 1;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** The little item pictures for the inventory strip, drawn at (x, y) in a 56px box. */
export function drawItemIcon(ctx, draw, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  if (draw === 'oilCan') {
    ctx.fillStyle = '#c9a227';
    ctx.strokeStyle = '#7a5c00';
    ctx.beginPath(); ctx.rect(8, 22, 34, 24); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(42, 26); ctx.lineTo(52, 14); ctx.lineTo(52, 30); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(16, 18, 8, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#8a6d00'; ctx.fillRect(8, 22, 34, 6);
  } else if (draw === 'fish') {
    ctx.fillStyle = '#b8c4cc';
    ctx.strokeStyle = '#5d6d7a';
    ctx.beginPath(); ctx.ellipse(26, 28, 20, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(44, 28); ctx.lineTo(54, 18); ctx.lineTo(54, 38); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2c3e50'; ctx.beginPath(); ctx.arc(12, 26, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7f8c8d'; ctx.beginPath(); ctx.moveTo(24, 20); ctx.quadraticCurveTo(28, 28, 24, 36); ctx.stroke();
  } else if (draw === 'key') {
    ctx.fillStyle = '#d4af37';
    ctx.strokeStyle = '#7a5c00';
    ctx.beginPath(); ctx.arc(16, 28, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(16, 28, 4, 0, Math.PI * 2); ctx.stroke();
    ctx.fillRect(24, 25, 24, 6);
    ctx.fillRect(40, 31, 4, 9);
    ctx.fillRect(47, 31, 4, 9);
  } else if (draw === 'flint') {
    ctx.fillStyle = '#6b7280';
    ctx.strokeStyle = '#374151';
    ctx.beginPath(); ctx.moveTo(10, 40); ctx.lineTo(22, 14); ctx.lineTo(38, 18); ctx.lineTo(46, 38); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#9ca3af'; ctx.beginPath(); ctx.moveTo(22, 14); ctx.lineTo(38, 18); ctx.lineTo(30, 30); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#f5c542'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(44, 12); ctx.lineTo(50, 20); ctx.moveTo(50, 12); ctx.lineTo(44, 20); ctx.stroke();
  }
  ctx.restore();
}

function drawWindow(ctx, time, lit) {
  const x = 880; const y = 40; const w = 330; const h = 220;
  ctx.save();
  ctx.fillStyle = '#2b2118';
  roundRect(ctx, x - 10, y - 10, w + 20, h + 20, 8);
  ctx.fill();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#1c2733');
  sky.addColorStop(0.6, '#2e3d4d');
  sky.addColorStop(1, '#10161d');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // Moonlit clouds.
  ctx.fillStyle = 'rgba(120,140,165,0.35)';
  ctx.beginPath(); ctx.ellipse(x + 90, y + 45, 70, 16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 230, y + 80, 90, 18, 0, 0, Math.PI * 2); ctx.fill();
  // The sea and the Albatross.
  ctx.fillStyle = '#0e1a24';
  ctx.fillRect(x, y + 150, w, h - 150);
  ctx.strokeStyle = 'rgba(140,170,200,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    const wy = y + 168 + i * 14;
    ctx.beginPath();
    for (let px = 0; px <= w; px += 12) {
      const py = wy + Math.sin((px + time / 90 + i * 40) / 26) * 3;
      if (px === 0) ctx.moveTo(x + px, py); else ctx.lineTo(x + px, py);
    }
    ctx.stroke();
  }
  // The ship, small against the storm, her lantern bobbing.
  const shipX = x + 150 + Math.sin(time / 1400) * 8;
  const shipY = y + 158 + Math.sin(time / 700) * 2;
  ctx.fillStyle = '#05080c';
  ctx.beginPath(); ctx.moveTo(shipX - 34, shipY); ctx.lineTo(shipX + 34, shipY); ctx.lineTo(shipX + 24, shipY + 12); ctx.lineTo(shipX - 24, shipY + 12); ctx.closePath(); ctx.fill();
  ctx.fillRect(shipX - 3, shipY - 26, 5, 26);
  ctx.fillStyle = '#f5c542';
  ctx.beginPath(); ctx.arc(shipX, shipY - 30, 4 + Math.sin(time / 300) * 1, 0, Math.PI * 2); ctx.fill();
  glow(ctx, shipX, shipY - 30, 26, '#f5c542', lit ? 0.25 : 0.5);
  // Rain on the glass.
  ctx.strokeStyle = 'rgba(180,200,220,0.35)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 26; i += 1) {
    const rx = x + ((i * 67 + time / 22) % (w + 20)) - 10;
    const ry = y + ((i * 53 + time / 9) % h);
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 3, ry + 12); ctx.stroke();
  }
  // Window frame.
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 8;
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.stroke();
  ctx.restore();
}

function drawLamp(ctx, world, time) {
  const lit = world.flags.lampLit;
  const oiled = world.flags.lampOiled;
  const cx = 640; const top = 30;
  ctx.save();
  if (lit) {
    glow(ctx, cx, top + 150, 420, '#ffb830', 0.55);
    // The beam, turning slow over the storm.
    const angle = -0.5 + Math.sin(time / 2600) * 0.45;
    ctx.save();
    ctx.translate(cx, top + 150);
    ctx.rotate(angle);
    const beam = ctx.createLinearGradient(0, 0, 520, 0);
    beam.addColorStop(0, 'rgba(255,200,90,0.5)');
    beam.addColorStop(1, 'rgba(255,200,90,0)');
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(520, -70); ctx.lineTo(520, 70); ctx.lineTo(0, 14); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // Brass stand and glass: a tall lamp, not a vase — wide foot, narrow glass.
  ctx.fillStyle = '#8a6d1f';
  ctx.fillRect(cx - 96, top + 300, 192, 14);
  ctx.fillRect(cx - 14, top + 260, 28, 44);
  ctx.fillStyle = '#b8912a';
  ctx.beginPath(); ctx.moveTo(cx - 78, top + 300); ctx.lineTo(cx - 50, top + 120); ctx.lineTo(cx + 50, top + 120); ctx.lineTo(cx + 78, top + 300); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#6b5312';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Glass dome, narrower than the brass body so the lamp reads as a lamp.
  const glass = ctx.createLinearGradient(cx - 46, top + 60, cx + 46, top + 260);
  glass.addColorStop(0, 'rgba(200,225,238,0.42)');
  glass.addColorStop(1, 'rgba(120,160,180,0.3)');
  ctx.fillStyle = glass;
  ctx.beginPath(); ctx.ellipse(cx, top + 165, 44, 105, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5d4a10';
  ctx.stroke();
  // Brass ribs on the glass, and a chimney above the cap.
  ctx.strokeStyle = '#8a6d1f';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx - 30, top + 80); ctx.quadraticCurveTo(cx - 46, top + 165, cx - 30, top + 250); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 30, top + 80); ctx.quadraticCurveTo(cx + 46, top + 165, cx + 30, top + 250); ctx.stroke();
  // Wick and flame.
  ctx.fillStyle = '#3a2c12';
  ctx.fillRect(cx - 5, top + 210, 10, 30);
  if (lit) {
    const flick = Math.sin(time / 130) * 4;
    ctx.fillStyle = '#ffdf6b';
    ctx.beginPath(); ctx.ellipse(cx, top + 185 + flick, 14, 26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff9d2e';
    ctx.beginPath(); ctx.ellipse(cx, top + 192 + flick, 8, 16, 0, 0, Math.PI * 2); ctx.fill();
    glow(ctx, cx, top + 185, 120, '#ffb830', 0.8);
  } else if (oiled) {
    ctx.fillStyle = '#d8b96a';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('oiled — waiting for a spark', cx, top + 330);
  }
  // Brass cap and chimney.
  ctx.fillStyle = '#d4af37';
  ctx.beginPath(); ctx.ellipse(cx, top + 58, 34, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#6b5312';
  ctx.stroke();
  ctx.fillStyle = '#8a6d1f';
  ctx.fillRect(cx - 12, top + 30, 24, 18);
  ctx.fillStyle = '#d4af37';
  ctx.fillRect(cx - 16, top + 26, 32, 6);
  ctx.restore();
}

function drawMaren(ctx, world, time) {
  const x = 60; const y = 300;
  ctx.save();
  // Rocking chair.
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(x + 30, y + 300); ctx.quadraticCurveTo(x + 100, y + 330, x + 170, y + 300); ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x + 40, y + 120); ctx.lineTo(x + 30, y + 300); ctx.moveTo(x + 160, y + 120); ctx.lineTo(x + 170, y + 300); ctx.stroke();
  // Shawl and dress — a calm, round silhouette.
  ctx.fillStyle = '#5b6b7a';
  ctx.beginPath(); ctx.ellipse(x + 100, y + 210, 72, 92, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a4a5e';
  ctx.beginPath(); ctx.moveTo(x + 38, y + 180); ctx.quadraticCurveTo(x + 100, y + 120, x + 162, y + 180); ctx.quadraticCurveTo(x + 100, y + 210, x + 38, y + 180); ctx.closePath(); ctx.fill();
  // Head, bun and face in profile, watching the window.
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath(); ctx.arc(x + 100, y + 92, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#cfcfcf';
  ctx.beginPath(); ctx.arc(x + 100, y + 66, 32, Math.PI, 0); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 78, y + 52, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2c2c2c';
  ctx.beginPath(); ctx.arc(x + 116, y + 88, 3, 0, Math.PI * 2); ctx.fill();
  // A hand holding a teacup, rocking gently.
  const rock = Math.sin(time / 900) * 3;
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath(); ctx.arc(x + 150, y + 210 + rock, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2ead8';
  ctx.fillRect(x + 146, y + 196 + rock, 18, 14);
  ctx.restore();
}

function drawBramble(ctx, world, time) {
  const fed = world.flags.catFed;
  // She guards the key hook on the rug; fed, she curls up asleep right there,
  // and the hook behind her stands bare. She never leaves her hotspot.
  const x = 385;
  const y = 592;
  ctx.save();
  ctx.translate(x, y);
  const breathe = Math.sin(time / 600) * 1.5;
  ctx.fillStyle = '#c97b2e';
  ctx.beginPath(); ctx.ellipse(0, 0, 52, 26 + breathe, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-38, -14, 20, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-52, -28); ctx.lineTo(-46, -44); ctx.lineTo(-38, -30); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-30, -32); ctx.lineTo(-24, -46); ctx.lineTo(-18, -30); ctx.closePath(); ctx.fill();
  // Stripes and a curling tail.
  ctx.strokeStyle = '#8a4d12';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-14, -20); ctx.lineTo(-10, 4); ctx.moveTo(2, -22); ctx.lineTo(6, 2); ctx.moveTo(18, -18); ctx.lineTo(22, 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(48, 4); ctx.quadraticCurveTo(72, -6, 64, -26); ctx.stroke();
  ctx.fillStyle = '#2c2c2c';
  ctx.beginPath(); ctx.arc(-44, -16, 2.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawBench(ctx, world) {
  const x = 980; const y = 400;
  ctx.save();
  ctx.fillStyle = '#6b4a2a';
  ctx.fillRect(x, y, 250, 18);
  ctx.fillStyle = '#54371d';
  ctx.fillRect(x + 12, y + 18, 14, 222);
  ctx.fillRect(x + 224, y + 18, 14, 222);
  // The drawer under the bench, with its keyhole.
  const open = world.flags.drawerOpen;
  ctx.fillStyle = open ? '#3d2712' : '#7a5230';
  ctx.fillRect(x + 20, y + 100, 130, 90);
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 20, y + 100, 130, 90);
  if (open) {
    ctx.fillStyle = '#241608';
    ctx.fillRect(x + 20, y + 100, 130, 90);
    ctx.fillStyle = '#d4af37';
    ctx.font = '13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('open', x + 85, y + 150);
  } else {
    ctx.fillStyle = '#2c1e0e';
    ctx.beginPath(); ctx.arc(x + 85, y + 140, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(x + 82, y + 140, 6, 12);
  }
  // Rags and tools.
  ctx.fillStyle = '#9aa5ad';
  ctx.beginPath(); ctx.ellipse(x + 190, y + 6, 30, 8, 0, 0, Math.PI * 2); ctx.fill();
  // The oil can, until the player takes it.
  if (!world.flags.hasOilCan) {
    ctx.fillStyle = '#c9a227';
    ctx.strokeStyle = '#7a5c00';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.rect(x + 150, y - 42, 44, 42); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 194, y - 34); ctx.lineTo(x + 208, y - 52); ctx.lineTo(x + 208, y - 26); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 164, y - 42, 10, Math.PI, 0); ctx.stroke();
  }
  ctx.restore();
}

function drawBucketAndStove(ctx, world, time) {
  ctx.save();
  // The little stove, ticking warm.
  ctx.fillStyle = '#2b2b2b';
  ctx.fillRect(250, 400, 120, 180);
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(262, 470, 96, 70);
  const flick = 0.5 + Math.sin(time / 240) * 0.15;
  glow(ctx, 310, 505, 60, '#ff8c2e', flick * 0.7);
  ctx.fillStyle = '#ff9d2e';
  ctx.beginPath(); ctx.moveTo(282, 530); ctx.lineTo(300, 486); ctx.lineTo(318, 530); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#3a3a3a';
  ctx.fillRect(240, 580, 140, 10);
  // The fish bucket by the door.
  ctx.fillStyle = '#7a5230';
  ctx.beginPath(); ctx.moveTo(70, 560); ctx.lineTo(200, 560); ctx.lineTo(190, 640); ctx.lineTo(80, 640); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#3d5a6b';
  ctx.beginPath(); ctx.ellipse(135, 560, 65, 10, 0, 0, Math.PI * 2); ctx.fill();
  if (!world.flags.hasFish && !world.flags.catFed) {
    ctx.strokeStyle = '#b8c4cc';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(110, 556); ctx.quadraticCurveTo(135, 530, 160, 556); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(160, 556); ctx.lineTo(172, 544); ctx.moveTo(160, 556); ctx.lineTo(172, 566); ctx.stroke();
  }
  // The key hook on the wall by the rug — bare once Bramble has moved.
  ctx.fillStyle = '#d4af37';
  ctx.beginPath(); ctx.arc(470, 535, 4, 0, Math.PI * 2); ctx.fill();
  if (world.flags.catFed && !world.flags.hasKey) {
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(470, 551, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(470, 559); ctx.lineTo(470, 575); ctx.moveTo(470, 567); ctx.lineTo(464, 573); ctx.moveTo(470, 567); ctx.lineTo(476, 573); ctx.stroke();
  }
  ctx.restore();
}

function drawRoom(ctx, world, time) {
  // Walls and floor.
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE_HEIGHT);
  wall.addColorStop(0, '#3d2f22');
  wall.addColorStop(0.55, '#4a3826');
  wall.addColorStop(0.56, '#2e2115');
  wall.addColorStop(1, '#241a10');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
  // Wooden planks.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let y = 30; y < 380; y += 46) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(SCENE_WIDTH, y); ctx.stroke();
  }
  // A round braided rug under the cat.
  ctx.fillStyle = '#7a3b2e';
  ctx.beginPath(); ctx.ellipse(420, 615, 150, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a85a3c';
  ctx.beginPath(); ctx.ellipse(420, 615, 110, 18, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c98a5a';
  ctx.beginPath(); ctx.ellipse(420, 615, 66, 11, 0, 0, Math.PI * 2); ctx.fill();
  // A framed chart of the coast on the wall.
  ctx.fillStyle = '#d8c9a3';
  ctx.fillRect(700, 420, 130, 90);
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 5;
  ctx.strokeRect(700, 420, 130, 90);
  ctx.strokeStyle = '#3d5a6b';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(710, 500); ctx.quadraticCurveTo(750, 440, 820, 490); ctx.stroke();
  ctx.fillStyle = '#7a3b2e';
  ctx.beginPath(); ctx.arc(790, 452, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3d2f22';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Gull Rock', 765, 470);

  drawWindow(ctx, time, world.flags.lampLit);
  drawLamp(ctx, world, time);
  drawMaren(ctx, world, time);
  drawBench(ctx, world);
  drawBucketAndStove(ctx, world, time);
  drawBramble(ctx, world, time); // The cat sits on top of the stove's edge, never behind it.
}

/** The golden outline and label over the hovered hotspot. */
function drawHover(ctx, hover) {
  if (!hover || !hover.hotspot) return;
  const h = hover.hotspot;
  ctx.save();
  ctx.strokeStyle = '#f5c542';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 6]);
  roundRect(ctx, h.x - 6, h.y - 6, h.w + 12, h.h + 12, 10);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.font = 'bold 17px Georgia, serif';
  const label = h.label;
  const tw = ctx.measureText(label).width;
  const lx = Math.max(8, Math.min(h.x + h.w / 2 - tw / 2 - 10, SCENE_WIDTH - tw - 28));
  const ly = Math.max(8, h.y - 34);
  ctx.fillStyle = 'rgba(20,14,8,0.88)';
  roundRect(ctx, lx, ly, tw + 20, 28, 8);
  ctx.fill();
  ctx.fillStyle = '#f5c542';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, lx + 10, ly + 15);
  ctx.restore();
}

/** The dialogue bar, or the hint line when nobody is speaking. */
function drawDialogueBar(ctx, world, dialogue, now, hint) {
  ctx.save();
  ctx.fillStyle = 'rgba(16,11,6,0.92)';
  ctx.fillRect(0, DIALOGUE_Y, SCENE_WIDTH, DIALOGUE_H);
  ctx.fillStyle = '#f5c542';
  ctx.fillRect(0, DIALOGUE_Y, SCENE_WIDTH, 2);
  const text = dialogue && dialogue.text ? dialogue.text : '';
  if (text) {
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillStyle = '#f5c542';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const speaker = dialogue.speaker ? `${dialogue.speaker}:` : '—';
    ctx.fillText(speaker, 24, DIALOGUE_Y + 7);
    ctx.font = '16px Georgia, serif';
    ctx.fillStyle = '#f2ead8';
    const lines = wrapText(ctx, text, SCENE_WIDTH - 48);
    lines.slice(0, 2).forEach((line, i) => ctx.fillText(line, 24, DIALOGUE_Y + 26 + i * 18));
  } else if (hint) {
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillStyle = '#b8a888';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(hint, 24, DIALOGUE_Y + DIALOGUE_H / 2);
  }
  ctx.restore();
}

/** The inventory strip: slots, item pictures, names, and the armed item's glow. */
function drawInventory(ctx, world) {
  ctx.save();
  ctx.fillStyle = '#1d150c';
  ctx.fillRect(0, INVENTORY_Y, SCENE_WIDTH, INVENTORY_H);
  ctx.fillStyle = '#f5c542';
  ctx.fillRect(0, INVENTORY_Y, SCENE_WIDTH, 2);
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillStyle = '#b8a888';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('SATCHEL — CLICK AN ITEM, THEN CLICK WHERE TO USE IT', 40, INVENTORY_Y + 10);
  for (let i = 0; i < 6; i += 1) {
    const sx = SLOT_X0 + i * SLOT_W;
    const sy = INVENTORY_Y + 28;
    const itemId = world.inventory[i];
    ctx.fillStyle = itemId ? '#2e2115' : '#241a10';
    roundRect(ctx, sx, sy, 80, 48, 8);
    ctx.fill();
    ctx.strokeStyle = world.selectedItem && itemId === world.selectedItem ? '#f5c542' : '#5d4a2e';
    ctx.lineWidth = world.selectedItem && itemId === world.selectedItem ? 3 : 2;
    ctx.stroke();
    if (itemId) {
      const info = itemInfo(itemId);
      if (info) drawItemIcon(ctx, info.draw, sx + 12, sy - 4);
    }
  }
  // Names under the slots.
  ctx.font = '12px Georgia, serif';
  ctx.fillStyle = '#e8dcc0';
  ctx.textAlign = 'center';
  for (let i = 0; i < 6; i += 1) {
    const itemId = world.inventory[i];
    if (!itemId) continue;
    const info = itemInfo(itemId);
    if (info) ctx.fillText(info.name, SLOT_X0 + i * SLOT_W + 40, INVENTORY_Y + 30 + 52);
  }
  ctx.restore();
}

function drawTitle(ctx, world, time) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,7,4,0.72)';
  ctx.fillRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f5c542';
  ctx.font = 'bold 58px Georgia, serif';
  ctx.fillText(GAME_TITLE, SCENE_WIDTH / 2, 190);
  ctx.fillStyle = '#e8dcc0';
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillText(GAME_SUBTITLE, SCENE_WIDTH / 2, 240);
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = '#cbbf9f';
  INTRO_LINES.forEach((line, i) => ctx.fillText(line, SCENE_WIDTH / 2, 320 + i * 30));
  const pulse = 0.6 + Math.sin(time / 400) * 0.4;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#f5c542';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('Click anywhere to begin', SCENE_WIDTH / 2, 500);
  ctx.globalAlpha = 1;
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#9a8c6c';
  ctx.fillText('Mouse to look around · Click to examine, take and talk · Esc to put an item away', SCENE_WIDTH / 2, 560);
  ctx.restore();
}

function drawWon(ctx, world, time) {
  ctx.save();
  ctx.fillStyle = 'rgba(10,7,4,0.55)';
  ctx.fillRect(0, 0, SCENE_WIDTH, 560);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText('The Light Is Lit', SCENE_WIDTH / 2, 120);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = '#f2ead8';
  WIN_LINES.forEach((line, i) => ctx.fillText(line, SCENE_WIDTH / 2, 190 + i * 34));
  const pulse = 0.6 + Math.sin(time / 400) * 0.4;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#f5c542';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(`Finished in ${world.steps} clicks — click to play again`, SCENE_WIDTH / 2, 360);
  ctx.globalAlpha = 1;
  ctx.restore();
}

/** Create the renderer for a canvas; draw(world, screen, hover, dialogue, hint, time). */
export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = SCENE_WIDTH;
  canvas.height = SCENE_HEIGHT;

  function draw(world, screen, hover, dialogue, hint, time) {
    ctx.clearRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
    drawRoom(ctx, world, time);
    drawHover(ctx, hover);
    drawDialogueBar(ctx, world, dialogue, time, hint);
    drawInventory(ctx, world);
    if (screen === SCREEN_TITLE) drawTitle(ctx, world, time);
    else if (screen === SCREEN_WON) drawWon(ctx, world, time);
  }

  return { draw };
}
