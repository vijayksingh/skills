// halftone-prints kit: prints a photo as a halftone on a 2D canvas, screened at the pixel.
//
//   import { printOneInk, printRetro, analysePhoto } from './halftone.js';
//   const ctx = canvas.getContext('2d');           // canvas at device size
//   printOneInk(ctx, canvas.width, canvas.height, image, recipe.config);
//   printRetro(ctx, canvas.width, canvas.height, image, recipe.config);
//
// Sizes in a recipe (cell, mis, blur) are in CSS pixels; pass `scale` (device pixels per CSS pixel, default 2).
// The image must be readable (same origin, or crossOrigin 'anonymous' from a CORS host such as images.unsplash.com).
//
// Why at the pixel: placing one circle per screen cell can never hold detail finer than a cell, so ornament, eyelids
// and carved figures blur away. Here every device pixel is compared with a dot-shaped screen, as a printer's screen
// works: flat tones still become round dots that grow with the tone, but a fine line in the photo cuts straight
// through the dots at full resolution.

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };

// draw an image to fill w × h like object-fit: cover, zoomed and offset (dx, dy in pixels); returns where it landed
function coverFit(g, im, w, h, zoom, dx, dy) {
  const k = Math.max(w / im.naturalWidth, h / im.naturalHeight) * zoom, iw = im.naturalWidth * k, ih = im.naturalHeight * k;
  const x0 = (w - iw) / 2 + dx, y0 = (h - ih) / 2 + dy; g.drawImage(im, x0, y0, iw, ih); return [x0, y0, iw, ih];
}

// the dot screen: a smooth bump per cell at an angle; a pixel inks where the tone is above it
function screen(W, H, cellPx, deg) {
  const A = deg * Math.PI / 180, ca = Math.cos(A), sa = Math.sin(A), S = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const u = (x * ca + y * sa) / cellPx, v = (-x * sa + y * ca) / cellPx;
    S[y * W + x] = 0.5 - 0.25 * (Math.cos(6.2832 * u) + Math.cos(6.2832 * v)); }
  return S;
}

// paper: a ground colour with a fine speckle of fibres and a faint mottle (and, for cotton, the weave's threads)
function paper(W, H, ground, { weave = false, scale = 2 } = {}) {
  const c = canvas(W, H), g = c.getContext('2d'); g.fillStyle = ground; g.fillRect(0, 0, W, H);
  const id = g.getImageData(0, 0, W, H), d = id.data;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = (y * W + x) * 4, m = (noise(x / (40 * scale), y / (40 * scale)) - 0.5) * 10, r = (Math.random() - 0.5) * 14;
    const t = weave ? (((x / scale | 0) % 3 === 0) * 5 + ((y / scale | 0) % 3 === 0) * 4) * (0.6 + 0.4 * Math.random()) : 0;
    d[q] += m + r - t; d[q + 1] += m + r - t; d[q + 2] += m + r * 0.9 - t; }
  g.putImageData(id, 0, 0); return c;
}

// read a photo once: its background is its largest even area of colour (the biggest 16-level RGB bin, averaged), and
// the subject's light runs between its 4th and 96th percentile (over pixels far from the background colour)
export function analysePhoto(im) {
  const n = 96, g = canvas(n, n).getContext('2d', { willReadFrequently: true }); coverFit(g, im, n, n, 1, 0, 0);
  const d = g.getImageData(0, 0, n, n).data, bins = new Map();
  for (let q = 0; q < d.length; q += 4) { const k = (d[q] >> 4) << 8 | (d[q + 1] >> 4) << 4 | d[q + 2] >> 4, e = bins.get(k) || [0, 0, 0, 0]; e[0]++; e[1] += d[q]; e[2] += d[q + 1]; e[3] += d[q + 2]; bins.set(k, e); }
  let top = null; for (const e of bins.values()) if (!top || e[0] > top[0]) top = e;
  const bg = [top[1] / top[0], top[2] / top[0], top[3] / top[0]], Ls = [];
  for (let q = 0; q < d.length; q += 4) if (Math.hypot(d[q] - bg[0], d[q + 1] - bg[1], d[q + 2] - bg[2]) / 255 > 0.16) Ls.push((0.299 * d[q] + 0.587 * d[q + 1] + 0.114 * d[q + 2]) / 255);
  Ls.sort((a, b) => a - b); const pc = (f) => (Ls.length ? Ls[Math.min(Ls.length - 1, Math.floor(f * Ls.length))] : f);
  return { bg, bgShare: top[0] / (n * n), lo: pc(0.04), hi: Math.max(pc(0.04) + 0.1, pc(0.96)) };
}

