import * as THREE from 'three';
import { type Forge, type Hold, type Recipe, TAU, V, type Vec, bar, box, mix, set, skin, step, turned } from '../big/forge.ts';
import type { Piece, Point } from '../kit.ts';
import { type Man, folds, loft } from '../man.ts';
import { type Robe, hangs } from './robe.ts';

// What the Celebrant is made of (2026-12-26, after SCP-2317's page: https://scp-wiki.wikidot.com/scp-2317): a long robe of undyed
// wool over a grey office suit, a round sealed helmet, a silver sprinkler and a small silver pail. There is no sign on any of it.
// How he moves is celebrant.ts, how the robe hangs robe.ts.
const { sin, cos, abs, max, min, PI, sqrt, sign } = Math;

const WOOL = 0, SUIT = 1, LINEN = 2, TIE = 3, SHOE = 4, HELM = 5, PANE = 6, RUBBER = 7, GRILLE = 8, SILVER = 9, BALL = 10, WATER = 11, SKIN = 12;

/** Where the middle of the ball is on its staff. */
export const TIP = 16.2;
/** What `w.z` says of a hem, which has no folds. */
const HEM = 777;

export const MADE: Recipe = {
  before: 'uniform vec3 skin_; uniform vec2 water_;',
  made: `
  // water_: how wet the ball is, and the time.
  vec3 dyed = m.c; float fine = lumps(p * .9, px * .9), dirt = lumps(p * .07 + 3., px * .07);
  if (kind == ${WOOL}) {
    // Spun by hand: thick and thin threads both ways. w.x: how far out on a fold, 0 to 1; w.y: 1 on what is sewn double.
    float weft = lumps(p * vec3(.8, 6.5, .8), px * 6.5), warp = lumps(vec3(atan(p.x, p.z) * 70., p.y * .5, 1.), px * 6.), slub = weft * .6 + warp * .4, nap = lumps(p * vec3(.34, .20, .34) + 4., px * .34), out_ = w.z > 776. ? .7 : w.x;
    m.c = vec3(.860, .825, .665) * (.74 + .38 * slub) * (.86 + .26 * dirt) * dyed;
    m.c *= mix(mix(vec3(.36, .315, .27), vec3(.62, .58, .54), smoothstep(.06, .30, px)), vec3(1.), smoothstep(.02, .50, out_)) * (.90 + .16 * smoothstep(.55, 1., out_));
    // The dust of the floor along its hem.
    m.c = mix(m.c, vec3(.150, .125, .100), .50 * smoothstep(15., 4., p.y + 9. * (dirt - .5)) * step(w.y, .5));
    // The seam its hem is sewn with.
    float thread = w.y < .5 ? smoothstep(.20 + px * .5, .0, abs(p.y - 8.8)) * (1. - smoothstep(.3, .9, px)) : 0.;
    m.c *= 1. - .30 * thread;
    m.rough = .96; m.high = slub * .20 + nap * .80 - thread * .10; m.rim = .42;
    // A valley seen from its side is less than a point of the picture wide: as dark as it is, it would be a dotted line along the fold.
    m.lit = m.c * vec3(.62, .56, .52) * smoothstep(.55, .12, abs(seen.z)) * smoothstep(.9, .35, sunk.x);
    // Dark inside it, and by the same rule not where it only turns away from the eye.
    if (!gl_FrontFacing) { float inside = smoothstep(.15, .45, abs(seen.z)); m.c *= mix(vec3(.8), vec3(.075, .055, .045), inside); m.rim = -inside; }
  } else if (kind == ${SUIT}) {
    float weave = lumps(p * vec3(5., 5., 5.), px * 5.);
    m.c = vec3(.092, .098, .108) * (.70 + .6 * weave) * (.8 + .4 * dirt) * dyed; m.rough = .88; m.high = weave * .10 + lumps(p * vec3(.4, .16, .4), px * .4) * .9; m.rim = .55;
  } else if (kind == ${LINEN}) { m.c = vec3(.97, .96, .88) * (.94 + .08 * fine) * dyed; m.rough = .8; m.rim = .3; }
  else if (kind == ${TIE}) { float rib = sin((p.x + p.y) * 9.) * (1. - smoothstep(.1, .3, px)); m.c = vec3(.030, .032, .040) * (1. + .25 * rib); m.rough = .5; m.high = rib * .03; m.rim = .4; }
  else if (kind == ${SHOE}) { m.c = vec3(.014, .013, .013) * (.8 + .5 * fine) * dyed; m.rough = .30 + .25 * fine; m.high = fine * .10; m.rim = .35; }
  else if (kind == ${HELM}) {
    // Spun steel that has been wiped down many times: rings of the lathe on it, dull where hands have been, dark where it is joined.
    float rings = lumps(vec3(1., (length(p.xz) + p.y * .4) * 5., 2.), px * 5.), worn = smoothstep(.38, .66, dirt * .6 + fine * .5);
    m.c = mix(vec3(.235, .245, .255), vec3(.36, .37, .375), worn) * dyed * mix(.45, 1., smoothstep(.25, .8, sunk.x));
    m.metal = .78; m.rough = .40 + .16 * (1. - worn) + .10 * rings; m.high = rings * .035 + fine * .06; m.rim = .9;
  } else if (kind == ${PANE}) {
    // Dark behind it: no more of the room is seen in it than one long glint.
    float glint = smoothstep(.55, .0, abs(w.x - 1.1 - w.y * .9)) + .6 * smoothstep(.22, .0, abs(w.x - 2.0 - w.y * .9));
    m.c = vec3(.004, .006, .007); m.rough = .34; m.rim = -1.; m.lit = vec3(.012, .018, .021) + vec3(.050, .078, .088) * glint * smoothstep(.0, .3, w.y) + vec3(.03, .05, .055) * smoothstep(.80, 1., w.y);
  }
  else if (kind == ${RUBBER}) { m.c = vec3(.020, .020, .021) * (.7 + .6 * fine); m.rough = .62; m.high = fine * .05; m.rim = .6; }
  else if (kind == ${GRILLE}) {
    // Round holes, row on row, and nothing to be seen in them.
    vec2 q = w.xy / vec2(1., .866) / .86; float row = floor(q.y + .5); vec2 c = vec2(q.x - .5 * mod(row, 2.), q.y); c = (c - vec2(floor(c.x + .5), row)) * vec2(1., .866);
    float hole = smoothstep(.36 + px * .4, .30 - px * .1, length(c)) * step(length(w.xy), 2.5);
    m.c = mix(vec3(.30, .305, .31) * (.7 + .5 * fine), vec3(.004), hole); m.metal = .8 * (1. - hole); m.rough = mix(.42, 1., hole); m.high = -hole * .35; m.rim = mix(.6, -1., hole);
  } else if (kind == ${SILVER} || kind == ${BALL}) {
    float black = smoothstep(.62, .20, sunk.x) * .7 + .30 * smoothstep(.50, .72, dirt * .5 + fine * .5), hole = 0.;
    if (kind == ${BALL}) {
      // Holes in rings from its foot to its crown.
      vec3 q = normalize(w.xyz - vec3(0., ${TIP.toFixed(1)}, 0.)); float el = asin(clamp(q.y, -1., 1.)), r = floor(el / .37 + .5), c = r * .37, n = max(1., floor(6.2832 * cos(c) / .40 + .5)), a = fract(atan(q.x, q.z) / 6.2832 * n + .5 * mod(abs(r), 2.)) - .5;
      hole = smoothstep(.125 + px * .10, .095 - px * .02, length(vec2(el - c, a * 6.2832 / n * cos(c)))) * step(abs(r), 3.5);
      black *= .6;
    }
    m.c = mix(vec3(.80, .80, .78), vec3(.20, .185, .165), black) * dyed; m.metal = 1.; m.rough = .20 + .30 * black + .08 * fine; m.high = fine * .02 - hole * .30; m.rim = 1.1;
    m.c = mix(m.c, vec3(.010), hole); m.metal *= 1. - hole; m.rough = mix(m.rough, .8, hole);
    if (kind == ${BALL}) m.rough = mix(m.rough, .08, water_.x * .7);
    if (!gl_FrontFacing) m.c *= .5;
  } else if (kind == ${WATER}) {
    float rings = sin(length(w.xz) * 4. - water_.y * 9.);
    m.c = vec3(.050, .085, .100); m.rough = .06; m.metal = .35; m.high = rings * .05; m.rim = 1.2; m.lit = vec3(.05, .08, .10);
  } else {
    float blood = lumps(p * .5, px * .5); m.c = skin_ * (.84 + .24 * fine) * mix(vec3(1.), vec3(1.10, .86, .80), blood * .7) * mix(.6, 1., smoothstep(.2, .8, sunk.x)); m.rough = .58; m.high = fine * .10; m.rim = .55;
  }`,
};

