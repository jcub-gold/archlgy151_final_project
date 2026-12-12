'use strict';
// ─────────────────────────────────────────────────────────────
// People. Only the six marked with `quest` can be talked to, one
// at a time, in QUEST_ORDER: the one with the thought bubble is next.
// The progress bar fills as each conversation is finished.
//
// ✏️  DIALOGUE lives in src/dialogue.js, one conversation per
//     learning goal.
// ─────────────────────────────────────────────────────────────

// The order the Countess meets everyone (also the progress bar order).
//   peasant (4 Standpoint)  → opens the front door
//   rapper  (3 Time)        → tells her about the future
//   server  (2 Connection)
//   child   (1 Ontology)    → walks to her seat beside the guest
//   guest   (5 Experience)
//   makers  (6 Making-with)
const QUEST_ORDER = ['peasant', 'rapper', 'server', 'child', 'guest', 'makers'];

// The empty armchair at the east end of the table, where the child sits.
const CHILD_SEAT = { x: TX + TW + 12, y: TY + 31 };

const HAIR = {
  brown: ['#3b2318', '#5a3826'], blonde: ['#d9a441', '#f0c870'], auburn: ['#8a3a1e', '#b25a30'],
  black: ['#1e1418', '#3a2a30'], gray: ['#a8a2a0', '#cfcac6'], white: ['#e8e4de', '#ffffff'],
  chestnut: ['#6a3a1e', '#8f5630'],
};

// [dress, shade, highlight, hem trim, sash]
const DRESS = {
  emerald: ['#2e8b57', '#1f6140', '#4fb67a', '#e2b23e', '#1f6140'],
  sapphire: ['#3557b7', '#24398a', '#5b7fe0', '#f0e6d0', '#24398a'],
  lavender: ['#a58cd0', '#7a62a8', '#c6b2ea', '#ffffff', '#6c4f9a'],
  rose: ['#e07a95', '#b5506e', '#f2a3b7', '#fff4f0', '#b5506e'],
  crimson: ['#b8323f', '#84202b', '#dc5a63', '#e2b23e', '#3a1a22'],
  amber: ['#d9a03a', '#a8731f', '#f0c460', '#fff4d6', '#8a5a1a'],
  teal: ['#2f8f95', '#1f666b', '#53b7bc', '#f2e6d0', '#1f666b'],
};

function lady(id, dress, hair, extra = {}) {
  const d = DRESS[dress], h = HAIR[hair];
  return defineLook(Object.assign({
    id, kind: 'lady', skin: '#f3d0b4', hair: h[0], hairLight: h[1],
    dress: d[0], dressDark: d[1], dressLight: d[2], trim: d[3], sash: d[4], bun: true,
  }, extra));
}

function gent(id, hair, extra = {}) {
  const h = HAIR[hair];
  return defineLook(Object.assign({
    id, kind: 'gent', skin: '#f0c8a8', hair: h[0], hairLight: h[1],
    coat: '#26212c', coatDark: '#17131b', vest: '#efe9dc',
  }, extra));
}

// The Countess (the player), after her portrait.
const COUNTESS = defineLook({
  id: 'countess', kind: 'lady', skin: '#f6d6bc', hair: '#3b2318', hairLight: '#5a3826', eye: '#4a2a18',
  dress: '#f5f0e6', dressDark: '#d8cdbb', dressLight: '#ffffff', trim: '#d9a93a',
  sash: '#c0392b', brooch: '#2f8a55', pattern: '#d9b75a', crown: true, earrings: true,
});

function npc(o) {
  return Object.assign({ dir: 'down', frame: 0, anim: 0, talked: false, range: 20, solid: true }, o);
}

function seated(side, i, look, extra = {}) {
  return npc(Object.assign({
    look, x: SEAT_X(i), seat: side, solid: false,
    y: side === 'north' ? NORTH_Y : SOUTH_Y,
    dir: side === 'north' ? 'down' : 'up',
  }, extra));
}

const PATEK = gent('patek', 'gray', { chops: true, stache: true, vest: '#3a2a30', chain: true });
const PHILIPPE = gent('philippe', 'black', { beard: true, vest: '#d1a640', chain: true });

