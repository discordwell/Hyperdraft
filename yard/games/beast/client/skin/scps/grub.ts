import * as THREE from 'three';
import type { Build, Piece, Point } from '../kit.ts';
import { sides } from '../kit.ts';
import { ease, heave, trip } from '../foe-pose.ts';
import { block } from '../man.ts';
import { Spring, clock as steps, lumps, mix, painted, step } from '../fodder/coats.ts';
import { Clock } from '../fodder/nap.ts';
import { cloudy, dice } from '../fodder/timber.ts';
import { Line, type Stand, V, Welded, between, copied, go, hose, measure, once, rubbed, stuff, turned, worn } from './scrapyard.ts';

// SCP-7416 (2026-12-24, after its page: https://scp-wiki.wikidot.com/scp-7416, and the painter's picture of it): the front half of an
// enormous grub that knows 28,031 sets of laws by heart, wet pink blubber from wall to wall, fold behind fold; the rest of it goes
// back round the corner. Three black eyes to a side, a mouth that is complicated, and four long feelers that it uses as hands: they
// hold its book, turn the page, lie on the line, and one is up for silence. It reads him the rules, and it counts the cards he keeps.
const { sin, cos, abs, max, min, floor, exp, PI } = Math;

const FLESH = stuff('flesh', 0xffffff, 0, 0, .07), LIP = stuff('flesh', 0xf2b2a6, 0, 30, .07), FEELER = stuff('flesh', 0xffdccf, 0, 34, .09), GUM = stuff('flesh', 0xb8504e, 0, 24, .04), THROAT = stuff('cast', 0x1d0608, -.2, 1, 0), TOOTH = stuff('cast', 0xeec9ae, .1, 1, .08), EYE = stuff('cast', 0x07070a, .9, 1, .02), SPOT = stuff('cast', 0xffffff, 0, 1, 1), SLIME = stuff('cast', 0xc98a80, .4, 1, .08);
const COVER = stuff('leather', 0xffffff, 0, 34, .04), GILT = stuff('cast', 0xc9973f, .7, 1, .1), PAGES = stuff('pages', 0xffffff, 0, 0, .1), LEAF = stuff('cast', 0xefe2c4, -.4, 1, .12), WORD = stuff('cast', 0xfff0c4, 0, 1, 1.1);

/** Its skin: pink over red over fat, veins under it, wet. */
const fleshMap = (): THREE.DataTexture => once('grub', () => painted(384, 384, (u, v) => {
  const a = .5 * lumps(u * 5, v * 5, 5) + .3 * lumps(u * 12, v * 12 + 3, 12) + .2 * lumps(u * 30, v * 30, 30), fat = step(.52, .78, .6 * lumps(u * 7 + 2, v * 7 + 9, 7) + .4 * lumps(u * 19, v * 19 + 1, 19)), red = step(.5, .22, a), f = lumps(u * 90, v * 90, 90);
  const vein = (s: number, at: number): number => { const w = u + .03 * sin(v * 17 + at), n = lumps(w * s, v * s + at, s); return step(.055, .0, abs(n - .5)) * step(.35, .6, lumps(u * 6 + at, v * 6, 0)); }, veins = max(vein(9, 3), .7 * vein(17, 8));
  let [r, g, b] = [mix(.8, .87, fat), mix(.5, .66, fat), mix(.46, .54, fat)]; r = mix(r, .7, .75 * red); g = mix(g, .33, .75 * red); b = mix(b, .32, .75 * red); r = mix(r, .56, .5 * veins); g = mix(g, .24, .5 * veins); b = mix(b, .3, .5 * veins);
  const pore = step(.76, .9, lumps(u * 130, v * 130, 130)), l = .92 + .16 * f - .14 * pore, wet = .5 * lumps(u * 60, v * 34 + 2, 60) + .5 * lumps(u * 24, v * 24 + 8, 24); return [r * l, g * l, b * l, .3 + .65 * step(.42, .68, wet)];
}));
/** Old leather, rubbed at every edge of its grain. */
const leatherMap = (): THREE.DataTexture => once('leather', () => painted(256, 256, (u, v) => {
  const c = .6 * lumps(u * 6, v * 6, 6) + .4 * lumps(u * 15, v * 15, 15), g = lumps(u * 70, v * 70, 70), crack = step(.045, 0, abs(lumps(u * 24, v * 24 + 5, 24) - .5)), l = .66 + .5 * c + .2 * (g - .5) - .3 * crack;
  return [.45 * l, .13 * l, .09 * l, .2 + .2 * c - .15 * crack];
}));
/** The edge of a thick book: line over line, not one of them quite straight. */
const pagesMap = (): THREE.DataTexture => once('pages', () => painted(64, 256, (u, v) => { const w = v * 46 + .5 * lumps(u * 4, v * 9), k = floor(w), t = w - k, l = (.72 + .3 * lumps(k * 3.1, 2)) * (1 - .5 * step(.24, 0, t)); return [.93 * l, .86 * l, .7 * l, .1]; }));

