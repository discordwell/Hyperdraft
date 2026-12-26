// A stage lit by one strong lamp, for a game that asks for it (scene.tsx `Cinema.lit`): the lamp throws each figure's
// shadow on itself, thin edges of light stand behind it, metal has a room to mirror, and it stands on a shadow under each
// foot instead of one oval. A game that does not ask is drawn by scene.tsx alone, as it always was, and does not load this:
// the game that asks brings it (`lit: keyed(…)`).

import * as THREE from "three";
import { paintedTexture } from "./painted-texture.ts";
import { holdShaders } from "./shaders.ts";

/** A lamp and where it stands, from the middle of the stage, in the stage's units (it is five high; right, up, to the player). */
export interface Lamp {
  readonly color: number;
  readonly power: number;
  readonly from: readonly [x: number, y: number, z: number];
}
export interface Lit {
  /** The one strong lamp. Only it throws shadows. */
  readonly key: Lamp;
  /** The lamps behind the figures: thin edges. */
  readonly edges: readonly Lamp[];
  /** What light there is everywhere, from above and from below. */
  readonly sky: { readonly above: number; readonly below: number; readonly power: number };
  /** What metal and wet things mirror: a dark room of this colour, and what shines in it. */
  readonly room: { readonly walls: number; readonly power: number; readonly windows: readonly (Lamp & { readonly wide: number; readonly high: number })[] };
  /** The brightest light bends over and keeps its colour; how bright the figures stand before that. */
  readonly exposure: number;
  /** How much of the glow behind a figure is left, 1 for the whole of it. */
  readonly glow: number;
  /** The most pixels the picture is drawn wide, where the screen has as many. */
  readonly widest: number;
}

/** A stretch of the ground a figure stands on, left to right in its own units. */
export type Foot = readonly [from: number, to: number];
/** How a figure stands at rest: how low its soles are, in its own units, and what of it touches the ground there. */
export type Footing = { readonly low: number; readonly feet: readonly Foot[] };

/** What the stage reads of one that stands on it. */
export type Standing = {
  readonly group: THREE.Object3D;
  readonly root: THREE.Object3D;
  readonly halo: THREE.Sprite;
  readonly alpha: number;
  /** Its highest point at rest, in its own units. */
  readonly body: { readonly high: number };
  /** How far a move of its own has it from its place. */
  readonly stands: readonly [across: number, up: number];
  readonly footing?: Footing | undefined;
  /** Where its feet are now (scene.tsx `Cast.feet`). */
  readonly feet?: (() => readonly (readonly [at: number, high: number, wide: number])[]) | undefined;
  /** How far it lies over by a fall of its own, 0 to 1, below 0 to the left. */
  readonly lies: number;
  /** How far it is down on its own legs, 0 to 1: its feet are under it then, and one shadow lies under all of it. */
  readonly sunk: number;
  /** How far off the floor its place is, in the stage's units: a step, a hop. */
  aloft: number;
  /** How high the ground is that it lies on, in the stage's units, or null for one on its feet, whose soles say. */
  ground: number | null;
};

/** The footing of `root` as it stands now, in the units of `group`: the stretches its lowest twentieth of a height covers. `skips`: what of it has no shadow of its own there. */
export function footingOf(root: THREE.Object3D, group: THREE.Object3D, skips: (node: THREE.Object3D) => boolean = () => false): Footing {
  group.updateWorldMatrix(true, false);
  // A mesh with bones learns its own place from this alone.
  group.updateMatrixWorld(true);
  const inverse = group.matrixWorld.clone().invert(), at = new THREE.Vector3(), points: [x: number, y: number][] = [];
  root.traverseVisible((node) => {
    if (!(node instanceof THREE.Mesh) || skips(node)) return;
    const shape = (node.geometry as THREE.BufferGeometry).getAttribute("position");
    const place = inverse.clone().multiply(node.matrixWorld);
    for (let i = 0; i < shape.count; i++) {
      at.fromBufferAttribute(shape, i);
      if (node instanceof THREE.SkinnedMesh) node.applyBoneTransform(i, at);
      at.applyMatrix4(place);
      points.push([at.x, at.y]);
    }
  });
  const low = points.reduce((least, [, y]) => Math.min(least, y), Number.POSITIVE_INFINITY);
  if (!Number.isFinite(low)) return { low: -0.5, feet: [] };
  const feet: [number, number][] = [];
  for (const [x] of points.filter(([, y]) => y < low + 0.05).sort(([a], [b]) => a - b)) {
    const last = feet.at(-1);
    if (last !== undefined && x - last[1] < 0.035) last[1] = x;
    else feet.push([x, x]);
  }
  return { low, feet: feet.filter(([a, b]) => b - a > 0.015) };
}

