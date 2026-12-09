// A range picture: a strip that draws a setting's whole range from left (from) to right (to), with a notch where the
// value is. You point at the look you want. Keyboard: arrow keys step by a twentieth of the range.
//
//   scrub({ label, from, to, value, fmt, ends: ['fine', 'coarse'], paint(canvas), set(value, dragging), width })
//
// paint draws the range once (it is called with a canvas twice the strip's CSS size). set is called while dragging
// (dragging = true: draw a quick preview) and once on release (dragging = false: draw it properly).

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export function scrub({ label, from, to, value, fmt = (v) => v.toFixed(2), ends = ['', ''], paint, set, width = 300, height = 40 }) {
  const el = document.createElement('div'); el.className = 'scrub'; el.tabIndex = 0; el.setAttribute('role', 'slider'); el.setAttribute('aria-label', label);
  el.style.cssText = `width:${width}px;display:grid;gap:5px;touch-action:none`;
  el.innerHTML = `<div style="display:flex;justify-content:space-between"><span>${label}</span><b></b></div>
    <div class="pic" style="position:relative;height:${height}px;border-radius:8px;overflow:hidden;cursor:ew-resize"><div class="notch" style="position:absolute;top:-3px;bottom:-3px;width:4px;margin-left:-2px;background:#fff;box-shadow:0 0 0 2px rgba(0,0,0,.55);border-radius:2px;pointer-events:none"></div></div>
    <div style="display:flex;justify-content:space-between;opacity:.7"><span>${ends[0]}</span><span>${ends[1]}</span></div>`;
  const pic = el.querySelector('.pic'), notch = el.querySelector('.notch'), out = el.querySelector('b');
  const c = document.createElement('canvas'); c.width = width * 2; c.height = height * 2; c.style.cssText = 'width:100%;height:100%;display:block'; pic.prepend(c); paint(c);
  const lo = Math.min(from, to), hi = Math.max(from, to);
  let v = value, down = false;
  const show = () => { notch.style.left = `${clamp((v - from) / (to - from), 0, 1) * 100}%`; out.textContent = fmt(v); el.setAttribute('aria-valuenow', String(v)); el.setAttribute('aria-valuetext', fmt(v)); };
  const at = (e) => { const r = pic.getBoundingClientRect(); return from + clamp((e.clientX - r.left) / r.width, 0, 1) * (to - from); };
  pic.addEventListener('pointerdown', (e) => { down = true; pic.setPointerCapture(e.pointerId); v = at(e); show(); set(v, true); });
  pic.addEventListener('pointermove', (e) => { if (down) { v = at(e); show(); set(v, true); } });
  const up = () => { if (down) { down = false; set(v, false); } };
  pic.addEventListener('pointerup', up); pic.addEventListener('pointercancel', up);
  el.addEventListener('keydown', (e) => { const s = (to - from) / 20; if (e.key === 'ArrowRight' || e.key === 'ArrowUp') v = clamp(v + s, lo, hi); else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') v = clamp(v - s, lo, hi); else return; e.preventDefault(); show(); set(v, false); });
  show(); return el;
}
