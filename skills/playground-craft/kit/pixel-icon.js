// Pixel icons that stay sharp: drawn on a small grid (one character per pixel), painted in whole device pixels at the
// screen's own pixel ratio, and given a CSS size that is a whole number of icon pixels. Never rotate or scale them
// by a fraction afterwards (a hover tilt or a 36 px drawing shown at 33 px blurs them).
//
//   pixelIcon(rows, { css: 3, colours: { k: '#f3ecdc', c: '#2449b8' }, alpha: { w: 0.15 } })
//
// rows: strings of equal length, '.' is clear. css: CSS pixels per icon pixel. alpha: per-letter opacity.

export function pixelIcon(rows, { css = 3, colours = {}, alpha = {} } = {}) {
  const dpr = globalThis.devicePixelRatio || 1, px = Math.max(1, Math.round(css * dpr)), w = Math.max(...rows.map((r) => r.length)), h = rows.length;
  const c = document.createElement('canvas'); c.width = w * px; c.height = h * px;
  c.style.width = `${(w * px) / dpr}px`; c.style.height = `${(h * px) / dpr}px`; c.style.imageRendering = 'pixelated';
  const g = c.getContext('2d');
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === '.' || !colours[ch]) return;
    g.globalAlpha = alpha[ch] ?? 1; g.fillStyle = colours[ch]; g.fillRect(x * px, y * px, px, px);
  }));
  g.globalAlpha = 1; return c;
}
