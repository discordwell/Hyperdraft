/**
 * The five countries the train goes through, painted as railway posters: flat shapes, one side lit, one in shade. Each is
 * three layers that pass at their own speed, and a tile that meets itself at its end. Painted once, when first seen.
 */
import type { Colour } from '../../../magic';

type G = CanvasRenderingContext2D;
type Line = (x: number) => number;
type Points = [number, number][];

const TW = 1536, TH = 200; // one tile of country, repeated for ever
const TAU = Math.PI * 2;
export function rng(seed: number): () => number { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function sheet(w: number, h: number, k = 2): [HTMLCanvasElement, G] { const c = document.createElement('canvas'); c.width = w * k; c.height = h * k; const g = c.getContext('2d')!; g.scale(k, k); return [c, g]; }
export const vgrad = (g: G, y0: number, y1: number, ...cs: string[]): CanvasGradient => { const q = g.createLinearGradient(0, y0, 0, y1); cs.forEach((c, i) => q.addColorStop(i / (cs.length - 1), c)); return q; };
// a line of country that meets itself at the end of the tile
const wave = (seed: number, parts: Points): Line => { const r = rng(seed), ph = parts.map(() => r() * TAU); return (x) => parts.reduce((s, [n, a], i) => s + a * Math.sin(x / TW * TAU * n + ph[i]), 0); };
const under = (g: G, f: Line, y: number, fill: string | CanvasGradient, step = 8): void => { g.beginPath(); g.moveTo(0, TH); for (let x = 0; x <= TW; x += step) g.lineTo(x, y + f(x)); g.lineTo(TW, TH); g.closePath(); g.fillStyle = fill; g.fill(); };
const wrap = (g: G, x: number, w: number, draw: (x: number) => void): void => { for (const d of [-TW, 0, TW]) if (x + d + w > 0 && x + d - w < TW) { g.save(); g.translate(d, 0); draw(x); g.restore(); } };
const poly = (g: G, pts: Points, fill: string): void => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = fill; g.fill(); };

function cumulus(g: G, x: number, y: number, s: number, lit: string, shade: string) {
  const puffs = [[-34, 0, 15], [-16, -11, 19], [6, -18, 23], [28, -7, 17], [44, 1, 11]];
  g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); g.rect(-70, -60, 140, 62); g.clip();
  g.fillStyle = shade; for (const [a, b, r] of puffs) { g.beginPath(); g.arc(a, b, r, 0, TAU); g.fill(); }
  g.fillStyle = lit; for (const [a, b, r] of puffs) { g.beginPath(); g.arc(a + 3, b - 4, r * .86, 0, TAU); g.fill(); }
  g.restore();
}
function poplar(g: G, x: number, y: number, h: number, dark: string, lit: string) {
  g.fillStyle = dark; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x - h * .2, y - h * .2, x - h * .12, y - h * .8, x, y - h); g.bezierCurveTo(x + h * .12, y - h * .8, x + h * .2, y - h * .2, x, y); g.fill();
  g.fillStyle = lit; g.beginPath(); g.moveTo(x, y - h * .04); g.bezierCurveTo(x + h * .02, y - h * .3, x + h * .02, y - h * .7, x, y - h); g.bezierCurveTo(x + h * .12, y - h * .8, x + h * .2, y - h * .2, x, y - h * .04); g.fill();
}
function pine(g: G, x: number, y: number, h: number, dark: string, lit: string) { // an umbrella pine
  g.strokeStyle = '#5b3140'; g.lineWidth = Math.max(1.6, h * .045); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + h * .06, y - h * .4, x - h * .02, y - h * .74); g.moveTo(x + h * .02, y - h * .45); g.lineTo(x + h * .17, y - h * .74); g.stroke();
  for (const [dx, dy, r] of [[-.2, -.76, .17], [.02, -.86, .22], [.24, -.77, .17]]) { g.fillStyle = dark; g.beginPath(); g.ellipse(x + dx * h, y + dy * h, r * h * 1.35, r * h * .72, 0, 0, TAU); g.fill(); }
  for (const [dx, dy, r] of [[-.17, -.8, .14], [.05, -.91, .18], [.27, -.81, .13]]) { g.fillStyle = lit; g.beginPath(); g.ellipse(x + dx * h, y + dy * h, r * h * 1.25, r * h * .5, 0, 0, TAU); g.fill(); }
}
function fir(g: G, x: number, y: number, h: number, dark: string, lit: string) {
  for (let i = 0; i < 4; i++) { const t = i / 4, w = h * (.07 + .17 * t), y0 = y - h * (1 - t * .78), y1 = y0 + h * .34; poly(g, [[x, y0], [x + w, y1], [x - w, y1]], dark); poly(g, [[x, y0], [x + w, y1], [x + w * .12, y1]], lit); }
}

