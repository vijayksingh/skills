#!/usr/bin/env node
// Records a demo page from assets/demos/<name>/index.html into an animated
// WebP (assets/<name>.webp) and a still poster (assets/<name>.png).
//
//   node scripts/record-demo.mjs <name> [--fps 25]
//
// Needs Node 22+ (built-in WebSocket), Google Chrome or Chromium, and
// img2webp (brew install webp). The page must call play() from
// assets/demos/_shared/demo.js; frames are rendered by calling
// window.demo.render(t), so the recording is exact and never drops frames.

import { createServer } from "node:http";
import { spawn, execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync, statSync, existsSync } from "node:fs";
import { join, extname, resolve } from "node:path";
import { tmpdir } from "node:os";

const root = resolve(import.meta.dirname, "..");
const args = process.argv.slice(2);
const name = args[0];
const fps = Number(args[args.indexOf("--fps") + 1] || 25) || 25;
if (!name || !existsSync(join(root, "assets/demos", name, "index.html"))) {
  console.error("usage: node scripts/record-demo.mjs <name>   (assets/demos/<name>/index.html)");
  process.exit(1);
}

const CHROME = [
  process.env.CHROME,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((p) => p && existsSync(p));
if (!CHROME) throw new Error("Chrome not found; set CHROME=/path/to/chrome");

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".webp": "image/webp", ".gif": "image/gif" };
const server = createServer((req, res) => {
  const path = join(root, decodeURIComponent(new URL(req.url, "http://x").pathname));
  if (!path.startsWith(root) || !existsSync(path) || statSync(path).isDirectory()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { "content-type": TYPES[extname(path)] || "application/octet-stream" }).end(readFileSync(path));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const port = server.address().port;

const profile = mkdtempSync(join(tmpdir(), "record-demo-"));
const chrome = spawn(CHROME, [
  "--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`,
  "--hide-scrollbars", "--force-color-profile=srgb", "--font-render-hinting=none", "about:blank",
]);
const wsUrl = await new Promise((ok, fail) => {
  let buf = "";
  chrome.stderr.on("data", (d) => { buf += d; const m = buf.match(/ws:\/\/[^\s]+/); if (m) ok(m[0]); });
  chrome.on("exit", () => fail(new Error("Chrome exited:\n" + buf)));
});

const ws = new WebSocket(wsUrl);
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let nextId = 0;
const pending = new Map();
ws.addEventListener("message", (e) => {
  const msg = JSON.parse(e.data);
  if (msg.id && pending.has(msg.id)) {
    const { ok, fail } = pending.get(msg.id); pending.delete(msg.id);
    msg.error ? fail(new Error(JSON.stringify(msg.error))) : ok(msg.result);
  }
});
const send = (method, params = {}, sessionId) => new Promise((ok, fail) => {
  const id = ++nextId; pending.set(id, { ok, fail });
  ws.send(JSON.stringify({ id, method, params, sessionId }));
});

try {
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  const cdp = (m, p) => send(m, p, sessionId);
  await cdp("Emulation.setDeviceMetricsOverride", { width: 1200, height: 675, deviceScaleFactor: 1, mobile: false });
  await cdp("Page.enable");
  await cdp("Page.navigate", { url: `http://127.0.0.1:${port}/assets/demos/${name}/index.html?record` });
  const evaluate = async (expression) => {
    const r = await cdp("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  for (let i = 0; i < 100 && !(await evaluate("!!window.demo && document.fonts.status === 'loaded'")); i++) await new Promise((r) => setTimeout(r, 50));
  const { duration, poster } = await evaluate("({ duration: demo.duration, poster: demo.poster ?? 0 })");

  const frames = mkdtempSync(join(tmpdir(), `frames-${name}-`));
  const shoot = async (t, file) => {
    await evaluate(`demo.render(${t}); new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))`);
    const { data } = await cdp("Page.captureScreenshot", { format: "png" });
    writeFileSync(file, Buffer.from(data, "base64"));
  };
  const step = 1000 / fps, files = [];
  for (let t = 0, i = 0; t < duration; t += step, i++) {
    const f = join(frames, `f${String(i).padStart(4, "0")}.png`);
    await shoot(t, f); files.push(f);
  }
  mkdirSync(join(root, "assets"), { recursive: true });
  await shoot(poster, join(root, "assets", `${name}.png`));

  const out = join(root, "assets", `${name}.webp`);
  execFileSync("img2webp", ["-loop", "0", "-min_size", "-lossy", "-q", "80", "-m", "6", "-d", String(Math.round(step)), ...files, "-o", out], { stdio: "ignore" });
  const mb = statSync(out).size / 1e6;
  console.log(`${out}  ${files.length} frames  ${(duration / 1000).toFixed(1)}s  ${mb.toFixed(2)} MB`);
  if (mb > 3) console.warn("warning: over 3 MB");
  // CONTACT=<file.png> writes a sheet of every 8th frame for review.
  if (process.env.CONTACT) {
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-pattern_type", "glob", "-i", join(frames, "f*.png"),
      "-vf", "select='not(mod(n\\,8))',scale=600:-1,tile=2x12", "-frames:v", "1", process.env.CONTACT]);
  }
  rmSync(frames, { recursive: true, force: true });
} finally {
  ws.close(); server.close();
  await new Promise((r) => { chrome.once("exit", r); chrome.kill(); });
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
}
