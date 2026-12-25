import * as THREE from 'three';
import type { Build, Kit, Piece } from '../kit.ts';
import { coat } from '../kit.ts';
import { GOES_OVER_MS } from '../foe-acts.ts';
import { heave } from '../foe-pose.ts';
import { Spring, TURN, chance, clock, coated, lumps, mix, painted, put, room, scratches, step, type Hole } from './coats.ts';

// SCP-6409 (2026-12-24, after its page: https://scp-wiki.wikidot.com/scp-6409): a bowling ball that thinks it's a king, and
// its pins. The ball is black under a deep lacquer with three curved blue lines, and knee-high to a man; nothing about it
// is a face, and it wears no crown. It rolls as far as it goes, however it is taken there. A pin stands stock-still, and
// is one of four: with a dent, with tape round its belly, a finger shorter, or new.
const { sin, cos, abs, max, min, PI, floor, exp } = Math;

// ---- the ball -----------------------------------------------------------------------------------------------------------

const R = 10;
/** Two for the fingers, one for the thumb, close together at its side: one over the other, so that they are no pair of eyes. */
const HOLES: readonly Hole[] = ([[.62, .62, .47, .125], [.80, .40, .45, .125], [.46, .33, .82, .155]] as const).map(([x, y, z, w]) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l, w]; });

/** Its skin once: near black, a little blue deep down, and dull where the lane has rubbed it. */
let skinOf: THREE.DataTexture | null = null;
function skin(): THREE.DataTexture {
  if (skinOf !== null) return skinOf;
  const cuts = scratches(512, 256, 46, 70, .9, .2, 3);
  return skinOf = painted(512, 256, (u, v) => {
    const cloud = lumps(u * 9, v * 6, 9) * .6 + lumps(u * 24, v * 15, 24) * .4, deep = step(.52, .8, cloud), cut = cuts(u, v), rubbed = .22 * step(.55, .8, lumps(u * 14 + 5, v * 9, 0));
    const base = .055 + .02 * cloud;
    return [base + .02 * deep + .3 * cut, base + .035 * deep + .32 * cut, base * 1.25 + .1 * deep + .36 * cut, 1 - rubbed - .55 * cut];
  });
}
/** A line laid into it: along `path` on the ball, `wide` of its radius at its middle, thin at both ends. */
function line(path: (t: number) => readonly [number, number, number], wide: number): THREE.BufferGeometry {
  const many = 72, points: number[] = [], normals: number[] = [], index: number[] = [], p = new THREE.Vector3(), q = new THREE.Vector3(), over = new THREE.Vector3(), out = new THREE.Vector3();
  for (let k = 0; k <= many; k++) {
    const t = k / many;
    p.set(...path(t)).normalize(); q.set(...path(min(1, t + .01))).normalize();
    if (t === 1) { q.copy(p); p.set(...path(.99)).normalize(); }
    over.crossVectors(q.sub(p), p).normalize(); p.set(...path(t)).normalize();
    const w = wide * min(1, 5 * t, 5 * (1 - t)) ** .6;
    for (let j = 0; j <= 4; j++) { out.copy(p).addScaledVector(over, (j / 2 - 1) * w).normalize(); points.push(out.x * R * 1.0015, out.y * R * 1.0015, out.z * R * 1.0015); normals.push(out.x, out.y, out.z); }
  }
  for (let k = 0; k < many; k++) for (let j = 0; j < 4; j++) { const a = k * 5 + j, b = a + 5; index.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry();
  g.setIndex(index);
  g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(points.map(() => .5).slice(0, points.length / 3 * 2), 2));
  return g;
}
/** Three curves that sweep round it side by side, none of them a ring. */
const SWEEPS = [0, 1, 2].map(k => (t: number): [number, number, number] => {
  const a = -2.5 + 4.6 * t + k * .24, up = .62 - .42 * k + .62 * sin((t - .1) * 3.1 + k * .22), r = Math.sqrt(max(.02, 1 - min(.98, up * up)));
  return [r * sin(a), up, r * cos(a)];
});

const BORE = coat(0x39424f, -.5, 0), DEEP = coat(0x020204, -.8, 0);
/** A shape seen from within. */
function inside(g: THREE.BufferGeometry): THREE.BufferGeometry {
  const at = g.index!, n = g.getAttribute('normal');
  for (let i = 0; i < at.count; i += 3) { const b = at.getX(i + 1); at.setX(i + 1, at.getX(i + 2)); at.setX(i + 2, b); }
  for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
  return g;
}

