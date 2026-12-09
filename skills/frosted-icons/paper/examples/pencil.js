/* ═════════════════════════════════════════════════════════════════════════════════════════════════════════════════
 * PENCIL: writing spends the pencil (paper-icons-storyboards.md)
 *   invariant  the graphite: what the line gains, the pencil loses. Its body shortens by what is written and its
 *              sharp point wears blunt.
 *   hover      it is sharpened: two curls of shaving peel off the cone and fall; the point gets keen.
 *   press      the tip lands: a speck of graphite where it touches.
 *   click      it writes; the tip drags along the line, the pencil wears down as the line grows.
 *   selected   a shorter, blunter pencil at the end of its line.
 *   unselect   it turns end over end and its own eraser rubs the line away; then it is a fresh pencil again.
 * ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════ */
const LINE1 = 'M4.6 17.8C5.8 15.6 7 15.6 7.8 17.4S10 19.4 11.4 17.4 13.6 15.8 14.6 17.4';
const PENCIL = {
  name: 'Pencil',
  story: 'Writing spends the pencil. Point at it and it is sharpened: shavings curl off and the point gets keen. Click and it writes; as the line grows the pencil wears down, shorter and blunter by what it wrote. Click again and it is simply put back: the line fades as the pencil returns.',
  shots: `rest      a long sharp pencil, tip on a blank page
hover     sharpened: two shavings peel off the cone and fall; point keen     TURN
press     tip lands: a graphite speck                                        PRESS
click     writes: the line grows under the tip, the body shortens by          TURN
          what is written, the point wears blunt
selected  shorter, blunter pencil at the end of its line
unselect  put back in one quiet move: the line fades, the pencil returns     HOME`,
  values: { lift: 0, sharpen: 0, press: 1, speck: 0, write: 0, wear: 0, flip: 0, rub: 0, fade: 1 },
  draw(g, v) {
    const page = 'M4 11.8H18A2 2 0 0 1 20 13.8V20A2 2 0 0 1 18 22H4A2 2 0 0 1 2 20V13.8A2 2 0 0 1 4 11.8Z';
    paper(g, page); pen(g, 1, page, { closed: true });
    const shown = v.rub > 0 ? 1 - v.rub : v.write;
    if (shown > 0.03) { g.save(); g.globalAlpha = v.fade; graphite(g, 2, LINE1, v.fade < 1 ? 1 : shown); g.restore(); }
    const at = along(LINE1, v.rub > 0 ? 1 - v.rub : v.write);
    if (v.speck > 0.02 && v.write < 0.05) { g.save(); g.globalAlpha = v.speck; g.fillStyle = GRAPHITE; g.beginPath(); g.arc(at.x * U, at.y * U, 4.5, 0, 7); g.fill(); g.restore(); }
    // the pencil: tip at 0, its back end at len; writing wears it shorter and blunter
    const len = 16.2 - v.wear * 3.4, cone = 3.6 - v.wear * 0.5, b = mix(0.18, 0.75, v.wear) * (1 - v.sharpen * 0.7);
    const ax = v.flip * len;                                         // which end touches the page
    const ang = (-42 + v.flip * 180) * Math.PI / 180;
    lifted(g, at.x + 4, at.y - 4, 8, v.lift);
    g.save(); g.translate(at.x * U, (at.y - v.lift * 1.2) * U); g.rotate(ang); g.translate(-ax * U, 0); g.scale(v.press, 1);
    const fer = len - 3.6, body = `M${cone} -1.9H${fer}V1.9H${cone}Z`;
    paper(g, `M0 ${-b}L${cone} -1.9H${len - 1.6}A1.6 1.9 0 0 1 ${len - 1.6} 1.9H${cone}L0 ${b}Z`);
    hatch(g, 10, body, { gap: 9 });
    pen(g, 3, `M0 ${-b}L${cone} -1.9H${len - 1.6}A1.6 1.9 0 0 1 ${len - 1.6} 1.9H${cone}L0 ${b}Z`, { closed: true });
    pen(g, 4, `M${cone} -1.9V1.9`); pen(g, 5, `M${fer} -1.9V1.9`, { w: 8 }); pen(g, 6, `M${fer + 1.2} -1.9V1.9`, { w: 8 });
    g.save(); g.scale(U, U); g.fillStyle = GRAPHITE; g.fill(new Path2D(`M0 ${-b}L1.5 -.95V.95L0 ${b}Z`)); g.restore();
    g.restore();
    // shavings, curling off the cone and falling away
    if (v.sharpen > 0.02 && v.sharpen < 0.999) for (const [i, ox] of [[0, -0.6], [1, 0.8]]) {
      const t = clamp(v.sharpen * 1.3 - i * 0.25);
      if (t <= 0.03 || t >= 1) continue;
      const x = at.x + 2.6 + ox + t * 0.8, y = at.y - 2.4 + t * 4.2;
      g.save(); g.globalAlpha = 1 - t * 0.7; g.translate(x * U, y * U); g.rotate(t * 2.2 + i);
      hand(70 + i, { layer: 'fill', width: 14, colour: TINT, alpha: 0.7 }).draw(g, pts('M0 0C.8-1 2.2-1.1 2.6 0'));
      pen(g, 7 + i, 'M0 0C.8-1 2.2-1.1 2.6 0', { w: 6 });   // a curl of painted wood
      g.restore();
    }
  },
  act(v, to, now, r) {
    if (now) { const t = { rest: [0, 0, 1, 0, 0, 0], hover: [0, 0.6, 1, 0, 0, 0], press: [0, 0, .97, 1, 0, 0], on: [0, 0, 1, 0, 1, 1] }[to]; v.lift.jump(t[0]); v.sharpen.jump(t[1]); v.press.jump(t[2]); v.speck.jump(t[3]); v.write.jump(t[4]); v.wear.jump(t[5]); v.flip.jump(0); v.rub.jump(0); return; }
    // one gesture per state: unwriting is the pencil going back along its line, taking it up as it goes
    // putting it back is one quiet move: the line fades as the pencil returns, quickly, nothing replayed
    const unwrite = () => { if (v.write.get() < 0.01) return false; v.fade.to(0, HOME); v.write.to(0, HOME); v.wear.to(0, HOME); later(r, HOME * 1000, () => v.fade.jump(1)); return true; };
    if (to === 'rest') { v.press.to(1, HOME); v.speck.jump(0); if (!unwrite()) v.sharpen.jump(0); return; }
    if (to === 'hover') { v.press.to(1, PRESS); v.speck.jump(0); if (unwrite()) return; v.sharpen.jump(0); v.sharpen.to(1, TURN, 0); return; }
    if (to === 'press') { v.press.to(0.97, PRESS); v.speck.to(1, PRESS); return; }
    if (to === 'on') { if (v.write.get() > 0.99) return; v.speck.jump(0); v.press.jump(1); v.write.to(1, TURN, 0); v.wear.to(1, TURN, 0); }
  },
};
ICONS.push(PENCIL);
