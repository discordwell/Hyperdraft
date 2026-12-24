import * as THREE from 'three';
import { Piece, coat, gloss, sides } from './kit.ts';
import { BEHIND, CRUMB, HIGH, SPRUNG, WAY, type Chains2317, chainsNow } from './chains-now.ts';

// SCP-2317 (2026-12-24, after the painter's seven pictures of it): the plain people walked on was the top of its head. A
// head of cracked red rock, as wide as the cage it stands in, on a neck that goes on down through the floor; on its flat
// crown a little of that plain, dust and dry grass, seven posts with rings and one wooden door of a person's size.
//
// It is drawn by the measures of the page that has its locks (../chained.tsx): a unit is a desk's pixel there, across from
// the middle of the cage's rail and up from it. What is fixed to it (the posts, the chains down to the rail) is drawn here,
// and what is fixed to the cage (the locks, the slack under them, the fingers round its posts) stands on the page, over
// the bars. The blow is a figure of its own (`makeFist`), which the stage draws over the cage (front.ts).

const { sin, cos, PI, min, max, abs, sign, hypot, sqrt } = Math;
type Point2 = readonly [x: number, y: number];

const rock = 0xc85441, deep = 0x4d150f, dust = 0xf1ddd2, ridge = coat(0xd98067, 0, .03), crack = coat(0x31100d, 0, 0);
const iron = coat(0x6d4c41, .3, .02), rust = coat(0x8a4b36, .12, .03), link = coat(0x82706c, .5, .03), wood = coat(0x9a4a2c, 0, .05), plank = coat(0x6b2f1c, 0, .03), brass = coat(0xffc13b, .4, .24);
const white = coat(0xf7f1e4, 0, .2), pupil = coat(0x17110f, 0, 0), straw = coat(0xeec25a, 0, .16), puff = coat(0xf7efe6, 0, .3);

