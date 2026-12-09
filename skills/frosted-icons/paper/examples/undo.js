/* ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
 * UNDO: the last stroke is pulled back up into the arrow
 *   invariant  the stroke's length: the page loses exactly what the arrow gains.
 *   hover      the line's end lifts off the paper, curling up; the arrow tenses back.
 *   click      the arrow pulls: the line peels up from its end (a curl of ink rising where it leaves the page) and is
 *              reeled in; the arrow's shaft lengthens by what the page loses.
 *   selected   a clean page under a long arrow.
 *   unselect   redo: the arrow pays the stroke back out; it lies down on the page again.
 * ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════ */
const LINE3 = 'M5.4 17.6c1.3-2 2.6-2 3.4 0s2.3 2 3.4 0 2.3-2 3.4 0';
const SHAFT = 'M5.4 6H12.4A5.6 5.6 0 0 1 18 11.6V17.6';      // from the head round to the tail, which can reach down to the line
const UNDO = {
  name: 'Undo',
  story: 'The last stroke is pulled back up into the arrow. Point at it and the line’s end lifts off the paper. Click and the line peels up from its end and is reeled in, and the arrow grows by exactly what the page loses. Click again and the arrow pays it back out onto the page.',
  shots: `rest      a short hooked arrow over a page with a line
hover     the line's end curls up off the paper                             OPEN
press     it curls a little higher                                          PRESS
click     one move: the arrow leans back and reels; the line peels up from  TURN
          its end, the shaft grows by what the page loses
selected  clean page, long arrow
unselect  the arrow pays the stroke out; it lies back down                  TURN`,
  values: { lift: 0, tense: 0, peel: 0 },
  draw(g, v) {
    const page = 'M4.5 10.6H19.5A2 2 0 0 1 21.5 12.6V19.8A2 2 0 0 1 19.5 21.8H4.5A2 2 0 0 1 2.5 19.8V12.6A2 2 0 0 1 4.5 10.6Z';
    paper(g, page); pen(g, 21, page, { closed: true });
    const p = clamp(v.peel), keep = 1 - p;
    if (keep > 0.08) graphite(g, 22, LINE3, keep);
    // where the ink leaves the page: a curl rising off it, bigger while the line is lifting
    const q = along(LINE3, keep), curl = Math.max(v.lift * 0.8, Math.sin(Math.PI * p)) * (keep > 0.08 ? 1 : 0);
    if (curl > 0.05) {
      g.save(); g.translate(q.x * U, q.y * U); g.rotate(q.a);
      hand(26, { layer: 'detail', width: 9, colour: GRAPHITE, alpha: 0.8 }).draw(g, [[0, 0], [6 * curl, -8 * curl], [9 * curl, -18 * curl], [5 * curl, -26 * curl]]);
      g.restore();
    }
    // the arrow: its shaft is as long as what it has taken in
    const shaft = 0.66 + 0.34 * p;                                  // at rest a hooked arrow; it grows down to the page as it reels the line in
    const pull = v.tense + Math.sin(Math.PI * p) * 1.6;               // it leans back while it reels, in the same move
    g.save(); g.translate(5.4 * U, 6 * U); g.rotate(-pull * 0.12); g.translate(-5.4 * U, -6 * U);
    hand(23, { layer: 'fill', width: 30, colour: TINT, alpha: 0.5 }).draw(g, pts(SHAFT), shaft);
    pen(g, 24, SHAFT, { upto: shaft });
    pen(g, 25, 'M8.8 2.6L5.4 6 8.8 9.4');
    g.restore();
  },
  act(v, to, now, r) {
    if (now) { const t = { rest: [0, 0, 0], hover: [1, 0, 0], press: [1.25, 0, 0], on: [0, 0, 1] }[to]; v.lift.jump(t[0]); v.tense.jump(t[1]); v.peel.jump(t[2]); return; }
    if (to === 'rest') { v.lift.to(0, HOME); v.tense.to(0, HOME); if (v.peel.get() > 0.01) v.peel.to(0, TURN, 0); return; }
    if (to === 'hover') { if (v.peel.get() > 0.01) { v.peel.to(0, TURN, 0); return; } v.lift.to(1, OPEN, 0.25); return; }
    if (to === 'press') { v.lift.to(1.25, PRESS); return; }
    if (to === 'on') { if (v.peel.get() > 0.99) return; v.lift.jump(0); v.peel.to(1, TURN, 0); }
  },
};
ICONS.push(UNDO);
