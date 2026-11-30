// Full screen on phones.
// - Android / iPad: the first tap enters full screen and locks the screen in landscape.
// - iPhone: Safari does not allow full screen for web pages. Adding the game to the
//   home screen ("Compartir → Agregar a inicio") opens it full screen thanks to the
//   meta tags and manifest in index.html.
// - Computer: press F to toggle full screen.

const isFullscreen = () => Boolean(document.fullscreenElement || document.webkitFullscreenElement);

function enterFullscreen() {
  const el = document.documentElement;
  const request = el.requestFullscreen || el.webkitRequestFullscreen;
  if (!request || isFullscreen()) return;
  try {
    const result = request.call(el, { navigationUI: 'hide' });
    // Once in full screen, try to keep the phone in landscape (Android only)
    Promise.resolve(result)
      .then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'))
      .catch(() => { /* not supported: the "gira tu celular" message covers it */ });
  } catch (e) { /* ignore */ }
}

function exitFullscreen() {
  const exit = document.exitFullscreen || document.webkitExitFullscreen;
  if (exit && isFullscreen()) exit.call(document);
}

export function setupFullscreen(canvas, onChange) {
  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') enterFullscreen();
  });
  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyF') { if (isFullscreen()) exitFullscreen(); else enterFullscreen(); }
  });
  document.addEventListener('fullscreenchange', onChange);
  document.addEventListener('webkitfullscreenchange', onChange);
}