/** A smooth random height, 0 to 1, over a plane: how the rock is lumped and its dust lies. */
function lumps(x: number, y: number): number {
  const at = (i: number, j: number): number => { const s = sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b;
}
const step = (from: number, to: number, x: number): number => { const k = min(1, max(0, (x - from) / (to - from))); return k * k * (3 - 2 * k); };

/** Its outline from the crown down: how far down, half as wide, and how far out to the front. */
const HEAD: readonly (readonly [down: number, wide: number, out: number])[] = [
  [-1, 104, 40], [1, 124, 54], [6, 134, 61], [14, 139, 65], [24, 140, 66], [34, 137, 64], [42, 130, 59], [49, 122, 52], [57, 116, 48], [68, 113, 47], [80, 113, 48], [92, 116, 50], [104, 119, 52],
  [116, 119, 53], [130, 117, 54], [144, 113, 53], [156, 106, 48], [165, 96, 40], [172, 82, 30],
];
/** Where its crown stands higher: to the right, as it leans into the door. */
const TILTS = .055;
/** Its neck: the first fold's top under the crown, one fold's height, and how many there are. */
const NECK = { top: 148, fold: 35, folds: 13 } as const;
const along = (down: number): readonly [wide: number, out: number] => {
  const k = max(0, HEAD.findIndex(([d]) => d > down) - 1), a = HEAD[down >= HEAD.at(-1)![0] ? HEAD.length - 2 : k]!, b = HEAD[HEAD.indexOf(a) + 1]!, t = min(1, max(0, (down - a[0]) / (b[0] - a[0]))), s = t * t * (3 - 2 * t) * .5 + t * .5;
  return [a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s];
};
/** How far out to the front its face is at a point of it. */
const BOXY = 3.4;
const faceAt = (x: number, down: number): number => {
  const [wide, out] = along(down);
  return out * max(0, 1 - min(1, abs(x) / wide) ** BOXY) ** (1 / BOXY);
};

/** A sheet of rock: `rows` by `across` points, each with its colour, seen from the front alone. */
function sheet(rows: number, across: number, at: (row: number, side: number) => { readonly p: readonly [number, number, number]; readonly tint: THREE.Color; readonly dull?: number }): THREE.BufferGeometry {
  const points: number[] = [], tints: number[] = [], polish: number[] = [], index: number[] = [];
  for (let r = 0; r <= rows; r++) for (let c = 0; c <= across; c++) {
    const { p, tint } = at(r / rows, sin((c / across - .5) * PI));
    points.push(...p);
    tints.push(tint.r, tint.g, tint.b);
    polish.push(0, .04);
    if (r === rows || c === across) continue;
    const a = r * (across + 1) + c, b = a + across + 1;
    index.push(a, b, a + 1, a + 1, b, b + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setIndex(index);
  g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(tints, 3));
  g.setAttribute('coat', new THREE.Float32BufferAttribute(polish, 2));
  g.computeVertexNormals();
  return g;
}

const ROCK = new THREE.Color(rock), DEEP = new THREE.Color(deep), DUST = new THREE.Color(dust);
function headRock(): THREE.BufferGeometry {
  const last = HEAD.at(-1)![0];
  return sheet(96, 120, (row, side) => {
    const down = -1 + (last + 1) * row, [wide, out] = along(down);
    const lump = (lumps(side * 4.3 + 9, down / 27) - .5) * 5 + (lumps(side * 17, down / 8) - .5) * 1.4;
    const x = side * (wide + lump * .8), z = out * max(0, 1 - abs(side) ** BOXY) ** (1 / BOXY) + lump * max(.2, 1 - abs(side) ** 8);
    // Its plain lies on the crown and comes down over the edge in tongues.
    const lies = down + 15 * (lumps(side * 9 + 3, 1) - .5) + 9 * (lumps(side * 37, down / 3) - .5), white = 1 - step(11, 27, lies);
    // Dark under the overhang of the crown, and where it goes over into the neck.
    const shade = .5 * step(33, 50, down) * (1 - step(52, 74, down)) + .75 * step(150, 171, down);
    const tint = ROCK.clone().lerp(DEEP, min(.9, shade)).multiplyScalar(.9 + .2 * lumps(side * 60, down / 2.1)).lerp(DUST, white * .82);
    return { p: [x, -down + x * TILTS * (1 - step(20, 150, down)), z], tint };
  });
}
function neckRock(folds: number): THREE.BufferGeometry {
  return sheet(folds * 14, 72, (row, side) => {
    const down = row * folds, fold = Math.floor(min(down, folds - .001)), part = down - fold, round = max(0, sin(part * PI)) ** .55;
    // Each fold hangs a little to one side.
    const hangs = 7 * side * (fold % 2 ? 1 : -1) * (.4 + .6 * lumps(fold * 3.1, 2)), lump = (lumps(side * 5 + fold * 7, part * 2 + fold) - .5) * 4;
    const wide = 92 + 17 * round + lump, out = 26 + 17 * round + lump * .6;
    const tint = ROCK.clone().lerp(DEEP, .85 * (1 - round) ** 1.4 + .12).multiplyScalar(.88 + .2 * lumps(side * 45 + fold * 5, down * 16));
    return { p: [side * wide, -NECK.top - down * NECK.fold + hangs, out * max(0, 1 - abs(side) ** 2.7) ** (1 / 2.7)], tint };
  });
}

/** A crack: a dark line on the face, wide where it begins and thin at its end, with an edge under it that catches the light. */
function cracks(p: Piece, ...line: readonly Point2[]): void {
  const curve = new THREE.CatmullRomCurve3(line.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'catmullrom', .15), n = line.length * 5;
  const strip = (color: number, wide: number, lower: number, over: number): void => {
    const points: number[] = [], normals: number[] = [], index: number[] = [];
    for (let i = 0; i <= n; i++) {
      const at = curve.getPoint(i / n), way = curve.getTangent(i / n), w = wide * (1 - .72 * i / n) * (.75 + .5 * lumps(i * .9, line[0]![0]));
      for (const s of sides) {
        const x = at.x - way.y * w * s * .5, y = at.y + way.x * w * s * .5 - lower;
        points.push(x, y + x * TILTS * (1 - step(20, 150, -y)), faceAt(x, -y) + 2.6 + over);
        normals.push(0, .3, 1);
      }
      if (i < n) index.push(2 * i, 2 * i + 2, 2 * i + 1, 2 * i + 1, 2 * i + 2, 2 * i + 3);
    }
    const g = new THREE.BufferGeometry();
    g.setIndex(index);
    g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    p.shape(color, g, 0, 0, 0);
  };
  strip(ridge, 2.2, 1.3, 0);
  strip(crack, 3.1, 0, .5);
}

/** A capsule on its face, from one point to another. */
function stroke(p: Piece, color: number, thick: number, ...line: readonly Point2[]): void {
  p.cord(color, thick, ...line.map(([x, down]): [number, number, number] => [x, -down, faceAt(x, down) + 2]));
  for (const [x, down] of [line[0]!, line.at(-1)!]) p.ball(color, x, -down, faceAt(x, down) + 2, thick);
}

/** One link of a chain, face on, its middle at 0. */
export const LINK = { wide: 4.1, high: 6.9, wire: 1.75, apart: 9.6 } as const;
export function linkShape(): THREE.BufferGeometry {
  const { wide, high, wire } = LINK, r = wide - wire, path = new THREE.CurvePath<THREE.Vector3>(), h = high - wire - r;
  class Bow extends THREE.Curve<THREE.Vector3> {
    readonly up: number;
    constructor(up: number) { super(); this.up = up; }
    override getPoint(t: number, to = new THREE.Vector3()): THREE.Vector3 { const a = PI * t; return to.set(r * cos(a) * this.up, this.up * (h + r * sin(a)), 0); }
  }
  path.add(new Bow(1)); path.add(new THREE.LineCurve3(new THREE.Vector3(-r, h, 0), new THREE.Vector3(-r, -h, 0)));
  path.add(new Bow(-1)); path.add(new THREE.LineCurve3(new THREE.Vector3(r, -h, 0), new THREE.Vector3(r, h, 0)));
  return new THREE.TubeGeometry(path as unknown as THREE.Curve<THREE.Vector3>, 22, wire, 6, true);
}
/** The same as the kit's pieces are coloured, for a shape drawn many times over. */
function painted(g: THREE.BufferGeometry, color: number, metal: number, glow: number): THREE.BufferGeometry {
  const n = g.getAttribute('position').count, c = new THREE.Color(color);
  g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [c.r, c.g, c.b]).flat(), 3));
  g.setAttribute('coat', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => [metal, glow]).flat(), 2));
  g.deleteAttribute('uv');
  return g;
}