/** The dust it throws up behind it as it spins where it stands. */
const DUST = coat(0x9fb0bd, -.6, .12);
function dust(kit: Kit, many: number, salt: number): (time: number, much: number, at: number) => void {
  const puffs = Array.from({ length: many }, (_, k) => { const p = kit.joint(kit.body); p.ball(DUST, 0, 0, 0, 2.3, 1.7, 1.8); p.ball(DUST, 1.8, .8, .4, 1.5); p.ball(DUST, -1.4, 1, -.3, 1.2); p.visible = false; return { p, off: chance(k, salt), side: chance(k, salt + 1) - .5 }; });
  return (time, much, at) => puffs.forEach(({ p, off, side }) => {
    const u = (time * 2.1 + off) % 1, size = much * (.35 + 1.25 * u) * (1 - u * u);
    // One that is not to be seen lies under it, so that nothing measures the figure with it.
    p.visible = size > .06;
    p.scale.setScalar(p.visible ? size : .01);
    p.position.set(p.visible ? at + 6 + 9 * u : 0, .8 + 5.5 * u * (.5 + off), 5 * side);
  });
}

export const king: Build = kit => {
  kit.turn(0);
  const at = kit.joint(kit.body), spun = kit.joint(at, 0, R, 0), ball = kit.joint(spun), black = coated(kit, 'polished', { map: skin(), holes: HOLES }), blue = coated(kit, 'polished');
  room(kit.body, [-R, 0, -R], [R, 2 * R, R]);
  put(ball, black, new THREE.SphereGeometry(R, 72, 48));
  SWEEPS.forEach((path, k) => put(ball, blue, line(path, .062 - .012 * k), [0x2f8dff, 0x2f8dff, 0x59a8ff][k], [.1, .3, 0]));
  // What is bored in it goes in as far as a finger does, and its edge is cut round.
  const way = new THREE.Vector3(), up = new THREE.Vector3(0, 0, 1), turn = new THREE.Quaternion();
  for (const [x, y, z, w] of HOLES) {
    way.set(x, y, z); turn.setFromUnitVectors(up, way);
    const deep = 5.4, bore = inside(new THREE.CylinderGeometry(w * R * 1.01, w * R * .92, deep, 28, 6, true).rotateX(PI / 2)), p = bore.getAttribute('position'), shade = new Float32Array(p.count * 3), far = R * Math.sqrt(1 - w * w);
    for (let i = 0; i < p.count; i++) shade.fill(step(-deep / 2, deep / 2, p.getZ(i)) ** 2.4, i * 3, i * 3 + 3);
    bore.setAttribute('color', new THREE.BufferAttribute(shade, 3));
    ball.shape(BORE, bore.translate(0, 0, far - deep / 2 + .1).applyQuaternion(turn), 0, 0, 0);
    ball.shape(DEEP, new THREE.CircleGeometry(w * R, 24).translate(0, 0, far - deep).applyQuaternion(turn), 0, 0, 0);
    ball.shape(BORE, new THREE.TorusGeometry(w * R * 1.0, .1, 8, 32).translate(0, 0, far + .02).applyQuaternion(turn), 0, 0, 0);
  }
  const puffs = dust(kit, 6, 11), dt = clock(), seat = new Spring(), yaw = new Spring();
  // How far it has rolled: as far as it has come, whoever took it there. Where it is on the stage is read off the picture before.
  let rolled = 0, was: number | null = null;
  kit.move((time, attack, hit) => {
    const d = dt(time), ready = kit.stands('braced', time), again = kit.stands('braced_2', time), strikes = kit.stands('braced_3', time), pens = max(kit.stands('penned', time), kit.mood.down), sleeps = kit.stands('sleeps', time), shoves = kit.stands('shoves', time), blow = max(0, attack), calm = (1 - ready) * (1 - again) * (1 - strikes) * (1 - pens) * (1 - sleeps) * (1 - blow);
    // In the cage it rolls back, comes at the bars, and is thrown off them, over and over.
    const beat = (time % 2.7) / 2.7, runs = beat < .5 ? step(0, .5, beat) : beat < .64 ? 1 - ((beat - .5) / .14) ** 2 * 1.35 : -.35 * (1 - step(.64, 1, beat));
    const rears = ready * (7 + .7 * sin(time * 7)) + again * (8 + 1.4 * sin(time * 5.2)) + strikes * (13.5 + .25 * sin(time * 47));
    const goal = calm * 1.2 * sin(time * 1.25) + rears * (1 - blow) + pens * (1 - shoves) * 7 * runs + shoves * (4 - 11 * heave(time * 1000)) - 5 * blow + kit.mood.flees * 3 * sin(time * 21);
    // Before it comes round again it goes about in a ring of its own.
    const ring = again * (1 - blow);
    at.position.x = seat.to(goal, d, 26, .42);
    at.position.z = 4.5 * ring * sin(time * 2.6) + 2.5 * kit.mood.flees * sin(time * 13);
    at.position.y = 1.6 * abs(sin(PI * min(1, blow))) * (1 - blow) + 1.1 * hit * abs(sin(hit * 9));
    if (time === 0) { rolled = -goal / R; was = null; }
    else {
      const e = ball.matrixWorld.elements, unit = Math.hypot(kit.body.matrixWorld.elements[0]!, kit.body.matrixWorld.elements[2]!) || 1, here = e[12]! / unit;
      const came = was === null || d === 0 ? 0 : here - was;
      was = here;
      // One that jumps to another place on the page has not rolled there.
      rolled -= (abs(came) > 14 ? 0 : came) / R + d * strikes * (1 - blow) * -19 - d * 9 * kit.mood.flees * (abs(came) < .02 ? 1 : 0);
    }
    ball.rotation.z = rolled + .0001;
    // Struck, it spins on the spot like a top.
    spun.rotation.y = yaw.to(hit > .02 ? yaw.now + hit * d * 46 : Math.round(yaw.now / TURN) * TURN, d, hit > .02 ? 60 : 5, .2);
    spun.rotation.x = .16 * hit * sin(time * 38);
    puffs(time, max(strikes * (1 - blow), .7 * kit.mood.flees, .55 * blow), at.position.x);
  });
};

