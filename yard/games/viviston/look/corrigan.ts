// Corrigan and its moons, out of their paintings: the planet with its storm, the sun on it from the upper left and its other side in its own night; its ring, painted as it is seen from straight above and laid flat here, half of it behind the planet and half before it, with the shadow of the planet on it (asked for so, 2026-12-23). The chart and the crossing after it draw it from here.
import { type Painting, picture, url } from './art.ts';
import { seen, sharpened, whenSharp } from './softly.ts';

type G = CanvasRenderingContext2D;
type P = readonly [x: number, y: number];
/** Its middle and how large it is; how the ring is turned in the page, and how far we are above its plane; `far`: how far off we are, and `bow`: how much lower what is near us lies for it, 0 where no depth is wanted. The ring from where to where, in radii of the planet. */
export type Body = { readonly x: number; readonly y: number; readonly r: number; readonly roll: number; readonly tilt: number; readonly far: number; readonly bow: number; readonly ring: readonly [inner: number, outer: number]; /** The sun stands behind it: only its edge burns. */ readonly behind?: true };
const DARK = '13,3,16', TAU = Math.PI * 2;

/** A place in the plane of the ring, `r` from the middle, as a turn from the right towards us; and how large what lies there is. */
export function there({ x: X, y: Y, r: R, roll, tilt, far, bow }: Body, r: number, a: number): readonly [x: number, y: number, near: number] {
  const x = Math.cos(a) * r, z = Math.sin(a) * r, k = 1 / (1 - z / far), [px, py] = [x * k, z * tilt * k * (1 + bow * Math.max(0, z / R))], [c, s] = [Math.cos(roll), Math.sin(roll)];
  return [X + px * c - py * s, Y + px * s + py * c, k];
}
/** The paintings of them. */
export type Painted = { readonly globe: Painting; readonly ring: Painting; readonly moons: readonly Painting[] };
export const SKY: readonly string[] = ['corrigan', 'corrigan-rings', 'moon-crater', 'moon-ice', 'moon-lump', 'moon-mine'];
const of = ([globe, ring, ...moons]: readonly Painting[]): Painted => ({ globe: globe!, ring: ring!, moons });
/** Those that are here already. */
export const painted = (): Painted | null => { const all = SKY.flatMap((name) => seen(url(name)) ?? []); return all.length < SKY.length ? null : of(all); };
export const paintings = async (): Promise<Painted> => of(await Promise.all(SKY.map(picture)));
/** Settles when they are to be painted once more, for they stood softly; null: never. */
export const sharper = ({ globe, ring, moons }: Painted): Promise<unknown> | null => sharpened([globe, ring, ...moons]);

/** In the paintings: how many radii of the planet its picture is wide, and those of a moon; where the ring begins, in shares of its outer edge. */
const WIDE = { globe: 2.008, moon: 2.5 } as const, HOLE = 0.461;
const sheet = (w: number, h: number): G => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) }).getContext('2d', { willReadFrequently: true }) as G;

function globe(g: G, { x, y, r, roll, behind }: Body, im: Painting): void {
  if (behind) return eclipse(g, x, y, r);
  // Its bands lie as its ring does.
  const w = WIDE.globe * r; g.save(); g.translate(x, y); g.rotate(roll); g.imageSmoothingQuality = 'high'; g.drawImage(im, -w / 2, -w / 2, w, w); g.restore();
  // It is the largest thing on its page and the quietest: away from the sun it sinks into its night, and all that is read stands out before it.
  const night = g.createLinearGradient(x - 0.62 * r, y - 0.78 * r, x + 0.5 * r, y + 0.8 * r); night.addColorStop(0, `rgba(${DARK},.18)`); night.addColorStop(0.4, `rgba(${DARK},.5)`); night.addColorStop(0.75, `rgba(${DARK},.78)`); night.addColorStop(1, `rgba(${DARK},.9)`); g.fillStyle = night; g.beginPath(); g.arc(x, y, r * 1.002, 0, TAU); g.fill();
}

