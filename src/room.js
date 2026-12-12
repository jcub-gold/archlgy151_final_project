'use strict';
// ─────────────────────────────────────────────────────────────
// The world: a snowy street (south) leading through the front
// door into the Baron's dining room (north).
// World is 384×336 pixels.
// ─────────────────────────────────────────────────────────────

const WORLD_W = 384, WORLD_H = 336, WALL_H = 48;
const ROOM_BOTTOM = 232;          // top edge of the south wall
const OUT_Y = 244;                // where the street begins
const DOOR_X = 172, DOOR_W = 40;  // front door gap
const FX = 192;                   // fireplace centre
const CLOCK_X = 238;
const TX = 104, TY = 100, TW = 176; // dinner table
const SEATS = 5;
const SEAT_X = i => TX + 16 + i * 36;
const NORTH_Y = TY + 12, SOUTH_Y = TY + 63;
const SB_Y = 90;                  // sideboard top
const WARP = { x: 336, y: 204 };  // time warp centre
const VITRINE = { x: 88, y: 196 }; // glass case with the watch
const LAMPS = [{ x: 150, y: 262 }, { x: 234, y: 262 }];

const PAL = {
  floorA: '#c88a4c', floorB: '#b97b40', floorC: '#d49a5a', floorLine: '#9c6232',
  rug: '#8e1f2b', rugDark: '#651522', rugGold: '#d8a83a', rugGoldDark: '#a87a22',
  paper: '#2c5a4c', paperLight: '#3d7563', paperDot: '#c9a34a', paperStripe: '#27503f',
  wood: '#6e3b22', woodLight: '#8d5232', woodDark: '#4a2414',
  gold: '#e2b23e', goldDark: '#a5741c', goldLight: '#f7dc7a',
  marble: '#ece6dc', marbleDark: '#c9bfb0',
  velvet: '#a4202f', velvetDark: '#6c1220', velvetLight: '#c8414a',
  night: '#1c2752', star: '#fff6c8',
  cloth: '#f8f4ea', clothShade: '#e4dccb', clothDark: '#cbbfa9',
  silver: '#d7dde3', silverDark: '#8e9aa6',
  black: '#1d1519', blackLight: '#3b2e35',
  leaf: '#3f9e4a', leafDark: '#2a6e36', leafLight: '#6cc35a',
  porcelain: '#f2f2f2', porcelainBlue: '#3456a8',
  stone: '#5d6275', stoneLight: '#727891', stoneTop: '#868ca6', snow: '#eaf0f9', snowShade: '#c9d3e6',
  iron: '#1d1a24',
};

const WINDOWS = [{ x: 24, y: 6 }, { x: 334, y: 6 }];
const WIN_W = 20, WIN_H = 22;

