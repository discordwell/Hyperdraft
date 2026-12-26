import * as THREE from 'three';
import type { Point } from '../kit.ts';
import { type Flat, Forge, type Hold, type Recipe, TAU, bar, box, dice, mix, plate, set, step, turned } from './forge.ts';

// SCP-2317 (2026-12-24, after its page: https://scp-wiki.wikidot.com/scp-2317, and the painter's picture of it): the plain people
// walked on was the top of its head. A head as old as the ground, of cracked red rock, come up through the floor: a heavy
// brow, two small tired eyes, a mouth that is one long line, and a neck in folds that goes on down. On its flat crown there
// is a little of that plain yet, white dust, with seven posts for its seven chains and one wooden door of a person's size.
//
// Its shapes are here; how it stands, moves and is chained is ../scp_2317.ts, by the measures of the page (../../chained.tsx).
const { sin, cos, abs, max, min, PI, sqrt, sign, hypot } = Math;

export const ROCK = 0, IRON = 1, WOOD = 2, EYE = 3, MAW = 4, SLAB = 5, NAIL = 6, BRASS = 7, LIMB = 8;

export const STONE: Recipe = {
  rim: .3,
  made: `
  float fine = lumps(p * .9, px * .9), dirt = lumps(p * .055 + 3., px * .055);
  if (kind == ${ROCK} || kind == ${NAIL} || kind == ${LIMB}) {
    vec3 q = p + (vec3(lump(p * .11), lump(p * .11 + 31.), lump(p * .11 + 67.)) - .5) * 12.;
    vec2 big = cells(q * vec3(.050, .078, .050)), small = cells(q * .20 + 9.);
    // Which cracks are open: long ones that run on from plate to plate, and between them only hairs.
    float torn = smoothstep(.30, .52, lumps(p * .035 + 8., px * .035)) * (kind == ${ROCK} ? mix(1., .8, smoothstep(-118., -88., p.y)) : 1.), wide = (.018 + .052 * torn) + px * .030, crack = (1. - smoothstep(wide * .3, wide * 1.6, big.x)) * (.45 + .55 * torn), thin = (1. - smoothstep(.0, .05 + px * .16, small.x)) * (1. - smoothstep(.5, 1.5, px)) * smoothstep(.35, .7, dirt * .6 + fine * .4);
    float grain = lumps(p * 2.1, px * 3.), rough_ = lumps(p * .42 + 5., px * 1.4);
    if (kind == ${NAIL}) { crack *= .4; thin *= .5; }
    // Deep red-brown, every plate of it another tone, and dry.
    m.c = mix(vec3(.105, .036, .028), vec3(.305, .098, .066), smoothstep(.22, .78, dirt * .45 + fine * .25 + rough_ * .35)) * (.70 + .56 * big.y) * (.84 + .3 * small.y);
    // Where it is worn: on what stands out, along the lip of a crack.
    m.c += vec3(.12, .060, .040) * smoothstep(.07, .01, abs(big.x - wide * 2.2)) * torn * fine * sunk.x * (1. - smoothstep(.4, 1.4, px));
    if (kind == ${NAIL}) m.c = mix(vec3(.30, .235, .20), vec3(.13, .085, .07), fine * .7 + dirt * .3);
    m.c *= (1. - .95 * crack) * (1. - .6 * thin) * mix(.12, 1.12, pow(sunk.x, 1.25));
    m.rough = .90 + .10 * fine; m.high = grain * .12 + rough_ * 2.6 + lumps(p * .9 + 3., px * 2.6) * .6 + smoothstep(0., .22, big.x) * 1.5 * (.35 + .65 * torn) + big.y * .7 + small.x * .3 * (1. - smoothstep(.3, .9, px));
    // The plain it was under: white dust, thick on the crown, in tongues over its edge, and a little on whatever looks up.
    float tongues = lumps(vec3(p.x * .085, 1., p.z * .085), px * .1) * 17. + lumps(vec3(p.x * .4, p.y * .16, p.z * .4), px * .4) * 11. - 14.;
    float lies = 1. - smoothstep(10., 14., -p.y + tongues * 1.15), dusts = smoothstep(.48, .80, faces.y) * smoothstep(-330., -40., p.y) * smoothstep(.36, .56, fine * .6 + dirt * .4);
    if (kind == ${ROCK}) { float white = max(lies, dusts * .62); m.c = mix(m.c, vec3(.70, .665, .65) * (.62 + .45 * grain + .35 * rough_) * mix(.45, 1., sunk.x) * (1. - .28 * smoothstep(.45, 1., faces.y)), white); m.high = mix(m.high, grain * .5 + rough_ * 2., lies); m.rough = mix(m.rough, .95, white); m.rim = mix(m.rim, .2, white); }
    // The deep lines of its face hold no light: its mouth, and what is under its brow.
    if (kind == ${ROCK}) m.c *= 1. - .85 * w.x;
    // One lamp of the hall is low at its left.
    m.lit = m.c * vec3(1.15, .56, .22) * max(0., dot(faces, vec3(-.86, .05, .50))) * sunk.x;
  } else if (kind == ${IRON}) {
    float rust = smoothstep(.45, .72, lumps(p * .21 + 2., px * .21) * .7 + fine * .4);
    m.c = mix(vec3(.060, .054, .052) * (.6 + .8 * fine), vec3(.085, .040, .024), rust * .7); m.metal = .8 * (1. - .8 * rust); m.rough = mix(.36, .8, rust); m.high = fine * .35;
  } else if (kind == ${WOOD}) {
    float grain = lumps(vec3(p.x * 1.6, p.y * .13, p.z), px * 1.6), plank = floor(p.x / 5.2), gap = smoothstep(.40, .47, abs(fract(p.x / 5.2) - .5));
    m.c = mix(vec3(.23, .125, .062), vec3(.075, .038, .022), grain) * (.75 + .5 * thrown(vec3(plank, 1., 2.))) * (1. - .8 * gap); m.rough = .75; m.high = grain * .4 - gap;
  } else if (kind == ${EYE}) {
    vec3 n = normalize(w.xyz); float r = length(n.xy), ray = lumps(vec3(atan(n.y, n.x) * 3., r * 5., 1.), 0.);
    vec3 iris = mix(vec3(.20, .215, .19), vec3(.50, .50, .40), ray) * smoothstep(.66, .52, r) + vec3(.17, .095, .075) * smoothstep(.52, .66, r);
    m.c = (iris * mix(.12, 1., smoothstep(.15, .27, r)) * mix(1., .25, smoothstep(.46, .54, r) * (1. - smoothstep(.54, .66, r))) + .004) * mix(.35, 1., sunk.x);
    m.rough = .10; m.high = 0.; m.lit = m.c * .95; m.rim = 0.;
  } else if (kind == ${MAW}) {
    m.c = vec3(.010, .003, .002) * (.5 + .7 * fine); m.metal = 0.; m.rough = 1.; m.rim = -1.;
  } else if (kind == ${SLAB}) {
    float pits = smoothstep(.62, .75, lumps(p * .7, px * .7)); m.c = mix(vec3(.170, .160, .152), vec3(.080, .076, .075), dirt) * (.75 + .4 * fine) * (1. - .4 * pits); m.rough = .85; m.high = fine * .5 - pits * .4;
  } else {
    m.c = vec3(.50, .33, .12) * (.6 + .6 * fine); m.metal = .9; m.rough = .35;
  }`,
};

