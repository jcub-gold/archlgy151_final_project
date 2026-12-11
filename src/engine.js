'use strict';
// ─────────────────────────────────────────────────────────────
// Low-level pixel helpers. Everything in the game is drawn with
// these: small canvases, painted pixel by pixel, then outlined.
// ─────────────────────────────────────────────────────────────

const OUTLINE = '#2a1820';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  c.getContext('2d').imageSmoothingEnabled = false;
  return c;
}

// A "painter" wraps a 2D context with integer pixel drawing.
function painter(g, ox = 0, oy = 0) {
  return {
    g,
    px(x, y, c) { g.fillStyle = c; g.fillRect(Math.round(ox + x), Math.round(oy + y), 1, 1); },
    rect(x, y, w, h, c) {
      if (w <= 0 || h <= 0) return;
      g.fillStyle = c;
      g.fillRect(Math.round(ox + x), Math.round(oy + y), Math.round(w), Math.round(h));
    },
    clear(x, y, w, h) { g.clearRect(Math.round(ox + x), Math.round(oy + y), w, h); },
  };
}

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// Adds a 1px dark outline around every opaque pixel (the chunky look
// from the reference art).
function addOutline(canvas, color = OUTLINE) {
  const g = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  const src = g.getImageData(0, 0, w, h);
  const d = src.data;
  const out = g.createImageData(w, h);
  out.data.set(d);
  const solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0;
  const [r, gg, b] = hexToRgb(color);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (solid(x, y)) continue;
      if (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1)) {
        const i = (y * w + x) * 4;
        out.data[i] = r; out.data[i + 1] = gg; out.data[i + 2] = b; out.data[i + 3] = 255;
      }
    }
  }
  g.putImageData(out, 0, 0);
}

// Make a w×h sprite. The returned canvas is (w+2)×(h+2) because of the
// outline, so draw it at (x - 1, y - 1).
function makeSprite(w, h, paint, outline = OUTLINE) {
  const c = makeCanvas(w + 2, h + 2);
  paint(painter(c.getContext('2d'), 1, 1));
  if (outline) addOutline(c, outline);
  return c;
}

function flipH(src) {
  const c = makeCanvas(src.width, src.height);
  const g = c.getContext('2d');
  g.translate(src.width, 0);
  g.scale(-1, 1);
  g.drawImage(src, 0, 0);
  return c;
}

// ── shape helpers ──
function ellipse(P, cx, cy, rx, ry, c) {
  for (let dy = -ry; dy <= ry; dy++) {
    const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry || 1))));
    P.rect(cx - w, cy + dy, w * 2 + 1, 1, c);
  }
}

function ring(P, cx, cy, rx, ry, c, th = 1) {
  const ri = ry - th, rxi = rx - th;
  for (let dy = -ry; dy <= ry; dy++) {
    const wo = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry))));
    const wi = Math.abs(dy) < ri ? Math.round(rxi * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ri * ri)))) : -1;
    if (wi < 0) P.rect(cx - wo, cy + dy, wo * 2 + 1, 1, c);
    else {
      P.rect(cx - wo, cy + dy, wo - wi, 1, c);
      P.rect(cx + wi + 1, cy + dy, wo - wi, 1, c);
    }
  }
}

function strokeRect(P, x, y, w, h, c, t = 1) {
  P.rect(x, y, w, t, c);
  P.rect(x, y + h - t, w, t, c);
  P.rect(x, y, t, h, c);
  P.rect(x + w - t, y, t, h, c);
}

function diamond(P, cx, cy, r, c) {
  for (let dy = -r; dy <= r; dy++) {
    const w = r - Math.abs(dy);
    P.rect(cx - w, cy + dy, w * 2 + 1, 1, c);
  }
}

function line(P, x0, y0, x1, y1, c) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= steps; i++) {
    P.px(Math.round(x0 + ((x1 - x0) * i) / steps), Math.round(y0 + ((y1 - y0) * i) / steps), c);
  }
}

function overlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

// Collision box around a character's feet.
function feetBox(x, y) {
  return { x: x - 5, y: y - 3, w: 10, h: 4 };
}
