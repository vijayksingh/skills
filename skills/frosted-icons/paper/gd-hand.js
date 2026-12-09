// glyphdraw's doodle hand (glyphdraw/live/hand.js), bundled as a plain script so these static pages draw figures with the real code. Rebuild: esbuild <that file> --bundle --format=iife --global-name=GDHand
var GDHand = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // glyphdraw/live/hand.js
  var hand_exports = {};
  __export(hand_exports, {
    Stroke: () => Stroke,
    pathLength: () => pathLength,
    rng: () => rng,
    schedule: () => schedule
  });
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = a + 1831565813 >>> 0;
      let t = a;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  var SPEED = { outline: 0.55, guide: 0.7, fill: 1.1, shade: 0.9, detail: 0.45 };
  var PRESS = { outline: 0.62, guide: 0.35, fill: 0.45, shade: 0.4, detail: 0.55 };
  var ACC = 4e-3;
  function resample(P, step) {
    if (P.length < 2) return { pts: P.slice(), L: 0, s: [0] };
    const d = [0];
    for (let i = 1; i < P.length; i++) d.push(d[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const L = d.at(-1);
    if (L < 1e-9) return { pts: [P[0]], L: 0, s: [0] };
    const n = Math.max(2, Math.ceil(L / step) + 1), pts = [], s = [];
    let j = 0;
    for (let k = 0; k < n; k++) {
      const want = L * k / (n - 1);
      while (j < d.length - 2 && d[j + 1] < want) j++;
      const u = (want - d[j]) / (d[j + 1] - d[j] || 1);
      pts.push([P[j][0] + (P[j + 1][0] - P[j][0]) * u, P[j][1] + (P[j + 1][1] - P[j][1]) * u]);
      s.push(want / L);
    }
    return { pts, L, s };
  }
  var Stroke = class {
    /**
     * @param seed    the stroke's own seed: the same seed is the same hand every time
     * @param style   { layer, width, colour, steady (geometry) or loose (objects), amp, dash: [on, off] in units }
     */
    constructor(seed, style) {
      const r = rng(seed * 7919 + 17);
      this.style = { layer: "outline", width: 5, steady: true, amp: 2.5, alpha: 0.95, ...style };
      const waves = this.style.steady ? [1] : [2, 4];
      this.waves = waves.map((f) => ({ f: f * (0.6 + 0.8 * r()), ph: r() * 6.3 }));
      this.pw = [{ f: 2 * (0.6 + 0.8 * r()), ph: r() * 6.3 }, { f: 5 * (0.6 + 0.8 * r()), ph: r() * 6.3 }];
      this.vmax = SPEED[this.style.layer] * (0.85 + 0.3 * r());
      this.base = PRESS[this.style.layer] * (0.9 + 0.2 * r());
    }
    /** How long the hand takes to draw a path of length L (ms): ramps up, cruises, slows into the end. */
    duration(L) {
      const v = this.vmax;
      return L > v * v / ACC ? L / v + v / ACC : 2 * Math.sqrt(L / ACC);
    }
    /** How much of the path is down after t ms (0 to 1), on the same ramp-cruise-ramp profile. */
    progress(L, t) {
      const T = this.duration(L);
      if (t >= T) return 1;
      if (t <= 0) return 0;
      const v = Math.min(this.vmax, Math.sqrt(ACC * L)), ta = v / ACC, da = 0.5 * ACC * ta * ta;
      let d;
      if (t < ta) d = 0.5 * ACC * t * t;
      else if (t < T - ta) d = da + v * (t - ta);
      else {
        const u = T - t;
        d = L - 0.5 * ACC * u * u;
      }
      return Math.min(1, d / L);
    }
    /** Draw the path (page units) as far as `upto` (0 to 1). */
    draw(ctx, path, upto = 1) {
      const { pts, L, s } = resample(path, 3);
      if (pts.length < 2 || upto <= 0) return;
      const st = this.style;
      const amp = st.steady ? Math.min(st.amp, 12e-4 * L, 1.2) : Math.min(st.amp, 6e-3 * L);
      const n = pts.length;
      const off = (u) => {
        let w = 0;
        for (const v of this.waves) w += amp / this.waves.length * Math.sin(2 * Math.PI * v.f * u + v.ph);
        return w * Math.sqrt(Math.sin(Math.PI * u));
      };
      const at = pts.map((p, i) => {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
        const tx = b[0] - a[0], ty = b[1] - a[1], m = Math.hypot(tx, ty) || 1;
        const w = off(s[i]);
        return [p[0] - ty / m * w, p[1] + tx / m * w];
      });
      const press = (u) => {
        const along = u * L;
        const ramp = Math.min(1, along / 25 + 0.35, (L - along) / 40 + 0.45);
        let wob = 0;
        for (const v of this.pw) wob += 0.025 * Math.sin(2 * Math.PI * v.f * u + v.ph);
        return Math.max(0.05, Math.min(1, this.base * ramp + wob));
      };
      ctx.save();
      ctx.strokeStyle = st.colour;
      ctx.globalAlpha = st.alpha;
      ctx.lineCap = "round";
      const dash = st.dash, period = dash ? dash[0] + dash[1] : 0;
      for (let i = 1; i < n && s[i - 1] < upto; i++) {
        if (dash && s[i] * L % period > dash[0]) continue;
        const p = press(s[i]) / this.base;
        ctx.lineWidth = st.width * (0.55 + 0.6 * p * 0.75);
        ctx.beginPath();
        ctx.moveTo(at[i - 1][0], at[i - 1][1]);
        const u = Math.min(1, (upto - s[i - 1]) / (s[i] - s[i - 1] || 1));
        ctx.lineTo(at[i - 1][0] + (at[i][0] - at[i - 1][0]) * u, at[i - 1][1] + (at[i][1] - at[i - 1][1]) * u);
        ctx.stroke();
      }
      ctx.restore();
    }
  };
  function pathLength(P) {
    let L = 0;
    for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
    return L;
  }
  function schedule(items, pause = 110) {
    let t = 0, last = null;
    return items.map(({ stroke, path }) => {
      if (!path.length) return { t0: t, t1: t };
      if (last) t += pause + Math.hypot(path[0][0] - last[0], path[0][1] - last[1]) / 0.9;
      const t0 = t, t1 = t + stroke.duration(pathLength(path));
      t = t1;
      last = path.at(-1);
      return { t0, t1 };
    });
  }
  return __toCommonJS(hand_exports);
})();
