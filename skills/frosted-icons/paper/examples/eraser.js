/* ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
 * ERASER: the mark becomes crumbs
 *   invariant  the graphite: it leaves the page and ends up in the crumbs and on the eraser's end.
 *   hover      it tips onto its corner, ready. press: the corner squashes onto the scribble.
 *   click      it rubs back and forth across the scribble: each pass lifts the scribble lighter, crumbs roll off at
 *              the ends of the passes, its rubbing end goes grey.
 *   selected   a clean page, a little heap of grey crumbs, the eraser's end grey.
 *   unselect   the crumbs are brushed back and the scribble returns; the eraser's end comes clean.
 * ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════ */
const SCRIB = 'M7.2 17.6c1-1.9 2-1.9 2.6 0s1.8 1.9 2.6 0 1.8-1.9 2.6 0';
const CRUMBS = [[6.4, 20.4, 0.30], [17.4, 20.2, 0.50], [7.6, 20.9, 0.72], [16.2, 20.8, 0.9]];
const ERASER = {
  name: 'Eraser',
  story: 'The mark becomes crumbs. Point at it and it tips onto its corner. Click and it rubs back and forth: each pass lifts the scribble lighter, crumbs roll off at the ends, and its rubbing end goes grey with what it took. Click again and it is simply put back.',
  shots: `rest      an eraser standing on a graphite scribble
hover     tips onto its corner, ready                                       OPEN
press     the corner squashes onto the scribble                             PRESS
click     rubs back and forth, three passes: the scribble lighter each       TURN × 2
          pass, crumbs roll off at the ends, its end goes grey (one gesture)
selected  clean page, grey crumbs, the eraser's end grey
unselect  put back in one quiet move: crumbs and grey fade, scribble returns HOME`,
  values: { lift: 0, corner: 0, press: 1, rub: 0, brush: 0 },
  draw(g, v) {
    const page = 'M4 12.6H20A2 2 0 0 1 22 14.6V20.2A2 2 0 0 1 20 22.2H4A2 2 0 0 1 2 20.2V14.6A2 2 0 0 1 4 12.6Z';
    paper(g, page); pen(g, 11, page, { closed: true });
    const k = clamp(v.rub), gone = clamp(k * 1.05) * (1 - v.brush);
    if (gone < 0.98) { g.save(); g.globalAlpha = 1 - gone; graphite(g, 12, SCRIB); g.restore(); }
    // crumbs: graphite caught in rubber, rolled off at the ends of the passes; brushed back, they return to the line
    CRUMBS.forEach(([x, y, due], i) => {
      const s = clamp((k - due) * 6) * (1 - v.brush); if (s < 0.03) return;
      const home = [11 + (x - 11) * (1 - s), 17.6 + (y - 17.6) * s];
      g.save(); g.globalAlpha = s; g.translate(home[0] * U, home[1] * U); g.rotate(i * 1.3 + s * 2);
      g.fillStyle = '#8f8d88'; g.beginPath(); g.ellipse(0, 0, 5.5, 3.6, 0, 0, 7); g.fill(); g.restore();
    });
    // back and forth: three passes over the scribble, slowing into each turn as a hand does
    const x = mix(11.4 + Math.cos(k * Math.PI * 3) * 4.4, 15.8, v.brush);   // it starts at the scribble's end, passes over it three times
    lifted(g, x, 12, 7, v.lift);
    g.save(); g.translate(x * U, (18.4 - v.lift * 1.2) * U); g.rotate((8 + v.corner * 12 + Math.sin(k * Math.PI * 3) * 7) * Math.PI / 180); g.scale(1 + (1 - v.press) * 0.6, v.press);
    const block = 'M-2.6-11.2H2.6A1.4 1.4 0 0 1 4-9.8V-1.4A1.4 1.4 0 0 1 2.6 0H-2.6A1.4 1.4 0 0 1 -4-1.4V-9.8A1.4 1.4 0 0 1 -2.6-11.2Z';
    paper(g, block);
    hatch(g, 20, 'M-4-9.8A1.4 1.4 0 0 1 -2.6-11.2H2.6A1.4 1.4 0 0 1 4-9.8V-5.2H-4Z', { gap: 9 });
    const dirt = clamp(k * 1.2) * (1 - v.brush);
    if (dirt > 0.03) hatch(g, 60, 'M-4-2.2H4V-1.4A1.4 1.4 0 0 1 2.6 0H-2.6A1.4 1.4 0 0 1 -4-1.4Z', { gap: 6, colour: GRAPHITE, alpha: 0.75 * dirt, w: 4 });
    pen(g, 13, block, { closed: true }); pen(g, 14, 'M-4-5.2H4');
    g.restore();
  },
  act(v, to, now, r) {
    if (now) { const t = { rest: [0, 0, 1, 0], hover: [0, 1, 1, 0], press: [0, 1, .9, 0], on: [0, 0, 1, 1] }[to]; v.lift.jump(t[0]); v.corner.jump(t[1]); v.press.jump(t[2]); v.rub.jump(t[3]); v.brush.jump(0); return; }
    // putting it back is one quiet move: crumbs and grey fade, the scribble returns, the eraser goes to its place
    const sweepBack = () => { if (v.rub.get() < 0.01) return; v.brush.to(1, HOME); later(r, HOME * 1000, () => { v.rub.jump(0); v.brush.jump(0); }); };
    if (to === 'rest') { v.lift.to(0, HOME); v.corner.to(0, HOME); v.press.to(1, HOME); sweepBack(); return; }
    if (to === 'hover') { if (v.rub.get() > 0.01) { sweepBack(); return; } v.corner.to(1, OPEN, 0.3); v.press.to(1, PRESS); return; }
    if (to === 'press') { v.press.to(0.9, PRESS); return; }
    if (to === 'on') { if (v.rub.get() > 0.99) return; v.brush.jump(0); v.press.jump(1); v.corner.jump(0); v.rub.to(1, TURN * 2, 0); }
  },
};
ICONS.push(ERASER);
