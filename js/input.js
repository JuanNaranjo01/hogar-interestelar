// Keyboard, mouse and touch. Translates raw events into game actions.
//   Hold Space / ↑ / W / click / touch → fly up
//   Shift / E / X / right click / ESCUDO button → shield
//   P / Esc / pause button → pause,  M / speaker button → mute
import { SCREEN } from './config.js';
import { BUTTONS, hitButton } from './render/hud.js';

const THRUST_KEYS = ['Space', 'ArrowUp', 'KeyW'];
const SHIELD_KEYS = ['ShiftLeft', 'ShiftRight', 'KeyE', 'KeyX'];

export function setupInput(canvas, game, ui) {
  const keysHeld = new Set();
  const pointersHeld = new Set();
  const refresh = () => { game.thrust = keysHeld.size > 0 || pointersHeld.size > 0; };

  const toGameCoords = (e) => {
    const r = canvas.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width * SCREEN.W, (e.clientY - r.top) / r.height * SCREEN.H];
  };

  /** Main "press" action. Returns true if the press should also start thrusting. */
  function press(x, y) {
    game.sound.init();
    if (x !== undefined) {
      if (hitButton(BUTTONS.mute, x, y)) { game.sound.toggleMute(); game.sound.click(); return false; }
      if (hitButton(BUTTONS.pause, x, y) && (game.state === 'play' || game.state === 'pause')) { game.togglePause(); return false; }
      if (ui.touch && game.state === 'play' && hitButton(BUTTONS.shield, x, y)) { game.useShield(); return false; }
    }
    if (game.state === 'menu') { game.start(); return true; }
    if (game.state === 'pause') { game.togglePause(); return false; }
    if (game.state === 'dead') { if (game.canRestart) { game.start(); return true; } return false; }
    return true;
  }

  window.addEventListener('keydown', (e) => {
    if (THRUST_KEYS.includes(e.code)) {
      e.preventDefault();
      if (!e.repeat && press()) keysHeld.add(e.code);
      refresh();
    } else if (SHIELD_KEYS.includes(e.code)) {
      game.sound.init(); game.useShield();
    } else if (e.code === 'KeyP' || e.code === 'Escape') {
      game.togglePause();
    } else if (e.code === 'KeyM') {
      game.sound.toggleMute();
    } else if (e.code === 'Enter' && (game.state === 'menu' || game.state === 'dead')) {
      press();
    }
  });
  window.addEventListener('keyup', (e) => { keysHeld.delete(e.code); refresh(); });

  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (e.pointerType === 'touch') ui.touch = true; // show the on-screen shield button
    if (e.button === 2) { game.sound.init(); game.useShield(); return; }
    const [x, y] = toGameCoords(e);
    if (press(x, y)) pointersHeld.add(e.pointerId);
    refresh();
  });
  const release = (e) => { pointersHeld.delete(e.pointerId); refresh(); };
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  // Pause automatically when the tab is hidden
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && game.state === 'play') game.togglePause();
    keysHeld.clear(); pointersHeld.clear(); refresh();
  });
}
