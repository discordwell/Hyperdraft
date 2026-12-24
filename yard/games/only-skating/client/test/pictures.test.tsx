// The cards' pictures (skin/covers.ts) with the bodies out of files in them, stood up as the studio does and not drawn.
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/pictures.test.tsx

import * as T from "three";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { LIGHTS, standCover } from "../skin/cover.ts";
import { COVERED, coverOf, lightOf } from "../skin/covers.ts";
import { fetchEveryBody } from "../skin/figures.ts";
import { blankCanvas } from "./canvas.ts";
import { readBare } from "./glb.ts";

vi.mock("../../../../packages/shell/src/cinema/figure/index.ts", async (real) => ({ ...(await real<object>()), readFigure: readBare }));

beforeAll(async () => {
  vi.stubGlobal("document", { createElement: () => blankCanvas() });
  await fetchEveryBody();
});

/** Whether a mesh is in the picture. */
const seen = (o: T.Object3D | null): boolean => o === null || (o.visible && seen(o.parent));

describe("the cards' pictures", () => {
  it("find what they are framed on, and Scuff in the body she has on the stage, on every card", () => {
    const wrong: string[] = [];
    for (const slug of COVERED) {
      const c = coverOf(slug), { actors, lens, framedOn, sitters, strike } = standCover(slug, c, LIGHTS[c.light ?? lightOf(slug)], 2), [she] = sitters;
      if (framedOn.isEmpty() || !Number.isFinite(framedOn.getSize(new T.Vector3()).length())) wrong.push(`${slug}: framed on nothing`);
      if (!lens.projectionMatrix.elements.every(Number.isFinite)) wrong.push(`${slug}: no lens`);
      let bodies = 0, drawn = 0;
      she!.root.getObjectByName("stance")!.parent!.traverse((o) => {
        if (o instanceof T.SkinnedMesh) bodies += +seen(o);
      });
      actors.updateMatrixWorld(true);
      // What she is posed by stays out of the picture: her own body alone is there, unless the picture is of its black copy.
      she!.root.getObjectByName("crown")!.children.forEach((o) => (drawn += +(o instanceof T.Mesh && seen(o))));
      if (drawn > 0) wrong.push(`${slug}: the drawn one is seen`);
      if (c.she !== "gone" && bodies === 0 && sitters.length < 2) wrong.push(`${slug}: nobody is there`);
      if (c.she === undefined) {
        const at = she!.corners().map((v) => v.clone().project(lens)), inside = at.filter((v) => Math.abs(v.x) < 1 && Math.abs(v.y) < 1 && Math.abs(v.z) < 1).length / at.length;
        if (!(inside > 0.1)) wrong.push(`${slug}: ${Math.round(inside * 100)} of 100 of her in the picture`);
      }
      strike();
    }
    expect(wrong).toEqual([]);
  }, 240_000);
});
