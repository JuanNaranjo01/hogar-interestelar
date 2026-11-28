// Meteors work like the missiles in runner games:
// a warning follows the ship's height, locks, and then a fast meteor crosses the screen.
import { SCREEN, METEORS } from '../config.js';
import { rand, lerp, byDifficulty } from '../utils.js';

export function queueMeteor(game, delay = 0) {
  game.warnings.push({ y: game.ship.y, t: -delay, locked: false });
}

export function updateMeteors(game, dt) {
  const d = game.difficulty;

  // Schedule new warnings (sometimes in pairs or triples when it gets hard)
  game.meteorTimer -= dt;
  if (game.meteorTimer <= 0) {
    queueMeteor(game, 0);
    if (d > 0.35 && Math.random() < lerp(0.2, 0.55, d)) queueMeteor(game, 0.55);
    if (d > 0.7 && Math.random() < 0.3) queueMeteor(game, 1.1);
    game.meteorTimer = byDifficulty(METEORS.INTERVAL, d) * rand(0.8, 1.25);
  }

  // Warnings: track the ship, lock, then launch
  for (let i = game.warnings.length - 1; i >= 0; i--) {
    const w = game.warnings[i];
    w.t += dt;
    if (w.t < 0) continue;
    if (w.t < METEORS.TRACK_TIME) w.y = lerp(w.y, game.ship.y, Math.min(1, dt * 6));
    else w.locked = true;
    const beepEvery = w.locked ? 0.1 : 0.25;
    if (Math.floor((w.t - dt) / beepEvery) !== Math.floor(w.t / beepEvery)) game.sound.warn();
    if (w.t >= METEORS.TRACK_TIME + METEORS.LOCK_TIME) {
      game.meteors.push({ x: SCREEN.W + 120, y: w.y, r: METEORS.RADIUS, rot: 0, vx: -(game.speed + METEORS.EXTRA_SPEED) });
      game.sound.meteor();
      game.warnings.splice(i, 1);
    }
  }

  // Flying meteors leave a trail of fire particles
  for (let i = game.meteors.length - 1; i >= 0; i--) {
    const m = game.meteors[i];
    m.x += m.vx * dt;
    m.rot -= dt * 6;
    if (Math.random() < 0.9) {
      game.particles.push({
        x: m.x + 30, y: m.y + rand(-18, 18), vx: rand(80, 260), vy: rand(-40, 40),
        life: rand(0.25, 0.5), max: 0.5, color: Math.random() < 0.5 ? '#ffb02e' : '#ff5a1f', size: rand(8, 16),
      });
    }
    if (m.x < -200) game.meteors.splice(i, 1);
  }
}
