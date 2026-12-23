// Lays a manner over one finished picture: the same pen that draws her on the page, at the size the picture is shown. Called by lay.mjs.
import { canvas, picture, sizeOf } from './gl.js'; import { METAL, HERS, OWN, PERSON, drop, redrawn, show, target } from './manner.js'; import { board } from './scene.js';
const MATTER = { metal: METAL, hers: HERS, own: OWN, person: PERSON };
/** `shown`: how wide it stands on the page, in the page's pixels. `dense`: pixels of the file for one of the page. */
export async function lay(name, manner, { shown, high, head, matter = 'own', dense = 2, shift = 0, swell = 0.1, local = 0, across = 0, person = false, quality = 0.86 }) {
  const t0 = performance.now(), first = await sizeOf(name); if (high !== undefined) shown = (high * first.w) / first.h; const k = first.w / shown, pic = await picture(name, Math.min(16, Math.max(2.5, 3.2 * k)), Math.max(0.8, 1.05 * k)), h = (shown * pic.h) / pic.w, W = Math.round(shown * dense), H = Math.round(h * dense), to = target(W * 2, H * 2), { form } = pic;
  // a dark face has its light against its own darkness, and so has all of whom it belongs to
  const own = person ? Math.min(0.72, Math.max(local, (0.42 - form.faceLight) * 3.2)) : local, small = Math.min(1, Math.max(0, (260 - shown) / 200));
  redrawn([board(pic, { x: shown / 2, y: h / 2, w: shown, matter: MATTER[matter], id: 5, relit: pic.relief ? 0.35 : 0, shift, swell: swell * shown, local: own, fine: person ? 0 : small * 0.6, face: !person ? [0, 0, 0, 0] : head ? [head[0], (head[1] * pic.w) / pic.h, head[2] * 0.36, (head[2] * 0.46 * pic.w) / pic.h] : form.face, axis: [...form.axis, across] })], to, manner, dense * 2, { ground: 0, alone: 1 });
  show(to, canvas); drop(to); const out = document.createElement('canvas'), x = out.getContext('2d'); out.width = W; out.height = H; x.imageSmoothingQuality = 'high'; x.drawImage(canvas, 0, 0, W, H); const url = out.toDataURL('image/webp', quality); return { url, w: W, h: H, light: form.faceLight, ms: performance.now() - t0 };
}
window.lay = lay;
