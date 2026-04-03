// =============================================
//  constants.js — Game constants, level data
// =============================================

// Canvas dimensions
const CW = 960, CH = 540;

// Physics
const GRAVITY    = 2200;   // px/s²
const MAX_FALL   = 900;    // terminal velocity
const JUMP_FORCE = -680;   // initial jump velocity
const WALK_SPD   = 190;    // normal walk
const RUN_SPD    = 320;    // holding run button
const FRICTION   = 0.80;   // ground x-friction per frame
const AIR_FRIC   = 0.95;   // air x-friction per frame
const COYOTE_MS  = 110;    // coyote-time window (ms)
const JBUF_MS    = 110;    // jump-buffer window (ms)

// Coin requirements per level
const COIN_TARGETS = [3, 5, 7];

// Tile / sprite sizes
const TILE = 32;

// ---- Global player data (persists across levels) ----
let iData = { name:'', age:'', studentID:'', major:'', thesis:'', research:'' };

// ---- Theme palettes ----
const THEMES = [
  { // 0 = Campus — bright outdoor
    skyTop: '#5DC8ED', skyBot: '#B0EAFF',
    groundColor: '#5C8A2A', groundTop: '#7DBA3A', groundSide: '#3D6010',
    platColor: '#8B6914', platTop: '#C8A020',
    fogColor: 'rgba(200,240,255,0.06)',
    uiAccent: '#FFD700',
    classLabel: 'PERSON', classColor: '#FF6B6B',
    hudBorder: '#FFD700',
  },
  { // 1 = University — warm interior
    skyTop: '#E8D5A3', skyBot: '#F5EBC8',
    groundColor: '#7A6040', groundTop: '#9A7A52', groundSide: '#503C20',
    platColor: '#B08040', platTop: '#D4A85A',
    fogColor: 'rgba(255,220,160,0.04)',
    uiAccent: '#4A90D9',
    classLabel: 'STUDENT', classColor: '#4A90D9',
    hudBorder: '#4A90D9',
  },
  { // 2 = Research Lab — dark/moody
    skyTop: '#070414', skyBot: '#130828',
    groundColor: '#1A2A3A', groundTop: '#243550', groundSide: '#0C1520',
    platColor: '#162030', platTop: '#203040',
    fogColor: 'rgba(80,40,140,0.08)',
    uiAccent: '#b44fff',
    classLabel: 'POSTGRAD', classColor: '#b44fff',
    hudBorder: '#b44fff',
  }
];

// ---- Level definitions ----
// Platforms: { x, y, w, h }
// Coins:     { x, y }
// Enemies:   { x, y, type, dir }  type 0/1/2
// Flag:      { x, y }

