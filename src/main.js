'use strict';
// ─────────────────────────────────────────────────────────────
// Game loop: input, movement, camera, drawing and the UI.
// The world renders at 320×180 and is scaled up by a whole number
// so pixels stay crisp. Text is drawn at full resolution on top.
// ─────────────────────────────────────────────────────────────

const VIEW_W = 320, VIEW_H = 180;
const SPEED = 58;
const FONT = '"Pixelify Sans", "Courier New", monospace';

const screen = document.getElementById('screen');
const sg = screen.getContext('2d');
const buf = makeCanvas(VIEW_W, VIEW_H);
const g = buf.getContext('2d');
let Z = 3; // device pixels per game pixel

function resize() {
  const dpr = window.devicePixelRatio || 1;
  const availW = (window.innerWidth - 12) * dpr;
  const availH = (window.innerHeight - 12) * dpr;
  Z = Math.max(1, Math.floor(Math.min(availW / VIEW_W, availH / VIEW_H)));
  screen.width = VIEW_W * Z;
  screen.height = VIEW_H * Z;
  screen.style.width = (VIEW_W * Z) / dpr + 'px';
  screen.style.height = (VIEW_H * Z) / dpr + 'px';
}
window.addEventListener('resize', resize);
resize();

// ── State ──
const player = { look: COUNTESS, x: 192, y: 318, dir: 'up', frame: 0, anim: 0 };
const npcs = createNpcs();
const groups = createGroups(npcs);
const talkables = [...npcs.filter(n => n.lines), ...groups];
const quests = QUEST_ORDER.map(id => talkables.find(t => t.quest === id)).filter(Boolean);
const cam = { x: 0, y: 0 };
let started = false;
let dialog = null;
let nearest = null;
let hasMoved = false;
let elapsed = 0;
let progressShown = 0;

// ── Story flow ──
// Conversations happen one at a time, in QUEST_ORDER. Only the next
// person (the one with the thought bubble) can be talked to. While a
// scripted moment plays (the door opening, the child walking to her
// seat) nobody can be talked to.
const door = { closed: true, open: 0 };          // open: 0 → 1 as it swings
const DOOR_BOX = { x: DOOR_X, y: ROOM_BOTTOM, w: DOOR_W, h: 12 };
const DOOR_Y_OUTSIDE = ROOM_BOTTOM + 22;        // where the peasant stands to open it
let scripted = 0;                                  // scripted moments still playing
const allDone = () => quests.every(q => q.talked);
function nextQuest() {
  if (scripted) return null;
  return quests.find(q => !q.talked) || null;
}

// Walk an NPC along a list of points once, then call `then`.
function walkTo(n, points, speed, then) {
  scripted++;
  n.route = { points: points.slice(), speed, then };
}

// What happens when each conversation finishes.
const AFTER_TALK = {
  // The peasant hurries to the front door and opens it.
  peasant(p) {
    p.solid = false;
    walkTo(p, [[p.x, DOOR_Y_OUTSIDE], [DOOR_X - 10, DOOR_Y_OUTSIDE]], 40, () => {
      p.dir = 'up';
      door.closed = false;
      p.solid = true;
    });
  },
  // The child walks over to the armchair beside the dinner guest.
  child(c) {
    c.solid = false;
    c.canTurn = false;
    c.sortY = CHILD_SEAT.y + 4; // drawn in front of the armchair
    walkTo(c, [[CHILD_SEAT.x + 18, CHILD_SEAT.y], [CHILD_SEAT.x, CHILD_SEAT.y]], 22, () => {
      c.dir = 'left';
    });
  },
};

// In-game clock: starts at 9:00 pm, one minute passes every 2 seconds.
function gameMinutes() { return 21 * 60 + Math.floor(elapsed / 2); }
function timeString() {
  const m = gameMinutes();
  let h = Math.floor(m / 60) % 12; if (h === 0) h = 12;
  return `${h}:${String(m % 60).padStart(2, '0')}`;
}

