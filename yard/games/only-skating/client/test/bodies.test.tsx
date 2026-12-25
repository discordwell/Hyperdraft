// The foes whose bodies come out of files (bodies.ts): each file the table names is there, is what a figure needs and costs
// no more than one may (the shell's node/figures.ts), and is fetched before the fight that stands somebody in it.
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/bodies.test.tsx

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { costsOf, overBudget } from "../../../../packages/shell/node/figures.ts";
import { firstCopy } from "../../../../packages/shell/node/first-copy.ts";
import type { MapFacts } from "../../../../packages/shell/src/page.ts";
import { PATCHES } from "../../audio/patches.ts";
import { BAILIFF_OF } from "../../content/gods.ts";
import { game } from "../../content/index.ts";
import type { Body, BodyId } from "../bodies.ts";
import { BODIES, WHOSE, bodiesAt, bodiesIn, bodiesOf, hasLegs, standsIn, whoseBody } from "../bodies.ts";
import { LESSON_FOES, fightIn, lesson, steps } from "../lesson.ts";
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

  it("comes over a slow line in a first copy that is fit to stand in his place", { timeout: 60_000 }, async () => {
    // Regression: the bodies of a new player's first fight, 1.7 MB, came over a line of 75 KB a second a quarter of a minute after she stood in it.
    let first = 0;
    for (const id of IDS) {
      const whole = readFileSync(fileOf(id)), copy = await firstCopy(whole), [a, b] = [costsOf(whole), costsOf(copy)];
      expect(b, id).toMatchObject({ materials: a.materials, bones: a.bones, clips: a.clips });
      expect(namesIn(copy), id).toEqual(namesIn(whole));
      expect(b.triangles / a.triangles, id).toBeGreaterThan(0.45);
      expect(b.bytes, id).toBeLessThan(620_000);
      if (bodiesOf(["player", "trooper"]).includes(id)) first += b.bytes;
    }
    expect(first).toBeLessThan(800_000);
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
      for (const sound of [body.foot, body.plate, body.lies]) if (sound !== undefined && sound !== null) expect(PATCHES, id).toHaveProperty([sound]);
    }
  });

  it("has every joint a figure goes, strikes and falls by in a file that names them", () => {
    const limbs = ["sleeve", "fore", "fist", "leg", "shin", "shoe"].flatMap((j) => [`${j}1`, `${j}-1`]);
    expect(namesIn(readFileSync(fileOf("crawler")))).toEqual(expect.arrayContaining(["crown", "weapon", "stone", ...Array.from({ length: 8 }, (_, i) => `ring${i + 2}`), ...Array.from({ length: 10 }, (_, i) => `foot${i}`)]));
    for (const id of IDS.filter((i) => i !== "crawler" && costsOf(readFileSync(fileOf(i))).joints)) expect(namesIn(readFileSync(fileOf(id))), id).toEqual(expect.arrayContaining(["hips", "body", "crown", ...limbs]));
  });

  it("stands every Bailiff there is in the one body, each with his own god's sign on the hook and the rails' own with none", () => {
    const signs = namesIn(readFileSync(fileOf("bailiff"))).filter((n) => n.startsWith("sign-")), all = Object.keys(game.content.enemies).filter((f) => f.includes("bailiff"));
    expect(all).toHaveLength(5);
    for (const foe of all) {
      const wears = whoseBody(`enemy/${foe}`), god = Object.entries(BAILIFF_OF).find(([, f]) => f === foe)?.[0];
      expect(wears?.body, foe).toBe("bailiff");
      expect(signs.filter((sign) => !wears!.without!.includes(sign)), foe).toEqual(god === undefined ? [] : [`sign-${god}`]);
    }
  });

  it("knows who steps in later in a fight, and has the next fight's bodies fetched before the rest of the act's", () => {
    expect(bodiesIn("a1_first_boots")).toEqual(["scuff", "trooper"]);
    expect(bodiesIn("a2_larder")).toEqual(["scuff", "brute"]);
    const stop = (id: string, name: string) => ({ id, kind: "fight", name }) as unknown as MapFacts["stops"][number];
    const larder = (game.content.cases as Readonly<Record<string, { readonly name: string }>>)["a2_larder"]!.name;
    expect(bodiesAhead([stop("s", larder)], { s: true }, 2).slice(0, 2)).toEqual(["scuff", "brute"]);
    expect(bodiesAt("larder")).toEqual(["scuff", "brute"]);
    // A debt's Bailiff may step into any of them; from Act 1 on, those of Act 2 come last.
    expect(bodiesAhead([], {}, 1)).toEqual(["scuff", "bailiff", "trooper", "captain", "attendant", "knight", "grimshaw", "brute", "crawler", "cook"]);
    expect(bodiesIn("a3_early")).toEqual(["scuff", "bailiff"]);
  });

  it("has the Bailiff's body here where somebody in the fight can have her sign for one", () => {
    // A run gone on with has seen no map, and what the fight waits for is all that is fetched before its stage is built.
    expect(bodiesIn("a3_oath")).toEqual(["scuff", "oathless", "bailiff"]);
  });

  it("knows the bodies of everybody the lesson stands before her, though no first fight has them", () => {
    const foes = ["player", ...steps().flatMap((step) => fightIn(lesson.run(step.state)).enemies.map((e) => e.enemy as string))];
    expect(bodiesOf(foes)).toContain("attendant");
    expect([...new Set([...bodiesIn("a1_first_boots"), ...bodiesOf(LESSON_FOES)])].sort()).toEqual([...bodiesOf(foes)].sort());
  });

  it("has a foe on legs of its own only where his body was here as the fight began", () => {
    standsIn(["brute"]);
    expect([hasLegs("brute"), hasLegs("trooper"), hasLegs("crawler")]).toEqual([true, false, false]);
    standsIn([]);
    expect(hasLegs("brute")).toBe(false);
  });
});
