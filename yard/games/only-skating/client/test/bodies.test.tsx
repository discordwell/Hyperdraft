// The foes whose bodies come out of files (bodies.ts): each file the table names is there, is what a figure needs and costs
// no more than one may (the shell's node/figures.ts), and is fetched before the fight that stands somebody in it.
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/bodies.test.tsx

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { BUDGET, costsOf, overBudget, withSmallPictures } from "../../../../packages/shell/node/figures.ts";
import type { MapFacts } from "../../../../packages/shell/src/page.ts";
import { PATCHES } from "../../audio/patches.ts";
import { game } from "../../content/index.ts";
import type { Body, BodyId } from "../bodies.ts";
import { BODIES, WHOSE, bodiesAt, bodiesIn, hasLegs, standsIn } from "../bodies.ts";
import { bodiesAhead } from "../sets-ahead.ts";

const fileOf = (id: string): string => join(import.meta.dirname, `../skin/figures/${id}.glb`);
const IDS = Object.keys(BODIES) as BodyId[];
/** The names of a file's nodes. */
const namesIn = (glb: Buffer): readonly string[] => (JSON.parse(glb.toString("utf8", 20, 20 + glb.readUInt32LE(12))) as { nodes: { name?: string }[] }).nodes.map((n) => n.name ?? "");

describe("the bodies out of files", () => {
  it("each has its file, with the clips a fight asks for, inside what one may cost", () => {
    for (const id of IDS) {
      expect(existsSync(fileOf(id)), id).toBe(true);
      expect(overBudget(costsOf(readFileSync(fileOf(id)))), id).toEqual([]);
    }
  });

  it("goes to a hand's screen with smaller pictures and the same shapes", async () => {
    for (const id of IDS) {
      const whole = readFileSync(fileOf(id)), small = await withSmallPictures(whole), [a, b] = [costsOf(whole), costsOf(small)];
      expect(Math.max(...b.pictures), id).toBeLessThanOrEqual(BUDGET.picture / 2);
      expect({ ...b, pictures: 0, bytes: 0 }, id).toEqual({ ...a, pictures: 0, bytes: 0 });
      expect(b.bytes, id).toBeLessThan(a.bytes);
    }
  });

  it("names only foes, parts and sounds there are", () => {
    for (const [foe, { body, without = [] }] of Object.entries(WHOSE) as [string, NonNullable<(typeof WHOSE)[string]>][]) {
      if (foe !== "player") expect(game.content.enemies, foe).toHaveProperty(foe);
      for (const part of without) expect(namesIn(readFileSync(fileOf(body))), `${foe} without ${part}`).toContain(part);
    }
    for (const id of IDS) {
      const body: Body = BODIES[id];
      if (body.posed) continue;
      if (body.breaks !== undefined) expect(namesIn(readFileSync(fileOf(id))), id).toContain(body.breaks);
      expect(PATCHES, id).toHaveProperty([body.foot]);
    }
  });

  it("knows who steps in later in a fight, and has the next fight's bodies fetched before the rest of the act's", () => {
    expect(bodiesIn("a1_first_boots")).toEqual(["trooper"]);
    expect(bodiesIn("a2_larder")).toEqual(["brute"]);
    const stop = (id: string, name: string) => ({ id, kind: "fight", name }) as unknown as MapFacts["stops"][number];
    const larder = (game.content.cases as Readonly<Record<string, { readonly name: string }>>)["a2_larder"]!.name;
    expect(bodiesAhead([stop("s", larder)], { s: true }, 2)[0]).toBe("brute");
    expect(bodiesAt("larder")).toEqual(["brute"]);
    // From Act 1 on, those of Act 2 come last.
    expect(bodiesAhead([], {}, 1)).toEqual(["trooper", "brute"]);
  });

  it("has a foe on legs of its own only where his body was here as the fight began", () => {
    standsIn(["brute"]);
    expect([hasLegs("brute"), hasLegs("trooper"), hasLegs("crawler")]).toEqual([true, false, false]);
    standsIn([]);
    expect(hasLegs("brute")).toBe(false);
  });
});
