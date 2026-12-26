// Who comes in, and when (rules 54, 138, 176-182), on small cases of this file's own. The owner, 2026-12-04 (BRIEF 5.4): "Maybe
// around turn 5, more or harder enemies show up."

import { describe, expect, it } from "vitest";
import type { CaseDef, EnemyDef, EnemySlot, GameState, Op, RelicDef } from "@yard/core";
import { endTurnPlan, relicId, spendPayload } from "@yard/core";
import { BITER, DUMMY, POST, attackCard, caseOf, edit, end, enc, gameWith, play as playOf, see as seeOf, start, sym, symbolsGoal } from "./helpers.ts";

const of = (...enemies: EnemySlot["enemy"][]) => enemies.map((enemy) => ({ enemy, cast: null, ownStep: null })) as unknown as readonly [EnemySlot, ...EnemySlot[]];
const LAST = { key: "z", goals: [symbolsGoal(9, "boot")] as never };
const lips = (key: string, onFill: Op[] = []) => ({ key, goals: [symbolsGoal(1, "lips")] as never, onFill });
const wait = { id: "wait" as never, name: "Wait", effect: [] as Op[] };
const EIGHT: EnemyDef = { id: "w_eight" as EnemyDef["id"], name: "Eight", acts: [1], role: "test", hp: 8, pattern: { actions: [wait], opener: [], then: { kind: "cycle", order: [wait.id] }, swaps: [] }, triggers: [] };
const whenBeaten = (id: string, effect: Op[]): RelicDef => ({ id: relicId(id), name: id, rarity: "rare", passives: { triggers: [{ on: "enemyDefeated", when: null, effect }], statics: [] } });
const boss = (c: CaseDef): CaseDef => ({ ...c, tier: "boss" });

const g = gameWith({
  enemies: [EIGHT],
  cards: [attackCard("v_kill", ["boot"], [{ op: "damage", amount: 50, times: 1, target: { sel: "chosen" } }]), sym("v_lips", "lips")],
  // Gold Tooth's trigger and Mop the Floor's.
  relics: [whenBeaten("w_fill", [{ op: "fill", n: 1 }]), whenBeaten("w_mop", [{ op: "damage", amount: 5, times: 1, target: { sel: "allEnemies" } }])],
  cases: [
    caseOf("w_call", { enemies: [POST], steps: [lips("a", [{ op: "call" }]), lips("b", [{ op: "call" }]), LAST], waves: [{ enemies: of(BITER), turn: null }] }),
    caseOf("w_order", { enemies: [DUMMY], steps: [LAST], waves: [{ enemies: of(DUMMY), turn: 3 }, { enemies: of(DUMMY, DUMMY), turn: [4, 5] }] }),
    caseOf("w_clash", { enemies: [POST], steps: [LAST], waves: [{ enemies: of(DUMMY), turn: 2 }, { enemies: of(BITER, BITER), turn: 2 }] }),
    caseOf("w_last_kill", { enemies: [DUMMY], steps: [{ key: "z", goals: [{ goal: "defeat", enemy: DUMMY }] as never }], waves: [{ enemies: of(BITER), turn: [4, 5] }] }),
    caseOf("w_biter", { enemies: [DUMMY], steps: [LAST], waves: [{ enemies: of(BITER), turn: [4, 5] }] }),
    boss(caseOf("w_boss", { enemies: [DUMMY], steps: [LAST], waves: [{ enemies: of(BITER), turn: null }] })),
    caseOf("w_lips", { enemies: [DUMMY], steps: [lips("a")], waves: [{ enemies: of(POST), turn: 9 }] }),
    caseOf("w_eight", { enemies: [POST, POST], steps: [LAST], waves: [{ enemies: of(EIGHT.id), turn: 9 }] }),
  ],
});
const begin = (kase: string, relics: string[] = [], card = "v_kill"): GameState => start(g, { case: kase, deck: Array<string>(12).fill(card), relics });
const see = (s: GameState) => seeOf(s, g);
const play = (s: GameState, card: number, target = card): GameState => playOf(g, s, card, target);
const here = (s: GameState) => enc(s).enemies.map((e) => e.enemy);

