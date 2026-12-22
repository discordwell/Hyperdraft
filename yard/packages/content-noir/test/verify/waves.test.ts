// Rules 55, 138 and 176-182 on small cases: a step's call, a wave's cap, the
// order a cleared room brings waves in, and a boss's returning last wave.
// Encounter v2 (the owner, 2026-12-04: "Maybe around turn 5, more or harder
// enemies show up.").

import { describe, expect, it } from "vitest";
import type { CaseDef, EnemyDef, EnemySlot, Op, RelicDef } from "@yard/core";
import { endTurnPlan, observe, progressSteps, relicId, spendAction, spendPayload } from "@yard/core";
import { BITER, DUMMY, POST, act, attackCard, caseOf, edit, end, enc, flatEvents, gameWith, play, start, sym, symbolsGoal } from "./helpers.ts";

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
  // A step that calls wave after wave until three stand (CallOp `upTo`), with more waiting than that brings.
  caseOf("w_fill_the_car", {
    enemies: [POST],
    steps: [{ key: "a", goals: [symbolsGoal(1, "lips")] as never, onFill: [{ op: "call", upTo: 3 }] }, { key: "b", goals: [symbolsGoal(1, "lips")] as never, onFill: [{ op: "call", upTo: 3 }] }, { key: "z", goals: [symbolsGoal(9, "boot")] as never }],
    waves: [{ enemies: [slot(BITER)], turn: null }, { enemies: [slot(DUMMY)], turn: null }, { enemies: [slot(BITER)], turn: null }],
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
  // Two waves due on one turn, as Hard and a soured lead can make them (rules 134, 148): the later waits a turn (rule 177).
  caseOf("w_clash", {
    enemies: [POST],
    steps: [{ key: "z", goals: [symbolsGoal(9, "boot")] as never }],
    waves: [{ enemies: [slot(DUMMY)], turn: 2 }, { enemies: [slot(BITER), slot(BITER)], turn: 2 }],
  }),
  // A wave on turn 2 behind a Post that only waits: it comes in at the end of enemy turn 1 and bites in enemy turn 2 (rule 177).
  caseOf("w_turn", { enemies: [POST], steps: [{ key: "z", goals: [symbolsGoal(9, "boot")] as never }], waves: [{ enemies: [slot(BITER)], turn: 2 }] }),
  // The last step is a Defeat of the only enemy, with a wave still to come: the kill fills it before the room is checked (rules 40, 69).
  caseOf("w_last_kill", {
    enemies: [DUMMY],
    steps: [{ key: "z", goals: [{ goal: "defeat", enemy: DUMMY }] as never }],
    waves: [{ enemies: [slot(BITER)], turn: [4, 5] }],
  }),
  // The same with no wave left: the kill cracks the case, it does not pass it.
  caseOf("w_last_kill_alone", { enemies: [DUMMY], steps: [{ key: "z", goals: [{ goal: "defeat", enemy: DUMMY }] as never }], waves: [] }),
  // A boss case: its last wave, with no turn, comes only when the room is cleared, and comes back (rule 182).
  { ...caseOf("w_boss", { enemies: [DUMMY], steps: [{ key: "z", goals: [symbolsGoal(9, "boot")] as never }], waves: [{ enemies: [slot(DUMMY)], turn: null }] }), tier: "boss" },
  // A Biter as the last wave, brought early by a cleared room (rule 180), in an ordinary case and in a boss's, where it comes again (rule 182).
  caseOf("w_clear_biter", { enemies: [DUMMY], steps: [{ key: "z", goals: [symbolsGoal(9, "boot")] as never }], waves: [{ enemies: [slot(BITER)], turn: [4, 5] }] }),
  { ...caseOf("w_boss_biter", { enemies: [DUMMY], steps: [{ key: "z", goals: [symbolsGoal(9, "boot")] as never }], waves: [{ enemies: [slot(BITER)], turn: null }] }), tier: "boss" },
  // One lips step, and a Post that comes in when the Dummy's room is cleared.
  caseOf("w_fill_on_kill", { enemies: [DUMMY], steps: [{ key: "a", goals: [symbolsGoal(1, "lips")] as never }], waves: [{ enemies: [slot(POST)], turn: 9 }] }),
];
/** Gold Tooth's trigger: "Whenever an enemy is defeated or flees on your turn, Fill 1." */
const FILL_ON_KILL: RelicDef = { id: relicId("w_fill_on_kill"), name: "w_fill_on_kill", rarity: "rare", passives: { triggers: [{ on: "enemyDefeated", when: null, effect: [{ op: "fill", n: 1 }] }], statics: [] } };
const g = gameWith({ cases, cards: [kill, lips, none], relics: [FILL_ON_KILL] });

type Loose = { e: string; [k: string]: unknown };
const waveIns = (events: readonly Loose[]) => events.flatMap((e) => (e.e === "waveIn" ? [`${String(e["wave"])}:${String(e["why"])}`] : []));

describe("rule 138: a step's on-fill effect calls the next wave", () => {
  it("brings the first wave still to come in at once, showing its intent, and calls nothing when none is left", () => {
    let s = start(g, { case: "w_call", deck: ["v_lips", "v_lips", "v_none", "v_none", "v_none"] });
    const shown = observe(g, s).screen;
    if (shown.view !== "encounter") throw new Error();
    expect(shown.beats[0]!.steps[0]!.onFill).toBe("When it fills, the next wave comes in.");
    const first = act(g, s, spendAction([enc(s).piles.hand[0]!.uid]));
    expect(waveIns(flatEvents(first.events))).toEqual(["0:called"]);
    // The Biter came in during your turn, so it is just in: it showed its intent then and sat that enemy turn out (rule 54).
    expect(first.state.run.hp).toBe(70);
    s = first.state;
    const second = act(g, s, spendAction([enc(s).piles.hand.find((h) => s.run.deck[h.uid]!.card === "v_lips")!.uid]));
    expect(progressSteps(enc(second.state).progress)[1]!.filled).toBe(true);
    expect(waveIns(flatEvents(second.events))).toEqual([]);
    expect(enc(second.state).enemies.map((e) => e.enemy)).toEqual([POST, BITER]);
  });
});

describe("a call that fills the room", () => {
  it("brings those waiting until its number stand, says who, and brings no one into a full room", () => {
    let s = start(g, { case: "w_fill_the_car", deck: ["v_lips", "v_lips", "v_none", "v_none", "v_none"] });
    const lipsIn = () => enc(s).piles.hand.find((h) => s.run.deck[h.uid]!.card === "v_lips")!.uid;
    const first = act(g, s, spendAction([lipsIn()]));
    s = first.state;
    expect(waveIns(flatEvents(first.events))).toEqual(["0:called", "1:called"]);
    expect(enc(s).enemies.map((e) => e.enemy)).toEqual([POST, BITER, DUMMY]);
    const second = act(g, s, spendAction([lipsIn()]));
    expect(waveIns(flatEvents(second.events))).toEqual([]);
    expect(enc(second.state).waves.map((w) => w.came)).toEqual([1, 1, 0]);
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

// Regression (2026-12-20): the room's preview took every enemy off and read the case, and never ran the kill's own
// triggers, so beside Gold Tooth the Usher alone showed "2 Faceless Guests come in" where the kill's Fill brought 10
// and Ashworth again (protocol truth/clear).
describe("rules 180 to 182, the preview: what a clear brings counts what the kill's triggers do", () => {
  it("a relic's Fill on the last kill fills the step, so the screen says the case is cracked, and the kill cracks it", () => {
    const s = start(g, { case: "w_fill_on_kill", deck: Array<string>(10).fill("v_kill"), relics: ["w_fill_on_kill"] });
    const v = observe(g, s).screen;
    expect(v.view === "encounter" && v.ifCleared).toMatchObject({ then: "cracked", text: "the case is cracked" });
    const r = act(g, s, { t: "play", card: 1 as never, target: 1 as never });
    expect(r.state.run.lastEncounter).toMatchObject({ result: "victory", way: "cracked", turns: 1 });
  });

  it("without the relic the Post comes in, and the screen said so", () => {
    const s = start(g, { case: "w_fill_on_kill", deck: Array<string>(10).fill("v_kill") });
    const v = observe(g, s).screen;
    expect(v.view === "encounter" && v.ifCleared).toMatchObject({ then: "next", text: "1 Post comes in" });
    const after = play(g, s, 1, 1);
    expect(enc(after).enemies.map((e) => e.enemy)).toEqual([POST]);
  });
});

// The doubled pool's review (2026-12-20): the preview took every enemy off at once and then ran the kills' triggers, so
// each standing enemy's kill hit the wave: beside Mop the Floor, two standing and a wave of one 8 HP enemy read "the case
// is closed", and a real clear left that enemy at 3.
describe("rules 180 to 182, the preview: each enemy falls in turn, so only the last kill's triggers meet the wave", () => {
  const EIGHT = "w_eight" as EnemyDef["id"];
  const wait = { id: "wait" as never, name: "Wait", effect: [] as Op[] };
  const eight: EnemyDef = { id: EIGHT, name: "Eight", acts: [1], role: "test", hp: 8, pattern: { actions: [wait], opener: [], then: { kind: "cycle", order: [wait.id] }, swaps: [] }, triggers: [] };
  /** Mop the Floor's trigger: "Whenever an enemy is defeated, deal 5 damage to all enemies." */
  const MOP: RelicDef = { id: relicId("w_mop"), name: "w_mop", rarity: "rare", passives: { triggers: [{ on: "enemyDefeated", when: null, effect: [{ op: "damage", amount: 5, times: 1, target: { sel: "allEnemies" } }] }], statics: [] } };
  const two = caseOf("w_two_then_eight", { enemies: [POST, POST], steps: [{ key: "z", goals: [symbolsGoal(9, "boot")] as never }], waves: [{ enemies: [slot(EIGHT)], turn: 9 }] });
  const game = gameWith({ cases: [two], enemies: [eight], cards: [kill], relics: [MOP] });
  const begin = (relics: string[]) => edit(start(game, { case: "w_two_then_eight", deck: Array<string>(10).fill("v_kill"), relics }), (c) => {
    enc(c).enemies[0]!.hp = 6;
    enc(c).enemies[1]!.hp = 12;
  });

  it("beside Mop the Floor the screen says the Eight comes in, and a real clear leaves it standing at 3", () => {
    const s = begin(["w_mop"]);
    const v = observe(game, s).screen;
    expect(v.view === "encounter" && v.ifCleared).toMatchObject({ then: "next", text: "1 Eight comes in" });
    // The first falls, and its 5 leaves the second at 7; the second's fall brings the Eight, and its 5 meets it.
    const cleared = play(game, play(game, s, 1, 1), 2, 2);
    expect(enc(cleared).enemies.map((e) => [e.enemy, e.hp])).toEqual([[EIGHT, 3]]);
    expect(enc(cleared).outcome).toBe(null);
  });

  it("without it the Eight comes in whole, and the screen said so", () => {
    const s = begin([]);
    const v = observe(game, s).screen;
    expect(v.view === "encounter" && v.ifCleared).toMatchObject({ then: "next", text: "1 Eight comes in" });
    const cleared = play(game, play(game, s, 1, 1), 2, 2);
    expect(enc(cleared).enemies.map((e) => [e.enemy, e.hp])).toEqual([[EIGHT, 8]]);
  });
});

// The owner, 2026-12-06 (BRIEF 5.8): "when you defeat the current enemy and new enemies come in, they should not attack
// right away." Until then each of these Biters bit in the enemy turn right after it came in.
describe("rule 54: a person who comes in during your turn is just in, and does not attack right away", () => {
  const screenOf = (st: ReturnType<typeof start>) => {
    const v = observe(g, st).screen;
    if (v.view !== "encounter") throw new Error("not in an encounter");
    return v;
  };

  it("a cleared room's wave shows its move for the turn after, marked just in, out of Incoming, and first bites the enemy turn after next", () => {
    let s = play(g, start(g, { case: "w_clear_biter", deck: Array<string>(10).fill("v_kill") }), 1, 1);
    const v = screenOf(s);
    expect(v.enemies.map((e) => [e.enemy, e.justIn, e.intent?.name ?? null])).toEqual([[BITER, true, "Bite"]]);
    expect(v.incoming.total).toBe(0);
    s = end(g, s);
    expect(s.run.hp).toBe(70);
    expect(screenOf(s).enemies.map((e) => e.justIn)).toEqual([false]);
    expect(screenOf(s).incoming.total).toBe(3);
    s = end(g, s);
    expect(s.run.hp).toBe(67);
  });

  it("a step's call at the end of your turn: the plan shows the Biter coming in just in, landing nothing", () => {
    const s = start(g, { case: "w_call", deck: ["v_lips", "v_lips", "v_none", "v_none", "v_none"] });
    const spend = [enc(s).piles.hand[0]!.uid];
    const plan = endTurnPlan(g, s, spendPayload(spend, false))!;
    const called = plan.actors.find((a) => a.arrival !== null)!;
    expect([called.arrival!.enemy, called.justIn, called.acts, called.hits, called.intent?.name]).toEqual([BITER, true, false, 0, "Bite"]);
    expect(plan.afterBlock).toBe(0);
    expect(plan.unknown).toEqual([]);
  });

  it("a boss's last wave coming again sits its first enemy turn out each time", () => {
    let s = start(g, { case: "w_boss_biter", deck: Array<string>(10).fill("v_kill") });
    s = play(g, s, 1, 1);
    expect(enc(s).enemies.map((e) => [e.enemy, e.justIn])).toEqual([[BITER, true]]);
    s = play(g, s, 2, 2);
    expect(enc(s).enemies.map((e) => [e.uid, e.justIn])).toEqual([[3, true]]);
    s = end(g, s);
    expect(s.run.hp).toBe(70);
    s = end(g, s);
    // Its Bite of 3 with the 2 Grit rule 182 gives a return with no step filled since the wave first came (the check,
    // 2026-12-12: the first return grows too).
    expect(s.run.hp).toBe(65);
  });
});

// Found by the check (core2-check.md): bringing a wave in after the intents were shown changed no waves test (only a
// lint 8 band noticed), though its enemies then stood through their first turn doing nothing.
describe("rule 177: a wave's turn is the first turn it is in the room", () => {
  it("comes in at the end of the enemy turn before, shows its intent with the others, and acts in that turn's enemy turn", () => {
    let s = start(g, { case: "w_turn", deck: Array<string>(10).fill("v_none") });
    s = end(g, s);
    const shown = observe(g, s).screen;
    if (shown.view !== "encounter") throw new Error("not in an encounter");
    expect(shown.turn).toBe(2);
    expect(shown.enemies.map((e) => e.enemy)).toEqual([POST, BITER]);
    expect(shown.enemies[1]!.intent?.name).toBe("Bite");
    s = end(g, s);
    expect(s.run.hp).toBe(67);
  });
});

// Ruling 14 (2026-12-04): "At most one wave comes in on a turn, in the engine and not only in the lint: on Hard with a
// soured lead the later wave waits a turn, and the tell names exactly who comes."
describe("rule 177: at most one wave comes in on a turn", () => {
  it("of two waves due on turn 2, the first comes on turn 2 and the later on turn 3, each told alone the turn before", () => {
    const tell = (st: ReturnType<typeof start>) => {
      const v = observe(g, st).screen;
      if (v.view !== "encounter") throw new Error("not in an encounter");
      return v.scene.tell === null ? null : v.scene.tell.arrivals.map((a) => `${a.count} ${a.enemy}`);
    };
    let s = start(g, { case: "w_clash", deck: Array<string>(15).fill("v_none") });
    expect(tell(s)).toEqual([`1 ${DUMMY}`]);
    s = end(g, s);
    expect(enc(s).enemies.map((e) => e.enemy)).toEqual([POST, DUMMY]);
    expect(tell(s)).toEqual([`2 ${BITER}`]);
    s = end(g, s);
    expect(enc(s).enemies.map((e) => e.enemy)).toEqual([POST, DUMMY, BITER, BITER]);
    expect(tell(s)).toBeNull();
  });
});

// Found by the check (core2-check.md): checking the room before victory changed no test, though a kill that fills the
// last step would then bring a wave in first, or pass a case it had cracked.
describe("rules 40 and 69 (order): victory is checked before whether the room is cleared", () => {
  it.each([
    ["w_last_kill", "with a wave still to come, none comes in"],
    ["w_last_kill_alone", "with no wave left, the case is cracked, not passed"],
  ])("%s: the kill that fills the last step ends the encounter; %s", (id) => {
    const r = act(g, start(g, { case: id, deck: Array<string>(10).fill("v_kill") }), { t: "play", card: 1 as never, target: 1 as never });
    expect(waveIns(flatEvents(r.events))).toEqual([]);
    expect(r.state.run.lastEncounter).toMatchObject({ result: "victory", way: "cracked", turns: 1 });
  });
});
