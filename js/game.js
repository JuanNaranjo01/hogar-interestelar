// Game state and rules. Drawing lives in render/, input in input.js.
// States: 'menu' → 'play' ⇄ 'pause' → 'dead' → 'play' ...
import { SCREEN, SHIP, SPEED, DIFFICULTY_FULL_AT, METEORS, ENERGY, STORAGE_KEY } from './config.js';
import { rand, lerp, clamp, storage } from './utils.js';
import { spawnField, updateBackgroundRocks } from './world/fields.js';
import { updateMeteors } from './world/meteors.js';
import { burst, updateParticles } from './world/particles.js';

const { W, FLOOR, TOP } = SCREEN;

export class Game {
  constructor({ sound, sprites }) {
    this.sound = sound;
    this.sprites = sprites;
    this.state = 'menu';
    this.best = Number(storage.get(STORAGE_KEY)) || 0;
    this.thrust = false;     // set by input
    this.time = 0;
    this.scroll = 0;         // total background scroll, used for parallax
    this.bgRocks = [];
    this.reset();
  }

  reset() {
    this.ship = { y: FLOOR - 120, vy: 0, rot: 0 };
    this.rocks = [];
    this.crystals = [];
    this.meteors = [];
    this.warnings = [];
    this.particles = [];
    this.speedLines = [];
    this.laneY = 440;
    this.dist = 0;
    this.crystalCount = 0;
    this.energy = ENERGY.START;
    this.shieldTime = 0;
    this.nextFieldIn = 500;
    this.meteorTimer = METEORS.FIRST_AFTER;
    this.speed = SPEED.START;
    this.deadTime = 0;
    this.flash = 0;
    this.newRecord = false;
  }

  get meters() { return Math.floor(this.dist / SPEED.PX_PER_METER); }
  get difficulty() { return clamp(this.meters / DIFFICULTY_FULL_AT, 0, 1); }
  get shieldReady() { return this.energy > 0 && this.shieldTime <= 0; }

  // ---------- actions ----------
  start() { this.reset(); this.state = 'play'; this.sound.click(); }

  togglePause() {
    if (this.state === 'play') this.state = 'pause';
    else if (this.state === 'pause') this.state = 'play';
    else return;
    this.sound.click();
  }

  useShield() {
    if (this.state !== 'play' || !this.shieldReady) return;
    this.energy--;
    this.shieldTime = ENERGY.SHIELD_TIME;
    this.sound.shield();
  }

  /** The game-over panel ignores input for a moment so a held key does not restart instantly. */
  get canRestart() { return this.state === 'dead' && this.deadTime > 0.9; }

  // ---------- update ----------
  update(dt) {
    this.time += dt;
    switch (this.state) {
      case 'menu': return this.updateMenu(dt);
      case 'pause': return undefined;
      case 'dead': return this.updateDead(dt);
      default: return this.updatePlay(dt);
    }
  }

  updateMenu(dt) {
    const dx = 120 * dt;
    this.scroll += dx;
    updateBackgroundRocks(this, dx, dt);
    this.ship.y = 430 + Math.sin(this.time * 2) * 30;
    this.ship.rot = Math.sin(this.time * 2) * 0.05;
    this.exhaust(dt, true);
    updateParticles(this, dt);
  }

  updatePlay(dt) {
    this.speed = Math.min(SPEED.MAX, SPEED.START + this.meters * SPEED.PER_METER);
    const dx = this.speed * dt;
    this.dist += dx;
    this.scroll += dx;

    this.updateShip(dt);
    this.exhaust(dt, this.thrust);
    this.sound.setThrust(this.thrust);
    if (this.shieldTime > 0) this.shieldTime -= dt;

    this.nextFieldIn -= dx;
    if (this.nextFieldIn <= 0) this.nextFieldIn = spawnField(this);
    this.moveWorld(dx, dt);
    updateMeteors(this, dt);
    updateParticles(this, dt);
    this.flash = Math.max(0, this.flash - dt * 2);

    this.collectCrystals();
    this.checkCollisions();
  }

  updateDead(dt) {
    this.deadTime += dt;
    this.speed = Math.max(0, this.speed - 900 * dt);
    const dx = this.speed * dt;
    this.scroll += dx;
    this.moveWorld(dx, dt);
    const s = this.ship;
    s.vy += 2400 * dt;
    s.y = Math.min(FLOOR - SHIP.RADIUS, s.y + s.vy * dt);
    s.rot += dt * 5;
    if (s.y >= FLOOR - SHIP.RADIUS) s.vy *= -0.3;
    if (Math.random() < 0.5 && this.deadTime < 3) {
      this.particles.push({ x: SHIP.X + rand(-20, 20), y: s.y - 30, vx: rand(-200, -80), vy: rand(-120, -40), life: 0.8, max: 0.8, color: 'rgba(120,110,140,0.7)', size: rand(10, 18) });
    }
    updateParticles(this, dt);
    this.flash = Math.max(0, this.flash - dt * 2);
    this.sound.setThrust(false);
  }

