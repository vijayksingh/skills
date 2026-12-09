/* The paper-and-ink kit for frosted-icons' paper style. Load lib gd-hand.js first (glyphdraw's doodle hand, which
 * draws every stroke), then this, then icon files that call ICONS.push({...}). See SKILL.md, '1b. The look: paper and ink'. */
const ICONS = [];
const { Stroke } = window.GDHand;

/* ── the hand: everything is drawn in a 240-unit square (the 24 grid × 10), the units glyphdraw's strokes expect ── */
const INK = '#283a66', GRAPHITE = '#4b4b52', TINT = '#7fcdb8', PAPER = '#fbf8f1', CRUMB = '#9c9a95';
const U = 10;                                  // grid unit → drawing units
const PEN = 9;                                 // a fineliner, 0.9 on the grid at its fullest; it thins as the pressure eases
const sampler = document.getElementById('sampler'), cache = new Map();
/** Points along an SVG path (grid units), in drawing units; a closed shape runs a little past its start, as a hand
 *  closing a shape overlaps where it began. */
function pts(d, closed = false) {
  const key = d + closed;
  if (cache.has(key)) return cache.get(key);
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); sampler.appendChild(p);
  const L = p.getTotalLength(), n = Math.max(2, Math.ceil(L / 0.25)), out = [];
  for (let i = 0; i <= n; i++) { const q = p.getPointAtLength((L * i) / n); out.push([q.x * U, q.y * U]); }
  if (closed) for (let i = 1; i <= Math.ceil(0.7 / 0.25); i++) { const q = p.getPointAtLength((L * i) / n); out.push([q.x * U, q.y * U]); }
  sampler.removeChild(p); cache.set(key, out); return out;
}
/* drawing in: each primitive (an outline, a hatch, a fill, a written line) takes one slot in order; REV is how many
   slots are down, so a value of 3.4 means three strokes finished and the fourth 40% drawn */
const REVEAL = { at: Infinity, i: 0 };
const slot = () => clamp(REVEAL.at - REVEAL.i++);
const strokes = new Map();
const hand = (seed, style) => { const k = seed + JSON.stringify(style); if (!strokes.has(k)) strokes.set(k, new Stroke(seed, style)); return strokes.get(k); };
/** an outline in the fineliner */
function pen(ctx, seed, d, o = {}) { const k = slot(); if (Math.min(o.upto ?? 1, k) < 0.03) return; hand(seed, { layer: 'outline', width: o.w ?? PEN, colour: o.colour ?? INK, alpha: o.alpha ?? 0.95, steady: false, amp: 1.5 }).draw(ctx, pts(d, o.closed), Math.min(o.upto ?? 1, k)); }   // an object's hand: loose, as glyphdraw draws objects
/** something written in graphite */
function graphite(ctx, seed, d, upto = 1) { const k = slot(); if (Math.min(upto, k) < 0.03) return;   // a sliver this short is only its round end: a dot
  hand(seed, { layer: 'detail', width: 9, colour: GRAPHITE, alpha: 0.8 }).draw(ctx, pts(d), Math.min(upto, k)); }
/** paper laid down where a thing must cover what is behind it */
function paper(ctx, d) { const k = REVEAL.at === Infinity ? 1 : clamp(REVEAL.at - REVEAL.i + 1); if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; ctx.scale(U, U); ctx.fillStyle = PAPER; ctx.fill(new Path2D(d)); ctx.restore(); }
/** coloured-pencil shading: strokes at an angle, clipped to the shape */
function hatch(ctx, seed, d, o = {}) {
  const k = slot(); if (k <= 0) return;
  const gap = o.gap ?? 13, ang = o.angle ?? -0.85;
  ctx.save(); ctx.scale(U, U); ctx.clip(new Path2D(d)); ctx.scale(1 / U, 1 / U);
  const style = { layer: 'fill', width: o.w ?? 5.2, colour: o.colour ?? TINT, alpha: o.alpha ?? 0.85 };
  // strokes laid across the shape where it is: parallel lines through its box, a gap apart
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); sampler.appendChild(p);
  const bb = p.getBBox(); sampler.removeChild(p);
  const cx = (bb.x + bb.width / 2) * U, cy = (bb.y + bb.height / 2) * U, R = Math.hypot(bb.width, bb.height) * U / 2 + gap;
  const ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy, ny = ux;
  const lines = Math.floor((2 * R) / gap) + 1, shown = Math.ceil(lines * k);
  for (let o = -R, i = 0; o <= R && i < shown; o += gap, i++) {
    const mx = cx + nx * o, my = cy + ny * o;
    hand(seed + i, style).draw(ctx, [[mx - ux * R, my - uy * R], [mx + ux * R, my + uy * R]]);
  }
  ctx.restore();
}
/** a soft graphite smudge under something lifted off the page */
function lifted(ctx, x, y, w, depth) {
  if (depth <= 0.02) return;
  ctx.save(); const g = ctx.createRadialGradient(x * U, y * U, 0, x * U, y * U, w * U);
  g.addColorStop(0, `rgba(40, 40, 50, ${0.16 * Math.min(1, depth)})`); g.addColorStop(1, 'rgba(40, 40, 50, 0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 240, 240); ctx.restore();
}

/* ── springs that carry speed (the frosted kit's OPEN, PRESS, TURN, HOME as visual durations) ── */
const OPEN = 0.30, PRESS = 0.10, TURN = 0.62, HOME = 0.18;
const SLOW = { k: 1 };
const live = new Set(); let raf = 0, last = 0;
class V {
  constructor(x = 0) { this.x = x; this.v = 0; this.t = x; this.k = 0; this.c = 0; this.fns = []; }
  get() { return this.x; }
  on(f) { this.fns.push(f); }
  emit() { for (const f of this.fns) f(this.x); }
  jump(x) { this.x = this.t = x; this.v = 0; live.delete(this); this.emit(); }
  to(t, dur, bounce = 0, velocity) {
    const d = dur * SLOW.k, root = (2 * Math.PI) / (d * 1.2);
    this.k = root * root; this.c = 2 * (1 - bounce) * root; this.t = t;
    if (velocity !== undefined) this.v = velocity;
    live.add(this); if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); }
  }
}
function step(now) {
  const dt = Math.min(0.04, (now - last) / 1000); last = now;
  for (const s of [...live]) {
    for (let i = 0, h = dt / 10; i < 10; i++) { const a = -s.k * (s.x - s.t) - s.c * s.v; s.v += a * h; s.x += s.v * h; }
    if (Math.abs(s.x - s.t) < 1e-4 && Math.abs(s.v) < 1e-3) { s.x = s.t; s.v = 0; live.delete(s); }
    s.emit();
  }
  raf = live.size ? requestAnimationFrame(step) : 0;
}
function later(r, ms, f) { r.timers.push(setTimeout(f, ms * SLOW.k)); }
function cancel(r) { r.timers.forEach(clearTimeout); r.timers = []; }
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

