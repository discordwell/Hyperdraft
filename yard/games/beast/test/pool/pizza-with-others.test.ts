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
import type { Housed } from "../../mechanics/types.ts";
import { CAGE } from "../../mechanics/types.ts";
import { game } from "../helpers/as-it-was.ts";
import type { Entry } from "../helpers/cage-fixture.ts";
import { cageIn, deckOf, edit, inHand, play, putIn, read, toHand } from "../helpers/cage-fixture.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown, thingId, viewOf } from "../helpers/foe-fight.ts";

const PIZZA = "leave_the_light_on" as const;
const cage = (f: FoeFight) => cageIn(f.s, game);
const uids = (f: FoeFight): number[] => read(f.s, game).enc.enemies.map((e) => e.uid as number);
const guests = (f: FoeFight): number[] => uids(f).filter((uid) => isLetIn(cage(f), uid));
const bonus = (f: FoeFight): string => stepView(read(f.s, game), cage(f)).step!.now;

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

describe("FREE PIZZA! and You Won a House!", () => {

  // Regression (seen in the first fight played with both cards, 2026-12-24): as number 4 moved out, 1, 2 and 3 were called 2, 3 and 4.
  it("whoever stays keeps his number, whoever moves out", () => {
    const f = cast(at("moths", [PIZZA, "house"]), PIZZA), names = (g: FoeFight): string[] => viewOf(g).things.map((x) => x.name), all = names(f);
    expect(all).toEqual([1, 2, 3, 4, 5].map((n) => `D-Class ${n}`));
    for (const [i, uid] of uids(f).entries()) expect(names(cast(f, "house", uid))).toEqual(all.filter((_, j) => j !== i));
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
