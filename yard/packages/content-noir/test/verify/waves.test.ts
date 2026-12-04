// Rules 55, 138 and 176-182 on small cases: a step's call, a wave's cap, the
// order a cleared room brings waves in, and a boss's returning last wave.
// Encounter v2 (the owner, 2026-12-04: "Maybe around turn 5, more or harder
// enemies show up.").

import { describe, expect, it } from "vitest";
import type { CaseDef, EnemySlot, Op } from "@yard/core";
import { observe, progressSteps } from "@yard/core";
import { BITER, DUMMY, POST, act, attackCard, caseOf, end, enc, flatEvents, gameWith, play, start, sym, symbolsGoal } from "./helpers.ts";

const slot = (enemy: EnemySlot["enemy"]): EnemySlot => ({ enemy, cast: null, ownStep: null });
const CALL: Op = { op: "call" };
const kill = attackCard("v_kill", ["boot"], [{ op: "damage", amount: 50, times: 1, target: { sel: "chosen" } }]);
const lips = sym("v_lips", "lips");
const none = sym("v_none");

const cases: CaseDef[] = [
  // A step whose on-fill effect calls the next wave (rule 138), with a later wave on a coin's turn behind it.
  caseOf("w_call", {
    enemies: [POST],
    steps: [{ key: "a", goals: [symbolsGoal(1, "lips")] as never, onFill: [CALL] }, { key: "b", goals: [symbolsGoal(1, "lips")] as never, onFill: [CALL] }, { key: "z", goals: [symbolsGoal(9, "boot")] as never }],
    waves: [{ enemies: [slot(BITER)], turn: null }],
  }),
  // A wave capped at 2 Dummies (rule 55), and the wave after it.
  caseOf("w_cap", {
    enemies: [DUMMY, DUMMY],
    steps: [{ key: "z", goals: [symbolsGoal(9, "boot")] as never }],
    waves: [{ enemies: [slot(DUMMY), slot(DUMMY), slot(DUMMY)], turn: 2, upTo: 2 }, { enemies: [slot(BITER)], turn: [4, 5] }],
  }),
  // Two later waves: clearing the room twice brings them in the case's order, then passes it.
  caseOf("w_order", {
    enemies: [DUMMY],
    steps: [{ key: "z", goals: [symbolsGoal(9, "boot")] as never }],
    waves: [{ enemies: [slot(DUMMY)], turn: 3 }, { enemies: [slot(DUMMY), slot(DUMMY)], turn: [4, 5] }],
  }),
  // A boss case: its last wave, with no turn, comes only when the room is cleared, and comes back (rule 182).
  { ...caseOf("w_boss", { enemies: [DUMMY], steps: [{ key: "z", goals: [symbolsGoal(9, "boot")] as never }], waves: [{ enemies: [slot(DUMMY)], turn: null }] }), tier: "boss" },
];
const g = gameWith({ cases, cards: [kill, lips, none] });

type Loose = { e: string; [k: string]: unknown };
const waveIns = (events: readonly Loose[]) => events.flatMap((e) => (e.e === "waveIn" ? [`${String(e["wave"])}:${String(e["why"])}`] : []));

describe("rule 138: a step's on-fill effect calls the next wave", () => {
  it("brings the first wave still to come in at once, showing its intent, and calls nothing when none is left", () => {
    let s = start(g, { case: "w_call", deck: ["v_lips", "v_lips", "v_none", "v_none", "v_none"] });
    const shown = observe(g, s).screen;
    if (shown.view !== "encounter") throw new Error();
    expect(shown.beats[0]!.steps[0]!.onFill).toBe("When it fills, the next wave comes in.");
    const first = act(g, s, { t: "endTurn", spend: [enc(s).piles.hand[0]!.uid], optionalFirst: false });
    expect(waveIns(flatEvents(first.events))).toEqual(["0:called"]);
    // The Biter came in during your turn, so it showed its intent then and bit in that enemy turn (rule 54).
    expect(first.state.run.hp).toBe(67);
    s = first.state;
    const second = act(g, s, { t: "endTurn", spend: [enc(s).piles.hand.find((h) => s.run.deck[h.uid]!.card === "v_lips")!.uid], optionalFirst: false });
    expect(progressSteps(enc(second.state).progress)[1]!.filled).toBe(true);
    expect(waveIns(flatEvents(second.events))).toEqual([]);
    expect(enc(second.state).enemies.map((e) => e.enemy)).toEqual([POST, BITER]);
  });
});

describe("rule 55 for a wave: it brings none of an enemy once its cap stands", () => {
  it("a wave of 3 Dummies capped at 2 brings none while 2 stand, and only what fits once the room is cleared", () => {
    let s = start(g, { case: "w_cap", deck: Array<string>(10).fill("v_none") });
    s = end(g, s);
    expect(enc(s).enemies.map((e) => e.enemy)).toEqual([DUMMY, DUMMY]);
    expect(enc(s).waves[0]!.came).toBe(1);
  });

  it("on a cleared room the capped wave comes in up to its cap, and the next waits for its own turn", () => {
    let s = start(g, { case: "w_cap", deck: Array<string>(10).fill("v_kill") });
    s = play(g, s, 1, 1);
    s = play(g, s, 2, 2);
    expect(enc(s).enemies.map((e) => e.enemy)).toEqual([DUMMY, DUMMY]);
    expect(enc(s).waves.map((w) => w.came)).toEqual([1, 0]);
  });
});

describe("rule 180: each cleared room brings only the next wave, in the case's order", () => {
  it("clears twice for the two waves, then passes (rule 181)", () => {
    let s = start(g, { case: "w_order", deck: Array<string>(10).fill("v_kill") });
    const events: Loose[] = [];
    for (const [card, target] of [[1, 1], [2, 2], [3, 3], [4, 4]] as const) {
      const r = act(g, s, { t: "play", card: card as never, target: target as never });
      events.push(...flatEvents(r.events));
      s = r.state;
      if (s.screen.screen !== "encounter") break;
    }
    expect(waveIns(events)).toEqual(["0:cleared", "1:cleared"]);
    expect(s.screen.screen).not.toBe("encounter");
    expect(s.run.lastEncounter).toMatchObject({ result: "victory", way: "passed", turns: 1 });
  });
});

describe("rule 182: a boss's last wave comes when his room is cleared, and again", () => {
  it("brings the wave back on every clearing and never passes the case", () => {
    let s = start(g, { case: "w_boss", deck: Array<string>(10).fill("v_kill") });
    const events: Loose[] = [];
    for (let i = 1; i <= 3; i++) {
      const r = act(g, s, { t: "play", card: i as never, target: i as never });
      events.push(...flatEvents(r.events));
      s = r.state;
    }
    expect(waveIns(events)).toEqual(["0:cleared", "0:again", "0:again"]);
    expect(enc(s).enemies.map((e) => [e.uid, e.enemy])).toEqual([[4, DUMMY]]);
    expect(enc(s).outcome).toBe(null);
  });
});