/** Its body as it is shaped, straight along x from the tip of its face: how far round it is there, up, down and to the side. */
const LONG = 156, NOSE: readonly (readonly [number, number, number, number])[] = [[0, 2, 2, 2], [1.6, 9.4, 9.6, 10], [5, 15.4, 16, 16.6], [10, 20, 21, 21.6], [17, 24, 25.6, 26], [27, 28, 30, 30.6], [40, 32.4, 33, 35], [58, 37, 34, 39], [80, 40.6, 34, 42], [104, 41, 34, 42], [130, 38, 34, 39], [LONG, 33, 32, 34]];
const round_ = (x: number, k: 1 | 2 | 3): number => { let i = 0; while (i < NOSE.length - 2 && x > NOSE[i + 1]![0]) i++; const a = NOSE[i]!, b = NOSE[i + 1]!, u = min(1, max(0, (x - a[0]) / (b[0] - a[0]))), p = NOSE[max(0, i - 1)]!, n = NOSE[min(NOSE.length - 1, i + 2)]!, m0 = (b[k] - p[k]) / (b[0] - p[0] || 1) * (b[0] - a[0]), m1 = (n[k] - a[k]) / (n[0] - a[0] || 1) * (b[0] - a[0]), u2 = u * u, u3 = u2 * u; return i === 0 ? a[k] + (b[k] - a[k]) * Math.sqrt(u) : (2 * u3 - 3 * u2 + 1) * a[k] + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * b[k] + (u3 - u2) * m1; };
/** Where its skin goes in between two folds, 0, and how full it is between, 1. */
const FOLDS = 15.5;
/** No two folds of it are as deep, nor go all the way round. */
const full = (x: number, a: number): number => { const w = (x - 25 + 5 * cos(a) + 2.4 * sin(a * 2 + x * .05) + 3 * cloudy(x * .05, cos(a) * 1.7, sin(a) * 1.7)) / FOLDS, k = Math.round(w), much = .62 + .38 * sin(k * 2.4 + 1) + .3 * cloudy(k * 1.7, cos(a) * 1.2, sin(a) * 1.2); return 1 - min(1.1, max(.12, much)) * (1 - abs(sin(w * PI)) ** .6); };
/** How many bones its body has, and how far apart they were as it was shaped. */
const BONES = 14, APART = LONG / (BONES - 1), LINKS = 9;

type How = Stand & {
  /** Its line, from its face to where it goes out of sight: five places on it. */
  l0: readonly number[]; l1: readonly number[]; l2: readonly number[]; l3: readonly number[]; l4: readonly number[];
  /** Its feelers: where the tip is, which way it sets out and which way it comes in. The one that is up; the two that hold the book, the far one and the near one; the one that points. */
  up: readonly number[]; far: readonly number[]; near: readonly number[]; low: readonly number[];
  /** Its book: where its back stands, how it is turned and tipped, and how far open it is. */
  book: readonly number[]; opens: readonly number[];
  /** How wide its mouth is. */
  mouth: readonly number[];
};
const RESTS: How = {
  l0: [-47, 45, 33], l1: [-23, 38, 13], l2: [14, 31.8, -10], l3: [50, 31.8, -40], l4: [70, 31.6, -78],
  up: [-3, 99, 33, 46, 8, 34, -34, 46, 0], far: [-86, 25, 42, -40, 34, 14, 30, -36, 6], near: [-44, 21, 65, 36, -34, 40, -34, 12, -4], low: [-74, 15, 58, -4, -60, 40, -46, 18, 4],
  book: [-62, 3, 56, .2, .26], opens: [1.02], mouth: [.3],
};
/** It has the place, and draws breath. */
const FINDS: How = { ...RESTS, l0: [-39, 53, 30], l1: [-18, 43, 12], up: [12, 98, 34, 40, 30, 30, 16, 52, 0], book: [-60, 9, 56, .2, .1], far: [-87, 29, 43, -40, 34, 14, 30, -36, 6], near: [-25, 29, 57, 34, -34, 34, -44, 16, 6], low: [-70, 39, 50, -20, -30, 70, 6, 24, -20], mouth: [.12] };
const READS: How = { ...RESTS, l0: [-60, 47, 34], l1: [-31, 41, 14], up: [-46, 95, 40, 30, 30, 30, -50, 46, 10], book: [-70, 0, 57, .2, .5], far: [-99, 18, 44, -40, 34, 14, 30, -36, 6], near: [-36, 16, 58, 34, -34, 34, -44, 16, 6], low: [-94, 12, 58, -4, -60, 40, -70, 10, 4], mouth: [1.2] };
/** All four of them up; the book can stand by itself. */
const LIFTS: How = { ...RESTS, l0: [-42, 48, 31], l1: [-19, 42, 13], up: [-22, 101, 36, 34, 40, 34, -46, 40, 0], far: [-82, 88, 16, -40, 60, -10, -14, 40, 10], near: [6, 84, 60, 60, 10, 50, -40, 46, 0], low: [-60, 95, 46, -20, 20, 70, -30, 46, -10], book: [-42, 0, 53, .22, .1], opens: [.16], mouth: [.45] };
const SLAPS: How = { ...LIFTS, l0: [-56, 42, 33], l1: [-28, 39, 13], mouth: [.8] };
/** Stiff, its eyes shut, looking something up. */
const STIFF: How = { ...RESTS, l0: [-39, 42, 30], l1: [-18, 39, 12], up: [2, 92, 36, 26, 30, 26, 0, 40, 0], far: [-72, 20, 40, -34, 14, 14, 24, -20, 6], near: [-24, 20, 53, 34, -20, 34, -34, 10, 6], low: [-50, 8, 58, 10, -40, 30, -20, -10, 4], opens: [.3], book: [-52, 3, 53, .22, 0], mouth: [0] };
const CREEPS: How = { ...RESTS, l0: [-51, 42, 26], l1: [-25, 39, 11], book: [-58, 26, 50, .22, -.5], opens: [.12], up: [-34, 96, 34, 30, 30, 30, -40, 30, 0], far: [-78, 42, 38, -40, 34, 14, 30, -16, 6], near: [-42, 40, 56, 34, -14, 34, -44, 16, 6], low: [-92, 8, 44, -20, -40, 20, -40, -8, 0], mouth: [.15] };
const PENNED: How = { ...RESTS, l0: [-42, 46, 33], l1: [-19, 39, 14], l2: [14, 31.8, -8], l3: [46, 31.8, -30], l4: [60, 33, -66], up: [-30, 95, 36, 26, 34, 30, -20, 46, 4], low: [-58, 20, 60, 0, -50, 40, -30, 24, 4], book: [-56, 3, 56, .2, .26], far: [-82, 25, 42, -40, 34, 14, 30, -36, 6], near: [-38, 21, 65, 36, -34, 40, -34, 12, -4], mouth: [.5] };
const SETTLES: How = { ...PENNED, l0: [-41, 39, 32], up: [-18, 12, 62, 40, 30, 40, -20, -30, 6], low: [-50, 5, 60, 0, -50, 40, -40, -4, 4], opens: [.9], mouth: [.08] };
/** A hill, with a book on it. */
const SLEEPS: How = { ...RESTS, l0: [-46, 28, 29], l1: [-21, 32, 12], l2: [14, 33, -10], up: [-34, 3.4, 66, 40, 10, 40, -40, -6, 8], far: [-86, 3.2, 36, -50, -10, 20, -30, -4, 10], near: [-4, 3.4, 68, 30, -30, 40, 10, -4, 6], low: [-70, 3, 58, 0, -40, 40, -40, -2, -10], book: [14, 78, 4, .3, 0], opens: [2.5], mouth: [.06] };

