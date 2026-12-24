import * as THREE from 'three';
import type { Kit, Piece, Point } from './kit.ts';
import { coat, sides } from './kit.ts';
import { cloth, lit } from './man.ts';

// A grown person's bare face (2026-12-24), for the few of them who show one: a skull with a brow, a nose, cheeks and a jaw,
// cut out of one skin, small eyes in their sockets, and no cartoon in it. It is as large as a head is, a seventh and a half
// of him, so what says who he is is said large: his hair, his glasses, how lean he is.
const { sin, cos, abs, max, min, exp, PI } = Math;
const bump = (x: number, wide: number): number => exp(-((x / wide) ** 2));
const smooth = (x: number, from: number, to: number): number => { const u = min(1, max(0, (x - from) / (to - from))); return u * u * (3 - 2 * u); };

/** What a face is like: its skin, how lean, how heavy its jaw, how long its nose and how crooked, the shadow of a beard and of shaved hair, 0 to 1. */
export type Looks = { readonly skin: number; readonly lean?: number; readonly jaw?: number; readonly nose?: number; readonly broken?: number; readonly beard?: number; readonly shaved?: number; readonly old?: number; readonly brows?: number; readonly iris?: number; readonly wide?: number; readonly stern?: number };
export const SKINS = { pale: coat(0xe7bb9c, -.25, .05), warm: coat(0xc98f68, -.25, .05), brown: coat(0x8a5a3c, -.25, .05), dark: coat(0x5e3c2a, -.25, .06), grey: coat(0xd3b7a5, -.25, .05) } as const;

/** Shapes a head on a piece whose origin is the top of the neck. Its eyes shut while he sleeps, and its mouth opens as he takes fright. Returns how to say how much. */
export function face(kit: Kit, head: Piece, looks: Looks): (fright: number, time: number) => void {
  const { skin, lean = .3, jaw = .5, nose = .5, broken = 0, beard = 0, shaved = 0, old = 0, brows = 0x2e2620, iris = 0x33424f, wide = 1, stern = .8 } = looks;
  const round = 72, rows = 60, points: number[] = [], tints: number[] = [], index: number[] = [];
  for (let r = 0; r <= rows; r++) for (let k = 0; k < round; k++) {
    // Closer together over his face than behind it.
    const u = k / round * 2 * PI, a = u + .42 * sin(2 * (u - PI / 2)) * .5, t = r / rows * PI, front = sin(a), s = sin(t) ** (t < PI / 2 ? .68 : .92);
    let x = cos(a) * s * 4.35 * wide, y = 6.7 + 6.75 * cos(t), z = .1 + front * s * (front > 0 ? 5 : 5.5);
    const f = smooth(front, .1, .75), low = smooth(5.4 - y, 0, 5.2);
    x *= 1 - (.3 - .12 * jaw) * low * (.5 + .5 * f) - .05 * smooth(y, 8.5, 12);
    if (z < 0) { y += low * 1.5; z *= 1 - .28 * low; }
    // His face is flatter than a ball, and his jaw comes forward at the chin.
    z -= f * .5 * bump(x, 3.4) * smooth(y, 3, 6);
    z += f * (.95 * bump(x, 1.7) * bump(y - .9, 1.2) * (.6 + .6 * jaw) + .5 * low * bump(x, 2.4));
    let out = .5 * bump(y - 8.5, .75) * (.5 + .5 * bump(abs(x) - 1.6, 1.5));
    out -= .95 * bump(abs(x) - 1.72, 1.05) * bump(y - 7.1, .85) - .15 * lean;
    out += (.34 + .3 * lean) * bump(abs(x) - 2.95, .95) * bump(y - 5.6, .8);
    out -= (.7 * lean + .3 * old) * bump(abs(x) - 2.5, .9) * bump(y - 3.3, 1.2);
    const off = x - broken * .5 * bump(y - 6.4, 1.1), ridge = y > 8.4 || y < 3.7 ? 0 : smooth(8.4 - y, 0, 4.1) ** .8;
    out += (1.35 + .9 * nose) * ridge * bump(off, .52 + .32 * ridge) * smooth(y, 3.75, 4.35) + .32 * bump(abs(off) - .85, .4) * bump(y - 4.5, .5);
    out += .42 * bump(x, 1.35) * (bump(y - 3.05, .32) + bump(y - 2.25, .36)) - .3 * bump(x, 1.5) * bump(y - 2.66, .13);
    out -= .28 * bump(abs(x) - (1.5 + .55 * (4.4 - y)), .28) * smooth(y, 1.8, 2.6) * smooth(4.9 - y, 0, .8) * (.35 + old);
    out -= .3 * old * bump(((y - 10.2) % .95) / .95 - .5, .16) * smooth(y, 9.3, 9.8) * smooth(12 - y, 0, 1) * f;
    z += out * f;
    points.push(x, y, z);
    // Red at the lips, dark in the sockets, and the shadow of a beard or of hair that is shaved.
    const lips = f * bump(x, 1.35) * bump(y - 2.65, .55), socket = f * bump(abs(x) - 1.72, 1.15) * bump(y - 7.15, .8), chin = beard * smooth(4.7 - y, 0, 1.4) * smooth(front, -.35, .25) * (1 - .8 * lips), crown = shaved * max(smooth(y, 9.7, 11), smooth(-front, -.15, .1) * smooth(y, 5.2, 6.4));
    const shade = 1 - .4 * socket - .36 * chin - .42 * crown;
    tints.push(shade * (1 - .1 * lips), shade * (1 - .34 * lips), shade * (1 - .3 * lips + .05 * chin));
  }
  for (let r = 0; r < rows; r++) for (let k = 0; k < round; k++) { const a = r * round + k, b = r * round + (k + 1) % round, c = a + round, d = b + round; index.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry();
  g.setIndex(index);
  g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(tints, 3));
  g.computeVertexNormals();
  head.shape(skin, g, 0, 0, 0);
  // His neck, and his ears.
  head.shape(skin, new THREE.CylinderGeometry(2.9, 3.2, 6, 20).rotateX(.18), 0, 0, -1);
  for (const side of sides) {
    head.ball(skin, side * 4.25 * wide, 6.5, -.5, .55, 1.75, 1.15, side * -.12);
    head.shape(skin, new THREE.TorusGeometry(1.05, .34, 7, 16).scale(1, 1.45, 1).rotateY(side * (PI / 2 - .5)), side * 4.6 * wide, 6.6, -.75);
  }
  const at = (x: number): Point => [x, 7.12, 3.62];
  const eyes = kit.joint(head), shut = kit.joint(head), brow = kit.joint(head), white = coat(0xe9e6dc, 0, .1), dark = coat(iris, .1, .02), lash = cloth(0x1d1714), pit = cloth(0x2a0f10);
  for (const side of sides) {
    const [x, y, z] = at(side * 1.72 * wide);
    eyes.ball(white, x, y, z, .92, .56, .62);
    eyes.ball(dark, x, y, z + .42, .42, .46, .24);
    eyes.cord(lash, .13, [x - .95, y + .12, z + .3], [x, y + .56, z + .62], [x + .95, y + .12, z + .3]);
    shut.ball(skin, x, y, z + .06, 1, .66, .66);
    shut.cord(lash, .13, [x - .85, y - .1, z + .4], [x, y - .34, z + .7], [x + .85, y - .1, z + .4]);
    brow.cord(cloth(brows), .3, [x - side * 1.1, y + .92 + .3 * (1 - stern), z + .9], [x + side * .1, y + 1.28, z + 1], [x + side * 1.4, y + 1.02, z + .2]);
  }
  kit.lids(eyes, shut);
  const mouth = kit.joint(head, 0, 2.55, 4.6);
  mouth.ball(pit, 0, 0, 0, 1.15, 1, .5);
  return fright => {
    brow.position.y = .5 * fright;
    mouth.scale.set(1 - .15 * fright, max(.02, fright), 1);
    mouth.visible = fright > .05;
  };
}