const LEVELS = [
  // ==============================
  // LEVEL 1 — The Campus (Person)
  // ==============================
  {
    idx: 0,
    name: 'THE CAMPUS',
    subtitle: 'Person Class — Entry Level',
    width: 3300,
    theme: 0,
    coinTarget: 3,
    playerStart: { x: 80, y: 400 },

    platforms: [
      // Ground
      { x:    0, y: 460, w: 3300, h: 80 },
      // Elevated platforms
      { x:  290, y: 384, w: 128, h: 20 },
      { x:  520, y: 340, w: 160, h: 20 },
      { x:  780, y: 370, w: 128, h: 20 },
      { x: 1020, y: 316, w: 192, h: 20 },
      { x: 1300, y: 370, w: 128, h: 20 },
      { x: 1530, y: 330, w: 160, h: 20 },
      { x: 1780, y: 370, w: 128, h: 20 },
      { x: 2020, y: 310, w: 192, h: 20 },
      { x: 2280, y: 370, w: 128, h: 20 },
      { x: 2510, y: 330, w: 160, h: 20 },
      { x: 2760, y: 370, w: 128, h: 20 },
      { x: 3000, y: 330, w: 160, h: 20 },
    ],
    coins: [
      { x: 354,  y: 352 },
      { x: 1090, y: 284 },
      { x: 2574, y: 298 },
    ],
    enemies: [
      { x:  500, y: 428, type: 0, dir:  1 },
      { x: 1180, y: 428, type: 0, dir: -1 },
      { x: 2100, y: 428, type: 0, dir:  1 },
    ],
    flag: { x: 3160, y: 300 },
  },

  // ====================================
  // LEVEL 2 — The University (Student)
  // ====================================
  {
    idx: 1,
    name: 'THE UNIVERSITY',
    subtitle: 'Student Class — extends Person',
    width: 3900,
    theme: 1,
    coinTarget: 5,
    playerStart: { x: 80, y: 400 },

    platforms: [
      // Ground with gaps
      { x:    0, y: 460, w:  620, h: 80 },
      { x:  730, y: 460, w:  540, h: 80 },
      { x: 1380, y: 460, w:  600, h: 80 },
      { x: 2090, y: 460, w:  520, h: 80 },
      { x: 2720, y: 460, w:  600, h: 80 },
      { x: 3430, y: 460, w:  470, h: 80 },
      // Desk platforms
      { x:  200, y: 390, w: 160, h: 24 },
      { x:  460, y: 340, w: 160, h: 24 },
      { x:  760, y: 390, w: 160, h: 24 },
      { x: 1010, y: 330, w: 192, h: 24 },
      { x: 1310, y: 370, w: 160, h: 24 },
      { x: 1570, y: 315, w: 160, h: 24 },
      { x: 1810, y: 370, w: 160, h: 24 },
      { x: 2050, y: 318, w: 192, h: 24 },
      { x: 2340, y: 365, w: 160, h: 24 },
      { x: 2600, y: 305, w: 160, h: 24 },
      { x: 2840, y: 365, w: 160, h: 24 },
      { x: 3100, y: 312, w: 192, h: 24 },
      { x: 3390, y: 370, w: 160, h: 24 },
    ],
    coins: [
      { x:  264, y: 358 },
      { x: 1090, y: 298 },
      { x: 1634, y: 283 },
      { x: 2664, y: 273 },
      { x: 3180, y: 280 },
    ],
    enemies: [
      { x:  420, y: 428, type: 1, dir:  1 },
      { x:  900, y: 428, type: 1, dir: -1 },
      { x: 1760, y: 428, type: 1, dir:  1 },
      { x: 2800, y: 428, type: 1, dir: -1 },
    ],
    flag: { x: 3760, y: 300 },
  },

  // ==========================================
  // LEVEL 3 — The Research Lab (Postgraduate)
  // ==========================================
  {
    idx: 2,
    name: 'THE RESEARCH LAB',
    subtitle: 'Postgraduate — extends Student',
    width: 4500,
    theme: 2,
    coinTarget: 7,
    playerStart: { x: 80, y: 400 },

    platforms: [
      // Ground with more gaps
      { x:    0, y: 460, w:  420, h: 80 },
      { x:  530, y: 460, w:  380, h: 80 },
      { x: 1020, y: 460, w:  360, h: 80 },
      { x: 1490, y: 460, w:  390, h: 80 },
      { x: 1990, y: 460, w:  360, h: 80 },
      { x: 2460, y: 460, w:  400, h: 80 },
      { x: 2970, y: 460, w:  360, h: 80 },
      { x: 3440, y: 460, w:  400, h: 80 },
      { x: 3960, y: 460, w:  540, h: 80 },
      // Lab tables
      { x:  140, y: 385, w: 160, h: 24 },
      { x:  380, y: 335, w: 128, h: 24 },
      { x:  620, y: 385, w: 160, h: 24 },
      { x:  860, y: 315, w: 192, h: 24 },
      { x: 1100, y: 365, w: 160, h: 24 },
      { x: 1340, y: 295, w: 160, h: 24 },
      { x: 1590, y: 355, w: 160, h: 24 },
      { x: 1820, y: 295, w: 128, h: 24 },
      // Floating thesis papers (thinner)
      { x: 2050, y: 355, w: 128, h: 14 },
      { x: 2230, y: 305, w: 128, h: 14 },
      { x: 2450, y: 362, w: 128, h: 14 },
      { x: 2640, y: 302, w: 160, h: 14 },
      { x: 2860, y: 360, w: 128, h: 14 },
      { x: 3060, y: 292, w: 160, h: 14 },
      { x: 3310, y: 355, w: 128, h: 14 },
      { x: 3530, y: 285, w: 192, h: 14 },
      { x: 3810, y: 345, w: 160, h: 14 },
      { x: 4060, y: 292, w: 192, h: 14 },
    ],
    coins: [
      { x:  220, y: 353 },
      { x:  924, y: 283 },
      { x: 1404, y: 263 },
      { x: 1884, y: 263 },
      { x: 2294, y: 273 },
      { x: 3124, y: 260 },
      { x: 4134, y: 260 },
    ],
    enemies: [
      { x:  310, y: 428, type: 2, dir:  1 },
      { x:  730, y: 428, type: 2, dir: -1 },
      { x: 1250, y: 428, type: 2, dir:  1 },
      { x: 2100, y: 428, type: 2, dir: -1 },
      { x: 3100, y: 428, type: 2, dir:  1 },
    ],
    flag: { x: 4350, y: 320 },
  },
];
