import * as THREE from "three";
import { type CageNow, type Ink, type Strip, behind, cageDrawn, cageTold } from "./cage-back.ts";
import { PALETTE } from "./palette.ts";

// The open cage's bars that stand behind whoever is in it, drawn into the room (world.ts): one mesh, whose strips are laid
// anew only as the cage itself is drawn anew (cage-back.ts). At rest, and as it rings, shakes or comes down whole, it costs
// the drawing of a few hundred triangles.

/** Across a strip from its lit side, in shares of its width: where, its colour, and how much of what is behind it that hides. */
type Coat = readonly (readonly [across: number, ink: string, hides: number])[];
const COATS: Readonly<Record<Ink, Coat>> = {
  // cage.ts `ROUND`, side by side.
  steel: [[-0.5, "#273347", 1], [-0.4, "#5e7487", 1], [-0.28, "#a0aeba", 1], [-0.16, "#ffffff", 1], [0, "#dfdde0", 1], [0.2, "#a0aeba", 1], [0.38, "#5e7487", 1], [0.5, "#273347", 1]],
  pale: [[-0.5, PALETTE.paper, 0.62], [-0.3, PALETTE.paper, 0.62], [-0.24, "#26303a", 0.85], [-0.1, "#26303a", 0.85], [0.1, "#26303a", 0.85], [0.24, "#26303a", 0.85], [0.3, PALETTE.paper, 0.62], [0.5, PALETTE.paper, 0.62]],
  held: [[-0.45, "#04101b", 0.55], [-0.34, "#04101b", 0.55], [-0.3, PALETTE.pink, 1], [-0.1, PALETTE.pink, 1], [0.1, PALETTE.pink, 1], [0.3, PALETTE.pink, 1], [0.34, "#04101b", 0.55], [0.45, "#04101b", 0.55]],
};
const ACROSS = 8;
/** How much of the room's own light is in its steel, as in the front's (cage.ts `lit`). */
const LAMP = 0.15;

/** The stage is 5 units high, and what stands at 0 there is seen as large as the page has it. */
const UNITS = 5;

export function steelBehind(lamp: string): { readonly mesh: THREE.Mesh; stands(): void } {
  const inks = (ink: Ink): readonly { readonly across: number; readonly color: THREE.Color; readonly hides: number }[] => COATS[ink].map(([across, hex, hides]) => {
    const color = new THREE.Color(hex);
    if (ink === "steel") color.lerp(new THREE.Color(lamp), LAMP);
    return { across, color, hides };
  });
  const INKS = { steel: inks("steel"), pale: inks("pale"), held: inks("held") };
  const shape = new THREE.BufferGeometry();
  // Drawn after all of the room, and hidden by none of it: everybody comes after it.
  const mesh = new THREE.Mesh(shape, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
  mesh.frustumCulled = false;
  mesh.renderOrder = 9;
  mesh.visible = false;
  let room = 0, told = -1;
  let at = new Float32Array(0), ink = new Float32Array(0), faces = new Uint32Array(0);
  /** Makes room for so many points. */
  function grow(points: number): void {
    if (points <= room) return;
    room = Math.ceil(points * 1.5);
    at = new Float32Array(room * 3);
    ink = new Float32Array(room * 4);
    faces = new Uint32Array(room * 6);
    shape.setAttribute("position", new THREE.BufferAttribute(at, 3).setUsage(THREE.DynamicDrawUsage));
    shape.setAttribute("color", new THREE.BufferAttribute(ink, 4).setUsage(THREE.DynamicDrawUsage));
    shape.setIndex(new THREE.BufferAttribute(faces, 1).setUsage(THREE.DynamicDrawUsage));
  }
  function lay(strips: readonly Strip[], unit: number): void {
    grow(strips.reduce((sum, s) => sum + s.line.length * ACROSS, 0));
    let v = 0, f = 0;
    for (const { line, width, ink: of, dark, alpha } of strips) {
      const [p, q] = [line[0]!, line.at(-1)!], long = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      // Its light lies on its left, or on its upper side.
      let sx = (q[1] - p[1]) / long, sy = -(q[0] - p[0]) / long;
      if (Math.abs(sx) > Math.abs(sy) ? sx < 0 : sy < 0) [sx, sy] = [-sx, -sy];
      const shade = of === "steel" ? dark * dark : 1, coats = INKS[of];
      for (let row = 0; row < line.length; row++) {
        const x = line[row]![0], y = line[row]![1];
        for (let k = 0; k < ACROSS; k++, v++) {
          const { across, color, hides } = coats[k]!, off = across * width, a = 3 * v, c = 4 * v;
          at[a] = (x + sx * off) * unit;
          at[a + 1] = -(y + sy * off) * unit;
          at[a + 2] = 0;
          ink[c] = color.r * shade;
          ink[c + 1] = color.g * shade;
          ink[c + 2] = color.b * shade;
          ink[c + 3] = hides * alpha;
        }
        if (row === 0) continue;
        for (let k = 0; k < ACROSS - 1; k++) {
          const a = v - 2 * ACROSS + k, b = a + ACROSS;
          faces[f++] = a;
          faces[f++] = b;
          faces[f++] = a + 1;
          faces[f++] = a + 1;
          faces[f++] = b;
          faces[f++] = b + 1;
        }
      }
    }
    shape.setDrawRange(0, f);
    for (const one of [shape.getAttribute("position"), shape.getAttribute("color"), shape.index]) if (one) one.needsUpdate = true;
  }
  let was: CageNow | null = null;
  return {
    mesh,
    stands() {
      if (told === cageTold()) return;
      told = cageTold();
      const now = cageDrawn();
      if (now === null) {
        mesh.visible = false;
        was = null;
        return;
      }
      const unit = UNITS / now.stage.h;
      mesh.position.set((now.x + now.moved[0] - now.stage.w / 2) * unit, -(now.y + now.moved[1] - now.stage.h / 2) * unit, 0);
      if (was !== null && isAs(now, was)) return;
      was = now;
      const strips = behind(now.size, now.bent, now.body, now.bars, now);
      mesh.visible = strips.length > 0;
      if (mesh.visible) lay(strips, unit);
    },
  };
}

/** Whether a cage is drawn as it was, wherever it has moved to. One whose bars are on their way is not. */
const isAs = (a: CageNow, b: CageNow): boolean =>
  a.x === b.x && a.y === b.y && a.stage.w === b.stage.w && a.stage.h === b.stage.h && a.size.w === b.size.w && a.size.h === b.size.h && a.body === b.body && a.bent.bow === b.bent.bow &&
  a.bars.dropped === undefined && b.bars.dropped === undefined && a.bars.up === b.bars.up && a.bars.more === b.bars.more && a.bars.old === b.bars.old && a.bars.wall === b.bars.wall;
