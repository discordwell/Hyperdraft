// What the gods have changed on her (skin/given.ts), on her as the stage and the pictures stand her up, with all that hangs
// on her there: every god alone and any of them together.
// Regression (24 December 2026): the golden hand stands with her on the stage, on bones that are none of hers. The change of
// one god asked it for her shoulder and threw; no test had stood her up as the stage does with a change on her.
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/changed.test.ts

import * as T from "three";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { cornerOf, meshesOf, settle } from "../../../../packages/shell/src/cinema/figure/read.ts";
import { firstCopy } from "../../../../packages/shell/node/first-copy.ts";
import { POOL } from "../../mechanics/line/cards.ts";
import { KINDS, heroArt } from "../shape.tsx";
import { LIGHTS, standCover } from "../skin/cover.ts";
import { COVERED, coverOf, lightOf } from "../skin/covers.ts";
import { fetchEveryBody, fetchFirstCopy } from "../skin/figures.ts";
import { given } from "../skin/given.ts";
import { sitter } from "../skin/sitter.ts";
import { vigil } from "../skin/theatre.tsx";
import { FIVES } from "../skin/tricks.ts";
import { blankCanvas } from "./canvas.ts";
import { bareOf, fileOf, readBare } from "./glb.ts";

const line = { first: false };
vi.mock("../../../../packages/shell/src/cinema/figure/index.ts", async (real) => ({
  ...(await real<object>()),
  readFigure: async (url: string) => (line.first ? bareOf(await firstCopy(fileOf(url))) : readBare(url)),
}));
beforeAll(() => void vi.stubGlobal("document", { createElement: () => blankCanvas(), createElementNS: () => blankCanvas() }));

type Kind = (typeof KINDS)[number];
/** Every choice of the gods, none of them and all of them too. */
const CHOICES = KINDS.reduce<readonly (readonly Kind[])[]>((all, kind) => [...all, ...all.map((some) => [...some, kind])], [[]]);
/** The joints of hers that each change lies by, and how near, in her heights. */
const LIES: Readonly<Record<Kind, readonly (readonly [bone: string, near: number])[]>> = {
  spin: [["fist-1", 0.06], ["fore-1", 0.06], ["sleeve-1", 0.06]],
  flip: [["crown", 0.22]],
  hands: [["curl0b1", 0.04], ["curl0b-1", 0.04]],
  grind: [["fore1", 0.06], ["shin1", 0.06]],
};
const seen = (node: T.Object3D | null): boolean => node === null || (node.visible && seen(node.parent));
const changeOf = (node: T.Object3D | null): string | null => (node === null ? null : node.name.startsWith("change:") ? node.name.slice(7) : changeOf(node.parent));

/** What is wrong with the changes on her as she stands now: one that is not hers, not there, or not where it belongs. */
function wrongOn(root: T.Object3D, gods: readonly Kind[]): string[] {
  settle(root);
  const wrong: string[] = [], at = new T.Vector3(), joint = new T.Vector3(), on = new Map<string, T.Vector3[]>();
  const hers = new Map(meshesOf(root).flatMap((mesh) => (mesh instanceof T.SkinnedMesh ? mesh.skeleton.bones : [])).filter((bone) => bone.name !== "").map((bone) => [bone.name, bone]));
  if (!hers.has("crown")) return ["she is not in the body out of her file"];
  const tall = 1.8 * hers.get("crown")!.getWorldScale(new T.Vector3()).x;
  for (const mesh of meshesOf(root)) {
    const god = changeOf(mesh);
    if (god === null || !seen(mesh)) continue;
    const corners = on.get(god) ?? on.set(god, []).get(god)!, { count } = mesh.geometry.getAttribute("position");
    for (let i = 0; i < count; i += 9) corners.push(cornerOf(mesh, i, at).clone());
  }
  for (const god of KINDS) {
    const corners = on.get(god);
    if (!gods.includes(god)) { if (corners) wrong.push(`${god} is on her, and did nothing`); continue; }
    if (!corners) { wrong.push(`${god} is not on her`); continue; }
    for (const [bone, near] of LIES[god]) {
      hers.get(bone)!.getWorldPosition(joint);
      const off = Math.min(...corners.map((c) => c.distanceTo(joint))) / tall;
      if (!(off < near)) wrong.push(`${god} is ${off.toFixed(2)} from her ${bone}`);
    }
  }
  return wrong;
}

describe("what the gods have changed on her", () => {
  it("is on her in every fight and every picture, whichever gods it was, whatever hangs on her and whatever she has in her hands", async () => {
    const wrong: string[] = [], told = (where: string, all: readonly string[]): void => void wrong.push(...all.map((what) => `${where}: ${what}`));
    // On the stage, in the copy of her a slow line brings first and in her whole file, in every trick with the golden hand beside her.
    for (const copy of ["first", "whole"] as const) {
      line.first = copy === "first";
      await (copy === "first" ? fetchFirstCopy("scuff") : fetchEveryBody());
      for (const gods of CHOICES) {
        const cast = vigil.makeCast(heroArt(gods)), moves = [null, ...FIVES, ...(copy === "whole" && gods.length === KINDS.length ? Object.keys(POOL) : [])];
        expect(cast.root.getObjectByName("golden-hand"), "the golden hand stands with her").toBeDefined();
        moves.forEach((name, i) => {
          cast.animate(1 + i, 0, 0, name === null ? null : { name, at: 0.5, began: i } as never, undefined as never);
          told(`${copy} ${heroArt(gods)} ${name ?? "rolls"}`, wrongOn(cast.root, gods));
        });
      }
    }
    for (const close of [true, false]) for (const gods of CHOICES) {
      const she = sitter("player", 0, "asked", close, gods);
      she.pose("roll", 0.4);
      she.settle();
      told(`a picture ${close ? "close" : "far"} of ${heroArt(gods)}`, wrongOn(she.root, gods));
    }
    // In every card's picture, with all that it hangs on her and puts in her hands.
    for (const slug of COVERED) {
      const c = coverOf(slug), { sitters, strike } = standCover(slug, c, LIGHTS[c.light ?? lightOf(slug)], 2), she = sitters[0]!.root, was = new Set(meshesOf(she));
      given(she, KINDS);
      if (c.she === undefined) told(slug, wrongOn(she, KINDS));
      for (const mesh of meshesOf(she)) if (!was.has(mesh)) mesh.removeFromParent();
      strike();
    }
    expect(wrong).toEqual([]);
  });
});
