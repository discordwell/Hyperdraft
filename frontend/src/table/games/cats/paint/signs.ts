/** The things that stand about in the room: the food bowl, the ball of wool, the alarm clock, the basket. */
import { PAL, couch, rr } from './room';
import { INK } from './coats';
import { TAU, brushOf, canvas, curve, ell, furry, gouache, mix, num, pathOf, rgba, rng, type Brush, type Sheet } from './tools';

const KIB = (() => {
  const R = rng(77);
  return Array.from({ length: 260 }, () => [R(), R(), R(), R()]);
})();
export function kibble(g: Brush, x: number, y: number, s: number, i: number) {
  const c = ['#c98a4e', '#e0a866', '#b26f45', '#dc7f5f', '#efc37f'][i % 5];
  g.save();
  g.translate(x, y);
  g.rotate(KIB[i % 260][3] * 6.28);
  g.scale(s, s);
  g.fillStyle = 'rgba(70,35,40,.55)';
  g.beginPath();
  g.ellipse(0.7, 0.9, 5.6, 3.6, 0, 0, TAU);
  g.moveTo(-3, 0);
  g.lineTo(-8.4, -3.4);
  g.lineTo(-8, 4.6);
  g.fill();
  g.fillStyle = c;
  g.beginPath();
  g.ellipse(0, 0, 5.4, 3.3, 0, 0, TAU);
  g.moveTo(-3, 0);
  g.lineTo(-8.6, -3.6);
  g.lineTo(-8.2, 3.6);
  g.fill();
  g.fillStyle = 'rgba(255,240,200,.5)';
  g.beginPath();
  g.ellipse(1, -1.2, 2.6, 1, 0, 0, TAU);
  g.fill();
  g.restore();
}
export function bowl(g: Brush, x: number, y: number, w: number, fill: number, sick: boolean) {
  const k = w / 150;
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  g.fillStyle = 'rgba(35,20,60,.42)';
  g.beginPath();
  g.ellipse(10, 0, 82, 13, 0, 0, TAU);
  g.fill();
  const rim = -52,
    m = Math.min(1.5, fill),
    top = m * 34;
  g.fillStyle = PAL.enamelDark;
  g.beginPath();
  g.ellipse(0, rim, 74, 15, 0, 0, TAU);
  g.fill();
  g.fillStyle = '#e9eef4';
  g.beginPath();
  g.ellipse(0, rim, 69, 12.4, 0, 0, TAU);
  g.fill();
  if (fill > 0) {
    const n = Math.round(30 + 80 * m);
    g.save();
    const pile = [];
    for (let i = 0; i < n; i++) {
      const [a, b, c] = KIB[i],
        r = Math.sqrt(a),
        th = b * TAU,
        px = Math.cos(th) * r * 62,
        h = (1 - r * r) * top;
      pile.push([px, rim + Math.sin(th) * r * 9 - h * (0.35 + c * 0.65), i]);
    }
    g.fillStyle = '#7d4a3c';
    g.beginPath();
    g.ellipse(0, rim, 65, 11, 0, 0, TAU);
    g.fill();
    g.beginPath();
    g.moveTo(-60, rim);
    g.quadraticCurveTo(-22, rim - top * 1.55, 0, rim - top * 0.96);
    g.quadraticCurveTo(22, rim - top * 1.55, 60, rim);
    g.fill();
    pile.sort((p, q) => p[1] - q[1]);
    for (const [px, py, i] of pile) kibble(g, px, py, 1, i);
    g.restore();
  }
  const body = pathOf([
    ...ell(0, rim, 74, 15, 0, 40).slice(0, 21).reverse(),
    [-74, rim],
    [-60, -6],
    ...ell(0, -7, 60, 11, 0, 40).slice(0, 21).reverse(),
    [60, -6],
    [74, rim],
  ]);
  gouache(g, body, sick ? '#6f8f35' : PAL.enamel, { tex: 0.4 });
  g.save();
  g.clip(body);
  g.fillStyle = sick ? 'rgba(40,60,20,.4)' : rgba(PAL.enamelDark, 0.55);
  g.beginPath();
  g.moveTo(34, -60);
  g.quadraticCurveTo(40, -20, 20, 8);
  g.lineTo(90, 8);
  g.lineTo(90, -60);
  g.fill();
  g.fillStyle = 'rgba(255,255,255,.35)';
  g.beginPath();
  g.moveTo(-64, -44);
  g.quadraticCurveTo(-56, -14, -46, -2);
  g.lineTo(-52, -2);
  g.quadraticCurveTo(-66, -20, -70, -44);
  g.fill();
  g.restore();
  g.strokeStyle = '#f2f5f8';
  g.lineWidth = 4;
  g.beginPath();
  g.ellipse(0, rim, 73, 14.6, 0, 0.02, Math.PI - 0.02);
  g.stroke();
  g.restore();
}
export function yarn(g: Brush, x: number, y: number, r: number, on: boolean) {
  g.save();
  g.translate(x, y);
  g.fillStyle = 'rgba(15,10,50,.4)';
  g.beginPath();
  g.ellipse(r * 0.1, r * 0.92, r * 1.05, r * 0.24, 0, 0, TAU);
  g.fill();
  const p = new Path2D();
  p.arc(0, 0, r, 0, TAU);
  const col = on ? '#e2607a' : '#8f86a8';
  g.fillStyle = mix(col, '#2a1846', 0.3);
  g.fill(p);
  g.save();
  g.clip(p);
  g.lineCap = 'round';
  for (const [a, n] of [[0.5, 9], [-0.9, 8], [1.5, 7]]) {
    g.save();
    g.rotate(a);
    for (let i = -n; i <= n; i++) {
      const u = i / n;
      g.strokeStyle = mix(col, i % 2 ? '#ffffff' : '#5a1d46', i % 2 ? 0.22 : 0.12);
      g.lineWidth = r * 0.13;
      g.beginPath();
      g.ellipse(0, u * r * 0.5, r * 1.02, r * 0.62, 0, Math.PI * (1.12 + 0.1 * Math.abs(u)), Math.PI * (1.88 - 0.1 * Math.abs(u)));
      g.stroke();
    }
    g.restore();
  }
  const q = g.createRadialGradient(-r * 0.4, -r * 0.5, r * 0.1, 0, 0, r * 1.1);
  q.addColorStop(0, 'rgba(255,255,255,.35)');
  q.addColorStop(0.5, 'rgba(255,255,255,0)');
  q.addColorStop(1, 'rgba(40,10,60,.5)');
  g.fillStyle = q;
  g.fillRect(-r, -r, r * 2, r * 2);
  g.restore();
  // the loose end curls back into an arrow
  g.strokeStyle = 'rgba(25,12,55,.35)';
  g.lineWidth = r * 0.2;
  const A = new Path2D();
  A.arc(0, 0, r * 0.52, -0.2, Math.PI * 1.32, false);
  g.save();
  g.translate(r * 0.05, r * 0.07);
  g.stroke(A);
  g.restore();
  g.strokeStyle = '#fff6e4';
  g.lineWidth = r * 0.17;
  g.stroke(A);
  const a = Math.PI * 1.32,
    hx = Math.cos(a) * r * 0.52,
    hy = Math.sin(a) * r * 0.52;
  g.fillStyle = '#fff6e4';
  g.save();
  g.translate(hx, hy);
  g.rotate(a + Math.PI / 2);
  g.beginPath();
  g.moveTo(r * 0.42, 0);
  g.lineTo(-r * 0.06, -r * 0.3);
  g.lineTo(-r * 0.06, r * 0.3);
  g.fill();
  g.restore();
  g.restore();
}
export function clock(g: Brush, x: number, y: number, r: number, round: number, on: boolean) {
  g.save();
  g.translate(x, y);
  g.fillStyle = 'rgba(15,10,50,.4)';
  g.beginPath();
  g.ellipse(r * 0.1, r * 1.12, r * 1.08, r * 0.24, 0, 0, TAU);
  g.fill();
  for (const S of [-1, 1]) {
    g.save();
    g.rotate(S * 0.62);
    g.fillStyle = '#d9a93f';
    g.beginPath();
    g.arc(0, -r * 1.12, r * 0.36, Math.PI, 0);
    g.fill();
    g.fillStyle = '#f7dc86';
    g.beginPath();
    g.arc(-r * 0.06, -r * 1.14, r * 0.24, Math.PI, 0);
    g.fill();
    g.restore();
    g.save();
    g.rotate(S * 0.5);
    g.fillStyle = '#7a5a2a';
    g.fillRect(-r * 0.07, r * 0.85, r * 0.14, r * 0.35);
    g.restore();
  }
  g.fillStyle = '#7a5a2a';
  g.fillRect(-r * 0.06, -r * 1.36, r * 0.12, r * 0.4);
  const d = new Path2D();
  d.arc(0, 0, r, 0, TAU);
  gouache(g, d, on ? '#3f9c8c' : '#7d8aa0', { tex: 0.35 });
  const f = new Path2D();
  f.arc(0, 0, r * 0.83, 0, TAU);
  gouache(g, f, '#fdf6e4', { tex: 0.2 });
  const a0 = -Math.PI / 2,
    A = (i: number) => a0 + (i / 10) * TAU;
  g.fillStyle = 'rgba(247,207,82,.6)';
  g.beginPath();
  g.moveTo(0, 0);
  g.arc(0, 0, r * 0.8, a0, A(round));
  g.fill();
  for (let i = 0; i < 10; i++) {
    const p = A(i);
    g.fillStyle = i <= round && i ? '#c93654' : INK;
    g.beginPath();
    g.arc(Math.cos(p) * r * 0.66, Math.sin(p) * r * 0.66, i % 5 ? r * 0.055 : r * 0.095, 0, TAU);
    g.fill();
  }
  g.strokeStyle = INK;
  g.lineWidth = r * 0.1;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-Math.cos(A(round)) * r * 0.14, -Math.sin(A(round)) * r * 0.14);
  g.lineTo(Math.cos(A(round)) * r * 0.52, Math.sin(A(round)) * r * 0.52);
  g.stroke();
  g.fillStyle = '#c93654';
  g.beginPath();
  g.arc(0, 0, r * 0.1, 0, TAU);
  g.fill();
  g.restore();
}
/** `half`: only what stands behind whoever sits in it, or only what stands before them. */
export function basket(g: Brush, x: number, y: number, w: number, full: boolean, half?: 'back' | 'front', tag = true) {
  const k = w / 170;
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  if (half !== 'front') {
    g.fillStyle = 'rgba(15,10,50,.42)';
    g.beginPath();
    g.ellipse(6, 0, 92, 15, 0, 0, TAU);
    g.fill();
    g.fillStyle = '#6b4636';
    g.beginPath();
    g.ellipse(0, -62, 80, 20, 0, 0, TAU);
    g.fill();
    g.fillStyle = '#f2e6d0';
    g.beginPath();
    g.ellipse(0, -60, 72, 16, 0, 0, TAU);
    g.fill();
  }
  if (half === 'back') {
    g.restore();
    return;
  }
  const br = 0,
    back = (cx: number, cy: number, rx: number, ry: number, c: string, c2: string, flip: number) => {
      g.fillStyle = c;
      g.beginPath();
      g.ellipse(cx, cy, rx, ry + br, 0, Math.PI, 0);
      g.lineTo(cx + rx, cy + 12);
      g.lineTo(cx - rx, cy + 12);
      g.fill();
      g.strokeStyle = c2;
      g.lineWidth = 5;
      for (let i = -1; i < 2; i++) {
        g.beginPath();
        g.moveTo(cx + i * rx * 0.36, cy - (ry + br) * Math.sqrt(1 - (i * 0.36) ** 2));
        g.quadraticCurveTo(cx + i * rx * 0.36 + 4 * flip, cy - ry * 0.6, cx + i * rx * 0.38 + 2, cy - ry * 0.32);
        g.stroke();
      }
    };
  if (full) back(-26, -58, 44, 34, '#d88f4c', '#b4662d', 1);
  if (full) back(34, -58, 38, 26, '#5b5f78', '#474a62', -1);
  g.fillStyle = '#d88f4c';
  if (full) for (const S of [-1, 1]) {
    g.beginPath();
    g.moveTo(-40 + S * 15 - 7, -84 - br);
    g.lineTo(-40 + S * 18, -106 - br);
    g.lineTo(-40 + S * 15 + 9, -80 - br);
    g.fill();
  }
  const b = pathOf([
    ...ell(0, -62, 82, 20, 0, 40).slice(0, 21).reverse(),
    [-82, -62],
    [-68, -8],
    ...ell(0, -9, 68, 14, 0, 40).slice(0, 21).reverse(),
    [68, -8],
    [82, -62],
  ]);
  gouache(g, b, '#c79a62', { tex: 0.4 });
  g.save();
  g.clip(b);
  for (let j = 0; j < 6; j++)
    for (let i = 0; i < 17; i++) {
      g.fillStyle = (i + j) % 2 ? '#a87545' : '#dcb57e';
      g.beginPath();
      g.ellipse(-84 + i * 10.6, -52 + j * 9.6 + 14 * Math.sqrt(Math.max(0, 1 - ((-84 + i * 10.6) / 84) ** 2)), 6.4, 4, 0, 0, TAU);
      g.fill();
    }
  g.fillStyle = 'rgba(50,25,60,.3)';
  g.fillRect(24, -90, 90, 110);
  g.restore();
  g.strokeStyle = '#e6c391';
  g.lineWidth = 7;
  g.beginPath();
  g.ellipse(0, -61, 81, 20, 0, 0.02, Math.PI - 0.02);
  g.stroke();
  g.strokeStyle = '#a87545';
  g.lineWidth = 2;
  g.setLineDash([6, 7]);
  g.beginPath();
  g.ellipse(0, -61, 81, 20, 0, 0.02, Math.PI - 0.02);
  g.stroke();
  g.setLineDash([]);
  if (half || !tag) { // its name hangs before it; and without a number a white tag says nothing (a player, 2026-12-29)
    g.restore();
    return;
  }
  g.save();
  g.translate(44, -18);
  g.rotate(-0.1);
  g.fillStyle = 'rgba(25,12,55,.3)';
  g.fill(rr(-24, -13, 52, 31, 4));
  const p = rr(-26, -16, 52, 31, 4);
  gouache(g, p, '#fbf3dd', { tex: 0.3 });
  g.restore();
  g.restore();
}

