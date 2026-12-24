import * as THREE from 'three';
import type { Build, Piece } from './kit.ts';
import { coat, sides } from './kit.ts';
import { ease } from './foe-pose.ts';
import type { Bead, Rib } from './soft.ts';
import { Soft, corners, loft } from './soft.ts';

// SCP-3199 (2026-12-24, after the painter's eight pictures): its body is its own egg, near black and wet, cracked all round
// in two rows of pale teeth with a gap between them, and legs, arms and a long neck out of holes in it. Pieces of its shell
// stick to the neck in five rows, over one another, and the head is a flat wedge with a heavy beak. What lies on the floor
// beside it is the same shell shut. It pecks with its neck straight out, its arms flung back and a foot forward; it lays out
// of its beak, the plates on its neck standing up; and the smallest wears the upper half of its shell for a hat.
const { sin, cos, PI, min, max, sqrt, exp, floor } = Math;
const shell = coat(0x2b3342, .3, .05, 1.6), wet = coat(0x14161c, .42, 0, 1.2), bone = coat(0xe6d3a4, 0, .13);
const white = coat(0xefdfb4, 0, .22), pupil = coat(0x0b0c10, .3, 0), mouth = coat(0x4d1916, 0, .05);

type Two = readonly [x: number, y: number];
type Three = readonly [x: number, y: number, z: number];
/** One way it stands, its front to the left and its feet at 0. */
type Stand = {
  /** The middle of its shell, and how far it is tipped to its front. */
  readonly shell: Three;
  /** How far the crack round it stands open, 0 shut and 1 as it stands. */
  readonly gap: number;
  /** How far its body is turned from its side to the lens, and its neck and head, in radians. */
  readonly turned: Two;
  /** Its neck from where it leaves the shell into its head, from the middle of the shell, and how thick it is there. */
  readonly neck: readonly Two[];
  readonly thick: number;
  /** Its head from the middle of the shell, how far it is tipped down, how far its beak is open, and how large it is. */
  readonly head: readonly [x: number, y: number, tilt: number, jaw: number, size: number];
  /** How far the plates on its neck stand up, 0 as they hang. */
  readonly plates: number;
  /** An elbow, a wrist and how far the claws are turned up behind it, for the arm on this side and the far one, from the middle of the shell. */
  readonly arms: readonly (readonly [elbow: Three, wrist: Three, claws: number])[];
  /** Hip, knee, hock and foot, and how far its toes point down, of the leg on this side and the far one. */
  readonly legs: readonly (readonly [hip: Three, knee: Three, hock: Three, foot: Three, toes: number])[];
};

/** As it stands (picture 1). */
const RESTS: Stand = {
  shell: [0, 41, 0], gap: 1, turned: [1.25, .6],
  neck: [[3, 13], [6.4, 23], [7.4, 31], [5, 38.2], [-.6, 43.2], [-7, 45]], thick: 1.04,
  head: [-11.4, 45.6, 0, .17, 1.12], plates: 0,
  arms: [[[-5, 19.5, 28], [-9, 11.5, 31], 0], [[-5, 19.5, -28], [-9, 11.5, -31], 0]],
  legs: [[[0, 20, 9], [-6.6, 14, 14.5], [3.4, 7.4, 13], [-2, 3, 14], 0], [[0, 20, -9], [-6.6, 14, -14.5], [3.4, 7.4, -13], [-2, 3, -14], 0]],
};

