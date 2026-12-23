// The Toll-taker's question (2026-12-22, the foes' critic: nobody asked about the hand): "Each turn he takes the best card
// you left in your hand. Fell him, and they are yours again." Each turn is played as it was shown (`asShown`).

import { describe, expect, it } from "vitest";
import { changeStacks, mechStanding } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { CRACKS } from "../content/statuses.ts";
import { hasOf, saysOf } from "../mechanics/course/foes/index.ts";
import { cardName } from "../mechanics/course/port.ts";
import { alone } from "./helpers/alone.ts";
import { courseIn, edit, read } from "./helpers/course-fixture.ts";
import { bareTurn, opening } from "./helpers/first-turn.ts";
import type { FoePut, Thing } from "./helpers/foe-fight.ts";
import { asShown, foeFight, press, shown } from "./helpers/foe-fight.ts";

const TOLL: FoePut = { key: "toll" };
const pick = (tier: number): Thing => ({ kind: "pick", tier });
/** A hand of these cards, left to right, against him and whoever stands with him. */
const hand = (cards: readonly Thing[], foes: readonly FoePut[] = [TOLL]) => foeFight(foes, cards, { hard: true, lit: true });
type Fight = ReturnType<typeof hand>;
/** Lays the cards at these places of the hand, from 1, on blocks 1, 2, ... */
const laying = (f: Fight, places: readonly number[]): string => places.map((p, at) => `${f.uids[p - 1]!}@${at}`).join(",");
/** The places in the hand, from 1, of the cards a turn's signs take. */
const taken = (f: Fight, t: { readonly signs: ReturnType<typeof press>["signs"] }): number[] => t.signs.flatMap((s) => (s.kind === "takes" && "card" in s.on ? [f.uids.indexOf(s.on.card as never) + 1] : []));

describe("the Toll-taker takes the best card left in the hand", () => {
  it("is the highest tier left, and of two alike the one further right; what is laid he cannot take", () => {
    const f = hand([pick(2), pick(4), pick(3), pick(4), pick(1)]);
    expect(taken(f, shown(f, "")), "his mark is up before a card is laid").toEqual([4]);
    for (const [laid, takes] of [[[], 4], [[4], 2], [[4, 2], 3], [[4, 2, 3], 1], [[4, 2, 3, 1], 5]] as const) expect([laid, taken(f, asShown(f, laying(f, laid)))]).toEqual([laid, [takes]]);
    const all = asShown(f, laying(f, [4, 2, 3, 1, 5]));
    expect([taken(f, all), all.said], "nothing left, nothing taken").toEqual([[], []]);
  });

  it("holds each card he took, out of every pile she draws from and not used up, and strikes as well", () => {
    const f = hand([pick(4), pick(2), pick(1)]);
    const turn = asShown(f, "");
    const [es, c] = [read(turn.next, game), courseIn(turn.next, game)];
    const uid = f.uids[0]!;
    expect(turn.lost).toBe(24);
    expect([...es.enc.piles.hand.map((h) => h.uid), ...es.enc.piles.unseen, ...es.enc.piles.discard, ...es.enc.piles.window]).not.toContain(uid);
    expect(mechStanding(es), "no used-up card").toContain(uid);
    expect(hasOf(es, c, f.foes[0]!)).toBe(`He has ${cardName(es, uid)}.`);
  });

  it("takes his card and strikes nothing in the turn he raises his cudgel, which is how he opens A Dry Fountain", () => {
    const f = hand([pick(4), pick(2)], [{ ...TOLL, move: "Raise the Cudgel" }]);
    const turn = asShown(f, "");
    expect([taken(f, turn), turn.lost]).toEqual([[1], 0]);
    const fountain = alone(opening("delve_fight_303" as never, { deck: [], relics: [], flags: [] }, 1));
    const second = bareTurn(fountain);
    expect([fountain.run.hp - second.run.hp, second.run.hp - bareTurn(second).run.hp], "the Miner's pick alone, then the Cudgel with it").toEqual([18, 18 + 24]);
  });

  it("gives all of them back as he falls, by Cracks too: in the hand as her next turn starts, beside the whole draw", () => {
    const f = hand([pick(4), pick(3), pick(1)], [TOLL, { key: "hallminer" }]);
    const first = asShown(f, "");
    const drawn = read(first.next, game).enc.piles.hand.length;
    const cracked = edit(first.next, (es) => {
      es.run.hp = 70;
      changeStacks(es, { unit: "enemy", uid: es.enc.enemies[0]!.uid }, CRACKS, 500);
    }, game);
    const fell = asShown({ ...f, s: cracked }, "");
    expect(fell.signs.map((s) => s.kind), "he takes one more as the Work ends, and falls as his turn starts").toEqual(["takes", "gives", "gives"]);
    const hers = fell.signs.flatMap((s) => (s.kind === "gives" && "card" in s.on ? [s.on.card] : []));
    const now = read(fell.next, game).enc.piles.hand.map((h) => h.uid as number);
    expect(hers).toContain(f.uids[0]);
    expect(now).toEqual(expect.arrayContaining(hers));
    expect(now).toHaveLength(drawn + 2);
  });

  it("takes nothing in a turn he has lost his move", () => {
    const f = hand([pick(4)], [{ ...TOLL, stilled: true }]);
    expect(asShown(f, "").signs).toEqual([]);
  });

  it("takes a card that would have stayed for next turn, and it stays no more", () => {
    const f = hand([{ kind: "aside", tier: 1 }, pick(4), pick(3)]);
    const turn = asShown(f, laying(f, [1]));
    expect(taken(f, turn)).toEqual([2]);
    const drawn = read(turn.next, game).enc.piles.hand.map((h) => h.uid);
    expect([drawn.includes(f.uids[1]!), drawn.includes(f.uids[2]!)]).toEqual([false, true]);
  });

  it("two of them take a card each", () => {
    const f = hand([pick(4), pick(3), pick(1)], [TOLL, TOLL]);
    expect(taken(f, asShown(f, ""))).toEqual([1, 2]);
  });

  it("has the design's words and numbers", () => {
    expect([false, true].map((hard) => saysOf("delve_toll", hard))).toEqual(Array(2).fill("Each turn he takes the best card you left in your hand. Fell him, and they are yours again."));
    const lost = (move: string, hard: boolean) => press(foeFight([{ ...TOLL, move }], [null], { hard, lit: true })).lost;
    expect(["Cudgel", "Two Knocks", "Boot"].map((m) => [lost(m, false), lost(m, true)])).toEqual([[17, 24], [18, 26], [14, 20]]);
    const { hp, hardBaseHp } = game.content.enemies["delve_toll" as never]!;
    expect([hp, hardBaseHp]).toEqual([135, 150]);
  });
});