// ---- the robe ----------------------------------------------------------------------------------------------------------

/** How wide and how thick the robe is at a height, how far ahead its middle is there and how square it lies over his shoulders. */
const CUT = [
  [4.6, 17.0, 14.0, .6, 2], [20, 15.0, 12.2, .4, 2], [35, 13.4, 10.7, .2, 2], [50, 12.2, 9.5, .1, 2], [60, 11.8, 8.9, 0, 2.1], [68, 12.2, 8.7, -.1, 2.2], [74, 12.9, 8.5, -.2, 2.3],
  [78.4, 13.6, 7.8, -.5, 2.35], [81.2, 12.6, 7.0, -.8, 2.25], [83.6, 9.8, 6.5, -.8, 2.1], [85.2, 7.1, 6.3, -.6, 2], [86.6, 6.5, 6.2, -.4, 2],
] as const;
function cut(y: number): readonly [number, number, number, number] {
  let i = 0; while (i < CUT.length - 2 && y > CUT[i + 1]![0]) i++;
  const at = (k: number): typeof CUT[number] => CUT[max(0, min(CUT.length - 1, k))]!, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], u = min(1, max(0, (y - b[0]) / (c[0] - b[0])));
  const of = (k: 1 | 2 | 3 | 4): number => { const m = (c[k] - a[k]) / ((c[0] - a[0]) || 1) * (c[0] - b[0]), n = (d[k] - b[k]) / ((d[0] - b[0]) || 1) * (c[0] - b[0]); return b[k] * (1 + 2 * u) * (1 - u) ** 2 + m * u * (1 - u) ** 2 + c[k] * u * u * (3 - 2 * u) + n * u * u * (u - 1); };
  return [of(1), of(2), of(3), of(4)];
}
/** Where the cloth is with no fold in it. */
export function smooth(angle: number, y: number, out = 0): Point {
  const [wide, thick, ahead, square] = cut(y), s = sin(angle), c = cos(angle), k = 2 / square;
  return [sign(s) * abs(s) ** k * (wide + out), y, ahead + sign(c) * abs(c) ** k * (thick + out)];
}
/** How far out it stands in its folds at a place, and that as a share: round pipes with a sharp valley between, that begin under his shoulders and are a hand deep at his feet. */
function pipes(a: number, y: number): readonly [out: number, share: number] {
  const t = max(0, (77 - y) / 72.4), deep = .25 + 4.1 * t ** 1.1, bends = 1.0 * sin(2 * a + 1.3) + .55 * sin(3 * a + .4 + y * .022) + .30 * sin(5 * a - y * .045);
  const one = abs(sin(6.5 * a + bends + .5 * sin(a * .5))) ** .72, two = abs(sin(9 * a - bends * 1.4 + 2. + y * .012)) ** .8, broad = abs(sin(3.5 * a + bends * .7 + .9)) ** .7, share = one * mix(.45, .58, t) + two * mix(.40, .14, t) + broad * mix(.15, .28, t);
  return [deep * (share - .66), min(1, max(0, (share - .22) / .72))];
}
/** Half how wide it is open under his chin, at a height. */
const open = (y: number): number => 4.9 * max(0, (y - 72.6) / 14);
const AROUND = 168, ALONG = 46;
/** How much lower its hem is on a fold than in the valley beside it. */
const HANGS = .9;
/** Up to where the cloth goes at an angle: his neck, or the edge of the opening under it. */
function top(a: number): number {
  if (cos(a) <= .1) return 86.6;
  let low = 72.6, high = 86.6;
  for (let n = 0; n < 24; n++) { const y = (low + high) / 2; if (abs(smooth(a, y)[0]) > open(y)) low = y; else high = y; }
  // The highest place at this angle that is still cloth.
  return low;
}