/** Before it pecks: its neck drawn back over it, its beak level on him, a foot off the floor. */
const CRANES: Stand = {
  shell: [3, 40, -.13], gap: 1, turned: [.95, .5],
  neck: [[4, 13], [9, 22.5], [13.4, 30.4], [12.6, 39], [6.4, 45], [-1, 46.4]], thick: 1.04,
  head: [-5.6, 46.6, .1, .34, 1.12], plates: .22,
  arms: [[[-12, 20, 25], [-20, 18, 23], -.5], [[-12, 20, -25], [-20, 18, -23], -.5]],
  legs: [[[4, 20, 9], [-1, 13.6, 14], [9, 7.4, 13], [4, 3, 13.6], 0], [[0, 20, -9], [-10, 17, -13], [-4, 9.4, -13], [-11, 9, -13.4], .3]],
};
/** The peck (6): its neck straight out, its arms flung back, a foot forward off the floor. */
const PECKS: Stand = {
  shell: [-4, 38, .46], gap: 1.1, turned: [.3, .12],
  neck: [[-5, 11], [-14, 19], [-28, 22.4], [-43, 23.6], [-58, 24], [-71, 24.2]], thick: .84,
  head: [-76, 24.4, .02, .86, 1.12], plates: .1,
  arms: [[[11, 17.6, 25], [24, 17, 24], 1.5], [[11, 17.6, -25], [24, 17, -24], 1.5]],
  legs: [[[0, 18, 8], [-1.4, 11, 11], [10, 7, 10], [5, 3, 10], 0], [[-8, 22, -9], [-18, 21, -12], [-16, 11.4, -12], [-23, 14, -12], -.35]],
};
/** Laying (4): down on its legs with its head drawn in, and the plates of its neck standing up. */
const SQUATS: Stand = {
  ...RESTS, shell: [0, 33, 0], gap: .5,
  neck: [[2, 13], [3.6, 21], [4, 27.4], [2.4, 33], [-1.6, 37], [-6, 38.6]], thick: 1.08,
  head: [-10, 39.6, -.04, .02, 1.12], plates: 1,
  arms: [[[-4, 11, 28], [-9, 2.6, 29], 0], [[-4, 11, -28], [-9, 2.6, -29], 0]],
  legs: [[[0, 13, 9], [-7.4, 13, 17], [2.4, 6.6, 17], [-3, 3, 17], 0], [[0, 13, -9], [-7.4, 13, -17], [2.4, 6.6, -17], [-3, 3, -17], 0]],
};
/** The egg out of its beak, the neck bent over. */
const GIVES: Stand = {
  ...RESTS, shell: [3, 38, .08], gap: 1.5, turned: [.95, .4],
  neck: [[2, 13], [3, 23.4], [-1, 33], [-9.6, 39.4], [-20, 40.6], [-28.6, 38]], thick: 1,
  head: [-33, 36, .46, 1.1, 1.12], plates: .3,
  arms: [[[-12, 13, 26], [-19, 6, 23], 0], [[-12, 13, -26], [-19, 6, -23], 0]],
  legs: [[[2, 16, 9], [-6, 13, 15.5], [4, 7, 14.4], [-1.4, 3, 15], 0], [[2, 16, -9], [-6, 13, -15.5], [4, 7, -14.4], [-1.4, 3, -15], 0]],
};
/** Its head down over the egg it has laid. */
const SEES: Stand = { ...GIVES, gap: 1, neck: [[2, 13], [3, 23.4], [-1, 32.4], [-10, 37.6], [-20.6, 36.6], [-28.6, 31.4]], head: [-32, 27.4, .8, .5, 1.12], plates: 0 };
/** In a fright: its neck shot up, every plate on end, and its arms in the air. */
const STARTS: Stand = {
  ...RESTS, shell: [1, 41, -.08], gap: 1.9, turned: [1.1, .8],
  neck: [[3, 13], [4.4, 24], [5, 33], [4.4, 42], [2, 49.4], [-2, 53]], thick: .92,
  head: [-6, 54.6, -.2, .72, 1.12], plates: 1,
  arms: [[[-5, 23, 28], [-9, 33, 30], 2.9], [[-5, 23, -28], [-9, 33, -30], 2.9]],
};
/** Hiding in its shell: its head down in the hole of its neck, both hands over it. */
const DUCKS: Stand = {
  ...RESTS, shell: [0, 38, 0], gap: .25, turned: [1, .75],
  neck: [[1, 4], [2, 8], [2, 12], [1, 15.4], [-1, 18.4], [-4, 20.6]], thick: 1,
  head: [-5, 23, .06, .03, 1], plates: .5,
  arms: [[[-9, 24, 22], [-13, 31, 13], 1.3], [[-9, 24, -22], [-13, 31, -13], 1.3]],
};
/** In the cage (8): its hands on the rim, and its neck out over the top. */
const PEERS: Stand = {
  shell: [0, 37, 0], gap: .6, turned: [1, .55],
  neck: [[2.4, 13], [4, 24], [3, 34], [-2, 43], [-9.4, 49.4], [-17, 51]], thick: 1,
  head: [-21.6, 51, .06, .05, 1.12], plates: 0,
  arms: [[[-13, 21, 23], [-22, 17, 18], 0], [[-13, 21, -23], [-22, 17, -18], 0]],
  legs: [[[0, 16, 9], [-9, 13, 13], [-5, 7.4, 14], [-13, 3, 15], 0], [[0, 16, -9], [-6, 12, -13], [4, 7, -13], [-1, 3, -13.4], 0]],
};
/** The others in there with it: one with its neck straight up, and one with its neck bent out over the other side. */
const PEERING: readonly Stand[] = [
  PEERS,
  { ...PEERS, turned: [1.1, 1], neck: [[2, 13], [3, 24], [3.4, 35], [2, 45], [-1.6, 53], [-7, 56]], head: [-11, 56.4, .02, .05, 1.12] },
  { ...PEERS, turned: [1.2, 2.7], neck: [[2, 13], [3, 24], [0, 34.6], [-7.4, 42], [-17, 43], [-24.6, 38.4]], head: [-27.6, 35, .72, .1, 1.12] },
];
/** In its egg (5): all of it inside the shell. */
const EGG: Stand = {
  shell: [0, 25.8, 0], gap: 0, turned: [1.2, .72],
  neck: [[1, -4], [1, 0], [1, 4], [0, 8], [-1, 11], [-3, 13]], thick: .8,
  head: [-2, 6, .7, 0, .6], plates: 0,
  arms: [[[-6, 8, 13], [-9, 1, 13], 0], [[-6, 8, -13], [-9, 1, -13], 0]],
  legs: [[[0, 20, 8], [-5, 24, 10], [0, 20, 9], [-5, 16, 9], 0], [[0, 20, -8], [-5, 24, -10], [0, 20, -9], [-5, 16, -9], 0]],
};
/** Coming out of it: tipped back, and one leg out. */
const HATCHES: Stand = { ...EGG, shell: [2, 27.4, -.24], gap: 1.6, turned: [1, .7], legs: [EGG.legs[0]!, [[-9, 16, -9], [-18, 17.4, -14], [-15, 8, -14], [-20, 3, -15], 0]] };
/** The smallest (7): its feet close, its neck short, its head large, under the upper half of its shell. */
const LITTLE: Stand = {
  shell: [0, 29, 0], gap: 0, turned: [1.15, .5],
  neck: [[1.6, 12], [2.4, 19], [2.6, 25], [2, 30], [.4, 34], [-2, 36.4]], thick: 1.04,
  head: [-1, 38.6, 0, .13, 1.45], plates: 0,
  arms: [[[-7, 20.4, 26.5], [-14, 17.4, 28], 0], [[-7, 20.4, -26.5], [-14, 17.4, -28], 0]],
  legs: [[[0, 11, 7], [-5, 8.6, 9.4], [2, 5.4, 9.4], [-3, 3, 9.8], 0], [[0, 11, -7], [-5, 8.6, -9.4], [2, 5.4, -9.4], [-3, 3, -9.8], 0]],
};
/** The same as the smallest does it, its neck `long` of a large one's. */
const little = (so: Stand, long = .7): Stand => ({
  ...so, shell: [so.shell[0], so.shell[1] - 11, so.shell[2]], gap: max(0, so.gap - 1),
  neck: so.neck.map(([x, y]): Two => [x * long, 13 + (y - 13) * long]), head: [so.head[0] * long, 13 + (so.head[1] - 13) * long + 2, so.head[2], so.head[3], 1.3 * so.head[4]],
  legs: so.legs.map(([hip, knee, hock, foot, toes]) => [...[hip, knee, hock, foot].map(([x, y, z]): Three => [x, 3 + (y - 3) * (y > 3 ? .5 : 1), z * .75]), toes] as unknown as Stand['legs'][number]),
});
/** Every way of the large ones, and of the smallest. */
const WAYS = [{ rests: RESTS, cranes: CRANES, pecks: PECKS, starts: STARTS, ducks: DUCKS, peers: PEERING }, { rests: LITTLE, cranes: little(CRANES), pecks: little(PECKS), starts: little(STARTS), ducks: little(DUCKS), peers: [PEERS, PEERING[1]!, { ...PEERS, turned: [1.2, 2.5] as const }].map((so) => little(so, 1.25)) }] as const;
/** Where the point of its beak is as its peck lands: a large one's, and the smallest's. */
const PECKS_TO = -106, LITTLE_TO = -90;