// ── Input ──
const keys = new Set();
window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  if (!started) { if (k === 'enter' || k === ' ') start(); return; }
  if (dialog) {
    // In a conversation only the arrow keys work: → next, ← back.
    if (k === 'arrowright') advanceDialog();
    else if (k === 'arrowleft') backDialog();
    if (!dialog) keys.clear(); // conversation just ended: don't walk off on the held key
    return;
  }
  keys.add(k);
  if (!e.repeat && k === 't') interact();
});
window.addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
window.addEventListener('blur', () => keys.clear());
document.getElementById('title').addEventListener('click', start);
screen.addEventListener('click', () => { if (started && !dialog) interact(); });

function start() {
  if (started) return;
  started = true;
  document.getElementById('title').classList.add('hidden');
}

const held = (...ks) => ks.some(k => keys.has(k));

// ── Interaction & dialogue ──
// Distance from the Countess to the closest place you can talk to `it` from.
function talkDistance(it) {
  const spots = it.talkSpots || [[it.talkX ?? it.x, it.talkY ?? it.y]];
  return Math.min(...spots.map(([x, y]) => Math.hypot(player.x - x, player.y - y)));
}

function findNearest() {
  // During the story only the next person can be talked to;
  // once everyone has been met, any of them can be revisited.
  const candidates = allDone() ? (scripted ? [] : talkables) : [nextQuest()].filter(Boolean);
  let best = null, bestD = Infinity;
  for (const it of candidates) {
    const d = talkDistance(it);
    if (d < (it.range || 20) && d < bestD) { best = it; bestD = d; }
  }
  return best;
}

function interact() {
  if (dialog) return advanceDialog();
  if (nearest) openDialog(nearest);
}

function faceToward(n) {
  n.prevDir = n.dir;
  const dx = player.x - n.x, dy = player.y - n.y;
  n.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
  n.frame = 0;
}

function openDialog(it) {
  dialog = { it, i: 0, chars: 0, page: 0, ...prep(it.lines[0]) };
  if (it.canTurn) faceToward(it);
  if (it.members) it.members.forEach(faceToward);
}

function advanceDialog() {
  const pages = dialogPages();
  const pageLen = pages[dialog.page].join(' ').length;
  if (dialog.chars < pageLen) { dialog.chars = pageLen; return; }
  if (dialog.page < pages.length - 1) { dialog.page++; dialog.chars = 0; return; }
  dialog.i++;
  if (dialog.i >= dialog.it.lines.length) {
    const it = dialog.it;
    if (it.canTurn && !it.path) it.dir = it.prevDir;
    if (it.members) it.members.forEach(m => { m.dir = m.prevDir; });
    dialog = null;
    const firstTime = !it.talked;
    it.talked = true;
    if (firstTime && AFTER_TALK[it.quest]) AFTER_TALK[it.quest](it);
    return;
  }
  Object.assign(dialog, prep(dialog.it.lines[dialog.i]), { chars: 0, page: 0 });
}

// Step back one box: the previous page of this line, or the last page
// of the line before. Text you go back to is shown in full at once.
function canGoBack() {
  return dialog && (dialog.page > 0 || dialog.i > 0);
}

function backDialog() {
  if (!canGoBack()) return;
  if (dialog.page > 0) {
    dialog.page--;
  } else {
    dialog.i--;
    Object.assign(dialog, prep(dialog.it.lines[dialog.i]), { page: 0 });
    dialog.page = dialogPages().length - 1;
  }
  dialog.chars = dialogPages()[dialog.page].join(' ').length;
}

// A line is either a string or { who, text }.
// Lines wrapped in *asterisks* are stage directions, shown in italics.
function prep(line) {
  const who = typeof line === 'object' ? line.who : null;
  let s = typeof line === 'object' ? line.text : line;
  s = s.replace('{time}', timeString());
  return { who, text: s.replace(/\*/g, ''), italic: s.startsWith('*') };
}

// ── Movement & collision ──
function blocked(box, self) {
  for (const r of SOLIDS) if (overlap(box, r)) return true;
  if (door.open < 0.6 && overlap(box, DOOR_BOX)) return true;
  for (const n of npcs) {
    if (n === self || !n.solid) continue;
    if (overlap(box, feetBox(n.x, n.y))) return true;
  }
  return false;
}

