// The foes whose bodies come out of files (bodies.ts): each file the table names is there, is what a figure needs and costs
// no more than one may (the shell's node/figures.ts), and is fetched before the fight that stands somebody in it.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { costsOf, overBudget } from "../../../../packages/shell/node/figures.ts";
import { firstCopy } from "../../../../packages/shell/node/first-copy.ts";
import type { MapFacts } from "../../../../packages/shell/src/page.ts";
import { PATCHES } from "../../audio/patches.ts";
import { BAILIFF_OF } from "../../content/gods.ts";
import { game } from "../../content/index.ts";
import type { Body, BodyId } from "../bodies.ts";
import { BODIES, WHOSE, bodiesIn, bodiesOf, whoseBody } from "../bodies.ts";
import { LESSON_FOES, fightIn, lesson, steps } from "../lesson.ts";
import { bodiesAhead } from "../sets-ahead.ts";

// What is held here is for whoever is not painted yet: nobody is.
vi.mock("../painted-spans.ts", () => ({ PAINTED: {} }));

const fileOf = (id: string): Buffer => readFileSync(join(import.meta.dirname, `../skin/figures/${id}.glb`));
const IDS = Object.keys(BODIES) as BodyId[];
/** The names of a file's nodes. */
const namesIn = (glb: Buffer): readonly string[] => (JSON.parse(glb.toString("utf8", 20, 20 + glb.readUInt32LE(12))) as { nodes: { name?: string }[] }).nodes.map((n) => n.name ?? "");

describe("the bodies out of files", () => {
  it("each has its file, with the clips a fight asks for, inside what one may cost", () => {
    for (const id of IDS) expect(overBudget(costsOf(fileOf(id))), id).toEqual([]);
  });

  it("comes over a slow line in a first copy that is fit to stand in his place", { timeout: 60_000 }, async () => {
    // Regression: the bodies of a new player's first fight, 1.7 MB, came over a line of 75 KB a second a quarter of a minute after she stood in it.
    let first = 0;
    for (const id of IDS) {
      const whole = fileOf(id), copy = await firstCopy(whole), [a, b] = [costsOf(whole), costsOf(copy)];
      expect([b.materials, b.bones, b.clips, namesIn(copy)], id).toEqual([a.materials, a.bones, a.clips, namesIn(whole)]);
      expect(b.triangles / a.triangles, id).toBeGreaterThan(0.45);
      if (bodiesOf(["player", "trooper"]).includes(id)) first += b.bytes;
    }
    expect(first).toBeLessThan(800_000);
  });

  it("names only foes, parts, joints and sounds there are", () => {
    for (const [foe, { body, without = [] }] of Object.entries(WHOSE) as [string, NonNullable<(typeof WHOSE)[string]>][]) {
      if (foe !== "player") expect(game.content.enemies, foe).toHaveProperty(foe);
      expect(namesIn(fileOf(body)), foe).toEqual(expect.arrayContaining([...without]));
    }
    const limbs = ["sleeve", "fore", "fist", "leg", "shin", "shoe"].flatMap((j) => [`${j}1`, `${j}-1`]);
    for (const id of IDS) {
      const body: Body = BODIES[id], has = namesIn(fileOf(id));
      // What a figure goes, strikes and falls by.
      if (id === "crawler") expect(has).toEqual(expect.arrayContaining(["crown", "weapon", "stone", ...Array.from({ length: 8 }, (_, i) => `ring${i + 2}`), ...Array.from({ length: 10 }, (_, i) => `foot${i}`)]));
      else if (costsOf(fileOf(id)).joints) expect(has, id).toEqual(expect.arrayContaining(["hips", "body", "crown", ...limbs]));
      if (body.posed) continue;
      if (body.breaks !== undefined) expect(has, id).toContain(body.breaks);
      for (const sound of [body.foot, body.plate, body.lies]) if (sound !== undefined && sound !== null) expect(PATCHES, id).toHaveProperty([sound]);
    }
  });

  it("stands every Bailiff there is in the one body, each with his own god's sign and the rails' own with none", () => {
    const signs = namesIn(fileOf("bailiff")).filter((n) => n.startsWith("sign-")), all = Object.keys(game.content.enemies).filter((f) => f.includes("bailiff"));
    expect(all).toHaveLength(5);
    for (const foe of all) {
      const wears = whoseBody(`enemy/${foe}`)!, god = Object.entries(BAILIFF_OF).find(([, f]) => f === foe)?.[0];
      expect([wears.body, signs.filter((sign) => !wears.without!.includes(sign))], foe).toEqual(["bailiff", god === undefined ? [] : [`sign-${god}`]]);
    }
  });
});

describe("whose bodies are fetched", () => {
  it("are everybody's who may stand in the fight: who steps in later, and a debt's Bailiff where one can come", () => {
    expect(["a1_first_boots", "a2_larder", "a3_early", "a3_oath"].map((c) => bodiesIn(c))).toEqual([["scuff", "trooper"], ["scuff", "brute"], ["scuff", "bailiff"], ["scuff", "oathless", "bailiff"]]);
  });

  it("are the next fight's before the rest of the act's", () => {
    const next = { id: "s", kind: "fight", name: game.content.cases["a2_larder" as never]!.name } as unknown as MapFacts["stops"][number], rest = bodiesAhead([], {}, 2);
    expect(bodiesAhead([next], { s: true }, 2).slice(0, 2)).toEqual(["scuff", "brute"]);
    expect(rest.toSorted()).toEqual(bodiesAhead([next], { s: true }, 2).toSorted());
  });

  it("are those of everybody the lesson stands before her, though no first fight has them", () => {
    const foes = ["player", ...steps().flatMap((step) => fightIn(lesson.run(step.state)).enemies.map((e) => e.enemy as string))];
    expect([...new Set([...bodiesIn("a1_first_boots"), ...bodiesOf(LESSON_FOES)])].toSorted()).toEqual([...bodiesOf(foes)].toSorted());
  });
});
