# Hogar Interestelar

Juego infinito 2D para el navegador, al estilo de los *runners* de vuelo. Una nave avanza por un campo de asteroides. Hay que mantener presionado para subir y soltar para bajar, esquivar rocas y meteoritos y juntar cristales de energía para recargar el escudo. La velocidad aumenta a medida que avanzas.

Está hecho con **HTML5 Canvas y JavaScript puro** (módulos ES), sin librerías, sin motor de juego y sin paso de compilación.

## Cómo jugar

| Acción | Teclado | Mouse / táctil |
| --- | --- | --- |
| Subir | Mantener `Espacio`, `↑` o `W` | Mantener clic o el dedo |
| Escudo (gasta 1 luz) | `Shift`, `E` o `X` | Clic derecho / botón ESCUDO |
| Pausa | `P` o `Esc` | Botón de pausa |
| Silenciar | `M` | Botón de sonido |
| Pantalla completa | `F` | Se activa sola al tocar la pantalla |

Cada partida empieza sin escudos. Cada 50 cristales se carga un escudo, hasta un máximo de 5. Los meteoritos se anuncian con un "!" en el borde derecho.

## En el celular

- **Android:** al primer toque el juego pasa a pantalla completa y se pone horizontal.
- **iPhone:** Safari no permite pantalla completa en páginas web. Para jugar en pantalla completa, toca **Compartir → Agregar a inicio** y abre el juego desde el ícono.
- Si el celular está vertical, aparece un aviso para girarlo.

## Correrlo en tu computador

Como el código usa módulos de JavaScript (`type="module"`), **no funciona abriendo `index.html` con doble clic**: el navegador bloquea los módulos cargados desde `file://`. Necesita un servidor local, y hay dos formas fáciles:

- **VS Code:** instala la extensión **Live Server**, haz clic derecho en `index.html` y elige *Open with Live Server*. Se recarga solo cada vez que guardas.
- **Terminal:** en la carpeta del proyecto ejecuta `python3 -m http.server 8000` y abre http://localhost:8000

## Publicarlo con GitHub Pages

1. Sube la carpeta completa a un repositorio público. `index.html` debe quedar en la raíz.
2. En el repositorio ve a **Settings → Pages**. En *Source* elige *Deploy from a branch*, luego la rama `main` y la carpeta `/ (root)`.
3. Al minuto el juego queda en `https://github.com/JuanNaranjo01/hogar-interestelar.git`.

Cada vez que hagas `git push`, el link se actualiza solo en uno o dos minutos.

## Estructura

```
index.html              Página: el <canvas>, el aviso de girar el celular y la carga de js/main.js
manifest.webmanifest    Permite instalarlo en el celular y abrirlo en pantalla completa
css/style.css           Centra el canvas, bloquea el zoom/scroll y muestra el aviso de girar
assets/nave.png         La nave (diseño original, recortada con fondo transparente)
assets/icono.png        Ícono para la pantalla de inicio del celular
js/
  config.js             ★ Todos los números del juego: velocidad, gravedad, dificultad, etc.
  main.js               Arranque: crea todo y corre el ciclo de ~60 cuadros por segundo
  game.js               Reglas y estado: menú, jugar, pausa, choque, puntaje y récord
  input.js              Teclado, mouse y táctil → acciones del juego
  fullscreen.js         Pantalla completa en celular y con la tecla F
  audio.js              Efectos de sonido generados con Web Audio (sin archivos de audio)
  utils.js              Ayudas de matemáticas y canvas
  art/
    background.js       Fondo pre-dibujado: cielo, galaxia, planeta, luna, estrellas, piso
    sprites.js          Asteroides, meteorito, cristal, brillo y carga de la nave
  world/
    fields.js           Genera los campos de asteroides dejando siempre un camino libre
    meteors.js          Aviso "!" que sigue a la nave y lanzamiento del meteorito
    particles.js        Explosiones, chispas y fuego del motor
  render/
    scene.js            Dibuja el mundo (fondo, rocas, cristales, nave, escudo, avisos)
    hud.js              Dibuja la interfaz: metros, cristales, luces, botones y pantallas
```

**Flujo de cada cuadro:** `main.js` llama a `game.update(dt)`, que mueve todo y revisa los choques. Después dibuja el mundo con `drawScene(...)` y encima la interfaz con `drawUI(...)`.

## Cómo modificar cosas comunes

**Ajustar la dificultad.** Todo está en `js/config.js`. Los valores en pares `[fácil, difícil]` se mezclan según la distancia recorrida, de 0 m hasta `DIFFICULTY_FULL_AT`.

- Más lento o más rápido: `SPEED.START`, `SPEED.PER_METER` y `SPEED.MAX`.
- Más o menos rocas: `FIELDS.ROCKS_PER_700PX`.
- Camino libre más ancho o más estrecho: `FIELDS.LANE_HALF`.
- Meteoritos más o menos seguidos: `METEORS.INTERVAL`.
- Escudo: `ENERGY.SHIELD_TIME` y `ENERGY.CRYSTALS_PER_LIGHT`.
- Nave más o menos pesada: `SHIP.GRAVITY` y `SHIP.THRUST`.

**Cambiar la nave.** Reemplaza `assets/nave.png` con un PNG de fondo transparente. Se dibuja con el ancho `SHIP.DRAW_SIZE`.

**Cambiar colores de los asteroides.** Edita `PALETTES` en `js/art/sprites.js`.

**Cambiar textos de las pantallas.** Están en `js/render/hud.js`, en `drawMenu`, `drawPause` y `drawGameOver`.

**Agregar un obstáculo nuevo.** Crea su generador en `js/world/`, guarda los objetos en un arreglo dentro de `Game` (en `reset()`), muévelos en `moveWorld`, revisa el choque en `checkCollisions` y dibújalos en `render/scene.js`.

**Probar rápido desde la consola del navegador** (F12):

```js
game.dist = 3000 * 40;   // saltar a 3000 m
game.shieldTime = 999;   // escudo casi infinito
game.meteorTimer = 0;    // lanzar un meteorito ya
```