/** `on`: the bone of the figure's that goes with a piece of the man's. */
export type Bones = { readonly him: Man; readonly on: (piece: Piece) => THREE.Bone; readonly robe: Robe; readonly bells: readonly THREE.Bone[]; readonly pail: THREE.Bone };
/** How far it is from the grip of the pail to its rim, and what is under that. */
export const PAIL = { rim: -6.6, water: -8.4, foot: -15.2, wide: 5.3 } as const;

/** Along an arm, from his shoulder: how thick the sleeve is. */
const SLEEVE: readonly (readonly [along: number, r: number])[] = [[-6, 3.2], [-2, 4.8], [2.5, 5.7], [8, 5.5], [14, 5.2], [18, 5.6], [21.6, 6.6], [25.4, 8.0]];
export const MOUTH = 25.4;

function cloth(it: Forge, { him, on, robe, bells }: Bones): void {
  const chest = on(him.chest), tops = Array.from({ length: AROUND + 1 }, (_, i) => top(i % AROUND / AROUND * TAU)), shares: number[] = [], heights: number[] = [];
  // ---- from its hem to his neck, all of a piece
  const body = skin(AROUND, ALONG, (u, v) => {
    const a = u * TAU, to = tops[Math.round(u * AROUND)]!, y = mix(4.6, to, v ** .92), [out, share] = pipes(a, y), [x, , z] = smooth(a, y, out);
    return [x, y + (.62 - share) * HANGS * (1 - v) ** 6, z];
  });
  for (let j = 0; j <= ALONG; j++) for (let i = 0; i <= AROUND; i++) { const y = mix(4.6, tops[i]!, (j / ALONG) ** .92); shares.push(pipes(i / AROUND * TAU, y)[1]); heights.push(y); }
  const holds = (a: number, x: number, y: number): Hold => {
    if (y < 64) return hangs(robe, chest, a, y);
    // Over his shoulders it goes with his arms a little.
    const k = .34 * step(8.6, 13, abs(x)) * step(68, 77, y);
    return k === 0 ? [[chest, 1]] : [[chest, 1 - k], [on(him.arms[x < 0 ? 0 : 1]!), k]];
  };
  it.soft(WOOL, 0xffffff, body, (x, _y, _z, n) => holds(n % (AROUND + 1) / AROUND * TAU, x, heights[n]!), { at: n => [shares[n]!, 0] });
  // Its hem and the edge at his neck are as thick as the cloth is, turned in and sewn.
  const hem = Array.from({ length: AROUND + 1 }, (_, i) => { const a = i / AROUND * TAU, [out, share] = pipes(a, 4.8); return { at: V(...smooth(a, 4.8, out - .25)).add(V(0, (.62 - share) * HANGS, 0)), r: .48, on: holds(a, 0, 4.8) }; });
  it.rope(WOOL, 0xffffff, hem, 6, 1, HEM);
  const neck = Array.from({ length: AROUND + 1 }, (_, i) => { const a = i / AROUND * TAU; return { at: V(...smooth(a, tops[i % AROUND]!, .1)), r: .62, on: [[chest, 1]] as Hold }; });
  it.rope(WOOL, 0xf4f0ea, neck, 7, 1, HEM);

  // ---- its sleeves: wide, and wider at the hand
  him.arms.forEach((arm, k) => {
    const fore = him.fores[k]!, bell = bells[k]!, a = arm.position, e = fore.position, w = V(0, -13.8, 0).applyQuaternion(fore.quaternion).add(e), way = w.clone().sub(a).normalize(), side = V(0, 0, 1).addScaledVector(way, -way.z).normalize(), over = V().crossVectors(way, side), s = k === 0 ? -1 : 1;
    const wide = (at: number): number => { let i = 0; while (i < SLEEVE.length - 2 && at > SLEEVE[i + 1]![0]) i++; const [p, r] = SLEEVE[i]!, [q, t] = SLEEVE[i + 1]!, u = min(1, max(0, (at - p) / (q - p))); return mix(r, t, u * u * (3 - 2 * u) * .5 + u * .5); };
    const ends = folds(7 + k * 4, .62, [.52, .13, 1.5], [.86, .16, .5], [.10, .10, .6]), rows = 40, across = 40, share: number[] = [];
    const place = (u: number, v: number): Point => {
      const at = mix(-6, MOUTH, v), c = u * TAU, f = ends(c, v, 0) + .55 * step(.45, 1, v) * (abs(sin(c * 3.5 + 1.2 * sin(c) + k)) ** .7 - .6), r = wide(at) + f;
      return [a.x + way.x * at + (side.x * cos(c) + over.x * sin(c)) * r, a.y + way.y * at + (side.y * cos(c) + over.y * sin(c)) * r - (at < 4 ? (4 - at) * .42 : 0), a.z + way.z * at + (side.z * cos(c) + over.z * sin(c)) * r];
    };
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= across; i++) share.push(min(1, max(0, .62 + .5 * (ends(i / across * TAU, j / rows, 0) + .55 * step(.45, 1, j / rows) * (abs(sin(i / across * TAU * 3.5 + 1.2 * sin(i / across * TAU) + k)) ** .7 - .6)))));
    const holds = (at: number): Hold => {
      const c = 1 - step(-5, 6, at), elbow = step(13, 20, at), mouth = step(18.5, MOUTH - .5, at);
      return at < 8 ? [[chest, c * .9], [on(arm), 1 - c * .9]] : [[on(arm), 1 - elbow], [on(fore), elbow * (1 - mouth)], [bell, mouth]];
    };
    it.soft(WOOL, 0xffffff, skin(across, rows, (u, v) => place(u, v)), (_x, _y, _z, n) => holds(mix(-6, MOUTH, Math.floor(n / (across + 1)) / rows)), { at: n => [share[n]!, 1] });
    it.rope(WOOL, 0xf4f0ea, Array.from({ length: across + 1 }, (_, i) => ({ at: V(...place(i / across, 1)), r: .5, on: [[bell, 1]] as Hold })), 6, 1, HEM);
    // The grey one under it, with its cuff, and the white one under that.
    it.put(on(fore), SUIT, 0xffffff, turned([[1.6, -3.4], [2.7, -4.2], [3.2, -6.5], [3.05, -10.5], [3.0, -10.85], [2.4, -10.9]], 20));
    it.put(on(fore), LINEN, 0xffffff, turned([[2.6, -10], [2.72, -10.8], [2.78, -13.5], [2.62, -13.8], [1.9, -13.7]], 20));
    for (const y of [-10.0, -8.9]) it.put(on(fore), RUBBER, 0xffffff, set(new THREE.SphereGeometry(.42, 8, 6), [s * 2.95, y, .9]));
  });
}

