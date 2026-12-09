// halftone-prints auto-recipe: reads a photo's colours and tones and picks a print the way SKILL.md says a designer
// would by eye. Deterministic: the same photo gives the same recipe every time.
//
//   import { analyse, recipe, alternatives } from './tool/recipe.js';
//   const m = analyse(image);                       // image: a loaded <img>, ImageBitmap or canvas
//   const r = recipe(m, { style: 'auto' });         // style: 'auto' | 'one-ink' | 'block-print' | 'retro'
//   printRecipe(ctx, W, H, image, r, { scale: 2 }); // from kit/halftone.js
//
// recipe() returns { kind, config, verdict: 'print' | 'print-with-care' | 'reject', reasons: [...] }, one plain
// sentence per choice. alternatives(m) lists the other prints worth trying.

import { analysePhoto } from '../kit/halftone.js';

const COVER = 424 / 300;                    // cover height / width
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (rgb) => '#' + rgb.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
const luma = (r, g, b) => (0.299 * r + 0.587 * g + 0.114 * b) / 255;
const r2 = (v) => Math.round(v * 100) / 100;

// hue (degrees), saturation and chroma of an RGB colour (0..255)
function hsv(r, g, b) {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), c = mx - mn; let h = 0;
  if (c > 0) h = mx === r ? ((g - b) / c + 6) % 6 : mx === g ? (b - r) / c + 2 : (r - g) / c + 4;
  return { h: h * 60, s: mx ? c / mx : 0, c: c / 255, v: mx / 255 };
}
const hueDist = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };

// the photo drawn the way a cover sees it (object-fit: cover at the cover's aspect), w cells across
function sample(im, w) {
  const h = Math.round(w * COVER), c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true }), iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height;
  const k = Math.max(w / iw, h / ih); g.imageSmoothingQuality = 'high';
  g.drawImage(im, (w - iw * k) / 2, (h - ih * k) / 2, iw * k, ih * k);
  return { w, h, d: g.getImageData(0, 0, w, h).data };
}

// connected regions of equal value (4-neighbour); returns sizes and a label per cell
function regions(lv, w, h) {
  const lab = new Int32Array(w * h).fill(-1), sizes = [], stack = [];
  for (let s = 0; s < w * h; s++) { if (lab[s] >= 0) continue; const id = sizes.length; let n = 0; lab[s] = id; stack.push(s);
    while (stack.length) { const i = stack.pop(); n++; const x = i % w, y = (i / w) | 0;
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1])
        if (j >= 0 && lab[j] < 0 && lv[j] === lv[i]) { lab[j] = id; stack.push(j); } }
    sizes.push(n); }
  return { lab, sizes };
}