// ---- the head, as a sheet of rock seen from the front --------------------------------------------------------------------

type Line = readonly (readonly [a: number, b: number])[];
/** A smooth line through points, by its first number. */
function along(line: Line, at: number): number {
  const n = line.length; if (at <= line[0]![0]) return line[0]![1]; if (at >= line[n - 1]![0]) return line[n - 1]![1];
  let k = 0; while (line[k + 1]![0] < at) k++;
  const [a, b] = [line[k]!, line[k + 1]!], u = (at - a[0]) / (b[0] - a[0]), s = (i: number): number => { const p = line[max(0, i - 1)]!, q = line[min(n - 1, i + 1)]!; return (q[1] - p[1]) / (q[0] - p[0]); }, h = b[0] - a[0], u2 = u * u, u3 = u2 * u;
  return a[1] * (2 * u3 - 3 * u2 + 1) + s(k) * h * (u3 - 2 * u2 + u) + b[1] * (3 * u2 - 2 * u3) + s(k + 1) * h * (u3 - u2);
}
/** A smooth random height, 0 to 1. */
function lumps(x: number, y: number): number {
  const at = (i: number, j: number): number => { const s = sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b;
}
/** How far to the left and to the right it goes, by how far down from its crown: the outline of its face looking left, brow, lips and chin. Under a hundred it is no wider than the cage. */
const LEFT: Line = [[-3, 82], [0, 98], [5, 108], [13, 119], [22, 131], [30, 136], [35, 135], [41, 131.5], [48, 133], [57, 138], [63, 140], [66, 138], [69, 140], [78, 141], [87, 134], [96, 121], [104, 106], [112, 97], [124, 100], [140, 108], [160, 113], [190, 110], [230, 115], [280, 111], [340, 116], [700, 114]];
const RIGHT: Line = [[-3, 84], [0, 100], [4, 116], [10, 130], [17, 139], [26, 138], [38, 133], [52, 125], [66, 118], [80, 116], [92, 118], [110, 115], [128, 118], [150, 114], [180, 118], [230, 113], [290, 118], [700, 115]];
const OUT: Line = [[-3, 30], [0, 42], [6, 56], [16, 66], [40, 70], [66, 74], [88, 68], [108, 56], [130, 58], [200, 60], [700, 62]];
/** The line of its mouth, and past its corner of the cheek, where nothing opens. */
const MOUTH: Line = [[-150, 68], [-123, 64.5], [-95, 64], [-67, 66.5], [-45, 70.5], [-25, 74.5], [-8, 77.5], [20, 80], [150, 84]];
/** The fold where its head ends and its neck begins, that all folds under it go along. */
const JAW: Line = [[-150, 101], [-119, 104], [-98, 107], [-67, 109], [-31, 105], [6, 95], [34, 84], [67, 68], [101, 54], [150, 44]];
export const FOLD = 23, CORNER = [-8, 77.5] as const;
/** The crease its brow hangs over. */
const BROW: Line = [[-150, 34], [-120, 36.5], [-81, 36], [-45, 40], [-28, 40], [-14, 34], [0, 33.5], [17, 30.6], [34, 27.6], [54, 24.5], [80, 23]];
export const EYES = [[-109, 42], [7, 41]] as const;

/** How far a point is from a line that is drawn from place to place, and how far along it that is, 0 to 1. */
function near(line: readonly (readonly [number, number])[], x: number, y: number): readonly [far: number, at: number] {
  let best = 1e9, where = 0;
  for (let i = 0; i < line.length - 1; i++) { const [a, b] = line[i]!, [c, d] = line[i + 1]!, dx = c - a, dy = d - b, t = min(1, max(0, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy))), f = hypot(a + dx * t - x, b + dy * t - y); if (f < best) { best = f; where = (i + t) / (line.length - 1); } }
  return [best, where];
}
/** Creases of its face: each a line, how deep and how wide. */
const CREASES: readonly (readonly [line: readonly (readonly [number, number])[], deep: number, wide: number])[] = [
  [[[-8, 77.5], [2, 69], [12, 60], [24, 54]], 3.4, 2.4], [[[-8, 77.5], [3, 84], [6, 93]], 3, 2.4],
  [[[-13, 44], [-2, 48.5], [12, 48.5], [27, 43]], 2, 1.7], [[[-18, 48], [-4, 54], [16, 54], [38, 46], [56, 38]], 1.8, 2],
  [[[30, 36], [44, 34], [62, 31]], 1.8, 1.8], [[[-110, 24], [-70, 22], [-30, 26], [2, 23]], 1.7, 2.2], [[[24, 18], [60, 13], [104, 15]], 1.5, 2.2],
  [[[-118, 48], [-108, 54], [-106, 61]], 1.9, 2], [[[70, 44], [92, 34], [122, 30]], 2.4, 2.6], [[[40, 66], [66, 52], [104, 42]], 2.6, 3], [[[-128, 82], [-90, 88], [-52, 86], [-24, 89]], 1.4, 2.6],
];
/** How far a place of it stands out from its plain round shape. */
function stands(x: number, d: number): number {
  const jaw = along(JAW, x), psi = (d - mix(jaw, 66 + jaw * .36, step(170, 460, d))) / (FOLD + .035 * max(0, d - 90)), neck = step(-.12, .3, psi), head = 1 - neck, mouth = along(MOUTH, x), opens = step(6, -22, x), over = abs(d - mouth);
  let out = 5.5 * (lumps(x / 27 + 7, d / 21) - .5) + 2 * (lumps(x / 9, d / 7 + 3) - .5) + (d < 16 ? 2.6 * (lumps(x / 6.5, d / 3.4) - .3) * (1 - step(6, 16, d)) : 0);
  if (head > 0) {
    const brow = d - along(BROW, x), fades = 1 - step(52, 92, x);
    out += head * fades * (8.5 * Math.exp(-(((brow + 8) / 8) ** 2)) - 6.5 * step(-1.6, 1.2, brow) * (1 - step(1.5, 13, brow)));
    for (const [ex, ed] of EYES) { const far = hypot((x - ex) / 19, (d - ed) / 9.5); out -= head * 5 * Math.exp(-far * far); }
    out += head * opens * (4.6 * Math.exp(-(((over - 7.5) / 6) ** 2)) - 11 * Math.exp(-((over / 2.7) ** 2)));
    out += head * (6.5 * Math.exp(-(((x + 78) / 62) ** 2) - ((d - 89) / 13) ** 2) + 5 * Math.exp(-(((x - 66) / 44) ** 2) - ((d - 34) / 20) ** 2) + 4 * Math.exp(-(((x + 62) / 44) ** 2) - ((d - 52) / 8) ** 2));
    for (const [line, deep, wide] of CREASES) { const [far, at] = near(line, x, d); if (far < wide * 4) out -= head * deep * Math.exp(-((far / wide) ** 2)) * step(0, .12, at) * (1 - step(.75, 1, at) * .8) - head * deep * .35 * Math.exp(-(((far - wide * 2) / (wide * 1.2)) ** 2)); }
  }
  if (neck > 0) {
    const n = psi + 1.0 * (lumps(x / 62 + 3, d / 70) - .5) + .24 * (lumps(x / 24, d / 40 + 9) - .5), fold = Math.floor(n), k = n - fold;
    out += neck * ((4.5 + 9 * lumps(fold * 3.7, x / 44)) * (sin(k * PI) ** .62) - 6.5) + neck * 7 * (lumps(x / 21 + 5, d / 18) - .5);
  }
  return out;
}
/** Where a place of its skin is: `side` from -1 at its left edge to 1 at its right, `d` down from the crown. */
export function skinAt(side: number, d: number): Point {
  const left = along(LEFT, d), right = along(RIGHT, d), out = along(OUT, d), s = sin(side * PI / 2), pow = s < 0 ? 2.1 : 2.5, x = s < 0 ? s * left : s * right, round = max(0, 1 - abs(s) ** pow), z = out * round ** (1 / pow);
  const wide = s < 0 ? left : right, nx = sign(s) * abs(s) ** (pow - 1) / wide, nz = (z / out) ** (pow - 1) / out, l = hypot(nx, nz) || 1, more = stands(x, d);
  // At its left edge it is seen from the side, and there its outline is the line above and no other.
  return [x + nx / l * more * (s < 0 ? .16 : .45), -d, z + nz / l * more];
}
/** Which side of it a place across is at, for what is set on it. */
export const sideOf = (x: number, d: number): number => Math.asin(min(1, max(-1, x / (x < 0 ? along(LEFT, d) : along(RIGHT, d))))) / (PI / 2);
/** How far its crown rises to the right, as it leans into the door. */
export const TILTS = .03;

