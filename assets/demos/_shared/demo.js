// Deterministic timeline for README demos.
// A demo calls play({ duration, poster, render(t) }) where t is milliseconds.
// Opened in a browser it loops in real time; scripts/record-demo.mjs instead
// calls window.demo.render(t) frame by frame, so recordings never drop frames.

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
// Progress 0..1 of t through the window [start, start + length].
export const seg = (t, start, length) => clamp((t - start) / length);
export const mix = (a, b, p) => a + (b - a) * p;

export const ease = {
  linear: (p) => p,
  in: (p) => p * p * p,
  out: (p) => 1 - Math.pow(1 - p, 3),
  inOut: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
  outQuint: (p) => 1 - Math.pow(1 - p, 5),
};

// CSS cubic-bezier(x1, y1, x2, y2) as a function of progress.
export function bezier(x1, y1, x2, y2) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const x = (s) => ((ax * s + bx) * s + cx) * s;
  const y = (s) => ((ay * s + by) * s + cy) * s;
  const dx = (s) => (3 * ax * s + 2 * bx) * s + cx;
  return (p) => {
    let s = p;
    for (let i = 0; i < 8; i++) { const d = dx(s); if (Math.abs(d) < 1e-6) break; s -= (x(s) - p) / d; }
    return y(clamp(s));
  };
}

// Damped spring step response, 0 → 1, for a given stiffness, damping and mass.
export function spring({ stiffness = 300, damping = 26, mass = 1 } = {}) {
  const w0 = Math.sqrt(stiffness / mass), zeta = damping / (2 * Math.sqrt(stiffness * mass));
  return (ms) => {
    const s = ms / 1000;
    if (zeta < 1) {
      const wd = w0 * Math.sqrt(1 - zeta * zeta);
      return 1 - Math.exp(-zeta * w0 * s) * (Math.cos(wd * s) + (zeta * w0 / wd) * Math.sin(wd * s));
    }
    return 1 - Math.exp(-w0 * s) * (1 + w0 * s);
  };
}

export function play(demo) {
  window.demo = demo;
  demo.render(demo.poster ?? 0);
  if (new URLSearchParams(location.search).has("record")) return;
  const start = performance.now();
  const tick = (now) => { demo.render((now - start) % demo.duration); requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