// ---------------------------------------------------------------------------------------------------------------
// analyse(image): the numbers a designer reads off a photo by eye
export function analyse(im) {
  const kit = analysePhoto(im), bg = kit.bg, bgL = luma(...bg), bgC = hsv(...bg);
  const A = sample(im, 72), n = A.w * A.h, d = A.d;

  // background spread: how even the keyed ground is (a noisy sky needs a wider key)
  let near = 0, nearSum = 0;
  const dist = new Float32Array(n), L = new Float32Array(n);
  for (let i = 0, q = 0; i < n; i++, q += 4) { dist[i] = Math.hypot(d[q] - bg[0], d[q + 1] - bg[1], d[q + 2] - bg[2]) / 255; L[i] = luma(d[q], d[q + 1], d[q + 2]);
    if (dist[i] < 0.25) { near++; nearSum += dist[i]; } }
  const bgSpread = near ? nearSum / near : 0.25;

  // subject: what is left after keying the background (only when there is a flat background to key)
  const keyed = kit.bgShare >= 0.1, xs = [], ys = []; let sl = 0, sn = 0, sc = 0, sw = 0;
  for (let i = 0; i < n; i++) if (!keyed || dist[i] > 0.2) { const x = i % A.w, y = (i / A.w) | 0; xs.push(x / A.w); ys.push(y / A.h); sl += L[i]; sn++;
    const ch = hsv(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]).c; sc += ch; if (L[i] > 0.78 && ch < 0.14) sw++; }
  xs.sort((a, b) => a - b); ys.sort((a, b) => a - b);
  const pc = (arr, f) => (arr.length ? arr[Math.min(arr.length - 1, Math.floor(f * arr.length))] : f);
  const box = sn ? { x0: pc(xs, 0.03), y0: pc(ys, 0.03), x1: pc(xs, 0.97) + 1 / A.w, y1: pc(ys, 0.97) + 1 / A.h } : { x0: 0, y0: 0, x1: 1, y1: 1 };
  // the top of the subject (a head, a dome, a flame): where it sits decides the composition
  let tx0 = 1, tx1 = 0; { const ty1 = box.y0 + 0.3 * (box.y1 - box.y0), col = [];
    for (let i = 0; i < n; i++) { const y = ((i / A.w) | 0) / A.h; if (y >= box.y0 && y <= ty1 && (!keyed || dist[i] > 0.2)) col.push((i % A.w) / A.w); }
    col.sort((a, b) => a - b); if (col.length) { tx0 = pc(col, 0.05); tx1 = pc(col, 0.95) + 1 / A.w; } }
  const subject = { top: { x0: r2(tx0), x1: r2(clamp(tx1)) }, ...Object.fromEntries(Object.entries(box).map(([k, v]) => [k, r2(clamp(v))])), share: r2(sn / n), light: r2(sn ? sl / sn : 0.5),
    chroma: r2(sn ? sc / sn : 0), white: r2(sn ? sw / sn : 0), keyed };

  // colour: saturation, colourfulness (Hasler and Süsstrunk), the main hue and how many hues there are
  let sat = 0, rgM = 0, ybM = 0, rgS = 0, ybS = 0, hx = 0, hy = 0, hw = 0; const hueBins = new Float32Array(12);
  for (let q = 0; q < d.length; q += 4) { const r = d[q], g = d[q + 1], b = d[q + 2], c = hsv(r, g, b); sat += c.s;
    const rg = r - g, yb = (r + g) / 2 - b; rgM += rg; ybM += yb; rgS += rg * rg; ybS += yb * yb;
    const w = c.c * (c.v > 0.12 ? 1 : 0); if (w > 0.08) { hx += Math.cos(c.h * Math.PI / 180) * w; hy += Math.sin(c.h * Math.PI / 180) * w; hw += w; hueBins[Math.floor(c.h / 30) % 12] += w; } }
  rgM /= n; ybM /= n; const colourfulness = (Math.sqrt(rgS / n - rgM * rgM + ybS / n - ybM * ybM) + 0.3 * Math.hypot(rgM, ybM)) / 255;
  const hue = hw ? ((Math.atan2(hy, hx) * 180 / Math.PI) + 360) % 360 : null, hueSpread = hw ? 1 - Math.hypot(hx, hy) / hw : 0;
  const hueCount = hueBins.filter((v) => v > 0.06 * hw).length;
  // hue of the subject alone (the ink contrasts with the thing printed, not with a keyed sky)
  let shx = 0, shy = 0, shw = 0;
  for (let i = 0, q = 0; i < n; i++, q += 4) { if (keyed && dist[i] <= 0.2) continue; const c = hsv(d[q], d[q + 1], d[q + 2]), w = c.c * (c.v > 0.12 ? 1 : 0);
    if (w > 0.04) { shx += Math.cos(c.h * Math.PI / 180) * w; shy += Math.sin(c.h * Math.PI / 180) * w; shw += w; } }
  subject.hue = shw ? Math.round(((Math.atan2(shy, shx) * 180 / Math.PI) + 360) % 360) : null;

  // palette: colours cut to 8 levels a channel, the biggest bins merged with their near neighbours
  const bins = new Map();
  for (let q = 0; q < d.length; q += 4) { const k = (d[q] >> 5) << 6 | (d[q + 1] >> 5) << 3 | d[q + 2] >> 5, e = bins.get(k) || [0, 0, 0, 0];
    e[0]++; e[1] += d[q]; e[2] += d[q + 1]; e[3] += d[q + 2]; bins.set(k, e); }
  const sorted = [...bins.values()].sort((a, b) => b[0] - a[0] || a[1] - b[1]), palette = [];
  for (const e of sorted) { const rgb = [e[1] / e[0], e[2] / e[0], e[3] / e[0]], hit = palette.find((p) => Math.hypot(...p.rgb.map((v, i) => v - rgb[i])) < 48);
    if (hit) { const t = hit.n + e[0]; hit.rgb = hit.rgb.map((v, i) => (v * hit.n + rgb[i] * e[0]) / t); hit.n = t; } else palette.push({ rgb, n: e[0] }); }
  const pal = palette.sort((a, b) => b.n - a.n).slice(0, 6).map((p) => ({ hex: toHex(p.rgb), share: r2(p.n / n), light: r2(luma(...p.rgb)) }));

  // the shrink test: about 40 cells across, three greys over the photo's own tone range, then count the masses
  const S = sample(im, 40), sn2 = S.w * S.h, grey = new Float32Array(sn2), lv = new Uint8Array(sn2);
  for (let i = 0; i < sn2; i++) grey[i] = luma(S.d[i * 4], S.d[i * 4 + 1], S.d[i * 4 + 2]);
  const gs = [...grey].sort((a, b) => a - b), g1 = gs[Math.floor(sn2 * 0.04)], g2 = gs[Math.floor(sn2 * 0.96)], span = Math.max(0.12, g2 - g1);
  for (let i = 0; i < sn2; i++) lv[i] = Math.min(2, Math.floor(clamp((grey[i] - g1) / span, 0, 0.999) * 3));
  const { lab, sizes } = regions(lv, S.w, S.h), big = sn2 * 0.025, small = sn2 * 0.006;
  const masses = sizes.filter((s) => s >= big).length;
  let tex = 0; for (let i = 0; i < sn2; i++) if (sizes[lab[i]] < small) tex++;
  let edges = 0; for (let i = 0; i < sn2; i++) { const x = i % S.w; if (x < S.w - 1 && lv[i] !== lv[i + 1]) edges++; if (i + S.w < sn2 && lv[i] !== lv[i + S.w]) edges++; }
  // a large dark flat field that is not the keyed background prints as a dull grey area
  let darkFlat = 0; for (let i = 0; i < sn2; i++) if (lv[i] === 0 && sizes[lab[i]] >= sn2 * 0.12 && grey[i] < 0.32) {
    const q = i * 4; if (!(kit.bgShare >= 0.1 && Math.hypot(S.d[q] - bg[0], S.d[q + 1] - bg[1], S.d[q + 2] - bg[2]) / 255 < 0.2)) darkFlat++; }
  const shrink = { w: S.w, h: S.h, grey, levels: lv, masses, texture: r2(tex / sn2), edges: r2(edges / (2 * sn2)), darkFlat: r2(darkFlat / sn2) };

  // detail energy: mean |Laplacian| of the grey image at 120 across (fine ornament, carving, feathers)
  const D = sample(im, 120); let lap = 0, ln = 0; const dl = (x, y) => luma(D.d[(y * D.w + x) * 4], D.d[(y * D.w + x) * 4 + 1], D.d[(y * D.w + x) * 4 + 2]);
  for (let y = 1; y < D.h - 1; y++) for (let x = 1; x < D.w - 1; x++) { lap += Math.abs(4 * dl(x, y) - dl(x - 1, y) - dl(x + 1, y) - dl(x, y - 1) - dl(x, y + 1)); ln++; }

  // ink maps at 36 cells across: how much ink each cell would take printed dark-on-light and light-on-dark (keyed)
  const IW = 36, IH = Math.round(IW * COVER), inkDark = new Float32Array(IW * IH), inkLight = new Float32Array(IW * IH), span2 = Math.max(0.1, kit.hi - kit.lo);
  for (let i = 0; i < n; i++) { const x = ((i % A.w) * IW / A.w) | 0, y = ((((i / A.w) | 0)) * IH / A.h) | 0; if (y >= IH) continue;
    const mk = clamp((dist[i] - 0.12) / 0.12), t = clamp((L[i] - kit.lo) / span2), k = y * IW + x, w = (IW / A.w) * (IH / A.h);
    inkDark[k] += mk * (1 - t) * w; inkLight[k] += mk * t * w; }
  const inkMap = { w: IW, h: IH, dark: inkDark, light: inkLight };

  return {
    inkMap,
    bg: toHex(bg), bgShare: r2(kit.bgShare), bgLight: r2(bgL), bgChroma: r2(bgC.c), bgHue: Math.round(bgC.h), bgSpread: r2(bgSpread), lo: r2(kit.lo), hi: r2(kit.hi),
    palette: pal, saturation: r2(sat / n), colourfulness: r2(colourfulness), hue: hue == null ? null : Math.round(hue), hueSpread: r2(hueSpread), hueCount,
    subject, shrink, detail: r2(lap / ln * 10),
  };
}