// ---- the pins -----------------------------------------------------------------------------------------------------------

/** Half of a pin from the floor up, in inches as the rules of the game have it: how high, and how wide. */
const PROFILE: readonly (readonly [up: number, wide: number])[] = [[0, 0], [0, .92], [.12, 1.02], [.75, 1.41], [1.5, 1.72], [2.25, 1.955], [3.375, 2.25], [4.5, 2.383], [5.2, 2.36], [5.875, 2.28], [6.6, 2.09], [7.25, 1.855], [8, 1.53], [8.625, 1.247], [9.375, .985], [10, .898], [10.45, .905], [10.875, .935], [11.75, 1.047], [12.6, 1.2], [13.5, 1.273], [14.1, 1.19], [14.55, .95], [14.85, .58], [14.98, .24], [15, 0]];
const INCH = 1.72, TALL = 15 * INCH;
const RED = [9.95, 10.75] as const;

/** Which of the four each is, from what it has been through. */
type Pin = { readonly dent: number; readonly tape: boolean; readonly tall: number; readonly worn: number };
const PINS: readonly Pin[] = [{ dent: 1, tape: false, tall: 1, worn: 1 }, { dent: 0, tape: true, tall: 1, worn: .85 }, { dent: 0, tape: false, tall: .915, worn: 1.15 }, { dent: 0, tape: false, tall: 1, worn: .06 }];
/** Where its dent is, on it: up, and round from its front. */
const DENT = { up: 5.4, round: .42, wide: 1.25, deep: .62 } as const;