/** Rock is duller than what else the kit makes. */
const DULL = .8;
function stone() {
  const lit = gloss(), base = lit.material.onBeforeCompile;
  lit.material.userData['rough'] = DULL;
  lit.material.onBeforeCompile = (shader, renderer) => {
    base(shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace('0.49 - polish.x * 0.45', `${DULL}`);
  };
  return lit;
}

/** Where the posts stand on its crown, from the left, and the rings on them hang. */
const postAt = (i: number): Point2 => [-103 + i * 29.5, (-103 + i * 29.5) * TILTS];
/** Where the locks hang on the rail (../chained.tsx `APART`). */
const lockAt = (i: number): number => (i - 3) * 30;

export type Giant = {
  readonly root: THREE.Group;
  readonly animate: (time: number, attack: number, hit: number) => void | readonly [across: number, up: number];
};

/**
 * It in its cage, as `now` says it stands there, its middle where the stage has a figure's and `HIGH` of its units its
 * height. Null for a picture of it alone (the book), out of any cage and with none of its chains: its head and no more.
 */
export function makeGiant(key: string, now: (() => Chains2317 | null) | null): Giant {
  const root = new THREE.Group(), all = new THREE.Group(), pieces: Piece[] = [];
  root.name = key;
  root.add(all);
  const hard = stone(), fine = gloss();
  const joint = (parent: THREE.Object3D, x = 0, y = 0, z = 0): Piece => {
    const p = new Piece();
    p.position.set(x, y, z);
    parent.add(p);
    pieces.push(p);
    return p;
  };
  // Its body goes up and down in `all`; its head turns over its first fold.
  const body = new THREE.Group(), neck = new THREE.Mesh(neckRock(now === null ? 2 : NECK.folds), hard.material), head = new THREE.Group(), PIVOT = 150;
  all.add(body);
  body.add(neck, head);
  head.position.y = -PIVOT;
  const skull = new THREE.Group(), bowed = new THREE.Group();
  skull.position.y = PIVOT;
  head.add(skull);
  skull.add(new THREE.Mesh(headRock(), hard.material));
  const face = joint(skull), top = joint(skull);

  cracks(face, [-112, -26], [-106, -40], [-109, -52], [-103, -60]);
  cracks(face, [-46, -4], [-55, -14], [-53, -25], [-55, -36]);
  cracks(face, [-14, -20], [-24, -29], [-24, -36], [-28, -44]);
  cracks(face, [50, -2], [45, -14], [47, -24], [44, -38]);
  cracks(face, [98, -12], [106, -22], [105, -34], [112, -44]);
  cracks(face, [-92, -66], [-97, -80], [-110, -92], [-114, -112]);
  cracks(face, [-97, -81], [-86, -85], [-77, -83]);
  cracks(face, [56, -66], [60, -82], [80, -94], [104, -82]);
  cracks(face, [60, -83], [44, -88]);
  cracks(face, [80, -94], [84, -106], [82, -118]);
  cracks(face, [-74, -126], [-84, -137], [-82, -148]);
  cracks(face, [40, -128], [32, -139], [34, -148]);

  // Small eyes that look for him, a short brow over each, and two strokes for a nose.
  const eyes = [-76, 42].map((x) => {
    const at = 57, z = faceAt(x, at) - 1.5, eye = joint(skull, x, -at, z), looks = joint(eye), lid = joint(eye), under = joint(eye);
    eye.ball(crack, 0, 0, -1.2, 12.4, 11, 6);
    eye.ball(white, 0, 0, 0, 11.2, 9.8, 8);
    looks.ball(pupil, -4.6, .4, 5.4, 4.7, 5, 3.6);
    looks.ball(white, -6, 2.3, 8.5, 1.3, 1.3, .8);
    lid.shape(rock, new THREE.SphereGeometry(1, 20, 10, 0, 2 * PI, 0, PI / 2).scale(12.6, 11.4, 10), 0, 0, 0);
    under.shape(rock, new THREE.SphereGeometry(1, 20, 6, 0, 2 * PI, PI * .72, PI * .28).scale(12.6, 11.2, 9.6), 0, 0, 0);
    const brow = joint(skull, 0, 0, 2.5);
    stroke(brow, ridge, 3.5, [x - 19, 47], [x - 9, 41.5], [x + 6, 41], [x + 20, 46]);
    return { looks, lid, brow };
  });
  stroke(face, ridge, 3.1, [-38, 70], [-31, 80]);
  stroke(face, ridge, 3.1, [-3, 70], [-11, 80]);

  // Its mouth: a level line, until nothing holds it any more.
  const mouth = mouthOf(fine.material, hard.material);
  skull.add(mouth.root);

  // A bit of the plain they walked on.
  for (let i = 0; i < 7; i++) {
    const [x, y] = postAt(i);
    top.box(rust, x, y + 11, 22, 15, 32, 9);
    top.box(crack, x, y + 17, 26.4, 5.6, 9, 1.6);
    top.ring(iron, x, y + 11, 29, 5.6, 1.9);
    top.ball(iron, x, y + 17, 28, 3);
  }
  for (const [x, size, z] of [[-117, 1, 34], [-89, 1.15, 40], [-84, .8, 44], [-59, 1, 40], [-29, 1.05, 40], [0, .95, 40], [31, 1.1, 40], [60, 1, 40], [90, .9, 40], [128, .8, 34]] as const) {
    for (let b = -2; b <= 2; b++) top.tuft(straw, x + b * 2.5 * size, x * TILTS + (9 - abs(b) * 1.6) * size - 1, z, 1.25 * size, 17 * size * (1 - .11 * abs(b)), -b * .3);
  }
  const doorX = 106, doorY = doorX * TILTS;
  top.box(rust, doorX, doorY + 20, 20, 31, 48, 9);
  top.box(crack, doorX, doorY + 18.6, 24, 23, 42, 2);
  for (let i = -1; i <= 1; i++) top.box(i === 0 ? wood : plank, doorX + i * 7, doorY + 18.4, 24.8, 6.7, 40, 2);
  top.ball(brass, doorX + 6.6, doorY + 18, 27, 2.3);

  // Its chains, down from the rings to the rail. They come up through the locks as it rises.
  const chains = new THREE.InstancedMesh(painted(linkShape(), link, .5, .03), fine.material, 7 * 34);
  chains.frustumCulled = false;
  if (now !== null) all.add(chains);
  // The dust that flies as one comes off.
  const puffs = Array.from({ length: 9 }, () => { const p = joint(all); p.ball(puff, 0, 0, 0, 3.4); return p; });

  // Under the floor it is not to be seen: this is drawn first, in no colour, and hides whatever of it is lower.
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(420, 700), new THREE.MeshBasicMaterial({ colorWrite: false }));
  floor.renderOrder = -10;
  // And in the cage it stands in its own dark.
  const dim = new THREE.Mesh(shadeOf(), new THREE.MeshBasicMaterial({ color: 0x0a0306, vertexColors: true, transparent: true, depthWrite: false }));
  dim.renderOrder = 5;
  // The stage has a light behind each figure, which is before this one as it stands so far back: what is seen of it hides
  // that light again, in no colour, from just before it.
  if (now !== null) {
    root.position.z = -BEHIND;
    const near = (BEHIND - LIGHT) * HIGH * WAY, veil = new THREE.MeshBasicMaterial({ colorWrite: false });
    for (const [of, part, turns] of [[body, neck, new THREE.Group()], [head, skull.children[0] as THREE.Mesh, bowed]] as const) {
      const pressed = new THREE.Group(), flat = new THREE.Mesh(part.geometry, veil);
      pressed.scale.z = .001;
      pressed.position.z = near;
      flat.renderOrder = 1;
      pressed.add(turns.add(flat));
      of.add(pressed);
    }
    dim.position.z = near + 4;
    all.add(floor, dim);
  }

  for (const p of pieces) p.finish(p === face || p === top || eyes.some((e) => e.lid === p) ? hard.material : fine.material);

  const link4 = new THREE.Matrix4(), turnZ = new THREE.Quaternion(), turnY = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), OUT = new THREE.Vector3(0, 0, 1), where = new THREE.Vector3(), size = new THREE.Vector3();
  const ring = new THREE.Vector3();
  const moves = motionOf();

  function animate(time: number): void | readonly [number, number] {
    const it = now === null ? RESTS : now();
    if (it === null) { all.visible = false; return GONE; }
    const m = moves(time, it);
    all.scale.setScalar(1 / (HIGH * WAY));
    all.position.set(0, -FOOT / WAY + it.deep / (HIGH * WAY), 0);
    all.visible = m.rise > -it.deep - 60;
    body.position.set(m.leans * 46, m.rise, 0);
    body.rotation.z = -.1 * m.leans + .004 * sin(time * 1.3);
    // It is wider for a moment as it stops against the next chain.
    body.scale.set(1 + .05 * m.squash, 1 - .05 * m.squash, 1);
    head.rotation.z = -.19 * m.leans + .012 * sin(time * .9) + m.tips;
    head.position.x = 14 * m.leans;
    skull.position.y = PIVOT + 1.1 * sin(time * 1.3);
    // Over whoever is in there with it, its crown comes forward and its eyes look down.
    skull.rotation.x = .3 * m.bows;
    skull.position.z = 46 * m.bows;
    bowed.position.copy(skull.position);
    bowed.rotation.copy(skull.rotation);
    for (const [k, { looks, lid, brow }] of eyes.entries()) {
      looks.position.set(-1.6 * m.glares + 9 * max(0, m.leans) * .5, -1.4 * m.lids - 2.2 * m.bows, 0);
      lid.rotation.x = -.95 + 1.35 * max(m.lids, max(0, sin(time * .83 + 2)) ** 260) + .22 * m.glares;
      brow.position.y = 3 * m.opens - 4.5 * m.glares - 2 * m.lids;
      brow.position.x = (k === 0 ? 2 : -2) * m.glares;
    }
    mouth.open(m.opens);
    floor.position.set(0, -it.deep - 350, 90);
    dim.scale.set(1, it.deep, 1);
    dim.visible = it.deep > 0;
    // The chains.
    body.updateMatrix();
    head.updateMatrix();
    skull.updateMatrix();
    let n = 0;
    // Its links are before its brow, bowed too.
    const before = 82 + 92 * m.bows;
    const put = (x: number, y: number, z: number, angle: number, edge: boolean, big = 1): void => {
      if (n >= chains.instanceMatrix.count) return;
      turnZ.setFromAxisAngle(OUT, angle);
      turnY.setFromAxisAngle(UP, edge ? 1.25 : .28);
      link4.compose(where.set(x, y, z), turnZ.multiply(turnY), size.setScalar(max(.001, big)));
      chains.setMatrixAt(n++, link4);
    };
    for (let i = 0; i < 7; i++) {
      const [px, py] = postAt(i);
      ring.set(px, py + 6.5, 0).applyMatrix4(skull.matrix).applyMatrix4(head.matrix).applyMatrix4(body.matrix);
      const nth = SPRUNG.indexOf(i), off = nth < it.off, flown = m.sprung?.nth === nth ? m.sprung.at : off ? 1 : 0;
      if (off && flown >= 1) continue;
      const tx = lockAt(i), ty = 3, long = hypot(tx - ring.x, ty - ring.y), hangs = Math.atan2(tx - ring.x, ring.y - ty);
      if (ring.y < ty) continue;
      if (!off) {
        const loose = m.slack * 9;
        for (let s = LINK.apart * .5, j = 0; s < long; s += LINK.apart, j++) {
          const k = s / long, bow = loose * sin(k * PI) * (i < 3 ? -1 : 1);
          put(ring.x + (tx - ring.x) * k + bow + 1.1 * sin(time * 2 + i) * sin(k * PI) * .4, ring.y + (ty - ring.y) * k, before, hangs, j % 2 === 1);
        }
        continue;
      }
      // Off its lock it flies out to its side, the end of it last, and is gone.
      const side = i < 3 || (i === 3 && nth % 2 === 0) ? -1 : 1, gone = step(.62, 1, flown);
      let x = ring.x, y = ring.y;
      for (let s = 0, j = 0; s < long; s += LINK.apart, j++) {
        const part = s / long, a = hangs + side * (2.35 * step(.02 + .3 * part, .5 + .32 * part, flown) + .5 * sin(part * 5 - flown * 16) * flown * (1 - flown) * 2);
        x += sin(a) * LINK.apart;
        y -= cos(a) * LINK.apart;
        put(x, y - 90 * flown * flown * part, before + 2, a, j % 2 === 1, 1 - gone);
      }
    }
    chains.count = n;
    chains.instanceMatrix.needsUpdate = true;
    const sprung = m.sprung;
    puffs.forEach((p, k) => {
      const t = sprung === null ? 1 : min(1, sprung.at * 1.5);
      p.visible = sprung !== null && t < 1;
      if (sprung === null || !p.visible) return;
      const [px, py] = postAt(SPRUNG[min(6, max(0, sprung.nth))]!), a = PI * (.08 + .84 * (k + .5) / puffs.length), far = 14 + 30 * t * (.6 + .4 * lumps(k * 2.3, 4));
      p.position.set(px + body.position.x + cos(a) * far, m.rise + py + 8 + sin(a) * far, 40);
      p.scale.setScalar((.5 + lumps(k * 1.7, 9)) * (1 - t));
    });
    // The light behind it goes down with it.
    if (!all.visible) return GONE;
    if (m.rise < 0) return [0, m.rise / HIGH];
  }
  animate(0);
  return { root, animate };
}

