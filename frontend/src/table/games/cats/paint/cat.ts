/** One cat from its coat and its pose: a body, a tail and a face, each on a sheet of its own so that they can move. */
import { CREAM, coatOf, type Coat } from './coats';
import { blob, edge, leaf, part, stripe, type Leaf } from './fur';
import { POSE, type Limbs, type Marks, type Pose, type PoseName } from './poses';
import { TAU, curve, ell, furry, limb, lerp, lum, mirror, mix, pathOf, rgba, rng, type Box, type Brush, type Poly, type Pt, type Rand, type Sheet } from './tools';
import { wear, wearBehind } from './wear';

/** A coat with its cat's own seed: the same cat has the same hairs in every pose. */
export type Drawn = Coat & { id: string };

export const HEADBOX: Box = [-56, -58, 112, 104];
/** Everything that lies on the base colour of a body or a leg. */
function coatOn(g: Brush, s: Coat, o: Marks & { body?: boolean }, R: Rand, box: Box) {
  const f = pathOf;
  if (s.shade) {
    g.fillStyle = rgba(s.shade, 0.45);
    g.beginPath();
    g.ellipse(box[0] + box[2] * 0.62, box[1] + box[3] * 0.34, box[2] * 0.3, box[3] * 0.2, 0.1, 0, TAU);
    g.fill();
  }
  if (s.toast) {
    const q = g.createLinearGradient(0, box[1] + box[3] * 0.1, 0, box[1] + box[3] * 0.7);
    q.addColorStop(0, rgba(s.toast, 0.85));
    q.addColorStop(0.35, rgba(s.toast, 0.3));
    q.addColorStop(1, rgba(s.toast, 0));
    if (o.body) {
      g.fillStyle = q;
      g.fillRect(-120, -120, 260, 300);
    }
  }
  if (s.blots)
    for (const [c, n, r] of s.blots)
      for (let i = 0; i < n * (o.body ? 1 : 0.4); i++) blob(g, box[0] + R() * box[2], box[1] + R() * box[3], r * (0.7 + R() * 0.6), c, R);
  if (s.points && o.body) {
    const q = g.createLinearGradient(box[0] + box[2], 0, box[0] + box[2] * 0.45, 0);
    q.addColorStop(0, rgba(s.points, 0.5));
    q.addColorStop(1, rgba(s.points, 0));
    g.fillStyle = q;
    g.fillRect(-120, -120, 260, 300);
  }
  if (s.split && o.body) {
    g.fillStyle = s.split;
    const at = box[0] + box[2] * 0.5;
    g.fill(f(furry(curve([[at, box[1] - 20], [at + 3, box[1] + box[3] * 0.4], [at - 3, box[1] + box[3] * 0.7], [at + 2, box[1] + box[3] + 20], [box[0] + box[2] + 30, box[1] + box[3] + 20], [box[0] + box[2] + 30, box[1] - 20]]), 1.6, 2.6, R)));
  }
  if (s.stripe && o.stripes) for (const p of o.stripes) stripe(g, p, s.slash ? 5.2 : 6.2, s.stripe, R);
  if (s.spots)
    for (let i = 0; i < (o.body ? 34 : 6); i++) {
      g.fillStyle = rgba(s.spots, 0.7);
      g.beginPath();
      g.ellipse(box[0] + R() * box[2], box[1] + R() * box[3], 1.6 + R() * 1.4, 1.2 + R(), R() * 3, 0, TAU);
      g.fill();
    }
  if (s.belly && o.belly) {
    g.fillStyle = s.belly;
    g.fill(f(furry(curve(o.belly), 1.6 + (s.fur || 0) * 2, 3, R, 0.3)));
  }
  if (s.bib && o.bib) {
    g.fillStyle = s.bib;
    g.fill(f(furry(curve(o.bib), 1.6 + (s.fur || 0) * 2, 3, R, 0.3)));
  }
  if (s.swirl && o.swirl) {
    const [x, y, r] = o.swirl;
    const p: Poly = [];
    for (let i = 0; i <= 50; i++) {
      const t = i / 50;
      p.push([x + Math.cos(t * 13) * r * (1.5 - t * 1.4), y + Math.sin(t * 13) * r * (1.3 - t * 1.2)]);
    }
    g.fillStyle = rgba(s.swirl, 0.85);
    g.fill(f(limb(p, (t) => 5.4 - t * 2.4, 2)));
  }
  if (s.chevrons && o.badge) {
    const [x, y, r] = o.badge;
    for (let i = 0; i < 3; i++) {
      g.strokeStyle = s.chevrons;
      g.lineWidth = r * 0.3;
      g.lineJoin = 'miter';
      g.lineCap = 'butt';
      g.beginPath();
      g.moveTo(x - r, y + i * r * 0.55 + r * 0.5);
      g.lineTo(x, y + i * r * 0.55);
      g.lineTo(x + r, y + i * r * 0.55 + r * 0.5);
      g.stroke();
    }
  }
}
const bounds = (p: Poly): Box => {
  let a = 1e9,
    b = 1e9,
    c = -1e9,
    d = -1e9;
  for (const [x, y] of p) {
    a = Math.min(a, x);
    b = Math.min(b, y);
    c = Math.max(c, x);
    d = Math.max(d, y);
  }
  return [a, b, c - a, d - b];
};