/** The sun with its light on the floor. */
export function sun(g: Brush, x: number, y: number, r: number) {
  g.save();
  g.translate(x, y);
  g.scale(r / 50, r / 50);
  g.fillStyle = '#f7a93a';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU, l = i % 2 ? 46 : 52;
    g.beginPath();
    g.moveTo(Math.cos(a - 0.17) * 30, Math.sin(a - 0.17) * 30);
    g.lineTo(Math.cos(a) * l, Math.sin(a) * l);
    g.lineTo(Math.cos(a + 0.17) * 30, Math.sin(a + 0.17) * 30);
    g.fill();
  }
  gouache(g, pathOf(ell(0, 0, 31, 31, 0, 50)), '#ffd447', { tex: 0.4, near: ['#ffe58a', '#fbb93c'], n: 14, box: [-30, -30, 60, 60], R: rng(3), w: 8, len: 30, a: 0.35 });
  g.strokeStyle = 'rgba(255,250,215,.85)';
  g.lineWidth = 4;
  g.lineCap = 'round';
  g.beginPath();
  g.arc(0, 0, 23, 3.4, 4.7);
  g.stroke();
  g.restore();
}

/** Someone under a blanket: two ears, and a tail it forgot. Feet at the origin, 100 high. */
export function blanket(g: Brush, x: number, y: number, s: number) {
  const R = rng(15);
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.lineCap = 'round';
  g.strokeStyle = '#3a3350';
  g.lineWidth = 11;
  g.stroke(pathOf(curve([[34, -5], [56, -2], [68, -14], [64, -32]], false), false));
  const p = pathOf(curve([
    [-52, 3], [-50, -22], [-38, -52], [-33, -78], [-33, -104], [-14, -92], [0, -95], [15, -92], [34, -105], [33, -78], [40, -50], [50, -22], [54, 3], [26, 7], [2, 4], [-26, 7],
  ]));
  gouache(g, p, '#e8dcc2', { tex: 0.35, near: ['#f6eedb', '#d5c4a4'], n: 22, box: [-55, -105, 112, 112], R, w: 9, len: 60, a: 0.3, ang: 1.4 });
  g.save();
  g.clip(p);
  for (let i = 0; i < 8; i++) {
    g.strokeStyle = ['#c93654', '#4d68b8', '#e9b64a'][i % 3];
    g.globalAlpha = 0.82;
    g.lineWidth = i % 3 ? 3.4 : 6;
    const yy = -96 + i * 15;
    g.beginPath();
    g.moveTo(-60, yy + 12);
    g.quadraticCurveTo(0, yy - 5, 60, yy + 12);
    g.stroke();
  }
  g.globalAlpha = 1;
  g.fillStyle = 'rgba(60,35,80,.26)';
  g.fill(pathOf(curve([[12, -92], [36, -108], [58, -30], [60, 10], [22, 10], [30, -40]])));
  g.strokeStyle = 'rgba(80,50,80,.4)';
  g.lineWidth = 2.4;
  for (const [a, b, c, d] of [[-18, -70, -34, 2], [8, -66, 4, 3], [24, -60, 32, 2]]) {
    g.beginPath();
    g.moveTo(a, b);
    g.quadraticCurveTo((a + c) / 2 + 5, (b + d) / 2, c, d);
    g.stroke();
  }
  g.restore();
  g.strokeStyle = '#fbf3dd';
  g.lineWidth = 2;
  for (let i = 0; i < 17; i++) {
    const X = -50 + i * 6.4;
    g.beginPath();
    g.moveTo(X, 3 + Math.sin(i * 0.8) * 2);
    g.lineTo(X + (R() - 0.5) * 3, 11);
    g.stroke();
  }
  g.restore();
}