function hash(x, y) {
  const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

// ── Background (static, drawn once) ───────────────────────────
function buildBackground() {
  const c = makeCanvas(WORLD_W, WORLD_H);
  const P = painter(c.getContext('2d'));

  // basket-weave parquet
  for (let ty = 0; ty < ROOM_BOTTOM / 16 + 1; ty++) {
    for (let tx = 0; tx < WORLD_W / 16; tx++) {
      const x = tx * 16, y = ty * 16, horiz = (tx + ty) % 2 === 0;
      for (let i = 0; i < 4; i++) {
        const col = [PAL.floorA, PAL.floorB, PAL.floorC, PAL.floorB][(i + tx * 3 + ty) % 4];
        if (horiz) { P.rect(x, y + i * 4, 16, 4, col); P.rect(x, y + i * 4 + 3, 16, 1, PAL.floorLine); }
        else { P.rect(x + i * 4, y, 4, 16, col); P.rect(x + i * 4 + 3, y, 1, 16, PAL.floorLine); }
      }
    }
  }

  drawRug(P, TX - 32, TY - 30, TW + 64, 118);
  // red runner from the front door
  runner(P, 176, 196, ROOM_BOTTOM - 196 + 12);

  // top wall: wallpaper, chair rail, wainscot
  P.rect(0, 0, WORLD_W, WALL_H, PAL.paper);
  for (let x = 0; x < WORLD_W; x += 24) P.rect(x, 4, 1, 25, PAL.paperStripe);
  for (let y = 6, row = 0; y < 26; y += 8, row++) {
    for (let x = (row % 2) * 6 + 6; x < WORLD_W; x += 12) {
      P.px(x, y, PAL.paperLight); P.px(x - 1, y + 1, PAL.paperLight);
      P.px(x + 1, y + 1, PAL.paperLight); P.px(x, y + 2, PAL.paperLight);
      P.px(x, y + 1, PAL.paperDot);
    }
  }
  P.rect(0, 0, WORLD_W, 2, PAL.woodDark);
  P.rect(0, 2, WORLD_W, 1, PAL.gold);
  P.rect(0, 3, WORLD_W, 1, PAL.goldDark);
  P.rect(0, 29, WORLD_W, 1, PAL.goldLight);
  P.rect(0, 30, WORLD_W, 1, PAL.goldDark);
  P.rect(0, 31, WORLD_W, 14, PAL.wood);
  for (let x = 4; x < WORLD_W; x += 24) {
    strokeRect(P, x, 33, 18, 10, PAL.woodLight);
    P.rect(x + 1, 34, 16, 1, PAL.woodDark);
  }
  P.rect(0, 45, WORLD_W, 3, PAL.woodDark);

  WINDOWS.forEach(w => drawWindow(P, w.x, w.y));
  drawPortrait(P, 72, 7, 22, 20, 'gent');
  drawPortrait(P, 108, 10, 30, 15, 'landscape');
  drawPortrait(P, 270, 7, 22, 20, 'lady');
  drawFireplace(P, FX);

  // side walls of the room (seen from above)
  const cap = '#3e2218';
  P.rect(0, 0, 8, ROOM_BOTTOM, cap); P.rect(7, WALL_H, 1, ROOM_BOTTOM - WALL_H, PAL.goldDark);
  P.rect(WORLD_W - 8, 0, 8, ROOM_BOTTOM, cap); P.rect(WORLD_W - 8, WALL_H, 1, ROOM_BOTTOM - WALL_H, PAL.goldDark);

  drawStreet(P);
  drawFacade(P);
  return c;
}

function runner(P, x, y, h) {
  P.rect(x, y, 32, h, PAL.velvet);
  P.rect(x + 2, y, 1, h, PAL.gold); P.rect(x + 29, y, 1, h, PAL.gold);
  for (let yy = y + 3; yy < y + h; yy += 6) P.px(x + 16, yy, PAL.velvetLight);
}

// The front of the house, seen from the street
function drawFacade(P) {
  const y = ROOM_BOTTOM;
  P.rect(0, y, WORLD_W, 3, '#3e2218');
  P.rect(0, y + 3, WORLD_W, 9, '#8a8496');
  for (let r = 0; r < 3; r++) {
    P.rect(0, y + 3 + r * 3, WORLD_W, 1, '#6e6a7c');
    for (let x = (r % 2) * 6; x < WORLD_W; x += 12) P.rect(x, y + 4 + r * 3, 1, 2, '#6e6a7c');
  }
  P.rect(0, y + 11, WORLD_W, 1, PAL.snow); // snow on the ledge
  // doorway
  P.rect(DOOR_X, y, DOOR_W, 12, PAL.marble);
  P.rect(176, y, 32, 12, PAL.velvet);
  P.rect(178, y, 1, 12, PAL.gold); P.rect(205, y, 1, 12, PAL.gold);
  P.rect(DOOR_X - 4, y - 1, 4, 13, PAL.gold); P.rect(DOOR_X + DOOR_W, y - 1, 4, 13, PAL.gold);
  P.rect(DOOR_X - 3, y, 2, 12, PAL.goldDark); P.rect(DOOR_X + DOOR_W + 1, y, 2, 12, PAL.goldDark);
}

// Snowy cobbled street outside
function drawStreet(P) {
  const y0 = OUT_Y, h = WORLD_H - OUT_Y;
  P.rect(0, y0, WORLD_W, h, PAL.stone);
  for (let y = y0, r = 0; y < WORLD_H; y += 6, r++) {
    for (let x = (r % 2) * 4 - 4; x < WORLD_W; x += 8) {
      P.rect(x + 1, y + 1, 6, 4, PAL.stoneLight);
      P.rect(x + 1, y + 1, 5, 1, PAL.stoneTop);
    }
  }
  // drifts of snow, thicker toward the edges, swept off the carpet
  for (let y = y0; y < WORLD_H; y += 2) {
    for (let x = 0; x < WORLD_W; x += 2) {
      const n = (Math.sin(x * 0.09) + Math.sin(y * 0.13 + x * 0.05) + Math.sin((x + y) * 0.07)) / 3;
      const edge = Math.max(0, 1 - Math.min(x, WORLD_W - x) / 70) * 0.6 + (y < y0 + 6 ? 0.4 : 0);
      const swept = x > 168 && x < 216 ? -0.5 : 0;
      if (n + edge + swept + (hash(x, y) - 0.5) * 0.5 > 0.25) {
        P.rect(x, y, 2, 2, hash(y, x) > 0.85 ? PAL.snowShade : PAL.snow);
      }
    }
  }
  runner(P, 176, y0, WORLD_H - 12 - y0);

  // snowy hedges along the sides
  for (let y = y0 + 6; y < WORLD_H - 10; y += 13) {
    for (const x of [6, WORLD_W - 7]) {
      ellipse(P, x, y, 9, 7, PAL.leafDark);
      ellipse(P, x, y + 1, 7, 5, '#327a3e');
      ellipse(P, x - 1, y - 3, 6, 3, PAL.snow);
    }
  }

  // iron railings along the bottom, open at the gate
  const fy = WORLD_H - 12;
  P.rect(0, fy + 6, WORLD_W, 6, '#8a8496');
  P.rect(0, fy + 6, WORLD_W, 1, PAL.snow);
  P.rect(0, fy + 1, 168, 1, PAL.iron); P.rect(216, fy + 1, WORLD_W - 216, 1, PAL.iron);
  for (let x = 2; x < WORLD_W; x += 4) {
    if (x > 166 && x < 216) continue;
    P.rect(x, fy - 2, 1, 8, PAL.iron);
    P.px(x, fy - 3, PAL.gold);
  }
  for (const x of [166, 216]) {
    P.rect(x - 2, fy - 6, 4, 12, '#8a8496');
    P.rect(x - 2, fy - 7, 4, 1, PAL.snow);
  }
}

function drawRug(P, x, y, w, h) {
  P.rect(x, y, w, h, PAL.rug);
  strokeRect(P, x + 2, y + 2, w - 4, h - 4, PAL.rugGold, 2);
  strokeRect(P, x + 6, y + 6, w - 12, h - 12, PAL.rugGoldDark);
  for (let i = x + 5; i < x + w - 5; i += 4) { P.px(i, y + 5, PAL.rugGold); P.px(i, y + h - 6, PAL.rugGold); }
  for (let yy = y + 14, row = 0; yy < y + h - 10; yy += 12, row++) {
    for (let xx = x + 14 + (row % 2) * 6; xx < x + w - 12; xx += 12) {
      diamond(P, xx, yy, 2, PAL.rugDark);
      P.px(xx, yy, PAL.rugGold);
    }
  }
  for (let yy = y + 1; yy < y + h - 1; yy += 2) {
    P.rect(x - 2, yy, 2, 1, PAL.cloth);
    P.rect(x + w, yy, 2, 1, PAL.cloth);
  }
}

function drawWindow(P, x, y) {
  const w = WIN_W, h = WIN_H;
  P.rect(x - 1, y - 1, w + 2, h + 2, PAL.marble);
  P.rect(x, y, w, h, PAL.night);
  P.rect(x, y, 3, 1, PAL.marble); P.px(x, y + 1, PAL.marble);
  P.rect(x + w - 3, y, 3, 1, PAL.marble); P.px(x + w - 1, y + 1, PAL.marble);
  if (x > 200) { ellipse(P, x + 14, y + 5, 2, 2, '#f6efc4'); P.px(x + 13, y + 4, PAL.night); }
  P.rect(x + w / 2, y, 1, h, PAL.marble);
  P.rect(x, y + 10, w, 1, PAL.marble);
  P.rect(x - 2, y + h, w + 4, 2, PAL.marbleDark);
  curtain(P, x - 7, y - 2, 7, h + 5);
  curtain(P, x + w, y - 2, 7, h + 5);
  P.rect(x - 8, y - 4, w + 16, 3, PAL.velvet);
  P.rect(x - 8, y - 2, w + 16, 1, PAL.gold);
  for (let i = x - 8; i < x + w + 8; i += 4) P.px(i + 1, y - 1, PAL.velvetDark);
}

function curtain(P, x, y, w, h) {
  P.rect(x, y, w, h, PAL.velvet);
  P.rect(x + 1, y, 1, h, PAL.velvetDark);
  P.rect(x + 4, y, 1, h, PAL.velvetDark);
  P.rect(x + 2, y, 1, h, PAL.velvetLight);
  P.rect(x, y + Math.round(h * 0.6), w, 2, PAL.gold);
}

function drawPortrait(P, x, y, w, h, kind) {
  P.rect(x - 2, y - 2, w + 4, h + 4, PAL.goldDark);
  P.rect(x - 1, y - 1, w + 2, h + 2, PAL.gold);
  P.px(x - 2, y - 2, PAL.goldLight); P.px(x + w + 1, y - 2, PAL.goldLight);
  if (kind === 'landscape') {
    P.rect(x, y, w, h, '#7a9cc8');
    P.rect(x, y + 4, w, 2, '#a9c0dc');
    ellipse(P, x + 9, y + 12, 12, 5, '#4a7a4a');
    ellipse(P, x + 24, y + 13, 10, 4, '#3a6040');
    P.rect(x, y + h - 4, w, 4, '#3a6040');
    P.rect(x + 20, y + 5, 3, 4, '#d8d0c0'); P.px(x + 21, y + 4, '#a4202f');
    P.clear(x - 2, y + h + 2, w + 4, 6);
    return;
  }
  P.rect(x, y, w, h, kind === 'lady' ? '#5b4a3a' : '#3a2a22');
  const cx = x + Math.floor(w / 2);
  if (kind === 'gent') {
    P.rect(cx - 6, y + 13, 12, h - 13, '#1d1519');
    P.rect(cx - 1, y + 13, 2, 4, '#efe9dc');
    ellipse(P, cx, y + 8, 3, 4, '#e8b896');
    P.rect(cx - 3, y + 3, 7, 2, '#a8a2a0');
    P.rect(cx - 3, y + 7, 1, 4, '#a8a2a0'); P.rect(cx + 3, y + 7, 1, 4, '#a8a2a0');
    P.px(cx - 4, y + 16, GOLD); P.px(cx - 3, y + 17, GOLD); P.px(cx - 2, y + 17, GOLD);
  } else {
    P.rect(cx - 6, y + 14, 12, h - 14, '#f1ece2');
    P.rect(cx - 6, y + 17, 12, 1, '#c0392b');
    ellipse(P, cx, y + 9, 3, 4, '#f3d0b4');
    P.rect(cx - 3, y + 4, 7, 3, '#3b2318');
    P.rect(cx - 4, y + 6, 1, 4, '#3b2318'); P.rect(cx + 4, y + 6, 1, 4, '#3b2318');
    for (let i = -3; i <= 3; i++) P.px(cx + i, y + 3, i % 2 ? GOLD : '#fffdf4');
  }
}

function drawFireplace(P, fx) {
  const o = fx - 256; // drawn relative to an original centre of 256
  const R = (x, y, w, h, c) => P.rect(x + o, y, w, h, c);
  R(238, 4, 36, 8, PAL.gold);
  R(239, 5, 34, 6, '#9fb6c4');
  line(P, 244 + o, 10, 249 + o, 5, '#c8dbe6'); line(P, 247 + o, 10, 252 + o, 5, '#c8dbe6');
  R(222, 12, 68, 3, PAL.marble);
  R(222, 14, 68, 1, PAL.marbleDark);
  R(226, 15, 8, 33, PAL.marble); R(278, 15, 8, 33, PAL.marble);
  R(233, 15, 1, 33, PAL.marbleDark); R(285, 15, 1, 33, PAL.marbleDark);
  R(234, 15, 44, 8, PAL.marble);
  R(234, 22, 44, 1, PAL.goldDark);
  diamond(P, 256 + o, 18, 2, PAL.gold);
  R(234, 23, 44, 25, '#1a0e0c');
  R(236, 25, 40, 20, '#3a1a14');
  for (let y = 27; y < 45; y += 4) R(236, y, 40, 1, '#2a120e');
  R(240, 43, 32, 2, '#5a3420'); R(244, 45, 24, 2, '#3e2414');
  R(238, 40, 2, 7, PAL.gold); R(272, 40, 2, 7, PAL.gold);
  R(251, 6, 10, 6, PAL.gold); ellipse(P, 256 + o, 8, 2, 2, '#fffbe8'); P.px(256 + o, 8, EYE);
  R(229, 8, 2, 4, PAL.gold); R(229, 5, 2, 3, '#fffbe8');
  R(281, 8, 2, 4, PAL.gold); R(281, 5, 2, 3, '#fffbe8');
  R(220, 48, 72, 7, PAL.marble);
  R(220, 54, 72, 1, PAL.marbleDark);
}

// ── Furniture sprites ─────────────────────────────────────────
function paintTable(P) {
  const w = TW;
  P.rect(0, 0, w, 40, PAL.cloth);
  for (let y = 5; y < 38; y += 6) P.rect(2, y, w - 4, 1, '#f2ecdf');
  for (let x = 1; x < w - 1; x += 3) { P.px(x, 1, PAL.clothShade); P.px(x, 38, PAL.clothShade); }
  P.rect(0, 39, w, 9, PAL.clothShade);
  P.rect(0, 39, w, 1, PAL.clothDark);
  for (let x = 4; x < w; x += 8) P.rect(x, 40, 2, 8, PAL.clothDark);
  for (let x = 0; x < w; x += 8) P.clear(x + 7, 48, 2, 1);
  P.rect(0, 15, w, 10, PAL.velvet);
  P.rect(0, 15, w, 1, PAL.gold); P.rect(0, 24, w, 1, PAL.gold);
  for (let x = 3; x < w; x += 6) P.px(x, 20, PAL.goldDark);
  for (let i = 0; i < SEATS; i++) {
    const lx = SEAT_X(i) - TX;
    placeSetting(P, lx, 7, -1);
    placeSetting(P, lx, 32, 1);
  }
  candelabra(P, 40); candelabra(P, 136);
  fruitBowl(P, 64); fruitBowl(P, 112);
  roast(P, 88);
  bottle(P, 18); bottle(P, 156);
}

function placeSetting(P, lx, y, side) {
  ellipse(P, lx, y, 4, 2, PAL.clothDark);
  ellipse(P, lx, y, 3, 1, '#ffffff');
  P.px(lx - 3, y, PAL.gold); P.px(lx + 3, y, PAL.gold);
  P.rect(lx - 6, y - 2, 1, 5, PAL.silverDark);
  P.rect(lx + 6, y - 2, 1, 5, PAL.silverDark);
  const gy = side < 0 ? y - 5 : y + 4;
  P.px(lx + 3 * -side, gy, '#cfe6f2'); P.px(lx + 3 * -side, gy + 1, '#9a1b33');
}

function candelabra(P, lx) {
  ellipse(P, lx, 22, 4, 2, PAL.goldDark);
  ellipse(P, lx, 21, 3, 1, PAL.gold);
  P.rect(lx, 15, 1, 6, PAL.gold);
  P.rect(lx - 5, 17, 11, 1, PAL.gold);
  P.rect(lx - 5, 14, 1, 3, '#fffbe8');
  P.rect(lx, 12, 1, 3, '#fffbe8');
  P.rect(lx + 5, 14, 1, 3, '#fffbe8');
}

function fruitBowl(P, lx) {
  ellipse(P, lx, 21, 6, 3, PAL.goldDark);
  ellipse(P, lx, 20, 5, 2, PAL.gold);
  P.rect(lx - 4, 17, 2, 2, '#f08c2a'); P.rect(lx - 1, 16, 2, 2, '#d9303a');
  P.rect(lx + 2, 17, 2, 2, '#f08c2a');
  P.rect(lx - 2, 14, 2, 2, '#7b3a8a'); P.rect(lx + 1, 14, 2, 2, '#7b3a8a');
  P.px(lx, 13, '#5a9e3a');
}

function roast(P, lx) {
  ellipse(P, lx, 20, 13, 4, PAL.silverDark);
  ellipse(P, lx, 20, 12, 3, PAL.silver);
  ellipse(P, lx, 19, 6, 3, '#a85a26');
  ellipse(P, lx - 1, 18, 4, 1, '#d88a42');
  P.rect(lx + 5, 17, 3, 1, '#c07034'); P.px(lx + 8, 17, '#ffffff');
  P.rect(lx + 5, 21, 3, 1, '#c07034'); P.px(lx + 8, 21, '#ffffff');
  P.px(lx - 10, 19, '#5a9e3a'); P.px(lx - 9, 21, '#5a9e3a'); P.px(lx + 10, 20, '#5a9e3a');
}

function bottle(P, lx) {
  P.rect(lx, 17, 2, 6, '#1f4a2a');
  P.px(lx, 16, '#1f4a2a'); P.px(lx, 15, PAL.gold);
  P.rect(lx, 20, 2, 1, '#f2e6c8');
}

function paintChairNorth(P) {
  P.rect(0, 0, 18, 3, PAL.wood); P.rect(0, 0, 18, 1, PAL.woodLight);
  P.rect(2, 3, 14, 4, PAL.velvet); P.rect(2, 3, 14, 1, PAL.velvetLight);
  P.rect(0, 3, 2, 13, PAL.wood); P.rect(16, 3, 2, 13, PAL.wood);
  P.rect(2, 7, 14, 9, PAL.velvetDark);
  P.px(8, 1, PAL.gold); P.px(9, 1, PAL.gold);
}

function paintChairSouth(P) {
  P.rect(0, 0, 18, 2, PAL.wood); P.rect(0, 0, 18, 1, PAL.woodLight);
  P.rect(1, 2, 16, 5, PAL.velvet); P.rect(1, 2, 16, 1, PAL.velvetLight);
  for (let x = 2; x < 17; x += 3) P.px(x, 6, PAL.gold);
  P.rect(0, 7, 18, 1, PAL.wood);
  P.rect(1, 8, 2, 2, PAL.woodDark); P.rect(15, 8, 2, 2, PAL.woodDark);
}

function paintChairEast(P) {
  P.rect(0, 3, 13, 14, PAL.velvet);
  P.rect(0, 3, 13, 1, PAL.velvetLight);
  P.rect(0, 16, 13, 1, PAL.velvetDark);
  P.rect(12, 0, 4, 20, PAL.wood);
  P.rect(13, 2, 2, 16, PAL.velvet);
  P.px(14, 0, PAL.gold);
}

function paintClock(P) {
  const W = PAL.wood, D = PAL.woodDark, L = PAL.woodLight, G = PAL.gold;
  P.rect(3, 0, 10, 2, W); P.rect(7, 0, 2, 1, G);
  P.rect(1, 2, 14, 15, W); P.rect(1, 2, 1, 15, L); P.rect(14, 2, 1, 15, D);
  ellipse(P, 8, 9, 5, 5, G);
  ellipse(P, 8, 9, 4, 4, '#f6ecd0');
  P.px(8, 5, EYE); P.px(8, 13, EYE); P.px(4, 9, EYE); P.px(12, 9, EYE);
  P.rect(0, 16, 16, 1, D);
  P.rect(2, 17, 12, 20, W); P.rect(2, 17, 1, 20, L); P.rect(13, 17, 1, 20, D);
  strokeRect(P, 4, 18, 8, 17, G);
  P.rect(5, 19, 6, 15, '#24140f');
  P.rect(0, 37, 16, 7, W); P.rect(0, 37, 16, 1, L); P.rect(1, 43, 14, 1, D);
}

function paintSideboard(P) {
  P.rect(0, 0, 20, 84, PAL.wood);
  P.rect(1, 1, 15, 82, PAL.marble);
  P.rect(16, 0, 4, 84, PAL.woodDark);
  for (let y = 10; y < 84; y += 20) P.rect(17, y, 2, 2, PAL.gold);
  ellipse(P, 8, 12, 5, 5, PAL.silverDark);
  ellipse(P, 8, 11, 4, 4, PAL.silver);
  P.px(7, 9, '#ffffff'); P.px(2, 11, PAL.silverDark); P.px(14, 11, PAL.silverDark);
  P.rect(4, 26, 3, 5, '#c9e6f0'); P.rect(4, 28, 3, 3, '#8a1530'); P.px(5, 25, '#c9e6f0');
  P.rect(10, 26, 3, 5, '#c9e6f0'); P.rect(10, 28, 3, 3, '#d9922a'); P.px(11, 25, '#c9e6f0');
  for (let y = 37; y < 46; y += 3) { P.px(4, y, '#cfe6f2'); P.px(8, y, '#cfe6f2'); P.px(12, y, '#cfe6f2'); }
  ellipse(P, 8, 57, 6, 6, PAL.silverDark);
  ellipse(P, 8, 57, 5, 5, PAL.silver);
  ellipse(P, 8, 57, 3, 3, '#f2e2c4');
  P.px(6, 55, '#e07a95'); P.px(10, 56, '#7b3a8a'); P.px(7, 59, '#f08c2a'); P.px(9, 58, '#e07a95');
  ellipse(P, 8, 72, 3, 2, PAL.gold);
  P.rect(8, 68, 1, 4, '#fffbe8');
}

function paintPalm(P) {
  P.rect(10, 22, 12, 9, PAL.porcelain);
  P.rect(9, 21, 14, 2, '#ffffff');
  P.rect(10, 24, 12, 1, PAL.porcelainBlue);
  P.rect(10, 28, 12, 1, PAL.porcelainBlue);
  for (let x = 11; x < 21; x += 3) P.px(x, 26, PAL.porcelainBlue);
  P.rect(19, 22, 3, 9, '#d8dde6');
  const fronds = [[-170, 11], [-145, 13], [-115, 14], [-90, 12], [-65, 14], [-35, 13], [-10, 11]];
  for (const [deg, len] of fronds) {
    const a = (deg * Math.PI) / 180;
    for (let k = 0; k < len; k++) {
      const x = 15 + Math.cos(a) * k, y = 19 + Math.sin(a) * k + (k * k) / len * 0.5;
      P.rect(x, y, 2, 2, k % 4 === 0 ? PAL.leafLight : PAL.leaf);
      if (k > 2 && k % 2 === 0) {
        P.px(x - Math.sin(a) * 2, y + Math.cos(a) * 2, PAL.leafDark);
        P.px(x + Math.sin(a) * 2 + 1, y - Math.cos(a) * 2, PAL.leafDark);
      }
    }
  }
}

// Glass display case holding the Koscowicz watch:
// gold bracelet, black enamel cover set with diamonds.
function paintVitrine(P) {
  P.rect(0, 14, 24, 8, PAL.wood);
  P.rect(0, 14, 24, 1, PAL.woodLight);
  P.rect(1, 17, 22, 1, PAL.gold);
  P.rect(1, 20, 3, 2, PAL.woodDark); P.rect(20, 20, 3, 2, PAL.woodDark);
  P.rect(0, 0, 24, 14, '#a9d4e0');
  P.rect(2, 2, 20, 10, PAL.velvetDark);
  P.rect(3, 3, 18, 8, PAL.velvet);
  ring(P, 12, 7, 7, 3, PAL.gold, 1);
  ellipse(P, 12, 7, 3, 2, '#141018');
  P.px(11, 6, ICE); P.px(13, 6, ICE); P.px(12, 8, ICE); P.px(10, 7, ICE); P.px(14, 7, ICE);
  line(P, 3, 11, 9, 2, '#e8f6ff');
  strokeRect(P, 0, 0, 24, 14, PAL.goldDark);
}

function paintLamp(P) {
  P.rect(2, 0, 4, 1, PAL.snow);
  P.rect(1, 1, 6, 2, PAL.iron);
  P.rect(1, 3, 6, 5, '#ffe9a8');
  P.rect(1, 3, 1, 5, PAL.iron); P.rect(6, 3, 1, 5, PAL.iron); P.rect(3, 3, 2, 5, '#fff7d8');
  P.rect(1, 8, 6, 1, PAL.iron);
  P.rect(3, 9, 2, 22, PAL.iron);
  P.rect(2, 12, 4, 1, PAL.iron);
  P.rect(1, 31, 6, 3, PAL.iron);
}

const CHANDELIER_CANDLES = [0, 1, 2, 3, 4, 5].map(i => {
  const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
  return { x: Math.round(Math.cos(a) * 16), y: Math.round(Math.sin(a) * 6) };
});
function paintChandelier(P) {
  for (const c of CHANDELIER_CANDLES) line(P, 20, 10, 20 + c.x, 12 + c.y, PAL.goldDark);
  ring(P, 20, 12, 17, 6, PAL.gold, 2);
  ellipse(P, 20, 10, 3, 4, PAL.gold);
  P.px(19, 8, PAL.goldLight);
  for (const c of CHANDELIER_CANDLES) {
    P.px(20 + c.x, 14 + c.y, '#d8f0ff');
    P.rect(20 + c.x, 9 + c.y, 1, 3, '#fffbe8');
  }
}

// A thought bubble: a little cloud with a trail of puffs below it.
function paintBubble(P) {
  P.rect(2, 0, 3, 1, WHITE); P.rect(6, 0, 3, 1, WHITE);
  P.rect(1, 1, 9, 1, WHITE);
  P.rect(0, 2, 11, 3, WHITE);
  P.rect(1, 5, 9, 1, WHITE);
  P.rect(3, 6, 2, 1, WHITE); P.rect(7, 6, 2, 1, WHITE);
  P.px(3, 3, EYE); P.px(5, 3, EYE); P.px(7, 3, EYE);
  P.rect(4, 8, 2, 2, WHITE);
  P.px(3, 11, WHITE);
}

const SPR = {
  table: makeSprite(TW, 48, paintTable),
  chairNorth: makeSprite(18, 16, paintChairNorth),
  chairSouth: makeSprite(18, 10, paintChairSouth),
  chairEast: makeSprite(16, 20, paintChairEast),
  clock: makeSprite(16, 44, paintClock),
  sideboard: makeSprite(20, 84, paintSideboard),
  palm: makeSprite(32, 32, paintPalm),
  vitrine: makeSprite(24, 22, paintVitrine),
  lamp: makeSprite(8, 34, paintLamp),
  chandelier: makeSprite(40, 22, paintChandelier),
  bubble: makeSprite(11, 12, paintBubble),
};

// ── Placed objects (depth-sorted by sortY = their bottom edge) ──
function obj(sprite, x, y, sortY, after) {
  return {
    sprite, x, y, sortY, after,
    draw(g, cx, cy, t) {
      g.drawImage(this.sprite, Math.round(this.x - 1 - cx), Math.round(this.y - 1 - cy));
      if (this.after) this.after(g, cx, cy, t);
    },
  };
}

const PALM_SPOTS = [[26, 74], [358, 74], [26, 226]];

// The tall case clock shows the in-game time and swings its pendulum.
function drawClockParts(g, cx, cy, t) {
  const P = painter(g, -cx, -cy);
  const px = CLOCK_X + 8;
  const swing = Math.round(Math.sin(t * Math.PI) * 1.5);
  line(P, px, 31, px + swing, 41, PAL.goldDark);
  P.rect(px - 1 + swing, 42, 3, 3, PAL.gold);
  const mins = gameMinutes();
  const ma = ((mins % 60) / 60) * Math.PI * 2 - Math.PI / 2;
  const ha = (((mins / 60) % 12) / 12) * Math.PI * 2 - Math.PI / 2;
  line(P, px, 21, px + Math.round(Math.cos(ma) * 3), 21 + Math.round(Math.sin(ma) * 3), EYE);
  line(P, px, 21, px + Math.round(Math.cos(ha) * 2), 21 + Math.round(Math.sin(ha) * 2), '#7a2030');
}

const OBJECTS = [
  obj(SPR.table, TX, TY, TY + 48),
  obj(SPR.chairEast, TX + TW + 8, TY + 14, TY + 34),
  obj(SPR.clock, CLOCK_X, 12, 56, drawClockParts),
  obj(SPR.sideboard, 10, SB_Y, SB_Y + 84),
  obj(SPR.vitrine, VITRINE.x, VITRINE.y, VITRINE.y + 22),
  ...PALM_SPOTS.map(([x, y]) => obj(SPR.palm, x - 16, y - 32, y)),
  ...LAMPS.map(l => obj(SPR.lamp, l.x - 4, l.y - 34, l.y)),
];

const CHANDELIERS = [{ x: FX - 36, y: TY + 6 }, { x: FX + 36, y: TY + 6 }];

// Candle flames (world coordinates of the flame base)
const FLAMES = [
  { x: FX - 26, y: 4 }, { x: FX + 26, y: 4 },
  { x: TX + 35, y: TY + 13 }, { x: TX + 40, y: TY + 11 }, { x: TX + 45, y: TY + 13 },
  { x: TX + 131, y: TY + 13 }, { x: TX + 136, y: TY + 11 }, { x: TX + 141, y: TY + 13 },
  { x: 18, y: SB_Y + 67 },
];

// Light sources: c = RGB colour
const WARM = '255, 186, 110';
const LIGHTS = [
  ...CHANDELIERS.map(c => ({ x: c.x, y: c.y, r: 80, a: 0.2, c: WARM })),
  { x: FX, y: 40, r: 70, a: 0.3, c: WARM },
  { x: TX + 40, y: TY + 11, r: 30, a: 0.14, c: WARM }, { x: TX + 136, y: TY + 11, r: 30, a: 0.14, c: WARM },
  { x: 18, y: SB_Y + 67, r: 24, a: 0.12, c: WARM },
  ...LAMPS.map(l => ({ x: l.x, y: l.y - 29, r: 55, a: 0.32, c: WARM })),
  { x: FX, y: ROOM_BOTTOM + 8, r: 40, a: 0.22, c: WARM },
  { x: WARP.x, y: WARP.y, r: 60, a: 0.3, c: '190, 90, 255', pulse: true },
];

// Solid rectangles nobody can walk through
const SOLIDS = [
  { x: 0, y: 0, w: WORLD_W, h: 52 },
  { x: 0, y: 0, w: 8, h: WORLD_H }, { x: WORLD_W - 8, y: 0, w: 8, h: WORLD_H },
  { x: 0, y: ROOM_BOTTOM, w: DOOR_X, h: 12 },
  { x: DOOR_X + DOOR_W, y: ROOM_BOTTOM, w: WORLD_W - DOOR_X - DOOR_W, h: 12 },
  { x: 0, y: WORLD_H - 12, w: WORLD_W, h: 12 },
  { x: FX - 36, y: 40, w: 72, h: 15 },       // hearth
  { x: CLOCK_X - 1, y: 40, w: 18, h: 17 },   // clock
  { x: TX - 4, y: TY - 18, w: TW + 8, h: 88 }, // table + seated guests
  { x: TX + TW + 6, y: TY + 12, w: 20, h: 24 }, // empty chair
  { x: 10, y: SB_Y, w: 20, h: 84 },          // sideboard
  { x: VITRINE.x, y: VITRINE.y + 10, w: 24, h: 12 }, // glass case
  ...PALM_SPOTS.map(([x, y]) => ({ x: x - 7, y: y - 9, w: 14, h: 9 })),
  ...LAMPS.map(l => ({ x: l.x - 3, y: l.y - 3, w: 6, h: 4 })),
];

const BACKGROUND = buildBackground();
