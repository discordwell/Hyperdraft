// Which card is played last as a case closes is chosen where that card comes along to the next one (src/along.ts). Found
// 2026-12-24: the search values a won fight by the health left, so of two orders that win alike it played whichever it
// met first, and a run brought its poorest card along as often as its best.

import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import type { Game, GameState, RunState } from "@yard/core";
import { caseId, cloneState, legalAction, newRun, observe, seed, step } from "@yard/core";
import { encounterState, makeBot, publicModel } from "../src/index.ts";
import type { Bot } from "../src/index.ts";
import { LastCardBot, worthAlong } from "../src/along.ts";
import { playerOf } from "../src/kit-play.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { along, bringing } from "./along-game.ts";

type At = { readonly foe: number; readonly energy: number; readonly unseen?: readonly string[] };

/** The first turn of a fight on this hand ("+" after a bettered card), the foe at this health, with so much energy; the player hurt, so that the heal after a case hides no loss. */
function turn(game: Game, hand: readonly string[], { foe, energy, unseen = ["guard", "guard"] }: At): GameState {
  const deck = [...hand, ...unseen].map((k) => ({ card: `scaffold_${k.replace("+", "")}` as never, upgraded: k.endsWith("+") }));
  const s = cloneState(encounterState(game, { caseId: caseId("scaffold_first"), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 60 }, 7));
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  const { enc } = s.screen;
  s.run.hp = 40;
  enc.player.energy = energy;
  enc.enemies[0]!.hp = foe;
  const uids = Object.values(s.run.deck).map((c) => c.uid);
  enc.piles = { ...enc.piles, hand: uids.slice(0, hand.length).map((uid) => ({ uid, paired: false })), window: [], unseen: uids.slice(hand.length), discard: [], exhausted: [] };
  return s;
}

const plain = (game: Game): Bot => makeBot(game, { bot: "t2" });
const chooses = (game: Game): Bot => new LastCardBot(game, plain(game));

/** What a player does with the turn: the cards it plays, in order, and the run once the turn or the case is over. */
function plays(game: Game, bot: Bot, start: GameState): { readonly cards: readonly string[]; readonly closed: boolean; readonly run: RunState } {
  const cards: string[] = [];
  let s = start;
  while (s.screen.screen === "encounter" && s.screen.enc.turn === 1) {
    const { action } = legalAction(game, s, bot.decide(observe(game, s), publicModel(game, s)).key)!;
    if (action.t === "play") cards.push(`${String(s.run.deck[action.card]!.card).replace("scaffold_", "")}${s.run.deck[action.card]!.tier > 0 ? "+" : ""}`);
    const r = step(game, s, action, { events: false });
    if (!r.ok) throw new Error("refused");
    s = r.state;
  }
  return { cards, closed: s.screen.screen !== "encounter", run: s.run };
}

