// Cut the subject out of a busy photo with brush strokes, using MediaPipe's interactive segmenter (Apache-2.0),
// loaded from a CDN the first time it is used (about 30 MB, then cached by the browser). The cut subject is laid on a
// flat ground, so the kit's own keying (the photo's largest even colour) removes that ground as a plain background.
// The kit itself is unchanged.

const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.3';
const MODEL = 'https://storage.googleapis.com/mediapipe-models/interactive_segmenter_v2/magic_touch/int8/1/interactive_segmentation.task';
let ready = null;

/** Loads the segmenter once; later calls share the same promise. */
export function loadSegmenter() {
  ready ??= (async () => {
    const v = await import(/* @vite-ignore */ `${MP}/vision_bundle.mjs`);
    const files = await v.FilesetResolver.forVisionTasks(`${MP}/wasm`);
    return v.InteractiveSegmenter.createFromModelPath(files, MODEL);
  })();
  ready.catch(() => { ready = null; });
  return ready;
}

const POSITIVE = 1, NEGATIVE = 2;
let lastImage = null;

/**
 * strokes: [{ keep: true|false, points: [{ x, y }] }] in the image's own 0..1 coordinates.
 * Returns the mask as { w, h, a: Float32Array } (1 = subject).
 */
export async function segment(image, strokes) {
  const seg = await loadSegmenter();
  if (lastImage !== image) { seg.setImage(image); lastImage = image; }
  const mask = seg.segment(strokes.map((s) => ({ brushMode: s.keep ? POSITIVE : NEGATIVE, point: s.points, isCompleted: true })));
  let a; try { a = mask.getAsFloat32Array(); } catch { a = Float32Array.from(mask.getAsUint8Array(), (x) => x / 255); }
  const out = { w: mask.width, h: mask.height, a: Float32Array.from(a) }; mask.close?.();
  return out;
}

/** The subject over a flat ground, as a loaded <img> the kit can print. ground: '#rrggbb'. */
export async function composite(image, mask, ground) {
  const iw = image.naturalWidth, ih = image.naturalHeight, c = document.createElement('canvas'); c.width = iw; c.height = ih;
  const g = c.getContext('2d', { willReadFrequently: true });
  // the mask, softened a touch so the edge doesn't alias
  const m = document.createElement('canvas'); m.width = mask.w; m.height = mask.h; const mg = m.getContext('2d'), md = mg.createImageData(mask.w, mask.h);
  for (let i = 0; i < mask.a.length; i++) { md.data[i * 4 + 3] = Math.round(Math.min(1, Math.max(0, (mask.a[i] - 0.3) / 0.4)) * 255); }
  mg.putImageData(md, 0, 0);
  g.fillStyle = ground; g.fillRect(0, 0, iw, ih);
  const s = document.createElement('canvas'); s.width = iw; s.height = ih; const sg = s.getContext('2d');
  sg.filter = `blur(${Math.max(0.6, iw / 900)}px)`; sg.drawImage(m, 0, 0, iw, ih); sg.filter = 'none';
  sg.globalCompositeOperation = 'source-in'; sg.drawImage(image, 0, 0);
  g.drawImage(s, 0, 0);
  const url = URL.createObjectURL(await new Promise((ok) => c.toBlob(ok, 'image/png')));
  const im = new Image(); im.src = url; await im.decode(); return im;
}

/** How light the subject is under the mask (0..1): a light subject goes on a dark ground, a dark one on paper. */
export function subjectLight(image, mask) {
  const c = document.createElement('canvas'); c.width = mask.w; c.height = mask.h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(image, 0, 0, mask.w, mask.h);
  const d = g.getImageData(0, 0, mask.w, mask.h).data; let s = 0, n = 0;
  for (let i = 0; i < mask.a.length; i++) if (mask.a[i] > 0.5) { s += (0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2]) / 255; n++; }
  return n ? s / n : 0.5;
}