/** The same blanket, slipped down to the shoulders of a cat its own side can see. */
export function drape(g: Brush, x: number, y: number, s: number) {
  const R = rng(16);
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  const p = pathOf(curve([[-54, 4], [-50, -20], [-36, -44], [-14, -40], [2, -32], [18, -41], [38, -44], [50, -20], [56, 4], [26, 8], [2, 5], [-26, 8]]));
  gouache(g, p, '#e8dcc2', { tex: 0.35, near: ['#f6eedb', '#d5c4a4'], n: 14, box: [-55, -46, 112, 54], R, w: 9, len: 50, a: 0.3, ang: 1.4 });
  g.save();
  g.clip(p);
  for (let i = 0; i < 4; i++) {
    g.strokeStyle = ['#c93654', '#4d68b8', '#e9b64a'][i % 3];
    g.globalAlpha = 0.82;
    g.lineWidth = i % 3 ? 3.4 : 6;
    g.beginPath();
    g.moveTo(-60, -34 + i * 14);
    g.quadraticCurveTo(0, -14 + i * 14, 60, -34 + i * 14);
    g.stroke();
  }
  g.restore();
  g.restore();
}

/** A cloud with two cats in it. */
export function dust(g: Brush, x: number, y: number, r: number) {
  const R = rng(31);
  g.save();
  g.translate(x, y);
  g.scale(r / 100, r / 100);
  for (const [a, l, col] of [[0.4, 96, '#3a3350'], [2.5, 92, '#d88f4c'], [4.1, 90, '#3a3350'], [5.4, 98, '#d88f4c']] as [number, number, string][]) {
    g.strokeStyle = col;
    g.lineWidth = 15;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(Math.cos(a + 0.4) * l * 0.6, Math.sin(a + 0.4) * l * 0.6, Math.cos(a) * l, Math.sin(a) * l);
    g.stroke();
  }
  for (let i = 0; i < 13; i++) {
    const a = (i / 13) * TAU, q = 48 + R() * 14;
    gouache(g, pathOf(furry(ell(Math.cos(a) * q, Math.sin(a) * q * 0.82, 30, 27, 0, 30), 4, 12, R, 0.3)), i % 2 ? '#f6ecd6' : '#e6d6ba', { tex: 0.3 });
  }
  gouache(g, pathOf(ell(0, 0, 58, 48, 0, 40)), '#fbf4e2', { tex: 0.3 });
  g.strokeStyle = '#8a7a90';
  g.lineWidth = 4;
  for (const [a, b] of [[-30, -14], [16, 16], [22, -22], [-16, 20]]) {
    g.beginPath();
    for (let i = 0; i < 22; i++) g.lineTo(a + Math.cos(i * 0.62) * i * 0.7, b + Math.sin(i * 0.62) * i * 0.7);
    g.stroke();
  }
  g.fillStyle = '#e04b72';
  for (let i = 0; i < 5; i++) {
    const a = i * 1.3 + 0.5, X = Math.cos(a) * 92, Y = Math.sin(a) * 78, S = new Path2D();
    for (let j = 0; j < 10; j++) S.lineTo(X + Math.cos((j * TAU) / 10) * (j % 2 ? 4 : 11), Y + Math.sin((j * TAU) / 10) * (j % 2 ? 4 : 11));
    g.fill(S);
  }
  g.restore();
}