/** Flesh of the same rock: a limb through its points, each with how thick it is there. */
function limb(color: number, open: boolean, ...line: readonly (readonly [x: number, y: number, z: number, thick: number])[]): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(line.map(([x, y, z]) => new THREE.Vector3(x, y, z)), false, 'centripetal'), n = line.length * 9, around = 22, g = new THREE.TubeGeometry(curve, n, 1, around), at = g.getAttribute('position');
  const tint: number[] = [], polish: number[] = [], base = new THREE.Color(color), c = new THREE.Color();
  for (let i = 0; i <= n; i++) {
    const u = i / n, middle = curve.getPointAt(u), t = curve.getUtoTmapping(u, 0) * (line.length - 1), k = min(line.length - 2, Math.floor(t)), thick = line[k]![3] + (line[k + 1]![3] - line[k]![3]) * step(0, 1, t - k);
    // Round where it begins and at its end.
    const last = line.at(-1)![3], first = line[0]![3] * .7, long = curve.getLength(), left = (1 - u) * long, come = u * long;
    const blunt = (!open && left < last ? Math.sqrt(max(0, 1 - (1 - left / last) ** 2)) : 1) * (come < first ? Math.sqrt(max(0, 1 - (1 - come / first) ** 2)) : 1);
    for (let j = 0; j <= around; j++) {
      const o = i * (around + 1) + j, lump = 1 + .07 * (lumps(u * 11 + line[0]![0], abs(j - around / 2) * .9) - .5);
      at.setXYZ(o, middle.x + (at.getX(o) - middle.x) * thick * blunt * lump, middle.y + (at.getY(o) - middle.y) * thick * blunt * lump, middle.z + (at.getZ(o) - middle.z) * thick * blunt * lump);
      c.copy(base).multiplyScalar(.9 + .18 * lumps(u * 60 + line[0]![1], abs(j - around / 2) * 2.7));
      tint.push(c.r, c.g, c.b);
      polish.push(0, .04);
    }
  }
  g.computeVertexNormals();
  // No seam where it closes round.
  const faces = g.getAttribute('normal'), one = new THREE.Vector3(), other = new THREE.Vector3();
  for (let i = 0; i <= n; i++) {
    const a = i * (around + 1), b = a + around;
    one.fromBufferAttribute(faces, a).add(other.fromBufferAttribute(faces, b)).normalize();
    faces.setXYZ(a, one.x, one.y, one.z);
    faces.setXYZ(b, one.x, one.y, one.z);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(tint, 3));
  g.setAttribute('coat', new THREE.Float32BufferAttribute(polish, 2));
  g.deleteAttribute('uv');
  return g;
}

