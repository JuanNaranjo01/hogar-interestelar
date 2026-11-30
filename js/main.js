// Entry point: builds the art, creates the game and runs the frame loop.
import { SCREEN } from './config.js';
import { createBackgroundArt } from './art/background.js';
import { createSprites } from './art/sprites.js';
import { Sound } from './audio.js';
import { Game } from './game.js';
import { setupInput } from './input.js';
import { setupFullscreen } from './fullscreen.js';
import { drawScene } from './render/scene.js';
import { drawUI } from './render/hud.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = SCREEN.W;
canvas.height = SCREEN.H;

// Scale the fixed 1600×900 canvas to fit any window, keeping its proportions
function fit() {
  const s = Math.min(window.innerWidth / SCREEN.W, window.innerHeight / SCREEN.H);
  canvas.style.width = `${SCREEN.W * s}px`;
  canvas.style.height = `${SCREEN.H * s}px`;
}
window.addEventListener('resize', fit);
window.addEventListener('orientationchange', () => setTimeout(fit, 200));
setupFullscreen(canvas, fit);
fit();

const art = createBackgroundArt();
const sprites = createSprites();
const sound = new Sound();
const game = new Game({ sound, sprites });
const ui = { touch: false }; // becomes true after the first touch, to show the shield button
setupInput(canvas, game, ui);

let last = performance.now();
function frame(now) {
  const dt = Math.min(1 / 30, (now - last) / 1000); // cap the step so a lag spike can't tunnel through rocks
  last = now;
  game.update(dt);
  drawScene(ctx, game, art, sprites);
  drawUI(ctx, game, sprites, ui);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Handy for debugging from the browser console, e.g. game.dist = 3000 * 40
window.game = game;
