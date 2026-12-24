// FREE PIZZA! (2026-12-24), played in a fight as the page plays it: D-Class come into the room and are like any other there,
// but nobody pays for them, and what a room asks of its own things it does not ask of them. The Hall Monitor and the
// Thousand Eyes have no rule of their own.

import { describe, expect, it } from "vitest";
import type { CardUid } from "../../../../packages/core/src/index.ts";
import { enemyDef, legalActions } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import { cagePort } from "../../mechanics/cage/port.ts";
import { ruleCtx } from "../../mechanics/cage/data.ts";
import { PLACES, isLetIn, placesLeft } from "../../mechanics/cage/let-in.ts";
import { fullestCell, paysOf } from "../../mechanics/cage/pays.ts";
import type { CageStep } from "../../mechanics/types.ts";
import { stepNow } from "../../mechanics/cage/steps.ts";
import { cellPay } from "../../mechanics/cage/value.ts";
import { cageCardText } from "../../mechanics/cage/words.ts";
import type { Entry } from "../helpers/cage-fixture.ts";
import { cageIn, edit, flat, frighten, putIn, read } from "../helpers/cage-fixture.ts";
import type { FoeFight, FoeFightOpts, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn, press, thingId, viewOf } from "../helpers/foe-fight.ts";

const PIZZA = "leave_the_light_on" as const;
const D_CLASS = enemyDef(game.content, thingId("moth"));
const cage = (f: FoeFight) => cageIn(f.s, f.game);
const now = (f: FoeFight) => read(f.s, f.game);
const caged = (key: string): ThingPut => ({ key, in: true });
/** The things of the board by their short names, and those a card of his let in. */
const board = (f: FoeFight): string[] => now(f).enc.enemies.map((e) => (e.enemy as string).replace(/^beast_/, ""));
const letIn = (f: FoeFight): number[] => now(f).enc.enemies.map((e) => e.uid as number).filter((uid) => isLetIn(cage(f), uid));
/** The fight with those let in named among its things, after the ones it had. */
const withThem = (f: FoeFight): FoeFight => ({ ...f, things: [...f.things, ...letIn(f)] });
const fight = (row: readonly ThingPut[], tier: 0 | 1 = 0, rest: readonly Entry[] = [], opts: FoeFightOpts = {}): FoeFight => foeFight(row, [[PIZZA, tier], ...rest], opts);
/** It is played, and the things that came stand after the room's own. */
const come = (f: FoeFight): FoeFight => withThem(playIn(f, 0));
/** The fight with these things of it in the cage and so many bars up. */
const shutting = (f: FoeFight, places: readonly number[], bars = 90): FoeFight => ({ ...f, s: edit(f.s, (es, c) => {
  for (const i of places) {
    const uid = f.things[i]! as never, e = es.enc.enemies.find((x) => x.uid === uid)!;
    if (!c.inCage.includes(uid)) {
      if (e.hp > 0) frighten(es, uid, e.maxHp);
      e.hp = 0;
      putIn(es, c, uid);
    }
  }
  c.bars = bars;
}, f.game) });
const pays = (f: FoeFight) => paysOf(cage(f), cagePort(now(f), null), ruleCtx(now(f)));
/** The card's words as it lies in his hand. */
function says(f: FoeFight): string {
  const es = now(f), uid = f.hand[0] as CardUid, { card, tier } = es.run.deck[uid]!;
  return cageCardText(f.game, f.game.content.cards[card]!, tier, es.run.relics, { run: es.run, fight: es, inHand: uid, card: uid })!;
}
const mayPlay = (f: FoeFight): boolean => legalActions(f.game, f.s).some((a) => a.key === `play:${f.hand[0]}`);

