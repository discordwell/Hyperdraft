// What the gods have changed on her (skin/given.ts), on her as the stage and the pictures stand her up.
// Regression (2026-12-24): the golden hand stands with her on the stage, on bones that are none of hers. The change of one
// god asked it for her shoulder and threw; no test had stood her up as the stage does with a change on her.

import * as T from "three";
import { beforeEach, expect, it, vi } from "vitest";
import { embody } from "../../../../packages/shell/src/cinema/figure/index.ts";
import { meshesOf, settle } from "../../../../packages/shell/src/cinema/figure/read.ts";
import { KINDS, heroArt } from "../shape.tsx";
import { makeCast } from "../skin/cast.ts";
import { FINE, OPEN, STONE, crackNet } from "../skin/cracks.ts";
import { fetchEveryBody } from "../skin/figures.ts";
import { given } from "../skin/given.ts";
import { sitter } from "../skin/sitter.ts";
import { vigil } from "../skin/theatre.tsx";
import { FIVES } from "../skin/tricks.ts";
import { blankCanvas } from "./canvas.ts";
import { readBare } from "./glb.ts";

vi.mock("../../../../packages/shell/src/cinema/figure/index.ts", async (real) => ({ ...(await real<object>()), readFigure: (url: string) => readBare(url) }));
beforeEach(() => void vi.stubGlobal("document", { createElement: () => blankCanvas(), createElementNS: () => blankCanvas() }));

const seen = (node: T.Object3D | null): boolean => node === null || (node.visible && seen(node.parent));
/** Whose change a mesh is part of. */
const changeOf = (node: T.Object3D | null): string | null => (node === null ? null : node.name.startsWith("change:") ? node.name.slice(7) : changeOf(node.parent));
const changedBy = (root: T.Object3D): readonly string[] => (settle(root), [...new Set(meshesOf(root).filter(seen).flatMap((mesh) => changeOf(mesh) ?? []))].toSorted());

it("each god's change is on her while he has her, alone or with the others, and no other's: on the stage beside the golden hand, and in a picture near and far", async () => {
  await fetchEveryBody();
  for (const gods of [[], ...KINDS.map((k) => [k]), KINDS]) {
    const cast = vigil.makeCast(heroArt(gods)), theirs = [...gods].toSorted();
    expect(cast.root.getObjectByName("golden-hand")).toBeDefined();
    for (const [i, name] of [null, ...FIVES].entries()) {
      cast.animate(1 + i, 0, 0, name === null ? null : { name, at: 0.5, began: i } as never, undefined as never);
      expect(changedBy(cast.root), `${name ?? "rolls"}`).toEqual(theirs);
    }
    for (const close of [true, false]) {
      const she = sitter("player", 0, "asked", close, gods);
      she.pose("roll", 0.4);
      she.settle();
      expect(changedBy(she.root), `a picture, ${close ? "near" : "far"}`).toEqual(theirs);
    }
  }
});

// The owner's side, 24 December 2026 (ADDENDUM-424): a cut lengthwise on an arm reads as somebody who has hurt herself.
it("no change of any god on her is one long line the way a limb goes: cracks, none of them longer that way than a third of her forearm", async () => {
  const { root, pose } = makeCast("player"), stands = embody(root, await readBare("scuff.glb"), { turn: -33 }), lined = new Set<string>();
  pose("roll", 0, 0, 0);
  stands(5);
  given(root, KINDS);
  root.updateMatrixWorld(true);
  // Every line on her is the net's: whatever else a god has put on her is no longer that way than it is broad, or one of her own fingers.
  for (const mesh of meshesOf(root)) {
    const god = changeOf(mesh), drawn = { uniforms: { ...(mesh.material as Partial<T.ShaderMaterial>).uniforms } as Record<string, unknown>, vertexShader: "", fragmentShader: "" };
    if (god === null) continue;
    (mesh.material as T.Material).onBeforeCompile(drawn as never, null as never);
    if (drawn.uniforms["net"]) lined.add(god);
    else if (god !== "hands") {
      mesh.geometry.computeBoundingBox();
      const size = mesh.geometry.boundingBox!.getSize(new T.Vector3()).multiply(mesh.scale);
      expect(size.y / Math.max(size.x, size.z), god).toBeLessThan(1.5);
    }
  }
  expect([...lined].toSorted()).toEqual(["grind", "spin"]);
  // How far a crack can be followed along the limb without turning more than a quarter of the way from it to straight across.
  const { data, width: w, height: h } = crackNet().image as { data: Uint8Array; width: number; height: number };
  const far = new Uint16Array(w * h), open = (x: number, y: number): boolean => data[2 * (y * w + (((x % w) + w) % w))]! < OPEN;
  let longest = 0;
  for (let y = 2; y < h; y++) for (let x = 0; x < w; x++) if (open(x, y) && open(x, y - 1)) longest = Math.max(longest, (far[y * w + x] = 2 + Math.max(...[-1, 0, 1].map((d) => far[(y - 2) * w + ((x + d + w) % w)]!))));
  const at = (name: string): T.Vector3 => { let bone!: T.Object3D; root.traverse((x) => void (x instanceof T.Bone && x.name === name && (bone = x))); return bone.getWorldPosition(new T.Vector3()); };
  expect(longest / FINE, "a crack there is").toBeGreaterThan(1);
  expect(longest / FINE / STONE, "along the limb, in the stone, where they are largest").toBeLessThan((94 * at("fore-1").distanceTo(at("fist-1"))) / 3);
});