/** The four kinds of cat, each a patch of felt with a picture of what the kind changes. */
/** See `patch`. */
export const COUNTED = -1;
export const PATCH = { sleek: '#23808f', fluffy: '#a9527f', scrappy: '#94391f', sneaky: '#453a75' } as const;
export type Kind = keyof typeof PATCH;

/** The rosette of a show, `r` its middle: who has won hangs in it. `torn`: grey, in two halves. */
export function rosette(g: Brush, x: number, y: number, r: number, torn: boolean) {
  const [light, dark, deep] = torn ? ['#b9b3c4', '#8f879f', '#665d78'] : ['#f08fa9', '#e04b72', '#a92c55'];
  const whole = () => {
    for (const S of [-1, 1]) {
      g.fillStyle = S < 0 ? deep : dark;
      g.fill(pathOf([[S * r * 0.15, r * 0.7], [S * r * 0.95, r * 1.86], [S * r * 0.45, r * 1.68], [S * r * 0.1, r * 1.95], [-S * r * 0.45, r * 0.8]]));
    }
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU;
      g.fillStyle = i % 2 ? dark : light;
      g.fill(pathOf(ell(Math.cos(a) * r, Math.sin(a) * r, r * 0.32, r * 0.32)));
    }
    g.fillStyle = deep;
    g.fill(pathOf(ell(0, 0, r * 0.98, r * 0.98, 0, 40)));
    g.fillStyle = torn ? '#d9d4de' : '#fff6e4';
    g.fill(pathOf(ell(0, 0, r * 0.8, r * 0.8, 0, 40)));
    g.fillStyle = torn ? '#8f879f' : '#e0a52e'; // a paw
    g.fill(pathOf(curve([[0, -r * 0.08], [r * 0.34, r * 0.24], [r * 0.24, r * 0.48], [0, r * 0.42], [-r * 0.24, r * 0.48], [-r * 0.34, r * 0.24]])));
    for (const [a, b] of [[-0.44, -0.08], [-0.17, -0.38], [0.17, -0.38], [0.44, -0.08]]) g.fill(pathOf(ell(a * r, b * r, r * 0.13, r * 0.19)));
  };
  g.save();
  g.translate(x, y);
  if (!torn) whole();
  else for (const S of [-1, 1]) {
    const crack = [[0, -60], [6, -34], [-7, -18], [8, -2], [-6, 14], [7, 30], [0, 70]];
    g.save();
    g.translate(S * r * 0.2, S * r * 0.12);
    g.rotate(S * 0.16);
    g.clip(pathOf([...crack, [S * 90, 70], [S * 90, -60]]));
    whole();
    g.restore();
  }
  g.restore();
}