/** The room as a picture metal mirrors. */
function mirrored(renderer: THREE.WebGLRenderer, room: Lit["room"]): THREE.WebGLRenderTarget {
  const scene = new THREE.Scene();
  const made: { dispose(): void }[] = [];
  const put = (shape: THREE.BufferGeometry, look: THREE.MeshBasicMaterialParameters): THREE.Mesh => {
    const paint = new THREE.MeshBasicMaterial(look), mesh = new THREE.Mesh(shape, paint);
    made.push(shape, paint);
    scene.add(mesh);
    return mesh;
  };
  put(new THREE.SphereGeometry(20, 24, 12), { color: room.walls, side: THREE.BackSide });
  for (const w of room.windows) {
    const mesh = put(new THREE.PlaneGeometry(w.wide, w.high), { color: new THREE.Color(w.color).multiplyScalar(w.power), side: THREE.DoubleSide });
    mesh.position.set(...w.from);
    mesh.lookAt(0, 0, 0);
  }
  const maker = new THREE.PMREMGenerator(renderer), target = maker.fromScene(scene, 0.03);
  // The next fight's room is made with the same shaders.
  holdShaders(renderer);
  maker.dispose();
  for (const m of made) m.dispose();
  return target;
}

function softSpot(): THREE.CanvasTexture {
  return paintedTexture(128, 128, (pen) => {
    const dark = pen.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [at, light] of [[0, "#ffffffff"], [0.35, "#ffffffdb"], [0.62, "#ffffff66"], [0.85, "#ffffff14"], [1, "#ffffff00"]] as const) dark.addColorStop(at, light);
    pen.fillStyle = dark;
    pen.fillRect(0, 0, 128, 128);
  });
}

/** Under one figure: a dark spot for each foot and one wide soft one. They lie on the floor whatever the figure does. */
type Ground = { readonly group: THREE.Group; readonly low: number; readonly wide: THREE.Sprite; readonly feet: readonly { readonly spot: THREE.Sprite; readonly at: number }[]; readonly mid: number; readonly across: number };
const SHADE = { wide: { tall: 0.17, dark: 0.62, sat: 0.9 }, foot: { tall: 0.062, dark: 0.95 } } as const;

type Stage = { readonly renderer: THREE.WebGLRenderer; readonly actors: THREE.Scene; readonly camera: THREE.OrthographicCamera };
/** What the stage has of its lamp, frame by frame. */
export interface Keyed {
  /** How much of the light the shell puts behind each figure is left. */
  readonly glow: number;
  /** Lays each one's shadows on the floor under it, as it stands or lies now; none under one that is not seen. */
  lay(cast: readonly Standing[]): void;
  /**
   * Has the shadows of this frame drawn, with everybody who stands in it. Whoever is drawn apart from the rest (one part
   * way to nothing, faint.ts; one who goes out before the page's own drawings, scene.tsx `drawFront`) would be alone in the
   * lamp's sight then: where there is one (`apart`), everybody is drawn once before into a corner that is wiped.
   */
  shadows(apart: boolean): void;
  /** Round the figures alone: the place keeps its own tones. */
  figures(on: boolean): void;
  destroy(): void;
}
/** What a game's stage style asks for (scene.tsx `Cinema.lit`). */
export type Lighting = { readonly widest: number; stand(stage: Stage): Keyed };
export const keyed = (lit: Lit): Lighting => ({ widest: lit.widest, stand: (stage) => stand(stage, lit) });