// ---------------------------------------------------------------------------------------------------------------
// the inks, as SKILL.md lists them
const CREAM = '#f2e7cf', CREAM_INK = '#f3e8cc';
const ONE_INK = [
  { name: 'cobalt', hex: '#2449b8' }, { name: 'terracotta', hex: '#c4582f' }, { name: 'olive', hex: '#68772f' },
  { name: 'violet', hex: '#6b44a8' }, { name: 'black', hex: '#1c1a17' },
];
const GROUND = { cobalt: '#1f45d6', terracotta: '#c4582f', yellow: '#f2c53a' };
const DYE = { indigo: '#1f2d5c', madder: '#a8321f', madderGround: '#9e2e1c', turmeric: '#e9b23a', turmericDeep: '#b07a12', black: '#2c241d',
  blackGround: '#2a221c', cotton: '#f1e5cb', sand: '#f0dcae', creamDye: '#efe6d0' };
const inkHue = (h) => hsv(...hex(h)).h;
const warmHue = (h) => h != null && (h < 50 || h > 330);

// rank the one-ink colours for a photo on cream, best first, each with the reason it was ranked there
function rankInks(m) {
  const s = m.subject, h = s.hue;
  const neutral = s.chroma < 0.05, greyGround = m.bgShare >= 0.1 && m.bgLight < 0.9 && m.bgChroma < 0.1;
  const twoHues = m.bgShare >= 0.1 && m.bgChroma > 0.12 && h != null && hueDist(m.bgHue, h) > 90;
  return ONE_INK.map((k) => {
    let score, why;
    if (k.name === 'black') { score = neutral && greyGround ? 1.2 : 0.3; why = 'grey stone on a grey ground: black keeps it a photograph'; }
    else if (twoHues && k.name === 'olive') { score = 1.1; why = 'the photo has two hues (the stone and its sky), so a bright ink would fight one; olive, an earth ink, sits between them'; }
    else if (k.name === 'violet' && s.light < 0.42 && !greyGround) { score = 1.05; why = 'the subject is dark and will carry a lot of ink, and violet is quieter than cobalt over large inked areas'; }
    else if (h == null || s.chroma < 0.02) { score = k.name === 'cobalt' ? 0.9 : 0.5; why = 'the subject has no hue of its own, so the classic cobalt'; }
    else { score = hueDist(h, inkHue(k.hex)) / 180; why = `the furthest ink from the subject's ${h}° hue`; }
    return { ...k, score, why };
  }).sort((a, b) => b.score - a.score);
}