/** A coin with so many pips on it, like a die, in a rosette when it wins: no number stands on it, or it would be read as the number of the cat it lies beside (a player, 2026-12-27). */
export function coin(g: Brush, x: number, y: number, r: number, pips: 1 | 5, won: boolean) {
  if (won) {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      g.fillStyle = i % 2 ? '#e04b72' : '#f08fa9';
      g.fill(pathOf(ell(x + Math.cos(a) * r * 1.22, y + Math.sin(a) * r * 1.22, r * 0.42, r * 0.42)));
    }
    g.fillStyle = '#fff6e4';
    g.fill(pathOf(ell(x, y, r * 1.2, r * 1.2, 0, 40)));
  } else {
    g.fillStyle = '#7a4a20';
    g.fill(pathOf(ell(x, y, r * 1.14, r * 1.14, 0, 40)));
  }
  g.fillStyle = won ? '#f5cd55' : '#b99a86';
  g.fill(pathOf(ell(x, y, r, r, 0, 40)));
  g.fillStyle = won ? '#2a2236' : '#5a3a26';
  const off = r * 0.44, at = pips === 1 ? [[0, 0]] : [[0, 0], [-off, -off], [off, -off], [-off, off], [off, off]];
  for (const [dx, dy] of at) g.fill(pathOf(ell(x + dx, y + dy, r * 0.2, r * 0.2)));
}