function stand({ renderer, actors, camera }: Stage, lit: Lit): Keyed {
  const lamp = (l: Lamp): THREE.DirectionalLight => {
    const light = new THREE.DirectionalLight(l.color, l.power);
    light.position.set(...l.from);
    actors.add(light, light.target);
    return light;
  };
  const key = lamp(lit.key);
  lit.edges.forEach(lamp);
  actors.add(new THREE.HemisphereLight(lit.sky.above, lit.sky.below, lit.sky.power));
  const room = mirrored(renderer, lit.room);
  actors.environment = room.texture;
  actors.environmentIntensity = lit.room.power;
  // The shadows are drawn once a frame, from everybody who stands (`shadows`), however many times the figures are.
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  key.castShadow = true;
  // Twice as many each way were not to be told from these on a page 1728 wide.
  key.shadow.mapSize.set(2048, 1024);
  Object.assign(key.shadow, { radius: 2.4, normalBias: 0.018, bias: -0.0004, intensity: 0.92 });
  const soft = softSpot();
  const grounds = new Map<Standing, Ground>();
  let wide = 0;

  function groundOf(f: Standing): Ground {
    const known = grounds.get(f);
    if (known !== undefined) return known;
    f.root.traverse((node) => {
      if (node instanceof THREE.Mesh && ![node.material].flat().some((m: THREE.Material) => m.transparent)) node.castShadow = node.receiveShadow = true;
    });
    const group = new THREE.Group();
    const dark = (size: number): THREE.Sprite => {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: soft, color: 0x04050a, transparent: true, depthWrite: false, toneMapped: false }));
      s.scale.set(size, 1, 1);
      group.add(s);
      return s;
    };
    const { low, feet: rest } = f.footing ?? footingOf(f.root, f.group), feet = f.feet?.().map(([at, , wide]): Foot => [at - wide / 2, at + wide / 2]) ?? rest;
    const from = feet[0]?.[0] ?? -0.2, to = feet.at(-1)?.[1] ?? 0.2;
    const ground: Ground = {
      group,
      low,
      wide: dark(1),
      feet: feet.map(([a, b]) => {
        const spot = dark(1);
        spot.scale.set((b - a) * 1.24 + 0.05, SHADE.foot.tall, 1);
        return { spot, at: (a + b) / 2 + 0.012 };
      }),
      mid: (from + to) / 2,
      across: to - from,
    };
    actors.add(group);
    grounds.set(f, ground);
    return ground;
  }

  function lay(cast: readonly Standing[]): void {
    const here = new Set(cast);
    for (const [f, g] of grounds) if (!here.has(f)) drop(f, g);
    const at = new THREE.Vector3();
    for (const f of cast) {
      const g = groundOf(f), { group } = f, size = Math.abs(group.scale.x), [across, up] = f.stands;
      g.group.visible = group.visible;
      if (!group.visible) continue;
      // Its feet are the one point of it that a turn about them leaves where it is.
      at.set(0, g.low, 0).multiply(group.scale).applyQuaternion(group.quaternion).add(group.position);
      g.group.position.set(at.x, f.ground ?? at.y - f.aloft, group.position.z - 0.51);
      g.group.scale.set(size, size, 1);
      const turned = group.rotation.z;
      const over = Math.max(Math.abs(Math.sin(turned)), Math.abs(f.lies)), side = f.lies !== 0 ? Math.sign(f.lies) : -Math.sign(turned);
      const thin = f.alpha / (1 + 3 * Math.max(0, up + f.aloft / size));
      const tall = f.body.high - g.low;
      g.wide.position.set(across + (g.mid + 0.1) * (1 - over) + side * over * tall * 0.5, -0.004, 0);
      g.wide.scale.set(THREE.MathUtils.lerp(g.across * 1.35 + 0.34, tall * 1.25, over), SHADE.wide.tall, 1);
      g.wide.material.opacity = THREE.MathUtils.lerp(SHADE.wide.dark, SHADE.wide.sat, f.sunk) * thin;
      const feet = f.feet?.();
      if (feet !== undefined) {
        // One on many feet that run has a shadow under each, the fainter the higher it is, and the wide one under all of them.
        const xs = feet.map(([x]) => x), from = Math.min(...xs), to = Math.max(...xs), least = Math.min(...feet.map(([, high]) => high));
        g.wide.position.x = (from + to) / 2 + 0.06;
        g.wide.scale.x = (to - from) * 1.25 + 0.34;
        g.wide.material.opacity = (SHADE.wide.dark * thin) / (1 + 2 * Math.max(0, least));
        g.feet.forEach(({ spot }, i) => {
          const [x, high] = feet[i]!;
          spot.position.set(x, 0.002, 0.001);
          spot.material.opacity = (SHADE.foot.dark * thin) / (1 + 14 * Math.max(0, high));
        });
        continue;
      }
      for (const { spot, at } of g.feet) {
        spot.position.set(at + across, 0.002, 0.001);
        spot.material.opacity = SHADE.foot.dark * thin * (1 - Math.max(over, f.sunk));
      }
    }
  }
  function drop(f: Standing, g: Ground): void {
    g.group.removeFromParent();
    for (const s of [g.wide, ...g.feet.map((x) => x.spot)]) s.material.dispose();
    grounds.delete(f);
  }

  return {
    glow: lit.glow,
    lay,
    shadows(apart) {
      if (camera.right !== wide) {
        wide = camera.right;
        const c = key.shadow.camera;
        Object.assign(c, { left: -wide - 0.6, right: wide + 0.6, top: 3.1, bottom: -3.1, near: 0.5, far: 16 });
        c.updateProjectionMatrix();
      }
      renderer.shadowMap.needsUpdate = true;
      if (!apart) return;
      renderer.setScissor(0, 0, 1, 1);
      renderer.setScissorTest(true);
      this.figures(true);
      renderer.render(actors, camera);
      this.figures(false);
      renderer.setScissorTest(false);
      renderer.clear();
    },
    figures(on) {
      renderer.toneMapping = on ? THREE.NeutralToneMapping : THREE.NoToneMapping;
      renderer.toneMappingExposure = lit.exposure;
    },
    destroy() {
      // The next fight is drawn by the same renderer, under a lamp of its own or none (easel.ts).
      Object.assign(renderer.shadowMap, { enabled: false, autoUpdate: true });
      for (const [f, g] of [...grounds]) drop(f, g);
      soft.dispose();
      room.dispose();
      key.shadow.map?.dispose();
    },
  };
}