  updateShip(dt) {
    const s = this.ship;
    s.vy += (this.thrust ? SHIP.GRAVITY - SHIP.THRUST : SHIP.GRAVITY) * dt;
    s.vy = clamp(s.vy, -SHIP.MAX_UP, SHIP.MAX_DOWN);
    s.y += s.vy * dt;
    const top = TOP - 20 + SHIP.RADIUS, bottom = FLOOR - SHIP.RADIUS - 8;
    if (s.y < top) { s.y = top; s.vy = Math.max(0, s.vy); }
    if (s.y > bottom) { s.y = bottom; s.vy = Math.min(0, s.vy); }
    s.rot = lerp(s.rot, clamp(s.vy / 2600, -0.22, 0.3), Math.min(1, dt * 8));
  }

  /** Engine particles and the speed streaks that sell the sense of speed. */
  exhaust(dt, on) {
    if (on && Math.random() < 0.8) {
      this.particles.push({ x: SHIP.X - 48, y: this.ship.y + rand(-14, 14), vx: rand(-700, -400), vy: rand(-60, 60), life: rand(0.15, 0.3), max: 0.3, color: Math.random() < 0.5 ? '#7fe3ff' : '#2b8bff', size: rand(6, 12) });
    }
    if (this.state === 'play' && Math.random() < dt * (this.speed / 60)) {
      this.speedLines.push({ x: W + 50, y: rand(TOP, FLOOR - 20), len: rand(80, 260), alpha: rand(0.08, 0.25) });
    }
    for (let i = this.speedLines.length - 1; i >= 0; i--) {
      const l = this.speedLines[i];
      l.x -= this.speed * 2.2 * dt;
      if (l.x + l.len < 0) this.speedLines.splice(i, 1);
    }
  }

  moveWorld(dx, dt) {
    updateBackgroundRocks(this, dx, dt);
    for (let i = this.rocks.length - 1; i >= 0; i--) {
      const k = this.rocks[i];
      k.x -= dx;
      k.rot += k.spin * dt;
      if (k.bob) { k.bob.phase += k.bob.speed * dt; k.y = k.bob.baseY + Math.sin(k.bob.phase) * k.bob.amp; }
      if (k.x < -250) this.rocks.splice(i, 1);
    }
    for (let i = this.crystals.length - 1; i >= 0; i--) {
      const c = this.crystals[i];
      c.x -= dx;
      c.phase += dt * 4;
      if (c.x < -100) this.crystals.splice(i, 1);
    }
  }

  // ---------- collisions ----------
  distToShip(o) { return Math.hypot(o.x - SHIP.X, o.y - this.ship.y); }

  collectCrystals() {
    for (let i = this.crystals.length - 1; i >= 0; i--) {
      const c = this.crystals[i];
      if (this.distToShip(c) >= SHIP.RADIUS + 30) continue;
      this.crystals.splice(i, 1);
      this.crystalCount++;
      this.sound.crystal();
      burst(this, c.x, c.y, 6, ['#bff1ff', '#4cc3ff'], 220, 6);
      if (this.crystalCount % ENERGY.CRYSTALS_PER_LIGHT === 0 && this.energy < ENERGY.MAX) {
        this.energy++;
        this.sound.energy();
      }
    }
  }

  checkCollisions() {
    const hits = (o) => this.distToShip(o) < SHIP.RADIUS + o.r * 0.84;
    for (const list of [this.rocks, this.meteors]) {
      for (let i = list.length - 1; i >= 0; i--) {
        if (!hits(list[i])) continue;
        if (this.shieldTime > 0) { this.smash(list[i]); list.splice(i, 1); }
        else { this.die(); return; }
      }
    }
  }

  smash(o) {
    this.sound.smash();
    burst(this, o.x, o.y, 16, ['#6a5d8c', '#9286b8', '#3f3560', '#7cd4ff'], 520, 12);
    this.flash = 0.25;
  }

  die() {
    this.state = 'dead';
    this.deadTime = 0;
    this.ship.vy = -500;
    this.flash = 1;
    this.warnings = [];
    this.sound.boom();
    burst(this, SHIP.X, this.ship.y, 40, ['#ffffff', '#4cc3ff', '#ffb02e', '#ff5a1f', '#d8d4e8'], 700, 14);
    if (this.meters > this.best) {
      this.best = this.meters;
      this.newRecord = true;
      storage.set(STORAGE_KEY, String(this.best));
    }
  }
}