/** What it does as it lays and as it hatches, in shares of the act (foe-acts.ts `lays`, `hatches`): what its rule does lands at a third of the first. */
const LAYS = { squats: .13, bends: .2, gives: .31, drops: .34, down: .44, sees: .5, rises: .74 } as const;
const COMES = { cracks: .2, steps: .42, out: .52, stands: .82 } as const;

/** How wide the shell is to either side, and how high over its middle. */
const WIDE = 24, TALL = 26;
/** How wide it is at a height over its middle: a little narrower above. */
const round = (up: number): number => { const u = min(1, max(-1, up / TALL)); return WIDE * sqrt(1 - u * u) * (1 - .1 * u); };
/** A point of it, `turn` round from its front. */
const on = (turn: number, up: number, out = 0): Three => { const r = round(up) + out; return [-r * cos(turn), up, r * sin(turn)]; };

/** A broken edge round the shell: its corners, each at a turn from the front, rising. */
type Jag = readonly (readonly [turn: number, up: number])[];
/** What a break is like at its `n`-th corner, -1 to 1: no two are quite the same. */
const rough = (n: number): number => { const x = sin(n * 12.9898 + 4.1) * 43758.5453; return 2 * (x - floor(x)) - 1; };
/** `teeth` up and down round the height `up`, `high` to either side. */
const jagged = (teeth: number, up: number, high: number, seed: number): Jag => Array.from({ length: 2 * teeth }, (_, k) => [(k + .22 * rough(seed + k)) * PI / teeth, up + (k % 2 ? 1 : -1) * high * (1 + .2 * rough(seed + 31 + k))]);
/** How high an edge is at a turn. */
const heightOf = (jag: Jag, turn: number): number => {
  const n = jag.length;
  for (let k = 0; k <= n; k++) {
    const [a, y] = jag[(k + n - 1) % n]!, [b, z] = jag[k % n]!, from = k === 0 ? a - 2 * PI : a, to = k === n ? b + 2 * PI : b;
    if (turn >= from && turn <= to) return y + (z - y) * (turn - from) / (to - from);
  }
  return jag[0]![1];
};
/** The crack round its belly: the teeth of both its edges, and how far they stand from the middle of it. */
const BELT = jagged(12, 1, 2.6, 3), APART = 2.5;
const raised = (jag: Jag, by: number): Jag => jag.map(([turn, up]) => [turn, up + by]);
/** The hole its neck comes out of. */
const NECK = jagged(6, 21.6, 1.6, 57);