// the photo at device size over its background colour, its own edges faded into that colour so no hard line shows
function placePhoto(im, W, H, c, bg) {
  const P = canvas(W, H), g = P.getContext('2d', { willReadFrequently: true }); g.fillStyle = `rgb(${bg.map(Math.round)})`; g.fillRect(0, 0, W, H);
  const [rx, ry, rw, rh] = coverFit(g, im, W, H, c.zoom ?? 1, W * (c.ax ?? 0), H * (c.ay ?? 0));
  const f = Math.min(rw, rh) * 0.12, col = (a) => `rgba(${bg.map(Math.round)},${a})`;
  for (const [x1, y1, x2, y2, gx, gy, gw, gh, skip] of [[rx, 0, rx + f, 0, rx, ry, f, rh, rx <= 0], [rx + rw, 0, rx + rw - f, 0, rx + rw - f, ry, f, rh, rx + rw >= W], [0, ry, 0, ry + f, rx, ry, rw, f, ry <= 0], [0, ry + rh, 0, ry + rh - f, rx, ry + rh - f, rw, f, ry + rh >= H]]) {
    if (skip) continue; const gr = g.createLinearGradient(x1, y1, x2, y2); gr.addColorStop(0, col(1)); gr.addColorStop(1, col(0)); g.fillStyle = gr; g.fillRect(gx, gy, gw, gh); }
  return P;
}