export function paintBody(L: Leaf, s: Drawn, P: Pose) {
  const R = rng(s.id + 'body'),
    W = s.w || 1,
    H = s.h || 1,
    [hx, hy] = P.head,
    X = (p: Poly): Poly => p.map(([x, y]) => [x * W, y * (P.hang ? 1 : H)]),
    [amp, per] = edge(s);
  const flow = (x: number, y: number) => Math.atan2(y - hy * H + 8, (x - hx * W) * 1.1 + 0.01),
    ink = lum(s.coat) < 0.3 ? 'rgba(170,175,220,.3)' : 'rgba(60,35,70,.42)';
  const B: Limbs = {
    body(line, m) {
      const own = P.step ? rng(s.id + 'walks') : R, p = curve(X(line));
      const b = bounds(p);
      const o = {
        body: true,
        stripes: m.stripes?.map(X),
        bib: m.bib && X(m.bib),
        belly: m.belly && X(m.belly),
        swirl: m.swirl && [m.swirl[0] * W, m.swirl[1] * H, m.swirl[2]],
        badge: m.badge && [m.badge[0] * W, m.badge[1] * H, m.badge[2]],
      };
      part(L, furry(p, amp, per, own, 0.8), s.coat, (g) => coatOn(g, s, o, own, b), { R: own, flow, len: 3.6 + (s.fur || 0) * 3 });
    },
    leg(line, w, _front, air) {
      const p = X(line);
      const k = (s.fur ?? 0) > 0.6 ? 1.18 : 1,
        q = limb(p, [w[0] * k, w[1] * k]),
        b = bounds(q),
        e = p[p.length - 1],
        c = s.points ? mix(s.coat, s.points, 0.75) : s.coat;
      part(
        L,
        furry(q, amp * 0.4, per * 0.8, R, 0.8),
        c,
        (g) => {
          coatOn(g, { ...s, chevrons: undefined, swirl: undefined, toast: undefined, bib: undefined, belly: undefined, shade: undefined, points: undefined }, {}, R, b);
          if (s.stripe)
            for (let i = 1; i < 4; i++) {
              const m = q.mid[Math.floor(q.mid.length * (0.2 + i * 0.19))];
              g.strokeStyle = rgba(s.stripe, 0.8);
              g.lineWidth = 2.1;
              g.beginPath();
              g.moveTo(m[0] - 9, m[1] - 1.5);
              g.quadraticCurveTo(m[0], m[1] + 2.4, m[0] + 9, m[1] - 1.5);
              g.stroke();
            }
          const cap = (r: number, col: string) => {
            g.fillStyle = col;
            g.fill(pathOf(furry(ell(e[0], e[1], r, r), 1, 2.4, R)));
          };
          if (s.socks) cap(13, s.socks);
          if (s.toes) cap(6.5, s.toes);
        },
        { R, flow, hair: 0.7, deep: 0.6, len: 3.4 },
      );
      const g = L.g,
        d = Math.atan2(e[1] - p[p.length - 2][1], e[0] - p[p.length - 2][0]);
      g.strokeStyle = s.socks || s.toes ? 'rgba(80,50,80,.45)' : ink;
      g.lineWidth = 0.8;
      g.lineCap = 'round';
      if (air) {
        g.fillStyle = '#e8a0a2';
        g.beginPath();
        g.ellipse(e[0] - 0.5, e[1] - 0.5, 2.5, 2, d, 0, TAU);
        g.fill();
        for (let i = -1; i < 2; i++) {
          g.beginPath();
          g.arc(e[0] + Math.cos(d + i * 0.85) * 3.5, e[1] + Math.sin(d + i * 0.85) * 3.5, 0.95, 0, TAU);
          g.fill();
        }
      } else
        for (const k of [-1.7, 1.7]) {
          g.beginPath();
          g.moveTo(e[0] + Math.cos(d) * 4.4 - Math.sin(d) * k, e[1] + Math.sin(d) * 4.4 + Math.cos(d) * k);
          g.lineTo(e[0] + Math.cos(d) * 1.8 - Math.sin(d) * k, e[1] + Math.sin(d) * 1.8 + Math.cos(d) * k);
          g.stroke();
        }
    },
    paw(x0, y, a, b) {
      const x = x0 * W;
      const c = s.socks || s.toes || (s.points ? mix(s.coat, s.points, 0.75) : s.coat);
      part(L, furry(ell(x, y, a, b), amp * 0.3, per, R), c, null, { R, flow, hair: 0.6, deep: 0.35 });
      const g = L.g;
      g.strokeStyle = 'rgba(70,45,75,.42)';
      g.lineWidth = 0.8;
      g.lineCap = 'round';
      for (const k of [-2.2, 1.4]) {
        g.beginPath();
        g.moveTo(x + k, y + b * 0.2);
        g.lineTo(x + k - 0.3, y + b * 0.85);
        g.stroke();
      }
    },
    line(line, w) {
      const p = X(line);
      const g = L.g;
      g.fillStyle = ink;
      g.fill(pathOf(limb(p, (t) => w * 1.5 * Math.sin(0.25 + t * 2.7))));
    },
  };
  P.body(B);
}
export function paintTail(L: Leaf, s: Drawn, P: Pose) {
  const R = rng(s.id + 'tail'),
    W = s.w || 1,
    T = P.tail,
    k = 1 + (s.fur || 0) * 0.75,
    p = T.pts.map(([x, y]) => [x * (P.hang ? 1 : W), y]),
    q = limb(p, (t) => lerp(T.w[0], T.w[1], t) * (k + ((s.fur ?? 0) > 0.6 ? Math.sin(t * 3) * 0.35 : 0)) * (t > 0.86 ? 1 - (t - 0.86) * 2 : 1)),
    [amp, per] = edge(s),
    c = s.darktail || (s.points ? s.points : s.coat);
  part(
    L,
    furry(q, amp * 0.8 + 0.4, per * 0.9, R, 1),
    c,
    (g) => {
      if (s.stripe || s.swirl)
        for (let i = 1; i < 7; i++) {
          const m = q.mid[Math.floor(q.mid.length * (0.12 + i * 0.13))];
          if (!m) continue;
          const n = q.mid[Math.min(q.mid.length - 1, Math.floor(q.mid.length * (0.12 + i * 0.13)) + 2)],
            d = Math.atan2(n[1] - m[1], n[0] - m[0]) + Math.PI / 2;
          g.strokeStyle = rgba(s.stripe ?? s.swirl!, 0.8);
          g.lineWidth = 3;
          g.beginPath();
          g.moveTo(m[0] - Math.cos(d) * 11, m[1] - Math.sin(d) * 11);
          g.lineTo(m[0] + Math.cos(d) * 11, m[1] + Math.sin(d) * 11);
          g.stroke();
        }
      if (s.socks || s.toast) {
        const e = p[p.length - 1];
        g.fillStyle = s.socks ?? s.toast!;
        g.fill(pathOf(furry(ell(e[0], e[1], 10, 10), 1.5, 3, R)));
      }
    },
    { R, hair: 0.8, deep: 0.6, flow: () => 0.4 },
  );
}