const faces = new Map<number, THREE.DataTexture>();
/** A pin's skin: white lacquer gone yellow at the foot, black marks of the ball, scratches, and chips down to the wood. */
function lacquer(which: number): THREE.DataTexture {
  const had = faces.get(which);
  if (had !== undefined) return had;
  const { worn, dent } = PINS[which]!, W = 192, H = 384, cuts = scratches(W, H, floor(70 * worn), 36, .7, 0, which * 9 + 1), scuffs = scratches(W, H, floor(15 * worn), 54, 2.5, .1, which * 9 + 40);
  const chips = Array.from({ length: floor(9 * worn) }, (_, k) => ({ u: chance(k, which + 60), v: k % 3 === 0 ? .01 + .05 * chance(k, which + 61) : .2 + .3 * chance(k, which + 61) + (k % 5 === 4 ? .42 : 0), r: .09 + .26 * chance(k, which + 62) ** 2 }));
  if (dent > 0) chips.push({ u: .25 - DENT.round / TURN + .02, v: DENT.up / 15, r: .34 });
  const map = painted(W, H, (u, v) => {
    const y = v * 15, old = worn * (.5 * step(3, 0, y) + .16 * lumps(u * 5, y * .7, 5)), cut = cuts(u, v) * worn, scuff = scuffs(u, v) * step(9.4, 7, y) * (.4 + .6 * lumps(u * 40, y * 9, 40));
    let [r, g, b, shine] = [.945 - .07 * old, .93 - .13 * old, .885 - .3 * old, 1 - .25 * old];
    const red = step(RED[0] - .02, RED[0] + .02, y) * step(RED[1] + .02, RED[1] - .02, y);
    if (red > 0) { const thin = worn * step(.62, .85, lumps(u * 26, y * 6, 26)); r = mix(r, .77, red * (1 - thin)); g = mix(g, .09, red * (1 - thin)); b = mix(b, .1, red * (1 - thin)); }
    const mark = min(.8, .75 * scuff); r = mix(r, .12, mark); g = mix(g, .13, mark); b = mix(b, .17, mark); shine -= .5 * mark;
    r = mix(r, .42, .75 * cut); g = mix(g, .38, .75 * cut); b = mix(b, .33, .75 * cut); shine -= .5 * cut;
    // Its foot is splintered where it has been set down ten thousand times.
    const foot = worn * step(.5, .3, y / (.55 + .9 * lumps(u * 9, which, 9) * lumps(u * 31, 3 + which, 31) * 2.2)), low = foot * (.8 + .2 * lumps(u * 90, y));
    r = mix(r, .62 * low, foot > .3 ? 1 : 0); g = mix(g, .47 * low, foot > .3 ? 1 : 0); b = mix(b, .31 * low, foot > .3 ? 1 : 0); if (foot > .3) shine = .15;
    // Pits all over it.
    const pit = worn * step(.86, .93, lumps(u * 70, y * 4.2, 70)) * step(.4, .7, lumps(u * 6 + 4, y * .5, 6)); r = mix(r, .55, .7 * pit); g = mix(g, .5, .7 * pit); b = mix(b, .42, .7 * pit); shine -= .4 * pit;
    for (const c of chips) {
      const dy = y - c.v * 15; if (abs(dy) > c.r * 1.6) continue;
      const wide = 2 * PI * 1.9, du = (((u - c.u) % 1) + 1.5) % 1 - .5; if (abs(du * wide) > c.r * 1.6) continue;
      const a = Math.atan2(dy, du * wide), far = Math.hypot(du * wide, dy) / (c.r * (.72 + .5 * lumps(a * 1.6 + 9, c.r * 40)));
      if (far > 1.25) continue;
      // Wood, its grain running up, with a white edge where the skin has broken.
      const wood = step(1, .93, far), edge = step(1.25, 1.08, far) * (1 - wood), grain = .75 + .3 * lumps(u * 150, y * .8);
      r = mix(r, .74 * grain, wood); g = mix(g, .6 * grain, wood); b = mix(b, .42 * grain, wood);
      r = mix(r, .72, .5 * edge); g = mix(g, .7, .5 * edge); b = mix(b, .66, .5 * edge); shine = mix(shine, .12, wood);
    }
    return [r, g, b, max(.05, shine)];
  });
  faces.set(which, map);
  return map;
}
/** Its body, `y` in inches. */
const wideAt = (y: number): number => { const k = max(1, PROFILE.findIndex(([up]) => up >= y)), [a, b] = [PROFILE[k - 1]!, PROFILE[k]!]; return mix(a[1], b[1], (y - a[0]) / ((b[0] - a[0]) || 1)); };
function turned(which: number): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(PROFILE.slice(1, -1).map(([y, x]) => new THREE.Vector3(x, y, 0)), false, 'centripetal'), line = [new THREE.Vector2(0, 0), ...curve.getPoints(84).map(p => new THREE.Vector2(max(0, p.x), p.y)), new THREE.Vector2(0, 15)];
  const g = new THREE.LatheGeometry(line, 56, -PI / 2 + PI), p = g.getAttribute('position'), uv = g.getAttribute('uv'), { dent, tall } = PINS[which]!;
  for (let i = 0; i < p.count; i++) {
    let [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const round = Math.atan2(-x, z);
    uv.setXY(i, uv.getX(i), y / 15);
    if (dent > 0) {
      const near = Math.hypot((round - DENT.round) * 2.3, y - DENT.up) / DENT.wide, in_ = dent * DENT.deep * step(1, .25, near) - .05 * step(1.3, 1.05, near) * step(.85, 1, near);
      x += sin(round) * in_; z -= cos(round) * in_;
    }
    p.setXYZ(i, x * INCH, y * INCH * tall, z * INCH);
  }
  g.computeVertexNormals();
  // One skin all round: the seam's two sides face the same way.
  const n = g.getAttribute('normal'), rows = line.length;
  for (let k = 0; k < rows; k++) { const a = k, b = 56 * rows + k, m = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, m.x, m.y, m.z); n.setXYZ(b, m.x, m.y, m.z); }
  return g;
}
/** Three turns of grey tape round its belly, with a loose end. */
function taped(on: Piece): void {
  const TAPE = coat(0x9aa1a6, .22, .05), OLD = coat(0x7d858b, .2, .04);
  [[4.0, -.05, OLD], [4.75, .06, TAPE], [5.45, -.1, OLD], [4.4, .16, TAPE]].forEach(([y, tilt, color], k) => {
    const wide = .52, many = 48, points: number[] = [], index: number[] = [], tints: number[] = [];
    for (let i = 0; i <= many; i++) for (const side of [-1, 0, 1]) {
      const a = i / many * TURN, up = y! + side * wide * .92 + tilt! * 2.2 * sin(a + k), crease = .012 * sin(a * 31 + k * 2) + .016 * sin(a * 13 + side), r = (wideAt(up) + .035 + .012 * k + crease) * INCH;
      points.push(r * sin(a), up * INCH, r * cos(a)); const t = .9 + 9 * crease + (side === 0 ? .06 : -.05); tints.push(t, t, t);
    }
    for (let i = 0; i < many; i++) for (let s = 0; s < 2; s++) { const a = i * 3 + s, b = a + 3; index.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry();
    g.setIndex(index); g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(tints, 3)); g.computeVertexNormals();
    on.shape(color!, g, 0, 0, 0);
  });
  const end = new THREE.BoxGeometry(2.6, 1.7, .14, 6, 1, 1), p = end.getAttribute('position');
  for (let i = 0; i < p.count; i++) { const u = (p.getX(i) + 1.3) / 2.6; p.setZ(i, p.getZ(i) + 1.1 * u * u); }
  end.computeVertexNormals();
  on.shape(TAPE, end.rotateY(-.5), -1.6, 5.1 * INCH, 2.36 * INCH);
}

