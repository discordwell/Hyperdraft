// Whole runs by arm on the scaffold, played (src/census.ts, census-read.ts), paired by seed.

import { describe, expect, it } from "vitest";
import type { CardDef, Game } from "@yard/core";
import { newRun, seed } from "@yard/core";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { CENSUS_DEAD, Pool, censusDeck, knownGame, packArms, pairBy, playArms, scoreOf, statedRoutesOf, unpackArms } from "../src/index.ts";
import type { ArmResult, CensusArm } from "../src/index.ts";

const LOOK = "scaffold_look";
const HEAVY = "scaffold_heavy";
const cards = scaffold.content.cards as Readonly<Record<string, CardDef>>;
const look = cards[LOOK] as CardDef & { type: "skill" };
const never = { ...look.base, cost: 9, effect: [] };
/** The scaffold with its draw card never playable: it does nothing a card never played would not. */
const dud: Game = { ...scaffold, content: { ...scaffold.content, cards: { ...scaffold.content.cards, [LOOK]: { ...look, base: never, upgraded: never } } as Game["content"]["cards"] } };

const arm = (id: string, added: readonly string[], draft: CensusArm["draft"] = "none"): CensusArm => ({ id, player: "p", added, draft });

async function play(game: Game, name: string, arms: readonly CensusArm[], runs = 24): Promise<ReadonlyMap<string, ArmResult>> {
  const ref = { module: `test:${name}`, export: "game" };
  knownGame(ref, game);
  const out = await playArms({ pool: new Pool(0), ref, difficulty: "hard", runs, seedPool: "dev", from: 0, per: 12, engine: [] }, arms.map((a) => ({ arm: a, bot: { bot: "t2" as const } })));
  return new Map(out.map((a) => [a.arm.id, a] as const));
}

describe("whole runs by arm", () => {
  it("prices a card never playable as the dead card run for run, and a plain heavy hit above it", async () => {
    const m = await play(dud, "arms-dud", [arm("dead", [CENSUS_DEAD]), arm("look", [LOOK]), arm("heavy", [HEAVY])]);
    expect(pairBy(m.get("look")!, m.get("dead")!, scoreOf)).toMatchObject({ mean: 0, n: 24 });
    expect(m.get("look")!.runs).toEqual(m.get("dead")!.runs);
    expect(pairBy(m.get("heavy")!, m.get("dead")!, scoreOf).lo).toBeGreaterThan(0);
    // As a result file keeps them: packed rows read back as the same runs.
    const arms = [...m.values()];
    expect(unpackArms(JSON.parse(JSON.stringify(packArms(arms))))).toEqual(arms);
  }, 120_000);

  // The second game's WHY ask 11: `sim:runs --card` dealt the starter a tier down on a game whose starter starts above
  // tier 0. An arm builds its own deck: the starter and every added card at the starter's tier.
  it("deals the starter and an added card at the starter's tier", () => {
    const raised: Game = { ...scaffold, content: { ...scaffold.content, tuning: { ...scaffold.content.tuning, starterTier: 1 } } };
    const s = newRun(raised, { seed: seed(1), difficulty: "hard", deck: censusDeck(raised, "hard", [HEAVY]) });
    const tiers = Object.values(s.run.deck).filter((c) => c.card !== raised.content.hardJunk).map((c) => c.tier);
    expect(tiers.length).toBe(raised.content.starterDeck.length + 1);
    expect(new Set(tiers)).toEqual(new Set([1]));
  });

  it("reads a game's stated route decks at the boundary", () => {
    expect(statedRoutesOf(undefined, cards)).toEqual([]);
    expect(statedRoutesOf([{ id: "hits", cards: [HEAVY, LOOK] }], cards)).toEqual([{ id: "hits", cards: [HEAVY, LOOK] }]);
    expect(() => statedRoutesOf([{ id: "hits", cards: ["no_such_card"] }], cards)).toThrow(/the game's own card ids/);
    expect(() => statedRoutesOf([{ id: "a:b", cards: [HEAVY] }], cards)).toThrow(/no colon/);
    expect(() => statedRoutesOf({ id: "hits" }, cards)).toThrow(/a list/);
  });
});