/** Hair on a head, cut short: `thick` as it stands off it, `brow` how low its line is over his face (1 low, 0 thin and high), `parted` to one side. */
export function crop(head: Piece, color: number, { thick = .5, brow = .7, wide = 1, parted = 0, ears = .3 }: { thick?: number; brow?: number; wide?: number; parted?: number; ears?: number } = {}): void {
  const round = 80, rows = 26, points: number[] = [], tints: number[] = [], index: number[] = [];
  for (let r = 0; r <= rows + 1; r++) for (let k = 0; k < round; k++) {
    const a = k / round * 2 * PI, f = sin(a), lies = min(r, rows) / rows;
    // Its line: over his brow, down before the ear, round it, and to the nape.
    const rim = f > -.06 ? .86 + .2 * brow + (.34 - .1 * brow) * smooth(1 - f, .12, .5) * (1 - .25 * (1 - brow) * bump(f - .66, .16)) + .2 * smooth(1 - f, .6, .95) + .22 * ears * bump(f - .1, .1) + .018 * sin(a * 23) : 1.36 + .9 * smooth(-f, .06, .8);
    const t = lies * rim, s = sin(t) ** .68, strand = .5 + .5 * sin(a * 31 + 5 * lies + parted * 9 * cos(t)), out = (r > rows ? -.25 : 1) * thick * (.72 + .28 * strand + .5 * bump(lies, .5) * (f > 0 ? 1 : .5)) * (1 - .7 * smooth(lies, .86, 1));
    points.push(cos(a) * s * (4.35 * wide + out), 6.7 + (6.75 + out) * cos(t), .1 + f * s * ((f > 0 ? 4.75 : 5.5) + out));
    const tint = .72 + .4 * strand; tints.push(tint, tint, tint);
  }
  for (let r = 0; r <= rows; r++) for (let k = 0; k < round; k++) { const a = r * round + k, b = r * round + (k + 1) % round, c = a + round, d = b + round; index.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry();
  g.setIndex(index);
  g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(tints, 3));
  g.computeVertexNormals();
  head.shape(cloth(color), g, 0, 0, 0);
}

/** A pair of glasses: thin steel, round or square, one glass `cracked`. */
export function glasses(head: Piece, color: number, { size = 1.45, cracked = false, wide = 1 } = {}): void {
  const frame = coat(color, .4, .06), pane = coat(0xbfd9e2, .1, .3), crack = lit(0xffffff, .5);
  for (const side of sides) {
    head.shape(frame, new THREE.TorusGeometry(size, .17, 6, 22).scale(1.08, .92, 1), side * 1.85 * wide, 7, 5.15);
    head.cord(frame, .16, [side * (1.85 * wide + size), 7.3, 5.1], [side * 4.5 * wide, 7.5, 2.4], [side * 4.6 * wide, 7.1, -.8]);
    head.shape(pane, new THREE.CircleGeometry(size * .92, 18).scale(1.08, .92, 1), side * 1.85 * wide, 7, 5.1);
  }
  head.cord(frame, .17, [-.55, 7.4, 5.5], [0, 7.6, 5.7], [.55, 7.4, 5.5]);
  if (cracked) for (const [dx, dy] of [[1.2, .9], [-1.1, .7], [.4, -1.3], [-.9, -.8]] as const) head.cord(crack, .07, [1.85, 7, 5.2], [1.85 + dx * .5, 7 + dy * .7, 5.2], [1.85 + dx, 7 + dy, 5.2]);
}
