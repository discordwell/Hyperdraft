import * as THREE from 'three';
import type { Build, Piece, Point } from '../kit.ts';
import { coat, sides } from '../kit.ts';
import { heave } from '../foe-pose.ts';
import { block, flat, plate, rod } from '../man.ts';
import { Spring, TURN, chance, clock, coated, lumps, mix, painted, put, room, scratches, step } from './coats.ts';
import { Sewn } from './sewn.ts';

// SCP-1661 (2026-12-24, after its page: https://scp-wiki.wikidot.com/scp-1661, and the painter's picture of it): parts of an
// aeroplane put together by somebody who has only heard of aeroplanes, gaps in it through which one sees the dark, and in the
// middle one wet living squid's eye, a size too big. Two thin arms with too many small fingers hold pliers and a cutter with
// a hot point. Three are told apart by the one great part each is built on: a bent propeller, a wheel on its strut, the tip
// of a wing with its lamp. It has no mouth. This one is to be feared.
const { sin, cos, abs, max, min, PI, floor, exp, sqrt } = Math;
const V = (x = 0, y = 0, z = 0): THREE.Vector3 => new THREE.Vector3(x, y, z);

const STRUT = coat(0x565d63, .45, .02), IRON = coat(0x2f3439, .3, .01), RUSTY = coat(0x6e4a34, .1, .02), BOLT = coat(0xa8b0b5, .62, .06), CABLE = coat(0x17181c, .1, .01), WIRE = coat(0x7a2c25, .05, .04), TYRE = coat(0x191a1d, -.5, .02), DIAL = coat(0xc9c4ae, 0, .12), GRIP = coat(0x9b2c22, .1, .08), HOT = coat(0xff4a1e, 0, 1.7), GLOW = coat(0xffb26a, 0, 1.6), RED = coat(0xff2f1e, 0, 1.5), BONE = coat(0x8d8a80, .4, .03), BAR = coat(0xcdd6da, .5, .07);

// ---- what it is made of -------------------------------------------------------------------------------------------------

const drawn = new Map<string, THREE.DataTexture>();
const once = (name: string, make: () => THREE.DataTexture): THREE.DataTexture => { const had = drawn.get(name); if (had !== undefined) return had; const map = make(); drawn.set(name, map); return map; };
/** Aircraft sheet: brushed, riveted along its seams, scratched, with oil run down it; `green`: under old paint that has come off in flakes. */
const sheetOf = (green: boolean): THREE.DataTexture => once(`sheet ${green}`, () => {
  const W = 512, H = 256, cuts = scratches(W, H, 90, 60, .9, .3, green ? 21 : 4);
  return painted(W, H, (u, v) => {
    const brushed = lumps(u * 40, v * 190, 40), cloud = lumps(u * 5, v * 4, 5) * .6 + lumps(u * 17, v * 9, 17) * .4, cut = cuts(u, v);
    let g = .60 + .10 * (brushed - .5) + .16 * (cloud - .5), [r, gr, b, shine] = [g * 1.03, g, g * .96, .56 - .28 * step(.55, .85, cloud)];
    const paint = green ? step(.34, .39, lumps(u * 9 + 3, v * 6, 0) * .6 + lumps(u * 31, v * 17, 0) * .4) : 0;
    if (paint > 0) { const old = .85 + .3 * cloud; r = mix(r, .30 * old, paint); gr = mix(gr, .37 * old, paint); b = mix(b, .23 * old, paint); shine = mix(shine, .34, paint); }
    // Seams, and a row of rivets at each side of one.
    const sx = abs((u * 4) % 1 - .5) / 4 * W, sy = abs((v * 2) % 1 - .5) / 2 * H, seam = max(step(1.4, .5, sx), step(1.4, .5, sy));
    const rivet = (across: number, along: number): number => (abs(across - 6) < 2.6 ? Math.hypot(across - 6, ((along % 11) + 11) % 11 - 5.5) : 9), d = min(rivet(sx, v * H), rivet(sy, u * W));
    const head = step(2.1, 1.3, d), dark = step(3, 2, d) * (1 - head);
    r *= 1 - .75 * seam - .4 * dark + .28 * head; gr *= 1 - .75 * seam - .4 * dark + .28 * head; b *= 1 - .75 * seam - .4 * dark + .28 * head; shine = mix(shine, .9, head * .6) * (1 - .6 * seam);
    // Oil that ran down from the seams, and rust that bled out of them.
    const run = step(.55, .95, lumps(u * 46, 3, 46)) * step(.5, 0, (v * 2 + .5) % 1), rust = step(.62, .9, lumps(u * 21 + 7, v * 13, 0)) * step(20, 2, min(sx, sy));
    r = mix(r, .10, .55 * run); gr = mix(gr, .09, .55 * run); b = mix(b, .08, .55 * run); shine *= 1 - .5 * run;
    r = mix(r, .42, .6 * rust); gr = mix(gr, .22, .6 * rust); b = mix(b, .12, .6 * rust); shine *= 1 - .7 * rust;
    r += .22 * cut; gr += .22 * cut; b += .23 * cut; shine += .1 * cut;
    return [r, gr, b, min(1, max(.05, shine))];
  });
});
/** A blade: bright where it has been polished by the air, rusty at its root and its edge. */
const bladeOf = (): THREE.DataTexture => once('blade', () => {
  const cuts = scratches(256, 256, 50, 50, .9, 1.5, 9);
  return painted(256, 256, (u, v) => {
    const c = .62 + .16 * (lumps(u * 120, v * 9, 120) - .5) + .18 * (lumps(u * 6, v * 5, 6) - .5), edge = step(.12, .02, abs(((u + .25) % .5) - .25)), rust = step(.5, .8, lumps(u * 14, v * 12, 14) + .45 * edge + .5 * step(.22, 0, v)) * .9, cut = cuts(u, v);
    return [mix(c, .36, rust) + .2 * cut, mix(c, .19, rust) + .2 * cut, mix(c * 1.02, .1, rust) + .2 * cut, max(.06, .85 - .75 * rust)];
  });
});
/** The eye from its middle out: `v` how far from the middle, all round it by `u`. */
const irisOf = (): THREE.DataTexture => once('iris', () => painted(512, 256, (u, v) => {
  const fibre = lumps(u * 80, v * 6, 80) * .55 + lumps(u * 190, v * 3, 190) * .45, out = step(.02, .33, v), rim = step(.30, .345, v) * step(.41, .36, v), white = step(.345, .39, v);
  let [r, g, b] = [mix(.86, .62, out) * (.72 + .5 * fibre), mix(.70, .47, out) * (.7 + .5 * fibre), mix(.36, .22, out) * (.7 + .5 * fibre)];
  r = mix(r, .16, .85 * rim); g = mix(g, .10, .85 * rim); b = mix(b, .12, .85 * rim);
  const vein = step(.80, .97, 1 - abs(lumps(u * 26 + 2.4 * sin(v * 21), v * 7, 26) * 2 - 1)) * step(.4, .52, v), old = .9 + .14 * lumps(u * 12, v * 12, 12);
  r = mix(r, mix(.83, .55, step(.42, .66, v)) * old, white); g = mix(g, mix(.79, .42, step(.42, .66, v)) * old, white); b = mix(b, mix(.72, .50, step(.42, .66, v)) * old, white);
  return [mix(r, .55, .6 * vein), mix(g, .10, .6 * vein), mix(b, .16, .6 * vein), 1];
}));
/** Its lid: thick violet skin, mottled as a squid's is. */
const lidOf = (): THREE.DataTexture => once('lid', () => painted(256, 128, (u, v) => {
  const spot = step(.62, .74, lumps(u * 44, v * 24, 44)), fold = .75 + .35 * lumps(u * 7, v * 26, 7), c = lumps(u * 9, v * 7, 9);
  return [mix(.40, .22, spot) * fold + .05 * c, mix(.31, .13, spot) * fold, mix(.42, .25, spot) * fold + .05 * c, 1];
}));

