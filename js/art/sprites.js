// Sprites for things that move: asteroids, meteor, crystals and the ship image.
import { makeCanvas, seeded, mixHex } from '../utils.js';

export const ROCK_SPRITE_SIZE = 256;
export const ROCK_SPRITE_RADIUS = 108; // outer radius of the rock inside its sprite

const PALETTES = {
  rock: { base: '#594b7c', dark: '#261e3e', light: '#a99bd2', line: '#110a22' },
  background: { base: '#3a3258', dark: '#1d1733', light: '#5d5384', line: '#120c22' },
  meteor: { base: '#8a4a3a', dark: '#40180f', light: '#f0a060', line: '#200b08' },
};

/**
 * Chunky faceted cartoon asteroid.
 * The outline is a jittered polygon; each rim facet is shaded by the
 * direction it faces relative to a light in the top-left, then craters are added.
 */
function makeRock(seed, pal) {
  const S = ROCK_SPRITE_SIZE, R = ROCK_SPRITE_RADIUS, C = S / 2;
  const [c, x] = makeCanvas(S, S);
  const r = seeded(seed);
  const n = 11 + Math.floor(r() * 5);
  const outer = [];
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + (r() - 0.5) * 0.35, rr = R * (0.74 + r() * 0.26);
    outer.push([C + Math.cos(a) * rr, C + Math.sin(a) * rr]);
  }
  const icx = C - 6 + (r() - 0.5) * 16, icy = C - 8 + (r() - 0.5) * 16, k = 0.5 + r() * 0.12;
  const inner = outer.map(([px, py]) => [icx + (px - C) * k, icy + (py - C) * k]);
  const path = (pts) => { x.beginPath(); pts.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.closePath(); };
  const LIGHT_ANGLE = -2.3;

  path(outer); x.fillStyle = pal.base; x.fill();
  x.save(); path(outer); x.clip();

  // Rim facets
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const a = Math.atan2((outer[i][1] + outer[j][1]) / 2 - C, (outer[i][0] + outer[j][0]) / 2 - C);
    const shade = Math.cos(a - LIGHT_ANGLE);
    x.fillStyle = shade > 0 ? mixHex(pal.base, pal.light, shade * 0.62) : mixHex(pal.base, pal.dark, -shade * 0.95);
    x.beginPath();
    x.moveTo(outer[i][0], outer[i][1]); x.lineTo(outer[j][0], outer[j][1]);
    x.lineTo(inner[j][0], inner[j][1]); x.lineTo(inner[i][0], inner[i][1]);
    x.closePath(); x.fill();
    x.strokeStyle = 'rgba(0,0,0,0.12)'; x.lineWidth = 1.5; x.stroke();
  }
  // Top face + soft overall shading
  path(inner); x.fillStyle = mixHex(pal.base, pal.light, 0.1); x.fill();
  const g = x.createLinearGradient(C - R, C - R, C + R, C + R);
  g.addColorStop(0, 'rgba(255,255,255,0.10)'); g.addColorStop(0.55, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,0,30,0.35)');
  x.fillStyle = g; x.fillRect(0, 0, S, S);

  // Craters
  const craters = 3 + Math.floor(r() * 3);
  for (let i = 0; i < craters; i++) {
    const a = r() * 6.28, d = r() * R * 0.62, cr = 8 + r() * (i === 0 ? 24 : 14);
    const cx = C + Math.cos(a) * d, cy = C + Math.sin(a) * d;
    x.fillStyle = pal.dark; x.beginPath(); x.ellipse(cx, cy, cr, cr * 0.82, 0.3, 0, 6.28); x.fill();
    x.fillStyle = mixHex(pal.dark, '#000000', 0.35);
    x.beginPath(); x.ellipse(cx - cr * 0.18, cy - cr * 0.18, cr * 0.78, cr * 0.6, 0.3, 0, 6.28); x.fill();
    x.strokeStyle = pal.light; x.lineWidth = Math.max(2, cr * 0.16); x.lineCap = 'round';
    x.beginPath(); x.ellipse(cx, cy, cr, cr * 0.82, 0.3, 0.1, Math.PI * 0.9); x.stroke();
  }
  // Pebble specks
  x.globalAlpha = 0.5;
  for (let i = 0; i < 10; i++) {
    x.fillStyle = r() < 0.5 ? pal.dark : pal.light;
    x.beginPath(); x.arc(C + (r() - 0.5) * R * 1.4, C + (r() - 0.5) * R * 1.4, 1.5 + r() * 2.5, 0, 6.28); x.fill();
  }
  x.globalAlpha = 1;
  x.restore();

  // Rim light + thick cartoon outline
  x.save(); path(outer); x.clip();
  x.strokeStyle = 'rgba(255,255,255,0.25)'; x.lineWidth = 6; x.translate(4, 4); path(outer); x.stroke();
  x.restore();
  path(outer); x.lineJoin = 'round'; x.lineWidth = 7; x.strokeStyle = pal.line; x.stroke();
  return c;
}

/** Blue energy crystal (diamond with facets). */
function makeCrystal() {
  const [c, x] = makeCanvas(80, 96);
  const g = x.createRadialGradient(40, 48, 4, 40, 48, 44);
  g.addColorStop(0, 'rgba(120,220,255,0.55)'); g.addColorStop(1, 'rgba(60,140,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 80, 96);
  const body = new Path2D('M40 8 L64 48 L40 88 L16 48 Z');
  const lg = x.createLinearGradient(16, 8, 64, 88);
  lg.addColorStop(0, '#d6f6ff'); lg.addColorStop(0.45, '#4cc3ff'); lg.addColorStop(1, '#1366e0');
  x.fillStyle = lg; x.fill(body);
  x.fillStyle = 'rgba(255,255,255,0.55)'; x.fill(new Path2D('M40 8 L40 88 L16 48 Z'));
  x.fillStyle = 'rgba(255,255,255,0.35)'; x.fill(new Path2D('M40 14 L52 48 L40 48 Z'));
  x.lineWidth = 3.5; x.strokeStyle = '#0c2d6b'; x.lineJoin = 'round'; x.stroke(body);
  return c;
}

function makeGlow() {
  const [c, x] = makeCanvas(128, 128);
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(120,220,255,0.9)'); g.addColorStop(0.4, 'rgba(60,150,255,0.35)'); g.addColorStop(1, 'rgba(40,90,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  return c;
}

function loadImage(src) {
  const img = new Image();
  img.src = src;
  return img;
}

export function createSprites() {
  const rocks = [], backgroundRocks = [];
  for (let i = 0; i < 10; i++) rocks.push(makeRock(100 + i * 17, PALETTES.rock));
  for (let i = 0; i < 5; i++) backgroundRocks.push(makeRock(500 + i * 31, PALETTES.background));
  return {
    rocks,
    backgroundRocks,
    meteor: makeRock(999, PALETTES.meteor),
    crystal: makeCrystal(),
    glow: makeGlow(),
    ship: loadImage('assets/nave.png'),
  };
}
