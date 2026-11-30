// Every number that changes how the game looks or feels lives here.
// Tweak these to tune difficulty without touching the game logic.

export const SCREEN = {
  W: 1600,          // logical width of the game (scaled to fit the window)
  H: 900,           // logical height
  FLOOR: 812,       // y where the metal floor starts
  TOP: 70,          // highest y the play area uses
};

export const SHIP = {
  X: 360,           // fixed horizontal position of the ship
  RADIUS: 40,       // collision radius (smaller than the drawing on purpose)
  DRAW_SIZE: 118,   // drawn width in pixels
  GRAVITY: 2500,    // px/s² pulling down
  THRUST: 5300,     // px/s² pushing up while the player holds
  MAX_UP: 820,      // max upward speed
  MAX_DOWN: 1000,   // max falling speed
};

export const SPEED = {
  START: 380,       // px/s at 0 m
  PER_METER: 0.48,  // extra px/s for each meter travelled (double acceleration)
  MAX: 1450,        // top speed
  PX_PER_METER: 40, // how many pixels make one meter on the counter
};

// Difficulty goes from 0 to 1 between 0 m and this distance.
export const DIFFICULTY_FULL_AT = 4500;

export const FIELDS = {
  LENGTH: [520, 860],         // width range of each asteroid field
  LANE_HALF: [170, 105],      // half height of the guaranteed free lane (easy → hard)
  LANE_STEP: [55, 110],       // how much the lane can bend every 80 px (easy → hard)
  ROCKS_PER_700PX: [6, 12],   // rock density (easy → hard)
  GAP_AFTER: [240, 90],       // empty space between fields (easy → hard)
  SIZES: { big: [85, 128], medium: [48, 78], small: [22, 42] },
  BIG_CHANCE: [0.3, 0.38],
  CRYSTAL_CHANCE: 0.8,        // chance that a field has a line of crystals
};

export const METEORS = {
  FIRST_AFTER: 14,            // seconds before the first meteor
  INTERVAL: [9, 3.4],         // seconds between meteors (easy → hard)
  TRACK_TIME: 1.15,           // warning follows the ship this long
  LOCK_TIME: 0.5,             // then stays still this long before launch
  EXTRA_SPEED: 1350,          // meteor speed on top of the scroll speed
  RADIUS: 46,
};

export const ENERGY = {
  START: 0,                   // every run starts with no shields
  MAX: 5,                     // maximum shields the player can store
  CRYSTALS_PER_LIGHT: 50,     // crystals needed to fill one shield
  SHIELD_TIME: 1.6,           // seconds the shield lasts
};

export const STORAGE_KEY = 'hogarInterestelarBest';
