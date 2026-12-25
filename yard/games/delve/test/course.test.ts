// The course module over the fight (T4 unit course): its promises from section 16.2 of
// docs/yard/delve/mechanic/synthesis.md that the module holds (2, 6, 13, 14, 16, 20, 21, 23, and 1 and 7 through the
// engine), the rules it adds around the Work (rime, the draw, the first hand, the dark of each place), and the
// contract's X4b members as the course gives them (the forge between fights, a card's words on every screen, an event's
// words in the narration, frozen blocks). Its value at the search's leaf, and a player that reads it, are in
// value.test.ts (T4 round 3 moved them there, so the unit that owns value.ts owns its examples). T4 round 4 adds the
// three roads through the engine (9.0's mason and smith, promises 28 and 29), the forecast with Temper's lift (promise
// 30), Light the Room keeping its block (promise 33; LN99), a spike first in the first hand (promise 20, round 6), and
// the roads' words and rules. Each deliberate break is run through the same example as the module and shown caught.

import { describe, expect, it } from "vitest";
import type { EventBlock, Game, GameState } from "../../../packages/core/src/index.ts";
import { addEnemy, arrivalOrigin, cloneState, createLog, observe, seed } from "../../../packages/core/src/index.ts";
import { course } from "../mechanics/course/index.ts";
import { forgeApply, forgeMenu } from "../mechanics/course/forge.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import type { Entry } from "./helpers/course-fixture.ts";
import { COLOUR, FOE, courseIn, deckOf, edit, fightOf, fixture, flat, foeId, handKinds, read, withTuning, work } from "./helpers/course-fixture.ts";

const BRACES: readonly Entry[] = ["brace", "brace", "brace", "brace", "brace"];
const view = (s: GameState, game: Game = fixture) => {
  const v = observe(game, s).screen;
  if (v.view !== "encounter") throw new Error("not a fight");
  return v;
};
const hitsOnWren = (events: Parameters<typeof flat>[0]) => flat(events).filter((e) => e.e === "hit" && e.target.unit === "player");

describe("promise 20: a fight's first hand holds up to two built things, in the shuffle's order", () => {

  // A3 r1: the pool's Hone is a move, so the built things these decks hold are walls, the Fold among them, Lampstones and Cairns.
  const BUILT = new Set<string>(["fold", "wall", "lamp", "cairn"].map((k) => kindId(k as KindKey)));
  const [WALL, LAMP] = (["wall", "lamp"] as const).map((k) => kindId(k) as string);

  /**
   * Over twenty shuffles of `deck` in the fixture's fight `key` (a hand of six on the meadow), the seeds whose hand is not the one the
   * rule deals (2.12, promise 20): the first two built things the shuffle gave, no light where it lights nothing, then the rest of the
   * pile in the shuffle's order.
   */
  function badHands(game: Game, deck: readonly Entry[], key = "pack", lightsNothing = false): number[] {
    const bad: number[] = [];
    for (let seed = 1; seed <= 20; seed++) {
      const log = createLog(true);
      const s = fightOf(key, deck, { seed, game, log });
      const order = flat(log.take()).find((e) => e.e === "shuffled")!;
      if (order.e !== "shuffled") throw new Error("no shuffle");
      const card = (u: number) => s.run.deck[u as never]!.card as string;
      const first = order.order.filter((u) => BUILT.has(card(u)) && !(lightsNothing && card(u) === LAMP)).slice(0, 2);
      const expected = [...first, ...order.order.filter((u) => !first.includes(u))].slice(0, 6);
      if (JSON.stringify(read(s, game).enc.piles.hand.map((h) => h.uid)) !== JSON.stringify(expected)) bad.push(seed);
    }
    return bad;
  }

  const FOLD_DECK: readonly Entry[] = ["fold", "wall", "lamp", "cairn", "cairn", "pick", "pick", "pick", "pick", "pick"];
  const NO_SPIKE: readonly Entry[] = ["wall", "lamp", "cairn", "cairn", "pick", "pick", "pick", "pick", "pick", "pick"];
  const TEMPERS: readonly Entry[] = ["temper", "wall", "lamp", "cairn", ["pick", 2], ["pick", 2], "pick", "pick", "brace", "brace"];
  // LN98 (2026-12-11, the maintainer): dealt first, Light the Room cost the starter 14.5 and 18.0 points of Hard runs won
  // on two seed sets, and Struck Lode 11.5; dealt as any other card, 0.0 and 5.0.
  const GROWERS: readonly Entry[] = ["lightroom", "lode", "wall", "lamp", "cairn", "pick", "pick", "pick", "pick", "pick"];

  // Regression (a stranger, 2026-12-23): a deck with Temper "opened every fight with nearly the same four cards", for Temper, and the Fold
  // with a wall, were dealt first in each.
  it("promise 20: the first two built things the shuffle gave open every fight, whatever spike the deck holds", () => {
    for (const deck of [NO_SPIKE, FOLD_DECK, TEMPERS, GROWERS]) expect([deck[0], badHands(fixture, deck)]).toEqual([deck[0], []]);
    for (const [k, deck] of [["fold", FOLD_DECK], ["temper", TEMPERS]] as const)
      expect(Array.from({ length: 20 }, (_, i) => handKinds(fightOf("pack", deck, { seed: i + 1 }))).filter((h) => !h.includes(k)).length, k).toBeGreaterThan(3);
  });

  // Regression (T5 r9 looker-first-timer F3; LN88): on the meadow the front foe stands in Wren's lamp, so in a one-foe
  // fight a light dealt first held a place in the hand and lit nothing; the King's fight with the sack is lit already.
  it("F3: a first hand on the meadow against one foe, or in a fight the sack lights, deals no light first", () => {
    expect(badHands(fixture, NO_SPIKE, "tor", true)).toEqual([]);
    expect(badHands(withTuning({ firstHand: 6 }), NO_SPIKE, "tor", true).length).toBeGreaterThan(0);
    const lampless = (key: string, flags: readonly string[] = []) => {
      let n = 0;
      for (let seed = 1; seed <= 20; seed++) {
        const s = fightOf(key, ["lamp", "wall", "pick", "pick", "pick", "pick", "pick", "pick", "brace", "brace", "brace", "brace"], { seed, flags });
        const card = (u: number) => s.run.deck[u as never]!.card as string;
        const pile = read(s).enc.piles;
        if (pile.hand.some((h) => card(h.uid) === LAMP) && !pile.hand.some((h) => card(h.uid) === WALL)) n++;
      }
      return n;
    };
    // The wall, dealt first, is in every hand; the Lampstone in place of it in none.
    expect([lampless("tor"), lampless("lit", [COLOUR])]).toEqual([0, 0]);
  });
});

