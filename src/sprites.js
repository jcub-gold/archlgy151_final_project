'use strict';
// ─────────────────────────────────────────────────────────────
// Characters. Every person is built from a "look" (colours and
// options) and painted on a 16×24 grid. Sprites are cached.
//
// dir:   'down' | 'up' | 'side' (right; left is mirrored)
// frame: 0 = standing, 1 and 2 = walking steps
// ─────────────────────────────────────────────────────────────

const EYE = '#2a1820';
const BLUSH = '#f39a9a';
const LIPS = '#d0746a';
const WHITE = '#fbf8f0';
const GOLD = '#e6b640';
const ICE = '#dff8ff'; // diamonds

const LOOKS = {};
function defineLook(o) {
  LOOKS[o.id] = o;
  return o;
}

// ── Ladies: crinoline skirt (very 1860s) ──────────────────────
function paintLady(P, o, dir, frame) {
  const shoe = o.shoe || '#3a2430';
  if (frame === 1) P.rect(5, 23, 2, 1, shoe);
  if (frame === 2) P.rect(9, 23, 2, 1, shoe);

  // bell-shaped skirt
  for (let r = 13; r <= 22; r++) {
    const half = 3 + Math.floor((r - 12) / 2);
    const x0 = 8 - half, w = half * 2;
    P.rect(x0, r, w, 1, o.dress);
    const sh = Math.ceil(half / 2);
    P.rect(x0 + w - sh, r, sh, 1, o.dressDark);
    P.px(x0 + 1, r, o.dressLight);
    if (o.pattern) {
      for (let x = x0 + 1; x < x0 + w - 1; x++) if ((x * 2 + r * 3) % 7 === 0) P.px(x, r, o.pattern);
    }
    if (r === 17 || r === 20) for (let x = x0; x < x0 + w; x += 2) P.px(x, r, o.dressLight);
  }
  P.rect(0, 22, 16, 1, o.trim);

  if (o.apron) {
    if (dir === 'up') P.rect(6, 12, 4, 1, WHITE);
    else {
      const off = dir === 'side' ? 2 : 0;
      for (let r = 12; r <= 20; r++) {
        const hw = 2 + Math.floor((r - 12) / 3);
        P.rect(8 - hw + off, r, hw * 2, 1, WHITE);
      }
    }
  }

  ladyBody(P, o, dir, frame);
  ladyHead(P, o, dir);
  if (o.crown) paintCrown(P, dir);
  if (o.cap) paintCap(P, dir);
  if (o.earrings) {
    const E = '#e6f6ff';
    if (dir === 'down') { P.px(3, 9, E); P.px(12, 9, E); }
    if (dir === 'side') P.px(7, 9, E);
  }
}

function ladyBody(P, o, dir, frame) {
  const neck = o.collar || o.skin;
  if (dir === 'down') {
    P.rect(6, 10, 4, 1, neck);
    P.rect(4, 10, 2, 2, o.dressLight);
    P.rect(10, 10, 2, 2, o.dressLight);
    P.rect(6, 11, 4, 1, o.dress);
    P.rect(5, 12, 6, 1, o.sash);
    if (o.brooch) P.rect(7, 12, 2, 1, o.brooch);
    P.rect(4, 12, 1, 2, o.skin);
    P.rect(11, 12, 1, 2, o.skin);
  } else if (dir === 'up') {
    P.rect(4, 10, 2, 2, o.dressLight);
    P.rect(10, 10, 2, 2, o.dressLight);
    P.rect(6, 10, 4, 2, o.dress);
    P.rect(7, 10, 2, 1, neck);
    P.rect(5, 12, 6, 1, o.sash);
    P.px(7, 13, o.sash);
    P.px(8, 14, o.sash);
    P.rect(4, 12, 1, 2, o.skin);
    P.rect(11, 12, 1, 2, o.skin);
  } else {
    P.rect(6, 10, 4, 2, o.dress);
    P.rect(8, 10, 2, 1, neck);
    P.rect(6, 10, 2, 2, o.dressLight);
    P.rect(5, 12, 6, 1, o.sash);
    const ax = frame === 1 ? 6 : frame === 2 ? 8 : 7;
    P.rect(ax, 12, 1, 2, o.skin);
  }
}