/** `leads`: by how much a Sleek cat is better when it leads; `COUNTED`: its number has that already, and only the arrow says why. */
export function patch(g: Brush, kind: Kind, leads = 0) {
  const R = rng(kind), felt = rr(-43, -43, 86, 86, 25), cream = '#fff4dc';
  g.save();
  g.lineCap = g.lineJoin = 'round';
  g.fillStyle = 'rgba(25,12,45,.4)';
  g.fill(rr(-44, -41, 92, 91, 28));
  g.fillStyle = cream;
  g.fill(rr(-48, -48, 96, 96, 29));
  gouache(g, felt, PATCH[kind], { tex: 0.4, near: [mix(PATCH[kind], '#ffffff', 0.8), mix(PATCH[kind], '#1d1238', 0.75)], n: 26, box: [-44, -44, 88, 88], R, w: 7, len: 34, a: 0.28, ang: 0.8 });
  if (kind === 'sleek') { // it leads, and is so much better
    const counted = leads === COUNTED, y = counted ? 0 : 30, z = counted ? 1.3 : 1;
    if (!counted) num(g, leads ? `+${leads}` : '+', -3, -9, 62, cream); // on a cat that lies in a house a number would look like what it does there
    g.strokeStyle = '#f5cd55';
    g.lineWidth = 9 * z;
    g.stroke(pathOf([[-26 * z, y], [24 * z, y]], false));
    g.stroke(pathOf([[(26 - 13 * z) * z, y - 11 * z * z], [26 * z, y], [(26 - 13 * z) * z, y + 11 * z * z]], false));
  } else if (kind === 'fluffy') { // it goes home, whoever wins
    g.fillStyle = cream;
    g.fill(pathOf([[-27, -4], [27, -4], [27, 33], [-27, 33]]));
    g.strokeStyle = cream;
    g.lineWidth = 12;
    g.stroke(pathOf([[-33, -3], [0, -31], [33, -3]], false));
    g.fill(pathOf([[-30, -2], [0, -29], [30, -2]]));
    g.fillStyle = PATCH.fluffy;
    g.fill(pathOf(ell(0, 18, 12, 10.5))); // a paw in the door
    for (const [x, y] of [[-15, 4], [-5.5, -4], [5.5, -4], [15, 4]]) g.fill(pathOf(ell(x, y, 4.6, 6.4)));
  } else if (kind === 'scrappy') { // the small one wins
    coin(g, 15, -13, 22, 5, false);
    coin(g, -13, 13, 18, 1, true);
  } else { // two eyes under a blanket
    g.save();
    g.clip(felt);
    g.fillStyle = '#1b1433';
    g.fillRect(-43, -43, 86, 86);
    for (const x of [-17, 17]) {
      g.fillStyle = '#ffe07a';
      g.fill(pathOf(ell(x, 19, 11.5, 10.5)));
      g.fillStyle = '#1b1433';
      g.fill(pathOf(ell(x, 19, 3, 9)));
    }
    const cloth = pathOf(curve([[-52, 14], [-46, -14], [-33, -40], [-14, -28], [0, -30], [14, -28], [33, -40], [46, -14], [52, 14], [34, 6], [17, 9], [0, 4], [-17, 9], [-34, 6]]));
    gouache(g, cloth, '#f3e7cc', { tex: 0.35 });
    g.clip(cloth);
    for (const [y, colour] of [[-20, '#4d68b8'], [-5, '#c93654']] as const) {
      g.strokeStyle = colour;
      g.lineWidth = 7;
      g.stroke(pathOf(curve([[-52, y + 9], [0, y], [52, y + 9]], false), false));
    }
    g.restore();
  }
  g.restore();
}

