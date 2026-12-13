// What a stop of a map pays, said before it is chosen (LN46, the owner: "The harder way is marked as harder and shows
// what it pays before it is chosen"; LN117, LN118): a prize of stated cards (delve's bench, synthesis 12.1: Keld makes
// a Cairn, a Drystone Wall or a Hone), offered as a card choice that may be skipped and joining at the starter's tier;
// and what a game's modules pay at a fight stop (`Mechanic.pays`), in the stop's data and its words.

import { describe, expect, it } from "vitest";
import type { CardDef, CaseId, Game, GameState, MapRules, Mechanic, ModulePay } from "../../src/index.ts";
import { cardId, caseId, legalActions, makeMap, mapFaults, mapView, newRun, observe, seed, step } from "../../src/index.ts";
import { initialRun } from "../../src/run/new-run.ts";
import { MAP, SCAFFOLD_PREFIX, game } from "../../../../games/stub-map/content/index.ts";
import { HARD, game as planned } from "../../../../games/stub-map/content/plan.ts";

const like = (from: string, key: string, name: string): CardDef => ({ ...game.content.cards[cardId(`${SCAFFOLD_PREFIX}${from}`)]!, id: cardId(`${SCAFFOLD_PREFIX}${key}`), name });
const BENCH = [like("look", "cairn", "Cairn"), like("heavy", "wall", "Drystone Wall"), like("brace", "hone", "Hone")];

/** The fixture with a bench of three stated cards, and a starter at tier 1 so a card at the starter's tier is not tier 0. */
function benchGame(cards: readonly string[]): Game {
  const map: MapRules = { ...MAP, kinds: { ...MAP.kinds, bench: { does: { does: "prize", cards: cards.map(cardId) }, word: "Bench", weight: 4 } } };
  const c = game.content;
  return { ...game, content: { ...c, cards: { ...c.cards, ...Object.fromEntries(BENCH.map((x) => [x.id, x])) }, tuning: { ...c.tuning, starterTier: 1 }, map } };
}
const benched = benchGame(BENCH.map((x) => x.id));

const act = (g: Game, s: GameState, key: string): GameState => {
  const r = step(g, s, legalActions(g, s).find((x) => x.key === key)!.action, { events: false });
  if (!r.ok) throw new Error(`${key} refused`);
  return r.state;
};

/** A run walked to its first bench: fights won by a bare loop of first-listed actions, then a path to the bench. */
function atBench(n: number): GameState | null {
  let s = newRun(benched, { seed: seed(n), difficulty: "regular" });
  for (let i = 0; i < 3000 && s.screen.screen !== "over"; i++) {
    const map = s.run.map;
    if (s.screen.screen === "board" && map !== undefined) {
      const bench = legalActions(benched, s).find((l) => l.action.t === "travel" && map.stops.find((x) => x.id === (l.action as { stop: string }).stop)?.kind === "bench");
      if (bench !== undefined) return act(benched, s, bench.key);
    }
    s = act(benched, s, legalActions(benched, s)[0]!.key);
  }
  return null;
}

describe("a prize of stated cards (delve's bench)", () => {
  const states = [1, 2, 3, 4, 5, 6, 7, 8].map(atBench).filter((s): s is GameState => s !== null);

  it("is met on the fixture's maps", () => {
    expect(states.length).toBeGreaterThan(0);
  });

  it("offers its cards as a card choice, each at the starter's tier, which may be skipped", () => {
    for (const s of states) {
      expect(s.screen.screen).toBe("reward");
      const head = s.screen.screen === "reward" ? s.screen.queue[0] : undefined;
      expect(head).toEqual({ choice: "card", options: BENCH.map((x) => ({ card: x.id, tier: 1 })) });
      expect(legalActions(benched, s).map((l) => l.key).filter((k) => !k.startsWith("mech:"))).toEqual([...BENCH.map((x) => `takeCard:${x.id}`), "skipCard"]);
    }
  });

  // The run goes on: the next day starts, or a one-way-on stop is gone straight on along (map-either's rest).
  it("the card taken joins the deck at the starter's tier, and the run goes on", () => {
    const s = states[0]!;
    const taken = act(benched, s, `takeCard:${BENCH[1]!.id}`);
    const joined = Object.values(taken.run.deck).filter((c) => !Object.values(s.run.deck).some((d) => d.uid === c.uid));
    expect(joined.map((c) => [c.card, c.tier])).toEqual([[BENCH[1]!.id, 1]]);
    expect(taken.screen.screen).not.toBe("reward");
    expect(taken.run.day).toBeGreaterThan(s.run.day);
  });

  it("skipped, the deck is as it was, and the run goes on", () => {
    const s = states[0]!;
    const skipped = act(benched, s, "skipCard");
    expect(Object.keys(skipped.run.deck)).toEqual(Object.keys(s.run.deck));
    expect(skipped.screen.screen).not.toBe("reward");
    expect(skipped.run.day).toBeGreaterThan(s.run.day);
  });

  it("the map says its cards by name before it is reached", () => {
    const s = newRun(benched, { seed: seed(1), difficulty: "regular" });
    const views = observe(benched, s).run.map!.stops.filter((x) => x.kind === "bench");
    expect(views.length).toBeGreaterThan(0);
    for (const v of views) expect([v.says, v.pays]).toEqual(["a Cairn, a Drystone Wall or a Hone", { gold: 0, relic: false, card: true, takes: [] }]);
  });

  it("a card the content does not hold is the map's fault, named", () => {
    const g = benchGame([BENCH[0]!.id, `${SCAFFOLD_PREFIX}nothing`]);
    const faults = [1, 2, 3, 4, 5, 6].flatMap((n) => mapFaults(g, makeMap(g, initialRun(g, { seed: seed(n), difficulty: "regular" }))));
    expect(faults.some((f) => /^\d[a-z] is a bench that offers scaffold_nothing, which is not a card of the game$/.test(f))).toBe(true);
  });
});