describe("FREE PIZZA!", () => {
  // As asked, 2026-12-24, in these words.
  it("says who comes and that nobody pays for them", () => {
    expect([0, 1].map((t) => cageCardText(game, game.content.cards[kindId(PIZZA)]!, t))).toEqual([
      "Two D-Class walk into the room. They bring no prize money. Used up. Quiet.",
      "Two D-Class walk into the room, and one more for each thing in the cage. They bring no prize money. Used up. Quiet.",
    ]);
  });

  it("is offered nowhere yet", () => expect(game.content.notOffered).toContain(kindId(PIZZA)));

  it("lets two D-Class in with their own nerve and push, and they make no move the turn they come", () => {
    const f = come(fight(["monitor"]));
    expect(board(f)).toEqual(["monitor", "moth", "moth"]);
    expect([1, 2].map((i) => { const { nerve, push, fright, inCage } = lineOf(f, i); return { nerve, push, fright, inCage }; })).toEqual(Array(2).fill({ nerve: D_CLASS.hp, push: lineOf(foeFight(["moth"]), 0).push, fright: 0, inCage: false }));
    // Whoever stood there hits as he would have without them, and the turn after they hit too.
    const alone = press(fight(["monitor"]));
    const first = asShown(f);
    expect(first.lost).toBe(alone.lost);
    expect(asShown(first.after).lost).toBeGreaterThan(press(alone.after).lost);
  });

  it("lets one more in for each thing in the cage, and says how many it would be", () => {
    const f = fight(["monitor", caged("eyes")], 1);
    expect(says(f)).toBe("Two D-Class walk into the room, and one more for each thing in the cage (3 now). They bring no prize money. Used up. Quiet.");
    expect(letIn(come(f))).toHaveLength(3);
    // Five would come where three are shut in, and the floor has a place for four.
    const g = fight(["monitor", caged("eyes"), caged("eyes"), caged("eyes")], 1);
    expect(says(g)).toContain("(4 now)");
    expect(letIn(come(g))).toHaveLength(4);
  });

  it("lets in as many as the floor has a place for, and is refused where it has none", () => {
    const seven = Array<ThingPut>(PLACES - 1).fill("monitor");
    const f = fight(seven);
    expect(says(f)).toBe("Two D-Class walk into the room (1 now). They bring no prize money. Used up. Quiet.");
    expect(letIn(come(f))).toHaveLength(1);
    expect(mayPlay(fight([...seven, "monitor"]))).toBe(false);
    expect(mayPlay(f)).toBe(true);
    // Whoever is shut in still has his place on the floor.
    expect(placesLeft(now(press(shutting(fight(["monitor", "eyes"]), [0])).after), cage(press(shutting(fight(["monitor", "eyes"]), [0])).after))).toBe(PLACES - 2);
  });

  it("is refused in a room that is over with this hand", () => {
    const f = fight(["monitor"], 0, [], { before: (_, c) => void (c.oneHand = { asks: 9 } as never) });
    expect(mayPlay(f)).toBe(false);
  });

  it("runs them in behind whoever runs in, and they count for a card that counts the cage", () => {
    // Look for the Exit: whoever is not in yet goes in with whoever breaks, as every D-Class does.
    const own = playIn(foeFight(["monitor", "moth", "moth"], ["surprise"], { before: (es) => void (es.enc.enemies[0]!.hp = 1) }), 0, 0);
    const f = come(fight(["monitor"], 0, ["surprise", "head_count"], { before: (es) => void (es.enc.enemies[0]!.hp = 1) }));
    const g = playIn(f, 1, 0);
    expect(cage(g).inCage).toHaveLength(cage(own).inCage.length);
    expect(viewOf(g).things.filter((x) => x.inCage).map((x) => x.push)).toEqual(viewOf(own).things.filter((x) => x.inCage).map((x) => x.push));
  });

  it("brings no prize money for them, and the pay line keeps the prices it had", () => {
    const f = come(fight(["monitor", "eyes"]));
    const before = pays(fight(["monitor", "eyes"]))!, after = pays(f)!;
    expect(after.free).toBe(2);
    expect(before.free).toBeUndefined();
    expect(after.rungs).toEqual(before.rungs);
    // The room's own two and both of those let in behind one door: four things are shut in, and two are paid for.
    const all = shutting(f, [0, 1, 2, 3]);
    expect(pays(all)!.at).toBe(2);
    const done = press(all);
    expect(done.heads).toBe(4);
    const last = done.after.s;
    expect(last.run.gold - f.s.run.gold).toBe(4);
  });

  it("counts them for how many cards he chooses from", () => {
    const f = press(shutting(come(fight(["monitor", "eyes"])), [0, 2, 3])).after;
    const [cell] = cage(f).cells;
    expect([cell!.heads, cellPay(cell!), fullestCell(cage(f), cagePort(now(f), null), ruleCtx(now(f))).heads]).toEqual([3, 1, 3]);
  });

  it("asks nothing of them for a room's bonus", () => {
    const step = (judge: CageStep["judge"]): CageStep => ({ name: "", does: "", pays: "gold", judge }) as never;
    const f = come(fight(["monitor", "eyes"]));
    const out = press(shutting(f, [2, 3], 0)).after;
    expect([cage(out).cells.length, cage(out).escaped ?? 0]).toEqual([0, 0]);
    // The room's own two behind one door, and those let in behind the next.
    const one = press(shutting(f, [0, 1])).after;
    expect(letIn(one)).toHaveLength(2);
    expect(stepNow(now(one), cage(one), step({ judge: "one-cell" }))).toBe("kept");
    expect(stepNow(now(one), cage(one), step({ judge: "last", thing: thingId("eyes") }))).toBe("open");
    // A cell of those let in is no first cell, and one of the room's own that got out still counts.
    const theirs = press(shutting(f, [2, 3])).after;
    expect(stepNow(now(theirs), cage(theirs), step({ judge: "first", thing: thingId("monitor") }))).toBe("open");
    expect(cage(press(shutting(f, [0], 0)).after).escaped).toBe(1);
  });

  it("is gone once played, and leaves a fight that goes on until they are shut in too", () => {
    const f = come(fight(["monitor"]));
    expect(now(f).enc.piles.exhausted).toContain(f.hand[0]);
    const g = press(shutting(f, [0])).after;
    expect([now(g).enc.outcome, board(g)]).toEqual([null, ["moth", "moth"]]);
    expect(press(shutting(g, [1, 2])).after.s.screen.screen).not.toBe("encounter");
  });

  it("tells how many come", () => {
    const told = flat(playIn(fight(["monitor"]), 0).events).flatMap((e) => (e.e === "mech" && e.ev === "crowd:letsIn" ? [(e as { told?: string }).told] : []));
    expect(told).toEqual([`2 ${D_CLASS.name} come for the pizza.`]);
  });
});

describe("FREE PIZZA! at the front gate", () => {
  const gate = (stage: "one" | "two" | "door", who: string, before: FoeFightOpts["before"] = () => undefined): FoeFight =>
    fight([who], 0, [], { room: "a3_gate", before: (es, c) => { c.gate = { ...c.gate!, stage, since: 0 }; before(es, c); } });

  it("has them go once the Doorman is shut in, so he unlocks himself with nobody behind him", () => {
    const g = press(shutting(come(gate("one", "gate_one")), [0])).after;
    expect([cage(g).gate?.stage, letIn(g)]).toEqual(["two", []]);
  });

  it("has them hit on his turn too, for they are none of the ones he lets in", () => {
    const f = come(gate("two", "gate_two"));
    const next = press(f).after;
    const turnsOf = (h: FoeFight) => viewOf(h).things.filter((x) => letIn(h).includes(x.uid)).flatMap((x) => x.marks.map((m) => m.id));
    expect(letIn(next)).toHaveLength(2);
    expect(turnsOf(next)).not.toContain("turn");
    expect(turnsOf(press(next).after)).not.toContain("turn");
  });

  it("is refused at the open door of SCP-3125's room", () => expect(mayPlay(gate("door", "door"))).toBe(false));
});
