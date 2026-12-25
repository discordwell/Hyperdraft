// What a word or a number on the fight's page says is what then happens. Each of these met a player on Hard who had believed
// the page and lost a turn, a bet or health by it (an evening of two runs, 2026-12-24).

import { describe, expect, it } from "vitest";
import type { GameState, LogEntry } from "@yard/core";
import { buildExampleState, cardId, caseId, endTurnPlan, legalActions, spendAction, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { askedBy, bandOf } from "../../src/encounter/band.ts";
import { closeCosts, heartOf } from "../../src/encounter/plan.ts";
import type { Store } from "../../src/shared/app/store.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { memoryStore } from "../../src/shared/session/save.ts";
import { Session } from "../../src/shared/session/session.ts";
import { setHand } from "../../../content-noir/test/verify/helpers.ts";
import { testStore } from "../shared/store-runs.ts";
import { enc } from "./helpers.ts";

/** A fight on its first turn with these cards in hand. */
function fight(id: string, ids: readonly string[], more: { readonly difficulty?: "hard" | "regular"; readonly relics?: readonly string[] } = {}): GameState {
  const deck = ids.map((card, i) => ({ label: `c${i}`, card: cardId(card), upgraded: false }));
  return buildExampleState(noir, { difficulty: more.difficulty ?? "regular", hp: 70, gold: 99, relics: (more.relics ?? []) as never, flags: [], case: caseId(id), deck, shuffles: [deck.map((d) => d.label)], picks: [], enemies: {} });
}

function open(state: GameState): Store {
  const { store, clock } = testStore();
  store.load(new Session(noir, state, { mode: "fixture", store: memoryStore(), profile: NEW_CLIENT_PROFILE }));
  clock.advance(1000);
  store.timeline.finish();
  return store;
}

/** The health a step took from him, blow by blow. */
const hits = (events: readonly LogEntry[]): number =>
  events.reduce((n, x) => n + ("block" in x ? hits(x.children) : x.e === "hp" && x.unit.unit === "player" && x.delta < 0 ? -x.delta : 0), 0);

const INPUTS = { shown: [], meter: null, landing: () => 0, preview: null, meanings: {} };

describe("a swing that is coming as the case closes", () => {
  it("is told by the last step: it lands in most ordinary cases of Hard's later acts and where counsel asks, and nowhere else", () => {
    const says = (id: string, difficulty: "hard" | "regular") => bandOf(enc(open(fight(id, ["jab"], { difficulty }))), INPUTS).beats.map((b) => b.tiles.map((t) => /still lands/.test(t.tip.line) ? "lands" : /stops every swing/.test(t.tip.line) ? "stops" : "").join());
    expect(says("the_bag_man_act2", "hard").at(-1)).toContain("lands");
    expect(says("yes_or_no", "hard").at(-1)).toContain("lands");
    expect(says("the_wire_chief", "hard").at(-1)).toContain("stops");
    expect(says("the_women_at_the_gate", "hard").at(-1)).toContain("stops");
    // Only the step that closes it says so, and nobody is told where it is the same in every case.
    expect(says("yes_or_no", "hard").slice(0, -1).join("")).toBe("");
    for (const [id, difficulty] of [["the_bag_man_act2", "regular"], ["the_ice_house", "hard"]] as const) expect(says(id, difficulty).join(""), id).toBe("");
  });

  // Regression (a first player by thumb, 2026-12-25): his bar said -25, the button CLOSE THE CASE, and he believed the button.
  it("stands on CLOSE THE CASE with the health it takes; the plain button takes none", () => {
    /** What the button has on it with the last symbol filed, and the health it takes when pressed. */
    const pressed = (difficulty: "hard" | "regular") => {
      const s = fight("on_the_book", ["snoop", "jab", "jab", "jab", "jab"], { difficulty });
      if (s.screen.screen !== "encounter") throw new Error("no fight");
      // They have been in a turn, and it is one symbol short of closed.
      for (const e of s.screen.enc.enemies) Object.assign(e, { justIn: false });
      const [flour, ledger] = s.screen.enc.progress.beats[0]!.steps;
      Object.assign(flour!, { placed: 5, filled: true });
      Object.assign(ledger!, { placed: 6 });
      const plan = endTurnPlan(noir, s, "1")!, r = step(noir, s, legalActions(noir, s).find((l) => l.key === "endTurn:1")!.action);
      if (!r.ok) throw new Error("the turn does not end");
      const took = hits(r.events);
      expect([plan.closes, r.state.screen.screen]).toEqual([true, "reward"]);
      return { says: closeCosts(plan, heartOf(plan, enc(open(s)), () => "", s.run.hp))?.loss ?? "nobody swings", took };
    };
    const hard = pressed("hard");
    expect(hard.took).toBeGreaterThan(0);
    expect(hard.says).toBe(hard.took);
    expect(pressed("regular")).toEqual({ says: "nobody swings", took: 0 });
  });
});

// Regression (somebody at Down Number Nine on Hard, 2026-12-25): the sign said 4 men and five came home, for a step filled in
// the same spend brought one more before the cage went up.
describe("the cage at Down Number Nine", () => {
  it("says, with the cards on the clip, what it will ask and how many come home", () => {
    const s = fight("down_number_nine", ["duck", "sleeve_card", "jab", "jab", "jab", "jab", "jab", "jab", "jab", "jab"]);
    if (s.screen.screen !== "encounter") throw new Error("not in the fight");
    s.screen.enc.progress.beats[0]!.steps[0]!.placed = 2;
    const cage = (x: GameState) => enc(open(x)).beats.at(-1)!.steps[0]!;
    const home = (x: GameState) => (enc(open(x)).mech!["case"] as { now: { sign: { n: number } } }).now.sign.n;
    const plan = endTurnPlan(noir, s, "1")!, r = step(noir, s, spendAction([1 as never]));
    if (!r.ok) throw new Error("not spent");
    expect(cage(r.state).size).toBeGreaterThan(cage(s).size!);
    expect(plan.landing.asks).toEqual([{ step: cage(s).key, size: cage(r.state).size }]);
    expect(plan.comesTo).toBe(home(r.state));
    expect(askedBy(plan.landing, enc(open(s)), new Map()).get(cage(s).key)?.n).toBe(cage(r.state).size! - cage(s).size!);
  });
});

describe("a card that draws", () => {
  /** The first `held` cards of a deck of `ids` in the hand, the first of them upgraded. */
  const holding = (held: number, ids: readonly string[]): GameState => {
    const s = setHand(fight("the_ice_house", ids), Array.from({ length: held }, (_, i) => i + 1));
    s.run.deck[1 as never] = { ...s.run.deck[1 as never]!, tier: 1 };
    return s;
  };
  const drawn = (s: GameState): number => {
    const r = step(noir, s, { t: "play", card: 1 as never, target: null });
    if (!r.ok) throw new Error("Case File is not played");
    return enc(open(r.state)).hand.length - (enc(open(s)).hand.length - 1);
  };
  const DECK = ["case_file", ...Array<string>(6).fill("jab"), ...Array<string>(6).fill("duck")];

  it("says how many it will draw now, and to whoever points at it why it is fewer than is printed", () => {
    for (const [held, n, why] of [
      [5, 3, undefined],
      // Nine held, those in the slots among them, and it goes itself: room for two.
      [9, 2, "Draw 3 cards. Your hand holds 10 cards at most, those you're about to spend too."],
      [10, 1, "Draw 3 cards. Your hand holds 10 cards at most, those you're about to spend too."],
    ] as const) {
      const s = holding(held, DECK);
      const face = enc(open(s)).hand.find((h) => h.card === "case_file")!;
      expect([face.text, face.rule, drawn(s)], `${held} held`).toEqual([`Draw ${n} card${n === 1 ? "" : "s"}. Once a turn.`, why, n]);
    }
    const last = holding(5, DECK.slice(0, 6));
    const face = enc(open(last)).hand.find((h) => h.card === "case_file")!;
    expect([face.text, face.rule, drawn(last)]).toEqual(["Draw 1 card. Once a turn.", "Draw 3 cards. You have only 1 more to draw.", 1]);
  });
});
