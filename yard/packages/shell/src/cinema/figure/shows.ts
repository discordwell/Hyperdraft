// The picture in the frame somebody bears (joints.ts `bearsIn`), as long as the stage has him show one (director.ts
// `Told.shows`), and a pane of glass over it, or in the empty frame, as long as the game's mood for him has one (`Told.mood`
// `pane`). They fill the opening of the frame, whatever the frame's form, and all of him stands before them. They are lit
// as he is, and move with the frame.

import * as THREE from "three";
import type { Figure } from "./read.ts";
import { cornerOf, holderOf, meshesOf } from "./read.ts";

/** Where across the opening the middle of the picture comes, from the side he faces: the other half of it is behind him. */
const MIDDLE = 0.36;
/** How far it goes on under the frame, as a share of the frame's bars, and how much of the whole has to be open for a picture to be seen in it. */
const UNDER = 0.35, OPEN = 0.4;
/** How far behind the frame it is drawn, in the heights of his file: he stands in that, and nothing of him comes through it. */
const BEHIND = 0.6;
/** How much of its own light it gives back: he stands before it, and is to be told from it at once. */
const DIMMED = 0.8;
/** How long it takes to come up, s. */
const COMES = 0.25;
/** How much of what is behind a pane is hidden by the glass, and by what shines on it. */
const CLEAR = 0.07, STREAK = 0.34;

/** The opening of what hangs on `bone`, as a flat piece in the bone's own place, its left on the left of whoever sees `root`; null for a thing with no opening. */
function openingOf(model: THREE.Object3D, root: THREE.Object3D, bone: THREE.Object3D): { readonly shape: THREE.PlaneGeometry; readonly wide: number; readonly high: number } | null {
  const back = bone.matrixWorld.clone().invert(), all: THREE.Vector3[] = [];
  for (const mesh of meshesOf(model)) for (let i = 0; i < mesh.geometry.getAttribute("position").count; i++) if (holderOf(mesh, i).startsWith(bone.name)) all.push(cornerOf(mesh, i, new THREE.Vector3()).applyMatrix4(back));
  if (all.length === 0) return null;
  const into = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z).transformDirection(new THREE.Matrix4().multiplyMatrices(back, root.matrixWorld));
  const up = into(0, 1, 0), right = into(1, 0, 0), deep = into(0, 0, 1), middle = all.reduce((sum, p) => sum.add(p), new THREE.Vector3()).divideScalar(all.length);
  // Which way it goes over the ground: along the most of it, and it is thin across that.
  const flat = all.map((p) => { const at = p.clone().sub(middle); return [at.dot(right), at.dot(deep)] as const; });
  const [xx, xz, zz] = flat.reduce(([a, b, c], [x, z]) => [a + x * x, b + x * z, c + z * z], [0, 0, 0]), turned = Math.atan2(2 * xz!, xx! - zz!) / 2;
  const along = right.clone().multiplyScalar(Math.cos(turned)).addScaledVector(deep, Math.sin(turned));
  const at = all.map((p) => { const from = p.clone().sub(middle); return [from.dot(along), from.dot(up)] as const; });
  /** The inner edges of the two bars that stand across `k`, a little way under them, by the corners in the middle half of the other way. */
  const between = (k: 0 | 1): readonly [number, number] | null => {
    const mine = at.map((p) => p[k]), others = at.map((p) => p[1 - k]!), [low, high] = [Math.min(...mine), Math.max(...mine)], [from, to] = [Math.min(...others), Math.max(...others)], half = (low + high) / 2, quarter = (to - from) / 4;
    const bars = at.filter((p) => p[1 - k]! > from + quarter && p[1 - k]! < to - quarter).map((p) => p[k]), first = Math.max(low, ...bars.filter((n) => n < half)), last = Math.min(high, ...bars.filter((n) => n > half));
    return last - first < OPEN * (high - low) ? null : [first - UNDER * (first - low), last + UNDER * (high - last)];
  };
  const across = between(0), over = between(1);
  if (across === null || over === null) return null;
  const wide = across[1] - across[0], high = over[1] - over[0], shape = new THREE.PlaneGeometry(wide, high);
  shape.applyMatrix4(new THREE.Matrix4().makeBasis(along, up, along.clone().cross(up)).setPosition(middle.addScaledVector(along, (across[0] + across[1]) / 2).addScaledVector(up, (over[0] + over[1]) / 2)));
  return { shape, wide, high };
}