// where the subject should sit: right or low, bleeding off an edge, the top-left calm for the title. A designer tries
// a few placements and keeps the best; this does the same over a fixed grid of zooms and offsets, scoring each by how
// much ink lands in the title's corner, how much of the subject stays in the frame, how big it is, and whether it
// bleeds off the bottom edge. Deterministic: the grid and the scores are fixed.
const TITLE = { x: 0.52, y: 0.3 };
function compose(m, { kind, keepGround, field, inverse, hardEdges }) {
  const s = m.subject;
  if (!s.keyed || s.share > 0.92) return { zoom: 1.12, ax: 0.06, ay: 0.06, why: 'There is no flat background to key, so the whole photo is the picture: a light zoom (1.12×), nudged right and down only as far as the zoom allows, so no hard photo edge shows.' };
  if (keepGround) return { zoom: 1.15, ax: 0.05, ay: 0.12, why: 'The background is part of the picture, so the frame stays wide (1.15×) and only drops a little to give the title room.' };
  // what matters is the top of the subject (a face, a dome, a flame); its lower part may bleed off the edge
  const M = m.inkMap, ink = inverse ? M.light : M.dark, W = M.w, H = M.h, bh = Math.max(0.1, s.y1 - s.y0);
  const weight = (py) => clamp(1 - (py - (s.y0 + 0.55 * bh)) / (0.45 * bh) * 0.85, 0.15, 1);
  let topEdge = 0, leftEdge = 0; for (let x = 0; x < W; x++) topEdge += ink[x] / W; for (let y = 0; y < H; y++) leftEdge += ink[y * W] / H;
  let total = 0; for (let i = 0; i < ink.length; i++) total += Math.min(ink[i], 0.35) * weight(((i / W) | 0) / H); total = total || 1;
  const cap = kind === 'retro' ? 1.6 : field ? 1.25 : 1.4, retro = kind === 'retro';
  let best = null;
  for (let zoom = 1; zoom <= cap + 1e-6; zoom += 0.05) for (let ax = 0; ax <= 0.34 + 1e-6; ax += 0.02) for (let ay = 0.06; ay <= 0.36 + 1e-6; ay += 0.02) {
    // four inks don't fade the photo's edges, so unkeyed it may only move as far as the zoom overhang (the top is cleared anyway)
    if (hardEdges && (ax > (zoom - 1) / 2 + 1e-6 || ay > (zoom - 1) / 2 + 0.3)) continue;
    let inTitle = 0, seen = 0, bottom = 0, right = 0, sx = 0, sy = 0, off = 0, imp = 0, solid = 0, top = 0, body = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const u = (x + 0.5) / W, v = (y + 0.5) / H, px = 0.5 + (u - 0.5 - ax) / zoom, py = 0.5 + (v - 0.5 - ay) / zoom;
      if (px < 0 || px >= 1 || py < 0 || py >= 1) { off++; continue; }
      const t = ink[((py * H) | 0) * W + ((px * W) | 0)], fade = retro ? clamp((v - 0.3) / 0.16) : 1, k = t * fade;
      seen += k; body += Math.min(k, 0.35) / 0.35; imp += Math.min(t, 0.35) * weight(py) * fade / (zoom * zoom); sx += k * u; sy += k * v; if (u < TITLE.x && v < TITLE.y && k > 0.1) inTitle++; if (k > 0.62) solid++; if (v < 0.07 && k > 0.1) top++; if (v > 0.93) bottom += k; if (u > 0.95) right += k; }
    const cells = W * H, kept = clamp(imp / total), topIn = 0.5 - 0.5 * zoom + ay > 0.01, leftIn = 0.5 - 0.5 * zoom + ax > 0.01;
    const score = 12 * inTitle / cells                 // any ink near the title
      + (retro ? 0 : 3.0) * solid / cells               // in one ink, a big solid field prints as a dull slab (in four inks it is colour)
      + 8 * top / cells                                 // the subject cut off at the top edge
      + 1.5 * ((topIn ? topEdge : 0) + (leftIn ? leftEdge : 0)) // the photo's own edge drawn across the subject
      + 0.8 * (1 - kept)                                // the top of the subject cut away by the crop
      - 1.0 * Math.min(body / cells, 0.7)               // bigger subject, up to a point (a solid slab counts no more than a mid-tone)
      - (bottom > 0.5 ? 0.05 : 0) - (right > 0.5 ? 0.05 : 0) // bleeds off the bottom or right edge
      + 0.12 * Math.max(0, 0.55 - sx / (seen || 1));    // leans right
    if (!best || score < best.score - 1e-9) best = { score, zoom, ax, ay, inTitle: inTitle / cells, kept, size: seen / cells };
  }
  const titleCalm = best.inTitle < 0.004;
  return { zoom: r2(best.zoom), ax: r2(best.ax), ay: r2(best.ay),
    why: `Placed by trying ${retro ? 'zooms up to 1.6' : `zooms up to ${cap}`} and offsets and keeping the one where ${titleCalm ? 'the title\'s corner stays clear of ink' : 'the least ink falls under the title'}, ${Math.round(best.kept * 100)}% of the subject stays in the frame, and it is as large as that allows: ${best.zoom.toFixed(2)}×, moved ${Math.round(best.ax * 100)}% right and ${Math.round(best.ay * 100)}% down.` };
}