/** Where its arm comes out between two bars, across from the middle of the rail and up from it, and where its hand is by then. */
const OUT_AT = [-62, -86] as const, REACHES = 238;

/**
 * Its blow: one huge flat hand out between two bars it has bent. It is a figure of its own, no bigger than a crumb while
 * nothing strikes, so that the stage draws it over the cage, on the page's own canvas (front.ts), and its body behind it.
 */
export function makeFist(key: string, now: () => Chains2317 | null = chainsNow): Giant {
  const root = new THREE.Group(), all = new THREE.Group(), hard = stone(), fine = gloss();
  root.name = key;
  root.add(all);
  const hand = new THREE.Group(), arm = new THREE.Mesh(limb(rock, true, [4, 0, 0, 36], [-34, 0, 0, 33], [-70, 0, 0, 30], [-100, 0, 0, 32]), hard.material);
  // It comes out of the dark in there.
  const dark = arm.geometry.getAttribute('color');
  for (let i = 0; i < dark.count; i++) { const k = .12 + .88 * step(-10, -52, arm.geometry.getAttribute('position').getX(i)); dark.setXYZ(i, dark.getX(i) * k, dark.getY(i) * k, dark.getZ(i) * k); }
  const nail = new Piece(), bars = new Piece();
  all.add(arm, hand, bars);
  const flesh = (...line: readonly (readonly [number, number, number, number])[]): void => void hand.add(new THREE.Mesh(limb(rock, false, ...line), hard.material));
  // The back of it, its wrist in folds, three fingers and a thumb, all hanging down over whoever is under it.
  flesh([26, -2, 0, 31], [4, 4, 2, 35], [-24, 7, 8, 41], [-50, 5, 12, 40], [-74, -2, 14, 30]);
  flesh([14, 0, 4, 35], [6, 3, 4, 38.5], [-2, 5, 4, 38.5], [-9, 6, 4, 34]);
  const tips: readonly (readonly [number, number, number, number])[] = [[-133, -31, 14, -.32], [-107, -45, 52, -.16], [-62, -55, 72, -.03], [4, -46, 74, .34]];
  flesh([-52, 13, -6, 20], [-86, 15, -6, 21.5], [-118, 0, 4, 21], [-136, -48, 14, 18.5]);
  flesh([-46, 14, 20, 21], [-76, 14, 36, 22.5], [-99, -8, 47, 22], [-110, -63, 52, 19.5]);
  flesh([-26, 12, 32, 21], [-44, 11, 56, 22.5], [-60, -14, 68, 22], [-62, -73, 72, 20]);
  flesh([-4, 0, 26, 21], [10, -8, 52, 22.5], [13, -28, 66, 21.5], [1, -64, 74, 19]);
  hand.add(nail);
  for (const [x, y, z, lean] of tips) nail.shape(NAIL, slab(), x - 1.5, y + 3, z + 17, lean);
  nail.finish(fine.material);
  // The two it came between, bent out of its way.
  const [ox, oy] = OUT_AT;
  for (const s of sides) { const z = s < 0 ? 0 : 96; bars.cord(STEEL, 5.4, [ox + s * 14, -3, z], [ox + s * 20, oy + 52, z], [ox + s * 40, oy + 12, z], [ox + s * 39, oy - 18, z], [ox + s * 22, oy - 60, z], [ox + s * 14, -196, z]); }
  bars.finish(fine.material);
  let struck: number | null = null, had: Chains2317['heaves'] = null;
  const animate = (time: number): void | readonly [number, number] => {
    const it = now();
    if (it === null) { all.visible = false; return; }
    if (it.heaves !== had) struck = it.heaves === 'hits' ? time : null;
    had = it.heaves;
    const t = it.heaves !== 'hits' ? 9 : time === 0 ? .3 : time - (struck ?? time), out = step(0, .3, t) ** 1.4 * (1 - step(.52, HITS, t)) + .05 * Math.exp(-max(0, t - .3) * 9) * sin(max(0, t - .3) * 44) * Number(t < HITS);
    all.visible = out > .01;
    if (!all.visible) return;
    all.scale.setScalar(HIGH / CRUMB / (HIGH * WAY));
    all.position.set(0, -FOOT / WAY + it.low / (CRUMB * WAY), 0);
    // Up out of the bars, over, and down flat on him.
    const x = ox + 40 - REACHES * out, y = oy + 74 * sin(min(1, out) * PI * .62) - 18 * out;
    hand.position.set(x, y, 60);
    hand.rotation.z = .5 * (1 - out) - .05;
    const dx = ox + 36 - x, dy = oy - 4 - y;
    arm.position.set(ox + 36, oy - 4, 52);
    arm.scale.set(max(1, hypot(dx, dy)) / 100, 1, 1);
    arm.rotation.z = Math.atan2(dy, dx);
    bars.scale.x = 1;
    // Out over the stage, and so drawn over the cage.
    return [-1.6, 0];
  };
  animate(0);
  return { root, animate };
}
/** A broad nail, squared at its edge. */
const slab = (): THREE.BufferGeometry => {
  const g = new THREE.SphereGeometry(1, 28, 16), at = g.getAttribute('position');
  for (let i = 0; i < at.count; i++) { const x = at.getX(i), y = at.getY(i), r = hypot(x, y), a = Math.atan2(y, x), k = 1 / (abs(cos(a)) ** 4 + abs(sin(a)) ** 4) ** .25; if (r > 0) at.setXY(i, x * k, y * k); }
  g.computeVertexNormals();
  return g.scale(11.4, 11, 6);
};
const NAIL = coat(0xf3dfd0, 0, .14), STEEL = coat(0xb7d4df, .3, .1);