function ladyHead(P, o, dir) {
  const h = o.hair, hl = o.hairLight || h, s = o.skin;
  if (dir === 'down') {
    P.rect(5, 1, 6, 1, h); P.rect(4, 2, 8, 1, h); P.rect(3, 3, 10, 1, h);
    P.rect(4, 4, 8, 5, s); P.rect(5, 9, 6, 1, s);
    P.rect(4, 4, 3, 1, h); P.rect(9, 4, 3, 1, h); P.px(4, 5, h); P.px(11, 5, h);
    P.rect(3, 4, 1, 6, h); P.rect(12, 4, 1, 6, h);
    P.rect(5, 2, 2, 1, hl);
    P.rect(6, 6, 1, 2, o.eye || EYE); P.rect(9, 6, 1, 2, o.eye || EYE);
    P.px(5, 8, BLUSH); P.px(10, 8, BLUSH);
    P.rect(7, 8, 2, 1, LIPS);
    if (o.bun) P.rect(6, 0, 4, 1, h);
  } else if (dir === 'up') {
    P.rect(5, 1, 6, 1, h); P.rect(4, 2, 8, 1, h); P.rect(3, 3, 10, 7, h);
    P.rect(5, 3, 3, 1, hl);
    if (o.bun) P.rect(6, 6, 4, 3, hl);
  } else {
    P.rect(5, 1, 6, 1, h); P.rect(4, 2, 8, 1, h); P.rect(4, 3, 8, 1, h);
    P.rect(8, 4, 4, 5, s); P.rect(8, 9, 3, 1, s); P.px(12, 7, s);
    P.rect(3, 4, 5, 5, h); P.rect(4, 9, 4, 1, h); P.rect(8, 4, 3, 1, h);
    P.rect(5, 2, 2, 1, hl);
    P.rect(10, 6, 1, 2, o.eye || EYE);
    P.px(9, 8, BLUSH); P.px(11, 8, LIPS);
    if (o.bun) P.rect(2, 3, 2, 3, h);
  }
}

// The Countess's white flowers and gold leaves, from her portrait.
function paintCrown(P, dir) {
  const W = '#fffdf4';
  const row = [W, GOLD, W, GOLD, GOLD, W, GOLD, W];
  row.forEach((c, i) => P.px(4 + i, 1, c));
  if (dir === 'side') {
    P.px(5, 0, GOLD); P.px(7, 0, W); P.px(9, 0, GOLD);
  } else {
    P.px(5, 0, GOLD); P.rect(7, 0, 2, 1, W); P.px(10, 0, GOLD);
    P.px(3, 2, GOLD); P.px(12, 2, GOLD);
  }
}

function paintCap(P, dir) {
  if (dir === 'side') { P.rect(4, 1, 6, 2, WHITE); P.px(10, 2, WHITE); }
  else { P.rect(4, 1, 8, 2, WHITE); P.px(3, 2, WHITE); P.px(12, 2, WHITE); }
}

