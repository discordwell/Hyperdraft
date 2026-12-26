import * as THREE from 'three';
import { Piece, coat, gloss, sides } from './kit.ts';
import { BEHIND, CRUMB, HIGH, SPRUNG, WAY, type Chains2317, chainsNow } from './chains-now.ts';
import { ALONE, CORNER, IRON, LIMB, NAIL, STONE, anchorAt, postAt, rockOf, shard } from './big/scp_2317.ts';
import { Forge, coatOf, dice, forged } from './big/forge.ts';
import { CHAINED_COMES } from '../unlocks.ts';

// SCP-2317 in the cage (2026-12-24, after the painter's pictures of it): how it stands there, comes up, pushes, strikes and
// goes back down, and the chains that hold it. Its shapes are big/scp_2317.ts's.
//
// It is drawn by the measures of the page that has its locks (../chained.tsx): a unit is a desk's pixel there, across from
// the middle of the cage's rail and up from it. What is fixed to it (the posts, the chains down to the rail) is drawn here,
// and what is fixed to the cage (the locks, the slack under them) stands on the page, over the bars. The blow is a figure of its own (`makeFist`), which the stage draws over the cage (front.ts).

const { sin, cos, PI, min, max, abs, hypot } = Math;

/** A smooth random height, 0 to 1, over a plane. */
function lumps(x: number, y: number): number {
  const at = (i: number, j: number): number => { const s = sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b;
}
const step = (from: number, to: number, x: number): number => { const k = min(1, max(0, (x - from) / (to - from))); return k * k * (3 - 2 * k); };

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
/** Where the locks hang on the rail (../chained.tsx `APART`). */
const lockAt = (i: number): number => (i - 3) * 30;

export type Giant = {
  readonly root: THREE.Group;
  readonly animate: (time: number, attack: number, hit: number) => void | readonly [across: number, up: number];
};

/** Under what its head turns on its neck, down from its crown. */
const PIVOT = 150;
/** How many of its units a picture of it alone is wide and high. */
const SQUARE = 268;
/** What falls off its crown as a chain goes: clots of the dust that lay on it. */
const CLOTS = 34;

/**
 * It in its cage, as `now` says it stands there, its middle where the stage has a figure's and `HIGH` of its units its
 * height. Null for a picture of it alone (the book), out of any cage and with none of its chains: its head in the floor it broke.
 */
export function makeGiant(key: string, now: (() => Chains2317 | null) | null): Giant {
  const root = new THREE.Group(), all = new THREE.Group(), alone = now === null;
  root.name = key;
  root.add(all);
  const { it: rock, bones: { neck, head, jaw, eyes, floor } } = rockOf(all, alone);
  for (const bone of [neck, head]) bone.matrixAutoUpdate = false;

  // Its chains, down from the rings to the rail. They come up through the locks as it rises.
  const chains = new THREE.InstancedMesh(forged(linkShape(), IRON), rock.material, 7 * 34), clots = new THREE.InstancedMesh(forged(shard(dice(7), 5.4), 0), rock.material, CLOTS);
  chains.frustumCulled = clots.frustumCulled = false;
  all.add(chains);
  if (!alone) all.add(clots);

  // Under the floor it is not to be seen: this is drawn first, in no colour, and hides whatever of it is lower.
  const under = new THREE.Mesh(new THREE.PlaneGeometry(420, 700), new THREE.MeshBasicMaterial({ colorWrite: false }));
  under.renderOrder = -10;
  // And in the cage it stands in its own dark.
  const dim = new THREE.Mesh(shadeOf(), new THREE.MeshBasicMaterial({ color: 0x0a0306, vertexColors: true, transparent: true, depthWrite: false }));
  dim.renderOrder = 5;
  // The stage has a light behind each figure, which is before this one as it stands so far back: what is seen of it hides
  // that light again, in no colour, from just before it.
  if (!alone) {
    root.position.z = -BEHIND;
    const nearer = (BEHIND - LIGHT) * HIGH * WAY, veil = new THREE.MeshBasicMaterial({ colorWrite: false }), at = { value: all.matrixWorld }, flat = new THREE.SkinnedMesh(rock.mesh!.geometry, veil);
    veil.onBeforeCompile = shader => {
      shader.uniforms['all_'] = at;
      shader.vertexShader = `uniform mat4 all_;\n${shader.vertexShader}`.replace('#include <project_vertex>', `#include <project_vertex>
        mvPosition.z = (viewMatrix * all_ * vec4(0., 0., ${nearer.toFixed(1)}, 1.)).z;
        gl_Position = projectionMatrix * mvPosition;`);
    };
    veil.customProgramCacheKey = () => 'scp_2317 veil';
    flat.frustumCulled = false;
    flat.renderOrder = 1;
    all.add(flat);
    flat.bind(rock.mesh!.skeleton, new THREE.Matrix4());
    dim.position.z = nearer + 4;
    all.add(under, dim);
  }

  const link4 = new THREE.Matrix4(), turnZ = new THREE.Quaternion(), turnY = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), OUT = new THREE.Vector3(0, 0, 1), where = new THREE.Vector3(), size = new THREE.Vector3(), ring = new THREE.Vector3(), one = new THREE.Matrix4();
  const moves = motionOf();

  function animate(time: number): void | readonly [number, number] {
    const it = now === null ? RESTS : now();
    if (it === null) { all.visible = false; return GONE; }
    const m = moves(time, it);
    all.scale.setScalar(1 / (HIGH * WAY));
    all.position.set(0, -FOOT / WAY + it.deep / (HIGH * WAY), 0);
    // Alone it stands with the floor it broke where a figure has its feet.
    if (alone) { all.scale.setScalar(1 / SQUARE); all.position.set(.02, -.5 - (ALONE - 12) / SQUARE, 0); }
    all.visible = alone || m.rise > -it.deep - 60;
    const rise = alone ? 0 : m.rise;
    // Its neck comes up out of the floor, and its head turns on that; both are stone, and nothing of them gives.
    neck.matrix.makeRotationZ(-.1 * m.leans + .003 * sin(time * 1.1)).setPosition(m.leans * 46, rise - 3 * abs(m.squash), 0);
    head.matrix.copy(neck.matrix).multiply(one.makeRotationZ(-.17 * m.leans + .010 * sin(time * .8) + m.tips).setPosition(14 * m.leans, -PIVOT, 0)).multiply(one.makeRotationX(.3 * m.bows).setPosition(0, PIVOT + 1.2 * sin(time * 1.1), 46 * m.bows));
    // On its way up and down it is between the bars, and no wider than they are apart, till it is over the rail.
    if (!alone && rise < 40) head.matrix.multiply(one.makeScale(.8 + .2 * step(-5, 40, rise), 1, 1));
    neck.matrixWorldNeedsUpdate = head.matrixWorldNeedsUpdate = true;
    // Its jaw goes down from the corner of its mouth, and grinds as it pushes.
    jaw.rotation.z = .33 * m.opens + .012 * (m.leans + .7 * m.pushes) * sin(time * 37);
    jaw.position.set(CORNER[0] + 1.6 * (m.leans + .6 * m.pushes) * sin(time * 13), -CORNER[1], 20);
    for (const [k, { ball, lid, under: low }] of eyes.entries()) {
      const shut = max(m.lids, max(0, sin(time * .53 + 2)) ** 300), looks = (k === 0 ? -.72 : -.55) + .10 * sin(time * .21) - .25 * m.glares;
      if (k === 0) for (const part of [ball, lid, low]) part.scale.setScalar(.84);
      ball.rotation.set(.05 + .28 * m.bows - .10 * m.opens, looks, 0);
      lid.rotation.set(-.30 + .42 * shut - .22 * m.glares - .3 * m.opens + .2 * m.bows + .05 * sin(time * .31), k === 0 ? -.35 : 0, k === 0 ? .08 : -.08);
      low.rotation.set(.20 - .26 * shut + .10 * m.glares + .2 * m.opens, k === 0 ? -.35 : 0, 0);
    }
    floor.position.y = alone ? 0 : -it.deep;
    floor.visible = alone || it.deep > 0;
    under.position.set(0, -it.deep - 350, 110);
    dim.scale.set(1, it.deep, 1);
    dim.visible = it.deep > 0;
    // The chains.
    let n = 0;
    // Its links are before its brow, bowed too.
    const before = 90 + 92 * m.bows;
    const put = (x: number, y: number, z: number, angle: number, edge: boolean, big = 1): void => {
      if (n >= chains.instanceMatrix.count) return;
      turnZ.setFromAxisAngle(OUT, angle);
      turnY.setFromAxisAngle(UP, edge ? 1.25 : .28);
      link4.compose(where.set(x, y, z), turnZ.multiply(turnY), size.setScalar(max(.001, big)));
      chains.setMatrixAt(n++, link4);
    };
    for (let i = 0; i < 7; i++) {
      const [px, py] = postAt(i);
      ring.set(px, py + 6.5, 0).applyMatrix4(head.matrix);
      if (alone) {
        const [ax, ay] = anchorAt(i), dx = ax - ring.x, dy = ay + 9 - ring.y, long = hypot(dx, dy), hangs = Math.atan2(dx, -dy);
        for (let s = LINK.apart * .5, j = 0; s < (i === 0 ? long * .17 : long); s += LINK.apart, j++) put(ring.x + dx * s / long, ring.y + dy * s / long, before + 8 * s / long, hangs, j % 2 === 1);
        // What came off the first of them lies on the floor.
        if (i === 0) for (const [x, y, turned] of [[-136, 3, 1.5], [-127, 1, 1.9], [-117, 4, 1.2], [-141, 15, .5]] as const) put(x, ALONE + y, 112, turned, turned > 1.4);
        continue;
      }
      const nth = SPRUNG.indexOf(i), off = nth < it.off, flown = m.sprung?.nth === nth ? m.sprung.at : off ? 1 : 0;
      if (off && flown >= 1) {
        // What is left of it hangs from its ring.
        const [torn, sways] = [3 + (i * 5) % 4, .10 * sin(time * 1.3 + i * 2) + .5 * m.leans];
        for (let j = 0, x = ring.x, y = ring.y; j < torn; j++) { put(x, y, before - 2, sways * (j / torn), j % 2 === 1); x += sin(sways * (j / torn)) * LINK.apart; y -= LINK.apart; }
        continue;
      }
      const tx = lockAt(i), ty = 3, long = hypot(tx - ring.x, ty - ring.y), hangs = Math.atan2(tx - ring.x, ring.y - ty);
      if (ring.y < ty) continue;
      if (!off) {
        const loose = m.slack * 9;
        for (let s = LINK.apart * .5, j = 0; s < long; s += LINK.apart, j++) {
          const k = s / long, bow = loose * sin(k * PI) * (i < 3 ? -1 : 1);
          put(ring.x + (tx - ring.x) * k + bow + (.44 * (1 - m.pushes) * sin(time * 2 + i) + (1.3 * m.leans + .5 * m.pushes) * sin(time * 90 + i)) * sin(k * PI), ring.y + (ty - ring.y) * k, before, hangs, j % 2 === 1);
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
    if (alone) return;
    // The dust that lay on its crown comes down as it is torn up by a hand's breadth.
    const { sprung } = m, t = sprung === null ? 9 : sprung.at * OFF.flies;
    clots.visible = sprung !== null || m.pushed !== null;
    if (sprung !== null) {
      const [px] = postAt(SPRUNG[min(6, max(0, sprung.nth))]!);
      for (let k = 0; k < CLOTS; k++) {
        const [a, b, c] = [lumps(k * 3.7, 1.5), lumps(k * 5.3, 7.5), lumps(k * 2.9, 11.5)], late = .06 + .22 * b, u = max(0, t - late), x = px + (a - .5) * (120 + 60 * c), big = (.35 + 1.1 * c * c) * Number(u > 0) * (1 - step(.42, .66, t));
        ring.set(x + (a - .5) * 60 * u, 4 - 12 * c + 50 * b * u - 520 * u * u, 74 + 14 * c).applyMatrix4(head.matrix);
        link4.compose(ring, turnZ.setFromAxisAngle(OUT, a * 6 + u * 9 * (b - .5)), size.setScalar(max(.001, big)));
        clots.setMatrixAt(k, link4);
      }
      clots.instanceMatrix.needsUpdate = true;
    } else if (m.pushed !== null) {
      // And as it pushes, dust and small stones run off the edge of its crown and fall past its face.
      for (let k = 0; k < CLOTS; k++) {
        const [a, b, c] = [lumps(k * 4.1, 2.5), lumps(k * 6.7, 3.5), lumps(k * 2.3, 9.5)], u = max(0, m.pushed - .12 - .95 * b), side = -1 + 2 * ((k + .5) / CLOTS), big = (.22 + .8 * c ** 3) * Number(u > 0) * (1 - step(.55, .8, u));
        ring.set(side * 118 + 10 * (a - .5) + 26 * (a - .5) * u, 1 - 9 * a - 330 * u * u, 70 * Math.sqrt(1 - .8 * side * side) + 6 + 30 * u).applyMatrix4(head.matrix);
        link4.compose(ring, turnZ.setFromAxisAngle(OUT, a * 6 + u * 11 * (b - .5)), size.setScalar(max(.001, big)));
        clots.setMatrixAt(k, link4);
      }
      clots.instanceMatrix.needsUpdate = true;
    }
    // The light behind it goes down with it.
    if (!all.visible) return GONE;
    if (m.rise < 0) return [0, m.rise / HIGH];
  }
  animate(0);
  return { root, animate };
}

/** Flesh of the same rock: a limb through its points, each with how thick it is there. */
export function limb(open: boolean, ...line: readonly (readonly [x: number, y: number, z: number, thick: number])[]): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(line.map(([x, y, z]) => new THREE.Vector3(x, y, z)), false, 'centripetal'), n = line.length * 9, around = 22, g = new THREE.TubeGeometry(curve, n, 1, around), at = g.getAttribute('position');
  for (let i = 0; i <= n; i++) {
    const u = i / n, middle = curve.getPointAt(u), t = curve.getUtoTmapping(u, 0) * (line.length - 1), k = min(line.length - 2, Math.floor(t)), thick = line[k]![3] + (line[k + 1]![3] - line[k]![3]) * step(0, 1, t - k);
    // Round where it begins and at its end.
    const last = line.at(-1)![3], first = line[0]![3] * .7, long = curve.getLength(), left = (1 - u) * long, come = u * long;
    const blunt = (!open && left < last ? Math.sqrt(max(0, 1 - (1 - left / last) ** 2)) : 1) * (come < first ? Math.sqrt(max(0, 1 - (1 - come / first) ** 2)) : 1);
    for (let j = 0; j <= around; j++) {
      const o = i * (around + 1) + j, lump = 1 + .10 * (lumps(u * 11 + line[0]![0], abs(j - around / 2) * .9) - .5);
      at.setXYZ(o, middle.x + (at.getX(o) - middle.x) * thick * blunt * lump, middle.y + (at.getY(o) - middle.y) * thick * blunt * lump, middle.z + (at.getZ(o) - middle.z) * thick * blunt * lump);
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
  g.deleteAttribute('uv');
  return g;
}

/** Where its arm comes out between two bars, across from the middle of the rail and up from it, and where its hand is by then. */
const OUT_AT = [-62, -86] as const, REACHES = 238;

/**
 * Its blow: one huge hand of the same rock out between two bars it has bent. It is a figure of its own, no bigger than a crumb while
 * nothing strikes, so that the stage draws it over the cage, on the page's own canvas (front.ts), and its body behind it.
 */
export function makeFist(key: string, now: () => Chains2317 | null = chainsNow): Giant {
  const root = new THREE.Group(), all = new THREE.Group(), fine = gloss();
  root.name = key;
  root.add(all);
  const it = new Forge(all, 'scp_2317 hand', 0, STONE), arm = it.bone(), hand = it.bone();
  it.stands();
  if (it.first) {
    const flesh = (...line: readonly (readonly [number, number, number, number])[]): void => it.put(hand, LIMB, 0xffffff, limb(false, ...line));
    it.put(arm, LIMB, 0xffffff, limb(true, [4, 0, 0, 36], [-34, 0, 0, 33], [-70, 0, 0, 30], [-100, 0, 0, 32]), { tint: x => .10 + .90 * step(-10, -52, x) });
    // The back of it, its wrist in folds, three fingers and a thumb, all hanging down over whoever is under it; at each joint it is thicker.
    flesh([26, -2, 0, 31], [4, 4, 2, 35], [-24, 7, 8, 41], [-50, 5, 12, 40], [-74, -2, 14, 30]);
    flesh([14, 0, 4, 35], [6, 3, 4, 38.5], [-2, 5, 4, 38.5], [-9, 6, 4, 34]);
    flesh([-52, 13, -6, 19], [-74, 17, -7, 19], [-88, 17, -6, 23], [-104, 9, -2, 19.5], [-120, -4, 5, 22], [-132, -30, 11, 18], [-136, -50, 14, 17]);
    flesh([-46, 14, 20, 20], [-66, 17, 30, 20], [-79, 15, 38, 24], [-92, 4, 43, 20], [-102, -16, 48, 23], [-108, -44, 51, 19], [-110, -65, 52, 18]);
    flesh([-26, 12, 32, 20], [-38, 14, 48, 20], [-47, 11, 58, 24], [-56, -4, 65, 20], [-61, -26, 69, 23], [-63, -54, 71, 19], [-62, -75, 72, 18]);
    flesh([-4, 0, 26, 20], [6, -4, 44, 20], [11, -10, 54, 23], [13, -30, 66, 19.5], [7, -50, 71, 20], [1, -66, 74, 17.5]);
    for (const [x, y, z, lean] of [[-133, -33, 14, -.32], [-107, -47, 52, -.16], [-62, -57, 72, -.03], [4, -48, 74, .34]] as const) it.put(hand, NAIL, 0xffffff, slab().rotateZ(lean).translate(x - 1.5, y + 1, z + 16));
  }
  it.finish(40);
  const bars = new Piece();
  all.add(bars);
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
export const slab = (): THREE.BufferGeometry => {
  const g = new THREE.SphereGeometry(1, 28, 16), at = g.getAttribute('position');
  for (let i = 0; i < at.count; i++) { const x = at.getX(i), y = at.getY(i), r = hypot(x, y), a = Math.atan2(y, x), k = 1 / (abs(cos(a)) ** 4 + abs(sin(a)) ** 4) ** .25; if (r > 0) at.setXY(i, x * k, y * k); }
  g.computeVertexNormals();
  return g.scale(11.4, 11, 6);
};
const STEEL = coat(0xb7d4df, .3, .1);

/** How far behind a figure the light behind it is, and a little less (the shell's cinema/scene.tsx `halo`). */
const LIGHT = .5;

/** Where one that is gone has its light and its shadow, out of the picture: the stage keeps who leaves it a moment longer. */
export const GONE = [-9, 0] as const;

/** How far under a figure's middle the stage has its feet, in its height (the shell's cinema/stage.tsx `MIDDLE`). */
const FOOT = .53;

/** As it comes in: on all its chains. */
const RESTS: Chains2317 = { off: 0, of: 7, rise: 93, deep: 207, low: 207, strains: false, bows: false, heaves: null, goes: false, comes: false };

/** The dark in the cage: deepest at its foot and at its sides, and none at the rail. */
function shadeOf(): THREE.BufferGeometry {
  const g = new THREE.PlaneGeometry(250, 1, 12, 8).translate(0, -.5, 0), at = g.getAttribute('position'), tint: number[] = [];
  for (let i = 0; i < at.count; i++) { const down = -at.getY(i), side = abs(at.getX(i)) / 125; tint.push(1, 1, 1, min(.9, .26 * step(0, .12, down) + .22 * down + .26 * side ** 3)); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(tint, 4));
  return g;
}

/** What it does from moment to moment, out of what the fight says it does. */
type Moves = { readonly rise: number; readonly leans: number; readonly tips: number; readonly squash: number; readonly lids: number; readonly glares: number; readonly bows: number; readonly opens: number; readonly slack: number; /** How far it is up against its chains, 0 to 1, and for how long it has pushed, in seconds. */ readonly pushes: number; readonly pushed: number | null; readonly sprung: { readonly nth: number; readonly at: number } | null };
/** How long a chain takes to fly off, how long it strains before that, and how long it is on its way up after, in seconds. */
const OFF = { flies: .76, waits: .1, up: .26, rings: .5 } as const;
/** It pushes as slowly as the ground does: up by so many of its units over most of a second, held there, and back (the painter's words: "it only pushes, upwards, slowly"). */
const PUSHES = 1.35, UP_BY = 19, HITS = 1.05, GOES = 1.0;
/** Its mouth, once the last chain has flown: how long after that it begins to tear, how long it takes, and how long to shut again, in seconds. */
const TEARS = { after: .3, takes: .85, shuts: .24 } as const;
/** How far it has torn at `k` of that: the stone holds, gives, and goes a little too far. */
const tears = (k: number): number => (k <= 0 ? 0 : k >= 1 ? 1 : k < .3 ? .1 * step(0, .3, k) : .1 + .9 * (1 + 2.4 * ((k - .3) / .7 - 1) ** 3 + 1.4 * ((k - .3) / .7 - 1) ** 2));
function motionOf(): (time: number, it: Chains2317) => Moves {
  let last: number | null = null, off = 0, from = 0, to = 0, since = -10, sprung = -10, heaves: Chains2317['heaves'] = null, heaved = -10, went: number | null = null, came: number | null = null, under = 60, roars = false, open = 0, parted = 0, turned = -10, strain = 0, bow = 0;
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
      if (last === null && !still) [came, under] = it.comes ? [time + CHAINED_COMES.after / 1000, it.deep + 80] : [time, 60];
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
    const pushes = heaves !== 'pushes' || h > PUSHES ? 0 : step(0, .82, h) * (1 - step(1.02, PUSHES, h)), hits = heaves !== 'hits' || h > HITS ? 0 : step(0, .16, h) * (1 - step(.6, HITS, h));
    const comes = came === null ? 1 : min(1, max(0, time - came) / .62), rises = 1 - (1 - comes) ** 3;
    const gone = went === null ? 0 : still ? 1 : min(1, (time - went) / GOES), shuts = went === null ? 0 : still ? 1 : step(0, .3, time - went), sinks = step(.22, 1, gone);
    const stops = t > OFF.up && t < 1 ? Math.exp(-(t - OFF.up) * 8) : 0;
    const rise = still ? to : rose(t);
    return {
      rise: (rise + (UP_BY + .9 * sin(time * 47) + .6 * sin(time * 31)) * pushes + 6 * hits) * rises - (1 - rises) * under - sinks * (it.deep + 80 + rise),
      leans: .3 * strain * (1 + .1 * sin(time * 31) * strain) - .32 * hits,
      tips: .16 * sinks, squash: stops * sin(t * 30), lids: max(shuts, .0), glares: max(pushes, hits, .55 * strain), bows: bow, opens: open, slack: sinks, pushes, pushed: heaves === 'pushes' && h < PUSHES + .5 ? h : null,
      sprung: time - sprung < OFF.flies ? { nth: off - 1, at: (time - sprung) / OFF.flies } : null,
    };
  };
}