export interface Mien {
  eyes?: 'open' | 'shut' | 'half' | 'happy' | 'wide' | 'dizzy';
  ears?: 'up' | 'back' | 'twitch';
  /** Which way it looks: -1 left, 1 right. */
  look?: number;
  sick?: boolean;
  /** It glares at somebody. */
  cross?: boolean;
}
export function paintHead(L: Leaf, s: Drawn, o: Mien = {}) {
  const { eyes = 'open', ears = 'up', look = 0, sick = false, cross = false } = o,
    R = rng(s.id + 'head'),
    g = L.g,
    [amp, per] = edge(s),
    dark = lum(s.coat) < 0.3,
    D = s.round ? 1.05 : 1;
  const earCol = s.points || s.coat;
  wearBehind(L, s, R);
  // ears
  for (const S of [-1, 1]) {
    const back = ears === 'back',
      tw = ears === 'twitch' && S > 0,
      tip = back ? [34, -17] : tw ? [25, -29] : [18, -36],
      a = back ? [8, -16] : [3.5, -15],
      b = back ? [21, -3] : [22.5, -4],
      q = (u: Pt, v: Pt, w: Pt): Poly =>
        [0, 0.25, 0.5, 0.75].map((t) => [
          (1 - t) ** 2 * u[0] + 2 * t * (1 - t) * v[0] + t * t * w[0],
          (1 - t) ** 2 * u[1] + 2 * t * (1 - t) * v[1] + t * t * w[1],
        ]);
    const m1 = [(a[0] + tip[0]) / 2 - 1.5, (a[1] + tip[1]) / 2 - 2.5],
      m2 = [(tip[0] + b[0]) / 2 + 3, (tip[1] + b[1]) / 2 - 1];
    let e = [...q(a, m1, tip), ...q(tip, m2, b), b, [12, 0]];
    if (s.torn && (S > 0 || s.torn > 1)) {
      e = [
        ...q(a, m1, tip),
        tip,
        [tip[0] + 1.5, tip[1] + 7],
        [tip[0] - 3.5, tip[1] + 10],
        [tip[0] + 3.2, tip[1] + 14],
        [tip[0] + 0.5, tip[1] + 18],
        b,
        [12, 0],
      ];
    }
    e = e.map(([x, y]) => [x * S, y]);
    const col = s.eyepatch && S < 0 ? s.eyepatch : s.eyepatch2 && S > 0 ? s.eyepatch2 : s.toast || earCol;
    part(L, furry(e, amp * 0.35, per, R, 0.3), col, null, { R, hair: 0.6, deep: 0.4, flow: () => -1.6 });
    const c = [a, tip, b].reduce((u, v) => [u[0] + v[0] / 3, u[1] + v[1] / 3], [0, 0]),
      k = 0.58;
    g.fillStyle = dark ? '#7a5a74' : '#e9a9a4';
    g.beginPath();
    [a, tip, b].forEach(([x, y], i) => {
      const X = (c[0] + (x - c[0]) * k) * S,
        Y = c[1] + (y - c[1]) * k + 1.2;
      if (i) g.lineTo(X, Y);
      else g.moveTo(X, Y);
    });
    g.closePath();
    g.fill();
    g.strokeStyle = dark ? 'rgba(180,170,210,.35)' : rgba(mix(s.coat, '#ffffff', 0.5), 0.9);
    g.lineWidth = 0.8;
    for (let i = 0; i < 6; i++) {
      g.beginPath();
      g.moveTo((a[0] + 1 + i * 1.4) * S, a[1] + i * 1.4);
      g.lineTo((a[0] + 5 + i * 1.6) * S, a[1] - 7 + i * 1.2);
      g.stroke();
    }
    if (s.tips) {
      g.strokeStyle = '#2b2028';
      g.lineCap = 'round';
      for (const d of [-1.4, 0, 1.4]) {
        g.lineWidth = s.tips / 5;
        g.beginPath();
        g.moveTo(tip[0] * S, tip[1] + 2);
        g.quadraticCurveTo((tip[0] + d) * S, tip[1] - s.tips * 0.5, (tip[0] + 1.5 + d * 1.6) * S, tip[1] - s.tips);
        g.stroke();
      }
    }
  }
  // the head
  const w = 23.5 * D,
    half = [[0, -17.5], [9.5, -17.8], [18, -12.5], [w, -2], [w + 0.4, 7], [18.5 * D, 15.5], [9, 20.5], [0, 21.8]],
    head = curve(mirror(half));
  part(
    L,
    furry(head, amp * 0.9, per, R, 0.7, (_x, y) => (y > -8 ? 1 : 0.35)),
    s.coat,
    (c) => {
      if (s.points) {
        const q = c.createRadialGradient(0, 5, 3, 0, 4, 22);
        q.addColorStop(0, s.points);
        q.addColorStop(0.55, rgba(s.points, 0.75));
        q.addColorStop(1, rgba(s.points, 0));
        c.fillStyle = q;
        c.fillRect(-60, -60, 120, 120);
      }
      if (s.toast) {
        const q = c.createLinearGradient(0, -20, 0, 2);
        q.addColorStop(0, rgba(s.toast, 0.7));
        q.addColorStop(1, rgba(s.toast, 0));
        c.fillStyle = q;
        c.fillRect(-60, -60, 120, 120);
      }
      if (s.shade) {
        c.fillStyle = rgba(s.shade, 0.4);
        c.beginPath();
        c.ellipse(0, -14, 13, 8, 0, 0, TAU);
        c.fill();
      }
      if (s.eyepatch) {
        c.fillStyle = s.eyepatch;
        c.fill(pathOf(furry(curve([[-4, -24], [-2, -8], [-5, 4], [-14, 8], [-25, 4], [-30, -16]]), 1.4, 2.4, R)));
      }
      if (s.eyepatch2) {
        c.fillStyle = s.eyepatch2;
        c.fill(pathOf(furry(curve([[6, -24], [7, -10], [13, -3], [24, -2], [30, -16]]), 1.4, 2.4, R)));
      }
      if (s.blots && !s.eyepatch2) for (let i = 0; i < 3; i++) blob(c, (R() - 0.3) * 34, -14 + R() * 26, 3 + R() * 3, s.blots[0][0], R);
      if (s.split) {
        c.fillStyle = s.split;
        c.fill(pathOf(furry(curve([[0, -30], [1.5, -8], [-1, 6], [1, 30], [40, 30], [40, -30]]), 1.2, 2.2, R)));
      }
      if (s.stripe) {
        const M = s.slash ? 3.4 : 3;
        for (const [a, b, d] of [
          [[0, -20], [0, -13], [0, -7]],
          [[-6, -20], [-5.5, -14], [-4, -8]],
          [[6, -20], [5.5, -14], [4, -8]],
          [[-25, 1], [-19, 3], [-15, 5]],
          [[25, 1], [19, 3], [15, 5]],
          [[-24, 9], [-18, 10], [-14, 10]],
          [[24, 9], [18, 10], [14, 10]],
          [[-20, -11], [-15, -9], [-12, -8]],
          [[20, -11], [15, -9], [12, -8]],
        ])
          stripe(c, [a, b, d], M, s.stripe, R);
      }
      if (s.swirl) {
        c.fillStyle = rgba(s.swirl, 0.8);
        const p = [];
        for (let i = 0; i <= 30; i++) {
          const t = i / 30;
          p.push([Math.cos(t * 9) * 7 * (1 - t * 0.85), -13 + Math.sin(t * 9) * 5 * (1 - t * 0.85)]);
        }
        c.fill(pathOf(limb(p, [2.6, 1.6], 2)));
      }
      if (s.spots)
        for (let i = 0; i < 9; i++) {
          c.fillStyle = rgba(s.spots, 0.7);
          c.beginPath();
          c.arc((R() - 0.5) * 30, -17 + R() * 10, 1.2 + R(), 0, TAU);
          c.fill();
        }
      const light = s.light || s.bib || CREAM;
      c.fillStyle = light;
      if (s.face === 'blaze')
        c.fill(pathOf(furry(curve([[0, -19], [2.4, -8], [5, 2], [13, 8], [14, 17], [0, 27], [-14, 17], [-13, 8], [-5, 2], [-2.4, -8]]), 0.9, 2, R)));
      if (s.face === 'muzzle') {
        c.fill(pathOf(furry(curve([[0, 1.5], [6, 4], [12, 9], [11, 17], [0, 26], [-11, 17], [-12, 9], [-6, 4]]), 1, 2, R)));
        for (const S of [-1, 1]) {
          c.globalAlpha = 0.7;
          c.beginPath();
          c.ellipse(9.5 * S, -6.5, 5, 1.7, 0.2 * S, 0, TAU);
          c.fill();
          c.globalAlpha = 1;
        }
      }
      if (s.mask) {
        c.fillStyle = s.mask;
        c.fill(pathOf(furry(curve([[-27, -7], [-12, -9.5], [0, -5], [12, -9.5], [27, -7], [26, 5], [12, 7.5], [0, 3], [-12, 7.5], [-26, 5]]), 0.7, 2, R)));
      }
      if (sick) {
        const q = c.createRadialGradient(0, 11, 2, 0, 9, 24);
        q.addColorStop(0, 'rgba(142,190,70,.85)');
        q.addColorStop(1, 'rgba(142,190,70,.12)');
        c.fillStyle = q;
        c.fillRect(-60, -60, 120, 120);
      }
    },
    { R, flow: (x, y) => Math.atan2(y - 3, x * 1.4 + 0.01), hair: 0.9, len: 3 + (s.fur || 0) * 2, deep: 0.75 },
  );
  // cheeks above the mouth
  const pale = s.face === 'blaze' || s.face === 'muzzle' ? s.light ?? s.bib ?? CREAM : mix(s.points || s.coat, '#ffffff', dark || s.points ? 0.1 : 0.3);
  for (const S of [-1, 1]) {
    g.fillStyle = pale;
    g.beginPath();
    g.ellipse(4.6 * S + look * 0.8, 10.6, 6, 4.9, 0.12 * S, 0, TAU);
    g.fill();
  }
  // eyes
  const E = (S: number) => {
    const ex = 10 * S + look * 1.6,
      closed = eyes === 'shut' || ((s.wink || s.wear === 'patch') && S > 0),
      happy = eyes === 'happy',
      wide = eyes === 'wide' || (eyes === 'open' && !!s.startled && !cross);
    g.lineCap = 'round';
    const lidCol = dark
        ? '#0f0e18'
        : mix(s.eyepatch && S < 0 ? s.eyepatch : s.eyepatch2 && S > 0 ? s.eyepatch2 : s.points || s.coat, '#1d1424', 0.72),
      pen = dark ? '#a9aed6' : lidCol;
    if (eyes === 'dizzy') {
      g.strokeStyle = pen;
      g.lineWidth = 1.7;
      g.beginPath();
      for (let i = 0; i < 40; i++) {
        const t = i / 39,
          r = 5.6 * t;
        g.lineTo(ex + Math.cos(t * 13 * S) * r, Math.sin(t * 13) * r * 0.95);
      }
      g.stroke();
      return;
    }
    if (happy) {
      g.strokeStyle = pen;
      g.lineWidth = 1.9;
      g.beginPath();
      g.moveTo(ex - 5.4, 2);
      g.quadraticCurveTo(ex, -5.6, ex + 5.4, 2);
      g.stroke();
      return;
    }
    if (closed) {
      g.strokeStyle = pen;
      g.lineWidth = 1.8;
      g.beginPath();
      g.moveTo(ex - 5.6, -1);
      g.quadraticCurveTo(ex, 4.8, ex + 5.6, -1);
      g.stroke();
      if (s.wink) {
        g.lineWidth = 1.2;
        g.strokeStyle = 'rgba(190,90,100,.9)';
        g.beginPath();
        g.moveTo(ex - 3, -9);
        g.lineTo(ex + 3.5, 8);
        g.stroke();
      }
      return;
    }
    let up = 8.6,
      lo = 7,
      tilt = cross ? 5 : s.slit || s.angry ? 2.6 : 1.2;
    const lid = eyes === 'half' ? 0.55 : wide ? 0 : cross ? 0.24 : s.lid || (s.slit ? 0.2 : 0);
    if (wide) {
      up = 10.2;
      lo = 9;
    }
    if (s.angry && !wide && !cross) tilt = 4;
    const a = [ex - 6.3 * S, 1.6 + tilt * 0.5],
      b = [ex + 6.6 * S, -tilt],
      eye = new Path2D();
    eye.moveTo(a[0], a[1]);
    eye.bezierCurveTo(ex - 4 * S, -up, ex + 5 * S, -up - tilt * 0.5, b[0], b[1]);
    eye.bezierCurveTo(ex + 5 * S, lo - tilt * 0.3, ex - 3 * S, lo + 1, a[0], a[1]);
    g.fillStyle = lidCol;
    g.save();
    g.translate(ex, 0);
    g.scale(1.16, 1.18);
    g.translate(-ex, 0.1);
    g.fill(eye);
    g.restore();
    g.save();
    g.clip(eye);
    g.fillStyle = s.eye;
    g.fillRect(ex - 12, -14, 24, 28);
    g.fillStyle = 'rgba(20,20,50,.28)';
    g.fillRect(ex - 12, -14, 24, 10.5);
    g.fillStyle = 'rgba(255,255,230,.35)';
    g.beginPath();
    g.ellipse(ex, 5, 6, 3, 0, 0, TAU);
    g.fill();
    const pw = wide ? 4.1 : s.slit ? 1.25 : 2.3,
      px = ex + look * 2.4;
    g.fillStyle = '#15101c';
    g.beginPath();
    g.ellipse(px, 0, pw, 6.3, 0, 0, TAU);
    g.fill();
    if (lid) {
      g.fillStyle = dark
        ? mix(s.coat, '#8088b8', 0.18)
        : mix(s.eyepatch && S < 0 ? s.eyepatch : s.eyepatch2 && S > 0 ? s.eyepatch2 : s.points || s.coat, '#5a3f66', 0.18);
      g.fillRect(ex - 12, -14, 24, 8 + lid * 10);
      g.fillStyle = lidCol;
      g.fillRect(ex - 12, -6.4 + lid * 10, 24, 1.5);
    }
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(px - 1.9, -2.4 + lid * 4, 1.45, 0, TAU);
    g.fill();
    g.restore();
  };
  E(-1);
  E(1);
  if (s.scar) {
    g.strokeStyle = '#d99a9c';
    g.lineWidth = 1.3;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-15, 8);
    g.lineTo(-8, 13);
    g.moveTo(-13.5, 12.4);
    g.lineTo(-10.5, 8.6);
    g.stroke();
  }
  // nose, mouth, whiskers
  const nx = look * 1.4;
  g.fillStyle = s.nose || (dark ? '#5a4a62' : '#df8f8c');
  g.beginPath();
  g.moveTo(nx - 3.3, 5.4);
  g.quadraticCurveTo(nx, 4.2, nx + 3.3, 5.4);
  g.quadraticCurveTo(nx + 2, 8.4, nx, 8.9);
  g.quadraticCurveTo(nx - 2, 8.4, nx - 3.3, 5.4);
  g.fill();
  g.strokeStyle = lum(pale) < 0.3 ? 'rgba(170,170,210,.6)' : 'rgba(70,40,70,.75)';
  g.lineWidth = 1.05;
  g.lineCap = 'round';
  if ((s.yowl && eyes !== 'shut') || sick) {
    g.fillStyle = '#6b2338';
    g.beginPath();
    g.ellipse(nx, 15, 5, sick ? 3.6 : 6, 0, 0, TAU);
    g.fill();
    g.fillStyle = '#ee8f98';
    g.beginPath();
    g.ellipse(nx, sick ? 18.5 : 18, 3.4, sick ? 4.4 : 2.6, 0, 0, TAU);
    g.fill();
    if (!sick) {
      g.fillStyle = '#fff8ea';
      for (const S of [-1, 1]) {
        g.beginPath();
        g.moveTo(nx + S * 3.9, 10.6);
        g.lineTo(nx + S * 2.2, 10.2);
        g.lineTo(nx + S * 2.8, 14);
        g.fill();
      }
    }
  } else {
    g.beginPath();
    g.moveTo(nx, 8.9);
    g.lineTo(nx, 11);
    g.moveTo(nx - 6.2, 11.4);
    g.quadraticCurveTo(nx - 3.6, 15.2, nx, 11);
    g.quadraticCurveTo(nx + 3.6, 15.2, nx + 6.2, 11.4);
    g.stroke();
    if (s.tooth) {
      g.fillStyle = '#fffaf0';
      for (const S of s.tooth > 1 ? [-1, 1] : [1]) {
        g.beginPath();
        g.moveTo(nx + S * 2, 12.4);
        g.lineTo(nx + S * 4.9, 12.2);
        g.lineTo(nx + S * 3.6, 17);
        g.fill();
      }
    }
  }
  const wl = 1 * (s.whisk || 1),
    wc = lum(s.coat) > 0.55 && s.face !== 'blaze' ? 'rgba(110,85,110,.6)' : 'rgba(255,252,244,.9)';
  g.strokeStyle = wc;
  for (const S of [-1, 1])
    for (let i = 0; i < 3; i++) {
      g.lineWidth = s.whisk ? 1.1 : 0.75;
      g.beginPath();
      g.moveTo(S * 9 + nx, 9.5 + i * 2.2);
      g.quadraticCurveTo(S * (19 * wl), 5 + i * 4.5 - (s.whisk ? 5 : 0), S * (30 * (wl > 1 ? 1.35 : 1)), (s.whisk ? -2 : 6) + i * (s.whisk ? 8 : 6));
      g.stroke();
    }
  wear(L, s, R);
}