// ── Gentlemen: tailcoats, waistcoats, whiskers ────────────────
function paintGent(P, o, dir, frame) {
  const c = o.coat, cd = o.coatDark, tr = o.trousers || '#2c2733', shoe = o.shoe || '#120c10';
  const hand = o.gloves ? WHITE : o.skin;

  // legs
  if (dir === 'side') {
    if (frame === 1) {
      P.rect(5, 17, 2, 5, tr); P.rect(9, 17, 2, 5, tr);
      P.rect(4, 22, 3, 1, shoe); P.rect(9, 22, 3, 1, shoe);
    } else {
      P.rect(7, 17, 2, 5, tr); P.rect(7, 22, 4, 1, shoe);
    }
  } else {
    const lu = frame === 1 ? 1 : 0, ru = frame === 2 ? 1 : 0;
    P.rect(5, 17, 2, 5 - lu, tr); P.rect(4, 22 - lu, 3, 1, shoe);
    P.rect(9, 17, 2, 5 - ru, tr); P.rect(9, 22 - ru, 3, 1, shoe);
    if (o.stripe) { P.rect(5, 17, 1, 5 - lu, o.stripe); P.rect(10, 17, 1, 5 - ru, o.stripe); }
  }

  // body
  if (dir === 'down') {
    P.rect(4, 10, 8, 7, c); P.rect(10, 10, 2, 7, cd);
    P.rect(4, 15, 2, 3, c); P.rect(10, 15, 2, 3, cd);
    if (o.uniform) {
      P.rect(6, 10, 4, 1, o.trim);
      for (let r = 11; r <= 15; r += 2) { P.px(6, r, o.trim); P.px(9, r, o.trim); }
    } else if (o.tee) {
      P.rect(6, 10, 4, 5, o.tee);
      if (o.bling) { P.px(6, 11, GOLD); P.px(6, 12, GOLD); P.rect(7, 13, 2, 1, GOLD); P.px(9, 12, GOLD); P.px(9, 11, GOLD); P.px(8, 14, ICE); }
    } else if (o.plain) {
      P.rect(6, 10, 4, 1, o.shirt); P.rect(7, 11, 2, 4, o.shirt);
    } else {
      P.px(6, 10, WHITE); P.px(9, 10, WHITE); P.rect(7, 10, 2, 1, o.tie || EYE);
      P.rect(6, 11, 4, 4, o.vest || WHITE);
      P.rect(7, 11, 2, 2, WHITE);
      if (o.chain) { P.px(6, 13, GOLD); P.px(7, 14, GOLD); P.px(8, 14, GOLD); P.px(9, 13, GOLD); }
    }
    if (o.patches) { P.rect(4, 14, 2, 2, o.patches); P.px(11, 11, o.patches); }
    P.rect(3, 11, 1, 5, c); P.rect(12, 11, 1, 5, cd);
    P.px(3, 16, hand); P.px(12, 16, hand);
    if (o.watch) { P.px(3, 15, ICE); P.px(3, 14, GOLD); }
    if (o.epaulette) { P.rect(3, 10, 2, 1, o.trim); P.rect(11, 10, 2, 1, o.trim); }
  } else if (dir === 'up') {
    P.rect(4, 10, 8, 7, c); P.rect(10, 10, 2, 7, cd);
    P.rect(3, 11, 1, 5, c); P.rect(12, 11, 1, 5, cd);
    P.px(3, 16, hand); P.px(12, 16, hand);
    P.rect(5, 17, 2, 2, c); P.rect(9, 17, 2, 2, cd);
    P.rect(7, 15, 2, 2, cd);
    if (o.epaulette) { P.rect(3, 10, 2, 1, o.trim); P.rect(11, 10, 2, 1, o.trim); }
  } else {
    P.rect(4, 14, 2, 4, cd);
    P.rect(5, 10, 6, 7, c);
    if (o.uniform) { P.px(10, 10, o.trim); P.px(10, 12, o.trim); P.px(10, 14, o.trim); }
    else if (o.tee) { P.rect(10, 10, 1, 5, o.tee); if (o.bling) { P.px(10, 12, GOLD); P.px(10, 13, GOLD); } }
    else if (o.plain) P.rect(10, 10, 1, 3, o.shirt);
    else { P.rect(10, 10, 1, 4, WHITE); P.px(10, 10, o.tie || EYE); }
    const ax = frame === 1 ? 8 : frame === 2 ? 6 : 7;
    P.rect(ax, 11, 2, 5, cd); P.rect(ax, 16, 2, 1, hand);
    if (o.watch) P.rect(ax, 15, 2, 1, ICE);
    if (o.epaulette) P.rect(7, 10, 3, 1, o.trim);
  }

  gentHead(P, o, dir);
}

