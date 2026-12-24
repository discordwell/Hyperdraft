// Every relic offered can be left, in every game: a hard fight's and a boss's choice list `leaveRelic` beside each relic,
// and leaving takes none. The owner, 2026-12-22, of gifts with drawbacks: "it would be nice to be able to avoid taking them
// if we desire". It was a line of content a game had to ask for, and three of six had not.

import { describe, expect, it } from "vitest";
import type { Game, GameState, RelicId } from "../../src/index.ts";
import { cloneState, legalActions, newRun, relicPool, rewardCards, rngKeys, rollCardOffer, rollRelics, seed, step } from "../../src/index.ts";
import { noir } from "../../../content-noir/src/index.ts";

const game = noir as unknown as Game;

/** A run standing on a reward page whose open choice is `choice` of two relics. */
function offered(choice: "eliteRelic" | "bossRelic"): GameState {
  const s = cloneState(newRun(game, { seed: seed(2), difficulty: "regular" }));
  const options = Object.keys(game.content.relics).slice(0, 2) as RelicId[];
  return { ...s, screen: { screen: "reward", queue: [{ choice, options }], later: [], followUps: [], bossClosed: false } };
}

describe("a relic choice", () => {
  it.each([["a hard fight", "eliteRelic"], ["a boss", "bossRelic"]] as const)("of %s can be left, taking none", (_, choice) => {
    const s = offered(choice);
    expect(legalActions(game, s).map((l) => l.action.t)).toEqual(expect.arrayContaining(["takeRelic", "leaveRelic"]));
    const r = step(game, s, { t: "leaveRelic" });
    expect(r.ok && r.state.run.relics).toEqual(s.run.relics);
  });
});

// Regression (from play, 2026-12-22): a run was offered, after its second boss, the relic it had passed over after its
// first, with others of the bosses' still unseen. `Economy.leftLast` draws what was left last.
describe("a relic offered and left", () => {
  const last: Game = { ...game, content: { ...game.content, economy: { ...game.content.economy, leftLast: true } } };
  const { leftLast: _left, ...asAnyOther } = game.content.economy;
  const plain: Game = { ...game, content: { ...game.content, economy: asAnyOther } };
  const bosses = Object.values(game.content.relics).filter((r) => r.rarity === "boss").map((r) => r.id);
  const key = rngKeys.bossRelics(2);
  const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8];

  /** What a boss offers a run that holds `holds`, just after `left` was offered and left, or taken if it is `takes`. */
  function next(g: Game, n: number, left: readonly RelicId[], holds: readonly RelicId[] = [], takes?: RelicId): { readonly options: readonly RelicId[]; readonly before: GameState } {
    const s = cloneState(newRun(g, { seed: seed(n), difficulty: "regular" }));
    s.run.relics = [...holds];
    const before: GameState = { ...s, screen: { screen: "reward", queue: [{ choice: "bossRelic", options: left }], later: [{ choice: "bossRelic", key }], followUps: [], bossClosed: false } };
    const r = step(g, before, takes === undefined ? { t: "leaveRelic" } : { t: "takeRelic", relic: takes });
    if (!r.ok || r.state.screen.screen !== "reward") throw new Error("no second choice");
    const open = r.state.screen.queue[0];
    if (open?.choice !== "bossRelic") throw new Error(`a ${open?.choice} choice`);
    return { options: open.options, before };
  }
  const drawnAsEver = (g: Game, s: GameState): readonly RelicId[] => rollRelics(g, s.run, key, relicPool(g, s.run, ["boss"]), 3, 0);

  it("is not offered again while the others are enough, whether none was taken or one", () => {
    for (const n of SEEDS) {
      const left = bosses.slice(0, 3);
      expect(next(last, n, left).options.filter((r) => left.includes(r)), `seed ${n}`).toEqual([]);
      const took = next(last, n, left, [], left[0]).options;
      expect(took, `seed ${n}`).toHaveLength(3);
      expect(took.filter((r) => left.includes(r)), `seed ${n}`).toEqual([]);
    }
  });

  it("fills the places the others are too few for, after them", () => {
    const left = bosses.slice(0, 4);
    const unseen = bosses.slice(4, 5);
    for (const n of SEEDS) {
      const { options } = next(last, n, left, bosses.slice(5));
      expect(options, `seed ${n}`).toHaveLength(3);
      expect(options[0], `seed ${n}`).toBe(unseen[0]);
      expect(options.slice(1).every((r) => left.includes(r)), `seed ${n}`).toBe(true);
    }
  });

  it("is drawn as any other in a game that does not say so, and with nothing left the draw is the same in both", () => {
    const left = bosses.slice(0, 3);
    const offers = SEEDS.map((n) => {
      const { options, before } = next(plain, n, left);
      expect(options, `seed ${n}`).toEqual(drawnAsEver(plain, before));
      const none = next(last, n, []);
      expect(none.options, `seed ${n}`).toEqual(drawnAsEver(last, none.before));
      return options;
    });
    expect(offers.flat().some((r) => left.includes(r))).toBe(true);
  });

  // Regression (a player on Hard, 2026-12-24): twice in an evening two of a boss's three relics took your Hunch.
  it("never stands beside another with the same catch while there are others", () => {
    const catches = (rs: readonly RelicId[]): number => rs.filter((r) => game.content.relics[r]!.apart === "no Hunch").length;
    const seeds = Array.from({ length: 60 }, (_, i) => i + 1);
    const shown = seeds.map((n) => catches(next(game, n, []).options));
    expect([Math.max(...shown), shown.includes(1)]).toEqual([1, true]);
  });
});