function updatePlayer(dt) {
  if (dialog || !started) { player.frame = 0; return; }
  const dx = (held('arrowright', 'd') ? 1 : 0) - (held('arrowleft', 'a') ? 1 : 0);
  const dy = (held('arrowdown', 's') ? 1 : 0) - (held('arrowup', 'w') ? 1 : 0);
  if (!dx && !dy) { player.frame = 0; player.anim = 0; return; }
  hasMoved = true;
  const len = Math.hypot(dx, dy);
  const mx = (dx / len) * SPEED * dt, my = (dy / len) * SPEED * dt;
  if (!blocked(feetBox(player.x + mx, player.y), player)) player.x += mx;
  if (!blocked(feetBox(player.x, player.y + my), player)) player.y += my;
  player.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
  player.anim += dt;
  player.frame = 1 + (Math.floor(player.anim / 0.16) % 2);
}

function updateNpc(n, dt) {
  if (n.route) return followRoute(n, dt);
  if (!n.path) return;
  const [tx, ty] = n.path[n.pi];
  const dx = tx - n.x, dy = ty - n.y, d = Math.hypot(dx, dy);
  if (d < 0.5) { n.pi = (n.pi + 1) % n.path.length; return; }
  const step = Math.min(d, n.speed * dt);
  const nx = n.x + (dx / d) * step, ny = n.y + (dy / d) * step;
  if (overlap(feetBox(nx, ny), feetBox(player.x, player.y))) { n.frame = 0; return; }
  n.x = nx; n.y = ny;
  n.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
  n.anim += dt;
  n.frame = 1 + (Math.floor(n.anim / 0.2) % 2);
}

// One-way scripted walk (see walkTo). Walks through the Countess
// rather than waiting for her, so a scene can never get stuck.
function followRoute(n, dt) {
  const r = n.route;
  const [tx, ty] = r.points[0];
  const dx = tx - n.x, dy = ty - n.y, d = Math.hypot(dx, dy);
  if (d < 0.5) {
    n.x = tx; n.y = ty;
    r.points.shift();
    if (!r.points.length) {
      n.route = null;
      n.frame = 0;
      if (r.then) r.then();
      scripted--;
    }
    return;
  }
  const step = Math.min(d, r.speed * dt);
  n.x += (dx / d) * step;
  n.y += (dy / d) * step;
  n.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
  n.anim += dt;
  n.frame = 1 + (Math.floor(n.anim / 0.2) % 2);
}

function updateDoor(dt) {
  if (door.closed || door.open >= 1) return;
  if (door.open === 0) scripted++;            // hold the story while it swings
  door.open = Math.min(1, door.open + dt * 1.8);
  if (door.open >= 1) scripted--;
}

function updateCamera(dt, snap) {
  const tx = Math.max(0, Math.min(WORLD_W - VIEW_W, player.x - VIEW_W / 2));
  const ty = Math.max(0, Math.min(WORLD_H - VIEW_H, player.y - 12 - VIEW_H / 2));
  const k = snap ? 1 : Math.min(1, dt * 8);
  cam.x += (tx - cam.x) * k;
  cam.y += (ty - cam.y) * k;
}

// ── Drawing ──
function drawChar(e, cx, cy) {
  const x = Math.round(e.x) - cx, y = Math.round(e.y) - cy;
  if (e.seat === 'north') g.drawImage(SPR.chairNorth, x - 10, y - 29);
  if (!e.seat) {
    const half = e.look.kind === 'lady' ? 8 : e.look.kind === 'child' ? 5 : 6;
    g.fillStyle = 'rgba(60, 25, 20, 0.28)';
    g.fillRect(x - half + 1, y - 1, half * 2 - 2, 1);
    g.fillRect(x - half, y, half * 2, 1);
    g.fillRect(x - half + 1, y + 1, half * 2 - 2, 1);
  }
  const bob = e.look.kind === 'lady' && e.frame === 1 ? 1 : 0;
  g.drawImage(getCharSprite(e.look, e.dir, e.frame), x - 9, y - 24 - bob);
  if (e.seat === 'south') g.drawImage(SPR.chairSouth, x - 10, y - 11);
}