/** Where the four come out of it, as it is shaped, and on which of its bones. */
const ROOTS: readonly Point[] = [[36, -6, 27], [16, -8, -15], [30, -17, 20], [18, -18, 10]];

export const grub: Build = kit => {
  kit.turn(0);
  const p = new Welded(kit), it = p.bone(), back = Array.from({ length: BONES }, (_, k) => p.bone([k * APART, 0, 0], it)), front = back[1]!, brow = back[2]!;
  const mouth = p.bone([-5.6, -2.4, 11.4], front, [0, -.8, 0]), upper = p.bone([0, 0, 0], mouth), lower = p.bone([0, 0, 0], mouth), tongues = [-1, 0, 1].map(k => p.bone([k * 3.4, -3, -2], mouth));
  const EYES = [.72, 1.04, 1.36].flatMap(a => sides.map(z => ({ a: a * z, bone: p.bone([2 + 2 * abs(a), cos(a) * 28, sin(a * z) * 30.2], brow) }))).map(e => ({ ...e, ball: p.bone([0, 0, 0], e.bone), lid: p.bone([0, 0, 0], e.bone) }));
  const feelers = ROOTS.map((_, k) => Array.from({ length: LINKS }, (__, j) => p.bone([-300 - k * 40, -j * 9, 0], it)));
  const book = p.bone([-60, 4, 53], it), covers = sides.map(() => p.bone([0, 0, 0], book)), leaf = p.bone([0, 0, 0], book), words = Array.from({ length: 11 }, () => p.bone([0, 0, 0], it)), drips = Array.from({ length: 6 }, () => p.bone([0, 0, 0], it)), pools = [0, 1, 2, 3, 4].map(() => p.bone([0, 0, 0], it));

  p.skin('grub', { flesh: worn(kit, fleshMap, 'polished'), leather: worn(kit, leatherMap, 'polished'), pages: worn(kit, pagesMap) }, put => {
    const roll = dice(17);
    put.rigid(p.root, THROAT, measure([0, 0, 0], [0, 100, 0]));
    // Its blubber: ring behind ring, each lying over the one before it, wrinkled where it goes in.
    const MANY = 170, ROUND = 64, points: number[] = [], maps: number[] = [], tints: number[] = [], index: number[] = [];
    for (let i = 0; i <= MANY; i++) {
      const x = LONG * (i / MANY) ** 1.12; for (let k = 0; k <= ROUND; k++) {
        const a = PI + k / ROUND * 2 * PI, c = cos(a), s = sin(a), calm = step(20, 40, x), f = full(x, a), deep = 1 - (.135 + .05 * max(0, -c)) * (1 - f) * calm, r = c > 0 ? round_(x, 1) : round_(x, 2), w = round_(x, 3);
        const more = calm * (.5 * cloudy(x * .22, c * 4, s * 4) * f + .5 * (1 - f) * sin(a * 34 + 3 * sin(x)) * .5) + (1 - calm) * (.7 * cloudy(x * .2, c * 5, s * 5) + .5 * sin(x * 1.1 + 2.4 * sin(a * 3)) * step(4, 14, x)) + 1.7 * max(0, -c - .2) * f * calm * cloudy(x * .16, 2, s * 3);
        // A brow over its mouth, and flat where it lies on the floor.
        const bump = 3.4 * exp(-(((x - 11) / 7) ** 2)) * max(0, c) ** 2; let y = c * (r * deep + more + bump); const z = s * (w * deep + more); if (y < -31) y = -31 + (y + 31) * .15;
        points.push(x, y, z); maps.push(k / ROUND * 3, x / 76); const low = 1 - .3 * step(-6, -32, y), dark = mix(1, .5 + .5 * f, calm); tints.push(low * dark, low * mix(1, .3 + .7 * f, calm) * (.94 + .06 * low), low * mix(1, .32 + .68 * f, calm));
      }
    }
    for (let i = 0; i < MANY; i++) for (let k = 0; k < ROUND; k++) { const a = i * (ROUND + 1) + k, b = a + ROUND + 1; index.push(a, a + 1, b, a + 1, b + 1, b); }
    const skin = new THREE.BufferGeometry(); skin.setIndex(index); skin.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); skin.setAttribute('uv', new THREE.Float32BufferAttribute(maps, 2)); skin.setAttribute('color', new THREE.Float32BufferAttribute(tints, 3)); skin.computeVertexNormals();
    // Where its skin meets itself under its belly there is one normal and no seam.
    const N = skin.getAttribute('normal'), Q = V(); for (let i = 0; i <= MANY; i++) { const a = i * (ROUND + 1), b = a + ROUND, q = V(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, q.x, q.y, q.z); N.setXYZ(b, q.x, q.y, q.z); }
    // Its skin is never quite smooth, so no lamp lies on it in one piece.
    for (let i = 0; i < N.count; i++) { const [x, y, z] = [points[i * 3]!, points[i * 3 + 1]!, points[i * 3 + 2]!]; Q.set(N.getX(i) + .2 * cloudy(x * .9, y * .8, z * .8), N.getY(i) + .2 * cloudy(y * .9 + 7, z * .8, x * .8), N.getZ(i) + .2 * cloudy(z * .9 + 3, x * .8, y * .8)).normalize(); N.setXYZ(i, Q.x, Q.y, Q.z); }    put.soft(FLESH, skin, x => { const u = min(BONES - 1.001, max(0, x / APART)), k = floor(u), s = u - k; return [[back[k]!, 1 - s], [back[k + 1]!, s]]; });

    // Its mouth: lip in lip in lip, soft teeth hanging from each, and what works in there.
    put.rigid(mouth, THROAT, new THREE.SphereGeometry(1, 24, 14).scale(12.4, 8.8, 4.8), [0, -.4, -.8]);
    for (const [half_, sign] of [[upper, 1], [lower, -1]] as const) for (const [n, [w, h, r, z]] of ([[14.6, 11, 3.9, -.6], [11.8, 8.2, 2.7, 1], [9.2, 6, 1.9, 1.2]] as const).entries()) {
      const arc = Array.from({ length: 13 }, (_, i): Point => { const a = (-.08 + 1.16 * i / 12) * PI; return [w * cos(a), sign * h * max(-.1, sin(a)), z - .018 * (w * cos(a)) ** 2]; });
      const g = hose(arc, t => r * (.72 + .34 * sin(t * PI)) * (1 + .15 * sin(t * (46 - n * 9)) + .08 * sin(t * 97)), 11, 78); put.rigid(half_, n === 2 ? GUM : LIP, g, [0, 0, 0], (_x, _y, zz, _nx, _ny, nz) => (.62 + .36 * max(0, nz)) * (1 - .14 * n) * (1 + .02 * zz));
      if (n > 0) for (let i = 0; i < 15 - n * 2; i++) { const a = (.1 + .8 * (i + .5 * roll()) / (14 - n * 2)) * PI, l = (4.4 - n) * (.7 + .5 * roll()); put.rigid(half_, i % 3 === 0 ? LIP : TOOTH, between(turned([[.95 - .1 * n, 0], [.7, l * .4], [.36, l * .75], [.05, l]], 6, false), [w * .95 * cos(a), sign * h * .9 * sin(a), z + 1], [w * .62 * cos(a), sign * h * .32 * sin(a), z + 2.6 + roll()])); }
    }
    tongues.forEach((bone, k) => { put.rigid(bone, GUM, hose([[0, 0, 0], [(k - 1) * .8, .6, 3], [(k - 1) * 1.4, -.8, 6.4], [(k - 1) * 1.2, -3.6, 8.6]], t => 1.9 * (1 - t) ** .5 + .15, 9, 14)); });
    // Its eyes, no whites to them, each in a ring of its own fat.
    for (const { a, bone, ball, lid } of EYES) {
      const n = V(-.12, cos(a), sin(a)).normalize(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), n);
      put.rigid(bone, LIP, new THREE.TorusGeometry(3.3, 1.35, 8, 20).applyQuaternion(q), [n.x * .4, n.y * .4, n.z * .4], () => .86); put.rigid(ball, EYE, new THREE.SphereGeometry(3.05, 18, 12), [n.x * .5, n.y * .5, n.z * .5]); put.rigid(ball, SPOT, new THREE.SphereGeometry(.42, 6, 5), [n.x * 3.2 - 1.1, n.y * 3.2 + 1, n.z * 3.2]);
      put.rigid(lid, LIP, new THREE.SphereGeometry(3.5, 16, 10), [n.x * .5, n.y * .5, n.z * .5], () => .9); put.rigid(lid, GUM, hose([[-2.8, 0, 0], [-1.2, -.9, .7], [1.2, -.9, .7], [2.8, 0, 0]].map(([x, y, z]): Point => { const v = V(x, y, z! + 3.2).applyQuaternion(q); return [v.x + n.x * .5, v.y + n.y * .5, v.z + n.z * .5]; }), .42, 6, 10));
    }
    // Its feelers, ringed, thick where they come out of it.
    feelers.forEach((bones, k) => {
      const l = (LINKS - 1) * 9, many = 62, g = hose(Array.from({ length: 9 }, (_, j): Point => [0, 1.5 - j * (l + 2.5) / 8, 0]), t => (4.5 * (1 - t) ** .62 + 1) * (1 + .014 * sin(t * 130)) * (t < .06 ? 1.25 - t * 4 : 1) * (t > .97 ? Math.sqrt(max(0, 1 - ((t - .97) / .03) ** 2)) * .95 + .05 : 1), 14, many); g.translate(-300 - k * 40, 0, 0);
      put.soft(FEELER, g, (_x, y) => { const u = min(LINKS - 1.001, max(0, -y / 9)), j = floor(u), s = u - j; return [[bones[j]!, 1 - s], [bones[j + 1]!, s]]; }, (_x, y, _z, _nx, _ny, nz) => .84 + .1 * nz + .14 * min(1, -y / l));
    });

    // Its book, as big as a door: leather over boards, bands over its back, gilt corners.
    const W = 25, H = 30; put.rigid(book, COVER, turned([[0, 0], [3.4, 0], [3.7, .4], [3.7, H - .4], [3.4, H], [0, H]], 16).scale(1, 1, .7), [0, 0, 0]); for (const y of [4.4, 10.8, 19.2, 25.6]) put.rigid(book, COVER, new THREE.TorusGeometry(3.6, .7, 7, 20).rotateX(PI / 2).scale(1.04, 1, .76), [0, y, 0], () => 1.25);
    covers.forEach((cover, k) => {
      const s = sides[k]!; put.rigid(cover, COVER, block(W, H, 1.6, .4), [s * (W / 2 + 2), H / 2, 0], rubbed(.5, .1)); for (const [x, y] of [[W + .4, 1.6], [W + .4, H - 1.6]] as const) put.rigid(cover, GILT, block(4.4, 4.4, 2, .4), [s * (x - .8), y + (y < 9 ? .4 : -.4), 0]);
      put.rigid(cover, COVER, block(W - 6, H - 6, .5, .2), [s * (W / 2 + 2), H / 2, 1], rubbed(.8, .1)); put.rigid(cover, COVER, block(W - 8, H - 8, .6, .2), [s * (W / 2 + 2), H / 2, 1.1], () => .82);
      // Its pages lie on the side away from us: one sees their edges, and the top ones stand up.
      const bulk = block(W - 2.4, H - 2.4, 6.4, 1, 0, 1), q = bulk.getAttribute('position'), uv = new Float32Array(q.count * 2); for (let i = 0; i < q.count; i++) { uv[i * 2] = (q.getX(i) + q.getY(i)) / 20; uv[i * 2 + 1] = q.getZ(i) / 9; } bulk.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); put.rigid(cover, PAGES, bulk, [s * (W / 2 + 1.4), H / 2, -3.9]);
      for (let i = 0; i < 5; i++) { const g = new THREE.PlaneGeometry(W - 3, H - 3, 8, 1), P = g.getAttribute('position'); for (let j = 0; j < P.count; j++) { const u = (P.getX(j) * s + (W - 3) / 2) / (W - 3); P.setZ(j, -1.6 * (i + 1) * sin(u * PI * .8) * (.5 + u)); } g.computeVertexNormals(); const b = g.clone(); b.setIndex([...g.index!.array].reverse()); const n = b.getAttribute('normal'); for (let j = 0; j < n.count; j++) n.setXYZ(j, -n.getX(j), -n.getY(j), -n.getZ(j)); for (const f of [g, b]) put.rigid(cover, LEAF, f, [s * (W / 2 + 1.2), H / 2 + .4 * i, -7.2 - i * .3], () => .82 + .05 * i); }
    });
    const sheet = new THREE.PlaneGeometry(W - 3, H - 3, 10, 1).translate((W - 3) / 2 + 1, H / 2 + .6, 0), P = sheet.getAttribute('position'); for (let j = 0; j < P.count; j++) P.setZ(j, 3 * sin(P.getX(j) / (W - 2) * PI)); sheet.computeVertexNormals(); const other = sheet.clone(); other.setIndex([...sheet.index!.array].reverse()); const on = other.getAttribute('normal'); for (let j = 0; j < on.count; j++) on.setXYZ(j, -on.getX(j), -on.getY(j), -on.getZ(j)); for (const f of [sheet, other]) put.rigid(leaf, LEAF, f, [0, 0, 0]);
    // What it reads out, sign after sign; what drips off it; and what it lies in.
    for (const bone of words) for (const s of sides) put.rigid(bone, WORD, hose([[1.7 * s, 4.1 * s, 0], [0, 5 * s, 0], [-1.7 * s, 4.1 * s, 0], [-1.4 * s, 2.7 * s, 0], [.6 * s, 1.6 * s, 0], [1.8 * s, .4 * s, 0], [1.3 * s, -.9 * s, 0], [0, -1.4 * s, 0]], .52, 6, 22));
    for (const bone of drips) put.rigid(bone, SLIME, turned([[.05, 0], [.3, -.3], [.62, -.9], [.5, -1.4], [.05, -1.7]].reverse() as [number, number][], 8, false)); for (const bone of drips) put.rigid(bone, SLIME, turned([[.12, -.4], [.09, 6], [.26, 9.4]], 5, false));
    for (const bone of pools) { const g = new THREE.SphereGeometry(1, 22, 6, 0, 2 * PI, 0, PI / 2), q = g.getAttribute('position'); for (let i = 0; i < q.count; i++) { const a = Math.atan2(q.getZ(i), q.getX(i)), f = 1 + .16 * sin(a * 3 + 1) + .1 * sin(a * 7); q.setXYZ(i, q.getX(i) * f, q.getY(i), q.getZ(i) * f); } g.computeVertexNormals(); put.rigid(bone, SLIME, g, [0, 0, 0], () => .8); }
  });
  kit.face(mouth as unknown as Piece, 0);
  // The kit says when its eyes are shut in its sleep, and open on the picture it wakes in; its lids are its own.
  const awake = kit.joint(brow as unknown as Piece), asleep = kit.joint(brow as unknown as Piece); kit.lids(awake, asleep);
  const now = copied(RESTS), clock = new Clock(), dt = steps(), line = new Line(5), dips = new Spring(), folds_ = new Spring(1.06);
  const A = V(), T = V(), U = V(), S = V(), m = new THREE.Matrix4(), W0 = V(), M0 = V(), M1 = V(), TIP = V(), Pj = V(), Tj = V(), F = V(), q = new THREE.Quaternion(), HINGE = V(0, 1, 0);
  let was = 0, since = -9, slaps = false, before = 0, setOut = -9, shut = 0;

  kit.move((time, attack, hit) => {
    const { down, flees, eyes, own } = kit.mood, still = time === 0, t = clock.at(time), d = dt(time);
    const penned = max(kit.wears('penned', time), kit.wears('shoves', time)), finds = kit.stands('braced', time) * (1 - .8 * penned), lifts = kit.stands('braced_2', time) * (1 - .8 * penned), sleeps = kit.stands('sleeps', time), shoves = kit.stands('shoves', time) * heave(time * 1000), runs = min(1, abs(flees)), counts = kit.wears('snaps', time) * (1 - penned) * (1 - down), fright = min(1, max(0, eyes - 1) * 2.4) * (1 - runs);
    const blow = own > 0 ? 0 : max(0, min(1, attack)); if (finds + lifts > .1) slaps = lifts > finds; if (blow > .06 && before <= .06) setOut = t; before = blow;
    if (hit > .05 && was <= .05 && !still) since = t; was = hit;
    const struck = still ? 9 : t - since, calm = (1 - finds) * (1 - lifts) * (1 - blow) * (1 - sleeps) * (1 - runs) * (1 - down) * (1 - fright) * (own > 0 ? 0 : 1), hum = still ? 0 : 1;

    go(now, RESTS, 1); go(now, PENNED, penned * (1 - down));
    // A page over, every now and then, by the tip of the feeler that lies on the line; the one that is up wags.
    const u = still ? .1 : (t / 4.4) % 1, turns = trip(u, .5, .58, .72, .82) * (calm + .4 * penned), over = ease(u, .56, .72);
    go(now, { low: [-84 + 44 * over, 38 + 13 * sin(over * PI), 48, -10, -20, 60, 16, 34, -4] }, turns);
    now.up[0]! += hum * (3.6 * sin(t * 1.4) * calm + 5 * sin(t * 7) * penned * (1 - down) * trip((t / 3.1) % 1, .1, .2, .5, .6)); now.up[2]! += hum * 2 * sin(t * 1.1) * calm; now.low[0]! += hum * 3 * sin(t * 1.9) * calm * (1 - turns);
    // While he has cards left it counts them, from one to the next.
    go(now, FINDS, finds); go(now, LIFTS, lifts); const counted = counts * (1 - lifts) * (1 - blow) * (own > 0 ? 0 : 1); if (counts > 0) { const c = still ? 1 : t * 2.3, n = floor(c) % 4, v = ease(c % 1, 0, .4), hop = sin(min(1, (c % 1) / .4) * PI), x = -96 + 9 * (n === 0 ? 3 - 3 * v : n - 1 + v); go(now, { low: [x, 3.4 + 7 * hop, 62, -14, -56, 44, -12, -34, 4] }, counted * (1 - fright)); }
    go(now, STIFF, fright); go(now, SETTLES, down); go(now, SLEEPS, sleeps); go(now, CREEPS, runs);
    if (lifts > 0 && !still) for (const [k, f] of [now.up, now.far, now.near, now.low].entries()) { f[0]! += 3 * sin(t * 3.1 + k * 1.7) * lifts; f[1]! += 2.4 * sin(t * 4.3 + k * 2.1) * lifts; }
    if (finds > 0 && !still) now.up[0]! += 5 * sin(t * 5) * finds;
    /** One feeler comes down on him, flat: `s` 0 to 1. */
    const slap = (f: number[], s: number, k: number): void => { const at: Point = [[-104, 15, 40], [-110, 24, 26], [-98, 8, 56], [-107, 18, 48]][k]! as Point, high = sin(min(1, s) * PI) * 16; f[0]! += (at[0] - f[0]!) * s; f[1]! += (at[1] - f[1]!) * s + high; f[2]! += (at[2] - f[2]!) * s; const ins = [-60, -24, 0], outs = [[10, 60, 40], [-30, 50, 0], [20, 44, 50], [-20, 50, 50]][k]!; for (const j of [0, 1, 2] as const) { f[3 + j]! += (outs[j]! - f[3 + j]!) * s; f[6 + j]! += (ins[j]! - f[6 + j]!) * s; } };
    let jolt = 0; const all = [now.up, now.far, now.near, now.low];
    if (blow > 0) {
      if (slaps) { go(now, SLAPS, blow); const beat = still ? .8 : (t - setOut) / HITS; all.forEach((f, k) => { const s = max(0, 1 - abs(((beat - k) % 4 + 4) % 4 - .8) / .8) ** .7 * ease(blow, 0, .6); slap(f, s, k); jolt = max(jolt, s); }); }
      else go(now, READS, ease(blow, 0, .8));
    }
    // The stage has it stop short of him by as much as its feelers go out.
    kit.reaches(slaps ? -103 : -98);
    // As the turn ends: a tap for each card he has kept.
    if (own > 0) { const c = trip(own, 0, .16, .82, 1), beat = own * 760 / 105; go(now, { ...LIFTS, book: RESTS.book, opens: RESTS.opens, far: RESTS.far }, c); all.forEach((f, k) => { if (k !== 1) slap(f, max(0, 1 - abs(((beat - [0, 0, 1, 2][k]! - 1.6) % 3 + 3) % 3 - .7) / .7) ** .8 * c, k); }); now.mouth[0]! += .4 * c; }
    // Struck, it wobbles from its face right to the back, and then finds its place again.
    const sinks = dips.to(struck > .35 && struck < 1.3 ? .7 * trip(struck, .35, .6, 1, 1.3) : 0, d, 15, .3); now.l0[1]! -= 6 * sinks; now.book[1]! += 3 * sinks;

    // Its body: slow waves go down it, always.
    [now.l0, now.l1, now.l2, now.l3, now.l4].forEach((l, i) => { const loose = 1 - i / 5; line.at[i]!.set(l[0]! + hum * (1.1 * sin(t * 1.2 - i) * loose + (runs > 0 ? 6 * sin(t * 9 - i * 1.5) * runs * loose : 0)) + 6 * hit * loose - 7 * shoves * loose - 5 * jolt * loose, l[1]! + hum * (.7 * sin(t * 1.2 - i * 1.1)) + (i < 2 ? 1.6 * hum * sin(t * 1.7) * calm : 0) + 2 * hit * loose, l[2]!); });
    const slow = still ? 0 : t * 2.1, wide = 1 + .035 * (still ? 0 : sin(t * 18)) * fright;
    back.forEach((bone, k) => {
      const v = k / (BONES - 1); line.on(v, bone.position); line.way(v, T); U.set(0, 1, 0).addScaledVector(T, -T.y).normalize(); S.crossVectors(T, U); bone.quaternion.setFromRotationMatrix(m.makeBasis(T, U, S));
      const far = struck * 26 - k, wobbles = struck < 1.6 && far > 0 ? .13 * sin(far * 1.5) * exp(-far * .16) : 0, breath = hum * (.022 * sin(slow - k * .75) + .07 * runs * sin(t * 9 - k * .9)) + .05 * finds * exp(-(((k - 2) / 2) ** 2)) - .05 * blow * exp(-(((k - 2) / 2) ** 2)) + (sleeps > 0 ? .035 * sin(t * 1.1 - k * .2) * sleeps : 0), full_ = wide + breath + wobbles;
      bone.scale.set(1, full_, 1 + (wide - 1) + breath - .6 * wobbles); bone.position.y += (full_ - 1) * 31;
    });
    front.updateMatrix(); it.updateMatrix();
    // Its mouth never stops, but for what frightens it and in its sleep.
    const gabbles = still ? .2 : (abs(sin(t * 11)) * .5 + abs(sin(t * 17.3 + 1)) * .5) * (.42 * calm + .75 * penned * (1 - down) + .2 * down) + .4 * blow * (slaps ? 0 : abs(sin(t * 23))), gape = now.mouth[0]! + gabbles; upper.position.y = -1.6 + 4.6 * gape; lower.position.y = 1.6 - 5 * gape; upper.rotation.x = -.2 * gape; lower.rotation.x = .34 * gape; mouth.scale.set(1 + .06 * gape, 1, 1 + .1 * gape); tongues.forEach((bone, k) => { bone.rotation.x = (still ? 0 : .35 * sin(t * (9 + k) + k * 2)) * (.3 + gape) - .1; bone.scale.setScalar(.6 + .5 * min(1, gape)); });
    const shuts = asleep.visible ? 1 : max(fright, hit), snaps = still || asleep.visible || (shut > .99 && shuts === 0 && sleeps > .5); shut = snaps ? shuts : shut + (shuts - shut) * min(1, d * 18); EYES.forEach(({ ball, lid }, k) => { const winks = still ? 0 : trip((t * .31 + k * .37 + floor(k / 2) * .11) % 1, .9, .93, .95, .98) * (1 - finds), s = max(shut, winks); ball.scale.setScalar(max(.001, 1 - s) * (1 + .12 * min(1, blow + finds))); lid.scale.setScalar(s > .04 ? .55 + .45 * s : .0001); });

    feelers.forEach((bones, k) => {
      const f = all[k]!, [x, y, z] = ROOTS[k]!; W0.set(x - APART, y, z).applyMatrix4(front.matrix); TIP.set(f[0]!, f[1]!, f[2]!); M0.set(f[3]!, f[4]!, f[5]!); M1.set(f[6]!, f[7]!, f[8]!); if (hit > 0) { TIP.x += 9 * hit; TIP.y += 7 * hit; }
      bones.forEach((bone, j) => {
        const v = j / (LINKS - 1), v2 = v * v, v3 = v2 * v; Pj.copy(W0).multiplyScalar(2 * v3 - 3 * v2 + 1).addScaledVector(M0, v3 - 2 * v2 + v).addScaledVector(TIP, 3 * v2 - 2 * v3).addScaledVector(M1, v3 - v2); Tj.copy(W0).multiplyScalar(6 * v2 - 6 * v).addScaledVector(M0, 3 * v2 - 4 * v + 1).addScaledVector(TIP, 6 * v - 6 * v2).addScaledVector(M1, 3 * v2 - 2 * v).normalize();
        Pj.x += hum * .8 * sin(t * 1.6 - v * 4 + k * 2) * sin(v * PI); Pj.y += hum * .8 * sin(t * 1.3 - v * 5 + k) * sin(v * PI); bone.position.copy(Pj); A.copy(Tj).negate(); F.set(.2, .1, 1).addScaledVector(A, -F.set(.2, .1, 1).dot(A)).normalize(); S.crossVectors(A, F); bone.quaternion.setFromRotationMatrix(m.makeBasis(S, A, F));
      });
    });

    // Its book, open towards it.
    const [bx, by, bz, turned_, tips] = now.book as [number, number, number, number, number]; book.position.set(bx + 3 * hit, by + 2 * hit + hum * .4 * sin(t * 1.2) * calm, bz); book.rotation.set(tips, turned_, .05 * hit, 'YXZ'); if (sleeps > 0) { book.quaternion.slerp(q.setFromEuler(TENT), sleeps); }
    const open = folds_.to(now.opens[0]!, d, 14, .3); covers.forEach((cover, k) => { cover.quaternion.setFromAxisAngle(HINGE, sides[k]! * (still ? 1.06 : open) * -1 + sides[k]! * PI / 2); });
    // The page that is going over.
    leaf.quaternion.setFromAxisAngle(HINGE, mix(PI / 2 - open + .12, PI / 2 + open - .12, over)); leaf.position.set(0, 0, -1.4); leaf.scale.setScalar(turns > .02 && calm + penned > .3 && over > 0 && over < 1 ? 1 : .0001);

    // Rule after rule comes out of it, bigger as it comes.
    A.set(0, 0, 9).applyMatrix4(mouth.matrix).applyMatrix4(front.matrix); words.forEach((bone, k) => { const w = still ? -1 : (t - setOut) * 2.1 - k * .11, on_ = !slaps && blow > .05 && w > 0 && w < 1, v = on_ ? w : 0; bone.scale.setScalar(on_ ? (1 + 2 * v) * min(1, (1 - v) * 5) : .0001); bone.position.set(A.x - 74 * v, A.y + (9 * sin(k * 2.6) + 4) * v, A.z + 14 + 10 * v * cos(k * 1.9)); bone.rotation.set(0, .3 * sin(k), .5 * sin(k * 1.7) + v * (k % 2 ? 1 : -1)); });
    drips.forEach((bone, k) => { const v = still ? .3 : (t * .34 + k * .29) % 1, b = feelers[[3, 1, 0, 2, 3, 1][k]!]![[6, 6, 3, 4, 4, 3][k]!]!.position, falls = max(0, v - .55), y = b.y - 4 - 6 * min(1, v * 1.8) - 420 * falls * falls; bone.position.set(b.x, max(0, y), b.z); bone.scale.set(1.2, y > 1 && b.y > 9 ? (v < .55 ? .3 + 1.1 * v * 1.8 : .55) : .0001, 1.2); if (y <= 1 || b.y <= 9) bone.scale.setScalar(.0001); });
    pools.forEach((bone, k) => { const b = back[[2, 4, 6, 8, 10][k]!]!; bone.position.set(b.position.x + 5, 0, b.position.z + 20 + 5 * sin(k * 2)); bone.scale.set(21 - k, 2.4, 14 - k); });
    // It lies on the floor, whatever the kit tips.
    it.rotation.set(-.1 * attack, flees < 0 ? 2.6 * ease(-flees, .1, .9) : 0, .15 * hit - .08 * attack);
  });
};
/** How far apart the stage lands the hits of one blow, in seconds at Normal (filmed 2026-12-24): a feeler for each. The first is down .8 of that after it sets out. */
const HITS = .293;
const TENT = new THREE.Euler(PI * .5 + .1, .4, 0, 'YXZ');

