// Every odds the bible states for a pattern is what the pattern produces,
// within 5 points over 400 seeds (part 3 section 3: "stated odds are within a
// tolerance of simulated frequencies"). The rolls are the engine's own: the
// keyed pick of rule 48 with "never twice in a row", turn by turn.

import { describe, expect, it } from "vitest";
import type { ActionId, PatternDef, RunState } from "@yard/core";
import { encounterKey, rngKeys, rollPick, seed } from "@yard/core";
import { content, GOON, WINE_CELLAR } from "../src/index.ts";

const SEEDS = 400;
const TURNS = 9;
const TOLERANCE = 0.05;

/** The picks a pattern makes on turns 1 to TURNS of one encounter. */
function picks(pattern: PatternDef, runSeed: number): ActionId[] {
  const then = pattern.then;
  if (then.kind !== "pick" || pattern.opener.length > 0) throw new Error("only openerless picks state odds today");
  const run = { seed: seed(runSeed), forced: {} } as unknown as RunState;
  const out: ActionId[] = [];
  let last: ActionId | null = null;
  for (let turn = 1; turn <= TURNS; turn++) {
    last = rollPick(run, rngKeys.intent(encounterKey(WINE_CELLAR, null), { actor: "enemy", uid: 1 as never }, turn), then.options, last);
    out.push(last);
  }
  return out;
}

/** Share of `hits` among `of`, over every seed. */
function share(pattern: PatternDef, hits: (prev: ActionId | null, now: ActionId) => boolean, of: (prev: ActionId | null, now: ActionId) => boolean): number {
  let n = 0;
  let k = 0;
  for (let s = 1; s <= SEEDS; s++) {
    let prev: ActionId | null = null;
    for (const now of picks(pattern, s * 7919 + 13)) {
      if (of(prev, now)) {
        n++;
        if (hits(prev, now)) k++;
      }
      prev = now;
    }
  }
  return k / n;
}

const always = () => true;

describe("section 6.4's stated odds", () => {
  const goon = content.enemies[GOON]!.pattern;
  it("Goon: punches or grabs at even odds", () => {
    expect(Math.abs(share(goon, (_, now) => now === "punch", (prev) => prev === null) - 1 / 2)).toBeLessThanOrEqual(TOLERANCE);
    expect(Math.abs(share(goon, (_, now) => now === "grab", (prev) => prev === "punch") - 1 / 2)).toBeLessThanOrEqual(TOLERANCE);
  });
  it("Goon: never grabs twice in a row", () => {
    expect(share(goon, (prev, now) => prev === "grab" && now === "grab", always)).toBe(0);
  });
  it("Goon: so it punches about 2 turns in 3", () => {
    expect(Math.abs(share(goon, (_, now) => now === "punch", always) - 2 / 3)).toBeLessThanOrEqual(TOLERANCE);
  });
});

describe("section 7.1's stated odds", () => {
  it("the wine cellar's Scene: 1 or 2 Sewer Rats arrive, about even odds", () => {
    const scene = content.cases[WINE_CELLAR]!.scene.pattern!;
    expect(Math.abs(share(scene, (_, now) => now === "two_rats", always) - 1 / 2)).toBeLessThanOrEqual(TOLERANCE);
  });
});