/** How far behind a figure the light behind it is, and a little less (the shell's cinema/scene.tsx `halo`). */
const LIGHT = .5;

/** Where one that is gone has its light and its shadow, out of the picture: the stage keeps who leaves it a moment longer. */
export const GONE = [-9, 0] as const;

/** How far under a figure's middle the stage has its feet, in its height (the shell's cinema/stage.tsx `MIDDLE`). */
const FOOT = .53;

/** As it comes in: on all its chains. */
const RESTS: Chains2317 = { off: 0, of: 7, rise: 93, deep: 207, low: 207, strains: false, bows: false, heaves: null, goes: false };

/** The dark in the cage: deepest at its foot and at its sides, and none at the rail. */
function shadeOf(): THREE.BufferGeometry {
  const g = new THREE.PlaneGeometry(250, 1, 12, 8).translate(0, -.5, 0), at = g.getAttribute('position'), tint: number[] = [];
  for (let i = 0; i < at.count; i++) { const down = -at.getY(i), side = abs(at.getX(i)) / 125; tint.push(1, 1, 1, min(.9, .3 * step(0, .12, down) + .34 * down + .28 * side ** 3)); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(tint, 4));
  return g;
}

/**
 * Its mouth, `open` from 0 to 1: the line it is shut, and torn open the way into it: walls of its own rock that go back to a
 * throat with no light in it, in rings as its neck has them, the lower one lit from over it.
 */