describe("the last card played, where it comes along to the next case", () => {
  it("is the better of two that are both needed, whichever way they lie in the hand", () => {
    for (const hand of [["strike", "heavy"], ["heavy", "strike"], ["strike", "strike+"], ["strike+", "strike"]]) {
      const best = hand.includes("heavy") ? "heavy" : "strike+";
      const { cards, closed } = plays(along, chooses(along), turn(along, hand, { foe: best === "heavy" ? 18 : 15, energy: 3 }));
      expect([hand, cards, closed]).toEqual([hand, ["strike", best], true]);
    }
    // By the player as it is, one of the two orders of a hand brings the poorer card.
    expect([["strike", "heavy"], ["heavy", "strike"]].map((hand) => plays(along, plain(along), turn(along, hand, { foe: 18, energy: 3 })).cards.at(-1))).toContain("strike");
  });

  it("may be one the plan had no use for, in the place of one that does no more", () => {
    expect(plays(along, plain(along), turn(along, ["strike", "heavy"], { foe: 5, energy: 1 })).cards).toEqual(["strike"]);
    expect(plays(along, chooses(along), turn(along, ["strike", "heavy"], { foe: 5, energy: 1 })).cards).toEqual(["strike"]);
    expect(plays(along, chooses(along), turn(along, ["strike", "heavy"], { foe: 5, energy: 2 })).cards.at(-1)).toBe("heavy");
  });

  it("is never paid for with health or gold", () => {
    for (const lost of ["hp", "gold"] as const) {
      const dear = bringing(scaffold, (es, _s, card) => {
        // A heavy card played after another costs one of it.
        if (es.run.deck[card]!.card === ("scaffold_heavy" as never) && es.enc.piles.discard.length > 0) es.run[lost] -= 1;
      });
      const start = turn(dear, ["strike", "heavy"], { foe: 18, energy: 3 });
      const its = plays(dear, chooses(dear), start);
      const own = plays(dear, plain(dear), start);
      expect([own.cards, its.cards, its.closed, its.run[lost]]).toEqual([["heavy", "strike"], ["heavy", "strike"], true, own.run[lost]]);
    }
  });

  it("is left to the player where the plan hangs on cards nobody has seen", () => {
    // The heavy card and one of the strikes that may be drawn close the case. On the first sample one is, and there the heavy card could wait.
    const start = turn(along, ["look", "heavy"], { foe: 15, energy: 4, unseen: ["strike", "strike", "guard", "guard"] });
    const first = (bot: Bot): string => bot.decide(observe(along, start), publicModel(along, start)).key;
    expect([first(plain(along)), first(chooses(along))]).toEqual(["play:2:e1", "play:2:e1"]);
  });

  it("goes by a card's own face, so one nobody has named is ranked too", () => {
    const { cards } = scaffold.content;
    const heavy = cards["scaffold_heavy" as never]!;
    const game = { ...along, content: { ...along.content, cards: { ...along.content.cards, scaffold_huge: { ...heavy, id: "scaffold_huge", name: "Huge", base: { ...(heavy as { base: object }).base, effect: [{ op: "damage", amount: 40, times: 1, target: { sel: "chosen" } }] } } } } } as unknown as Game;
    const { run } = turn(game, ["huge", "heavy", "strike+", "strike", "guard", "junk"], { foe: 30, energy: 3 });
    const worth = Object.values(run.deck).slice(0, 6).map((c) => worthAlong(game, run, c.uid));
    expect(worth).toEqual(worth.toSorted((a, b) => b - a));
    expect(new Set(worth).size).toBe(6);
  });
});

describe("a player that chooses its last card", () => {
  /** A whole run, by its actions. */
  const run = (game: Game, bot: Bot, n: number): string[] => {
    const keys: string[] = [];
    bot.reset();
    let s = newRun(game, { seed: seed(n), difficulty: "regular" });
    while (s.screen.screen !== "over") {
      const { key } = bot.decide(observe(game, s), publicModel(game, s));
      const r = step(game, s, legalAction(game, s, key)!.action, { events: false });
      if (!r.ok) throw new Error("refused");
      keys.push(key);
      s = r.state;
    }
    return keys;
  };

  it("plays every other turn as the player under it does, move for move", () => {
    for (const n of [1, 2, 3]) {
      // Every card alike to it, so there is never a better one to bring.
      expect(run(along, new LastCardBot(along, plain(along), () => 0), n)).toEqual(run(along, plain(along), n));
    }
  });

  it("is every player that plans its turn, in a game with the rule and in no other, and never the beginner", async () => {
    const module = relative(join(import.meta.dirname, "../../../.."), join(import.meta.dirname, "along-game.ts"));
    const keys = async (exported: string, player: string): Promise<readonly (readonly string[])[]> => {
      const p = await playerOf({ game: "stub-map", pack: { module, export: exported }, player, laid: {}, acts: true });
      return Promise.all([2, 3, 4].map(async (n) => (await p.play({ seed: n, difficulty: "regular", salt: 0 })).acts!.keys));
    };
    const t2 = "--bot t2 --policy prior";
    const greedy = "--bot greedy --policy prior";
    const [own, its] = [await keys("without", t2), await keys("along", t2)];
    expect(its.map((k, i) => k.join() === own[i]!.join())).toEqual([false, false, false]);
    expect(await keys("along", greedy)).toEqual(await keys("without", greedy));
  });
});