// block-print stamps for the Indian set: the buta (paisley, with its eye) and the buti (a five-petal flower)
function stamp(kind, ink) {
  const S = canvas(64, 64), x = S.getContext('2d'); x.translate(32, 32); x.scale(28, 28); x.fillStyle = '#fff';
  if (kind === 'paisley') { x.beginPath(); x.moveTo(0.05, 1); x.bezierCurveTo(-0.95, 1, -0.95, -0.15, -0.25, -0.5); x.bezierCurveTo(0.15, -0.75, 0.45, -1.05, 0.5, -0.7);
    x.bezierCurveTo(0.95, -0.25, 0.85, 1, 0.05, 1); x.closePath(); x.fill(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(-0.1, 0.35, 0.22, 0, 7); x.fill(); }
  else { for (let k = 0; k < 5; k++) { x.save(); x.rotate(k * Math.PI * 2 / 5); x.beginPath(); x.ellipse(0, -0.52, 0.3, 0.48, 0, 0, 7); x.fill(); x.restore(); }
    x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(0, 0, 0.17, 0, 7); x.fill(); }
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = ink; x.fillRect(0, 0, 64, 64); return S;
}

// One ink. config: ground, ink, inverse, zoom, ax, ay, gamma, cell, angle, mis, misStrength, keyTol, detail, depth, weave, field
// mis is how far the second impression slips (CSS px); misStrength how much ink it carries (default 0.16, a faint ghost)
export function printOneInk(g, W, H, im, c, { scale = 2 } = {}) {
  const st = analysePhoto(im), { bg, lo, hi } = st, kt = c.keyTol ?? 0.12, detail = c.detail ?? 1.2;
  g.drawImage(paper(W, H, c.ground, { weave: c.weave, scale }), 0, 0);
  const P = placePhoto(im, W, H, c, bg), px = P.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, H).data;
  const B = canvas(W, H), bx = B.getContext('2d', { willReadFrequently: true }); bx.filter = `blur(${6 * scale}px)`; bx.drawImage(P, 0, 0); bx.filter = 'none';
  const pb = bx.getImageData(0, 0, W, H).data;
  // tone: near the background colour it fades to nothing (softly); in the subject it's the darkness (or, inverted,
  // the light), stretched over the subject's own range, with local contrast so form shows even in back-lit photos
  const tone = new Float32Array(W * H);
  for (let i = 0, q = 0; i < W * H; i++, q += 4) { const r = px[q], gg = px[q + 1], b = px[q + 2];
    const m = clamp((Math.hypot(r - bg[0], gg - bg[1], b - bg[2]) / 255 - kt) / kt); if (m <= 0) continue;
    const l0 = (0.299 * r + 0.587 * gg + 0.114 * b) / 255, lb = (0.299 * pb[q] + 0.587 * pb[q + 1] + 0.114 * pb[q + 2]) / 255;
    const L = clamp((l0 + detail * (l0 - lb) - lo) / (hi - lo)); tone[i] = m * Math.pow(c.inverse ? L : 1 - L, c.gamma ?? 1) * (c.depth ?? 1); }
  // the block-printed field: motifs live in the ground (never in the picture), clear of the subject and the title
  if (c.field) {
    const fs = 36 * scale, kinds = ['paisley', 'flower']; g.globalAlpha = 0.24; let row = 0;
    for (let y = fs * 0.6; y < H - 30 * scale; y += fs * 0.86, row++) for (let x = (row % 2) * fs / 2 + fs * 0.4; x < W; x += fs) {
      if (y < H * 0.32 && x < W * 0.8) continue; let clear = true;
      for (const [ox, oy] of [[0, 0], [-9, -9], [9, -9], [-9, 9], [9, 9]]) { const X = clamp(Math.round(x + ox * scale), 0, W - 1), Y = clamp(Math.round(y + oy * scale), 0, H - 1); if (tone[Y * W + X] > 0.03) { clear = false; break; } }
      if (!clear) continue; const r = fs * 0.24; g.save(); g.translate(x, y); if (row % 2 === 0) g.rotate(0.5); g.drawImage(stamp(kinds[row % 2], c.ink), -r, -r, r * 2, r * 2); g.restore(); }
    g.globalAlpha = 0.85; const by = H - 16 * scale, bs = 9 * scale; g.fillStyle = c.ink; g.fillRect(0, by - 9 * scale, W, 1.2 * scale); g.fillRect(0, by + 9 * scale, W, 1.2 * scale);
    for (let x = bs / 2; x < W; x += bs * 1.4) g.drawImage(stamp('flower', c.ink), x - bs / 2, by - bs / 2, bs, bs); g.globalAlpha = 1;
  }
  // the screen at the pixel, and a faint second impression a touch off register
  const S = screen(W, H, (c.cell ?? 5) * scale * 0.62, c.angle ?? 45), ink = hex(c.ink), mis = Math.round((c.mis ?? 1) * scale), aa = 0.1;
  const L = canvas(W, H), lx = L.getContext('2d'), img = lx.createImageData(W, H), o = img.data;
  for (let i = 0; i < W * H; i++) { const k = tone[i], a = k > 0.02 ? clamp((k - S[i]) / aa + 0.5) : 0;
    const j = Math.max(0, i - mis * W - mis), k2 = tone[j], a2 = k2 > 0.02 ? clamp((k2 - S[j]) / aa + 0.5) * (c.misStrength ?? 0.16) : 0;
    const q = i * 4; o[q] = ink[0]; o[q + 1] = ink[1]; o[q + 2] = ink[2]; o[q + 3] = Math.min(1, a * 0.93 + a2 * (1 - a)) * 255; }
  lx.putImageData(img, 0, 0); g.drawImage(L, 0, 0);
}