// ---- the suit ------------------------------------------------------------------------------------------------------------

function suit(it: Forge, { him, on }: Bones): void {
  const chest = on(him.chest), inside = (x: number, y: number, out: number): Point => { const [wide, thick, ahead] = cut(y), u = min(.98, abs(x) / wide); return [x, y, ahead + (thick + out) * sqrt(1 - u * u)]; };
  /** A flap on his chest between two lines, `out` of the robe's own skin. */
  const flap = (kind: number, low: number, high: number, left: (y: number) => number, right: (y: number) => number, out: (u: number, v: number) => number, color = 0xffffff): void => {
    it.soft(kind, color, skin(8, 12, (u, v) => { const y = mix(low, high, v); return inside(mix(left(y), right(y), u), y, out(u, v)); }, false), () => [[chest, 1]]);
  };
  const jacket = (y: number): number => 2.9 * max(0, (y - 73.4) / 12.4);
  flap(LINEN, 71, 86.8, () => -5.6, () => 5.6, () => -1.9);
  for (const s of [-1, 1]) flap(SUIT, 71, 86.4, y => (s < 0 ? -6.6 : jacket(y)), y => (s < 0 ? -jacket(y) : 6.6), u => -1.0 - .5 * (s < 0 ? 1 - u : u));
  flap(TIE, 71, 83.6, y => -(.75 + .055 * (84 - y)), y => .75 + .055 * (84 - y), u => -1.35 + .35 * sin(u * PI));
  it.soft(TIE, 0xffffff, set(box(2.5, 2.1, 1.7, .6), [0, 84.1, 5.0]), () => [[chest, 1]]);
  // The points of his collar, and the band behind them.
  it.soft(LINEN, 0xffffff, set(turned([[4.9, 88.2], [5.3, 87.9], [5.7, 84], [5.6, 83.4]], 28), [0, 0, -.5]), () => [[chest, 1]]);
  for (const s of [-1, 1]) it.soft(LINEN, 0xffffff, skin(4, 6, (u, v) => { const x = s * mix(.5, 4.6 - 1.4 * (1 - v), u), y = mix(82.2 + 2.0 * abs(u - .45), 87.4, v); return [x, y, -.5 + 5.95 * sqrt(max(.05, 1 - (x / 6.6) ** 2)) + .35 * (1 - v)]; }, false), () => [[chest, 1]]);

  him.thighs.forEach((thigh, k) => {
    const s = k === 0 ? -1 : 1, shin = him.shins[k]!, foot = him.feet[k]!, turn = (n: number): ReturnType<typeof folds> => folds(s + n, .7, [.1, .2, .7], [.9, .2, 1.1]);
    it.put(on(thigh), SUIT, 0xffffff, loft([[3, 3.8, 4.4], [.4, 5.2, 5.6], [-8, 5.2, 5.7], [-16, 4.6, 5.1], [-24.6, 4.2, 4.7], [-26.6, 2.6, 3]], { round: 22, steps: 4, fold: turn(5) }));
    it.put(on(shin), SUIT, 0xffffff, loft([[2.4, 2.6, 3], [.6, 4.1, 4.5], [-8, 4.1, 4.7, -.5], [-15, 4.1, 4.8, -.4], [-19.6, 4.1, 5.0, .2], [-21, 4.0, 5.0, .4], [-21.3, 3.2, 3.8, .4]], { round: 22, steps: 4, fold: turn(9) }));
    // A plain black shoe: a sole, a toe, a tongue under laces.
    const upper = skin(22, 26, (u, v) => {
      const z = mix(-4.5, 10.7, v), a = u * TAU, ends = sqrt(max(0, 1 - abs(v * 2 - 1) ** 5)), wide = mix(2.7, 3.55, step(.2, .72, v)) * ends * (1 - .10 * step(.5, .3, abs(v - .42))), high = mix(6.4, 2.5, step(.18, .78, v)) * (.55 + .45 * ends), c = cos(a), n = sin(a);
      return [wide * sign(c) * abs(c) ** .8 + s * .45 * sin(v * PI), -4.7 + max(0, n) ** .8 * high + min(0, n) * .5, z];
    });
    it.put(on(foot), SHOE, 0xffffff, upper);
    it.put(on(foot), SHOE, 0xbbbbbb, skin(26, 3, (u, v) => { const a = -u * TAU, z = 3.1 + 7.95 * sin(a), w = mix(2.8, 3.8, step(-4, 6, z)) * cos(a); return [w * (v < .99 ? 1 : .96) + s * .45 * cos((z - 3.1) / 7.95 * PI / 2), [-5.2, -5.1, -4.5, -4.3][Math.round(v * 3)]!, z]; }));
    for (let n = 0; n < 4; n++) it.put(on(foot), SHOE, 0xffffff, set(new THREE.CapsuleGeometry(.24, 2.2, 3, 6), [s * .2, .95 - n * .72, 1.7 + n * 1.05], .3, 0, PI / 2 + (n % 2 ? .16 : -.16)));
  });

  // ---- his hands, both shut round a bar
  him.hands.forEach((hand, k) => {
    const s = k === 0 ? -1 : 1;
    it.put(on(hand), SKIN, 0xffffff, loft([[-6.4, 1.9, 1.6], [-4.4, 1.85, 1.55], [-3, 2.3, 1.45, -.5], [-.2, 2.75, 1.2, -1.75, 3], [1.5, 2.7, 1.1, -1.35, 3], [2.4, 2.3, .8, -1.0]], { round: 18, steps: 3 }));
    for (let n = 0; n < 4; n++) {
      const x = (n - 1.5) * 1.32, long = 1 - .07 * abs(n - 1.4), at = (a: number, r: number): Point => [x * (1 - .02 * n), sin(a) * r * long + .1, cos(a) * r * long];
      it.put(on(hand), SKIN, 0xffffff, limb([.82, .84, .80, .76, .66], at(2.55, 2.3), at(1.85, 2.45), at(1.0, 1.95), at(.1, 1.75), at(-.9, 1.55)));
    }
    it.put(on(hand), SKIN, 0xffffff, limb([1.2, 1.05, .92, .78], [-s * 1.7, -3.3, -.5], [-s * 3.1, -1.6, .5], [-s * 2.7, -.3, 1.7], [-s * 1.2, .1, 2.5]));
  });
}
/** A finger: through its joints, so thick at each, round at its end. */
function limb(r: readonly number[], ...at: readonly Point[]): THREE.BufferGeometry {
  const line = new THREE.CatmullRomCurve3(at.map(p => V(...p)), false, 'centripetal'), long = line.getLength(), last = r[r.length - 1]!;
  return skin(9, 13, (u, v) => {
    const p = line.getPointAt(v), t = line.getTangentAt(v), side = V(1, 0, 0).addScaledVector(t, -t.x).normalize(), n = V().crossVectors(t, side), k = v * (r.length - 1), i = min(r.length - 2, Math.floor(k)), left = (1 - v) * long, w = mix(r[i]!, r[i + 1]!, k - i) * (left < last ? sqrt(max(.01, 1 - (1 - left / last) ** 2)) : 1), a = u * TAU;
    return [p.x + (n.x * cos(a) - side.x * sin(a)) * w, p.y + (n.y * cos(a) - side.y * sin(a)) * w, p.z + (n.z * cos(a) - side.z * sin(a)) * w];
  });
}