export type Sign = Kind | 'couch' | 'sunbeam' | 'bowl' | 'sick' | 'yarn' | 'yarn-off' | 'clock' | 'clock-off' | 'basket' | 'basket-rest' | 'basket-empty' | 'basket-back' | 'basket-front' | 'blanket' | 'drape' | 'dust';

/** The box of each, in units of its own: x, y, width, height round the origin the painter goes by. */
export const SIGN_BOX: Record<Sign, [number, number, number, number]> = {
  couch: [-60, -62, 120, 72], sunbeam: [-54, -54, 108, 108], bowl: [-60, -74, 120, 92], sick: [-60, -74, 120, 92],
  yarn: [-50, -50, 100, 100], 'yarn-off': [-50, -50, 100, 100], clock: [-56, -68, 112, 124], 'clock-off': [-56, -68, 112, 124],
  basket: [-88, -112, 176, 130], 'basket-rest': [-88, -112, 176, 130], 'basket-empty': [-88, -112, 176, 130], 'basket-back': [-88, -112, 176, 130], 'basket-front': [-88, -112, 176, 130], blanket: [-60, -114, 138, 130], drape: [-60, -52, 122, 66], dust: [-108, -104, 216, 208],
  sleek: [-50, -50, 100, 100], fluffy: [-50, -50, 100, 100], scrappy: [-50, -50, 100, 100], sneaky: [-50, -50, 100, 100],
};