/** Each country a piece at a time: between two of them the page may answer. */
const COUNTRY: Record<Colour, (far: G, mid: G, near: G) => Generator<void>> = {
  *W(far, mid, near) {
    const r = rng(4);
    for (const [x, y, s] of [[160, 66, .9], [520, 52, 1.25], [905, 70, .8], [1290, 56, 1.15]]) wrap(far, x, 90, (x) => cumulus(far, x, y, s, '#fffdf0', '#f3d3a4')); yield;
    under(far, wave(3, [[2, 7], [5, 4]]), 92, '#a9b7dc'); under(far, wave(8, [[3, 6], [4, 3]]), 101, '#7f9ccb'); yield;
    const f = wave(21, [[1, 5], [3, 4]]);
    under(mid, f, 112, vgrad(mid, 105, 200, '#ffd84f', '#f2ab2b')); yield;
    // strips of field running to the horizon
    for (let i = 0; i < 22; i++) { const x = i * TW / 22, c = ['#e3b52f', '#c4c448', '#ffe781', '#f0962c', '#9bb84a'][i % 5]; wrap(mid, x, 180, (x) => { mid.save(); mid.beginPath(); mid.moveTo(x, 113 + f((x + TW) % TW)); mid.lineTo(x + 26, 113 + f((x + 26 + TW) % TW)); mid.lineTo(x + 74 + (i % 3) * 18, TH); mid.lineTo(x - 42, TH); mid.closePath(); mid.fillStyle = c; mid.fill(); mid.restore(); }); } yield;
    for (let i = 0; i < 30; i++) { const x = 40 + i * 13 + (i > 14 ? 520 : 0); poplar(mid, x, 120 + f(x) + (i % 2), 30 + r() * 13, '#2f6b4a', '#7fae48'); } yield;
    for (const x of [330, 1080]) { const y = 121 + f(x); poly(mid, [[x, y], [x, y - 16], [x + 34, y - 16], [x + 34, y]], '#fff7e2'); poly(mid, [[x - 3, y - 15], [x + 8, y - 26], [x + 34, y - 26], [x + 38, y - 15]], '#d9432f'); poly(mid, [[x - 13, y], [x - 13, y - 32], [x - 1, y - 32], [x - 1, y]], '#fffdf3'); poly(mid, [[x - 15, y - 31], [x - 7, y - 52], [x + 1, y - 31]], '#4a5f98'); poly(mid, [[x + 22, y], [x + 22, y - 16], [x + 34, y - 16], [x + 34, y]], '#dcc7c6'); } yield;
    for (let i = 0; i < 15; i++) { const x = 60 + i * 101, y = 150 + (i % 3) * 9; wrap(mid, x, 40, (x) => { mid.fillStyle = '#c67a1f'; mid.beginPath(); mid.ellipse(x, y, 15, 13, 0, Math.PI, 0); mid.fill(); mid.fillStyle = '#ffe37a'; mid.beginPath(); mid.ellipse(x + 3.5, y, 11, 12, 0, Math.PI, 0); mid.fill(); mid.fillStyle = 'rgba(120,60,60,.28)'; mid.beginPath(); mid.ellipse(x - 8, y + 2, 21, 3.4, 0, 0, TAU); mid.fill(); }); } yield;
    under(near, wave(5, [[4, 4], [9, 2]]), 180, '#d98a1f'); yield;
    for (let i = 0; i < 520; i++) { const x = r() * TW, y = 176 + r() * 22; near.strokeStyle = ['#f7c63e', '#b96b16', '#ffe27c'][i % 3]; near.lineWidth = 2; near.beginPath(); near.moveTo(x, y + 10); near.lineTo(x + 4, y - 9); near.stroke(); } yield;
    for (let i = 0; i < 60; i++) { near.fillStyle = '#e23a2c'; near.beginPath(); near.arc(r() * TW, 174 + r() * 20, 3.4, 0, TAU); near.fill(); }
  },
  *U(far, mid, near) {
    const r = rng(9), z = 104;
    for (const [x, s] of [[250, 1.1], [760, .8], [1220, 1.3]]) wrap(far, x, 100, (x) => cumulus(far, x, 86, s, '#fff6ea', '#f7c3b0')); yield;
    const cape = (x: number, w: number, h: number, a: string, b: string) => wrap(far, x, w, (x) => { poly(far, [[x - w, z], [x - w * .72, z - h * .5], [x - w * .4, z - h * .62], [x - w * .12, z - h], [x + w * .2, z - h * .86], [x + w * .5, z - h * .38], [x + w, z]], a); poly(far, [[x - w * .12, z - h], [x + w * .2, z - h * .86], [x + w * .5, z - h * .38], [x + w, z], [x + w * .08, z], [x + w * .1, z - h * .5]], b); });
    cape(420, 170, 40, '#7b76bd', '#f0a59b'); cape(980, 220, 56, '#6a6db8', '#f6b49a'); cape(1400, 130, 30, '#8f8ccc', '#f3b7ac'); yield;
    far.fillStyle = vgrad(far, z, TH, '#5fd0cf', '#1b86c4', '#134f9c'); far.fillRect(0, z, TW, TH); yield;
    for (let i = 0; i < 260; i++) { const t = r() ** 1.6, y = z + 2 + t * 90; far.fillStyle = i % 4 ? 'rgba(236,255,246,.62)' : 'rgba(12,64,140,.4)'; far.fillRect(r() * TW, y, 7 + t * 34, .9 + t * 2.1); } yield;
    const sail = (x: number, y: number, s: number, c: string) => wrap(mid, x, 60, (x) => { mid.save(); mid.translate(x, y); mid.scale(s, s); poly(mid, [[1, -4], [1, -46], [22, -6]], c); poly(mid, [[-2, -5], [-2, -38], [-16, -7]], '#fffdf4'); poly(mid, [[1, -4], [1, -46], [8, -5]], 'rgba(70,60,140,.22)'); poly(mid, [[-20, -3], [25, -3], [17, 4], [-14, 4]], '#22346e'); mid.fillStyle = 'rgba(255,255,255,.55)'; mid.fillRect(-15, 6, 33, 1.4); mid.fillRect(-9, 10, 22, 1.2); mid.restore(); });
    sail(70, 128, .75, '#fff'); sail(300, 150, 1.15, '#ff6a4d'); sail(560, 126, .62, '#fff'); sail(735, 143, 1, '#ffd34d'); sail(1010, 130, .7, '#fff'); sail(1200, 154, 1.25, '#fffaf0'); sail(1420, 132, .8, '#ff6a4d'); yield;
    const rock = (x: number, w: number, h: number) => wrap(near, x, w, (x) => { poly(near, [[x - w, TH], [x - w * .8, TH - h * .5], [x - w * .45, TH - h * .72], [x - w * .1, TH - h], [x + w * .35, TH - h * .82], [x + w * .7, TH - h * .4], [x + w, TH]], '#8c3a56'); poly(near, [[x - w * .1, TH - h], [x + w * .35, TH - h * .82], [x + w * .7, TH - h * .4], [x + w, TH], [x + w * .15, TH], [x + w * .22, TH - h * .5]], '#f2784f'); });
    rock(120, 90, 40); rock(860, 130, 52); rock(1330, 70, 30); yield;
    pine(near, 92, 176, 78, '#1d5a55', '#63ad62'); pine(near, 845, 160, 96, '#1d5a55', '#63ad62'); pine(near, 910, 166, 66, '#1d5a55', '#7ab95f'); yield;
    wrap(near, 1330, 40, (x) => { poly(near, [[x - 8, 174], [x - 5, 96], [x + 5, 96], [x + 8, 174]], '#fffaf0'); poly(near, [[x - 7, 146], [x - 6, 122], [x + 6, 122], [x + 7, 146]], '#dc3d33'); poly(near, [[x - 7, 96], [x - 5, 84], [x + 5, 84], [x + 7, 96]], '#223a70'); poly(near, [[x - 7, 84], [x, 75], [x + 7, 84]], '#dc3d33'); });
  },
  *B(far, mid, near) {
    const r = rng(31);
    far.fillStyle = '#fbe9c9'; far.beginPath(); far.arc(430, 66, 25, 0, TAU); far.fill(); far.beginPath(); far.arc(1240, 60, 25, 0, TAU); far.fill(); yield;
    under(far, wave(2, [[3, 5], [8, 3]]), 96, '#9a7fb8'); yield;
    for (let i = 0; i < 90; i++) { const x = r() * TW; far.fillStyle = '#8168a8'; far.beginPath(); far.ellipse(x, 104, 9 + r() * 13, 12 + r() * 14, 0, 0, TAU); far.fill(); } yield;
    far.fillStyle = 'rgba(255,214,214,.55)'; far.fillRect(0, 108, TW, 7); yield;
    far.fillStyle = vgrad(far, 114, TH, '#e3a9bd', '#8b6aa9', '#3d3a78'); far.fillRect(0, 114, TW, TH); yield;
    for (const x of [430, 1240]) { far.fillStyle = 'rgba(255,240,205,.8)'; for (let i = 0; i < 9; i++) far.fillRect(x - 20 + i * 1.3, 120 + i * 8, 40 - i * 2.6, 2.6); } yield;
    for (let i = 0; i < 120; i++) { const y = 118 + r() * 74; far.fillStyle = i % 3 ? 'rgba(255,226,220,.4)' : 'rgba(52,40,110,.35)'; far.fillRect(r() * TW, y, 12 + r() * 40, 1.3); } yield;
    const dead = (g: G, x: number, y: number, h: number, c: string, flip = false) => { g.save(); g.translate(x, y); g.scale(1, flip ? -.55 : 1); g.strokeStyle = c; g.lineCap = 'round'; const q = rng(x | 0); const limb = (x: number, y: number, a: number, l: number, w: number) => { if (w < .7) return; const x1 = x + Math.cos(a) * l, y1 = y + Math.sin(a) * l; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.stroke(); limb(x1, y1, a - .3 - q() * .4, l * .72, w * .66); limb(x1, y1, a + .25 + q() * .45, l * .7, w * .62); }; limb(0, 0, -Math.PI / 2 + (q() - .5) * .2, h * .36, h * .075); g.restore(); };
    for (let i = 0; i < 13; i++) { const x = 60 + i * 117 + r() * 40, h = 58 + r() * 40, y = 130 + (i % 3) * 9; mid.globalAlpha = .32; dead(mid, x, y, h, '#3b2d68', true); mid.globalAlpha = 1; dead(mid, x, y, h, '#33265c'); mid.fillStyle = '#4b7f73'; mid.beginPath(); mid.ellipse(x, y + 1, 26, 4, 0, 0, TAU); mid.fill(); mid.fillStyle = '#a8c07c'; mid.beginPath(); mid.ellipse(x + 5, y, 17, 2, 0, 0, TAU); mid.fill(); } yield;
    for (let i = 0; i < 26; i++) { const c = r() * TW; for (let k = 0; k < 9; k++) { const x = c + (k - 4) * 5 + r() * 4, h = 26 + r() * 34; near.strokeStyle = k % 3 ? '#2a3f4c' : '#6f9a72'; near.lineWidth = 2; near.beginPath(); near.moveTo(x, TH); near.quadraticCurveTo(x + 2, TH - h * .6, x + (k - 4) * 2.4, TH - h); near.stroke(); if (k % 3 === 0) { near.fillStyle = '#6b2b46'; near.fillRect(x + (k - 4) * 2.4 - 2.4, TH - h - 10, 4.8, 13); } } }
  },
  *R(far, mid, near) {
    const r = rng(77), base = 150;
    const peak = (g: G, x: number, w: number, h: number, a: string, b: string, snow: string, snowb: string) => wrap(g, x, w, (x) => {
      const top = base - h; poly(g, [[x - w, base], [x - w * .42, base - h * .55], [x - w * .24, base - h * .5], [x, top], [x + w * .3, base - h * .62], [x + w * .5, base - h * .56], [x + w, base]], a);
      poly(g, [[x, top], [x + w * .3, base - h * .62], [x + w * .5, base - h * .56], [x + w, base], [x + w * .1, base], [x - w * .06, base - h * .3], [x + w * .1, base - h * .56], [x - w * .02, base - h * .76]], b);
      if (snow) { poly(g, [[x, top], [x + w * .2, base - h * .74], [x + w * .11, base - h * .7], [x + w * .04, base - h * .78], [x - w * .04, base - h * .66], [x - w * .1, base - h * .77], [x - w * .17, base - h * .64]], snowb); poly(g, [[x, top], [x + w * .2, base - h * .74], [x + w * .11, base - h * .7], [x + w * .05, base - h * .79], [x - w * .02, base - h * .8]], snow); }
    });
    for (const [x, w, h] of [[110, 170, 84], [420, 210, 100], [700, 150, 78], [1000, 230, 108], [1330, 180, 90]]) peak(far, x, w, h, '#a86a9e', '#f7a58d', '#fff4e4', '#c9a8d6'); yield;
    for (const [x, w, h] of [[250, 170, 74], [610, 190, 90], [860, 140, 62], [1190, 200, 86], [1500, 150, 70]]) peak(mid, x, w, h, '#7a2f57', '#e8553c', '#ffe9d6', '#b98cba'); yield;
    under(mid, wave(14, [[3, 6], [7, 4]]), 146, vgrad(mid, 140, 200, '#b8383a', '#6b2247')); yield;
    // the viaduct the line will cross next
    for (const x0 of [330, 1120]) { mid.fillStyle = '#ffd9b0'; mid.fillRect(x0, 128, 250, 9); mid.fillStyle = '#c98f8a'; mid.fillRect(x0, 136, 250, 3); for (let i = 0; i < 8; i++) { const x = x0 + i * 34; mid.fillStyle = '#ffd9b0'; mid.fillRect(x + 6, 138, 7, 40); mid.fillStyle = '#a8606f'; mid.fillRect(x, 138, 7, 40); mid.strokeStyle = '#ffd9b0'; mid.lineWidth = 5; if (i < 7) { mid.beginPath(); mid.arc(x + 23.5, 152, 13, Math.PI, 0); mid.stroke(); } } } yield;
    under(near, wave(6, [[4, 7], [7, 5]]), 178, '#451a3a'); yield;
    for (let i = 0; i < 46; i++) { const x = i * TW / 46 + r() * 16, h = 34 + r() * 34; wrap(near, x, 20, (x) => fir(near, x, 194, h, '#2b1c40', '#7a3350')); }
  },
  *G(far, mid, near) {
    const r = rng(55);
    under(far, wave(12, [[2, 9], [5, 6]]), 78, '#8fc7a5'); yield;
    for (let i = 0; i < 80; i++) { const x = r() * TW, y = 82 + r() * 16, q = 12 + r() * 16; far.fillStyle = '#5da585'; far.beginPath(); far.arc(x, y, q, 0, TAU); far.fill(); far.fillStyle = '#b5dc8a'; far.beginPath(); far.arc(x + q * .24, y - q * .28, q * .7, 0, TAU); far.fill(); } yield;
    under(far, wave(1, [[2, 4]]), 104, '#3f8a68'); yield;
    for (let i = 0; i < 44; i++) { const x = i * TW / 44 + r() * 14, y = 126 + r() * 14, q = 19 + r() * 15; wrap(mid, x, 60, (x) => { mid.fillStyle = '#4b3049'; mid.fillRect(x - 2.6, y, 5.4, 60); mid.fillStyle = '#1d6248'; mid.beginPath(); mid.ellipse(x, y, q, q * 1.16, 0, 0, TAU); mid.fill(); mid.fillStyle = '#67b352'; mid.beginPath(); mid.ellipse(x + q * .22, y - q * .3, q * .68, q * .74, 0, 0, TAU); mid.fill(); mid.fillStyle = '#d6e86a'; mid.beginPath(); mid.ellipse(x + q * .34, y - q * .5, q * .36, q * .38, 0, 0, TAU); mid.fill(); }); } yield;
    under(mid, wave(7, [[3, 5]]), 168, '#2a7a4a'); yield;
    under(near, wave(5, [[5, 6]]), 182, '#12483f'); yield;
    for (let i = 0; i < 9; i++) { const x = 80 + i * 168 + r() * 40; near.fillStyle = '#33254a'; near.fillRect(x, 0, 15, TH); near.fillStyle = '#9b6a62'; near.fillRect(x + 10, 0, 5, TH); } yield;
    for (let i = 0; i < 120; i++) { const x = r() * TW, h = 14 + r() * 22; near.strokeStyle = i % 2 ? '#2f8a55' : '#9acb52'; near.lineWidth = 2.2; near.beginPath(); near.moveTo(x, TH); near.quadraticCurveTo(x + 3, TH - h, x + 13, TH - h * .8); near.stroke(); }
  },
};
/** Every country gets the tooth of a lithograph: a sheet of grain, laid over it. */
let grain: HTMLCanvasElement | null = null;
export function grainSheet(): HTMLCanvasElement {
  if (grain) return grain;
  const [c, g] = sheet(256, 256, 1);
  const d = g.createImageData(256, 256), r = rng(7);
  for (let i = 0; i < d.data.length; i += 4) {
    const v = r();
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v > 0.5 ? 255 : 24;
    d.data[i + 3] = Math.abs(v - 0.5) * 60;
  }
  g.putImageData(d, 0, 0);
  return (grain = c);
}