// The owner, 2026-12-06 (BRIEF 5.8): "when you defeat the current enemy and new enemies come in, they should not attack
// right away." Until then each of these Biters bit in the enemy turn right after it came in.
describe("whoever comes in during your turn does not attack right away", () => {
  const BITE = 3;
  const bites = (s: GameState): number[] => [end(g, s), end(g, end(g, s))].map((x) => s.run.hp - x.run.hp);

  it("not when the room is cleared, though he shows what he will do", () => {
    const s = play(begin("w_biter"), 1);
    expect(see(s).enemies.map((e) => [e.enemy, e.justIn, e.intent?.name])).toEqual([[BITER, true, "Bite"]]);
    expect([see(s).incoming.total, bites(s)]).toEqual([0, [0, BITE]]);
  });

  it("not when a step you fill calls him, and END TURN says so before", () => {
    const s = begin("w_call", [], "v_lips"), [card] = enc(s).piles.hand;
    const plan = endTurnPlan(g, s, spendPayload([card!.uid], false))!, called = plan.actors.find((a) => a.arrival !== null)!;
    expect([called.arrival!.enemy, called.justIn, called.hits, plan.afterBlock]).toEqual([BITER, true, 0, 0]);
    const next = end(g, s, [card!.uid]);
    expect([next.run.hp, here(next)]).toEqual([s.run.hp, [POST, BITER]]);
  });

  it("not when he is a boss's last wave come back, which comes as often as the room is cleared and never closes the case (rule 182)", () => {
    let s = play(begin("w_boss"), 1);
    for (const uid of [2, 3]) { s = play(s, uid); expect(see(s).enemies.map((e) => [e.enemy, e.justIn])).toEqual([[BITER, true]]); }
    // He comes back with some Grit (the check, 2026-12-12: the first return grows too).
    const [first, second] = bites(s);
    expect([first, second! > BITE]).toEqual([0, true]);
  });
});

it("each cleared room brings only the next wave, in the case's order, and with none left the case is passed (rules 180, 181)", () => {
  let s = play(begin("w_order"), 1);
  expect(here(s)).toEqual([DUMMY]);
  s = play(s, 2);
  expect(here(s)).toEqual([DUMMY, DUMMY]);
  expect(play(play(s, 3), 4).run.lastEncounter).toMatchObject({ result: "victory", way: "passed", turns: 1 });
});

// Ruling 14 (2026-12-04): "At most one wave comes in on a turn, in the engine and not only in the lint: on Hard with a
// soured lead the later wave waits a turn, and the tell names exactly who comes."
it("of two waves due on one turn the later waits a turn, and each is told alone the turn before", () => {
  const tell = (s: GameState) => see(s).scene.tell?.arrivals.map((a) => `${a.count} ${a.enemy}`) ?? [];
  const one = begin("w_clash"), two = end(g, one), three = end(g, two);
  expect([one, two, three].map((s) => [here(s).slice(1), tell(s)])).toEqual([[[], [`1 ${DUMMY}`]], [[DUMMY], [`2 ${BITER}`]], [[DUMMY, BITER, BITER], []]]);
});

// Found by the check (core2-check.md): with the room looked at before the case, a kill that fills the last step brought a wave in
// first, or passed a case it had cracked.
it("the kill that fills the last step cracks the case, with a wave still to come", () => {
  expect(play(begin("w_last_kill"), 1).run.lastEncounter).toMatchObject({ result: "victory", way: "cracked" });
});

describe("what the screen says a cleared room will bring is what it brings", () => {
  // Regression (2026-12-20): the preview never ran the kill's own triggers, so beside Gold Tooth the Usher alone showed "2 Faceless
  // Guests come in" where the kill's Fill brought 10 and Ashworth again (protocol truth/clear).
  it("with what the last kill sets off", () => {
    const [bare, filled] = [begin("w_lips"), begin("w_lips", ["w_fill"])];
    expect([see(bare).ifCleared?.then, see(filled).ifCleared?.then]).toEqual(["next", "cracked"]);
    expect([here(play(bare, 1)), play(filled, 1).run.lastEncounter?.way]).toEqual([[POST], "cracked"]);
  });

  // Regression (the doubled pool's review, 2026-12-20): the preview took every enemy off at once, so each standing enemy's kill hit
  // the wave: beside Mop the Floor it read "the case is closed", and a real clear left that enemy at 3.
  it("each of them falling in turn, so that only the last one's fall meets the wave", () => {
    const s = edit(begin("w_eight", ["w_mop"]), (c) => { enc(c).enemies[0]!.hp = 6; enc(c).enemies[1]!.hp = 12; });
    expect(see(s).ifCleared).toMatchObject({ then: "next", text: "1 Eight comes in" });
    expect(enc(play(play(s, 1), 2)).enemies.map((e) => [e.enemy, e.hp])).toEqual([[EIGHT.id, 3]]);
  });
});
