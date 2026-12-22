// The dud census on the scaffold, played (src/census.ts, census-read.ts; harness unit HS-B): whole runs by the search,
// paired by seed. A card made never playable pays exactly what a card never played pays, and fails; a plain heavy hit
// pays. A rule that deals that card into every first hand is found by what it did, its card read dealt first and dealt
// as any other, and the rule lowers the deck; kept out of the rule, the card is in the first hand as an even deal gives.

import { describe, expect, it } from "vitest";
import type { CardDef, CardUid, Game, Mechanic } from "@yard/core";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { newRun, seed } from "@yard/core";
import { join } from "node:path";
import { Pool, censusDeck, evenChance, judgeCensus, knownGame, measureCensus, packArms, unpackArms, whyOf } from "../src/index.ts";
import type { CensusMeasured } from "../src/index.ts";

const DUD = "scaffold_look";
const cards = scaffold.content.cards as Readonly<Record<string, CardDef>>;
const look = cards[DUD] as CardDef & { type: "skill" };
const never = { ...look.base, cost: 9, effect: [] };
/** The scaffold with its draw card never playable: it does nothing a card never played would not. */
const dud: Game = { ...scaffold, content: { ...scaffold.content, cards: { ...scaffold.content.cards, [DUD]: { ...look, base: never, upgraded: never } } as Game["content"]["cards"] } };
/** And a rule that deals it into every first hand: the defining module's fight start moves it to the pile's top. */
const defining: Mechanic = {
  ...dud.rules.mechanics.defining,
  init: (es) => {
    const piles = es.enc.piles as { unseen: CardUid[] };
    const is = (u: CardUid): boolean => es.run.deck[u]?.card === DUD;
    piles.unseen = [...piles.unseen.filter(is), ...piles.unseen.filter((u) => !is(u))];
    return null;
  },
};
// A hand of three and little health, so a card dealt first in every fight is a third of the first turn and costs runs.
const dealt: Game = { ...dud, content: { ...dud.content, economy: { ...dud.content.economy, maxHp: 24 }, tuning: { ...dud.content.tuning, draw: 3 } }, rules: { ...dud.rules, mechanics: { ...dud.rules.mechanics, defining } } };

async function census(game: Game, name: string, runs = 24, parts?: { readonly file: string; readonly names: readonly ("beside" | "silent")[] }): Promise<CensusMeasured> {
  const ref = { module: `test:${name}`, export: "game" };
  knownGame(ref, game);
  const pool = new Pool(0);
  const players = [{ name: "strongest", what: "the search", spec: { bot: "t2" as const } }];
  const offered = ["scaffold_look", "scaffold_heavy"];
  const arms = await measureCensus({ pool, ref, game, difficulty: "hard", players, cards: offered, runs, seedPool: "dev", from: 0, per: 12, engine: [], payLine: 0, ...(parts === undefined ? {} : { parts }), log: () => {} });
  return { tool: "discover:census", game: name, contentHash: "t", engineHash: "t", playerHash: "t", difficulty: "hard", players, seeds: { pool: "dev", from: 0, runs }, starter: [], deck: [], cards: offered.map((c) => ({ card: c, name: c })), engine: [], arms, spent: { runs: 0, threadHours: 0 } };
}

describe("the dud census, played", () => {
  it("fails a card never playable and passes a plain heavy hit", async () => {
    const m = await census(dud, "dud");
    // As a result file keeps it: packed rows read back as the same runs.
    expect(unpackArms(JSON.parse(JSON.stringify(packArms(m.arms))))).toEqual(m.arms.map((a) => ({ arm: a.arm, runs: a.runs, agg: a.agg })));
    const j = judgeCensus(m, { pay: 0, flips: true });
    expect(j.duds.map((c) => c.card)).toEqual([DUD]);
    expect(j.duds[0]!.pay.mean).toBe(0);
    expect(j.cards.find((c) => c.card === "scaffold_heavy")!.verdict).toBe("pays");
    expect(j.rules).toEqual([]);
    // LN79 for a game with no routes: the failing card is read again in the deck the census's table drafter grows, and
    // a card never playable pays nothing there either.
    const grown = m.arms.find((a) => a.arm.id === `strongest:card:${DUD}:grown`)!;
    expect(typeof grown.arm.draft === "object" && "table" in grown.arm.draft ? Object.keys(grown.arm.draft.table).sort() : []).toEqual(["scaffold_heavy", "scaffold_look"]);
    expect(m.arms.some((a) => a.arm.id === "strongest:grown:dead")).toBe(true);
    expect(m.arms.some((a) => a.arm.id === "strongest:card:scaffold_heavy:grown")).toBe(false);
    expect(j.duds[0]!.grown).not.toBeNull();
  }, 120_000);

  it("finds a rule that deals a card first by what it did, and reads the card dealt as any other", async () => {
    const m = await census(dealt, "dealt", 96);
    const j = judgeCensus(m, { pay: 0, flips: true });
    const rule = j.rules.find((r) => r.card === DUD)!;
    expect(rule.first).toBe(1);
    expect(rule.effect.mean).toBeLessThan(0);
    expect(rule.lowers).toBe(true);
    const any = m.arms.find((a) => a.arm.id === `strongest:card:${DUD}:dealt-any`)!;
    expect(any.agg.first[DUD]!.with / any.agg.fights).toBeLessThan(0.75);
    // An even deal of a hand of three from the scaffold's twelve cards and the read card: 3 of 13.
    expect(any.agg.first[DUD]!.even / any.agg.fights).toBeCloseTo(3 / 13, 1);
    expect(j.duds.find((c) => c.card === DUD)!.parts!.first!.asAny).not.toBeNull();
  }, 120_000);

  // The second game's WHY ask 11: `sim:runs --card` dealt the starter a tier down on a game whose starter starts above
  // tier 0. The census builds its own deck: the starter and every added card at the starter's tier.
  it("deals the starter and an added card at the starter's tier", () => {
    const raised: Game = { ...scaffold, content: { ...scaffold.content, tuning: { ...scaffold.content.tuning, starterTier: 1 } } };
    const s = newRun(raised, { seed: seed(1), difficulty: "hard", deck: censusDeck(raised, "hard", ["scaffold_heavy"]) });
    const tiers = Object.values(s.run.deck).filter((c) => c.card !== raised.content.hardJunk).map((c) => c.tier);
    expect(tiers.length).toBe(raised.content.starterDeck.length + 1);
    expect(new Set(tiers)).toEqual(new Set([1]));
  });

  it("reads a card that does not pay in a part its game states", async () => {
    const file = join(import.meta.dirname, "fixtures", "census-parts.ts");
    const m = await census(dud, "parts", 24, { file, names: ["silent"] });
    // A card that pays nothing, at a line of nothing, sits on the line: the parts are read for it whatever its verdict.
    const c = judgeCensus(m, { pay: 0, flips: true }).cards.find((x) => x.card === DUD && x.player === "strongest")!;
    expect(c.verdict).not.toBe("pays");
    expect(c.parts!.stated.silent!.mean).toBeGreaterThan(0);
    expect(whyOf(c)).toMatch(/silent to the risk module it pays \+/);
  }, 120_000);

  it("reads an even deal's chance of a card in the first hand exactly, copies and all", () => {
    expect(evenChance(12, 1, 5)).toBeCloseTo(5 / 12, 10);
    expect(evenChance(12, 2, 5)).toBeCloseTo(1 - (7 * 6) / (12 * 11), 10);
    expect(evenChance(4, 2, 5)).toBe(1);
    expect(evenChance(12, 0, 5)).toBe(0);
  });
});
