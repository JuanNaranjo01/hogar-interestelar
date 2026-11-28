// Draws the game world: background layers, rocks, crystals, meteors, ship and warnings.
import { SCREEN, SHIP } from '../config.js';
import { rand } from '../utils.js';
import { ROCK_SPRITE_SIZE, ROCK_SPRITE_RADIUS } from '../art/sprites.js';

const { W, H, FLOOR } = SCREEN;
const ROCK_SCALE = ROCK_SPRITE_SIZE / ROCK_SPRITE_RADIUS;

export function drawScene(ctx, game, art, sprites) {
  drawBackground(ctx, game, art, sprites);

  // Crystals with a pulsing additive glow
  for (const c of game.crystals) {
    const s = 1 + Math.sin(c.phase) * 0.08;
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.35 + Math.sin(c.phase) * 0.15;
    ctx.drawImage(sprites.glow, c.x - 50, c.y - 50, 100, 100);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(sprites.crystal, c.x - 26 * s, c.y - 31 * s, 52 * s, 62 * s);
  }

  for (const k of game.rocks) drawSprite(ctx, sprites.rocks[k.sprite], k.x, k.y, k.r * 1.1 * ROCK_SCALE, k.rot);

  for (const p of game.particles) {
    const life = Math.max(0, p.life / p.max);
    ctx.globalAlpha = life;
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (0.4 + life * 0.6), 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  for (const m of game.meteors) drawMeteor(ctx, m, sprites);

  if (game.state !== 'dead') drawShip(ctx, game, sprites);
  else if (game.deadTime < 3) drawWreck(ctx, game, sprites);

  const off = game.scroll % art.floor.width;
  for (let x = -off; x < W; x += art.floor.width) ctx.drawImage(art.floor, x, FLOOR);

  ctx.drawImage(art.vignette, 0, 0);
  for (const w of game.warnings) if (w.t >= 0) drawWarning(ctx, w);
  if (game.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${game.flash * 0.5})`; ctx.fillRect(0, 0, W, H); }
}

/** Parallax: far layers move slower than near ones. */
function drawBackground(ctx, game, art, sprites) {
  const scroll = game.scroll;
  const skyW = art.sky.width, so = (scroll * 0.05) % skyW;
  ctx.drawImage(art.sky, -so, 0);
  ctx.drawImage(art.sky, skyW - so, 0);

  const gx = W + 200 - ((scroll * 0.03 + 900) % (W + 1400));
  ctx.drawImage(art.galaxy, gx, -60, 1140, 780);

  drawStars(ctx, art.starsFar, scroll * 0.08, game.time);
  drawStars(ctx, art.starsNear, scroll * 0.18, game.time);

  ctx.drawImage(art.planet, W + 400 - ((scroll * 0.07 + 1500) % (W + 1400)), -190);
  ctx.drawImage(art.moon, W + 100 - ((scroll * 0.12 + 300) % (W + 300)), 190, 110, 110);

  for (const b of game.bgRocks) drawSprite(ctx, sprites.backgroundRocks[b.sprite], b.x, b.y, b.r * 2 * ROCK_SCALE, b.rot);

  ctx.strokeStyle = '#cfc6ff'; ctx.lineWidth = 3;
  for (const l of game.speedLines) {
    ctx.globalAlpha = l.alpha;
    ctx.beginPath(); ctx.moveTo(l.x, l.y); ctx.lineTo(l.x + l.len, l.y); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawStars(ctx, stars, offset, time) {
  for (const s of stars) {
    const x = ((s.x - offset) % W + W) % W, twinkle = 0.55 + Math.sin(time * 2 + s.p) * 0.45;
    ctx.fillStyle = `rgba(255,255,255,${twinkle})`;
    if (s.big) {
      ctx.save(); ctx.translate(x, s.y); ctx.beginPath();
      for (let i = 0; i < 8; i++) { const r = i % 2 ? 1.2 : 5 * twinkle + 2; ctx.lineTo(Math.cos(i * Math.PI / 4) * r, Math.sin(i * Math.PI / 4) * r); }
      ctx.fill(); ctx.restore();
    } else ctx.fillRect(x, s.y, s.s, s.s);
  }
}

function drawSprite(ctx, img, x, y, size, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.drawImage(img, -size / 2, -size / 2, size, size);
  ctx.restore();
}

function drawMeteor(ctx, m, sprites) {
  const tail = ctx.createLinearGradient(m.x, 0, m.x + 260, 0);
  tail.addColorStop(0, 'rgba(255,230,120,0.95)'); tail.addColorStop(0.3, 'rgba(255,120,30,0.7)'); tail.addColorStop(1, 'rgba(255,60,0,0)');
  ctx.fillStyle = tail;
  ctx.beginPath(); ctx.moveTo(m.x, m.y - m.r * 0.95);
  ctx.quadraticCurveTo(m.x + 160, m.y - m.r * 0.6, m.x + 280, m.y);
  ctx.quadraticCurveTo(m.x + 160, m.y + m.r * 0.6, m.x, m.y + m.r * 0.95);
  ctx.fill();
  const glow = ctx.createRadialGradient(m.x, m.y, m.r * 0.6, m.x, m.y, m.r * 1.7);
  glow.addColorStop(0, 'rgba(255,170,60,0.55)'); glow.addColorStop(1, 'rgba(255,90,0,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(m.x, m.y, m.r * 1.7, 0, Math.PI * 2); ctx.fill();
  drawSprite(ctx, sprites.meteor, m.x, m.y, m.r * 1.1 * ROCK_SCALE, m.rot);
}

function drawShipImage(ctx, img) {
  if (!img.complete || !img.naturalWidth) return;
  const w = SHIP.DRAW_SIZE, h = w * img.naturalHeight / img.naturalWidth;
  ctx.drawImage(img, -w / 2, -h / 2, w, h);
}

function drawShip(ctx, game, sprites) {
  const x = SHIP.X, y = game.ship.y, rot = game.ship.rot;
  const on = game.state === 'menu' || game.thrust;

  // Layered jet flame (additive blending makes it glow)
  const L = on ? rand(190, 240) : rand(50, 70), Wd = on ? 30 : 15;
  ctx.save(); ctx.translate(x - 44, y + 4); ctx.rotate(rot); ctx.globalCompositeOperation = 'lighter';
  const layers = [
    [1, Wd, 'rgba(30,90,255,0)', 'rgba(40,120,255,0.55)'],
    [0.78, Wd * 0.7, 'rgba(60,170,255,0)', 'rgba(90,200,255,0.8)'],
    [0.5, Wd * 0.42, 'rgba(180,240,255,0)', 'rgba(240,252,255,1)'],
  ];
  for (const [lenFactor, w, colorEnd, colorStart] of layers) {
    const len = L * lenFactor, g = ctx.createLinearGradient(0, 0, -len, 0);
    g.addColorStop(0, colorStart); g.addColorStop(1, colorEnd); ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(0, -w);
    const segs = 6;
    for (let i = 1; i <= segs; i++) { const t = i / segs; ctx.lineTo(-len * t, -w * (1 - t) - (i % 2 ? rand(2, 9) : 0)); }
    for (let i = segs; i >= 1; i--) { const t = i / segs; ctx.lineTo(-len * t + rand(-6, 6), w * (1 - t) + (i % 2 ? rand(2, 9) : 0)); }
    ctx.lineTo(0, w); ctx.closePath(); ctx.fill();
  }
  if (on) {
    ctx.strokeStyle = 'rgba(140,210,255,0.5)'; ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) { const yy = rand(-Wd * 1.4, Wd * 1.4); ctx.beginPath(); ctx.moveTo(-L * 0.3, yy); ctx.lineTo(-L * rand(0.8, 1.3), yy); ctx.stroke(); }
  }
  const hot = ctx.createRadialGradient(0, 0, 0, 0, 0, 60);
  hot.addColorStop(0, 'rgba(140,220,255,0.6)'); hot.addColorStop(1, 'rgba(60,140,255,0)');
  ctx.fillStyle = hot; ctx.beginPath(); ctx.arc(0, 0, 60, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); drawShipImage(ctx, sprites.ship); ctx.restore();

  // Shield bubble (blinks when about to end)
  if (game.shieldTime > 0) {
    const blink = game.shieldTime < 0.45 && Math.floor(game.shieldTime * 12) % 2 === 0;
    if (!blink) {
      const r = 78 + Math.sin(game.time * 20) * 3;
      const g = ctx.createRadialGradient(x, y, r * 0.55, x, y, r);
      g.addColorStop(0, 'rgba(90,190,255,0)'); g.addColorStop(0.8, 'rgba(90,190,255,0.25)'); g.addColorStop(1, 'rgba(160,230,255,0.75)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(200,245,255,0.9)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    }
  }
}

function drawWreck(ctx, game, sprites) {
  ctx.save(); ctx.translate(SHIP.X, game.ship.y); ctx.rotate(game.ship.rot);
  ctx.globalAlpha = 0.85; ctx.filter = 'brightness(0.55)';
  drawShipImage(ctx, sprites.ship);
  ctx.restore();
}

/** Meteor warning: orange while tracking the ship, red and blinking fast once locked. */
function drawWarning(ctx, w) {
  const blinkOn = w.locked ? Math.floor(w.t * 10) % 2 === 0 : Math.floor(w.t * 4) % 2 === 0;
  ctx.save(); ctx.translate(W - 70, w.y);
  ctx.globalAlpha = blinkOn ? 1 : 0.55;
  ctx.fillStyle = w.locked ? '#ff3b2f' : '#ffb02e';
  ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(38, 30); ctx.lineTo(-38, 30); ctx.closePath(); ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = '#2a0a06'; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.fillStyle = '#2a0a06'; ctx.font = '900 40px "Arial Black", Arial, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('!', 0, 24);
  if (!w.locked) {
    ctx.globalAlpha = 0.35; ctx.strokeStyle = '#ffb02e'; ctx.setLineDash([12, 12]); ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(-260, 0); ctx.stroke();
  }
  ctx.restore();
}
