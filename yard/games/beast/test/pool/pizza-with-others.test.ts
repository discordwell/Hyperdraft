// FREE PIZZA! beside the two cards that take things out of a cell or out of the fight (2026-12-24): whoever came for the
// pizza is none of the room's own and brings no prize money, whether Group Photo has him back in the cage or he moves out by
// You Won a House! and waits in the next fight.

import { afterEach, describe, expect, it } from "vitest";
import type { CaseId, GameState } from "../../../../packages/core/src/index.ts";
import { cloneState, createLog, newRun, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import { pieceCaseId } from "../../content/fights.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import type { Foe } from "../../mechanics/cage/foes/foe.ts";
import { FOES } from "../../mechanics/cage/foes/index.ts";
import { isLetIn } from "../../mechanics/cage/let-in.ts";
import { stepView } from "../../mechanics/cage/steps.ts";
import { cellPay } from "../../mechanics/cage/value.ts";
import type { CageRun, Housed } from "../../mechanics/types.ts";
import { CAGE } from "../../mechanics/types.ts";
import { game } from "../helpers/as-it-was.ts";
import type { Entry } from "../helpers/cage-fixture.ts";
import { cageIn, deckOf, edit, inHand, play, putIn, read, toHand, won } from "../helpers/cage-fixture.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown, thingId, viewOf } from "../helpers/foe-fight.ts";

const TIERS = [0, 1] as const;
const PIZZA = "leave_the_light_on" as const;
const cage = (f: FoeFight) => cageIn(f.s, game);
const uids = (f: FoeFight): number[] => read(f.s, game).enc.enemies.map((e) => e.uid as number);
const guests = (f: FoeFight): number[] => uids(f).filter((uid) => isLetIn(cage(f), uid));
const pays = (f: FoeFight) => viewOf(f).pays;
const bonus = (f: FoeFight): string => stepView(read(f.s, game), cage(f)).step!.now;
const money = (f: FoeFight): readonly number[] => (f.s.run.mech![CAGE] as unknown as CageRun).cells.map(cellPay);
const bonusPaid = (f: FoeFight): boolean => ((f.s.run.mech![CAGE] as unknown as CageRun).extra ?? []).some((x) => x.from === "step");
const waiting = (f: FoeFight): readonly Housed[] | undefined => (f.s.run.mech![CAGE] as unknown as CageRun).housed;

/** A run in its room of this key, his deck these cards, with whoever waits for him there. */
function at(room: string, deck: readonly Entry[], housed: readonly Housed[] = [], from?: GameState): FoeFight {
  const s = cloneState(from ?? newRun(game, { seed: seed(1), difficulty: "regular" }));
  if (from === undefined) {
    const [first] = Object.values(s.run.deck);
    s.run.deck = Object.fromEntries([...deck, ...Array.from({ length: 8 }, (): Entry => "duck")].map((e, i) => [i + 1, { ...first!, uid: i + 1, card: kindId(typeof e === "string" ? e : e[0]), tier: typeof e === "string" ? 0 : e[1] }])) as never;
    s.run.mech = { ...s.run.mech, [CAGE]: { cells: [], ...(housed.length === 0 ? {} : { housed }) } as never };
    delete (s.run as { map?: unknown }).map;
  }
  startEncounter({ game, state: s, log: createLog(false) }, { caseId: pieceCaseId({ key: room }) as CaseId, soured: false, street: null });
  return { game, s, things: read(s, game).enc.enemies.map((e) => e.uid as number), hand: [] };
}
/** The fight after this card of his, whatever the deal gave him, on a thing where it is aimed. */
function cast(f: FoeFight, k: KindKey, on: number | null = null): FoeFight {
  const s = inHand(f.s, k, game).length > 0 ? f.s : edit(f.s, (es) => toHand(es, deckOf(f.s, k)[0]!), game);
  return { ...f, s: play(s, inHand(s, k, game)[0]!, on as never, game).state };
}
/** His turn ended with these in the cage too, and so many bars up. */
const door = (f: FoeFight, who: readonly number[], bars = 300): FoeFight => asShown({ ...f, s: edit(f.s, (es, c) => { for (const uid of who) if (!c.inCage.includes(uid)) putIn(es, c, uid as never); c.bars = bars; }) }).after;

describe("FREE PIZZA! and Group Photo", () => {
  it.each(TIERS)("whoever came for the pizza steps back into the cage with the others, and nobody pays for him there either (tier %i)", (tier) => {
    const f = cast(at("moths", [PIZZA, ["group_photo", tier]]), PIZZA), own = f.things, [in1, in2] = guests(f) as [number, number];
    const shut = door(f, [own[0]!, in1]);
    expect([pays(shut).shut, pays(shut).free]).toEqual([[1], 1]);
    const g = cast(shut, "group_photo");
    // Four stood in the room but one stands still: one of its own and one who came for the pizza are in the cage, both new to the board.
    expect([cage(g).cells, cage(g).inCage.length, guests(g).length, guests(g).includes(in2)]).toEqual([[], 2, 2, true]);
    expect([pays(g).at, pays(g).free, pays(g).rungs.map((x) => x.least)]).toEqual([1, 2, [1, 4, 9]]);
    const over = door(g, uids(g));
    expect([won(over.s), money(over)]).toEqual([true, [9]]);
  });

  it("the room's bonus asks nothing of him, in the cell, back in the cage and out of it", () => {
    const f = cast(at("moths", [PIZZA, "group_photo"]), PIZZA), own = f.things, [in1, in2] = guests(f) as [number, number];
    // A cell of those who came for the pizza is none of the room's.
    const theirs = door(f, [in1, in2]);
    expect([bonus(f), bonus(theirs), bonus(cast(theirs, "group_photo"))]).toEqual(["open", "open", "open"]);
    expect(bonusPaid(door(cast(theirs, "group_photo"), own))).toBe(true);
    // He breaks out, and nobody of the room's own has.
    const out = door(cast(theirs, "group_photo"), [], 0);
    expect([cage(out).inCage, cage(out).escaped ?? 0, guests(out).length]).toEqual([[], 0, 2]);
  });
});

describe("FREE PIZZA! and You Won a House!", () => {
  it.each(TIERS)("one who came for the pizza moves out: the room keeps all its own, and he brings no prize money in the next fight either (tier %i)", (tier) => {
    const f = cast(at("moths", [PIZZA, ["house", tier]]), PIZZA), own = f.things, [mover, other] = guests(f) as [number, number];
    const g = cast(f, "house", mover);
    expect([uids(g), cage(g).ownMoved, bonus(g)]).toEqual([[...own, other], undefined, "open"]);
    // One of the room's own that moves out is still missed.
    expect(bonus(cast(f, "house", own[0]!))).toBe("lost");
    const over = door(g, uids(g));
    expect([won(over.s), money(over), bonusPaid(over)]).toEqual([true, [9], true]);
    expect(waiting(over)).toEqual([{ enemy: thingId("moth"), ...(tier > 0 ? { caged: true } : {}), free: true }]);

    const next = at("moths", [], [], JSON.parse(JSON.stringify(over.s)) as GameState), came = next.things.at(-1)!;
    expect([guests(next), pays(next).free, pays(next).rungs.map((x) => x.least)]).toEqual([[came], 1, [1, 4, 9]]);
    expect(viewOf(next).things.at(-1)!).toMatchObject({ letIn: true, inCage: tier > 0, marks: [{ id: "moved" }] });
    const last = door(next, next.things);
    expect([won(last.s), money(last).at(-1), bonusPaid(last), waiting(last)]).toEqual([true, 9, true, undefined]);
  });

  // Regression (seen in the first fight played with both cards, 2026-12-24): as number 4 moved out, 1, 2 and 3 were called 2, 3 and 4.
  it("whoever stays keeps his number, whoever moves out", () => {
    const f = cast(at("moths", [PIZZA, "house"]), PIZZA), names = (g: FoeFight): string[] => viewOf(g).things.map((x) => x.name), all = names(f);
    expect(all).toEqual([1, 2, 3, 4, 5].map((n) => `D-Class ${n}`));
    for (const [i, uid] of uids(f).entries()) expect(names(cast(f, "house", uid))).toEqual(all.filter((_, j) => j !== i));
  });

  it("he is told from one of the room's own of his kind, whoever is shut in first", () => {
    const next = at("moths", ["group_photo", "house"], [{ enemy: thingId("moth"), free: true }]), came = next.things.at(-1)!, own = next.things.slice(0, -1);
    for (const [one, two] of [[own, [came]], [[came], own]] as const) {
      const half = door(next, one);
      expect(bonus(half)).toBe(one === own ? "kept" : "open");
      const over = door(half, two);
      expect([bonusPaid(over), money(over).toSorted((a, b) => a - b)]).toEqual([true, [0, 9]]);
    }
    // Group Photo has him back as who he was, and he moves on once more as that.
    const back = cast(door(next, [came]), "group_photo");
    expect([guests(back).length, pays(back).free, bonus(back)]).toEqual([1, 1, "open"]);
    expect(cage(cast(next, "house", came))).toMatchObject({ movedOut: [{ enemy: thingId("moth"), free: true }], cameAlong: [] });
  });

  // Regression (found in this merge, 2026-12-24): out of a cell everybody has a new number. Of two alike, one who came for the
  // pizza and one who did not, each is still the one he was: the first is unpaid, and neither is the room's own.
  describe("two alike in a cell, one of them for the pizza", () => {
    const table = FOES as Record<string, Foe>, real = table["guard"]!;
    afterEach(() => {
      table["guard"] = real;
    });
    const moved = [{ enemy: thingId("moth"), free: true }, { enemy: thingId("moth") }] as const;
    const whoIs = (f: FoeFight) => viewOf(f).things.map((x) => [x.letIn === true, x.marks.some((m) => m.id === "moved")]);

    it.each([[0, 1], [1, 0]])("one who moved in and one who came for the pizza here step back for a Group Photo as who they were, shut in as %i and %i", (...order) => {
      const f = cast(at("moths", [PIZZA, "group_photo"], [{ enemy: thingId("moth") }]), PIZZA), two = [f.things.at(-1)!, guests(f)[0]!];
      const back = cast(door(f, order.map((i) => two[i]!)), "group_photo");
      expect(whoIs(back).slice(-2)).toEqual(order.map((i) => (i === 0 ? [false, true] : [true, false])));
      const out = door(back, [], 0);
      expect([cage(out).inCage, cage(out).escaped ?? 0, bonus(out)]).toEqual([[], 0, "open"]);
    });

    it.each([[0, 1], [1, 0]])("comes out of a cell burned open as who he was, shut in as %i and %i", (...order) => {
      table["guard"] = { says: () => "It opens a cell.", acts: (x) => x.kit.openCell() !== null };
      const f = at("two_guards", [], moved), two = f.things.slice(-2);
      const back = door(f, order.map((i) => two[i]!));
      expect([cage(back).cells, whoIs(back).slice(-2)]).toEqual([[], order.map((i) => [i === 0, true])]);
      expect(guests(back)).toEqual([uids(back).slice(-2)[order.indexOf(0)]]);
    });
  });
});
