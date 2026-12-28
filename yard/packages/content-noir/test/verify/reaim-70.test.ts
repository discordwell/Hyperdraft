// Rule 70 as Her Mark plays it (Tuning.repeatHitsRetarget). 2026-12-18, the owner (LN447): "Things that promise firing twice
// should, if the first fire would mine the ore out, fire after that as well". Once the chosen enemy is down, the rest of the
// card's damage lands on the leftmost enemy standing, hit by hit; a count or condition on the target still reads the enemy
// first chosen; a status aimed at it does nothing. The cards here are the test's own, so that no card's number stands in it.

import { describe, expect, it } from "vitest";
import type { CardDef, EnemyDef, Game, GameState, Op } from "@yard/core";
import { cardId, cardUid, enemyUid, withTuning } from "@yard/core";
import { act, attackCard, caseOf, DUMMY, edit, enc, flatEvents, gameWith, play, POST, see, skill, start, symbolsGoal } from "./helpers.ts";

const chosen = { sel: "chosen" } as const;
const damage = (amount: number, times = 1): Op => ({ op: "damage", amount, times, target: chosen });
const when = (cond: Extract<Op, { op: "if" }>["cond"], then: Op[], other: Op[] = []): Op => ({ op: "if", cond, then, else: other });
const expose: Op = { op: "applyStatus", status: "exposed", stacks: 1, target: chosen };
const drawing = { cost: 1, keywords: [], effect: [], passives: { triggers: [{ on: "enemyDefeated", when: null, effect: [{ op: "draw", n: 1 }] }], statics: [] } } as const;

const cards: CardDef[] = [
  attackCard("four", ["boot"], [damage(3, 4)]),
  attackCard("again", ["book"], [damage(8), when({ cond: "compare", of: { count: "filledSteps" }, atLeast: 2 }, [damage(8)])]),
  attackCard("paired", ["key"], [when({ cond: "paired" } as never, [damage(5, 3)], [damage(5)])]),
  attackCard("gated", ["lens"], [damage(2, 3), when({ cond: "compare", of: { count: "statusStacks", status: "exposed", target: chosen }, atLeast: 1 }, [damage(2, 3)])]),
  attackCard("finisher", ["boot"], [damage(3, 3), when({ cond: "targetDefeated" }, [{ op: "block", amount: 4 }])]),
  attackCard("sucker", ["lens"], [expose, damage(3, 3)]),
  skill("fill_two", ["lips"], [{ op: "fill", n: 2 }]),
  { id: cardId("draws_on_kill"), name: "Draws on a Kill", rarity: "rare", archetype: "neutral", type: "habit", symbols: ["book"], base: drawing, upgraded: drawing },
];
const steps = [{ key: "a", goals: [symbolsGoal(1, "lips")] }, { key: "b", goals: [symbolsGoal(1, "lips")] }, { key: "big", goals: [symbolsGoal(40, "boot", "lens", "lips", "key", "book")] }] as never;
const room = (id: string, enemies: EnemyDef["id"][], more: object = {}) => caseOf(id, { enemies, steps, ...more });
const g = gameWith({ cards, cases: [room("two", [DUMMY, DUMMY]), room("post", [DUMMY, POST]), room("wave", [DUMMY], { waves: [{ enemies: [{ enemy: POST, cast: null, ownStep: null }], turn: 9 }] })] });

/** Enemy 1 is a Dummy with 5 health; card 1 is the one asked about. */
const begin = (where: "two" | "post" | "wave", card: string, set: (e: ReturnType<typeof enc>) => void = () => undefined, game = g): GameState =>
  edit(start(game, { case: where, deck: [card, "fill_two", "draws_on_kill", ...Array<string>(12).fill("duck")] }), (s) => { enc(s).player.energy = 9; set(enc(s)); });
const exposed = (n: number, ...of: number[]) => (e: ReturnType<typeof enc>): void => { for (const i of of) e.enemies[i]!.statuses.exposed = n; };
const hits = (s: GameState, target = 1, game: Game = g): [number, number][] =>
  flatEvents(act(game, s, { t: "play", card: cardUid(1), target: enemyUid(target) }).events).flatMap((e) => (e.e === "hit" && (e["target"] as { unit: string }).unit === "enemy" ? [[(e["target"] as { uid: number }).uid, e["amount"] as number] as [number, number]] : []));
const text = (s: GameState): string => see(s, g).hand.find((h) => h.uid === 1)!.text;

describe("a card that hits more than once", () => {
  it("goes on at the next man once the first is down, in its later parts too", () => {
    expect(hits(begin("post", "four"))).toEqual([[1, 3], [1, 3], [2, 3], [2, 3]]);
    expect(hits(play(g, begin("post", "again"), 2))).toEqual([[1, 8], [2, 8]]);
    // As the other games play rule 70, the later hits do nothing.
    const off = withTuning(g, { repeatHitsRetarget: false });
    expect(hits(begin("post", "four", undefined, off), 1, off).filter(([uid]) => uid === 2)).toEqual([]);
  });

  it("means by 'the target' whom you first chose: what it asks of him, his fall, and what it puts on him", () => {
    expect(hits(begin("post", "gated", exposed(1, 0, 1)))).toEqual([[1, 3], [1, 3], [2, 3]]);
    expect(hits(begin("post", "gated", exposed(1, 1)), 2)).toHaveLength(6);
    expect([1, 2].map((at) => enc(play(g, begin("post", "finisher"), 1, at)).player.block)).toEqual([4, 0]);
    expect(enc(play(g, begin("post", "sucker"), 1, 1)).enemies[0]!.statuses.exposed).toBe(0);
  });
});

describe("the hand says each hit as it lands", () => {
  it("the one that moves on without the first man's Exposed", () => {
    const s = begin("two", "sucker");
    expect([hits(s), text(s)]).toEqual([[[1, 4], [1, 4], [2, 3]], "Apply 1 Exposed. Deal 4 damage twice, then 3."]);
  });

  // The doubled pool's review (2026-12-20): beside a Habit whose draw on the first man's fall meets cards nobody has seen, it
  // said the first man's own 4 for every hit, and the one that moved on landed 3. The second man does not fall to it and takes
  // his 4 each time, so of the two it says both (2026-12-27).
  it("and promises nothing past a draw nobody has seen", () => {
    const card = see(play(g, begin("post", "sucker"), 3), g).hand.find((h) => h.uid === 1)!;
    expect(card.against).toContainEqual({ target: enemyUid(1), text: "Apply 1 Exposed. Deal 3 damage 3 times." });
    expect(card.text).toBe("Apply 1 Exposed. Deal 3 to 4 damage 3 times.");
  });

  // The same review: a part inside "If" or "Paired:" said the plain number however its hits landed.
  it("inside a condition too, into the men the cleared room brings", () => {
    const s = begin("wave", "paired", (e) => { e.piles.hand[0]!.paired = true; exposed(2, 0)(e); });
    expect([hits(s), text(s)]).toEqual([[[1, 7], [2, 5], [2, 5]], "Deal 7 damage. Paired: deal 7 damage, then 5 twice instead."]);
    const both = edit(play(g, begin("two", "again"), 2), (x) => exposed(2, 0, 1)(enc(x)));
    expect([hits(both), text(both)]).toEqual([[[1, 12], [2, 12]], "Deal 12 damage. If 2 or more steps are filled, deal 12 damage."]);
  });
});
