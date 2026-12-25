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
const heavy = cards[HEAVY] as CardDef & { type: "attack" };
const strong = { ...heavy.base, cost: 1, effect: [{ op: "damage" as const, amount: 40, times: 1, target: { sel: "chosen" as const } }] };
const tougher = (hp: number): number => Math.round(hp * 2.5);
/**
 * The scaffold with its draw card never playable (it does nothing a card never played would not), its heavy hit at 40
 * for 1 energy, and foes with two and a half times the health, so that a starter alone does not win every run.
 */
const planted: Game = {
  ...scaffold,
  content: {
    ...scaffold.content,
    cards: { ...scaffold.content.cards, [LOOK]: { ...look, base: never, upgraded: never }, [HEAVY]: { ...heavy, base: strong, upgraded: strong } } as Game["content"]["cards"],
    enemies: Object.fromEntries(Object.entries(scaffold.content.enemies).map(([k, e]) => [k, { ...e, hp: tougher(e.hp), ...(e.hardBaseHp === undefined ? {} : { hardBaseHp: tougher(e.hardBaseHp) }) }])) as Game["content"]["enemies"],
  },
};

const arm = (id: string, added: readonly string[], draft: CensusArm["draft"] = "none"): CensusArm => ({ id, player: "p", added, draft });

async function play(game: Game, name: string, arms: readonly CensusArm[], runs = 24): Promise<ReadonlyMap<string, ArmResult>> {
  const ref = { module: `test:${name}`, export: "game" };
  knownGame(ref, game);
  const out = await playArms({ pool: new Pool(0), ref, difficulty: "hard", runs, seedPool: "dev", from: 0, per: 12, engine: [] }, arms.map((a) => ({ arm: a, bot: { bot: "t2" as const } })));
  return new Map(out.map((a) => [a.arm.id, a] as const));
}

describe("whole runs by arm", () => {
  // Promise: what a card is worth, as told: one nobody can play is worth nothing, a far heavier hit more (2026-12-11).
  it("prices a card never playable as the dead card run for run, and a far heavier hit above it", async () => {
    const m = await play(planted, "arms-planted", [arm("dead", [CENSUS_DEAD]), arm("look", [LOOK]), arm("heavy", [HEAVY])]);
    expect(pairBy(m.get("look")!, m.get("dead")!, scoreOf)).toMatchObject({ mean: 0, n: 24 });
    expect(m.get("look")!.runs).toEqual(m.get("dead")!.runs);
    expect(pairBy(m.get("heavy")!, m.get("dead")!, scoreOf).lo).toBeGreaterThan(0);
    // As a result file keeps them: packed rows read back as the same runs.
    const arms = [...m.values()];
    expect(unpackArms(JSON.parse(JSON.stringify(packArms(arms))))).toEqual(arms);
  }, 120_000);

  // The second game's WHY ask 11: `sim:runs --card` dealt the starter a tier down on a game whose starter starts above
  // tier 0. An arm builds its own deck: the starter and every added card at the starter's tier.
  // Bug 2026-12-11: a game whose starter starts a tier up was measured with its starter a tier down.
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
