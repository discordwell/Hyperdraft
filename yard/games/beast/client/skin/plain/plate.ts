import * as THREE from "three";
import { HIGH, WIDE } from "../paint.ts";
import type { Set as OfPicture } from "../set.ts";
import { inPlain, LAMP_FROM } from "../body/lamp.ts";

// What the graphics card makes of a card's shot (stills.ts `draw`), worked out here where there is none (cards.ts, the
// wiki's build): the same figures by the same lamps, each pixel lit as the cast's coat is (kit.ts `gloss` over three's
// standard material) or in its shape's two colours (set.ts `shadeOf`).

/** Samples to a pixel, each way. */
const FINE = 2;
const W = WIDE * FINE, H = HIGH * FINE;
/** What is known of the nearest surface at a sample: where it is, which way it faces, its colour, and its metal and glow. */
const KNOWN = 11;

const { PI, max, min } = Math;
type Rgb = [number, number, number];
/** `chin`: his own body, on which what is nearly white under that height is a shoe. */
type Shaded = { readonly dark: THREE.Color; readonly lit: THREE.Color; readonly chin: number | null } | null;

/** The picture of what stands in `set` from `eye`, as a plate is read back: rows from the bottom, the share of the edge's clear in its colours. */
export function plateOf({ scene, lamps }: OfPicture, eye: THREE.Camera): Uint8Array<ArrayBuffer> {
  scene.updateMatrixWorld(true);
  eye.updateMatrixWorld(true);
  const known = new Float32Array(W * H * KNOWN), near = new Float32Array(W * H).fill(Infinity), whose = new Uint16Array(W * H), shades: Shaded[] = [];
  const through = new THREE.Matrix4().multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse);
  scene.traverseVisible((node) => {
    if (!(node instanceof THREE.Mesh) || node.geometry.getAttribute("coat") === undefined) return;
    // His body out of the file has its shade and how high his chin is by a call of its own (body/surface.ts).
    const { shade, chin } = (node.material as THREE.Material).userData as { readonly shade?: readonly [number, number] | null; readonly chin?: () => number };
    shades.push(shade === undefined || shade === null ? null : { dark: new THREE.Color(shade[0]), lit: new THREE.Color(shade[1]), chin: chin?.() ?? null });
    stand(node, through, known, near, whose, shades.length - 1);
  });
  const lit = litBy(lamps, eye), out = new Uint8Array(WIDE * HIGH * 4);
  for (let y = 0; y < HIGH; y++)
    for (let x = 0; x < WIDE; x++) {
      const sum: Rgb = [0, 0, 0];
      let seen = 0;
      for (let k = 0; k < FINE * FINE; k++) {
        const at = (y * FINE + (k % FINE)) * W + x * FINE + Math.floor(k / FINE);
        if (near[at] === Infinity) continue;
        seen++;
        const shade = shades[whose[at]!]!, one = shade === null ? lit(known, at * KNOWN) : inTwo(shade, known, at * KNOWN);
        for (let n = 0; n < 3; n++) sum[n]! += min(1, one[n]!);
      }
      out.set([...sum.map((v) => 255 * shown(v / FINE ** 2)), (255 * seen) / FINE ** 2], 4 * ((HIGH - 1 - y) * WIDE + x));
    }
  return out;
}

/** A share of light as a screen is told it. */
const shown = (v: number): number => (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055);

/** Puts a mesh's sides that face the eye on the plate, where nothing nearer is. */
function stand(mesh: THREE.Mesh, through: THREE.Matrix4, known: Float32Array, near: Float32Array, whose: Uint16Array, name: number): void {
  const { attributes, index } = mesh.geometry, bent = mesh instanceof THREE.SkinnedMesh ? bends(mesh) : null, count = attributes["position"]!.count, clip = new THREE.Vector4(), at = new THREE.Vector3(), way = new THREE.Vector3(), turn = new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld);
  // A corner: where it is seen (x, y, z, w), then what is known there.
  const corners = Array.from({ length: count }, (_, k): number[] => {
    at.fromBufferAttribute(attributes["position"]!, k);
    way.fromBufferAttribute(attributes["normal"]!, k);
    bent?.(k, at, way);
    at.applyMatrix4(mesh.matrixWorld);
    way.applyMatrix3(turn).normalize();
    clip.set(at.x, at.y, at.z, 1).applyMatrix4(through);
    const own = (name: string, n: number): number => attributes[name]!.getComponent(k, n);
    return [clip.x, clip.y, clip.z, clip.w, at.x, at.y, at.z, way.x, way.y, way.z, own("color", 0), own("color", 1), own("color", 2), own("coat", 0), own("coat", 1)];
  });
  // One hung mirrored, as what he holds in his far hand is, has its corners the other way round.
  const round = mesh.matrixWorld.determinant() < 0 ? [2, 1, 0] : [0, 1, 2];
  for (let k = 0; k < index!.count; k += 3) {
    const side = before(round.map((n) => corners[index!.getX(k + n)]!));
    for (let n = 1; n + 1 < side.length; n++) fill(side[0]!, side[n]!, side[n + 1]!, known, near, whose, name);
  }
}