/** It stands before the sun: all of it is night, and along its upper left edge the light comes round it through its air. */
function eclipse(g: G, x: number, y: number, r: number): void {
  const [sx, sy] = [x - 0.66 * r, y - 0.75 * r], halo = g.createRadialGradient(sx, sy, 0, sx, sy, 1.15 * r); halo.addColorStop(0, 'rgba(255,206,160,.5)'); halo.addColorStop(0.18, 'rgba(240,140,120,.2)'); halo.addColorStop(0.5, 'rgba(150,70,110,.08)'); halo.addColorStop(1, 'rgba(150,70,110,0)'); g.fillStyle = halo; g.fillRect(sx - 1.2 * r, sy - 1.2 * r, 2.4 * r, 2.4 * r);
  g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = 'rgb(9,3,13)'; g.fill(); g.save(); g.clip();
  // Its air, thinner and thinner inwards; it burns where the sun is and is out on the other side.
  for (let i = 0; i < 26; i++) { const t = i / 26, edge = g.createLinearGradient(sx, sy, x + 0.2 * r, y + 0.25 * r); edge.addColorStop(0, `rgba(255,${Math.round(236 - 130 * t)},${Math.round(208 - 96 * t)},${(0.5 * (1 - t) ** 2.4).toFixed(3)})`); edge.addColorStop(0.5, `rgba(226,104,110,${(0.2 * (1 - t) ** 2.4).toFixed(3)})`); edge.addColorStop(1, 'rgba(120,50,90,0)'); g.strokeStyle = edge; g.lineWidth = r * (0.004 + 0.11 * t); g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); }
  g.restore();
}