/** The shell between two edges, or up or down to its end; its inside where `inside`. */
function sherd(low: Jag | null, high: Jag | null, inside = false): THREE.BufferGeometry {
  const turns = [...new Set([...(low ?? high ?? BELT), ...(high ?? [])].map(([turn]) => (turn + 2 * PI) % (2 * PI)))].sort((a, b) => a - b).flatMap((turn, i, all) => {
    const next = i + 1 < all.length ? all[i + 1]! : all[0]! + 2 * PI, parts = Math.ceil((next - turn) / .16);
    return Array.from({ length: parts }, (_, k) => turn + (next - turn) * k / parts);
  });
  const rows = 12, points: number[] = [], normals: number[] = [], shades: number[] = [], index: number[] = [];
  const back = inside ? -1 : 1, out = inside ? -1.1 : 0;
  for (const turn of turns) {
    const from = low === null ? -PI / 2 : Math.asin(heightOf(low, turn) / TALL), to = high === null ? PI / 2 : Math.asin(heightOf(high, turn) / TALL);
    for (let k = 0; k <= rows; k++) {
      const lean = from + (to - from) * k / rows, up = TALL * sin(lean);
      points.push(...on(turn, up, max(out, -round(up))));
      const e = .01, high = sin(lean + e) * TALL - sin(lean - e) * TALL, wide = round(sin(lean + e) * TALL) - round(sin(lean - e) * TALL), l = Math.hypot(high, wide) || 1;
      const flat = back * (Math.abs(lean) > 1.54 ? 0 : high / l), rise = back * (Math.abs(lean) > 1.54 ? Math.sign(lean) : -wide / l);
      normals.push(-flat * cos(turn), rise, flat * sin(turn));
      // Paler where light falls on it from above.
      const s = inside ? 1 : .8 + .5 * max(0, .5 + .5 * up / TALL);
      shades.push(s, s, s);
    }
  }
  const row = rows + 1, n = turns.length;
  for (let i = 0; i < n; i++) for (let k = 0; k < rows; k++) {
    const a = i * row + k, b = (i + 1) % n * row + k;
    if (inside) index.push(a, a + 1, b, b, a + 1, b + 1); else index.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(index);
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(shades, 3));
  return geometry;
}

/** A pale broken edge along `corners` and back to the first, `thick` to either side, its corners cut sharp; `out`: which way is off the shell at a point. */
function edge(corners: readonly Three[], out: (at: Three) => Three, thick: number): THREE.BufferGeometry {
  const points: number[] = [], normals: number[] = [], index: number[] = [], n = corners.length, ROUND = 8;
  const at = corners.map((p) => new THREE.Vector3(...p)), way = at.map((p, i) => at[(i + 1) % n]!.clone().sub(p).normalize());
  /** Across the edge at a corner between two ways, as far as both sides of it meet there. */
  const across = (i: number, off: THREE.Vector3): THREE.Vector3 => {
    const a = way[(i + n - 1) % n]!, b = way[i % n]!, along = a.clone().add(b).normalize();
    return along.clone().cross(off).normalize().multiplyScalar(1 / max(.5, along.dot(b)));
  };
  for (let i = 0; i < n; i++) for (const end of [0, 1]) {
    const p = at[(i + end) % n]!, off = new THREE.Vector3(...out(corners[(i + end) % n]!)).normalize(), side = across(i + end, off), flat = way[i]!.clone().cross(off).normalize();
    for (let k = 0; k < ROUND; k++) {
      // Squarer than round, as a broken edge is.
      const a = (k + .5) / ROUND * 2 * PI, c = Math.sign(cos(a)) * Math.abs(cos(a)) ** .7, d = Math.sign(sin(a)) * Math.abs(sin(a)) ** .7;
      const q = p.clone().addScaledVector(off, c * thick).addScaledVector(side, d * thick), m = off.clone().multiplyScalar(cos(a)).addScaledVector(flat, sin(a)).normalize();
      points.push(q.x, q.y, q.z);
      normals.push(m.x, m.y, m.z);
    }
  }
  for (let i = 0; i < n; i++) for (let k = 0; k < ROUND; k++) {
    const a = 2 * i * ROUND + k, b = 2 * i * ROUND + (k + 1) % ROUND;
    index.push(a, b, a + ROUND, b, b + ROUND, a + ROUND);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(index);
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  return geometry;
}
/** Off the shell, at a point of it. */
const off = ([x, y, z]: Three): Three => [x, y * .7, z];
const rim = (piece: Piece, jag: Jag, thick = 1.05): void => piece.shape(bone, edge(jag.map(([turn, up]) => on(turn, up, .15)), off, thick), 0, 0, 0);

/** A ring of plates round the neck, their teeth hanging toward the shell, each folded down its middle and further out behind: its top at 0. */
function plates(piece: Piece, wide: number, long: number, seed: number): void {
  const TEETH = 8, n = 2 * TEETH;
  const top: Three[] = [], low: Three[] = [];
  for (let k = 0; k < n; k++) {
    const turn = (k + .16 * rough(seed + k)) * PI / TEETH, tip = k % 2 === 1, far = long * (tip ? 1 : .6) * (1 + .12 * rough(seed + 17 + k)), behind = .5 - .5 * cos(turn);
    const r = wide + (2.8 + 1.8 * behind) * (far / long) + (tip ? .7 : 0);
    top.push([-wide * .93 * cos(turn), 0, wide * .93 * sin(turn)]);
    low.push([-r * cos(turn), -far, r * sin(turn)]);
  }
  const points: number[] = [], under: number[] = [];
  const face = (into: number[], ...all: Three[]): void => { for (const p of all) into.push(...p); };
  for (let k = 0; k < n; k++) {
    const l = (k + 1) % n, a = top[k]!, b = top[l]!, c = low[k]!, d = low[l]!, inner = ([x, y, z]: Three): Three => [x * .93, y, z * .93];
    face(points, c, d, a, d, b, a);
    face(under, inner(c), inner(a), inner(d), inner(d), inner(a), inner(b));
  }
  for (const [color, at] of [[shell, points], [wet, under]] as const) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
    geometry.computeVertexNormals();
    geometry.setIndex(Array.from({ length: at.length / 3 }, (_, i) => i));
    piece.shape(color, geometry, 0, 0, 0);
  }
  piece.shape(bone, edge(low, ([x, y, z]) => [x, y * .2 + 1, z], .72), 0, 0, 0);
}

