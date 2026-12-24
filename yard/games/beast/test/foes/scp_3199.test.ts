// SCP-3199 (mechanics/cage/foes/scp_3199.ts): each turn every one of them lays an egg, and half of all it has goes into
// it, until there are eight.

import { describe, expect, it } from "vitest";
import type { EnemyUid } from "../../../../packages/core/src/index.ts";
import { observe } from "../../../../packages/core/src/index.ts";
import { HALVES, PECKS } from "../../mechanics/cage/foes/scp_3199.ts";
import type { Entry } from "../helpers/cage-fixture.ts";
import { edit, frighten, putIn, read } from "../helpers/cage-fixture.ts";
import type { FoeFight, FoeFightOpts, ThingPut } from "../helpers/foe-fight.ts";
import { asShown, foeFight, moveOf, opened, playIn, viewOf } from "../helpers/foe-fight.ts";

const NERVE = 176, PUSH = 32, MOST = 2 ** HALVES;
/** What it pecks for whole or at a half, at a quarter and at an eighth. */
const [WHOLE, , QUARTER, EIGHTH] = PECKS;
/** The row front to back, each by what it breaks at, the Fright on it, its push, and whether it is an egg. */
const row = (f: FoeFight): readonly { readonly breaks: number; readonly fright: number; readonly push: number; readonly egg: boolean }[] =>
  read(f.s, f.game).enc.enemies.map((e) => {
    const x = viewOf(f).things.find((t) => t.uid === e.uid)!;
    return { breaks: e.maxHp, fright: e.maxHp - e.hp, push: x.push, egg: x.foe?.egg === true };
  });
