// Record one frosted icon at real speed: a real mouse points at it, presses, clicks and leaves.
// usage: NODE_PATH=<dir with playwright>/node_modules node capture.cjs <icon name as on the /icons picker> <outdir>
// env:   ICONS_URL (default http://localhost:5180/icons)   CHROME (a chromium build; default the cached headless shell)
const { chromium } = require('playwright')
const fs = require('fs')
const name = process.argv[2], out = process.argv[3]
const url = process.env.ICONS_URL || 'http://localhost:5180/icons'
const chrome = process.env.CHROME || process.env.HOME + '/Library/Caches/ms-playwright/chromium_headless_shell-1243/chrome-headless-shell-mac-arm64/chrome-headless-shell'
;(async () => {
  const browser = await chromium.launch(fs.existsSync(chrome) ? { executablePath: chrome } : {})
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2, recordVideo: { dir: out, size: { width: 1280, height: 900 } } })
  const page = await ctx.newPage()
  const t0 = Date.now() // the video starts with the page
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  await page.goto(url)
  await page.waitForTimeout(800)
  const sec = page.locator('section', { hasText: 'The acts' })
  await sec.locator('[aria-label=Icon] button', { hasText: new RegExp('^' + name + '$', 'i') }).click()
  const icon = sec.locator('button[aria-pressed] svg')
  await icon.scrollIntoViewIfNeeded()
  const b = await icon.boundingBox()
  const cx = b.x + b.width / 2, cy = b.y + b.height / 2
  await page.mouse.move(cx - 300, cy)
  await page.waitForTimeout(400)
  // the same script every time, so sheets compare. Every state the meaning packet names is visited:
  // hover 700 ms · press 400 · release (the click) and hold selected 900 · click again (unselect) 700 · leave 600
  const at = {}
  at.hover = (Date.now() - t0) / 1000
  await page.mouse.move(cx, cy, { steps: 4 }); await page.waitForTimeout(700)
  at.press = (Date.now() - t0) / 1000
  await page.mouse.down(); await page.waitForTimeout(400)
  at.click = (Date.now() - t0) / 1000
  await page.mouse.up(); await page.waitForTimeout(900)
  at.unselect = (Date.now() - t0) / 1000
  await page.mouse.down(); await page.waitForTimeout(80); await page.mouse.up(); await page.waitForTimeout(620)
  at.leave = (Date.now() - t0) / 1000
  await page.mouse.move(cx - 300, cy, { steps: 4 }); await page.waitForTimeout(600)
  at.end = (Date.now() - t0) / 1000 // the video ends here: times are read back from the end, which is exact
  const clip = { x: b.x - 30, y: b.y - 30, w: b.width + 60, h: b.height + 60 }
  await ctx.close(); await browser.close()
  fs.writeFileSync(out + '/meta.json', JSON.stringify({ clip, at, errors }, null, 1))
  if (errors.length) console.error('page errors:', errors)
})()