/** The bones of it: what is under the floor, its head, its jaw, and its eyes with their lids. */
export type Skeleton2317 = { readonly neck: THREE.Bone; readonly head: THREE.Bone; readonly jaw: THREE.Bone; readonly eyes: readonly { readonly ball: THREE.Bone; readonly lid: THREE.Bone; readonly under: THREE.Bone }[]; readonly floor: THREE.Bone };

/** A net between two lines down, with rows where they are wanted. */
function sheet(across: number, rows: readonly number[], at: (side: number, row: number) => Point): THREE.BufferGeometry {
  const row = across + 1, many = rows.length, points = new Float32Array(row * many * 3), index: number[] = [];
  rows.forEach((v, j) => { for (let i = 0; i <= across; i++) points.set(at(-1 + 2 * i / across, v), (j * row + i) * 3); });
  for (let j = 0; j < many - 1; j++) for (let i = 0; i < across; i++) { const a = j * row + i; index.push(a, a + row, a + 1, a + 1, a + row, a + row + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(points, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

/** A broken piece of the floor. */
export function shard(throwOf: () => number, size: number): THREE.BufferGeometry {
  const n = 5 + Math.floor(3 * throwOf()), flat: Flat = Array.from({ length: n }, (_, k) => { const a = (k + .6 * throwOf()) / n * TAU, r = size * (.6 + .5 * throwOf()); return [r * cos(a), r * sin(a) * .8] as const; });
  return plate(flat, size * (.45 + .35 * throwOf()), size * .06);
}

/** Its bones, and everything on them. `deep`: how far down it goes; one that stands alone has the broken floor about it there. */
export function rockOf(on: THREE.Object3D, alone: boolean): { readonly it: Forge; readonly bones: Skeleton2317 } {
  const it = new Forge(on, alone ? 'scp_2317 alone' : 'scp_2317', .12, STONE), deep = alone ? 178 : 540;
  const neck = it.bone(), head = it.bone(), jaw = it.bone([CORNER[0], -CORNER[1], 20], head), floor = it.bone([0, alone ? 0 : -500, 0]);
  const eyes = EYES.map(([x, d]) => { const [px, py, pz] = skinAt(sideOf(x, d), d), at: Point = [px + (x < -100 ? 2 : 0), py + .5, pz - (x < -100 ? 9 : 8)]; return { ball: it.bone(at, head), lid: it.bone(at, head), under: it.bone(at, head) }; });
  const bones: Skeleton2317 = { neck, head, jaw, eyes, floor };
  it.stands();
  if (it.first) {
    const hold = (x: number, y: number, chin: boolean): Hold => {
      const d = -y, psi = (d - along(JAW, x)) / FOLD, up = 1 - step(-.3, 2.6, psi), opens = chin ? step(4, -34, x) * (1 - step(-1.1, .15, psi)) : 0;
      return [[neck, 1 - up], [head, up * (1 - opens)], [jaw, up * opens]];
    };
    const upper = Array.from({ length: 64 }, (_, k) => k / 63), lower = [...Array.from({ length: 34 }, (_, k) => k / 34 * .5), ...Array.from({ length: Math.ceil((deep - 130) / 2.6) + 1 }, (_, k) => .5 + k)];
    /** How deep in one of the dark lines of its face a point of either sheet is. */
    const lines = (row: (n: number) => number, whole: (v: number) => number) => (n: number): readonly [number, number] => {
      const v = whole(row(Math.floor(n / 151))), s = sin((-1 + 2 * (n % 151) / 150) * PI / 2), at = along(MOUTH, s * 135), d = v <= 1 ? -3 + (at + 3) * v ** .92 : v < 1.5 ? mix(at, 130, (v - 1) * 2) : 999, x = s * (s < 0 ? along(LEFT, min(d, 600)) : along(RIGHT, min(d, 600)));
      const mouth = step(8, -20, x) * Math.exp(-(((d - at) / 2.6) ** 2)), brow = d - along(BROW, x), under = (1 - step(40, 78, x)) * step(-1.5, .8, brow) * (1 - step(1.2, 6.5, brow));
      return [min(1, max(mouth, .62 * under)), 0];
    };
    it.soft(ROCK, 0xffffff, sheet(150, upper, (side, v) => {
      const s = sin(side * PI / 2), at = along(MOUTH, s * 135), d = -3 + (at + 3) * v ** .92, [x, y, z] = skinAt(side, d);
      return v === 1 ? [x, y, z - 5 * step(4, -12, x)] : [x, y + x * TILTS * (1 - step(8, 60, d)), z];
    }), (x, y) => hold(x, y, false), { at: lines(n => upper[n]!, v => v) });
    it.soft(ROCK, 0xffffff, sheet(150, lower, (side, v) => {
      const s = sin(side * PI / 2), at = along(MOUTH, s * 135), d = v < .5 ? mix(at, 130, v * 2) : 130 + (v - .5) * 2.6, [x, y, z] = skinAt(side, d);
      return v === 0 ? [x, y, z - 5 * step(4, -12, x)] : [x, y, z];
    }), (x, y) => hold(x, y, true), { at: lines(n => lower[n]!, v => 1 + v) });
    // The top of its crown, back to where it goes over.
    it.soft(ROCK, 0xffffff, sheet(80, [0, .3, .6, 1], (side, v) => { const [x, , z] = skinAt(side, -3); return [x * (1 - .05 * v), 3 + x * TILTS + 2.5 * sin(v * PI / 2) * (1 - abs(side) ** 6) + 3.2 * lumps(x / 7, v * 5) * sin(min(1, v * 3) * PI / 2), mix(-30, z, 1 - v)]; }), () => [[head, 1]], { at: () => [0, 0] });
    // Within its mouth: a way in with no light at its end.
    it.soft(MAW, 0xffffff, sheet(70, [0, .12, .3, .5, .7, .88, 1], (side, v) => {
      const u = (side + 1) / 2, sx = mix(-1, sideOf(4, 78), u), [x, y, z] = skinAt(sx, along(MOUTH, sin(sx * PI / 2) * 135)), inn = sin(v * PI);
      return [x + 30 * inn * (1 - u) ** 2, y, z - 6 - 34 * inn];
    }), (x, _y, _z, n) => { const v = [0, .12, .3, .5, .7, .88, 1][Math.floor(n / 71)]!, opens = step(4, -34, x); return [[head, 1 - v * opens], [jaw, v * opens]]; });
    for (const { ball, lid, under } of eyes) {
      it.put(ball, EYE, 0xffffff, new THREE.SphereGeometry(11.4, 30, 20));
      it.put(lid, ROCK, 0xffffff, new THREE.SphereGeometry(12.6, 30, 10, 0, TAU, 0, PI / 2).scale(1.26, 1, 1), { at: () => [0, 0] });
      it.put(under, ROCK, 0xffffff, new THREE.SphereGeometry(12.4, 30, 10, 0, TAU, PI / 2, PI / 2).scale(1.26, 1, 1), { at: () => [0, 0] });
    }
    // The posts with their rings, and the door.
    for (let i = 0; i < 7; i++) {
      const [x, y] = postAt(i), z = 22;
      it.put(head, IRON, 0xffffff, set(box(13.5, 2.6, 11, .8), [x, y + 1.6, z])); it.put(head, IRON, 0xffffff, set(box(10, 2, 8.6, .7), [x, y + 3.6, z]));
      it.put(head, IRON, 0xffffff, set(turned([[0, 25.4], [1.8, 24.9], [3.1, 23.4], [3.4, 21.9], [3, 20.3], [2, 19.3], [3, 18.7], [4.6, 18.2], [4.6, 16.6], [3.9, 16], [3.7, 6], [4.4, 5], [4.4, 4]], 18, .5), [x, y, z]));
      it.put(head, IRON, 0xffffff, set(new THREE.TorusGeometry(3.7, 1.25, 8, 20), [x, y + 8.6, z + 5.6], .35));
      it.put(head, IRON, 0xffffff, bar(1.4, [x, y + 12, z], [x, y + 12, z + 5.8], 8));
      for (const sx of [-5.2, 5.2]) it.put(head, IRON, 0xffffff, set(turned([[0, 1], [.9, .7], [1.1, 0]], 6, .3), [x + sx, y + 2.9, z + 4]));
    }
    const x = 104, y = x * TILTS + 1.5, z = 20;
    it.put(head, WOOD, 0xffffff, set(box(25, 2.2, 11, .6), [x, y + .8, z]));
    for (const s of [-1, 1]) it.put(head, WOOD, 0xffffff, set(box(3.4, 31, 8, .5), [x + s * 9.8, y + 16.4, z]));
    it.put(head, WOOD, 0xffffff, set(box(25.4, 3.8, 9.4, .7), [x, y + 33, z])); it.put(head, WOOD, 0xffffff, set(box(16.8, 30, 3.4, .4), [x, y + 16, z + 1]));
    for (const h of [7, 16, 25]) it.put(head, WOOD, 0xffffff, set(box(15, 1.9, 1.2, .3), [x, y + h, z + 3.2]));
    it.put(head, BRASS, 0xffffff, set(new THREE.SphereGeometry(1.2, 12, 9), [x + 6, y + 15, z + 4]));
    // Where there is no cage its chains go down to rings in the floor, and the first of them has torn.
    if (alone) for (let i = 1; i < 7; i++) {
      const [ax, ay, az] = anchorAt(i);
      it.put(floor, IRON, 0xffffff, set(box(23, 3.4, 13, .9), [ax, ay - 3, az])); it.put(floor, IRON, 0xffffff, set(new THREE.TorusGeometry(6.4, 2, 9, 22), [ax, ay + 3, az]));
      for (const s of [-8, 8]) it.put(floor, IRON, 0xffffff, set(turned([[0, 1.4], [1.3, 1], [1.6, 0]], 6, .3), [ax + s, ay - 1.4, az + 3]));
    }
    // What it broke as it came up.
    const throwOf = dice(2317), many = alone ? 46 : 40, foot = alone ? ALONE : 0;
    for (let k = 0; k < many; k++) {
      const a = (k % 2 === 0 ? k + .5 : k * .618 % 1 * many) / many, s = -1 + 2 * a, size = (alone ? 8 : 12) + (alone ? 13 : 17) * throwOf() * (.5 + abs(s)), wide = alone ? 150 : 112, r = throwOf();
      it.put(floor, SLAB, 0xffffff, set(shard(throwOf, size), [s * wide + 6 * (throwOf() - .5), foot + size * (.12 + .3 * throwOf()) + (k % 3 === 0 && abs(s) < .8 ? 7 * abs(s) + 3 : k % 3 === 1 ? -4 : 0), (alone ? 58 : 88) * sqrt(max(.05, 1 - s * s * .8)) + 13 * r], -1.2 + 1.5 * throwOf(), 1.4 * (throwOf() - .5), .8 * (throwOf() - .5)));
    }
  }
  it.finish(52);
  return { it, bones };
}

/** How far under its crown the floor is where it stands alone, and the ring in it that a chain goes to there. */
export const ALONE = -172;
export const anchorAt = (i: number): Point => [postAt(i)[0] * 1.12 - 14 - i * 1.5, ALONE - 9, 104];
/** Where the posts stand on its crown, from the left. */
export const postAt = (i: number): readonly [x: number, y: number] => [-103 + i * 29.5, (-103 + i * 29.5) * TILTS + 1.5];