/** How it feels, which is all the choice there is: ears up, ears back (it loses), ears back and a glare (there is somebody to fight), or sick. */
export type Mood = 'up' | 'back' | 'cross' | 'sick';

export interface Painted {
  /** What the body and the tail show, in the cat's own units; the head shows `HEADBOX` around `head`. */
  box: Box;
  body: Sheet;
  tail: Sheet;
  open: Sheet;
  shut: Sheet;
}

/** Where everything of a drawn cat is, in its own units: what the page needs to put the sheets together and to move them. */
export interface Frame {
  box: Box;
  head: number[];
  tail: { x: number; y: number; front: boolean; still: boolean };
  tag: number[] | null;
  shadow: number[] | null;
  /** The pose itself keeps the eyes as they are: it does not blink. */
  blinks: boolean;
  size: number;
  pose: Pose;
}

export function frameOf(key: string, name: PoseName, mood: Mood = 'up'): Frame {
  const s = coatOf(key), P = POSE[name], w = s.w ?? 1, h = P.hang ? 1 : s.h ?? 1;
  return {
    box: [P.box[0] * w - 4, P.box[1] - 8, P.box[2] * w + 8, P.box[3] + 12],
    head: [P.head[0] * w, P.head[1] * h, P.head[2], P.head[3] * (s.hs ?? 1)],
    tail: { x: P.tail.base[0] * (P.hang ? 1 : w), y: P.tail.base[1], front: !!P.tail.front, still: !!P.tail.still },
    tag: P.tag ? [P.tag[0] * w, P.tag[1] * h] : null,
    shadow: P.shadow ? [P.shadow[0] * w, P.shadow[1], P.shadow[2] * w, P.shadow[3]] : null,
    blinks: mood !== 'sick' && !P.sleep && !P.down && !P.happy && !P.dizzy,
    size: s.size ?? 1,
    pose: P,
  };
}