const sum = (ns: readonly number[]): number => ns.reduce((a, b) => a + b, 0);
/** A thing of the row, by its place. */
const at = (f: FoeFight, i: number): EnemyUid => f.things[i]! as EnemyUid;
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

  it("breaks at the same number and pushes as hard all together, however many it is", () => {
    for (const t of [0, 1, 2, 3, 4]) {
      const r = row(after(t));
      expect(new Set(r.map((x) => `${x.breaks} ${x.push}`)), `turn ${t + 1}`).toEqual(new Set([`${NERVE / r.length} ${PUSH / r.length}`]));
    }
  });

  it("shares the Fright on it with its egg, and none of it is lost", () => {
    const rows = [0, 1, 2, 3].map((t) => row(after(t, { key: "scp_3199", fright: 101 })));
    expect(rows.map((r) => sum(r.map((x) => x.fright)))).toEqual([101, 101, 101, 101]);
    for (const r of rows) expect(Math.max(...r.map((x) => x.fright)) - Math.min(...r.map((x) => x.fright)), `${r.length}`).toBeLessThanOrEqual(1);
    // The last point it stands on is on both: nothing loose stands at its number.
    expect(row(after(1, { key: "scp_3199", fright: NERVE - 1 })).map((x) => x.breaks - x.fright)).toEqual([1, 1]);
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

  it("says over each what it does next", () => {
    const lays = "lays an egg, with half of itself in it";
    expect([moveOf(after(0), 0), moveOf(after(1), 0), moveOf(after(1), 1)]).toEqual([`Peck and Lay: ${WHOLE} damage and ${lays}`, `Peck and Lay: ${WHOLE} damage and ${lays}`, `Hatch and Lay: hatches and ${lays}`]);
    expect([0, 1, 2].map((i) => moveOf(after(2), i))).toEqual([...[0, 1].map(() => `Soft Peck and Lay: ${QUARTER} damage and ${lays}`), `Hatch and Lay: hatches and ${lays}`]);
    expect([0, 7].map((i) => moveOf(after(3), i))).toEqual([`Little Peck ${EIGHTH}`, "Hatch: hatches"]);
    const { screen } = observe(after(4).game, after(4).s);
    expect(screen.view === "encounter" && new Set(screen.enemies.map((e) => e.intent!.text))).toEqual(new Set([`Little Peck ${EIGHTH}`]));
  });

  it("neither pecks nor lays in a turn it has lost its move, and an egg then hatches a turn later", () => {
    const one = asShown(playIn(foeFight(["scp_3199"], ["prize"]), 0, 0));
    expect([one.lost, row(one.after).length]).toEqual([0, 1]);
    const two = after(1, "scp_3199", [], { pile: Array.from({ length: 10 }, (): Entry => "prize") });
    const hand = read(two.s, two.game).enc.piles.hand.map((c) => c.uid);
    const kept = asShown(playIn({ ...two, hand }, 0, 1));
    expect(kept.lost).toBe(WHOLE);
    expect(row(kept.after).map((x) => [x.breaks, x.egg])).toEqual([[NERVE / 4, false], [NERVE / 2, true], [NERVE / 4, true]]);
  });

  it("goes in as an egg too, and eight behind one door are eight in a cell", () => {
    const two = after(1);
    const shut = asShown({ ...two, s: edit(two.s, (es, c) => { c.bars = PUSH; putIn(es, c, at(two, 1), 0); }, two.game) });
    expect([shut.does, shut.heads, row(shut.after).map((x) => x.egg)]).toEqual(["shut", 1, [false, true]]);
    const eight = after(4);
    const all = asShown({ ...eight, s: edit(eight.s, (es, c) => { c.bars = PUSH; eight.things.forEach((_, i) => putIn(es, c, at(eight, i), 0)); }, eight.game) });
    expect([all.does, all.heads, all.lost]).toEqual(["shut", MOST, 0]);
    expect([all.after.s.screen.screen, all.after.s.run.gold - eight.s.run.gold >= MOST ** 2]).toEqual(["reward", true]);
  });

  it("lays on once it is out of a cage that burst", () => {
    const f = after(0);
    const burst = asShown({ ...f, s: edit(f.s, (es, c) => { frighten(es, at(f, 0), NERVE); putIn(es, c, at(f, 0), 0); }, f.game) });
    expect([burst.does, row(burst.after).map((x) => [x.breaks, x.fright])]).toEqual(["burst", [[NERVE / 2, NERVE / 4], [NERVE / 2, NERVE / 4]]]);
  });

  // Asked for (2026-12-24): on Hard it comes in with its first egg laid, and turn one hurts no more for that.
  it("comes in with its first egg laid on Hard, half of all it has in it, and on Regular with none", () => {
    const [hard, regular] = [onHard(0), opened("a2_boss_3199", { hp: 200 })];
    expect(row(hard)).toEqual([false, true].map((egg) => ({ breaks: 120, fright: 0, push: 20, egg })));
    expect([0, 1].map((i) => moveOf(hard, i))).toEqual([`Peck and Lay: ${WHOLE} damage and lays an egg, with half of itself in it`, "Hatch and Lay: hatches and lays an egg, with half of itself in it"]);
    expect([row(regular).length, asShown(hard).lost, asShown(regular).lost]).toEqual([1, WHOLE, WHOLE]);
  });

  it("halves as evenly on Hard, where it breaks at 240 and pushes 40, a turn sooner, and pecks harder there from turn two on", () => {
    const hard = [0, 1, 2, 3, 4].map(onHard);
    expect(hard.map((f) => [row(f).length, row(f).filter((x) => x.egg).length])).toEqual([[2, 1], [4, 2], [8, 4], [8, 0], [8, 0]]);
    for (const f of hard) expect(new Set(row(f).map((x) => [x.breaks, x.push].join(" "))), `${row(f).length}`).toEqual(new Set([`${240 / row(f).length} ${40 / row(f).length}`]));
    expect(hard.map((f) => asShown(f).lost)).toEqual([8, 16, 20, 40, 40]);
  });

  it("says of an egg what it does next", () => {
    const says = (f: FoeFight): readonly string[] => viewOf(f).things.map((x) => x.foe!.says);
    expect(says(after(1))[1]).toBe("This is an egg. When you end your turn it hatches, and lays an egg of its own.");
    expect(says(after(3))[7]).toBe("This is an egg. When you end your turn it hatches, but it is too small to lay one.");
    const kept = after(1, "scp_3199", [], { pile: Array.from({ length: 10 }, (): Entry => "prize") });
    const hand = read(kept.s, kept.game).enc.piles.hand.map((c) => c.uid);
    expect(says(playIn({ ...kept, hand }, 0, 1))[1]).toBe("This is an egg. It has lost its move, so it hatches a turn later.");
  });
});
