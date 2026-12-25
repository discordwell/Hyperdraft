// FREE PIZZA! (2026-12-24), played in a fight as the page plays it: D-Class come into the room and are like any other there,
// but nobody pays for them, and what a room asks of its own things it does not ask of them. The Hall Monitor and the
// Thousand Eyes have no rule of their own.

import { describe, expect, it } from "vitest";
import { legalActions } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { cagePort } from "../../mechanics/cage/port.ts";
import { ruleCtx } from "../../mechanics/cage/data.ts";
import { isLetIn } from "../../mechanics/cage/let-in.ts";
import { paysOf } from "../../mechanics/cage/pays.ts";
import type { Entry } from "../helpers/cage-fixture.ts";
import { cageIn, edit, frighten, putIn, read } from "../helpers/cage-fixture.ts";
import type { FoeFight, FoeFightOpts, ThingPut } from "../helpers/foe-fight.ts";
import { foeFight, playIn, press } from "../helpers/foe-fight.ts";

const PIZZA = "leave_the_light_on" as const;
const cage = (f: FoeFight) => cageIn(f.s, f.game);
const now = (f: FoeFight) => read(f.s, f.game);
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
const mayPlay = (f: FoeFight): boolean => legalActions(f.game, f.s).some((a) => a.key === `play:${f.hand[0]}`);

describe("FREE PIZZA!", () => {

  it("is refused in a room that is over with this hand", () => {
    const f = fight(["monitor"], 0, [], { before: (_, c) => void (c.oneHand = { asks: 9 } as never) });
    expect(mayPlay(f)).toBe(false);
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
});