function gentHead(P, o, dir) {
  const h = o.hair, s = o.skin;
  if (dir === 'down') {
    P.rect(4, 4, 8, 5, s); P.rect(5, 9, 6, 1, s);
    P.px(3, 6, s); P.px(12, 6, s);
    if (o.bald) {
      P.rect(5, 1, 6, 1, s); P.rect(4, 2, 8, 2, s); P.px(6, 2, '#fff1e0');
      P.rect(4, 3, 1, 3, h); P.rect(11, 3, 1, 3, h);
    } else {
      P.rect(5, 1, 6, 1, h); P.rect(4, 2, 8, 2, h); P.rect(4, 4, 5, 1, h);
      if (o.hairLight) P.rect(6, 2, 2, 1, o.hairLight);
    }
    P.rect(6, 6, 1, 2, EYE); P.rect(9, 6, 1, 2, EYE);
    if (o.chops) { P.rect(4, 5, 1, 4, h); P.rect(11, 5, 1, 4, h); P.px(5, 8, h); P.px(10, 8, h); }
    if (o.beard) { P.rect(5, 8, 6, 2, h); P.rect(7, 8, 2, 1, LIPS); }
    if (o.stache) P.rect(6, 8, 4, 1, h);
  } else if (dir === 'up') {
    if (o.bald) { P.rect(5, 1, 6, 1, s); P.rect(4, 2, 8, 3, s); P.rect(4, 5, 8, 4, h); }
    else { P.rect(5, 1, 6, 1, h); P.rect(4, 2, 8, 7, h); }
    P.px(3, 6, s); P.px(12, 6, s); P.rect(5, 9, 6, 1, s);
  } else {
    P.rect(8, 4, 4, 5, s); P.rect(8, 9, 3, 1, s); P.px(12, 7, s);
    if (o.bald) { P.rect(5, 1, 6, 1, s); P.rect(4, 2, 8, 2, s); }
    else { P.rect(5, 1, 6, 1, h); P.rect(4, 2, 8, 2, h); P.rect(8, 4, 2, 1, h); }
    P.rect(4, 4, 4, 5, h); P.px(7, 6, s);
    P.rect(10, 6, 1, 2, EYE);
    if (o.chops) P.rect(8, 5, 1, 4, h);
    if (o.beard) P.rect(8, 8, 4, 2, h);
    if (o.stache) P.rect(10, 8, 2, 1, h);
  }

  // sunglasses
  if (o.shades) {
    const K = '#111018';
    if (dir === 'down') { P.rect(5, 6, 6, 1, K); P.rect(5, 7, 2, 1, K); P.rect(9, 7, 2, 1, K); P.px(5, 6, '#6a7a9a'); }
    if (dir === 'side') { P.rect(9, 6, 3, 2, K); P.px(10, 6, '#6a7a9a'); }
  }
  // a working man's flat cap
  if (o.flatcap) {
    const C = o.flatcap, D = o.flatcapDark || EYE;
    P.rect(4, 1, 8, 3, C);
    if (dir === 'down') P.rect(3, 4, 10, 1, D);
    if (dir === 'side') P.rect(10, 3, 3, 1, D);
  }
}