export const pin: Build = kit => {
  kit.turn(0);
  const which = kit.who % 4, { tape } = PINS[which]!, foot = kit.joint(kit.body), one = kit.joint(foot);
  room(kit.body, [-2.42 * INCH, 0, -2.42 * INCH], [2.42 * INCH, TALL, 2.42 * INCH]);
  put(one, coated(kit, 'polished', { map: lacquer(which) }), turned(which), 0xffffff, [0, .1, 0]);
  if (tape) taped(one);
  // Each has another side to the front.
  const side = [0, .5, -.7, 1.1][which]!; one.rotation.y = side;
  const dt = clock(), lean = new Spring(), sway = new Spring();
  let round = which * 1.7;
  // How each flies once the ball has it, no two alike: how far that way and toward the front, how high, how long, how many turns head over foot (it
  // comes down lying, so a quarter past a half), how far round it has rolled by then, and which way it lies. Those the ball meets first are thrown furthest.
  const flies = [{ far: 5, near: 5, high: 13, for: .27, turns: -.75, rolls: 1.2, lies: -.5 }, { far: -3, near: -5, high: 20, for: .33, turns: 1.25, rolls: -1.6, lies: .75 }, { far: -9, near: 5, high: 20, for: .36, turns: -1.25, rolls: 1.5, lies: .35 }, { far: -16, near: -4, high: 31, for: .44, turns: 1.75, rolls: -1.3, lies: -.8 }][which]!;
  let struck: number | null = null;
  /** Tipped on the edge of its foot by `tip`, the way `way` goes round it. */
  const tips = (tip: number, way: number, up: number, x: number, z: number): void => {
    const edge = 1 * INCH * step(0, .1, abs(tip));
    foot.rotation.set(0, 0, 0);
    foot.quaternion.setFromAxisAngle(AXIS.set(-sin(way), 0, cos(way)), -tip);
    // Its foot's edge stays on the floor under it.
    // And lying it is on its belly and its head.
    const flat_ = step(1.1, 1.69, tip);
    foot.position.set(x + cos(way) * edge * (1 - cos(tip)), up + mix(edge * sin(abs(tip)), 2.94 * INCH, flat_), z + sin(way) * edge * (1 - cos(tip)));
  };
  kit.move((time, attack, hit) => {
    const d = dt(time), braced = kit.stands('braced', time), rattles = kit.stands('braced_3', time), pens = max(kit.stands('penned', time), kit.mood.down), sleeps = kit.stands('sleeps', time), shoves = kit.stands('shoves', time), blow = max(0, attack), runs = abs(kit.mood.flees);
    // Stock-still; and once in a while, one after another, one of them hops back into the line.
    const turn = (time * .42 + which * .25) % 1, still = (1 - braced) * (1 - rattles) * (1 - pens) * (1 - sleeps) * (1 - blow) * (1 - runs), hop = still * (time === 0 ? 0 : step(.86, .9, turn) * step(1, .96, turn)), off = still * (time === 0 ? 0 : 2.6 * step(.2, .84, turn) * (1 - step(.88, .95, turn)));
    round += d * (hit > .02 ? 17 : 0);
    if (time === 0) round = which * 1.7;
    const wobble = sway.to(max(hit * .34, 0), d, 16, .55), shakes = braced * .035 * sin(time * 27 + which) + rattles * .085 * sin(time * 41 + which * 2) + runs * .3 * sin(time * 24 + which * 2) + pens * .02 * sin(time * 3 + which * 2) + shoves * .12 * heave(time * 1000);
    const back = lean.to(.2 * braced * (1 - blow) + .12 * rattles * (1 - blow) - .52 * blow + sleeps * [.17, -.15, .16, -.18][which]! - .2 * shoves * heave(time * 1000), d, 30, .45);
    const jump = 13 * 4 * blow * (1 - blow) + 1.6 * blow + 3 * abs(sin(hop * PI)) * (hop > 0 ? 1 : 0) + 3.4 * runs * abs(sin(time * 12 + which * 1.3)) + rattles * .5 * abs(sin(time * 41 + which * 2));
    // As the ball goes in it is only a pin: it stands till that is on it, flies, knocks on the floor twice, rolls a little; and there it stays. It goes by
    // the act alone (foe-acts.ts `GOES_OVER`), for the stage's clock stands still for one that is out of the fight.
    const over = kit.mood.own;
    if (over > 0) {
      const t = over * GOES_OVER_MS / 1000;
      if (struck === null && (kit.mood.aim === null || kit.mood.aim.across < TOUCHES)) struck = t;
      if (struck === null) { one.rotation.y = side; tips(.05 * sin(t * 60) * min(1, t * 6), 0, 0, 0, 0); return; }
      const s = max(0, t - struck), u = min(1, s / flies.for), down = max(0, s - flies.for), slid = 1 - exp(-down * 9), knocks = abs(sin(down * 19)) * exp(-down * 10);
      // It turns about its own middle in the air; lying, that is as high as it is thick.
      const middle = mix(TALL / 2, 2.4 * INCH, step(.55, 1, u)) + 4 * flies.high * u * (1 - u) + 5 * knocks, turned_ = -flies.turns * TURN * (1 - (1 - u) ** 1.35) + .22 * knocks * Math.sign(flies.turns), x = flies.far * (u + .35 * slid), z = flies.near * u;
      const lies = flies.lies * step(.2, 1, u) * (1 + .25 * slid);
      foot.quaternion.setFromAxisAngle(AXIS.set(0, 1, 0), lies).multiply(OVER.setFromAxisAngle(AXIS.set(0, 0, 1), turned_));
      foot.position.set(x + sin(turned_) * cos(lies) * TALL / 2, middle - cos(turned_) * TALL / 2, z - sin(turned_) * sin(lies) * TALL / 2);
      one.rotation.y = side + flies.rolls * u + flies.rolls * .6 * slid;
      return;
    }
    struck = null;
    one.rotation.y = side;
    if (wobble > .02 && abs(back) < .05) tips(wobble, round, 0, 0, 0);
    else tips(back + shakes, 0, jump, off - .4 * hop, 0);
  });
};
const AXIS = new THREE.Vector3(), OVER = new THREE.Quaternion();
/** How near the ball's middle is to a pin's as it touches it, in the pin's own heights (art.tsx `HEIGHTS`: the two are 0.36 and 0.42 of him). */
const TOUCHES = .59;
