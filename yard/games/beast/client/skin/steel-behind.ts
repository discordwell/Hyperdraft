import * as THREE from "three";
import { type Ink, type Strip, behind, cageDrawn, cageTold } from "./cage-back.ts";
import { PALETTE } from "./palette.ts";

// The open cage's bars that stand behind whoever is in it, drawn into the room (world.ts): one mesh, whose strips are laid
// anew only when the page says the cage anew (cage-back.ts), so that at rest it costs the drawing of a few hundred triangles.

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
  function lay(strips: readonly Strip[], put: (x: number, y: number) => readonly [number, number]): void {
    grow(strips.reduce((sum, s) => sum + s.line.length * ACROSS, 0));
    let v = 0, f = 0;
    for (const { line, width, ink: of, dark, alpha } of strips) {
      const [p, q] = [line[0]!, line.at(-1)!], long = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      // Its light lies on its left, or on its upper side.
      let side = [(q[1] - p[1]) / long, -(q[0] - p[0]) / long] as const;
      if (Math.abs(side[0]) > Math.abs(side[1]) ? side[0] < 0 : side[1] < 0) side = [-side[0], -side[1]];
      const shade = of === "steel" ? dark : 1;
      line.forEach(([x, y], row) => {
        for (const { across, color, hides } of INKS[of]) {
          at.set([...put(x + side[0] * across * width, y + side[1] * across * width), 0], v * 3);
          ink.set([color.r * shade * shade, color.g * shade * shade, color.b * shade * shade, hides * alpha], v * 4);
          v++;
        }
        if (row === 0) return;
        for (let k = 0; k < ACROSS - 1; k++) {
          const a = v - 2 * ACROSS + k, b = a + ACROSS;
          faces.set([a, b, a + 1, a + 1, b, b + 1], f);
          f += 6;
        }
      });
    }
    shape.setDrawRange(0, f);
    for (const one of [shape.getAttribute("position"), shape.getAttribute("color"), shape.index]) if (one) one.needsUpdate = true;
  }
  return {
    mesh,
    stands() {
      if (told === cageTold()) return;
      told = cageTold();
      const now = cageDrawn(), strips = now === null ? [] : behind(now.size, now.bent, now.body, now.bars, now);
      mesh.visible = strips.length > 0;
      if (now === null || strips.length === 0) return;
      const { stage } = now, unit = UNITS / stage.h, right = now.x + now.moved[0] - stage.w / 2, down = now.y + now.moved[1] - stage.h / 2;
      lay(strips, (x, y) => [(x + right) * unit, -(y + down) * unit]);
    },
  };
}
