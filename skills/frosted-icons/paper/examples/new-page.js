/* ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
 * NEW PAGE: the written page is turned, and the notebook opens to a fresh one
 *   invariant  the binding: the page turns about the spine, it never leaves the book.
 *   hover      its bottom corner lifts and the page bows a little. press: held by the corner.
 *   click      the page bends and travels over the spine, its blank back showing as it passes; it settles on the left
 *              and the new right-hand page is fresh: a plus is drawn on it.
 *   unselect   the page is turned back.
 * ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════ */
const SPINE = 12;
const LEFT = 'M12 6.2C9.6 5.2 6.2 5 3 5.6V19.4C6.2 18.8 9.6 19 12 20Z';
const RIGHT = 'M12 6.2C14.4 5.2 17.8 5 21 5.6V19.4C17.8 18.8 14.4 19 12 20Z';
const NEWPAGE = {
  name: 'New page',
  story: 'New page turns the written page. Point at it and the page’s corner lifts. Click and the page bends over the spine, its blank back showing as it passes, and settles on the left; as it uncovers the fresh page, a plus is written on it, in the same move. Click again and the page is turned back.',
  shots: `rest      an open notebook, the right-hand page written
hover     the corner lifts, the page bows                                   OPEN
press     held by the corner                                                PRESS
click     the page bends over the spine, back showing, settles left;         TURN
          the plus is written on the fresh page as the turn uncovers it
selected  a fresh spread with its plus
unselect  the page turns back                                               TURN`,
  values: { turn: 0, plus: 0 },
  draw(g, v) {
    // the spread under everything: last spread's left page, and the fresh page waiting on the right
    paper(g, LEFT); pen(g, 31, LEFT, { closed: true });
    graphite(g, 41, 'M5 9.4C7 9 9 9 10.6 9.6'); graphite(g, 42, 'M5 12.4C7 12 9 12 10.6 12.6');
    paper(g, RIGHT); pen(g, 32, RIGHT, { closed: true });
    const pl = clamp((v.turn - 0.45) / 0.55);                        // the plus is written as the page uncovers it: part of the turn
    if (pl > 0.03) { pen(g, 33, 'M16.4 10.2V15.2', { upto: clamp(pl * 2) }); if (pl > 0.52) pen(g, 34, 'M13.9 12.7H18.9', { upto: clamp(pl * 2 - 1) }); }
    pen(g, 35, 'M12 6.2V20', { w: 8 });                              // the spine
    // the turning page: about the spine; its free edge rises as it bends, its back blank and shaded
    const t = clamp(v.turn), c = Math.cos(Math.PI * t), rise = Math.sin(Math.PI * t);
    if (t > 0.995) {                                                   // landed on the left: its blank back covers the old page
      paper(g, LEFT); hatch(g, 37, LEFT, { gap: 12, alpha: 0.35 }); pen(g, 36, LEFT, { closed: true }); return;
    }
    g.save(); g.translate(SPINE * U, 0); g.transform(c, -rise * 0.16, 0, 1, 0, -rise * 0.6 * U); g.translate(-SPINE * U, 0);
    paper(g, RIGHT);
    if (c > 0) { graphite(g, 43, 'M13.4 9.6C15 9 17 9 19 9.4'); graphite(g, 44, 'M13.4 12.6C15 12 17 12 19 12.4'); graphite(g, 45, 'M13.4 15.6C15 15 16.4 15 17.6 15.3'); }
    else hatch(g, 37, RIGHT, { gap: 12, alpha: 0.35 });
    pen(g, 36, RIGHT, { closed: true });
    g.restore();
  },
  act(v, to, now, r) {
    if (now) { const t = { rest: [0, 0], hover: [0.07, 0], press: [0.1, 0], on: [1, 0] }[to]; v.turn.jump(t[0]); v.plus.jump(t[1]); return; }
    const back = () => { if (v.turn.get() > 0.5) { v.turn.to(0, TURN, 0); return true; } return false; };
    if (to === 'rest') { if (!back()) v.turn.to(0, HOME); return; }
    if (to === 'hover') { if (back()) return; v.turn.to(0.07, OPEN, 0.3); return; }
    if (to === 'press') { v.turn.to(0.1, PRESS); return; }
    if (to === 'on') { if (v.turn.get() > 0.99) return; v.turn.to(1, TURN, 0); }
  },
};
ICONS.push(NEWPAGE);