function drawFlame(x, y, t, i) {
  const f = Math.sin(t * 13 + i * 1.7) + Math.sin(t * 7.3 + i);
  const tall = f > 0.5 ? 3 : 2;
  g.fillStyle = '#ff9a3c'; g.fillRect(x, y - tall + 1, 1, tall);
  g.fillStyle = '#ffe680'; g.fillRect(x, y, 1, 1);
}

function drawFire(cx, cy, t) {
  const base = 43 - cy;
  for (let i = 0; i < 18; i++) {
    const x = FX - 17 + i * 2 - cx;
    const h = 3 + Math.round(4 * Math.abs(Math.sin(t * 5 + i * 0.9)) + 2 * Math.abs(Math.sin(t * 11 + i * 2.3)));
    g.fillStyle = '#d2402a'; g.fillRect(x, base - h, 2, h);
    const h2 = Math.round(h * 0.7); g.fillStyle = '#ff8c32'; g.fillRect(x, base - h2, 2, h2);
    const h3 = Math.round(h * 0.35); g.fillStyle = '#ffd659'; g.fillRect(x, base - h3, 2, h3);
  }
}

// Snow seen through the windows
function drawWindowSnow(cx, cy, t) {
  g.fillStyle = '#ffffff';
  WINDOWS.forEach((w, wi) => {
    for (let i = 0; i < 7; i++) {
      const s = i * 37 + wi * 11;
      const fx = w.x + Math.floor((s * 13 + Math.sin(t + s) * 3 + 40) % WIN_W);
      const fy = w.y + Math.floor((s * 7 + t * 6) % WIN_H);
      g.fillRect(fx - cx, fy - cy, 1, 1);
    }
  });
}

// Snow falling on the street
function drawStreetSnow(cx, cy, t) {
  g.fillStyle = '#ffffff';
  const h = WORLD_H - OUT_Y + 10;
  for (let i = 0; i < 70; i++) {
    const x = (i * 97.3 + Math.sin(t * 0.8 + i) * 6 + t * 4) % WORLD_W;
    const y = OUT_Y - 10 + ((i * 53.7 + t * (12 + (i % 5) * 3)) % h);
    g.fillRect(Math.round(x) - cx, Math.round(y) - cy, i % 7 === 0 ? 2 : 1, i % 7 === 0 ? 2 : 1);
  }
}

// The swirling time warp in the corner
const WARP_COLS = ['#14062a', '#3a0f6a', '#7a1fb0', '#d03ad8', '#3ad0ff', '#ff6fe0', '#2a0a4a'];
function drawWarp(cx, cy, t) {
  const X = WARP.x - cx, Y = WARP.y - cy, RX = 34, RY = 22;
  for (let dy = -RY; dy <= RY; dy++) {
    for (let dx = -RX; dx <= RX; dx++) {
      const d = (dx * dx) / (RX * RX) + (dy * dy) / (RY * RY);
      if (d > 1) continue;
      if (d > 0.7 && (dx + dy + Math.floor(t * 10)) % 3 === 0) continue; // ragged, flickering edge
      const r = Math.sqrt(d);
      const ang = Math.atan2(dy * (RX / RY), dx);
      const band = Math.floor(r * 7 + ang * 1.2 - t * 4);
      g.fillStyle = WARP_COLS[((band % WARP_COLS.length) + WARP_COLS.length) % WARP_COLS.length];
      g.fillRect(X + dx, Y + dy, 1, 1);
    }
  }
  g.fillStyle = '#ffffff';
  g.fillRect(X - 1, Y - 1, 3, 3);
}

// Pixels spiralling up out of the warp
function drawWarpSparks(cx, cy, t) {
  for (let i = 0; i < 18; i++) {
    const a = t * 1.4 + i * 0.9;
    const r = 8 + ((i * 7) % 24);
    const rise = (t * 12 + i * 13) % 34;
    const x = WARP.x + Math.cos(a) * r * 1.3;
    const y = WARP.y + Math.sin(a) * r * 0.7 - rise;
    g.fillStyle = i % 3 === 0 ? '#3ad0ff' : i % 3 === 1 ? '#ff6fe0' : '#ffffff';
    g.fillRect(Math.round(x) - cx, Math.round(y) - cy, 1, 1);
  }
}