/* a canvas for one icon at one size; draw(ctx, values) repaints it whenever a value moves */
function surface(px) {
  const c = document.createElement('canvas'), dpr = Math.max(2, window.devicePixelRatio || 1);
  c.width = c.height = px * dpr; c.style.width = c.style.height = px + 'px';
  return { canvas: c, reveal: Infinity, paint(draw, v) { const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.scale((px * dpr) / 240, (px * dpr) / 240); REVEAL.at = this.reveal; REVEAL.i = 0; draw(g, v); REVEAL.at = Infinity; } };
}
function rigged(def, px) {
  const sf = surface(px), v = {}; for (const [k, x] of Object.entries(def.values)) v[k] = new V(x);
  let queued = false;
  const val = () => Object.fromEntries(Object.entries(v).map(([k, x]) => [k, x.get()]));
  const paint = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; sf.paint(def.draw, val()); }); };
  Object.values(v).forEach((x) => x.on(paint)); sf.paint(def.draw, val());
  const r = { timers: [] };
  const go = (to, now) => { cancel(r); def.act(v, to, now, r); if (now) sf.paint(def.draw, val()); };
  /** the icon draws itself, one stroke after another, at a hand's pace (about five strokes a second) */
  const drawIn = () => {
    const t0 = performance.now();
    const tick = (now) => { sf.reveal = ((now - t0) / 1000) * 5.5 / SLOW.k; sf.paint(def.draw, val()); if (sf.reveal < 40) requestAnimationFrame(tick); else { sf.reveal = Infinity; sf.paint(def.draw, val()); } };
    requestAnimationFrame(tick);
  };
  return { canvas: sf.canvas, go, v, drawIn };
}
function attach(host, rig) {
  let on = false;
  host.addEventListener('pointerenter', () => { if (!on) rig.go('hover'); });
  host.addEventListener('pointerleave', () => { if (!on) rig.go('rest'); });
  host.addEventListener('pointerdown', () => rig.go('press'));
  host.addEventListener('pointerup', () => { if (on) { on = false; rig.go('hover'); } else { on = true; rig.go('on'); } });
  host.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); rig.go('press'); setTimeout(() => { on = !on; rig.go(on ? 'on' : 'hover'); }, 90); } });
  host.addEventListener('blur', () => { if (!on) rig.go('rest'); });
}
const tipAlong = (d, w) => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); sampler.appendChild(p); const L = p.getTotalLength(), q = p.getPointAtLength(w * L), q0 = p.getPointAtLength(0); sampler.removeChild(p); return [q.x - q0.x, q.y - q0.y]; };

/* points along a path (grid units) at a fraction of its length, and the direction there */
function along(d, w) {
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); sampler.appendChild(p);
  const L = p.getTotalLength(), q = p.getPointAtLength(clamp(w) * L), q2 = p.getPointAtLength(Math.min(L, clamp(w) * L + 0.2));
  sampler.removeChild(p); return { x: q.x, y: q.y, a: Math.atan2(q2.y - q.y, q2.x - q.x), L };
}
const mix = (a, b, t) => a + (b - a) * t;