/** Puts a corner of a mesh with bones, and the way it faces, where they have it now. */
function bends(mesh: THREE.SkinnedMesh): (k: number, at: THREE.Vector3, way: THREE.Vector3) => void {
  const { skinIndex, skinWeight } = mesh.geometry.attributes, { bones, boneInverses } = mesh.skeleton, sum = new THREE.Matrix4(), of = bones.map((bone, i) => new THREE.Matrix4().copy(mesh.bindMatrixInverse).multiply(bone.matrixWorld).multiply(boneInverses[i]!).multiply(mesh.bindMatrix));
  return (k, at, way) => {
    sum.elements.fill(0);
    for (let n = 0; n < 4; n++) {
      const much = skinWeight!.getComponent(k, n);
      if (much !== 0) of[skinIndex!.getComponent(k, n)]!.elements.forEach((v, i) => { sum.elements[i]! += much * v; });
    }
    at.applyMatrix4(sum);
    way.transformDirection(sum);
  };
}

/** What of a side lies before the eye. */
function before(side: number[][]): number[][] {
  const far = (c: number[]): number => c[2]! + c[3]! - 1e-5;
  if (side.every((c) => far(c) >= 0)) return side;
  return side.flatMap((a, k) => {
    const b = side[(k + 1) % side.length]!, from = far(a), to = far(b), cut = from / (from - to);
    return [...(from >= 0 ? [a] : []), ...(from >= 0 !== to >= 0 ? [a.map((v, n) => v + (b[n]! - v) * cut)] : [])];
  });
}

function fill(a: number[], b: number[], c: number[], known: Float32Array, near: Float32Array, whose: Uint16Array, name: number): void {
  const across = (p: number[]): number => ((p[0]! / p[3]! + 1) / 2) * W, down = (p: number[]): number => ((1 - p[1]! / p[3]!) / 2) * H;
  const ax = across(a), ay = down(a), bx = across(b), by = down(b), cx = across(c), cy = down(c), size = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
  // Its back is to us, or it is seen from its edge.
  if (size > -1e-9) return;
  const right = min(W - 1, Math.ceil(max(ax, bx, cx))), foot = min(H - 1, Math.ceil(max(ay, by, cy)));
  for (let y = max(0, Math.floor(min(ay, by, cy))); y <= foot; y++)
    for (let x = max(0, Math.floor(min(ax, bx, cx))); x <= right; x++) {
      const px = x + .5, py = y + .5, u = ((bx - px) * (cy - py) - (cx - px) * (by - py)) / size, v = ((cx - px) * (ay - py) - (ax - px) * (cy - py)) / size, w = 1 - u - v;
      if (u < 0 || v < 0 || w < 0) continue;
      const deep = (u * a[2]!) / a[3]! + (v * b[2]!) / b[3]! + (w * c[2]!) / c[3]!, at = y * W + x;
      if (deep >= near[at]!) continue;
      near[at] = deep;
      whose[at] = name;
      const ua = u / a[3]!, vb = v / b[3]!, wc = w / c[3]!, all = ua + vb + wc;
      for (let n = 0; n < KNOWN; n++) known[at * KNOWN + n] = (ua * a[n + 4]! + vb * b[n + 4]! + wc * c[n + 4]!) / all;
    }
}

