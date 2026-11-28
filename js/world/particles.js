// Simple particle system for explosions, sparks and the engine exhaust.
import { rand } from '../utils.js';

export function burst(game, x, y, count, colors, speed = 500, size = 10) {
  for (let i = 0; i < count; i++) {
    const a = rand(0, Math.PI * 2), v = rand(speed * 0.3, speed);
    game.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
      life: rand(0.4, 0.9), max: 0.9, color: colors[i % colors.length],
      size: rand(size * 0.5, size * 1.4), gravity: 900,
    });
  }
}

export function updateParticles(game, dt) {
  for (let i = game.particles.length - 1; i >= 0; i--) {
    const p = game.particles[i];
    p.life -= dt;
    if (p.life <= 0) { game.particles.splice(i, 1); continue; }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.gravity) p.vy += p.gravity * dt;
  }
}