// ── Children: shorter, big bow, pantalettes ───────────────────
function paintChild(P, o, dir, frame) {
  const h = o.hair, hl = o.hairLight || h, s = o.skin, b = o.bow, bd = o.bowDark || b;
  const shoe = '#1a1014';
  // legs
  if (dir === 'side') {
    if (frame === 1) {
      P.rect(5, 21, 2, 2, WHITE); P.rect(4, 23, 2, 1, shoe);
      P.rect(9, 21, 2, 2, WHITE); P.rect(10, 23, 2, 1, shoe);
    } else { P.rect(7, 21, 2, 2, WHITE); P.rect(7, 23, 3, 1, shoe); }
  } else {
    const lu = frame === 1 ? 1 : 0, ru = frame === 2 ? 1 : 0;
    P.rect(5, 21, 2, 2 - lu, WHITE); P.rect(5, 23 - lu, 2, 1, shoe);
    P.rect(9, 21, 2, 2 - ru, WHITE); P.rect(9, 23 - ru, 2, 1, shoe);
  }
  // short crinoline dress
  [[15, 5], [16, 5], [17, 4], [18, 4], [19, 3], [20, 3]].forEach(([r, x0]) => {
    const w = 16 - x0 * 2;
    P.rect(x0, r, w, 1, o.dress);
    P.rect(x0 + w - 2, r, 2, 1, o.dressDark);
  });
  P.rect(3, 20, 10, 1, o.trim);
  P.rect(5, 16, 6, 1, o.sash);
  if (dir === 'side') P.rect(8, 16, 1, 2, s);
  else { P.rect(4, 15, 1, 2, s); P.rect(11, 15, 1, 2, s); }

  // head
  if (dir === 'down') {
    P.rect(5, 6, 6, 1, h); P.rect(4, 7, 8, 2, h);
    P.rect(4, 9, 8, 5, s); P.rect(5, 14, 6, 1, s);
    P.rect(4, 9, 8, 1, h); P.px(6, 9, s); P.px(9, 9, s);
    P.rect(3, 8, 1, 6, h); P.rect(12, 8, 1, 6, h);
    P.rect(5, 7, 2, 1, hl);
    P.rect(6, 11, 1, 2, EYE); P.rect(9, 11, 1, 2, EYE);
    P.px(5, 13, BLUSH); P.px(10, 13, BLUSH); P.px(8, 13, LIPS);
  } else if (dir === 'up') {
    P.rect(5, 6, 6, 1, h); P.rect(4, 7, 8, 1, h); P.rect(3, 8, 10, 6, h); P.rect(4, 14, 8, 1, h);
    P.rect(5, 8, 3, 1, hl);
  } else {
    P.rect(5, 6, 6, 1, h); P.rect(4, 7, 8, 2, h);
    P.rect(8, 9, 4, 5, s); P.rect(8, 14, 3, 1, s); P.px(12, 12, s);
    P.rect(3, 9, 5, 6, h); P.rect(8, 9, 3, 1, h);
    P.rect(10, 11, 1, 2, EYE); P.px(9, 13, BLUSH);
  }
  // big bow
  if (dir === 'side') { P.rect(3, 4, 3, 3, b); P.rect(6, 5, 2, 2, bd); }
  else { P.rect(4, 4, 3, 3, b); P.rect(9, 4, 3, 3, b); P.rect(7, 5, 2, 2, bd); }
}

// Silver tray with champagne (for the maid)
function paintTray(P, dir) {
  if (dir === 'up') return;
  const S1 = '#dfe5ea', S2 = '#9aa6b2', CH = '#f7e7a0', GL = '#e9f5fb';
  P.rect(10, 11, 6, 1, S1); P.rect(10, 12, 6, 1, S2);
  P.rect(11, 9, 1, 2, CH); P.rect(14, 9, 1, 2, CH);
  P.px(11, 8, GL); P.px(14, 8, GL);
}

function paintCharacter(P, o, dir, frame) {
  if (o.kind === 'lady') paintLady(P, o, dir, frame);
  else if (o.kind === 'child') paintChild(P, o, dir, frame);
  else paintGent(P, o, dir, frame);
  if (o.tray) paintTray(P, dir);
}

const charCache = new Map();
function getCharSprite(look, dir, frame) {
  const key = look.id + ':' + dir + ':' + frame;
  let s = charCache.get(key);
  if (!s) {
    if (dir === 'left') s = flipH(getCharSprite(look, 'right', frame));
    else {
      const d = dir === 'right' ? 'side' : dir;
      s = makeSprite(16, 24, P => paintCharacter(P, look, d, frame));
    }
    charCache.set(key, s);
  }
  return s;
}