function mouthOf(inner: THREE.Material, lips: THREE.Material): { readonly root: THREE.Group; readonly open: (k: number) => void } {
  const root = new THREE.Group(), N = 72, M = 9, HOLE = 26, wide = 79, mid = -17;
  const hole = new THREE.BufferGeometry(), lip = new THREE.BufferGeometry(), at = new Float32Array((N + 1) * (HOLE + 1) * 3), rim = new Float32Array((N + 1) * (M + 1) * 3), out = new Float32Array(rim.length);
  const tint: number[] = [], polish: number[] = [], index: number[] = [], rimIndex: number[] = [], faces: number[] = [];
  const throat = new THREE.Color(0x0b0203), wall = new THREE.Color(0xd23a26), c = new THREE.Color();
  for (let i = 0; i <= N; i++) for (let r = 0; r <= HOLE; r++) {
    // Where in the mouth this is, from its middle: out to each side, and up. The throat lies a little over that.
    const t = sin((i / N - .5) * PI), high = sqrt(max(0, 1 - t * t)), y = (1 - 2 * r / HOLE) * high, x = t, d = hypot(x / .62, (y - .16) / .5);
    const back = step(1.7, .8, d), ring = .5 + .5 * sin(d * 11 + lumps(x * 5, y * 3) * 2.4), rough = .82 + .36 * lumps(x * 11 + 5, y * 6);
    // The lip over it keeps the light off its roof.
    c.copy(wall).multiplyScalar((.3 + .62 * step(.1, -1, y)) * (.7 + .3 * ring) * rough).lerp(throat, back);
    tint.push(c.r, c.g, c.b);
    polish.push(0, .1);
    const nx = -x * .3 * (1 - back), ny = (-(y - .16) * .5 + (ring - .5) * .3) * (1 - back), l = hypot(nx, ny, 1);
    faces.push(nx / l, ny / l, 1 / l);
    if (i < N && r < HOLE) { const a = i * (HOLE + 1) + r, b = a + HOLE + 1; index.push(a, a + 1, b, b, a + 1, b + 1); }
  }
  hole.setIndex(index);
  hole.setAttribute('position', new THREE.BufferAttribute(at, 3));
  hole.setAttribute('normal', new THREE.Float32BufferAttribute(faces, 3));
  hole.setAttribute('color', new THREE.Float32BufferAttribute(tint, 3));
  hole.setAttribute('coat', new THREE.Float32BufferAttribute(polish, 2));
  // The lip is the face's own rock, and paler where it has torn.
  const skin = new THREE.Color(0xb94c3b), torn = new THREE.Color(0xd8705a), lipTint: number[] = [];
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) {
    c.copy(skin).lerp(torn, step(.55, .1, j / M) * (.4 + .6 * lumps(i * .7, 3)));
    lipTint.push(c.r, c.g, c.b);
    if (i < N && j < M) { const a = i * (M + 1) + j, b = a + M + 1; rimIndex.push(a, b, a + 1, a + 1, b, b + 1); }
  }
  lip.setIndex(rimIndex);
  lip.setAttribute('position', new THREE.BufferAttribute(rim, 3));
  lip.setAttribute('normal', new THREE.BufferAttribute(out, 3));
  lip.setAttribute('color', new THREE.Float32BufferAttribute(lipTint, 3));
  lip.setAttribute('coat', new THREE.Float32BufferAttribute(Array.from({ length: (N + 1) * (M + 1) }, () => [0, .04]).flat(), 2));
  const holes = new THREE.Mesh(hole, inner), rims = new THREE.Mesh(lip, lips);
  holes.frustumCulled = rims.frustumCulled = false;
  root.add(holes, rims);
  let was = -1;
  const open = (k: number): void => {
    if (abs(k - was) < .002) return;
    was = k;
    // It tears in the middle first, and its edge is stone: no line of it is straight.
    const up = 1 + 27 * k, down = 1.4 + 32 * k, y0 = -110 - 10 * k, w = wide + 6 * k, e = 2.2 + .25 * k, tilt = .045 * (1 - .5 * k);
    const edge = (x: number, over: boolean): number => 4 * k * (lumps(x * .09 + (over ? 40 : 7), over ? 3 : 8) - .5);
    for (let i = 0; i <= N; i++) {
      const t = sin((i / N - .5) * PI), x = mid + w * t, round = max(0, 1 - abs(t) ** e) ** (1 / e), slant = (x - mid) * tilt, hi = up * round + edge(x, true) * round, lo = -down * round + edge(x, false) * round;
      for (let r = 0; r <= HOLE; r++) {
        const y = y0 + slant + hi + (lo - hi) * r / HOLE;
        at.set([x, y, faceAt(x, min(150, -y)) + 5.4], (i * (HOLE + 1) + r) * 3);
      }
    }
    // Round it, once about: over it from the left, and back under it. The lower lip is the heavier.
    for (let i = 0; i <= N; i++) {
      const a = PI - 2 * PI * i / N, cx = abs(cos(a)) ** (2 / e) * sign(cos(a)), cy = abs(sin(a)) ** (2 / e) * sign(sin(a)), over = cy > 0;
      const x = mid + (w + 1.5) * cx, y = y0 + (x - mid) * tilt + (over ? up + 1.4 : down + 1.6) * cy + edge(x, over) * abs(cy), thick = 1.7 + (3 + 2.6 * max(0, -cy) + 1.6 * (lumps(i * .45, 1) - .5)) * k;
      const nx = cx / w, ny = cy / (over ? up + 4 : down + 4), l = hypot(nx, ny) || 1;
      for (let j = 0; j <= M; j++) {
        const b = PI * 1.1 - PI * 1.2 * j / M, o = (i * (M + 1) + j) * 3, c1 = cos(b), s1 = sin(b);
        rim.set([x + nx / l * c1 * thick, y + ny / l * c1 * thick, faceAt(x, min(150, -y)) + 3.4 + 2.2 * k + s1 * thick], o);
        out.set([nx / l * c1, ny / l * c1, s1], o);
      }
    }
    for (const g of [hole, lip]) { g.getAttribute('position').needsUpdate = true; g.getAttribute('normal').needsUpdate = true; }
  };
  open(0);
  return { root, open };
}