/** A claw along -x from its root, bent down. */
const TALON: readonly Rib[] = [[1.4, 0, 0, 0, 0], [.6, 0, 1.5, 1.4, 1.5], [-2, .3, 1.9, 1.7, 1.8], [-4.6, -.2, 1.3, 1.2, 1.2], [-7.6, -1.9, 0, 0, 0]];
const talon = (size: number): THREE.BufferGeometry => loft(TALON, 12, 10).scale(size, size, size);
const lump = (wide: number, high: number, deep: number): THREE.BufferGeometry => new THREE.SphereGeometry(1, 14, 10).scale(wide, high, deep);

const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
/** `k` of the way from one way of standing to another. */
const mixed = <T>(a: T, b: T, k: number): T => (typeof a === 'number' ? mix(a, b as number, k) : (a as unknown as readonly unknown[]).map((x, i) => mixed(x, (b as unknown as readonly unknown[])[i], k))) as T;
const between = (a: Stand, b: Stand, k: number): Stand => k <= 0 ? a : k >= 1 ? b : {
  shell: mixed(a.shell, b.shell, k), gap: mix(a.gap, b.gap, k), turned: mixed(a.turned, b.turned, k), neck: mixed(a.neck, b.neck, k), thick: mix(a.thick, b.thick, k),
  head: mixed(a.head, b.head, k), plates: mix(a.plates, b.plates, k), arms: mixed(a.arms, b.arms, k), legs: mixed(a.legs, b.legs, k),
};

/** How thick its neck, an arm and a leg are along them. */
const THROAT = [9, 8.2, 6.8, 6.1, 6.1, 5.8], ARM = [2.4, 2.9, 2.6, 2.2], LEG = [3.4, 3.1, 2.5, 2.3];
/** Where each row of plates sits along the neck, how wide it is and how long its teeth are, from the shell up. */
const ROWS = [[.42, 8.3, 8.4], [.55, 7.6, 8.4], [.68, 7.3, 8.2], [.81, 7.2, 8], [.95, 7.8, 7.8]] as const;
/** Where an arm comes out of the shell: how far round from the front, and how high. */
const SHOULDER = [1.3, 13.4] as const;

/** How many have been built. */
let brood = 0;