/** One of the things above on a sheet of its own; `n` is the round on the clock, or how much better a Sleek cat leads. */
export function paintSign(name: Sign, px: number, n = 0): Sheet {
  const [x, y, w, h] = SIGN_BOX[name], c = canvas(w * px, h * px), g = brushOf(c);
  g.scale(px, px);
  g.translate(-x, -y);
  if (name === 'couch') couch(g, -57, 6, 114, PAL.couch);
  else if (name === 'sunbeam') sun(g, 0, 0, 52);
  else if (name === 'bowl' || name === 'sick') bowl(g, -2, 8, 104, name === 'sick' ? 1.3 : 0.75, name === 'sick');
  else if (name.startsWith('yarn')) yarn(g, 0, 0, 42, name === 'yarn');
  else if (name.startsWith('clock')) clock(g, 0, 0, 44, n, name === 'clock');
  else if (name.startsWith('basket')) basket(g, 0, 0, 170, name === 'basket' || name === 'basket-rest', name === 'basket-back' ? 'back' : name === 'basket-front' ? 'front' : undefined, name === 'basket');
  else if (name === 'blanket') blanket(g, 0, 0, 1);
  else if (name === 'drape') drape(g, 0, 0, 1);
  else if (name === 'dust') dust(g, 0, 0, 100);
  else patch(g, name as Kind, n || undefined);
  return c;
}

/** The food bowl as it stands in a room, `fill` 0 to 1.5 of what it holds: 164 wide and 130 high round its foot. */
export const BOWL_BOX = [-92, -112, 184, 130] as const;
export function paintBowl(px: number, fill: number, sick: boolean): Sheet {
  const [x, y, w, h] = BOWL_BOX, c = canvas(w * px, h * px), g = brushOf(c);
  g.scale(px, px);
  g.translate(-x, -y);
  bowl(g, 0, 0, 150, fill, sick);
  return c;
}