/** The ring from straight above, as wide as it is painted, and as broad as it is here: `hole` is where it begins, in shares of its outer edge. */
const broad = new Map<string, HTMLCanvasElement>();
function above(im: Painting, hole: number): HTMLCanvasElement {
  const key = hole.toFixed(3), had = broad.get(key); if (had !== undefined) return had; const S = im.width, C = S / 2, from = sheet(S, S), to = sheet(S, S); from.drawImage(im, 0, 0); const a = from.getImageData(0, 0, S, S).data, out = to.createImageData(S, S), b = out.data, more = (1 - HOLE) / (1 - hole);
  // Turned half round, so that its braid lies before the planet and in the light. Each dot is mixed from the four it falls between: taken from the nearest, rows and columns stood out as a net.
  for (let v = 0; v < S; v++) for (let u = 0; u < S; u++) {
    const x = u + 0.5 - C, y = v + 0.5 - C, t = Math.hypot(x, y) / C; if (t <= hole || t >= 1) continue;
    const k = (HOLE + (t - hole) * more) / t, p = C - x * k - 0.5, q = C - y * k - 0.5, i = Math.min(S - 2, Math.max(0, Math.floor(p))), j = Math.min(S - 2, Math.max(0, Math.floor(q))), e = p - i, f = q - j, at = 4 * (j * S + i), to4 = 4 * (v * S + u), much = [(1 - e) * (1 - f), e * (1 - f), (1 - e) * f, e * f], from4 = [at, at + 4, at + 4 * S, at + 4 * S + 4];
    let all = 0; const mixed = [0, 0, 0]; for (let n = 0; n < 4; n++) { const w = much[n]! * a[from4[n]! + 3]!; all += w; for (let c = 0; c < 3; c++) mixed[c]! += w * a[from4[n]! + c]!; } if (all <= 0) continue; for (let c = 0; c < 3; c++) b[to4 + c] = mixed[c]! / all; b[to4 + 3] = all;
  }
  to.putImageData(out, 0, 0); broad.set(key, to.canvas); whenSharp(im, () => broad.delete(key)); return to.canvas;
}
/** Half of the ring, that behind the planet or that before it, on a sheet of its own. */
function ring(of: G, body: Body, before: boolean, im: Painting): void {
  const { x: X, y: Y, r: R, roll, tilt, far, bow, ring: [i0, i1] } = body, { width: w, height: h } = of.canvas, set = of.getTransform(), dots = Math.hypot(set.a, set.b), outer = i1 * R, g = sheet(w, h); g.setTransform(set); g.imageSmoothingQuality = 'high';
  /** How far down on the page, from the middle, what lies so far towards us is. */ const down = (z: number): number => (z * tilt * (1 + bow * Math.max(0, z / R))) / (1 - z / far);
  // It is squeezed by halves first, for each line of the page is many of its own.
  let flat = above(im, i0 / i1); const S = flat.width; for (let high = 2 * outer * tilt * dots; flat.height > 3 * high; ) { const half = sheet(S, flat.height / 2); half.drawImage(flat, 0, 0, S, half.canvas.height); flat = half.canvas; }
  // Laid flat row by row on a sheet that is not turned, for turned rows leave seams between them.
  const [top, foot] = before ? [0, down(outer)] : [down(-outer), 0], rows = Math.ceil((foot - top) * dots), wide = outer / (1 - outer / far), laid = sheet(2 * wide * dots, rows), z = (y: number): number => { let [a, b] = [-outer, outer]; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; if (down(m) < y) a = m; else b = m; } return (a + b) / 2; }; laid.imageSmoothingQuality = 'high';
  for (let n = 0, z0 = z(top); n < rows; n++) { const z1 = z(Math.min(foot, top + (n + 1) / dots)), near = 1 / (1 - (z0 + z1) / 2 / far), per = flat.height / (2 * outer); laid.drawImage(flat, 0, (z0 + outer) * per, S, Math.max(0.5, (z1 - z0) * per), (wide - outer * near) * dots, n, 2 * outer * near * dots, 1); z0 = z1; }
  g.save(); g.translate(X, Y); g.rotate(roll); g.drawImage(laid.canvas, -wide, top, laid.canvas.width / dots, rows / dots); g.restore();
  // The light comes from the upper left and behind us: to the right it goes out, and behind the planet its shadow lies on the ring.
  g.globalCompositeOperation = 'source-atop'; const falls = g.createLinearGradient(X - outer, 0, X + outer, 0); falls.addColorStop(0, `rgba(${DARK},.12)`); falls.addColorStop(0.3, `rgba(${DARK},.32)`); falls.addColorStop(0.62, `rgba(${DARK},.68)`); falls.addColorStop(1, `rgba(${DARK},.88)`); g.fillStyle = falls; g.fillRect(X - 2 * outer, -4000, 4 * outer, 9000);
  if (!before) for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(${DARK},.36)`; g.beginPath(); const wide = (0.94 + 0.03 * i) * R; [[-0.6, -0.8, 0], [-0.6, -0.8, 1], [0.6, 0.8, 1], [0.6, 0.8, 0]].forEach(([sx, sz, out], n) => { const X = sx! * wide + out! * 0.8 * 5 * R, Z = sz! * wide - out! * 0.6 * 5 * R, [x, y] = there(body, Math.hypot(X, Z), Math.atan2(Z, X)); if (n === 0) g.moveTo(x, y); else g.lineTo(x, y); }); g.closePath(); g.fill(); }
  of.save(); of.setTransform(1, 0, 0, 1, 0, 0); of.drawImage(g.canvas, 0, 0); of.restore();
}

/** All of it: the ring behind it, the planet, and the ring before it. `g` is set to the pixels its place is given in. */
export function corrigan(g: G, body: Body, by: Painted): void { ring(g, body, false, by.ring); globe(g, body, by.globe); ring(g, body, true, by.ring); }

/** A moon, its light side to the upper left. */
export function moon(g: G, x: number, y: number, r: number, im: Painting): void { const w = WIDE.moon * r; g.save(); g.imageSmoothingQuality = 'high'; g.drawImage(im, x - w / 2, y - w / 2, w, w); g.restore(); }