/** What it does from moment to moment, out of what the fight says it does. */
type Moves = { readonly rise: number; readonly leans: number; readonly tips: number; readonly squash: number; readonly lids: number; readonly glares: number; readonly bows: number; readonly opens: number; readonly slack: number; readonly sprung: { readonly nth: number; readonly at: number } | null };
/** How long a chain takes to fly off, how long it strains before that, and how long it is on its way up after, in seconds. */
const OFF = { flies: .76, waits: .1, up: .26, rings: .5 } as const;
const PUSHES = 1.1, HITS = 1.05, GOES = 1.0;
/** Its mouth, once the last chain has flown: how long after that it begins to tear, how long it takes, and how long to shut again, in seconds. */
const TEARS = { after: .3, takes: .85, shuts: .24 } as const;
/** How far it has torn at `k` of that: the stone holds, gives, and goes a little too far. */
const tears = (k: number): number => (k <= 0 ? 0 : k >= 1 ? 1 : k < .3 ? .1 * step(0, .3, k) : .1 + .9 * (1 + 2.4 * ((k - .3) / .7 - 1) ** 3 + 1.4 * ((k - .3) / .7 - 1) ** 2));
function motionOf(): (time: number, it: Chains2317) => Moves {
  let last: number | null = null, off = 0, from = 0, to = 0, since = -10, sprung = -10, heaves: Chains2317['heaves'] = null, heaved = -10, went: number | null = null, came: number | null = null, roars = false, open = 0, parted = 0, turned = -10, strain = 0, bow = 0;
  return (time, it) => {
    const still = time === 0, dt = last === null || still ? 0 : min(.1, max(0, time - last));
    if (last === null || still) {
      [off, from, to] = [it.off, it.rise, it.rise];
      since = sprung = heaved = -10;
      heaves = it.heaves;
      roars = it.off >= it.of && it.heaves === null;
      open = parted = Number(roars);
      turned = -10;
      strain = Number(it.strains);
      bow = Number(it.bows);
      if (last === null && !still) came = time;
      if (still) came = null;
      went = it.goes ? (still ? -10 : time) : null;
    }
    last = still ? null : time;
    if (it.off !== off) {
      // Every chain gone: this once it opens its mouth, until it has pushed.
      if (it.off > off) { sprung = time; roars = it.off >= it.of; if (roars) [parted, turned] = [open, time]; }
      off = it.off;
    }
    const rose = (t: number): number => {
      const k = t - (sprung === since ? OFF.waits : 0);
      if (k <= 0) return from - 2.5 * sin(max(0, t) * 90) * Number(t > 0);
      const u = min(1, k / OFF.up), rings = k > OFF.up ? 5 * Math.exp(-(k - OFF.up) * 9) * sin((k - OFF.up) * 38) : 0;
      return from + (to - from) * u * u * (2.2 - 1.2 * u) + rings;
    };
    if (it.rise !== to) {
      from = rose(time - since);
      to = it.rise;
      since = time;
      if (sprung === time) sprung = since;
    }
    if (it.heaves !== heaves) {
      heaves = it.heaves;
      if (heaves !== null) { heaved = time; if (roars) [roars, parted, turned] = [false, open, time]; }
    }
    if (it.goes && went === null) went = time;
    if (!it.goes) went = null;
    open = roars ? parted + (1 - parted) * tears((time - turned - TEARS.after) / TEARS.takes) : parted * (1 - step(0, TEARS.shuts, time - turned));
    bow += (Number(it.bows) - bow) * min(1, dt * 5);
    strain += (Number(it.strains) - strain) * min(1, dt * 7);
    if (still) open = Number(roars);
    const t = time - since, h = still ? (heaves === null ? 9 : heaves === 'pushes' ? .42 * PUSHES : .45 * HITS) : time - heaved;
    const pushes = heaves !== 'pushes' || h > PUSHES ? 0 : step(.04, .3, h) * (1 - step(.68, PUSHES, h)), hits = heaves !== 'hits' || h > HITS ? 0 : step(0, .16, h) * (1 - step(.6, HITS, h));
    const comes = came === null ? 1 : min(1, (time - came) / .62), rises = 1 - (1 - comes) ** 3;
    const gone = went === null ? 0 : still ? 1 : min(1, (time - went) / GOES), shuts = went === null ? 0 : still ? 1 : step(0, .3, time - went), sinks = step(.22, 1, gone);
    const stops = t > OFF.up && t < 1 ? Math.exp(-(t - OFF.up) * 8) : 0;
    const rise = still ? to : rose(t);
    return {
      rise: (rise - 14 * pushes + 6 * hits + 2 * sin(time * 47) * pushes) * rises - (1 - rises) * 60 - sinks * (it.deep + 80 + rise),
      leans: .3 * strain * (1 + .1 * sin(time * 31) * strain) + pushes * (1 + .03 * sin(time * 60)) - .32 * hits,
      tips: .16 * sinks, squash: stops * sin(t * 30), lids: max(shuts, .0), glares: max(pushes, hits, .55 * strain), bows: bow, opens: open, slack: sinks,
      sprung: time - sprung < OFF.flies ? { nth: off - 1, at: (time - sprung) / OFF.flies } : null,
    };
  };
}