const K = typeof innerWidth === 'number' && innerWidth < 700 ? 1 : 1.5; // pixels painted for each of the tile's
const painted: Partial<Record<Colour, HTMLCanvasElement[]>> = {};
function* paints(k: Colour): Generator<void> {
  const L = [0, 1, 2].map(() => sheet(TW, TH, K));
  yield* COUNTRY[k](L[0][1], L[1][1], L[2][1]);
  for (const [c, g] of L) {
    yield;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    g.globalAlpha = 0.75;
    g.fillStyle = g.createPattern(grainSheet(), 'repeat')!;
    g.fillRect(0, 0, c.width, c.height);
    const q = g.createLinearGradient(0, 0, 0, c.height);
    q.addColorStop(0.45, 'rgba(40,20,80,0)');
    q.addColorStop(1, 'rgba(40,20,80,.3)');
    g.globalAlpha = 1;
    g.fillStyle = q;
    g.fillRect(0, 0, c.width, c.height);
  }
  painted[k] = L.map(([c]) => c);
}
/** On the easel, in the order they were asked for, and who waits for them. All five in one go kept a slow phone from answering for 0.7 s (2026-12-24). */
const begun = new Map<Colour, Generator<void>>(), waiting = new Map<Colour, Set<() => void>>();
const PIECE_MS = 6;
const ends = (k: Colour) => {
  begun.delete(k);
  const all = waiting.get(k);
  waiting.delete(k);
  all?.forEach((then) => then());
};
function paintOn() {
  const [k, work] = begun.entries().next().value!, from = performance.now();
  while (!work.next().done) if (performance.now() - from > PIECE_MS) return void setTimeout(paintOn);
  ends(k);
  if (begun.size) setTimeout(paintOn);
}
/** Whether this country can be drawn. If not it is painted, a piece at a time, and `then` is called once it stands; what comes back calls that off. */
export function paintedOr(k: Colour, then: () => void): true | (() => void) {
  if (painted[k]) return true;
  if (!waiting.has(k)) waiting.set(k, new Set());
  waiting.get(k)!.add(then);
  if (!begun.size) setTimeout(paintOn);
  if (!begun.has(k)) begun.set(k, paints(k));
  return () => void waiting.get(k)?.delete(then);
}
export const isPainted = (k: Colour): boolean => !!painted[k];