// ---- shapes -------------------------------------------------------------------------------------------------------------

function gridOf(rows: number, across: number, at: (u: number, v: number) => THREE.Vector3, uv: readonly [number, number, number, number] = [0, 0, 1, 1]): THREE.BufferGeometry {
  const points: number[] = [], maps: number[] = [], index: number[] = [];
  for (let r = 0; r <= rows; r++) for (let c = 0; c <= across; c++) { const u = c / across, v = r / rows, p = at(u, v); points.push(p.x, p.y, p.z); maps.push(mix(uv[0], uv[2], u), mix(uv[1], uv[3], v)); }
  for (let r = 0; r < rows; r++) for (let c = 0; c < across; c++) { const a = r * (across + 1) + c, b = a + across + 1; index.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry();
  g.setIndex(index);
  g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(maps, 2));
  g.computeVertexNormals();
  return g;
}
/** Half its own soft light and half a hard edge between its faces. */
function creased(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const soft = g.toNonIndexed(), hard_ = soft.clone(), n = soft.getAttribute('normal');
  hard_.deleteAttribute('normal'); hard_.computeVertexNormals();
  const f = hard_.getAttribute('normal'), m = V();
  for (let i = 0; i < n.count; i++) { m.set(n.getX(i) + 1.1 * f.getX(i), n.getY(i) + 1.1 * f.getY(i), n.getZ(i) + 1.1 * f.getZ(i)).normalize(); n.setXYZ(i, m.x, m.y, m.z); }
  soft.setIndex(Array.from({ length: n.count }, (_, k) => k));
  g.dispose(); hard_.dispose();
  return soft;
}
/** How far a torn edge goes in at a place along it: teeth, no two alike. */
const torn = (t: number, salt: number, deep: number): number => { const x = t * 7 + salt * 3.7, k = floor(x), u = x - k, a = chance(k, salt), b = chance(k + 1, salt); return deep * (mix(a, b, u) * .8 + .35 * abs(((x * 2.7) % 1) - .5)); };
/** A torn sheet bent over a ball: from one way round to another (0 to the lens, a quarter turn less to the left) and from one height to another, in radians, its lower edge flared out. */
function over(round: readonly [number, number], high: readonly [number, number], far: (u: number, v: number) => number, salt: number, deep = .2, uv?: readonly [number, number, number, number], foot: (a: number) => number = () => high[0]): THREE.BufferGeometry {
  // Few faces, each flat with a hard edge: it is sheet that has been bent and not cloth.
  return creased(gridOf(7, 13, (u, v) => {
    const a = mix(round[0], round[1], mix(torn(v, salt, deep), 1 - torn(v, salt + 1, deep), u)), h = mix(foot(a), high[1], mix(torn(u, salt + 2, deep * 1.4), 1 - torn(u, salt + 3, deep), v)), r = far(u, v) + .9 * (lumps(u * 5 + salt, v * 4) - .5) + .5 * abs(((u * 3 + v) % 1) - .5);
    return V(sin(a) * cos(h) * r, sin(h) * r, cos(a) * cos(h) * r);
  }, uv));
}
/** A closed part laid along a line: how it lies at each place along it, 0 to 1. `sharp`: how pointed its two edges are. */
type Lies = { readonly at: THREE.Vector3; readonly chord: THREE.Vector3; readonly out: THREE.Vector3; readonly wide: number; readonly thick: number };
function laid(rows: number, across: number, lies: (v: number) => Lies, sharp = 1.5): THREE.BufferGeometry {
  const g = gridOf(rows, across, (u, v) => { const l = lies(v), a = u * TURN, c = cos(a), s = sin(a); return l.at.clone().addScaledVector(l.chord, c * l.wide).addScaledVector(l.out, Math.sign(s) * abs(s) ** sharp * l.thick); });
  const n = g.getAttribute('normal');
  for (let r = 0; r <= rows; r++) { const a = r * (across + 1), b = a + across, m = V(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); for (const i of [a, b]) n.setXYZ(i, m.x, m.y, m.z); }
  return g;
}
/** A blade of a bent propeller, up from its hub: twisted, and its end curled over as it struck something. */
const blade = (long: number, bend: number, salt: number): THREE.BufferGeometry => laid(26, 14, v => {
  const turn = 1.05 - .85 * v, curl = max(0, v - .5) ** 2, wide = 5 * (.34 + .78 * sin(min(1, v * 1.08) ** .75 * PI * .93)) * (1 - .35 * v ** 6) + .05 * sin(v * 40 + salt);
  return { at: V(bend * 26 * curl + 1.2 * sin(v * 5 + salt), 3 + long * (v - .42 * abs(bend) * curl), 24 * curl * (bend > 0 ? .8 : -1)), chord: V(cos(turn), 0, sin(turn)), out: V(-sin(turn), 0, cos(turn)), wide: v > .985 ? wide * .5 : wide, thick: 1.15 * (1 - .75 * v) + .16 };
});
/** The end of a wing: thick at the front, thin behind, torn off where it was joined on. */
const wing = (long: number): THREE.BufferGeometry => gridOf(24, 30, (u, v) => {
  const a = u * TURN, inner = v < .5 ? torn((u * 2) % 1, 5, .16) * (1 - v * 2) : 0, y = max(v, inner), chord = 9.4 * (1 - .42 * y) * (y > .93 ? sqrt(max(0, 1 - ((y - .93) / .07) ** 2)) * .75 + .25 * (1 - (y - .93) / .07) : 1), c = cos(a), front = .5 + .5 * c, t = 2.5 * (1 - .5 * y) * (y > .93 ? sqrt(max(.02, 1 - ((y - .93) / .07) ** 2)) : 1) * (.25 + .9 * front ** .6) * sqrt(max(0, 1 - c * c)) ** .8;
  return V(y * long, 2.6 * y * y - .04 * y * long + Math.sign(sin(a)) * t + .5 * sin(y * 9) * (1 - y), c * chord + 1.6 * y);
}, [0, 0, 1, 1]);
/** A spring from one point to another. */
function coil(on: Piece, color: number, from: Point, to: Point, wide: number, turns: number, thick: number): void {
  const a = V(...from), way = V(...to).sub(a), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), way.clone().normalize()), l = way.length(), points = Array.from({ length: turns * 9 + 1 }, (_, k) => { const t = k / (turns * 9), r = t * turns * TURN; return V(wide * cos(r), l * t, wide * sin(r)).applyQuaternion(q).add(a); });
  on.shape(color, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), turns * 14, thick, 6), 0, 0, 0);
}
/** A girder with holes through it. */
function girder(on: Piece, color: number, from: Point, to: Point, wide: number, face: Point): void {
  const a = V(...from), b = V(...to), l = a.distanceTo(b), s = new THREE.Shape([[-wide / 2, 0], [wide / 2, 0], [wide / 2, l], [-wide / 2, l]].map(([x, y]) => new THREE.Vector2(x, y)));
  for (let y = wide * .8; y < l - wide * .5; y += wide * 1.25) { const h = new THREE.Path(); h.absarc(0, y, wide * .27, 0, TURN, true); s.holes.push(h); }
  const g = flat(new THREE.ExtrudeGeometry(s, { depth: .5, bevelEnabled: false, curveSegments: 5 })), y = b.sub(a).normalize(), z = V(...face), x = V().crossVectors(y, z).normalize(); z.crossVectors(x, y);
  on.shape(color, g.applyMatrix4(new THREE.Matrix4().makeBasis(x, y, z)).translate(a.x, a.y, a.z), 0, 0, 0);
  for (const e of [.06, .94]) on.ball(BOLT, mix(from[0], to[0], e) + z.x * .6, mix(from[1], to[1], e) + z.y * .6, mix(from[2], to[2], e) + z.z * .6, .62, .62, .62);
}