/** The fixture's module, paying ore by `pays` for a case, as delve's course pays a harder fight's. */
function paying(g: Game, pays: (kase: CaseId) => number): Game {
  const words = (n: number) => `${n} bluesilver ore`;
  const defining: Mechanic = { ...g.rules.mechanics.defining, pays: (_g, c) => (pays(caseId(c)) > 0 ? [{ what: "ore", n: pays(caseId(c)), words: words(pays(caseId(c))) }] : []) };
  return { ...g, rules: { ...g.rules, mechanics: { ...g.rules.mechanics, defining } } };
}

const ORE: ModulePay = { what: "ore", n: 3, words: "3 bluesilver ore" };

describe("what a game's modules pay at a fight stop", () => {
  const tierOf = (g: Game, c: CaseId) => g.content.cases[c]!.tier;

  it("a harder fight's stop carries it as data and says it, before it is chosen; a plain fight's carries none", () => {
    const g = paying(game, (c) => (tierOf(game, c) === "elite" ? 3 : 0));
    let elites = 0;
    for (const n of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const run = initialRun(g, { seed: seed(n), difficulty: "regular" });
      run.map = makeMap(g, run);
      const bare = mapView(game, run)!;
      for (const v of mapView(g, run)!.stops) {
        const was = bare.stops.find((x) => x.id === v.id)!;
        if (v.kind === "elite") {
          elites++;
          expect(v.modules).toEqual([ORE]);
          // The chassis's pay is said as it was, the ore after its card.
          expect(was.says).toMatch(/ and a card$/);
          expect(v.says).toBe(`${was.says.replace(/ and a card$/, ", a card")} and 3 bluesilver ore`);
          expect(v.pays).toEqual(was.pays);
        } else expect(v).toEqual(was);
      }
    }
    expect(elites).toBeGreaterThan(0);
  });

  it("the last fight says what a module pays for its boss", () => {
    const g = paying(game, (c) => (tierOf(game, c) === "boss" ? 2 : 0));
    const run = initialRun(g, { seed: seed(1), difficulty: "regular" });
    run.map = makeMap(g, run);
    const last = mapView(g, run)!.stops.find((x) => x.kind === "last")!;
    expect(last.modules).toEqual([{ what: "ore", n: 2, words: "2 bluesilver ore" }]);
    expect(last.says).toContain("2 bluesilver ore");
  });

  describe("a fight dealt as it is entered", () => {
    const dealt: Game = { ...planned, content: { ...planned.content, map: { ...planned.content.map!, kinds: { ...planned.content.map!.kinds, hard: { ...planned.content.map!.kinds["hard"]!, dealt: "entered" } } } } };
    const hardStops = (g: Game) =>
      [1, 2, 3].flatMap((n) => {
        const run = initialRun(g, { seed: seed(n), difficulty: "regular" });
        run.map = makeMap(g, run);
        return mapView(g, run)!.stops.filter((x) => x.kind === "hard");
      });

    it("says what every case it may deal pays alike", () => {
      const stops = hardStops(paying(dealt, (c) => (HARD.includes(c) ? 3 : 0)));
      expect(stops.length).toBeGreaterThan(0);
      for (const v of stops) expect([v.modules, v.says.includes("3 bluesilver ore")]).toEqual([[ORE], true]);
    });

    it("says none where its cases pay differently, until it is dealt", () => {
      const stops = hardStops(paying(dealt, (c) => HARD.indexOf(c) + 1));
      expect(stops.length).toBeGreaterThan(0);
      for (const v of stops) expect([v.modules, v.says.includes("ore")]).toEqual([undefined, false]);
    });
  });
});
