// Pre-rendered background art: sky, galaxy, planet, moon, stars, floor and vignette.
// Everything is drawn once at load into off-screen canvases, then just copied each frame.
import { SCREEN } from '../config.js';
import { makeCanvas, seeded, hexA, roundRect } from '../utils.js';

const { W, H, FLOOR } = SCREEN;

/** Deep space with purple nebula clouds. The tile repeats seamlessly. */
function drawSky() {
  const SKY_W = 3200;
  const [c, x] = makeCanvas(SKY_W, H);
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0a0828'); g.addColorStop(0.55, '#1a1150'); g.addColorStop(1, '#2b1a66');
  x.fillStyle = g; x.fillRect(0, 0, SKY_W, H);
  const r = seeded(7);
  const blobs = [['#6b2fb3', 0.22], ['#3b2fa8', 0.25], ['#a03cc8', 0.12], ['#2a4fc0', 0.14]];
  for (let i = 0; i < 26; i++) {
    const [col, a] = blobs[i % blobs.length];
    const bx = r() * SKY_W, by = r() * H * 0.95, rad = 180 + r() * 380;
    const rg = x.createRadialGradient(bx, by, 0, bx, by, rad);
    rg.addColorStop(0, hexA(col, a)); rg.addColorStop(1, hexA(col, 0));
    x.fillStyle = rg;
    for (const shift of [0, SKY_W, -SKY_W]) x.fillRect(bx - rad + shift, by - rad, rad * 2, rad * 2);
  }
  for (let i = 0; i < 900; i++) {
    x.fillStyle = `rgba(200,180,255,${0.05 + r() * 0.12})`;
    x.fillRect(r() * SKY_W, r() * H, 1.5, 1.5);
  }
  return c;
}

/** Spiral galaxy: soft glow first, then thousands of small star specks. */
function drawGalaxy() {
  const [c, x] = makeCanvas(760, 520);
  const r = seeded(21);
  x.save(); x.translate(380, 260); x.rotate(-0.35); x.scale(1, 0.55);
  const core = x.createRadialGradient(0, 0, 0, 0, 0, 170);
  core.addColorStop(0, 'rgba(255,240,220,0.95)'); core.addColorStop(0.15, 'rgba(255,170,120,0.6)');
  core.addColorStop(0.45, 'rgba(160,80,220,0.25)'); core.addColorStop(1, 'rgba(80,40,160,0)');
  x.fillStyle = core; x.beginPath(); x.arc(0, 0, 340, 0, Math.PI * 2); x.fill();
  x.globalCompositeOperation = 'lighter';
  for (let arm = 0; arm < 2; arm++) {
    for (let i = 0; i < 700; i++) {
      const t = Math.pow(r(), 0.9), ang = arm * Math.PI + t * 7.5, rad = 20 + t * 310;
      const px = Math.cos(ang) * rad + (r() - 0.5) * 50, py = Math.sin(ang) * rad + (r() - 0.5) * 50;
      x.fillStyle = t < 0.3 ? 'rgba(255,150,120,0.035)' : (r() < 0.5 ? 'rgba(200,90,255,0.045)' : 'rgba(110,90,255,0.045)');
      x.beginPath(); x.arc(px, py, 10 + r() * 22, 0, Math.PI * 2); x.fill();
    }
  }
  for (let arm = 0; arm < 2; arm++) {
    for (let i = 0; i < 3000; i++) {
      const t = Math.pow(r(), 0.8), ang = arm * Math.PI + t * 7.5, rad = 18 + t * 320;
      const jx = (r() - 0.5) * (20 + t * 70), jy = (r() - 0.5) * (20 + t * 70);
      const warm = t < 0.35;
      x.fillStyle = warm
        ? `rgba(255,${180 + r() * 60 | 0},${140 + r() * 60 | 0},${0.5 * (1 - t)})`
        : `rgba(${150 + r() * 80 | 0},${100 + r() * 60 | 0},255,${0.45 * (1 - t) + 0.1})`;
      const s = 1 + r() * 2.6;
      x.fillRect(Math.cos(ang) * rad + jx, Math.sin(ang) * rad + jy, s, s);
    }
  }
  x.restore();
  return c;
}