const layer: Build = kit => {
  const { body, joint, move, mood } = kit;
  kit.turn(0);
  // The shell: a wet body inside, and the two halves of it round that.
  const whole = joint(body), egg = joint(whole), below = joint(egg), above = joint(egg);
  const flesh = joint(egg);
  flesh.ball(wet, 0, 0, 0, WIDE * .9, TALL * .94, WIDE * .9);
  const lower = raised(BELT, -APART), upper = raised(BELT, APART);
  below.shape(shell, sherd(null, lower), 0, 0, 0);
  rim(below, lower);
  above.shape(shell, sherd(upper, NECK), 0, 0, 0);
  rim(above, upper);
  const holes = joint(above);
  rim(holes, NECK);
  for (const side of sides) {
    const [turn, up] = SHOULDER, r = round(up);
    holes.shape(bone, edge(Array.from({ length: 7 }, (_, k): Three => { const a = -side * (k + .2 * rough(k + 5)) / 7 * 2 * PI, far = 4.5 * (1 + .14 * rough(k + 70)); return on(side * turn + far * cos(a) / r, up + far * sin(a), .1); }), off, .85), 0, 0, 0);
    holes.ball(wet, ...on(side * turn, up, -2.4) as [number, number, number], 4);
  }
  // What closes the hole of its neck while it is an egg.
  const lid = joint(above);
  lid.shape(shell, sherd(NECK, null), 0, 0, 0);

  const armsPiece = joint(above), arms = new Soft(armsPiece), legsPiece = joint(whole), legs = new Soft(legsPiece);
  const arm = sides.map(() => arms.limb(wet, 12, 9)), leg = sides.map(() => legs.limb(wet, 14, 9));
  const hands = sides.map(() => {
    const hand = joint(above);
    hand.ball(wet, 0, -.6, 0, 2.7, 2.6, 2.7);
    for (const n of [-1, 0, 1]) hand.shape(bone, talon(.86).rotateZ(PI / 2 - .12).rotateY(n * 1.15), -1.2 * cos(n * 1.15), -2, 1.7 * sin(n * 1.15));
    return hand;
  });
  const feet = sides.map(() => {
    const foot = joint(whole);
    foot.ball(wet, .6, 0, 0, 3.6, 2.7, 3.4);
    for (const n of [-1, 0, 1]) {
      const turn = n * .56;
      foot.shape(wet, lump(3.8, 2.1, 2).translate(-4, -.6, 0).rotateY(turn), 0, 0, 0);
      foot.shape(bone, talon(1.08).translate(-6.6, -.7, 0).rotateY(turn), 0, 0, 0);
    }
    return foot;
  });

  // The neck, with its plates, and the head on it.
  const stalk = joint(body), throatPiece = joint(stalk), throat = new Soft(throatPiece), neck = throat.limb(wet, 24, 16);
  const rows = ROWS.map(([, wide, long], n) => { const row = joint(stalk); plates(row, wide, long, 11 * n + 2); return row; });
  const head = joint(stalk), jaw = joint(head, -6, -3.2, 0);
  head.shape(shell, loft([[10, -1.4, 0, 0, 0], [8, -1, 5, 5.2, 5.4], [2.6, -.2, 7.4, 6.8, 7.5], [-3, .3, 7.3, 7.2, 7.8], [-8, .2, 5.6, 6.2, 6.4], [-11.6, -.2, 0, 0, 0]]), 0, 0, 0);
  head.shape(bone, loft([[-5.6, .4, 0, 0, 0], [-7, .4, 4.9, 3.5, 5.6], [-10, .1, 4.8, 2.7, 5.2], [-14, -1, 3.7, 1.9, 4.4], [-18, -2.5, 2.5, 1.3, 2.9], [-21.6, -4.2, 1.2, .8, 1.5], [-24, -5.6, 0, 0, 0]], 24), 0, 0, 0);
  jaw.shape(bone, loft([[1.6, -.6, 0, 0, 0], [0, -.8, 1.5, 3, 5.2], [-5, -1.4, 1.2, 2.6, 4.4], [-10, -1.7, .9, 1.8, 3], [-14, -1.5, .5, .9, 1.4], [-15.8, -1.2, 0, 0, 0]], 24), 0, 0, 0);
  // What is red in the corners of its beak, which the lower half draws out as it opens.
  const red = joint(head, -6, -3, 0);
  red.shape(mouth, corners(6, 13.6, 2.6, 4), 0, 0, 0);
  for (const side of sides) head.cord(shell, 1.65, [-11, 3.4, side * .6], [-12, 4.6, side * 1.6], [-9, 4.7, side * 4.6], [-4.4, 5.7, side * 8], [1, 4.4, side * 8.4], [3.6, 1, side * 7.4], [2, -2, side * 5]);
  const spikes = (piece: Piece): void => { for (const [x, lean] of [[-6.4, .1], [-2.4, .28], [1.7, .52]] as const) piece.shape(wet, new THREE.ConeGeometry(2.1, 9, 12, 1).translate(0, 3.4, 0), x, 6.4 - .1 * (x + 3) ** 2 * .3, 0, -lean); };
  const crown = joint(head);
  spikes(crown);
  const open = joint(head, -5.2, 1.9, 0), shut = joint(head, -5.2, 1.9, 0);
  for (const side of sides) {
    open.ball(white, 0, 0, side * 7.2, 3.8);
    open.ball(pupil, -2.5, .1, side * (7.2 + 2.2), 1.2, 1.4, 1.2);
    shut.ball(shell, 0, 0, side * 7.2, 3.9);
  }
  kit.lids(open, shut);
  kit.face(head, PI / 2);

  // The hat of the smallest: the upper half of a shell, with the spikes on it.
  const hat = joint(head, .6, 1, 0);
  const brim = raised(BELT, 0);
  hat.shape(shell, sherd(brim, null), 0, 0, 0);
  hat.shape(wet, sherd(brim, null, true), 0, 0, 0);
  rim(hat, brim);
  for (const [x, lean] of [[-9, .1], [0, .3], [9, .62]] as const) hat.shape(wet, new THREE.ConeGeometry(3.2, 13, 12, 1).translate(0, 5, 0), x, sqrt(1 - (x / WIDE) ** 2) * TALL - 1, 0, -lean);
  // The egg it lays, half out of its beak.
  const laid = joint(stalk), small = joint(laid);
  small.shape(shell, sherd(null, null), 0, 0, 0);
  rim(small, BELT, 1.7);
  // What looks out of the crack as it hatches, and the pieces that fly off.
  const looks = joint(egg, ...on(.2, 1.6, -2.6) as [number, number, number]);
  looks.ball(white, 0, 0, 0, 5);
  looks.ball(pupil, -4.3, .6, .6, 1.7);
  const pieces = [[.5, 5, 7], [-.2, 1, 5.4], [1, 9, 4.4], [.2, 14, 6]].map(([turn, high, wide], n) => {
    const one = joint(whole), corners = Array.from({ length: 5 }, (_, k): Three => { const a = k / 5 * 2 * PI + n, far = wide! * (.8 + .3 * rough(n * 7 + k)); return [far * cos(a), far * sin(a), 0]; });
    const flat = new THREE.BufferGeometry();
    flat.setAttribute('position', new THREE.Float32BufferAttribute([[0, 0, wide! * .3] as Three, ...corners, [0, 0, wide! * .3 - 1] as Three].flat(), 3));
    flat.setIndex(corners.flatMap((_, k) => { const a = 1 + k, b = 1 + (k + 1) % 5; return [0, a, b, 6, b, a]; }));
    flat.computeVertexNormals();
    one.shape(shell, flat, 0, 0, 0);
    one.shape(bone, edge(corners, () => [0, 0, 1], .8), 0, 0, 0);
    return { one, turn: turn!, high: high! };
  });

  // No two of a brood do the same at once.
  const mate = brood++, own = 1.7 * mate, peering = floor(3 * (mate * .618 % 1));
  const beads: Bead[] = [], bead = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  move((time, attack, hit) => {
    const at = time === 0 ? 0 : time + own, tiny = kit.wears('tiny', time), hatch = mood.hatches, lay = mood.lays;
    // Shut in its egg, until it is out of it.
    const shutIn = hatch === null ? kit.wears('egg', time) : 1 - ease(hatch, COMES.out, COMES.stands), inside = shutIn > .62;
    // In the cage it looks out, whatever it would do next out of there.
    const peers = kit.stands('peers', time), cranes = kit.stands('cranes', time) * (1 - peers), blow = min(1, max(0, attack)), fright = min(1, 1.7 * hit), ducks = max(min(1, mood.flees), mood.down);
    const goes = (ways: (typeof WAYS)[number]): Stand => {
      let so = between(between(ways.rests, ways.peers[peering]!, peers), ways.cranes, cranes);
      so = between(so, ways.pecks, blow);
      return between(between(so, ways.starts, fright), ways.ducks, ducks);
    };
    let so = tiny <= 0 ? goes(WAYS[0]) : tiny >= 1 ? goes(WAYS[1]) : between(goes(WAYS[0]), goes(WAYS[1]), tiny);
    if (lay !== null) {
      so = between(so, SQUATS, ease(lay, 0, LAYS.squats));
      so = between(so, GIVES, ease(lay, LAYS.bends, LAYS.gives));
      so = between(so, SEES, ease(lay, LAYS.drops, LAYS.sees));
      so = between(so, goes(WAYS[0]), ease(lay, LAYS.rises, 1));
    }
    kit.reaches(tiny < .5 ? PECKS_TO : LITTLE_TO);
    if (shutIn > 0) so = between(so, hatch === null ? EGG : between(between(EGG, HATCHES, ease(hatch, 0, COMES.steps)), HATCHES, ease(hatch, COMES.cracks, COMES.steps)), shutIn);
    const idle = (1 - shutIn) * (1 - blow) * (1 - fright) * (lay === null ? 1 : 0) * (1 - ducks), breath = sin(at * 1.9);

    // Its head goes round as a bird's does, all at once, and is still.
    const beat = at * .62, n = floor(beat), snap = 1 - exp(-(beat - n) * 16), look = (k: number): number => mix(rough(n - 1 + k), rough(n + k), snap);
    whole.rotation.y = so.turned[0];
    stalk.rotation.y = so.turned[1];
    const [sx, sy, tip] = so.shell, jerks = shutIn * .09 * sin(at * 9) * max(0, sin(at * 1.3)) ** 6;
    egg.position.set(sx, sy + .5 * breath * idle, 0);
    egg.rotation.z = tip + jerks;
    egg.scale.set(1 - .05 * shutIn, 1 + .1 * shutIn, 1 - .05 * shutIn);
    stalk.position.set(sx, sy + .5 * breath * idle, 0);
    // The crack: shut in an egg, open a little and breathing as it stands, and far open as it halves.
    const parts = so.gap - 1 + (lay === null ? 0 : 3 * ease(lay, LAYS.gives, LAYS.drops) * (1 - ease(lay, LAYS.sees, LAYS.rises))) + .16 * breath * idle * min(1, so.gap);
    below.position.y = min(0, parts) * -APART;
    above.position.y = parts * APART;
    flesh.scale.y = 1 + min(0, parts) * APART / TALL;
    above.rotation.z = hatch === null ? 0 : -.3 * ease(hatch, 0, COMES.cracks) * shutIn;
    lid.visible = inside;
    for (const one of [holes, armsPiece, ...hands, stalk]) one.visible = !inside;
    legsPiece.visible = !inside || (hatch !== null && hatch > COMES.cracks);
    feet.forEach((foot, k) => { foot.visible = !inside || (k === 1 && legsPiece.visible); });
    looks.visible = hatch !== null && inside;
    for (const [k, { one, turn, high }] of pieces.entries()) {
      const flies = hatch === null ? 0 : (hatch - COMES.out + .06) / (1 - COMES.out + .06);
      one.visible = flies > 0 && flies < 1;
      if (!one.visible) {
        // Out of sight it is still measured with the rest of it (cast.ts), so it waits as good as nothing inside the shell.
        one.position.set(0, sy, 0);
        one.scale.setScalar(.001);
        continue;
      }
      const [x, y, z] = on(turn, high, 1 + 34 * flies * (1 + .2 * k));
      one.position.set(x, sy + y + 26 * flies * (1.3 - 1.9 * flies), z);
      one.rotation.set(flies * (3 + k), PI / 2 * -1 + turn + 2 * flies, flies * (4 - k));
      one.scale.setScalar(1 - flies ** 3);
    }

    const size = so.head[4], sway = idle * (1 - .4 * cranes);
    beads.length = 0;
    so.neck.forEach(([x, y], i) => { const r = THROAT[i]! * so.thick, far = (i / 5) ** 2; beads.push([x + sway * far * 1.3 * sin(at * 1.1), y + sway * far * .7 * breath, 0, r, r]); });
    throat.lay(neck, beads);
    rows.forEach((row, k) => {
      // It hangs by the neck a little under it, so in a bend the rows lie nearer to level.
      const [along] = ROWS[k]!, a = throat.on(beads, along - .3), x0 = a[0]!, y0 = a[1]!, b = throat.on(beads, along - .02);
      bead.set(b[0]! - x0, b[1]! - y0, 0).normalize();
      row.quaternion.setFromUnitVectors(up, bead);
      const p = throat.on(beads, along);
      row.position.set(p[0]!, p[1]!, 0);
      // The plates stand up from the shell on.
      const stands = min(1, max(0, so.plates * 1.6 - k * .15)), high = 1 - 1.75 * stands + .05 * sway * sin(at * 1.7 - k);
      row.scale.set(so.thick * (1 + .16 * stands), Math.abs(high) < .12 ? .12 * (Math.sign(high) || 1) : high, so.thick * (1 + .16 * stands));
    });
    const [hx, hy, tilt, jaws] = so.head;
    head.position.set(hx + sway * 1.3 * sin(at * 1.1), hy + sway * .7 * breath, 0);
    head.rotation.set(0, .2 * so.turned[1] + sway * .3 * look(0) + .9 * mood.seeks, tilt + sway * .1 * look(40));
    head.scale.setScalar(size);
    const opens = jaws + sway * .05 * (1 + breath);
    jaw.rotation.z = opens;
    red.rotation.z = opens / 2;
    red.scale.y = max(.04, Math.tan(min(1.4, opens) / 2) / Math.tan(.5));
    crown.visible = tiny < .5;
    hat.visible = tiny > 0;
    hat.scale.setScalar(max(.001, tiny) * .69);
    hat.position.set(.8, 1.4 + 5 * hit + 2.6 * blow, 0);
    hat.rotation.z = -.46 - .24 * blow - .2 * hit + .03 * sway * breath;
    // The egg comes out of its beak and falls to its feet, where the one that lies there then comes out from under it.
    const comes = lay === null ? 0 : ease(lay, LAYS.bends, LAYS.gives), falls = lay === null ? 0 : min(1, max(0, (lay - LAYS.drops) / (LAYS.down - LAYS.drops)));
    laid.visible = comes > 0 && falls < 1;
    laid.position.set(mix(hx - 12 * cos(tilt) - 2 * comes, -4, falls), mix(hy - 5 - 11 * comes, 18 - sy, falls ** 2), -7);
    laid.rotation.z = .2;
    small.scale.setScalar(max(.001, .46 * comes + .24 * falls));

    // It blinks; frightened, its eyes are wide open.
    open.scale.y = (1 - .95 * max(0, sin(at * 1.31)) ** 160 * idle) * max(1, mood.eyes) * (1 + .12 * fright);

    so.arms.forEach(([elbow, wrist, claws], k) => {
      const side = k === 0 ? 1 : -1, [turn, high] = SHOULDER, moves = sway * sin(at * 1.7 + 2 * k);
      beads.length = 0;
      for (const [i, p] of [on(side * turn, high, -5), on(side * turn, high, 1), elbow, wrist].entries()) beads.push([p[0], p[1] + .7 * moves * max(0, i - 1), p[2], ARM[i]!, ARM[i]!]);
      arms.lay(arm[k]!, beads);
      const w = beads[3]!;
      hands[k]!.position.set(w[0], w[1], w[2]);
      hands[k]!.rotation.set(0, -side * .9, claws + .12 * moves, 'YZX');
    });
    so.legs.forEach(([hip, knee, hock, foot, toes], k) => {
      const runs = mood.flees * sin(at * 26 + k * PI) * (1 - mood.down);
      beads.length = 0;
      for (const [i, p] of [hip, knee, hock, foot].entries()) beads.push([p[0] - 9 * runs * i / 3, p[1] + 6 * max(0, runs) * i / 3, p[2], LEG[i]!, LEG[i]!]);
      legs.lay(leg[k]!, beads);
      const f = beads[3]!;
      feet[k]!.position.set(f[0], f[1], f[2]);
      feet[k]!.rotation.set(0, (k === 0 ? .4 : -.4) * so.turned[0], toes - .5 * max(0, runs));
    });
  });
};

/** By kind, the key behind `enemy/` and `beast_`. */
export const SCP_3199_FIGURE: Readonly<Record<string, Build>> = { a2_scp_3199: layer };