// Regression (a player on Hard, 2026-12-24): one rare card was offered four times in an evening, three of them in one run.
describe("a rare card offered and left", () => {
  it("comes back only when every other rare has been", () => {
    const rares = rewardCards(game).filter((c) => c.rarity === "rare").map((c) => c.id);
    const run = cloneState(newRun(game, { seed: seed(3), difficulty: "hard" })).run;
    const shown: string[] = [];
    for (let boss = 1; shown.length + 3 <= rares.length; boss++) {
      const offer = rollCardOffer(game, run, rngKeys.offer(`a1-boss-${boss}` as never), "boss").map((o) => o.card);
      run.leftBehind = { cards: [...(run.leftBehind?.cards ?? []), ...offer], relics: [] };
      shown.push(...offer);
    }
    expect(new Set(shown).size).toBe(shown.length);
    expect(rollCardOffer(game, run, rngKeys.offer("a1-boss-99" as never), "boss")).toHaveLength(3);
  });
});

describe("the things of a stop", () => {
  const held = (): GameState => ({ ...cloneState(newRun(game, { seed: seed(2), difficulty: "regular" })), screen: { screen: "reward", queue: [{ choice: "thing", options: [{ gives: "gold", n: 50 }] }], later: [], followUps: [], bossClosed: false } });

  it("can be left, taking none", () => {
    const s = held();
    expect(legalActions(game, s).map((l) => l.action.t)).toEqual(["takeThing", "leaveRelic"]);
    const r = step(game, s, { t: "leaveRelic" });
    expect(r.ok && r.state.screen.screen).not.toBe("reward");
    expect(r.ok && r.state.run.gold).toBe(s.run.gold);
  });

  it("wait while work on the deck is looked at: back is to all of them, and a card worked on is the one taken", () => {
    const options = [{ gives: "gold", n: 50 }, { gives: "deck", does: "upgrade", n: 2 }] as const;
    const s: GameState = { ...held(), screen: { screen: "reward", queue: [{ choice: "thing", options: [...options] }], later: [], followUps: [], bossClosed: false } };
    const act = (from: GameState, t: string): GameState => {
      const legal = legalActions(game, from).find((l) => l.key.startsWith(t));
      const r = step(game, from, legal!.action);
      if (!r.ok) throw new Error(`${t} refused`);
      return r.state;
    };
    const looked = act(s, "takeThing:1");
    expect(looked.screen).toMatchObject({ screen: "study", left: 2, back: true });
    const back = act(looked, "finishStudy");
    expect(back.screen).toEqual(s.screen);
    expect(act(back, "takeThing:0").run.gold).toBe(s.run.gold + 50);
    const worked = act(act(back, "takeThing:1"), "upgrade");
    expect(worked.screen).toMatchObject({ screen: "study", left: 1 });
    expect(act(worked, "finishStudy").screen.screen).not.toBe("reward");
  });
});