// the shrink test read as words
function classify(m) {
  const sh = m.shrink;
  const busy = sh.edges >= 0.16 || m.detail >= 0.85;
  const colourful = m.colourfulness >= 0.2;
  const vivid = m.subject.keyed && m.subject.chroma >= 0.4;   // a small, strongly coloured subject on a plain ground (a flame, a costume)
  return { clear: sh.masses >= 2 && sh.edges < 0.16, busy, colourful, vivid, retro: (colourful && m.detail >= 0.85) || m.colourfulness >= 0.45 || vivid };
}

// ---------------------------------------------------------------------------------------------------------------
// recipe(metrics, { style, ink }): the auto recipe with a verdict and one plain reason per choice.
// style: 'auto' (the tool decides), 'one-ink', 'block-print' or 'retro'. ink: force a one-ink colour by name.
export function recipe(m, { style = 'auto', ink } = {}) {
  const reasons = [], warn = [], rejects = [], c = classify(m), sh = m.shrink, s = m.subject;
  const pct = (v) => `${Math.round(v * 100)}%`;

  // 1. the shrink test
  if (c.clear) reasons.push(`Shrunk to 40 cells and three greys, it holds ${sh.masses} clear masses, so it will survive the screen.`);
  else if (c.busy && c.colourful) reasons.push(`Shrunk to 40 cells, it is mostly texture (the grey changes at ${pct(sh.edges)} of neighbouring cells), but the texture has colour, so colour can carry the form.`);
  else if (c.busy) reasons.push(`Shrunk to 40 cells, it is mostly texture (the grey changes at ${pct(sh.edges)} of neighbouring cells), with little colour to hold it together.`);
  else reasons.push(`Shrunk to 40 cells, it holds ${sh.masses} mass${sh.masses === 1 ? '' : 'es'}.`);

  // 5. reject or warn
  const keepGround = m.bgShare >= 0.1 && m.bgChroma > 0.3 && m.bgLight > 0.4;   // a sunset, a coloured sky: identity
  const lighter = s.light - m.bgLight;
  if (sh.masses <= 1) rejects.push('It is formless: no clear mass survives the shrink test, so the dots would show a cloud, not a thing.');
  if (!s.keyed && sh.edges >= 0.17 && sh.darkFlat > 0.3)
    rejects.push(`It is formless: no flat background, the frame breaks into ${sh.masses} patches, and a dark area covers ${pct(sh.darkFlat)} of it. Printed, it is a cloud of dots, not a thing.`);
  else if (!s.keyed && sh.edges >= 0.17 && m.colourfulness < 0.2)
    rejects.push('The subject sits in front of a busy wall with no flat background to key and little colour to separate them, so it would drown in the wall.');
  else if (!s.keyed && sh.edges >= 0.17 && !c.retro) warn.push('The background is as busy as the subject, so recompose close on the subject before trusting the print.');
  if (s.keyed && m.bgShare < 0.2 && m.bgSpread >= 0.085 && m.bgLight < 0.35)
    warn.push('The ground behind the subject is dark and uneven (leaves or shadow), so it will not key cleanly and will print as a mottled field around a soft subject. Recompose close, or choose a photo with a plainer ground.');
  if (s.keyed && (s.y1 - s.y0) * 1.6 < 0.35) warn.push('The subject is small even at full zoom; crop the photo closer before trusting the print.');
  if (sh.darkFlat > 0.22 && s.keyed && !(m.bgLight < 0.3) && !keepGround) warn.push(`A dark flat area covers ${pct(sh.darkFlat)} of the frame and may print as a dull grey field; key it out or recompose.`);

  // 2. the family
  const darkGround = m.bgShare >= 0.2 && m.bgLight < 0.32 && lighter > 0.18;
  const whiteOnPale = m.bgLight > 0.78 && s.white > 0.2;
  let kind, config;

  if (style === 'retro' || (style === 'auto' && c.retro)) {
    kind = 'retro';
    config = { zoom: 1, ax: 0, ay: 0, cell: 3.2, kFrom: 0.45, contrast: 1.1, clearTop: 0.3 };
    reasons.push(style === 'retro' ? 'Four inks, as asked: C 15°, M 75°, Y 0°, K 45° at a fine screen, black only in the deep shadows.'
      : c.vivid && m.colourfulness < 0.45 && !(c.colourful && m.detail >= 0.85) ? `The subject itself is strongly coloured (chroma ${s.chroma}) on a plain ground, and the colour is the point, so it gets four inks at a fine screen: C 15°, M 75°, Y 0°, K 45°, black only in the deep shadows.`
      : `It is rich in colour (colourfulness ${m.colourfulness}${m.detail >= 0.85 ? ', with fine detail' : ''}), and the colour is the point, so it gets four inks at a fine screen: C 15°, M 75°, Y 0°, K 45°, black only in the deep shadows.`);
    if (m.bgShare >= 0.5 && m.bgLight < 0.3) { config.key = r2(clamp(m.bgSpread * 4, 0.12, 0.2));
      reasons.push(`A flat dark background covers ${pct(m.bgShare)} of it and would print as a muddy grey, so it is keyed out to bare paper.`); }
    else if (keepGround) reasons.push('The background colour says what the subject is, so it is kept and printed.');
    else reasons.push('Nothing is keyed: the background is part of the photo\'s colour.');
    if (m.bgLight > 0.78 && s.light > 0.7) { config.contrast = 1.6; reasons.push('A pale subject on a pale ground barely takes ink, so contrast goes up to 1.6.'); }
  } else if (style === 'block-print') {
    kind = 'one-ink';
    const h = s.hue, red = h != null && (h < 25 || h > 300) && s.chroma > 0.12, gold = h != null && hueDist(h, 40) < 25 && s.chroma > 0.2;
    const boxArea = (s.x1 - s.x0) * (s.y1 - s.y0);
    if (darkGround) {
      let d;
      if (m.bgShare < 0.4 && red) d = { ground: DYE.madderGround, ink: '#f0e4c8', why: 'the subject fills the frame and is red, so the cloth is madder red and the subject prints in cream' };
      else if (warmHue(h) && s.chroma > 0.25 && boxArea < 0.2) d = { ground: DYE.indigo, ink: DYE.turmeric, why: 'a small warm light in the dark reads as night, so turmeric on indigo' };
      else if (warmHue(h) && s.chroma > 0.25) d = { ground: DYE.blackGround, ink: DYE.turmeric, why: 'a warm, colourful figure on black, so turmeric on Bagru black' };
      else d = { ground: DYE.indigo, ink: DYE.creamDye, why: 'cream on indigo' };
      config = { ground: d.ground, ink: d.ink, inverse: true };
      reasons.push(`A light subject on a dark ground, so it prints in reverse in block-print dyes: ${d.why}.`);
    } else if (s.keyed && m.bgLight > 0.78 && (s.white > 0.2 || m.bgChroma > 0.2)) {
      config = { ground: DYE.indigo, ink: DYE.creamDye, inverse: true };
      reasons.push(s.white > 0.2 ? `A white subject (${pct(s.white)} of it near white) on a pale ground barely takes ink, so the ground is dyed instead: cream on indigo, the subject's light printed in cream.`
        : 'A pale subject against a pale coloured sky barely takes ink, so the sky becomes the dyed ground: the subject\'s light prints in cream on indigo, like a night scene.');
    } else {
      const sand = m.bgShare >= 0.1 && m.bgChroma > 0.3 && hueDist(m.bgHue, 40) < 25;
      const d = sand ? { ink: DYE.black, ground: DYE.sand, why: 'Bagru black on sand cotton, since the ground is already warm' }
        : gold ? { ink: DYE.turmericDeep, ground: DYE.cotton, why: 'deep turmeric, the subject is gold' }
        : red ? { ink: DYE.madder, ground: DYE.cotton, why: 'madder red, the subject is pink or red' }
        : warmHue(h) ? { ink: DYE.indigo, ground: DYE.cotton, why: 'indigo, against the subject\'s warm hue' }
        : { ink: DYE.madder, ground: DYE.cotton, why: 'madder red, against the subject\'s cool hue' };
      config = { ground: d.ground, ink: d.ink };
      reasons.push(`One ink in block-print dyes on unbleached cotton: ${d.why}.`);
    }
    Object.assign(config, { zoom: 1, ax: 0, ay: 0, gamma: 1, cell: 4.6, angle: 45, mis: 1, field: true, weave: true });
    reasons.push('The culture goes in the cloth: a faint weave, a light paisley and flower field in the empty ground, and a printed border. The dots stay dots.');
  } else {
    kind = 'one-ink';
    if (darkGround) {
      const g = warmHue(s.hue) && s.chroma > 0.12 ? 'terracotta' : 'cobalt';
      config = { ground: GROUND[g], ink: CREAM_INK, inverse: true };
      reasons.push(`A light subject (${pct(s.light)} light) on a dark ground (${pct(m.bgLight)}), so it prints in reverse: cream ink on ${g}, ${g === 'terracotta' ? 'which carries the subject\'s own warmth' : 'since the subject has no warm hue to carry'}.`);
    } else {
      const ranked = rankInks(m), pick = (ink && ranked.find((k) => k.name === ink || k.hex === ink)) || ranked[0];
      config = { ground: CREAM, ink: pick.hex };
      reasons.push(c.colourful
        ? `It has colour, but its form is in its masses, so one ink keeps it calm: ${pick.name} on cream, ${pick.why}.`
        : `It is close to one hue (colourfulness ${m.colourfulness}), like marble or stone, so it takes one ink on cream: ${pick.name}, ${pick.why}.`);
    }
    Object.assign(config, { zoom: 1, ax: 0, ay: 0, gamma: 1, cell: 5, angle: 45, mis: 1 });
  }

  // 3. the key, for one ink: wider when the ground is uneven
  if (kind === 'one-ink') {
    if (m.bgShare >= 0.1) { config.keyTol = r2(clamp(m.bgSpread * 2.6, 0.12, 0.26));
      reasons.push(`The background is the biggest even colour (${m.bg}, ${pct(m.bgShare)} of the photo), so it is keyed to bare ${style === 'block-print' ? 'cloth' : 'paper'} with a ${config.keyTol} tolerance${config.keyTol > 0.14 ? ', wider because the ground is uneven' : ''}.`); }
    else reasons.push('No flat background covers much of it, so little is keyed and the whole frame prints.');
    if (whiteOnPale && !config.inverse) { config.gamma = 0.85; config.detail = 1.6; reasons.push(`Much of the subject is near white (${pct(s.white)}), so the tones are pushed (gamma 0.85, more local contrast) or it would barely take ink.`); }
    if (keepGround && style !== 'block-print') warn.push('The background is a strong colour that says what the subject is; keying it away loses that, so try the four-ink print too.');
  }

  // 4. compose
  const comp = compose(m, { kind, keepGround: keepGround && kind === 'retro', field: !!config.field, inverse: !!config.inverse, hardEdges: kind === 'retro' && !config.key }); Object.assign(config, { zoom: comp.zoom, ax: comp.ax, ay: comp.ay }); reasons.push(comp.why);

  const verdict = rejects.length ? 'reject' : warn.length ? 'print-with-care' : 'print';
  return { kind, config, verdict, reasons: [...reasons, ...rejects, ...warn] };
}

// alternatives(metrics): the other prints worth trying, each a full recipe with a short label
export function alternatives(m) {
  const main = recipe(m), key = (r) => JSON.stringify([r.kind, r.config.ink, r.config.ground]), seen = new Set([key(main)]), out = [];
  const add = (label, r) => { if (seen.has(key(r))) return; seen.add(key(r)); out.push({ label, ...r }); };
  add(main.kind === 'retro' ? 'One ink' : 'Four inks, retro', recipe(m, { style: main.kind === 'retro' ? 'one-ink' : 'retro' }));
  add('Block print', recipe(m, { style: 'block-print' }));
  for (const k of rankInks(m).slice(0, 3)) add(`One ink, ${k.name}`, recipe(m, { style: 'one-ink', ink: k.name }));
  // a set rotates its grounds: the same print on a yellow ground in black ink
  const y = recipe(m, { style: 'one-ink', ink: 'black' }); if (!y.config.inverse) add('Black on yellow', { ...y, config: { ...y.config, ground: GROUND.yellow, gamma: 0.9 } });
  return out;
}
