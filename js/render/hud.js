// HUD and screens: distance, crystals, energy lights, buttons, menu, pause and game over.
import { SCREEN, ENERGY } from '../config.js';
import { roundRect } from '../utils.js';

const { W, H, FLOOR } = SCREEN;
const INK = '#140f2e';

/** Clickable areas, in game coordinates. Input uses the same rectangles. */
export const BUTTONS = {
  pause: { x: W - 88, y: 24, w: 64, h: 64 },
  mute: { x: W - 168, y: 24, w: 64, h: 64 },
  shield: { x: W - 170, y: FLOOR - 170, w: 140, h: 140 }, // only shown on touch screens
};
export const hitButton = (b, x, y) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;

/** Thick-outlined cartoon text. */
function text(ctx, str, x, y, size, fill = '#fff', align = 'left', stroke = 9) {
  ctx.font = `900 ${size}px "Arial Black", "Trebuchet MS", Arial, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
  ctx.lineWidth = stroke; ctx.strokeStyle = INK; ctx.strokeText(str, x, y);
  ctx.fillStyle = fill; ctx.fillText(str, x, y);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(16,11,40,0.82)'; roundRect(ctx, x, y, w, h, 28); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = '#7f86c2'; ctx.stroke();
}

export function drawUI(ctx, game, sprites, ui) {
  if (game.state === 'menu') drawMenu(ctx, game);
  else {
    drawHUD(ctx, game, sprites, ui);
    if (game.state === 'pause') drawPause(ctx);
    if (game.state === 'dead') drawGameOver(ctx, game, sprites);
  }
  drawIconButton(ctx, BUTTONS.mute, game.sound.muted ? 'mute' : 'sound');
}

function drawHUD(ctx, game, sprites, ui) {
  text(ctx, game.meters + 'M', 36, 76, 58);
  ctx.drawImage(sprites.crystal, 38, 96, 36, 43);
  text(ctx, String(game.crystalCount), 86, 136, 40, '#ffd23f');

  // Stored shields (one light per shield)
  for (let i = 0; i < ENERGY.MAX; i++) {
    const x = 50 + i * 40, y = 172, lit = i < game.energy;
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y, 15, Math.PI, 0); ctx.lineTo(x + 15, y + 5); ctx.lineTo(x - 15, y + 5); ctx.fill();
    const g = ctx.createRadialGradient(x - 4, y - 6, 1, x, y, 13);
    g.addColorStop(0, lit ? '#bfe6ff' : '#4a4660'); g.addColorStop(1, lit ? '#1667d8' : '#2a2740');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 11, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#d8d4e8'; ctx.fillRect(x - 15, y, 30, 5);
  }
  // Progress toward the next light
  const progress = game.energy >= ENERGY.MAX ? 1 : (game.crystalCount % ENERGY.CRYSTALS_PER_LIGHT) / ENERGY.CRYSTALS_PER_LIGHT;
  const barW = (ENERGY.MAX - 1) * 40 + 32;
  ctx.fillStyle = 'rgba(20,15,46,0.7)'; roundRect(ctx, 34, 190, barW, 10, 5); ctx.fill();
  if (progress > 0) { ctx.fillStyle = '#4cc3ff'; roundRect(ctx, 34, 190, Math.max(10, barW * progress), 10, 5); ctx.fill(); }

  drawIconButton(ctx, BUTTONS.pause, game.state === 'pause' ? 'play' : 'pause');
  if (ui.touch && (game.state === 'play' || game.state === 'pause')) drawShieldButton(ctx, game);
}

function drawShieldButton(ctx, game) {
  const b = BUTTONS.shield, cx = b.x + b.w / 2, cy = b.y + b.h / 2, ready = game.shieldReady;
  ctx.globalAlpha = ready ? 0.9 : 0.4;
  ctx.fillStyle = 'rgba(20,15,46,0.55)'; ctx.beginPath(); ctx.arc(cx, cy, 62, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = ready ? '#7fd8ff' : '#666'; ctx.stroke();
  ctx.strokeStyle = ready ? '#bff1ff' : '#888'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(cx, cy - 30); ctx.lineTo(cx + 26, cy - 18); ctx.lineTo(cx + 22, cy + 12);
  ctx.lineTo(cx, cy + 30); ctx.lineTo(cx - 22, cy + 12); ctx.lineTo(cx - 26, cy - 18); ctx.closePath(); ctx.stroke();
  text(ctx, 'ESCUDO', cx, cy + 92, 18, '#fff', 'center', 5);
  ctx.globalAlpha = 1;
}

function drawIconButton(ctx, b, kind) {
  ctx.save(); ctx.translate(b.x, b.y);
  ctx.fillStyle = INK; ctx.globalAlpha = 0.35; roundRect(ctx, 0, 0, b.w, b.h, 14); ctx.fill(); ctx.globalAlpha = 1;
  ctx.fillStyle = '#fff'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.lineJoin = 'round';
  if (kind === 'pause') {
    for (const bx of [16, 38]) { roundRect(ctx, bx, 14, 12, 36, 3); ctx.stroke(); ctx.fill(); }
  } else if (kind === 'play') {
    ctx.beginPath(); ctx.moveTo(20, 14); ctx.lineTo(50, 32); ctx.lineTo(20, 50); ctx.closePath(); ctx.stroke(); ctx.fill();
  } else {
    ctx.beginPath(); ctx.moveTo(12, 25); ctx.lineTo(22, 25); ctx.lineTo(34, 14); ctx.lineTo(34, 50); ctx.lineTo(22, 39); ctx.lineTo(12, 39); ctx.closePath(); ctx.stroke(); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 4;
    if (kind === 'sound') {
      ctx.beginPath(); ctx.arc(36, 32, 10, -0.9, 0.9); ctx.stroke();
      ctx.beginPath(); ctx.arc(36, 32, 18, -0.9, 0.9); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(40, 22); ctx.lineTo(54, 42); ctx.moveTo(54, 22); ctx.lineTo(40, 42); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawMenu(ctx, game) {
  const cx = W / 2 + 120;
  text(ctx, 'HOGAR', cx, 270, 120, '#ffffff', 'center', 16);
  text(ctx, 'INTERESTELAR', cx, 395, 104, '#7fd8ff', 'center', 15);
  ctx.globalAlpha = 0.6 + Math.sin(game.time * 4) * 0.4;
  text(ctx, 'Toca o presiona ESPACIO para empezar', cx, 500, 38, '#ffd23f', 'center', 8);
  ctx.globalAlpha = 1;
  panel(ctx, W / 2 - 300, 560, 840, 190);
  text(ctx, 'Mantén presionado para subir, suelta para bajar', cx, 618, 28, '#fff', 'center', 6);
  text(ctx, `Junta ${ENERGY.CRYSTALS_PER_LIGHT} cristales para cargar un escudo (máximo ${ENERGY.MAX})`, cx, 662, 28, '#bff1ff', 'center', 6);
  text(ctx, 'SHIFT o botón ESCUDO: usa un escudo y te protege', cx, 706, 28, '#fff', 'center', 6);
  if (game.best > 0) text(ctx, 'Récord: ' + game.best + 'M', cx, 790, 32, '#ffd23f', 'center', 7);
}

function drawPause(ctx) {
  ctx.fillStyle = 'rgba(5,3,20,0.5)'; ctx.fillRect(0, 0, W, H);
  text(ctx, 'PAUSA', W / 2, H / 2, 110, '#fff', 'center', 14);
  text(ctx, 'Toca o presiona P para seguir', W / 2, H / 2 + 70, 34, '#ffd23f', 'center', 7);
}

function drawGameOver(ctx, game, sprites) {
  if (game.deadTime < 0.6) return;
  const a = Math.min(1, (game.deadTime - 0.6) * 3);
  ctx.globalAlpha = a;
  panel(ctx, W / 2 - 360, 170, 720, 460);
  text(ctx, '¡CHOCASTE!', W / 2, 270, 86, '#ff6b4a', 'center', 12);
  text(ctx, game.meters + 'M', W / 2, 380, 96, '#fff', 'center', 12);
  ctx.drawImage(sprites.crystal, W / 2 - 90, 412, 40, 48);
  text(ctx, String(game.crystalCount), W / 2 - 36, 455, 44, '#ffd23f', 'left', 8);
  text(ctx, game.newRecord ? '¡NUEVO RÉCORD!' : 'Récord: ' + game.best + 'M', W / 2, 525, 40, game.newRecord ? '#7fffb0' : '#ffd23f', 'center', 8);
  if (game.canRestart) {
    ctx.globalAlpha = a * (0.6 + Math.sin(game.time * 4) * 0.4);
    text(ctx, 'Toca o presiona ESPACIO para reintentar', W / 2, 595, 30, '#fff', 'center', 6);
  }
  ctx.globalAlpha = 1;
}