/** A shape's two colours, by how nearly white it is there. */
function inTwo({ dark, lit, chin }: NonNullable<Shaded>, known: Float32Array, k: number): Rgb {
  const r = known[k + 6]!, g = known[k + 7]!, b = known[k + 8]!, share = chin === null ? THREE.MathUtils.smoothstep(min(r, g, b), .45, .52) : known[k + 1]! < chin ? 0 : THREE.MathUtils.smoothstep(min(r, g, b), .34, .5);
  // A little of its own is left in a drawn thing (set.ts `shadeOf`), and nothing in him (../body/surface.ts).
  const left = chin === null ? .07 : 0, mixed = (from: number, own: number, to: number): number => from + left * own + (to - from - left * own) * share;
  return [mixed(dark.r, r, lit.r), mixed(dark.g, g, lit.g), mixed(dark.b, b, lit.b)];
}

/** How the lamps light a point of the cast as `eye` sees it. */
function litBy({ sky, rim, key, spark }: OfPicture["lamps"], eye: THREE.Camera): (known: Float32Array, k: number) => Rgb {
  const flat = eye instanceof THREE.OrthographicCamera, stands = new THREE.Vector3().setFromMatrixPosition(eye.matrixWorld), ahead = new THREE.Vector3(0, 0, 1).transformDirection(eye.matrixWorld);
  const suns = [rim, key].map(({ position, color, intensity }) => ({ way: position.clone().normalize(), light: color.clone().multiplyScalar(intensity) }));
  const above = sky.color.clone().multiplyScalar(sky.intensity), below = sky.groundColor.clone().multiplyScalar(sky.intensity), own = new THREE.Color(), light = new THREE.Color();
  const his = new THREE.Vector3(...LAMP_FROM).transformDirection(eye.matrixWorld);
  const n = new THREE.Vector3(), v = new THREE.Vector3(), l = new THREE.Vector3(), half = new THREE.Vector3(), rgb = ["r", "g", "b"] as const;
  return (known, k) => {
    n.fromArray(known, k + 3).normalize();
    if (flat) v.copy(ahead); else v.set(stands.x - known[k]!, stands.y - known[k + 1]!, stands.z - known[k + 2]!).normalize();
    own.fromArray(known, k + 6);
    // Below nought it is dull, and has no edge of its own (body.ts).
    const coat = known[k + 9]!, metal = max(0, coat), glow = known[k + 10]!, a2 = (.49 - coat * .45) ** 4, nv = min(1, max(0, n.dot(v))), out: Rgb = [0, 0, 0];
    const by = (from: THREE.Color): void => {
      const nl = min(1, n.dot(l));
      if (nl <= 0) return;
      half.copy(l).add(v).normalize();
      const nh = min(1, max(0, n.dot(half))), vh = min(1, max(0, v.dot(half)));
      const spread = a2 / (PI * (nh * nh * (a2 - 1) + 1) ** 2), hidden = .5 / max(nl * Math.sqrt(a2 + (1 - a2) * nv * nv) + nv * Math.sqrt(a2 + (1 - a2) * nl * nl), 1e-6), graze = 2 ** ((-5.55473 * vh - 6.98316) * vh);
      for (const [m, c] of rgb.entries()) {
        const straight = .04 * (1 - metal) + own[c] * metal;
        out[m]! += nl * from[c] * ((own[c] * (1 - metal)) / PI + (straight * (1 - graze) + graze) * spread * hidden);
      }
    };
    for (const sun of suns) { l.copy(sun.way); by(sun.light); }
    if (spark.intensity > 0) {
      l.set(spark.position.x - known[k]!, spark.position.y - known[k + 1]!, spark.position.z - known[k + 2]!);
      const far = l.length();
      l.divideScalar(far);
      by(light.copy(spark.color).multiplyScalar(spark.intensity / max(far ** spark.decay, .01)));
    }
    const up = .5 * n.y + .5, edge = coat < 0 ? 0 : (1 - nv) ** 3 * (.38 + n.y * .28);
    for (const [m, c] of rgb.entries()) out[m]! += ((below[c] + (above[c] - below[c]) * up) * own[c] * (1 - metal)) / PI + own[c] * glow + [.28, .67, .69][m]! * edge;
    // His own body alone is as dull as that (body.ts `DULL`): it stands in his own lamp too, as it does in the game (../body/lamp.ts).
    if (coat < -.95) inPlain([own.r, own.g, own.b], n.dot(his)).forEach((got, m) => { out[m]! += got * (1 - min(1, max(0, out[m]!))); });
    return out;
  };
}