/** Large striped gas giant. */
function drawPlanet() {
  const [c, x] = makeCanvas(700, 700);
  const C = 350, R = 330;
  x.save(); x.beginPath(); x.arc(C, C, R, 0, Math.PI * 2); x.clip();
  const g = x.createLinearGradient(0, C - R, 0, C + R);
  g.addColorStop(0, '#b394d6'); g.addColorStop(1, '#5d4a96');
  x.fillStyle = g; x.fillRect(0, 0, 700, 700);
  const r = seeded(3);
  for (let i = 0; i < 16; i++) {
    const y = C - R + i * 44 + r() * 20;
    x.fillStyle = i % 2 ? 'rgba(255,220,200,0.18)' : 'rgba(60,30,110,0.25)';
    x.beginPath(); x.moveTo(0, y);
    for (let px = 0; px <= 700; px += 35) x.lineTo(px, y + Math.sin(px / 70 + i) * 8);
    x.lineTo(700, y + 26); x.lineTo(0, y + 26); x.fill();
  }
  const sh = x.createRadialGradient(C - 140, C - 140, 60, C, C, R * 1.05);
  sh.addColorStop(0, 'rgba(255,255,255,0.12)'); sh.addColorStop(0.7, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(10,0,40,0.65)');
  x.fillStyle = sh; x.fillRect(0, 0, 700, 700);
  x.restore();
  x.strokeStyle = 'rgba(200,170,255,0.5)'; x.lineWidth = 4;
  x.beginPath(); x.arc(C, C, R, 0, Math.PI * 2); x.stroke();
  return c;
}

function drawMoon() {
  const [c, x] = makeCanvas(160, 160);
  const g = x.createRadialGradient(60, 55, 10, 80, 80, 78);
  g.addColorStop(0, '#8d86ad'); g.addColorStop(1, '#2f2a4c');
  x.fillStyle = g; x.beginPath(); x.arc(80, 80, 76, 0, Math.PI * 2); x.fill();
  x.fillStyle = 'rgba(30,25,55,0.45)';
  for (const [cx, cy, cr] of [[55, 60, 14], [100, 95, 18], [70, 115, 9], [110, 50, 8]]) {
    x.beginPath(); x.arc(cx, cy, cr, 0, Math.PI * 2); x.fill();
  }
  return c;
}

function starLayer(n, seed, maxSize) {
  const r = seeded(seed), stars = [];
  for (let i = 0; i < n; i++) stars.push({ x: r() * W, y: r() * FLOOR, s: 0.8 + r() * maxSize, p: r() * 6.28, big: r() < 0.08 });
  return stars;
}

/** Space-station walkway: one 640 px tile with lamps and hazard stripes. */
function drawFloor() {
  const TILE = 640, FH = H - FLOOR;
  const [c, x] = makeCanvas(TILE, FH);
  const g = x.createLinearGradient(0, 0, 0, FH);
  g.addColorStop(0, '#6d74ad'); g.addColorStop(0.18, '#4d5288'); g.addColorStop(1, '#262951');
  x.fillStyle = g; x.fillRect(0, 0, TILE, FH);
  x.fillStyle = '#9aa2dc'; x.fillRect(0, 0, TILE, 6);
  x.fillStyle = '#1a1b3a'; x.fillRect(0, 6, TILE, 3);
  for (let i = 0; i < 2; i++) {
    const x0 = i * 320;
    x.fillStyle = '#1a1b3a'; x.fillRect(x0, 6, 5, FH);
    x.fillStyle = '#7f86c2'; x.fillRect(x0 + 5, 9, 2, FH);
    // lamp
    x.fillStyle = '#2a2b55'; roundRect(x, x0 + 40, 26, 90, 16, 8); x.fill();
    const lg = x.createLinearGradient(0, 28, 0, 40);
    lg.addColorStop(0, '#fff3b0'); lg.addColorStop(1, '#ffb52e');
    x.fillStyle = lg; roundRect(x, x0 + 44, 29, 82, 10, 5); x.fill();
    // hazard stripes
    x.save(); x.beginPath(); x.rect(x0 + 170, 56, 130, 18); x.clip();
    x.fillStyle = '#1b1b2e'; x.fillRect(x0 + 170, 56, 130, 18);
    x.fillStyle = '#f2b51d';
    for (let k = -2; k < 10; k++) {
      x.beginPath(); x.moveTo(x0 + 170 + k * 22, 74); x.lineTo(x0 + 181 + k * 22, 56);
      x.lineTo(x0 + 192 + k * 22, 56); x.lineTo(x0 + 181 + k * 22, 74); x.fill();
    }
    x.restore();
    // grate
    x.strokeStyle = 'rgba(20,20,50,0.6)'; x.lineWidth = 2;
    for (let k = 0; k < 5; k++) { x.beginPath(); x.moveTo(x0 + 175 + k * 26, 24); x.lineTo(x0 + 175 + k * 26, 44); x.stroke(); }
  }
  return c;
}

function drawVignette() {
  const [c, x] = makeCanvas(W, H);
  const g = x.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, W * 0.62);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(5,0,25,0.55)');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  return c;
}

export function createBackgroundArt() {
  return {
    sky: drawSky(),
    galaxy: drawGalaxy(),
    planet: drawPlanet(),
    moon: drawMoon(),
    starsFar: starLayer(140, 11, 1.4),
    starsNear: starLayer(60, 12, 2.2),
    floor: drawFloor(),
    vignette: drawVignette(),
  };
}
