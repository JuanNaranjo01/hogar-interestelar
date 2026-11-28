// Asteroid fields. Each field leaves a free "lane" so there is always a way through.
// The lane bends gently and its slope is limited by the current speed,
// so the ship can always physically follow it.
import { SCREEN, FIELDS } from '../config.js';
import { rand, irand, lerp, clamp, byDifficulty } from '../utils.js';

const { W, FLOOR, TOP } = SCREEN;
const STEP = 80; // lane control point every 80 px

export function addRock(game, x, y, r, extra = {}) {
  game.rocks.push(Object.assign({
    x, y, r,
    sprite: irand(0, game.sprites.rocks.length - 1),
    rot: rand(0, Math.PI * 2),
    spin: rand(-0.9, 0.9) / (r / 40), // big rocks spin slower
  }, extra));
}

function pickRadius(d) {
  const roll = Math.random();
  if (roll < byDifficulty(FIELDS.BIG_CHANCE, d)) return rand(...FIELDS.SIZES.big);
  if (roll < 0.7) return rand(...FIELDS.SIZES.medium);
  return rand(...FIELDS.SIZES.small);
}

/** Spawns one field just off the right edge and returns the distance until the next one. */
export function spawnField(game) {
  const d = game.difficulty;
  const x0 = W + 160;
  const len = rand(...FIELDS.LENGTH);
  const half = byDifficulty(FIELDS.LANE_HALF, d);
  const maxBend = Math.min(byDifficulty(FIELDS.LANE_STEP, d), STEP * 560 / Math.max(game.speed, 380));

  // 1. Plan the lane (continues from where the previous field left it)
  const lane = [];
  for (let x = 0; x <= len + STEP; x += STEP) {
    game.laneY = clamp(game.laneY + rand(-1, 1) * maxBend, TOP + half - 10, FLOOR - half - 10);
    lane.push(game.laneY);
  }
  const laneAt = (dx) => {
    const i = clamp(dx / STEP, 0, lane.length - 1), a = Math.floor(i), b = Math.min(lane.length - 1, a + 1);
    return lerp(lane[a], lane[b], i - a);
  };

  // 2. Scatter rocks outside the lane, without overlapping each other
  const target = Math.round(byDifficulty(FIELDS.ROCKS_PER_700PX, d) * len / 700);
  const placed = [];
  for (let tries = 0; placed.length < target && tries < 400; tries++) {
    const r = pickRadius(d);
    const x = rand(0, len), y = rand(TOP - 40, FLOOR + 30);
    const clear = half + r * 0.85 + 14;
    const blocksLane = [x - r, x, x + r].some(px => Math.abs(y - laneAt(px)) < clear);
    if (blocksLane) continue;
    if (placed.some(k => Math.hypot(k.x - x, k.y - y) < k.r + r + 18)) continue;
    placed.push({ x, y, r });
  }
  for (const k of placed) {
    addRock(game, x0 + k.x, k.y, k.r, { bob: { baseY: k.y, amp: rand(4, 10), phase: rand(0, 6.28), speed: rand(0.6, 1.4) } });
  }

  // 3. Crystals follow the lane, as a hint of where to fly
  if (Math.random() < FIELDS.CRYSTAL_CHANCE) {
    const n = irand(4, 8), start = rand(0, Math.max(0, len - n * 64)), wave = Math.random() < 0.4;
    for (let i = 0; i < n; i++) {
      const x = start + i * 64;
      game.crystals.push({ x: x0 + x, y: laneAt(x) + (wave ? Math.sin(i * 0.9) * half * 0.45 : 0), phase: i * 0.4 });
    }
  }

  return len + byDifficulty(FIELDS.GAP_AFTER, d) + rand(0, 160);
}

/** Small dark asteroids far behind the action, only for depth (no collision). */
export function updateBackgroundRocks(game, dx, dt) {
  if (Math.random() < 0.012 + dx / 9000) {
    game.bgRocks.push({
      x: W + 120, y: rand(40, FLOOR - 40), r: rand(10, 34),
      sprite: irand(0, game.sprites.backgroundRocks.length - 1),
      rot: rand(0, 6.28), spin: rand(-0.6, 0.6), parallax: rand(0.3, 0.55),
    });
  }
  for (let i = game.bgRocks.length - 1; i >= 0; i--) {
    const b = game.bgRocks[i];
    b.x -= dx * b.parallax + 6 * dt;
    b.rot += b.spin * dt;
    if (b.x < -100) game.bgRocks.splice(i, 1);
  }
}