/** The glass of a pane, as it stands in poor light: next to nothing of itself, and two slanting streaks of what falls on it. */
function glass(): THREE.DataTexture {
  const n = 64, rows = new Uint8Array(4 * n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const along = (x + 0.55 * y) / n, streak = Math.max(THREE.MathUtils.smoothstep(along, 0.52, 0.56) * (1 - THREE.MathUtils.smoothstep(along, 0.76, 0.8)), 0.6 * THREE.MathUtils.smoothstep(along, 0.85, 0.87) * (1 - THREE.MathUtils.smoothstep(along, 0.93, 0.95)));
    rows.set([205, 232, 236, 255 * (CLEAR + (STREAK - CLEAR) * streak)], 4 * (y * n + x));
  }
  const map = new THREE.DataTexture(rows, n, n);
  map.colorSpace = THREE.SRGBColorSpace;
  map.minFilter = map.magFilter = THREE.LinearFilter;
  map.needsUpdate = true;
  return map;
}

export type Shown = {
  /** Has the picture at an address up, or none, and a pane of glass over it or over nothing, at a time of the stage, s. */
  shows(address: string | null, pane: boolean, time: number): void;
  /** Has them where the frame is now. */
  follows(): void;
};
/** The place for a picture in his frame, as he stands at rest; null for one who bears none. `toward`: the way he faces, 1 to the right. */
export function showing(model: THREE.Object3D, root: THREE.Object3D, figure: Pick<Figure, "bears" | "tall">, toward: 1 | -1): Shown | null {
  const bone = figure.bears === null ? undefined : model.getObjectByName(figure.bears), opening = bone === undefined ? null : openingOf(model, root, bone);
  if (bone === undefined || opening === null) return null;
  const { shape, wide, high } = opening;

  /** What fills the opening, up or away. `nth`: how many lie under it. */
  function hung(name: string, paint: THREE.MeshStandardMaterial, nth: number) {
    const sheet = new THREE.Mesh(shape, paint);
    // In the frame's own plane, so that its edges stay under the frame wherever he stands in the picture; and as deep in the scene as whatever is that far behind it.
    paint.onBeforeCompile = (shader) => {
      shader.uniforms["behind"] = { value: BEHIND * figure.tall };
      shader.vertexShader = `uniform float behind;\n${shader.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\n\t{ vec4 past = projectionMatrix * vec4(mvPosition.xyz + normalize(mvPosition.xyz) * behind * length(modelMatrix[1].xyz), 1.); gl_Position.z = past.z / past.w * gl_Position.w; }")}`;
    };
    // Beside his body and no part of it: whatever else hangs on that bone he carries, and strikes with. It is seen through, so it throws no shadow on him.
    sheet.name = name;
    sheet.renderOrder = nth;
    sheet.matrixAutoUpdate = false;
    let since: number | null = null;
    return {
      up(map: THREE.Texture, time: number): void {
        paint.map = map;
        paint.needsUpdate = true;
        since = time;
        root.add(sheet);
      },
      /** Away with it, and with all it holds on the graphics card. */
      down(): void {
        since = null;
        sheet.removeFromParent();
        for (const held of [paint.map, paint, shape]) held?.dispose();
        paint.map = null;
      },
      isUp: (): boolean => since !== null,
      follows(time: number): void {
        if (since === null) return;
        paint.opacity = time === 0 ? 1 : THREE.MathUtils.smoothstep(time - since, 0, COMES);
        sheet.matrix.copy(root.matrixWorld).invert().multiply(bone!.matrixWorld);
        sheet.matrixWorldNeedsUpdate = true;
      },
    };
  }
  const picture = hung("picture", new THREE.MeshStandardMaterial({ color: new THREE.Color().setScalar(DIMMED), roughness: 0.8, metalness: 0, transparent: true }), 1);
  const pane = hung("pane", new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0, transparent: true, depthWrite: false }), 2);

  let is: string | null = null, now = 0;
  /** All of its height or of its width, whichever fills the opening. */
  function cropped(map: THREE.Texture): THREE.Texture {
    const { width, height } = map.image as { readonly width: number; readonly height: number }, more = width / height / (wide / high), middle = toward < 0 ? MIDDLE : 1 - MIDDLE;
    map.colorSpace = THREE.SRGBColorSpace;
    map.repeat.set(Math.min(1, 1 / more), Math.min(1, more));
    map.offset.set(THREE.MathUtils.clamp(0.5 - middle * map.repeat.x, 0, 1 - map.repeat.x), (1 - map.repeat.y) / 2);
    return map;
  }
  return {
    shows(address, glazed, time) {
      now = time;
      if (address !== is) {
        is = address;
        picture.down();
        if (address !== null) new THREE.TextureLoader().load(address, (map) => (is === address ? picture.up(cropped(map), now) : map.dispose()));
      }
      if (glazed !== pane.isUp()) glazed ? pane.up(glass(), time) : pane.down();
    },
    follows() {
      if (!picture.isUp() && !pane.isUp()) return;
      root.updateWorldMatrix(true, false);
      bone.updateWorldMatrix(true, false);
      picture.follows(now);
      pane.follows(now);
    },
  };
}