// Four process inks (retro print). config: zoom, ax, ay, cell, kFrom, contrast, key, clearTop, gain, inks, channels
const INK = { c: '#00a6e8', m: '#f0438f', y: '#ffd400', k: '#231f20' };
export function printRetro(g, W, H, im, c, { scale = 2 } = {}) {
  const base = paper(W, H, c.paper ?? '#fbf8ee', { scale }), bd = base.getContext('2d').getImageData(0, 0, W, H).data;
  const P = canvas(W, H), px0 = P.getContext('2d', { willReadFrequently: true }); px0.fillStyle = '#fff'; px0.fillRect(0, 0, W, H);
  coverFit(px0, im, W, H, c.zoom ?? 1, W * (c.ax ?? 0), H * (c.ay ?? 0)); const p = px0.getImageData(0, 0, W, H).data;
  const bg = c.key ? analysePhoto(im).bg : null, con = c.contrast ?? 1.1, kFrom = c.kFrom ?? 0.45, clearTop = c.clearTop ?? 0.3;
  const angles = { y: 0, c: 15, m: 75, k: 45 }, chans = ['c', 'm', 'y', 'k'].filter((ch) => !c.channels || c.channels.includes(ch));
  const S = {}; for (const ch of chans) S[ch] = screen(W, H, (c.cell ?? 3.2) * scale, angles[ch]);
  const inkRGB = {}; for (const ch of chans) inkRGB[ch] = hex((c.inks && c.inks[ch]) || INK[ch]).map((v) => v / 255);
  const gain = { c: 1, m: 1, y: 1, k: 0.85, ...(c.gain || {}) }, aa = 0.09, f = (v) => clamp((v / 255 - 0.5) * con + 0.5);
  const out = g.createImageData(W, H), o = out.data;
  for (let y = 0; y < H; y++) { const fade = clamp((y / H - clearTop) / 0.16);
    for (let x = 0; x < W; x++) { const i = y * W + x, q = i * 4; let R = bd[q], G = bd[q + 1], Bc = bd[q + 2];
      if (fade > 0) { let km = 1; if (bg) km = clamp((Math.hypot(p[q] - bg[0], p[q + 1] - bg[1], p[q + 2] - bg[2]) / 255 - c.key) / c.key);
        if (km > 0) { const r = f(p[q]), gg = f(p[q + 1]), b = f(p[q + 2]), k0 = 1 - Math.max(r, gg, b), d = 1 - k0 || 1;
          // black only in the deep shadows (under-colour removal), so the colours carry the picture
          const amt = { c: (1 - r - k0) / d, m: (1 - gg - k0) / d, y: (1 - b - k0) / d, k: Math.max(0, (k0 - kFrom) / (1 - kFrom)) };
          for (const ch of chans) { const v = amt[ch] * gain[ch] * fade * km; if (v < 0.02) continue; const a = clamp((v - S[ch][i]) / aa + 0.5); if (a <= 0) continue;
            const ink = inkRGB[ch]; R *= 1 - a * (1 - ink[0]) * 0.94; G *= 1 - a * (1 - ink[1]) * 0.94; Bc *= 1 - a * (1 - ink[2]) * 0.94; } } }
      o[q] = R; o[q + 1] = G; o[q + 2] = Bc; o[q + 3] = 255; } }
  g.putImageData(out, 0, 0);
}

export function printRecipe(g, W, H, im, recipe, opts) { return recipe.kind === 'retro' ? printRetro(g, W, H, im, recipe.config, opts) : printOneInk(g, W, H, im, recipe.config, opts); }
export const unsplash = (id, w = 720, h = 1020) => `https://images.unsplash.com/${id}?w=${w}&h=${h}&fit=crop&q=80&fm=jpg`;