describe("promise 21: on the meadow an unlit foe hides its move, and Guard meets its hits; a night thing in the dark shies once", () => {

  // Regression (2026-12-22): who sleeps by the seam steps in front as the Work that woke it ends, so the front foe, whose
  // blow Wren had read, was in the dark as it struck.
  it("promise 21: a foe that another steps in front of stays in the light for that turn, and is in the dark from the next; Guard meets each", () => {
    const guarded = (s: GameState): GameState => edit(s, (es) => void (es.enc.player.block = 3 * FOE.wolf.hit));
    const stepped = edit(guarded(fightOf("pack", BRACES)), (es) => void addEnemy(es, foeId("wolf"), { origin: arrivalOrigin(es, foeId("wolf")), cast: null, ownStep: null, from: null, at: 0 }));
    const read = (s: GameState): boolean[] => view(s).enemies.map((e) => e.intent !== null);
    const met = (t: { readonly events: readonly EventBlock[] }): number[] => hitsOnWren(t.events).map((e) => (e.e === "hit" ? e.absorbed : 0));
    const one = work(stepped, "");
    expect([read(stepped), met(one)]).toEqual([[true, true, false], [FOE.wolf.hit, FOE.wolf.hit]]);
    const next = guarded(one.state);
    expect([read(next), met(work(next, ""))]).toEqual([[true, false, false], [FOE.wolf.hit, FOE.wolf.hit, FOE.wolf.hit]]);
  });
});

describe("promise 23: Keld's forge (the course's hub)", () => {
  // Two stone Picks, a bluesilver Pick, a stone Mattock, a stone Lampstone and a wood Brace, on the meadow (its seams bluesilver).
  const run = () => fightOf("pack", ["pick", "pick", ["pick", 2], "mattock", "lamp", ["brace", 0]]).run;

  const names = (offers: readonly { readonly name: string }[]) => offers.map((o) => o.name.replace(/ #\d+/, ""));
  // The close reads the fight it closes (a fight chosen on the map pays more), so it is given the fight's own sim.
  const close = (key: string) => {
    const s = fightOf(key, BRACES);
    return course.run!.close(read(s), { ...courseIn(s), dug: 4 } as never, { ore: { 2: 1 } });
  };

  // Regression (T4 r2 verifier, finding 6): the pack held one count of ore and the forge priced and capped by the act, so
  // the meadow's ore bought roots-metal in the Old Country. 4.2: ore keeps its metal; roots-metal comes only from the Old
  // Country.
  it("promise 23 and 4.2: a fight won pays its seam's metal, and the meadow's ore raises no card past bluesilver, in any act", () => {
    expect([close("wolf"), close("salttor"), close("halltor")]).toEqual([{ ore: { 2: 5 } }, { ore: { 2: 1, 3: 4 } }, { ore: { 2: 1, 4: 4 } }]);
    const hall = cloneState(fightOf("halltor", [["pick", 3], ["mattock", 2], ["brace", 1]])).run;
    hall.act = 3 as never;
    expect(names(forgeMenu(fixture, hall, { ore: { 2: 8 } }))).toEqual(["Raise Brace to level 2"]);
    expect(names(forgeMenu(fixture, hall, { ore: { 4: 8 } }))).toEqual(["Raise Mattock+ to level 3", "Raise Pick++ to level 4", "Raise Brace to level 2"]);
  });

  // Regression (A1 r1 verifier finding 2; LN43, the owner: "no stage hardens Act 1 for the expert"): A1's one raise a
  // visit (ask T7-forge-one-piece) cut the owner-line player's Great Tor from 80 of 191 to 43 of 184 on Hard. A visit
  // raises while the ore lasts, as the run grows at the forge (LN95).
  it("LN43: a visit raises while the ore lasts, each raise at its own price, and stops when the ore cannot pay a tier", () => {
    const s = cloneState(fightOf("pack", ["pick", "pick", "mattock", "brace"]));
    const sim = { game: fixture, state: s, log: createLog(false) };
    const [a, b] = deckOf(s, "pick");
    const first = forgeApply(sim, { ore: { 2: 8 } }, `raise:${a}`);
    expect(first).toEqual({ ore: { 2: 5 } });
    expect(forgeMenu(fixture, s.run, first).map((o) => o.payload)).toContain(`raise:${b}`);
    const second = forgeApply(sim, first, `raise:${b}`);
    expect([second, s.run.deck[a!]!.tier, s.run.deck[b!]!.tier]).toEqual([{ ore: { 2: 2 } }, 2, 2]);
    expect(forgeMenu(fixture, s.run, second)).toEqual([]);
  });
});

// ---- A1: the contract's members the course states (LN38, LN40) -------------------------------------------------------

// ---- A1: the card words the slice's asks wanted ------------------------------------------------------------------