// ---- the helmet ----------------------------------------------------------------------------------------------------------

/** The middle of the helmet from the joint of his neck, and how wide, high and deep it is from there. */
const MID = [0, 10.2, .3] as const, BIG = [9.7, 10.3, 10.1] as const;
/** A place on it: round from its face to his left, and up from its middle. */
const shell = (round: number, up: number, out = 0): Point => { const c = cos(up); return [MID[0] + sin(round) * c * (BIG[0] + out), MID[1] + sin(up) * (BIG[1] + out), MID[2] + cos(round) * c * (BIG[2] + out)]; };
/** Sets a shape that looks along +z down on it at a place, turned by `roll`. */
const onShell = (g: THREE.BufferGeometry, round: number, up: number, out = 0): THREE.BufferGeometry => set(g.rotateX(-up).rotateY(round), shell(round, up, out));

function helmet(it: Forge, { him, on }: Bones): void {
  const head = on(him.head), chest = on(him.chest), put = (kind: number, g: THREE.BufferGeometry, color = 0xffffff, at?: (n: number) => readonly [number, number]): void => it.put(head, kind, color, g, at === undefined ? {} : { at });
  put(HELM, skin(56, 36, (u, v) => shell(u * TAU, mix(-1.16, PI / 2 - 1e-3, v))));
  // The seam goes over it from ear to ear: two flanges, bolted down by clasps, with a dark line between them.
  const back = -1.1, over = (a: number, out: number, z: number): Point => { const k = sqrt(1 - ((z - MID[2]) / BIG[2]) ** 2); return [MID[0] + sin(a) * (BIG[0] * k + out), MID[1] + cos(a) * (BIG[1] * k + out), z]; };
  for (const s of [-1, 1]) put(HELM, skin(10, 80, (u, v) => { const c = -u * TAU, x = cos(c), y = sin(c); return over(mix(-2.52, 2.52, v), .18 + .52 * sign(y) * abs(y) ** .5, back + s * .68 + .50 * sign(x) * abs(x) ** .5); }), 0xe6e8ea);
  put(RUBBER, skin(6, 80, (u, v) => { const c = -u * TAU; return over(mix(-2.5, 2.5, v), .1 + .3 * sin(c), back + .3 * cos(c)); }));
  for (const s of [-1, 1]) for (const a of [.98, 1.86]) {
    const turn = new THREE.Matrix4().makeBasis(V(0, 0, 1), V(cos(a * s), -sin(a * s), 0), V(sin(a * s), cos(a * s), 0)).setPosition(...over(a * s, .5, back));
    const clasp = (g: THREE.BufferGeometry, x: number, y: number, z: number, color = 0xffffff): void => put(HELM, set(g, [x, y, z]).applyMatrix4(turn), color);
    clasp(box(1.5, 2.5, .8, .2), 2.0, 0, -.25, 0xd0d2d4); clasp(box(1.3, 2.2, .8, .2), -1.9, 0, -.25, 0xd0d2d4);
    clasp(box(4.3, 1.3, .5, .22), -.1, 0, .38, 0xffffff); clasp(bar(.42, [0, -1.25, 0], [0, 1.25, 0], 8), 2.0, 0, .25, 0xffffff); clasp(box(1.0, 1.9, .5, .2), -2.5, 0, .42, 0xffffff);
  }
  // One narrow pane, let into a frame.
  const HALF = .74, HIGH = 1.55, EYES = .11, ends = HIGH / BIG[0], tall = (a: number): number => { const k = max(0, (abs(a) - (HALF - ends)) / ends); return HIGH / BIG[1] * sqrt(max(0, 1 - k * k)); };
  put(PANE, skin(44, 6, (u, v) => { const a = (u - .5) * 2 * HALF; return shell(a, EYES + (v - .5) * 2 * tall(a), .12 + .30 * sin(v * PI)); }, false), 0xffffff, n => [(n % 45) / 44 * 6 - 3, Math.floor(n / 45) / 6]);
  const rim: Vec[] = [], N = 34;
  for (const s of [1, -1]) { for (let k = 0; k <= N; k++) rim.push(V(...shell(s * (HALF - ends) * (1 - 2 * k / N), EYES + s * HIGH / BIG[1], .22))); for (let k = 1; k < 8; k++) { const c = PI / 2 + k / 8 * PI; rim.push(V(...shell(-s * (HALF - ends) + s * ends * cos(c) * 1.02, EYES + s * sin(c) * HIGH / BIG[1], .22))); } }
  rim.push(rim[0]!.clone());
  hoop(it, head, HELM, rim, .52, 8, 0xdfe1e3);
  // A round grille where his mouth is.
  const MOUTH_ = -.50;
  put(GRILLE, onShell(skin(28, 7, (u, v) => { const r = 2.75 * (1 - v), a = u * TAU; return [r * cos(a), r * sin(a), .55 * (1 - (r / 2.75) ** 2) + .10]; }), 0, MOUTH_, .12), 0xffffff, n => { const r = 2.75 * (1 - Math.floor(n / 29) / 7), a = (n % 29) / 28 * TAU; return [r * cos(a), r * sin(a)]; });
  put(HELM, onShell(turned([[2.35, .55], [2.75, .75], [3.25, .60], [3.5, .1], [3.6, -.7]], 32).rotateX(PI / 2), 0, MOUTH_, 0), 0xdfe1e3);
  // It ends in a thick ring, and what is between that and his collar is rubber.
  put(HELM, set(turned([[4.6, 1.5], [5.6, 1.3], [6.0, .6], [5.8, -.1], [4.9, -.3]], 36), [0, .1, .3]), 0xd6d8da);
  const folds_ = Array.from({ length: 13 }, (_, k) => [4.75 + .45 * (k % 2), 1.2 - k * .42] as const);
  it.soft(RUBBER, 0xffffff, set(turned(folds_, 28, 2), [0, 86.2, .1]), (_x, y) => { const k = step(83, 87.4, y); return [[head, k], [chest, 1 - k]]; });
}
/** A ring of wire along a line that comes back to where it began, on one bone. */
function hoop(it: Forge, bone: THREE.Bone, kind: number, line: readonly Vec[], r: number, round = 8, color = 0xffffff): void {
  it.rope(kind, color, line.map(p => ({ at: p.clone().applyMatrix4(bone.matrixWorld), r, on: [[bone, 1]] as Hold })), round, 1);
}