// ---- the thing ----------------------------------------------------------------------------------------------------------

/** Where its middle is over the floor, as high as his head, and how much room it is given over that. */
const HANGS = 70, TOP = 100, EYE = 11.6, LONG = [15, 15] as const;
/** The eye's black, all round it: wide, and dented from above, as a squid's is that lives. */
const PUPIL = (a: number): readonly [number, number] => [.33 * cos(a), .235 * sin(a) * (1 - .42 * (sin(a) > 0 ? exp(-((cos(a) / .34) ** 2)) : 0)) - .035 * cos(a) ** 2 + .01];

export const scrap: Build = kit => {
  kit.turn(0);
  const which = kit.who % 3, all = new Sewn(kit, `scrap ${which}`), it = kit.joint(kit.body), alu = coated(kit, 'worn', { map: sheetOf(false), both: true }), green = coated(kit, 'worn', { map: sheetOf(true), both: true });
  room(kit.body, [-34, 0, -12], [40, TOP, 12]);
  const METAL = [.5, .03, -.75] as const;

  // A cage of struts, no two of them the same way, and in it whatever was to hand.
  const core = all.joint(all.body);
  for (let k = 0; k < 24; k++) {
    const way = (n: number): THREE.Vector3 => { const up = 1 - 2 * chance(n, which + 50), a = chance(n, which + 51) * TURN, w = sqrt(1 - up * up); return V(w * cos(a), up, w * sin(a)).multiplyScalar(12.5 + 4.5 * chance(n, 52)); }, a = way(k * 2), b = way(k * 2 + 1);
    // None of them across its eye.
    const mid = a.clone().add(b).multiplyScalar(.5); if (mid.x < -3 && mid.z > 4 && mid.y < 7) { a.z = min(a.z, -2); b.z = min(b.z, -2); }
    rod(core, k % 5 === 0 ? RUSTY : k % 3 ? STRUT : IRON, a.toArray() as Point, b.toArray() as Point, k % 4 ? .62 : 1, undefined, 6);
    core.ball(BOLT, a.x, a.y, a.z, 1, 1, 1);
  }
  // Some of an engine far in, with fins.
  for (let k = 0; k < 7; k++) core.shape(k % 2 ? IRON : CABLE, new THREE.CylinderGeometry(k % 2 ? 7.2 : 6, k % 2 ? 7.2 : 6, 1.3, 16).rotateZ(PI / 2 - .3).rotateY(.4), -5 + k * 1.9, 1.5 - k * .6, -6 - k * .4);
  girder(core, STRUT, [3, -17, 12], [9.5, 2, 16.6], 4.2, [.3, -.1, 1]); girder(core, RUSTY, [-17, 9.5, 11], [6, 12, 16.4], 3, [-.1, .3, 1]);
  girder(core, IRON, [-17.5, -14, 7], [-2, -18.6, 12], 3.2, [-.2, -.5, 1]); girder(core, STRUT, [10, 13, 9], [18, -7, 6], 3.4, [.6, .1, .8]);
  const spring = all.joint(core); coil(spring, BOLT, [4, 8, 10], [8.4, 18, 7], 2.3, 6, .55); spring.ball(IRON, 8.6, 18.6, 6.9, 2.6, 1, 2.6, -.4);
  // A dial without a face.
  const dial = all.joint(core, 9.6, 3.8, 17.4); dial.rotation.set(.05, .3, 0);
  dial.shape(IRON, new THREE.CylinderGeometry(4.4, 4.1, 3.4, 22).rotateX(PI / 2), 0, 0, 0); dial.shape(BOLT, new THREE.TorusGeometry(4.2, .55, 8, 26), 0, 0, 1.8); dial.shape(DIAL, new THREE.CircleGeometry(3.7, 22), 0, 0, 1.76);
  for (let k = 0; k < 9; k++) dial.shape(IRON, new THREE.BoxGeometry(.26, .8, .1).translate(0, 3, 0).rotateZ(2.2 - k * .55), 0, 0, 1.84);
  const needle = all.joint(dial, 0, 0, 1.95); needle.shape(RED, new THREE.ConeGeometry(.24, 3.2, 4).translate(0, 1.3, 0), 0, 0, 0); needle.ball(IRON, 0, 0, 0, .55, .55, .3);
  // Cables that hang out of it.
  const loose = [[-10, -9, 11, 5, -9], [0, -14, 9, 11, -10], [8, -11, 11, 7, -8], [12, -7, 9, -6, -8], [-13, -4, 8, 8, -10], [3, -13, 13, -9, -6]].map(([x, y, z, wide, low], k) => { const c = all.joint(core, x, y, z); c.cord(k % 3 === 0 ? WIRE : CABLE, k % 2 ? .42 : .6, [0, 2, -1], [wide! * .15, low! * .7, .6], [wide! * .6, low!, .4], [wide!, low! * .2, -2]); return c; });

  // Its hood, torn off a fuselage and bent over it; a strip of green under that; and two more where there was a hole.
  const hood = kit.joint(it), strip = kit.joint(it), chin = kit.joint(it), rear = kit.joint(it);
  const turn = [0, .35, -.3][which]!;
  put(hood, alu, over([-3 + turn * .5, .9 + turn * .5], [0, 1.52], (u, v) => 22.5 + 4.4 * (1 - v) ** 3 + .5 * sin(u * 4 + which), 1 + which * 7, .16, [0, .05, .95, .95], a => -.12 + .74 * exp(-(((a + .55) / .8) ** 2)) + .3 * step(.1, .8, a)), 0xd2b4a2, METAL);
  put(strip, green, gridOf(7, 34, (u, v) => { const a = -1.32 + 2.5 * u, y = 9.4 - 9 * u + 2.4 * sin(u * 3) + (v - .5) * 5.4 * (1 - torn(u, 31 + which, .34)), r = 20.8 + .7 * sin(u * 9) - .9 * abs(v - .5); return V(sin(a) * r * .93, y, cos(a) * r * .93); }, [0, .1, 1, .42]), 0xffffff, METAL);
  put(chin, which === 1 ? green : alu, over([-1.6, -.1], [-1.25, -.74], () => 21, 40 + which, .18, [.1, .5, .7, .95]), 0xffffff, METAL);
  put(rear, which === 2 ? green : alu, over([.75, 2.7], [-.85, .55], (u, v) => 18.4 + 2.4 * u * v, 60 + which, .22, [.2, 0, 1, .8]), 0xffffff, METAL);

  // The great part it is built on.
  const great = kit.joint(it), metal = all.joint(all.body), lamp = which === 2 ? kit.joint(great) : null;
  if (which === 0) {
    const worn = coated(kit, 'worn', { map: bladeOf(), both: true });
    [[27, .5], [25, -.55], [29, .62]].forEach(([long, bend], k) => put(great, worn, blade(long!, bend!, k * 3).rotateZ(k * TURN / 3 + .35), 0xffffff, METAL));
    metal.shape(STRUT, new THREE.LatheGeometry([[.01, 5.6], [1.2, 5.3], [2.6, 4.2], [3.7, 2.2], [4.3, .2], [4.4, -1.4], [3.4, -2.4], [3.4, -6]].map(([x, y]) => new THREE.Vector2(x, y)).reverse(), 18).rotateX(PI / 2), 0, 0, 0);
    for (let k = 0; k < 8; k++) metal.ball(BOLT, 3.9 * cos(k * TURN / 8), 3.9 * sin(k * TURN / 8), 1.2, .6);
    for (let k = 0; k < 3; k++) metal.shape(IRON, new THREE.CylinderGeometry(1.7, 2.1, 3, 10).translate(0, 4, 0).rotateZ(k * TURN / 3 + .35), 0, 0, 0);
  } else if (which === 1) {
    rod(metal, STRUT, [0, 0, 0], [0, -13, 0], 2.3, 2.1, 12); rod(metal, BOLT, [0, -11, 0], [0, -21, 0], 1.3, 1.3, 12); metal.shape(IRON, new THREE.CylinderGeometry(2.8, 2.8, 1.6, 14), 0, -12.6, 0);
    rod(metal, STRUT, [2.4, -9, 0], [5.4, -15, 0], .7, .7, 7); rod(metal, STRUT, [5.4, -15, 0], [1, -21, 0], .7, .7, 7); metal.ball(BOLT, 5.4, -15, 0, 1);
    for (const z of [-4, 4]) rod(metal, STRUT, [0, -20.4, z * .9], [0, -29, z], 1, 1, 8); rod(metal, STRUT, [0, -20.4, -4.4], [0, -20.4, 4.4], 1.4, 1.4, 9);
    great.shape(TYRE, new THREE.LatheGeometry([[5, -2.4], [7.4, -2.9], [9.4, -2.2], [10.2, 0], [9.4, 2.2], [7.4, 2.9], [5, 2.4]].map(([x, y]) => new THREE.Vector2(x, y)), 34).rotateX(PI / 2), 0, 0, 0);
    for (let k = 0; k < 24; k++) great.shape(IRON, block(.5, .7, 3, .1).translate(0, 10, 0).rotateZ(k * TURN / 24), 0, 0, 0);
    put(great, coated(kit, 'worn', { map: bladeOf(), both: true }), new THREE.LatheGeometry([[.5, 2], [2, 2], [2.6, 1], [4.4, 1.2], [5.3, 2.5]].map(([x, y]) => new THREE.Vector2(x, y)), 26).rotateX(PI / 2), 0xffffff, METAL);
    for (let k = 0; k < 6; k++) great.ball(BOLT, 3.6 * cos(k * TURN / 6), 3.6 * sin(k * TURN / 6), 1.8, .6);
  } else {
    put(great, alu, wing(43), 0xffffff, METAL);
    for (const [z, l] of [[-4, 7], [0, 10], [4, 6]] as const) rod(great, STRUT, [4, 0, z], [-l, .6 * z * .2, z * 1.1], .8, .6, 7);
    for (const x of [8, 19, 30]) great.shape(IRON, block(.3, 4.4 - x * .04, 14 - x * .2, .08), x, -.2 + 2.4 * (x / 43) ** 2 - .04 * x, .6);
    lamp!.shape(RED, new THREE.SphereGeometry(2.5, 14, 10).scale(1.3, .9, 1), 42, 1.4, 1.6); lamp!.shape(IRON, new THREE.TorusGeometry(2.6, .45, 7, 18).rotateY(PI / 2), 39.6, 1.1, 1.6);
  }

  // The eye, on its own joint, in lids of its own.
  const socket = kit.joint(it, -7.6, -2.6, 7.4), ball = kit.joint(socket), pupil = kit.joint(ball), wet = coated(kit, 'wet', { map: irisOf() }), skin = coated(kit, 'wet', { map: lidOf(), both: true });
  const globe = gridOf(28, 40, (u, v) => { const a = -u * TURN, t = v * PI * .82; return V(sin(t) * cos(a), sin(t) * sin(a), cos(t) * (1 + .07 * exp(-((t / .55) ** 2)))).multiplyScalar(EYE); });
  put(ball, wet, globe, 0xffffff, [0, .10, 0]);
  kit.face(ball, 0);
  const seen = gridOf(6, 48, (u, v) => { const [px, py] = PUPIL(u * TURN), x = px * (1 - v), y = py * (1 - v), t = Math.hypot(x, y) || 1e-5; return V(sin(t) * x / t, sin(t) * y / t, cos(t) * (1 + .07 * exp(-((t / .55) ** 2)))).multiplyScalar(EYE * 1.006); });
  put(pupil, coated(kit, 'wet', { both: true }), seen, 0x050407, [0, 0, 0]);
  // Two lids that slide over it, thick at their edge, and the wet skin all round.
  const lid = (top: number, thick: number): THREE.BufferGeometry => gridOf(12, 30, (u, v) => { const a = (u - .5) * 2.95, h = v * 1.62, r = EYE * (1.055 + thick * exp(-((v / .16) ** 2)) + .025 * sin(v * 22) * v); return V(sin(a) * cos(h) * r * 1.03, sin(h) * r * top, cos(a) * cos(h) * r); });
  const upper = kit.joint(socket), lower = kit.joint(socket);
  put(upper, skin, lid(1, .10), 0xffffff, [0, .05, .2]); put(lower, skin, lid(-1, .075), 0xffffff, [0, .05, .2]);
  const ring = new THREE.TorusGeometry(EYE * 1.06, 2.5, 10, 40), rp = ring.getAttribute('position'); for (let i = 0; i < rp.count; i++) { const a = Math.atan2(rp.getY(i), rp.getX(i)), k = 1 + .09 * sin(a * 5 + which) + .05 * sin(a * 11); rp.setXYZ(i, rp.getX(i) * k, rp.getY(i) * k, rp.getZ(i) - 1.6); } ring.computeVertexNormals(); put(socket, skin, ring, 0xb9a8b8, [0, .03, .2]);

  // Its arms: two bones each, thin rods side by side, and a hand of six fingers round a tool.
  const arms = sides.map((side, k) => {
    const upperArm = all.joint(all.body), fore = all.joint(all.body), hand = all.joint(all.body);
    for (const [bone, long] of [[upperArm, LONG[0]], [fore, LONG[1]]] as const) { for (const x of [-1, 1]) rod(bone, BONE, [x, 0, 0], [x * .8, -long, 0], .74, .6, 7); bone.ball(IRON, 0, 0, 0, 2.2, 2.2, 1.9); bone.ball(BOLT, 0, 0, 1.7, .95, .95, .6); rod(bone, STRUT, [0, -long * .25, -.7], [0, -long * .7, -.7], 1.25, 1.1, 8); }
    fore.ball(IRON, 0, -LONG[1], 0, 1.7); hand.scale.setScalar(1.4);
    // Six fingers, three from either side, each two joints and a tip.
    hand.shape(BONE, block(3.4, 1.4, 3.6, .4), 0, 0, -1);
    const fingers = Array.from({ length: 6 }, (_, n) => { const s = n % 2 ? 1 : -1, f = all.joint(hand, s * 1.7, 0, -2 + (n >> 1) * 1.7); f.cord(BONE, .42, [0, 0, 0], [s * 2, .6, .5]); f.ball(IRON, s * 2, .6, .5, .62); f.cord(BONE, .38, [s * 2, .6, .5], [s * 1.5, 2.3, 1.5]); f.ball(IRON, s * 1.5, 2.3, 1.5, .5); f.cord(BONE, .3, [s * 1.5, 2.3, 1.5], [s * .3, 2.9, 1.9]); return { f, s, n }; });
    const tool = all.joint(hand, 0, 1.4, 1.2), jaws: Piece[] = [];
    if (k === 0) for (const s of [-1, 1]) {
      // Pliers.
      const j = all.joint(tool, 0, 0, 4.4); jaws.push(j);
      j.cord(GRIP, .72, [s * -1.9, 0, -9], [s * -1.9, 0, -4], [s * -.7, 0, -.8]); j.shape(STRUT, plate([[-.3, 0], [s * 1.7, 1], [s * 1.5, 4], [s * .2, 5.6], [0, 5.4], [0, 1]], 1.3, .25).rotateX(PI / 2), 0, 0, 0); j.shape(BOLT, new THREE.CylinderGeometry(1, 1, 1.7, 12), 0, 0, 0);
    } else {
      // A cutter: its point is hot, and a hose runs back from it.
      rod(tool, GRIP, [0, 0, -6], [0, 0, 1.6], 1, 1.1, 10); rod(tool, STRUT, [0, 0, 1.6], [0, 0, 5.4], .85, .5, 10); rod(tool, HOT, [0, 0, 5.4], [0, 0, 8.4], .42, .14, 8);
    }
    return { side, upperArm, fore, hand, fingers, jaws, tool, target: V(), now: V(), speed: V() };
  });
  const hose = all.joint(all.body); hose.cord(WIRE, .55, [0, 0, 0], [3, -6, 1], [9, -7, 1], [14, -1, -2]);
  // What it has taken: bars of a cage, tied up neatly.
  const loot = all.joint(all.body);
  for (const [y, z] of [[0, 0], [1.9, 1.1], [-1.9, 1.1], [1.9, -1.1], [-1.9, -1.1]] as const) rod(loot, BAR, [-14 + y, y, z + 3], [14 + z, y, z + 3], 1.02, 1.02, 9);
  for (const x of [-7, 7]) loot.shape(CABLE, new THREE.TorusGeometry(3.1, .5, 6, 18).rotateY(PI / 2), x, 0, 3);
  // Its point as it burns, what flies from it, and a rivet it loses.
  const burn = kit.joint(it), sparks = kit.joint(it), rivet = all.joint(all.body);
  burn.ball(HOT, 0, 0, 0, .95); burn.ball(GLOW, 0, 0, .3, .62); for (let k = 0; k < 4; k++) burn.shape(HOT, new THREE.ConeGeometry(.34, 3.4, 5).translate(0, 1.7, 0).rotateZ(k * PI / 2 + .4), 0, 0, 0);
  for (let k = 0; k < 11; k++) { const a = -2.6 + k * .37 + chance(k, 5), l = 5 + 9 * chance(k, 6), w = V(cos(a), sin(a), .3 * (chance(k, 7) - .5)); rod(sparks, k % 3 ? GLOW : HOT, w.clone().multiplyScalar(2).toArray() as Point, w.multiplyScalar(l).toArray() as Point, .26, .05, 4); }
  rivet.ball(BOLT, 0, 0, 0, 1.25, 1.25, .9); rod(rivet, BOLT, [0, 0, 0], [0, 0, -2.4], .55, .55, 7);

  const dt = clock(), y = new Spring(), x = new Spring(), tilt = new Spring(), gx = new Spring(-.5), gy = new Spring(), open = new Spring(.72), shakes = new Spring();
  const from = V(), to = V(), mid = V(), way = V(), pole = V(), a3 = V(), b3 = V(), c3 = V(), basis = new THREE.Matrix4(), q = new THREE.Quaternion(), aim = V();
  const bone = (p: Piece, at: THREE.Vector3, along: THREE.Vector3): void => { b3.copy(along).negate(); c3.set(0, 0, 1).addScaledVector(b3, -b3.z).normalize(); a3.crossVectors(b3, c3); p.position.copy(at); p.quaternion.setFromRotationMatrix(basis.makeBasis(a3, b3, c3)); };
  let struck = -99, spin = 0;
  kit.move((at_, attack, hit) => {
    // No two of them are at the same thing at the same moment.
    const d = dt(at_), time = at_ === 0 ? 0 : at_ + 2.9 * which, blow = max(0, attack), cuts = kit.stands('braced', time), pinches = kit.stands('braced_2', time), sleeps = kit.stands('sleeps', time), shoves = kit.stands('shoves', time), pens = max(kit.stands('penned', time), kit.mood.down, shoves), flees = max(0, kit.mood.flees), out = max(0, -kit.mood.flees), ready = max(cuts, pinches), carries = kit.mood.own, fright = max(flees, out, min(1, max(0, kit.mood.eyes - 1) / .5));
    if (hit > .5 && time !== 0) struck = time;
    if (time === 0) struck = -99;
    const since = time - struck, calm = (1 - ready) * (1 - blow) * (1 - pens) * (1 - sleeps) * (1 - fright);
    // It hangs and tips. Before the cutter it goes round in the air as about a lamp; in a fright it drops and is off on its side.
    const loop = time * 3.4;
    const goalX = calm * 2.2 * sin(time * .7) + cuts * (1 - blow) * (7 + 6 * cos(loop)) + pinches * (1 - blow) * (4 + 1.2 * sin(time * 9)) - 7 * blow + pens * (1 - shoves) * 5 * sin(time * .55) - shoves * 9 * heave(time * 1000);
    const goalY = calm * (1.8 * sin(time * 1.25) + .7 * sin(time * 2.9)) + cuts * (1 - blow) * (3 + 5 * sin(loop)) - 3 * blow - (which === 1 ? 19 : 27) * flees + 5 * out - pens * (17 + 9 * sin(time * .8)) - 5 * hit;
    const shut = min(1, sleeps * 1.15);
    x.to(goalX, d, blow > 0 ? 26 : 9, .4); y.to(goalY, d, flees > 0 ? 13 : 9, .45);
    tilt.to(calm * .1 * sin(time * .9) + .22 * cuts * sin(loop + 1) + .34 * blow - 1.15 * flees + .5 * out + .3 * hit + .12 * pens * sin(time * .8), d, 14, .55);
    it.position.set(x.now * (1 - shut), mix(HANGS + y.now, 21, shut * shut), 0); it.rotation.set(0, 0, tilt.now * (1 - shut) - .1 * shut);
    all.body.position.copy(it.position); all.body.quaternion.copy(it.quaternion);
    // The kit's own lean is not for what hangs in the air.
    q.copy(kit.body.quaternion).invert(); it.quaternion.premultiply(q); it.position.applyQuaternion(q); all.body.quaternion.copy(it.quaternion); all.body.position.copy(it.position);

    // Frightened, every part of it stands off by a finger and rattles; asleep it has come apart and lies in a heap.
    const slack = shakes.to(fright * 1 + .7 * hit, d, 20, .5), r = (k: number): number => slack * (.55 + .45 * sin(time * (39 + 3 * k) + k));
    const apart = (p: THREE.Object3D, k: number, dir: Point, turn_: number, lie: readonly [Point, Point]): void => {
      p.position.set(dir[0] * 3.4 * r(k) + lie[0][0] * shut, dir[1] * 3.4 * r(k) + lie[0][1] * shut, dir[2] * 3.4 * r(k) + lie[0][2] * shut);
      p.rotation.set(lie[1][0] * shut, lie[1][1] * shut, turn_ * slack * sin(time * 31 + k * 2) * .12 + lie[1][2] * shut);
    };
    apart(hood, 0, [-.5, 1, .1], 1, [[5, -4, 2], [.25, .3, -.55]]); apart(strip, 1, [.2, .6, .9], -1, [[-3, -9, 4], [.7, 0, .3]]); apart(chin, 2, [-.6, -1, .3], 1, [[-8, 3, 5], [-.9, .4, 1.1]]); apart(rear, 3, [1, -.3, .1], -1, [[8, -2, 1], [0, .2, -.7]]);
    spring.position.y = 1.5 * r(4); spring.scale.y = 1 + .12 * sin(time * 9) * calm + .2 * slack; needle.rotation.z = .9 * sin(time * .7) + 1.1 * ready + 2.2 * slack * sin(time * 37) + (chance(floor(time * 5), 3) - .5) * .5;
    loose.forEach((c, k) => { c.rotation.z = (.10 * sin(time * 1.4 + k * 1.7) * (1 - shut) + .5 * flees - .35 * blow + .2 * slack * sin(time * 26 + k)) + .8 * shut * (k % 2 ? 1 : -1); });

    // The great part.
    spin += d * (which === 0 ? (1.3 + 1.1 * sin(time * 1.9) ** 3 + 15 * max(flees, out) + 9 * cuts + 7 * blow) * (1 - shut) : (1 + 14 * max(flees, blow)) * (1 - shut));
    if (time === 0) spin = 0;
    if (which === 0) { great.position.set(19.5 + 3 * r(5) + 3 * shut, 3.6 - 15 * shut, 10 + 6 * shut); great.rotation.set(-.12 - 1.2 * shut, .62 - .4 * shut, 0); great.rotateZ(-spin); metal.position.copy(great.position); metal.quaternion.copy(great.quaternion); }
    else if (which === 1) {
      const swing = .22 * sin(time * 1.1) * (1 - shut) + 1.1 * flees - .7 * blow + 1.62 * shut + .35 * hit;
      metal.position.set(7 + 2 * r(5) - 3 * shut, -10 + 2 * shut, 5 + 9 * shut); metal.rotation.set(0, .55 * (1 - shut), .18 + swing);
      great.position.set(0, -29, 0).applyEuler(metal.rotation).add(metal.position); great.rotation.copy(metal.rotation); great.rotateZ(-spin);
    } else { great.position.set(8 + 3 * r(5), 9 - 12 * shut, 3 + 8 * shut); great.rotation.set(1.05 + .3 * shut, -.30 - .1 * shut, .5 + .05 * sin(time * 1.3) * (1 - shut) - .47 * shut - .3 * flees + .2 * blow); lamp!.visible = shut < .5 && (time % 1.5 < .75 || time === 0); }

    // The eye goes from bolt to bolt; whoever it is about to cut it looks at, and in the cage it follows its own hand.
    const hop = floor(time / .85 + .3 * sin(time * .5)), bolts = calm * (chance(hop, which) > .42 ? 1 : 0), high = pens * sin(time * .8);
    gx.to(mix(-.52, -.52 + 1.15 * (chance(hop, which + 7) - .35), bolts) * (1 - pens) + pens * (-.6 + .2 * sin(time * 1.9)) + .1 * fright * sin(time * 50), d, 38, .25); gy.to(mix(.13, .75 * (chance(hop, which + 8) - .5), bolts) * (1 - pens) - .4 * high * pens - .1 * blow, d, 38, .25);
    ball.rotation.set(gy.now, gx.now, 0); socket.position.set(-7.6 - 1.6 * r(6), -2.6 - 3 * shut, 7.4 + 1.4 * slack); socket.rotation.set(0, -.34, .1);
    const blinks = time === 0 ? 0 : (1 - min(1, 3 * fright)) * max(0, sin(time * 1.13 + which * 2)) ** 700, wide = open.to((1 - shut) * (.5 + .08 * sin(time * .6) - .14 * ready + .52 * fright + .1 * hit) * (1 - .95 * blinks) * (1 - .9 * (hit > .6 ? 1 : 0)), d, 30, .35);
    upper.rotation.set(-1.12 * wide + .06, 0, .12 - .16 * ready); lower.rotation.set(1.05 * wide - .04, 0, .04);
    pupil.scale.set(1 + .55 * fright - .14 * ready, 1 + .8 * fright - .3 * ready, 1);

    // Its arms. The first has the pliers, the second the cutter.
    const reach = .5 + .5 * sin(time * 1.1);
    arms.forEach((arm, k) => {
      const pliers = k === 0, bob = sin(time * 1.3 + k * 2);
      from.set(pliers ? -15 : -2.5, pliers ? -11 : -13, 12);
      // At rest: held out before it, working at nothing.
      to.set((pliers ? -30 : -21) + 1.6 * bob, (pliers ? -20 : -31) + 1.8 * sin(time * .9 + k), pliers ? 16 : 19);
      aim.set(-.75, -.62 + .2 * bob, .28);
      if (cuts > 0) { to.lerp(way.set(pliers ? -29 : -31, pliers ? -11 : -8 + 2 * sin(time * 8), pliers ? 14 : 20), cuts); aim.lerp(way.set(-.7, pliers ? -.5 : .55, .3), cuts); }
      if (pinches > 0) { to.lerp(way.set(pliers ? -33 : -20, pliers ? -6 + 1.2 * sin(time * 9) : -28, 18), pinches); aim.lerp(way.set(-1, .1, .25), pliers ? pinches : 0); }
      if (blow > 0) { const cut = pliers ? 1 : min(1, blow * 1.1); to.lerp(way.set(pliers ? -37 : -36 + 4 * sin(blow * PI), pliers ? -9 : 14 - 34 * cut, 17), min(1, blow * 1.5)); aim.lerp(way.set(-1, pliers ? .05 : -.5, .2), min(1, blow * 1.5)); }
      // Struck, it loses a rivet, and the pliers have it before it is on the floor.
      const falls = since < 1.15 && !pliers === false ? step(.18, .4, since) * step(1.1, .8, since) : 0;
      if (falls > 0) { to.lerp(way.set(-19, -29 + 17 * step(.5, .95, since), 18), falls); aim.lerp(way.set(-.2, -.9, .3), falls); }
      // In the cage it feels along the hinges and tries each screw; asleep they lie on the floor.
      if (pens > 0) { to.lerp(way.set(pliers ? -31 : -25, (pliers ? 6 : -21) + 9 * high * (pliers ? 1 : -1) + 1.5 * sin(time * 5 + k), 15), pens); aim.lerp(way.set(-1, .15 * (pliers ? 1 : -1), .1), pens); }
      if (flees > 0) { to.lerp(way.set(pliers ? 9 : 17, pliers ? -26 : -21 + 2 * sin(time * 30), 14), flees); aim.lerp(way.set(.6, -.8, .1), flees); }
      if (carries > 0) { to.lerp(way.set(pliers ? -21 : -2, -27, 21), carries); aim.lerp(way.set(pliers ? .25 : -.25, -.95, .2), carries); }
      if (shut > 0) { to.lerp(way.set(pliers ? -27 : -17, pliers ? -11.5 : -13.5, 20), shut); aim.lerp(way.set(-.93, -.1, .34), shut); }
      aim.normalize();
      // Two bones to there, the elbow out to the lens and down.
      const [one, two] = LONG; way.copy(to).sub(from); let l = way.length(); const most = (one + two) * .995; if (l > most) { way.multiplyScalar(most / l); l = most; to.copy(from).add(way); }
      way.divideScalar(l); const along = (one * one - two * two + l * l) / (2 * l), off = sqrt(max(0, one * one - along * along));
      pole.set(pliers ? -.25 : .35, pliers ? -.9 : -.55, .5).addScaledVector(way, -pole.dot(way)).normalize(); mid.copy(from).addScaledVector(way, along).addScaledVector(pole, off);
      bone(arm.upperArm, from, way.copy(mid).sub(from).normalize()); bone(arm.fore, mid, way.copy(to).sub(mid).normalize());
      arm.hand.position.copy(to); c3.copy(aim); b3.set(0, 1, 0).addScaledVector(c3, -c3.y).normalize(); a3.crossVectors(b3, c3); arm.hand.quaternion.setFromRotationMatrix(basis.makeBasis(a3, b3, c3));
      arm.fingers.forEach(({ f, s, n }) => { f.rotation.z = s * (.25 * sin(time * 5 + n * 1.1) * calm * (n < 2 ? 1 : .3) - .5 * slack * sin(time * 33 + n)); });
      if (pliers) { const bites = blow > 0 ? .5 + .5 * cos(blow * TURN * 2) : pinches > .3 ? .5 + .5 * sin(time * 13) : .28 + .2 * reach, o = .1 + .42 * bites * (1 - shut) * (1 - .8 * falls); arm.jaws.forEach((j, n) => { j.rotation.y = (n === 0 ? -1 : 1) * o; }); }
      else {
        arm.tool.rotation.z = pens * floor(reach * 6) * .8;
        hose.position.set(0, 2, -7).applyQuaternion(arm.hand.quaternion).add(arm.hand.position); hose.rotation.z = .3 * sin(time * 1.2) * (1 - shut);
        burn.position.set(0, 2, 13).applyQuaternion(arm.hand.quaternion).add(arm.hand.position); const hot = (1 - shut) * (.55 + .12 * sin(time * 23) + .9 * cuts + 1.1 * blow); burn.scale.setScalar(max(.001, hot));
        const fly = blow > .45 && blow <= 1 && cuts + pinches < 2 ? 1 : 0; sparks.visible = fly > 0; sparks.position.copy(burn.position); sparks.scale.setScalar(fly ? .8 + .5 * sin(time * 90) : .001); sparks.rotation.z = floor(time * 40) * 1.3;
      }
    });
    loot.visible = carries > .01; loot.scale.setScalar(loot.visible ? min(1, .4 + carries) : .001); loot.position.set(loot.visible ? -11 : 0, loot.visible ? -33 + 2 * carries : 0, loot.visible ? 18 : 0); loot.rotation.z = .08 * sin(time * 9);
    const drop = since < 1.05; rivet.visible = true;
    if (drop) { const fall = min(since, .4); rivet.position.set(-14 - 10 * fall, -9 - 14 * fall - 90 * fall * fall, 19); if (since > .4) rivet.position.lerp(way.set(-15, -11, 17.5), step(.5, 1, since)); rivet.rotation.set(since * 14, since * 9, 0); } else { rivet.position.set(-15, -11, 17.5); rivet.rotation.set(0, 0, 0); }
  });
};