// A four-point diamond twinkle
function sparkle(x, y, t, phase) {
  const p = (t * 1.3 + phase) % 1.6;
  if (p > 0.45) return;
  const big = p > 0.12 && p < 0.33;
  g.fillStyle = '#ffffff';
  g.fillRect(x, y, 1, 1);
  g.fillStyle = '#bff4ff';
  g.fillRect(x - 1, y, 1, 1); g.fillRect(x + 1, y, 1, 1);
  g.fillRect(x, y - 1, 1, 1); g.fillRect(x, y + 1, 1, 1);
  if (big) { g.fillRect(x - 2, y, 1, 1); g.fillRect(x + 2, y, 1, 1); g.fillRect(x, y - 2, 1, 1); g.fillRect(x, y + 2, 1, 1); }
}

function drawLighting(cx, cy, t) {
  g.save();
  g.globalCompositeOperation = 'multiply';
  g.fillStyle = '#cbbfd9';
  g.fillRect(0, 0, VIEW_W, VIEW_H);
  // the street is colder and darker
  g.fillStyle = '#8590c0';
  g.fillRect(0, OUT_Y - 2 - cy, VIEW_W, VIEW_H);
  g.globalCompositeOperation = 'lighter';
  for (const L of LIGHTS) {
    const r = L.r * (1 + Math.sin(t * (L.pulse ? 3 : 9) + L.x) * (L.pulse ? 0.15 : 0.05));
    const x = L.x - cx, y = L.y - cy;
    if (x < -r || y < -r || x > VIEW_W + r || y > VIEW_H + r) continue;
    const grd = g.createRadialGradient(x, y, 0, x, y, r);
    grd.addColorStop(0, `rgba(${L.c}, ${L.a})`);
    grd.addColorStop(1, `rgba(${L.c}, 0)`);
    g.fillStyle = grd;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  g.globalCompositeOperation = 'source-over';
  const v = g.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.45, VIEW_W / 2, VIEW_H / 2, VIEW_W * 0.65);
  v.addColorStop(0, 'rgba(20, 8, 20, 0)');
  v.addColorStop(1, 'rgba(20, 8, 20, 0.45)');
  g.fillStyle = v;
  g.fillRect(0, 0, VIEW_W, VIEW_H);
  g.restore();
}

// The front door: two wooden leaves that swing open once the peasant opens it.
function drawDoor(cx, cy) {
  if (door.open >= 1) return;
  const P = painter(g, -cx, -cy);
  const y = ROOM_BOTTOM - 2, h = 14, half = DOOR_W / 2;
  const w = Math.max(2, Math.round(half * (1 - door.open)));  // leaves narrow as they swing
  for (const [x0, side] of [[DOOR_X, 1], [DOOR_X + DOOR_W - w, -1]]) {
    P.rect(x0, y, w, h, PAL.wood);
    P.rect(x0, y, w, 1, PAL.woodLight);
    P.rect(x0, y + h - 1, w, 1, PAL.woodDark);
    if (w > 6) {
      strokeRect(P, x0 + 2, y + 2, w - 4, 4, PAL.woodDark);
      strokeRect(P, x0 + 2, y + 8, w - 4, 4, PAL.woodDark);
      P.rect(side > 0 ? x0 + w - 3 : x0 + 1, y + 6, 2, 2, PAL.gold); // handle
    }
    P.rect(side > 0 ? x0 + w - 1 : x0, y, 1, h, PAL.woodDark);     // the seam
  }
}

