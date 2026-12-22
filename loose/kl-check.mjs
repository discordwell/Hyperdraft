// runs the page's scripts in node with a stub canvas, to catch mistakes before a browser slot comes free
import { readFileSync } from 'node:fs';
const dir = process.argv[2], bad = new Set();
const ctx = () => new Proxy({}, { get: (t, k) => k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : k === 'createImageData' ? (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : /Gradient/.test(String(k)) ? () => ({ addColorStop() {} }) : k in t ? t[k] : (...a) => { for (const v of a) if (typeof v === 'number' && !isFinite(v)) bad.add(String(k)); }, set: (t, k, v) => (t[k] = v, true) });
const el = () => ({ width: 0, height: 0, style: { setProperty() {} }, getContext: ctx, addEventListener() {}, querySelector: el, getBoundingClientRect: () => ({ width: 200, height: 200 }) });
globalThis.document = { createElement: el, getElementById: el, documentElement: el() }; globalThis.Path2D = class { moveTo() {} lineTo() {} closePath() {} }; globalThis.window = globalThis; globalThis.addEventListener = () => {}; let raf; globalThis.requestAnimationFrame = (f) => { raf = f; };
for (const [w, h] of [[1728, 934], [390, 844]]) for (const m of [1, 2, 3, 4]) {
  globalThis.innerWidth = w; globalThis.innerHeight = h; globalThis.location = { search: '?m=' + m }; const src = ['glass', 'art', 'room', 'rules', 'scene'].map((f) => readFileSync(`${dir}/${f}.js`, 'utf8')).join('\n');
  const t = performance.now(); try { new Function(src + `\n;globalThis.peek = () => ({ state, next: hold && hold.move ? after(state, hold.move) : playing && playing.then });`)(); for (let i = 1; i < 6; i++) raf(i * 16); const { state, next } = peek(); const f = (s) => s && `me ${s.me.life}+${s.me.armor} mana ${s.me.mana} [${s.me.board.map((u) => `${u.k} ${u.atk}/${u.hp}${u.frozen ? '*' : ''}`)}] op ${s.op.life}+${s.op.armor} hand ${s.op.hand} [${s.op.board.map((u) => `${u.k} ${u.atk}/${u.hp}${u.gone ? ' DIES' : ''}`)}]`; console.log(w, m, Math.round(performance.now() - t) + 'ms\n   now ', f(state), '\n   then', f(next)); } catch (e) { console.log(w, m, 'ERR', e.stack.split('\n').slice(0, 4).join(' | ')); }
}
console.log('not finite:', [...bad]);
