#!/usr/bin/env node
// How a playground spends the screen: the hero's share and each control area's share, at each device size.
// A control earns its space by how often it is used; this shows what it is costing.
//
//   node measure.cjs <url> --hero <selector> [--part name=<selector> ...] [--control name=<selector> ...]
//                    [--sizes 390x844,844x390,820x1180,1180x820,1440x900] [--settle 2000]
//
// --control: an often-touched control (undo, next). Its size and place against the hero are printed, flagged
//   SMALL under 44 px, FAR more than 64 px from the hero's edge, CORNER when it sits along the hero's edge more than
//   two thirds of the way from that edge's middle (the hand is over the hero's middle, not its corners).
// Phones are opened as phones (touch, mobile viewport) so the page lays out as it would there.
//
// Needs Playwright: set PLAYWRIGHT to its path if Node can't find it.

const args = process.argv.slice(2), url = args[0];
const all = (k) => args.flatMap((a, i) => (a === `--${k}` ? [args[i + 1]] : []));
const one = (k, d) => all(k)[0] ?? d;
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const parts = [['hero', one('hero', 'canvas')], ...all('part').map((p) => p.split('=') )];
const controls = all('control').map((p) => p.split('='));
const sizes = one('sizes', '390x844,844x390,820x1180,1180x820,1440x900').split(',').map((s) => s.split('x').map(Number));

(async () => {
  const b = await chromium.launch();
  for (const [w, h] of sizes) {
    const phone = Math.min(w, h) < 500, p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: phone || Math.min(w, h) < 1000, isMobile: phone });
    await p.goto(url); await p.waitForTimeout(+one('settle', 2000));
    const shares = await p.evaluate((ps) => ps.map(([name, sel]) => {
      const els = [...document.querySelectorAll(sel)];
      const a = els.reduce((t, e) => { const r = e.getBoundingClientRect(); return t + Math.max(0, r.width) * Math.max(0, r.height); }, 0);
      return [name, a / (innerWidth * innerHeight)];
    }), parts);
    console.log(`${w}×${h}: ` + shares.map(([n, s]) => `${n} ${Math.round(s * 100)}%`).join(' · '));
    const reach = await p.evaluate(([hero, cs]) => {
      const H = document.querySelector(hero)?.getBoundingClientRect();
      return cs.map(([name, sel]) => {
        const e = document.querySelector(sel);
        if (!e || !H) return `${name}: not found`;
        const r = e.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const gaps = { left: H.left - r.right, right: r.left - H.right, top: H.top - r.bottom, bottom: r.top - H.bottom };
        const [edge, gap] = Object.entries(gaps).sort((a, z) => z[1] - a[1])[0];
        const along = edge === 'left' || edge === 'right' ? Math.abs(cy - (H.top + H.height / 2)) / (H.height / 2) : Math.abs(cx - (H.left + H.width / 2)) / (H.width / 2);
        const flags = [Math.min(r.width, r.height) < 44 && 'SMALL', gap > 64 && 'FAR', along > 2 / 3 && 'CORNER'].filter(Boolean);
        return `${name} ${Math.round(r.width)}×${Math.round(r.height)} px, ${edge} of the hero ${Math.max(0, Math.round(gap))} px away, ` +
          `${Math.round(along * 100)}% from that edge's middle${flags.length ? '  ' + flags.join(' ') : ''}`;
      });
    }, [one('hero', 'canvas'), controls]);
    for (const line of reach) console.log('  ' + line);
    await p.close();
  }
  await b.close();
})();