function renderWorld(t) {
  const cx = Math.round(cam.x), cy = Math.round(cam.y);
  g.drawImage(BACKGROUND, -cx, -cy);
  drawFire(cx, cy, t);
  drawWindowSnow(cx, cy, t);
  drawWarp(cx, cy, t);

  // depth-sort furniture and people by their bottom edge
  const list = [
    ...OBJECTS.map(o => ({ y: o.sortY, draw: () => o.draw(g, cx, cy, t) })),
    ...npcs.map(n => ({ y: n.sortY ?? n.y, draw: () => drawChar(n, cx, cy) })),
    { y: ROOM_BOTTOM + 12, draw: () => drawDoor(cx, cy) },
    { y: player.y, draw: () => drawChar(player, cx, cy) },
  ].sort((a, b) => a.y - b.y);
  list.forEach(d => d.draw());

  FLAMES.forEach((f, i) => drawFlame(f.x - cx, f.y - cy, t, i));
  CHANDELIERS.forEach((c, ci) => {
    g.drawImage(SPR.chandelier, c.x - 21 - cx, c.y - 13 - cy);
    CHANDELIER_CANDLES.forEach((k, i) => drawFlame(c.x + k.x - cx, c.y + k.y - 4 - cy, t, i + ci * 6));
  });

  drawWarpSparks(cx, cy, t);
  drawStreetSnow(cx, cy, t);
  drawLighting(cx, cy, t);

  // diamonds catch the light (drawn after lighting so they stay bright)
  sparkle(VITRINE.x + 11 - cx, VITRINE.y + 6 - cy, t, 0);
  const rapper = npcs.find(n => n.quest === 'rapper');
  const wrist = { down: [-5, -8], up: [4, -8], left: [0, -8], right: [-1, -8] }[rapper.dir];
  sparkle(Math.round(rapper.x) + wrist[0] - cx, Math.round(rapper.y) + wrist[1] - cy, t, 0.7);
  if (rapper.dir === 'down') sparkle(Math.round(rapper.x) - 1 - cx, Math.round(rapper.y) - 10 - cy, t, 1.2);

  // a thought bubble over the one person you can talk to next
  const it = nextQuest();
  if (it) {
    const bob = Math.floor(t * 3) % 2;
    const bx = it.tagX ?? it.x, by = it.members ? it.tagY + 6 : it.y - (it.bubbleY ?? 36);
    g.drawImage(SPR.bubble, Math.round(bx) - 6 - cx, Math.round(by) - 4 - bob - cy);
  }
}

// ── UI (drawn at full resolution) ──
function pixelBox(x, y, w, h, fill, border = OUTLINE) {
  sg.fillStyle = border;
  sg.fillRect(x - Z, y, w + 2 * Z, h);
  sg.fillRect(x, y - Z, w, h + 2 * Z);
  sg.fillStyle = fill;
  sg.fillRect(x, y, w, h);
}

function drawTag(text, sx, sy, showKey) {
  sg.font = `600 ${Math.round(Z * 5.5)}px ${FONT}`;
  const tw = sg.measureText(text).width;
  const w = Math.round(tw + Z * 8), h = Z * 9;
  const x = Math.round(sx - w / 2), y = Math.round(sy - h);
  pixelBox(x, y, w, h, '#c98f5a');
  sg.fillStyle = '#e6b884'; sg.fillRect(x, y, w, Z);
  sg.fillStyle = '#9c6436'; sg.fillRect(x, y + h - Z, w, Z);
  sg.fillStyle = '#3a2016';
  sg.textAlign = 'center';
  sg.textBaseline = 'middle';
  sg.fillText(text, x + w / 2, y + h / 2 + Z * 0.5);
  if (showKey) {
    const kx = x + w + Z * 3, ks = Z * 9;
    pixelBox(kx, y, ks, ks, '#f4e6c8');
    sg.fillStyle = '#3a2016';
    sg.fillText('T', kx + ks / 2, y + ks / 2 + Z * 0.5);
  }
  return w;
}

// "◀ back   next ▶" tag at the top right of the dialogue box. The arrows
// are drawn as pixel triangles so they look the same in every font.
function drawNavHint(right, bottom) {
  sg.font = `600 ${Math.round(Z * 5.5)}px ${FONT}`;
  const back = canGoBack();
  const tri = Z * 3, gap = Z * 2.5, mid = Z * 7, pad = Z * 4;
  const bw = sg.measureText('back').width, nw = sg.measureText('next').width;
  const inner = (back ? tri + gap + bw + mid : 0) + nw + gap + tri;
  const w = Math.round(inner + pad * 2), h = Z * 9;
  const x = Math.round(right - w), y = Math.round(bottom - h), cy = y + h / 2;
  pixelBox(x, y, w, h, '#c98f5a');
  sg.fillStyle = '#e6b884'; sg.fillRect(x, y, w, Z);
  sg.fillStyle = '#9c6436'; sg.fillRect(x, y + h - Z, w, Z);
  sg.fillStyle = '#3a2016';
  sg.textAlign = 'left';
  sg.textBaseline = 'middle';
  const arrow = (ax, pointsRight) => {
    for (let i = 0; i < 3; i++) {
      const col = pointsRight ? 2 - i : i; // the tip is one pixel tall
      sg.fillRect(ax + i * Z, Math.round(cy - (col + 0.5) * Z), Z, (col * 2 + 1) * Z);
    }
  };
  let cx = x + pad;
  if (back) {
    arrow(cx, false); cx += tri + gap;
    sg.fillText('back', cx, cy + Z * 0.5); cx += bw + mid;
  }
  sg.fillText('next', cx, cy + Z * 0.5); cx += nw + gap;
  arrow(cx, true);
}

