// SCP-3199 (mechanics/cage/foes/scp_3199.ts): each turn every one of them lays an egg, and half of all it has goes into
// it, until there are eight.

import { describe, expect, it } from "vitest";
import { PECKS } from "../../mechanics/cage/foes/scp_3199.ts";
import type { Entry } from "../helpers/cage-fixture.ts";
import { read } from "../helpers/cage-fixture.ts";
import type { FoeFight, FoeFightOpts, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, moveOf, opened, viewOf } from "../helpers/foe-fight.ts";

/** What it pecks for whole or at a half, at a quarter and at an eighth. */
const [WHOLE, , QUARTER, EIGHTH] = PECKS;
/** The row front to back, each by what it breaks at, the Fright on it, its push, and whether it is an egg. */
const row = (f: FoeFight): readonly { readonly breaks: number; readonly fright: number; readonly push: number; readonly egg: boolean }[] =>
  read(f.s, f.game).enc.enemies.map((e) => {
    const x = viewOf(f).things.find((t) => t.uid === e.uid)!;
    return { breaks: e.maxHp, fright: e.maxHp - e.hp, push: x.push, egg: x.foe?.egg === true };
  });
/** The fight with its things as they stand now, once some have been laid. */
const again = (f: FoeFight): FoeFight => ({ ...f, things: read(f.s, f.game).enc.enemies.map((e) => e.uid as number) });
/** So many turns on, each ended with nothing played and held to what was shown before it. */
const on = (f: FoeFight, turns: number): FoeFight => (turns === 0 ? f : on(again(asShown(f).after), turns - 1));
const after = (turns: number, put: ThingPut = "scp_3199", hand: readonly Entry[] = [], opts: FoeFightOpts = {}): FoeFight => on(foeFight([put], hand, { hp: 200, ...opts }), turns);
/** Its own room's fight as it opens on Hard, so many turns on. */
const onHard = (turns: number): FoeFight => on(opened("a2_boss_3199", { hard: true, hp: 200 }), turns);

describe("SCP-3199", () => {
  it("is one, then two, four and eight, half of them eggs until there are eight, and never more", () => {
    const turns = [0, 1, 2, 3, 4, 5].map((t) => row(after(t)));
    expect(turns.map((r) => [r.length, r.filter((x) => x.egg).length])).toEqual([[1, 0], [2, 1], [4, 2], [8, 4], [8, 0], [8, 0]]);
    // The eggs stand behind those that have hatched.
    expect(turns[2]!.map((x) => x.egg)).toEqual([false, false, true, true]);
  });

  // Asked for (2026-12-24): "THE BIGGER IT IS, THE HARDER IT PECKS", so a deck that ends it early has met it too.
  it("pecks once for each that has hatched, softer the smaller they are, and an egg pecks nobody", () => {
    expect(PECKS).toEqual([8, 8, 6, 3]);
    let f = foeFight(["scp_3199"], [], { hp: 200 });
    const lost = [1, 2, 3, 4, 5, 6].map(() => {
      const turn = asShown(f);
      f = again(turn.after);
      return turn.lost;
    });
    expect(lost).toEqual([8, 8, 12, 12, 24, 24]);
  });

  // Asked for (2026-12-24): on Hard it comes in with its first egg laid, and turn one hurts no more for that.
  it("comes in with its first egg laid on Hard, half of all it has in it, and on Regular with none", () => {
    const [hard, regular] = [onHard(0), opened("a2_boss_3199", { hp: 200 })];
    expect(row(hard)).toEqual([false, true].map((egg) => ({ breaks: 120, fright: 0, push: 20, egg })));
    expect([0, 1].map((i) => moveOf(hard, i))).toEqual([`Peck and Lay: ${WHOLE} damage and lays an egg, with half of itself in it`, "Hatch and Lay: hatches and lays an egg, with half of itself in it"]);
    expect([row(regular).length, asShown(hard).lost, asShown(regular).lost]).toEqual([1, WHOLE, WHOLE]);
  });
});