// ---- what he carries --------------------------------------------------------------------------------------------------------

function silver(it: Forge, { him, on, pail }: Bones): void {
  const tool = on(him.tool), staff = (g: THREE.BufferGeometry): void => it.put(tool, SILVER, 0xffffff, g);
  staff(turned([[0, 12.9], [1.5, 12.8], [1.6, 12.4], [.95, 12.0], [.72, 11.2], [.66, 4], [.72, 2.6], [1.0, 2.3], [1.0, 1.9], [.80, 1.6], [.92, 0], [.80, -2.2], [1.0, -2.5], [1.0, -2.9], [.66, -3.3], [.72, -4.6], [1.15, -5.4], [1.25, -6.1], [.9, -6.8], [0, -7.1]], 16, .5));
  it.put(tool, BALL, 0xffffff, set(new THREE.SphereGeometry(3.15, 28, 20), [0, TIP, 0]));
  staff(set(turned([[3.12, .28], [3.42, .22], [3.42, -.22], [3.12, -.28]], 30), [0, TIP, 0]));
  staff(set(turned([[0, 1.1], [.45, .9], [.55, .5], [.3, .1], [.8, -.3]], 12), [0, TIP + 3.3, 0]));

  const { rim, foot, wide } = PAIL, low = 4.15, deep = foot + .7, side = (y: number): number => mix(low, wide, (y - foot) / (rim - foot)), put = (g: THREE.BufferGeometry, kind = SILVER, color = 0xffffff): void => it.put(pail, kind, color, g);
  put(turned([[wide - .35, rim], [wide - .15, rim + .32], [wide + .25, rim + .30], [wide + .42, rim - .05], [wide + .25, rim - .42], [side(rim - .5), rim - .5], [side(rim - 1.7), rim - 1.7], [side(rim - 1.9) + .16, rim - 1.95], [side(rim - 2.2), rim - 2.25], [side(foot + 1.3), foot + 1.3], [low - .15, foot + .7], [low + .35, foot + .25], [low + .35, foot], [0, foot + .15]], 40, .35));
  put(turned([[0, deep], [low - .5, deep], [side(foot + 1.5) - .4, foot + 1.5], [wide - .35, rim]], 36, .4), SILVER, 0x9a9a98);
  it.put(pail, WATER, 0xffffff, turned([[0, PAIL.water], [side(PAIL.water) - .38, PAIL.water]], 32));
  // Its handle: a plain bow from ear to ear, a little thicker where one holds it.
  const bow = Array.from({ length: 33 }, (_, k) => { const a = k / 32 * PI; return V(-cos(a) * (wide + .1), rim - .2 + (0 - rim + .2) * sin(a) ** .82, 0); });
  it.rope(SILVER, 0xffffff, bow.map((p, k) => ({ at: p.applyMatrix4(pail.matrixWorld), r: .40 + .28 * step(.14, .04, abs(k / 32 - .5)), on: [[pail, 1]] as Hold })), 10, 2);
  for (const s of [-1, 1]) { put(set(turned([[0, .45], [.8, .4], [1.05, .1], [1.05, -.3]], 14).rotateZ(-s * PI / 2), [s * (wide + .25), rim - .3, 0])); }
}

/** All of it on its bones, once he stands as he is to be shaped. */
export function celebrantShapes(it: Forge, bones: Bones): void { cloth(it, bones); suit(it, bones); helmet(it, bones); silver(it, bones); }
/** A drop on its way along x, light above and blue below, so that it is seen against a dark wall and against a pale one. */
export function drop(): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(1, 9, 8).rotateZ(-PI / 2), p = g.getAttribute('position'), tints = new Float32Array(p.count * 3), low = new THREE.Color(0x4f8aa8), high = new THREE.Color(0xf2fbff), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), thin = .60 + .40 * x, y = p.getY(i) * thin;
    c.lerpColors(low, high, step(-.55, .55, y + .25 * x)).toArray(tints, i * 3); p.setXYZ(i, x, y, p.getZ(i) * thin);
  }
  g.setAttribute('color', new THREE.BufferAttribute(tints, 3));
  g.deleteAttribute('uv');
  return g;
}