/** The sheets of a cat, `px` pixels to a unit. */
export function paintCat(key: string, name: PoseName, px: number, mood: Mood = 'up'): Painted {
  const s: Drawn = { ...coatOf(key), id: key }, P = POSE[name], { box } = frameOf(key, name, mood);
  const body = leaf(box, px), tail = leaf(box, px);
  paintBody(body, s, P);
  paintTail(tail, s, P);
  const face = (o: Mien) => {
    const L = leaf(HEADBOX, px);
    paintHead(L, s, o);
    return L.c;
  };
  const sick = mood === 'sick', ears = mood === 'up' ? 'up' : 'back';
  const open = face({ eyes: sick || P.dizzy ? 'dizzy' : P.wide ? 'wide' : P.half ? 'half' : P.happy ? 'happy' : P.sleep || P.down ? 'shut' : 'open', ears, sick, cross: mood === 'cross' });
  const shut = P.sleep || sick || P.dizzy || P.down || P.happy ? open : face({ eyes: 'shut', ears });
  return { box, body: body.c, tail: tail.c, open, shut };
}

/** Another face for a head whose body stays as it is: it looks aside, or yawns. */
export type Face = 'left' | 'right' | 'yawn';

export function paintFace(key: string, name: PoseName, px: number, face: Face): Sheet {
  const s: Drawn = { ...coatOf(key), id: key }, L = leaf(HEADBOX, px);
  paintHead(L, face === 'yawn' ? { ...s, yowl: true } : s, face === 'yawn' ? { eyes: 'happy', ears: 'back' } : { eyes: POSE[name].half ? 'half' : 'open', look: face === 'left' ? -1.7 : 1.7 });
  return L.c;
}