function wrap(text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w;
    if (sg.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; }
    else cur = test;
  }
  if (cur) lines.push(cur);
  return lines;
}

// Long lines are split into pages of DIALOG_ROWS rows; the → key turns the page.
const DIALOG_ROWS = 4;

function dialogBox() {
  const W = VIEW_W * Z, H = VIEW_H * Z;
  const bw = Math.min(W - 16 * Z, 290 * Z), bh = 46 * Z;
  return { x: Math.round((W - bw) / 2), y: H - bh - 7 * Z, bw, bh };
}

function dialogFont(italic) {
  return `${italic ? 'italic ' : ''}${Math.round(Z * 6.2)}px ${FONT}`;
}

function dialogPages() {
  sg.font = dialogFont(dialog.italic);
  const rows = wrap(dialog.text, dialogBox().bw - Z * 20);
  const pages = [];
  for (let i = 0; i < rows.length; i += DIALOG_ROWS) pages.push(rows.slice(i, i + DIALOG_ROWS));
  if (dialog.page >= pages.length) dialog.page = pages.length - 1; // window resized mid-line
  return pages;
}

function drawDialog(t) {
  const { x, y, bw, bh } = dialogBox();
  pixelBox(x, y, bw, bh, '#f4e6c8');
  sg.strokeStyle = '#c9973a';
  sg.lineWidth = Z;
  sg.strokeRect(x + Z * 2.5, y + Z * 2.5, bw - Z * 5, bh - Z * 5);

  const { italic } = dialog;
  const page = dialogPages()[dialog.page];
  const pageText = page.join(' ');
  const shown = pageText.slice(0, Math.floor(dialog.chars));
  sg.font = dialogFont(italic);
  sg.fillStyle = italic ? '#7a5a40' : '#3a2016';
  sg.textAlign = 'left';
  sg.textBaseline = 'top';
  let count = 0;
  page.forEach((ln, i) => {
    sg.fillText(shown.slice(count, count + ln.length), x + Z * 10, y + Z * 10 + i * Z * 8.5);
    count += ln.length + 1;
  });

  const name = dialog.who || dialog.it.name;
  sg.font = `600 ${Math.round(Z * 5.5)}px ${FONT}`;
  drawTag(name, x + Z * 8 + (sg.measureText(name).width + Z * 8) / 2, y + Z * 3, false);

  drawNavHint(x + bw - Z * 8, y + Z * 3);

  if (dialog.chars >= pageText.length && Math.floor(t * 2.5) % 2 === 0) {
    sg.fillStyle = '#a5741c';
    const ax = x + bw - Z * 12, ay = y + bh - Z * 10;
    sg.beginPath();
    sg.moveTo(ax, ay); sg.lineTo(ax + Z * 5, ay); sg.lineTo(ax + Z * 2.5, ay + Z * 3);
    sg.fill();
  }
}

