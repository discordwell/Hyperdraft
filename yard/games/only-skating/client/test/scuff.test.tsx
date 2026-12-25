// Scuff in the body out of her file (bodies.ts `player`), posed by every trick of the pool as the fight poses her: her soles
// are on her board and her hand is on its edge where the trick has them, and what a god has changed on her goes with her.
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/scuff.test.tsx

import * as T from "three";
import { beforeAll, describe, expect, it, vi } from "vitest";
import type { Figure } from "../../../../packages/shell/src/cinema/figure/index.ts";
import { embody } from "../../../../packages/shell/src/cinema/figure/index.ts";
import { makeCast } from "../skin/cast.ts";
import { FINE, OPEN, STONE, crackNet } from "../skin/cracks.ts";
import { given } from "../skin/given.ts";
import { type Stance } from "../skin/tricks.ts";
import { KINDS } from "../shape.tsx";
import { blankCanvas } from "./canvas.ts";
import { readBare } from "./glb.ts";

let figure: Figure;
beforeAll(async () => {
  vi.stubGlobal("document", { createElement: () => blankCanvas() });
  figure = await readBare("scuff.glb");
});

/** Her, the drawn one's joints and her own bones by their names, 1 high. */
function her() {
  const rig = makeCast("player"), pose = embody(rig.root, figure, { turn: -33 }), theirs = new Map<string, T.Object3D>(), bones = new Map<string, T.Object3D>();
  rig.root.traverse((node) => void (node instanceof T.Bone ? bones : theirs).set(node.name, node));
  let time = 0;
  const draw = (stance: Stance, after = 5): void => {
    rig.pose("roll", 0, 0, 0, stance);
    pose((time += after));
    rig.root.updateMatrixWorld(true);
  };
  const at = (of: Map<string, T.Object3D>, name: string): T.Vector3 => of.get(name)!.getWorldPosition(new T.Vector3());
  /** Where a joint is as the board under it sees it. */
  const onBoard = (of: Map<string, T.Object3D>, name: string): T.Vector3 => at(of, name).sub(at(of, "board")).applyQuaternion(of.get("board")!.getWorldQuaternion(new T.Quaternion()).invert());
  return { root: rig.root, theirs, bones, draw, at, onBoard };
}

describe("Scuff in the body out of her file", () => {

  // The owner's side, 24 December 2026 (ADDENDUM-424): a cut lengthwise on an arm reads as somebody who has hurt herself.
  it("has no change of any god on her that is one long line the way a limb goes: cracks, none of them longer that way than a third of her forearm", () => {
    const { root, bones } = her(), { data, width: w, height: h } = crackNet().image as { data: Uint8Array; width: number; height: number };
    given(root, KINDS);
    // Every line on her is the net's: whatever else a god has put on her is no longer that way than it is broad, or one of her own fingers.
    const lined: string[] = [];
    root.traverse((node) => {
      if (!(node instanceof T.Mesh)) return;
      for (let on: T.Object3D | null = node; on; on = on.parent) if (on.name.startsWith("change:")) {
        const drawn = { uniforms: { ...(node.material as Partial<T.ShaderMaterial>).uniforms } as Record<string, unknown>, vertexShader: "", fragmentShader: "" };
        (node.material as T.Material).onBeforeCompile(drawn as never, null as never);
        if (drawn.uniforms["net"]) lined.push(on.name);
        else if (on.name !== "change:hands") {
          node.geometry.computeBoundingBox();
          const size = node.geometry.boundingBox!.getSize(new T.Vector3()).multiply(node.scale);
          expect(size.y / Math.max(size.x, size.z), on.name).toBeLessThan(1.5);
        }
        return;
      }
    });
    expect([...new Set(lined)].sort()).toEqual(["change:grind", "change:spin"]);
    // How far a crack can be followed along the limb without turning more than a quarter of the way from it to straight across.
    const far = new Uint16Array(w * h), open = (x: number, y: number): boolean => data[2 * (y * w + (((x % w) + w) % w))]! < OPEN;
    let longest = 0;
    for (let y = 2; y < h; y++) for (let x = 0; x < w; x++) if (open(x, y) && open(x, y - 1)) longest = Math.max(longest, (far[y * w + x] = 2 + Math.max(...[-1, 0, 1].map((d) => far[(y - 2) * w + ((x + d + w) % w)]!))));
    const forearm = 94 * bones.get("fore-1")!.getWorldPosition(new T.Vector3()).distanceTo(bones.get("fist-1")!.getWorldPosition(new T.Vector3()));
    expect(longest / FINE, "a crack there is").toBeGreaterThan(1);
    expect(longest / FINE / STONE, "along the limb, in the stone, where they are largest").toBeLessThan(forearm / 3);
  });
});
