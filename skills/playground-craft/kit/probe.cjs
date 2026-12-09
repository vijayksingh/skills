#!/usr/bin/env node
// Clicks every control in a playground and measures how much the artefact changed. Prints one line per control:
// NONE (nothing changed), tiny, or ok, with two numbers, and the playground's own caption if it shows one.
//
//   node probe.cjs <url> --canvas <selector> --open <tool buttons> --option <choices in an open panel>
//                  [--strip <range strips>] [--caption <selector>] [--close Escape] [--wait 900]
//
// tone: mean change after a blur (ignores random paper texture, misses patterns that move without changing tone).
// flipped: share of pixels that crossed between ink and paper (catches moved patterns, ignores small noise).
// A baseline (re-applying the option that is already chosen) is measured first, so texture is not read as change.
// Needs Playwright: set PLAYWRIGHT to its path if it is not installed where Node can find it.

const args = process.argv.slice(2), url = args[0], opt = (k, d) => { const i = args.indexOf(`--${k}`); return i > 0 ? args[i + 1] : d; };
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const CANVAS = opt('canvas', 'canvas'), OPEN = opt('open'), OPTION = opt('option'), STRIP = opt('strip'), CAPTION = opt('caption'), WAIT = +opt('wait', 900);

(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = []; p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(url); await p.waitForTimeout(+opt('settle', 3000));
  const snap = () => p.evaluate((sel) => {
    const c = document.querySelector(sel), W = c.width, H = c.height, full = c.getContext('2d').getImageData(0, 0, W, H).data, grey = new Uint8Array(W * H);
    for (let i = 0; i < grey.length; i++) grey[i] = full[i * 4] * 0.3 + full[i * 4 + 1] * 0.59 + full[i * 4 + 2] * 0.11;
    const t = document.createElement('canvas'); t.width = W; t.height = H; const tg = t.getContext('2d'); tg.filter = 'blur(6px)'; tg.drawImage(c, 0, 0);
    const s = document.createElement('canvas'); s.width = 20; s.height = 28; s.getContext('2d').drawImage(t, 0, 0, 20, 28);
    return { grey: Array.from(grey), tone: Array.from(s.getContext('2d').getImageData(0, 0, 20, 28).data) };
  }, CANVAS);
  const diff = (a, z) => { let t = 0; for (let i = 0; i < a.tone.length; i += 4) t += (Math.abs(a.tone[i] - z.tone[i]) + Math.abs(a.tone[i + 1] - z.tone[i + 1]) + Math.abs(a.tone[i + 2] - z.tone[i + 2])) / 3;
    let f = 0; for (let i = 0; i < a.grey.length; i++) if (Math.abs(a.grey[i] - z.grey[i]) > 70) f++; return { tone: +(t / (a.tone.length / 4)).toFixed(2), flipped: +(f / a.grey.length * 100).toFixed(2) }; };
  const caption = () => (CAPTION ? p.evaluate((s) => document.querySelector(s)?.textContent?.trim() || '', CAPTION) : '');
  const rows = [], record = async (what, before) => { await p.waitForTimeout(WAIT); rows.push({ what, ...diff(before, await snap()), caption: await caption() }); };

  const tools = await p.locator(OPEN).count();
  for (let t = 0; t < tools; t++) {
    const tool = p.locator(OPEN).nth(t), name = ((await tool.getAttribute('aria-label')) || (await tool.innerText()) || `tool ${t}`).trim();
    let before = await snap(); await tool.click(); await p.waitForTimeout(500);
    const n = OPTION ? await p.locator(OPTION).count() : 0;
    if (!n && !(STRIP && await p.locator(STRIP).count())) { await record(`${name} (button)`, before); await p.keyboard.press(opt('close', 'Escape')); continue; }
    if (t === 0 && n) { const chosen = p.locator(`${OPTION}[aria-pressed="true"]`); if (await chosen.count()) { before = await snap(); await chosen.first().click(); await record('baseline (same choice again)', before); } }
    for (let i = 0; i < n; i++) { const o = p.locator(OPTION).nth(i), label = (await o.innerText()).trim().split('\n')[0]; before = await snap(); await o.click(); await record(`${name} · ${label}`, before); }
    const s = STRIP ? await p.locator(STRIP).count() : 0;
    for (let i = 0; i < s; i++) { const box = await p.locator(STRIP).nth(i).boundingBox(); if (!box) continue;
      for (const [end, f] of [['left', 0.03], ['right', 0.97]]) { before = await snap(); await p.mouse.click(box.x + box.width * f, box.y + box.height / 2); await record(`${name} · strip ${i + 1} ${end}`, before); } }
    await p.keyboard.press(opt('close', 'Escape')); await p.waitForTimeout(300);
  }
  for (const r of rows) { const none = r.tone < 0.3 && r.flipped < 0.5, tiny = r.tone < 1 && r.flipped < 2;
    console.log(`${none ? 'NONE' : tiny ? 'tiny' : 'ok  '}  ${r.what.padEnd(40)} tone ${String(r.tone).padEnd(6)} flipped ${String(r.flipped).padEnd(6)}%${r.caption ? `  » ${r.caption}` : ''}`); }
  if (errors.length) console.log('page errors:', errors);
  await b.close();
})();