const SPEED = [3, 9, 34];
/** The layers at the height they are looked at in: a pane then copies its piece and nothing has to be made smaller again and again. */
const fitted = new Map<string, HTMLCanvasElement[]>();
function layersAt(of: Colour, h: number): HTMLCanvasElement[] {
  const name = `${of}${h}`, done = fitted.get(name);
  if (done) return done;
  if (fitted.size > 14) fitted.delete(fitted.keys().next().value!); // a window that is pulled to another size
  const z = h / 176, made = painted[of]!.map((c) => {
    const s = document.createElement('canvas'), g = Object.assign(s, { width: Math.round(TW * z), height: Math.ceil(TH * z) }).getContext('2d')!;
    g.imageSmoothingQuality = 'high';
    g.drawImage(c, 0, 0, s.width, s.height);
    return s;
  });
  fitted.set(name, made);
  return made;
}
/** The piece of a painted country seen through a pane `w` by `h` that stands at `x`, all in the canvas's own pixels: panes of one kind side by side show one view. */
export function drawCountry(g: G, of: Colour, x: number, w: number, h: number, t: number, sky: [string, string]): void {
  g.fillStyle = vgrad(g, 0, h * 0.62, ...sky);
  g.fillRect(0, 0, w, h);
  layersAt(of, h).forEach((c, i) => {
    const tw = c.width, y0 = Math.round(h - c.height * 0.985);
    let o = -((t * SPEED[i] * h / 176) % tw) - x;
    while (o > 0) o -= tw;
    while (o + tw <= 0) o += tw;
    for (; o < w; o += tw) {
      const sx = Math.max(0, Math.floor(-o)), n = Math.min(tw - sx, w + 2);
      if (n > 0) g.drawImage(c, sx, 0, n, c.height, o + sx, y0, n, c.height);
    }
  });
}