// Progress bar: one portrait per person, filling as you meet them
function drawProgress(t, dt) {
  const n = quests.length, done = quests.filter(q => q.talked).length;
  progressShown += (done / n - progressShown) * Math.min(1, dt * 6);
  const complete = done === n;

  const slot = 11 * Z, gap = 2 * Z, pad = 3 * Z, barH = 2 * Z;
  const w = n * slot + (n - 1) * gap + pad * 2;
  const h = slot + pad * 2 + barH + 2 * Z;
  const x = Math.round((VIEW_W * Z - w) / 2), y = 4 * Z;

  const glow = complete ? 0.5 + 0.5 * Math.sin(t * 4) : 0;
  pixelBox(x, y, w, h, '#3a2a22');
  sg.strokeStyle = complete ? `rgba(247, 220, 122, ${0.6 + glow * 0.4})` : '#a5741c';
  sg.lineWidth = Z;
  sg.strokeRect(x + Z * 1.5, y + Z * 1.5, w - Z * 3, h - Z * 3);

  quests.forEach((q, i) => {
    const sx = x + pad + i * (slot + gap), sy = y + pad;
    sg.fillStyle = q.talked ? '#f4e6c8' : '#1e1410';
    sg.fillRect(sx, sy, slot, slot);
    sg.globalAlpha = q.talked ? 1 : 0.3;
    const spr = getCharSprite(q.iconLook || q.look, 'down', 0);
    sg.drawImage(spr, 2, q.iconY ?? 0, 14, 14, sx, sy, slot, slot);
    sg.globalAlpha = 1;
    sg.strokeStyle = q.talked ? '#e2b23e' : '#5a4436';
    sg.lineWidth = Z;
    sg.strokeRect(sx + Z / 2, sy + Z / 2, slot - Z, slot - Z);
  });

  const bx = x + pad, by = y + pad + slot + 2 * Z, bw = w - pad * 2;
  sg.fillStyle = '#1a100c';
  sg.fillRect(bx, by, bw, barH);
  sg.fillStyle = complete ? '#f7dc7a' : '#e2b23e';
  sg.fillRect(bx, by, Math.round(bw * progressShown), barH);
  sg.fillStyle = 'rgba(255,255,255,0.35)';
  sg.fillRect(bx, by, Math.round(bw * progressShown), Z);

  sg.font = `700 ${Math.round(Z * 5)}px ${FONT}`;
  sg.textAlign = 'left';
  sg.textBaseline = 'middle';
  sg.fillStyle = complete ? '#f7dc7a' : '#f4e6c8';
  sg.fillStyle = 'rgba(0,0,0,0.6)';
  sg.fillText(`${done}/${n}`, x + w + Z * 4.5, y + h / 2 + Z * 0.5);
  sg.fillStyle = complete ? '#f7dc7a' : '#f4e6c8';
  sg.fillText(`${done}/${n}`, x + w + Z * 4, y + h / 2);
}

function renderUI(t, dt) {
  if (!started) return;
  if (nearest && !dialog) {
    const tx = nearest.tagX ?? nearest.x;
    const ty = nearest.tagY ?? nearest.y - (nearest.bubbleY ?? 30);
    drawTag(nearest.name, (tx - cam.x) * Z, (ty - cam.y) * Z, true);
  }
  drawProgress(t, dt);
  if (dialog) drawDialog(t);

  if (!hasMoved && !dialog) {
    const msg = 'Arrows / WASD to walk · T to talk';
    sg.font = `${Math.round(Z * 5)}px ${FONT}`;
    sg.textAlign = 'right';
    sg.textBaseline = 'bottom';
    sg.fillStyle = 'rgba(0,0,0,0.6)';
    sg.fillText(msg, VIEW_W * Z - Z * 5, VIEW_H * Z - Z * 4);
    sg.fillStyle = '#f4e6c8';
    sg.fillText(msg, VIEW_W * Z - Z * 5.5, VIEW_H * Z - Z * 4.5);
  }
}

// ── Main loop ──
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  elapsed += dt;
  const t = elapsed;

  updatePlayer(dt);
  if (!dialog) npcs.forEach(n => updateNpc(n, dt));
  updateDoor(dt);
  updateCamera(dt, t < 0.1);
  nearest = started && !dialog ? findNearest() : null;
  if (dialog) {
    const pageLen = dialogPages()[dialog.page].join(' ').length;
    dialog.chars = Math.min(pageLen, dialog.chars + dt * 50);
  }

  renderWorld(t);
  sg.imageSmoothingEnabled = false;
  sg.drawImage(buf, 0, 0, VIEW_W * Z, VIEW_H * Z);
  renderUI(t, dt);

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
