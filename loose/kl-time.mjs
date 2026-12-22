// times the pure parts of the glass maker in node, with a stub in place of the canvas
import { readFileSync } from 'node:fs';
const stub = () => new Proxy({}, { get: (t, k) => k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : k === 'createImageData' ? (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : k in t ? t[k] : () => {}, set: (t, k, v) => (t[k] = v, true) });
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: stub }) }; globalThis.Path2D = class {};
const src = readFileSync('glass.js', 'utf8') + readFileSync('art.js', 'utf8') + ';globalThis.K={glaze,ART}';
(0, eval)(src);
for (const k in K.ART) { const t = performance.now(); const a = K.ART[k](); const t1 = performance.now(); K.glaze(a, 186, 248, { frame: 'arch', rise: 34, fillet: 5 }); console.log(k, a.shapes.length, 'draw', (t1 - t).toFixed(0), 'glaze', (performance.now() - t1).toFixed(0)); }