function createNpcs() {
  return [
    // ── 1. The peasant, outside in the snow ──
    npc({
      quest: 'peasant', name: 'Peasant',
      look: gent('peasant', 'brown', {
        skin: '#e8b48e', coat: '#8a6644', coatDark: '#664a30', plain: true, shirt: '#d8ccb0',
        patches: '#8a6a48', flatcap: '#4a4038', trousers: '#5a4a3a', shoe: '#2a1e16', chops: true,
      }),
      x: 136, y: 280, dir: 'right', canTurn: true,
      lines: DIALOGUE.peasant,
    }),

    // ── 2. Patek & Philippe stand by the glass case (talked to together, see GROUPS) ──
    npc({ id: 'patek', look: PATEK, x: 130, y: 214, dir: 'down' }),
    npc({ id: 'philippe', look: PHILIPPE, x: 152, y: 214, dir: 'down' }),

    // ── 3. The server, walking around the table ──
    npc({
      quest: 'server', name: 'Server',
      look: lady('server', 'sapphire', 'brown', {
        dress: '#2b2a3a', dressDark: '#1f1e2a', dressLight: '#3d3c52', trim: '#1f1e2a', sash: '#2b2a3a',
        apron: true, cap: true, collar: '#fbf8f0', tray: true, bun: false,
      }),
      x: 56, y: 64, dir: 'right', speed: 26, canTurn: true,
      path: [[56, 64], [344, 64], [344, 176], [56, 176]], pi: 1,
      lines: DIALOGUE.server,
    }),

    // ── 4. A guest at dinner (far side of the table, next to the child's armchair) ──
    // Talk to her from behind her chair or from the end of the table.
    seated('north', 4, lady('guest', 'emerald', 'auburn', { earrings: true }), {
      quest: 'guest', name: 'Dinner Guest', range: 20,
      talkSpots: [[SEAT_X(4), 78], [TX + TW + 12, 98]],
      lines: DIALOGUE.guest,
    }),

    // ── 5. An aristocratic child ──
    npc({
      quest: 'child', name: 'Child',
      look: defineLook({
        id: 'child', kind: 'child', skin: '#f6d6bc', hair: '#d9a441', hairLight: '#f0c870',
        dress: '#fbf8f0', dressDark: '#dcd2c2', trim: '#f2a3b7', sash: '#3d6fd0',
        bow: '#3d6fd0', bowDark: '#2a4fa0',
      }),
      x: 330, y: 122, dir: 'left', canTurn: true, iconY: 5, bubbleY: 26,
      lines: DIALOGUE.child,
    }),

    // ── 6. The rapper, standing in the time warp ──
    npc({
      quest: 'rapper', name: 'Rapper',
      look: gent('rapper', 'black', {
        skin: '#7a4a30', coat: '#1c1c24', coatDark: '#101016', tee: '#f4f4f4', bling: true,
        watch: true, shades: true, trousers: '#2e4f86', shoe: '#f4f4f4',
      }),
      x: WARP.x, y: WARP.y + 10, dir: 'down', canTurn: true,
      lines: DIALOGUE.rapper,
    }),

    // ── Other dinner guests (scenery only, no dialogue) ──
    seated('north', 0, lady('g1', 'sapphire', 'brown')),
    seated('north', 1, gent('g2', 'brown', { chops: true })),
    seated('north', 3, gent('g3', 'gray', { beard: true })),
    seated('north', 2, lady('g4', 'lavender', 'blonde')),
    seated('south', 0, gent('g5', 'chestnut', { stache: true })),
    seated('south', 1, lady('g6', 'amber', 'brown')),
    seated('south', 2, gent('g7', 'black', {
      coat: '#2f4a8a', coatDark: '#203466', uniform: true, trim: '#e9bd4a', epaulette: true, stache: true,
    })),
    seated('south', 3, lady('g8', 'crimson', 'black')),
    seated('south', 4, gent('g9', 'white', { bald: true, chops: true })),
  ];
}

// People you talk to as a group. Talking to either of them counts once.
function createGroups(npcs) {
  const patek = npcs.find(n => n.id === 'patek');
  const philippe = npcs.find(n => n.id === 'philippe');
  return [
    {
      quest: 'makers', name: 'Patek & Philippe', members: [patek, philippe], iconLook: PATEK,
      x: 141, y: 222, tagX: 141, tagY: 184, range: 24,
      lines: DIALOGUE.makers,
    },
  ];
}
