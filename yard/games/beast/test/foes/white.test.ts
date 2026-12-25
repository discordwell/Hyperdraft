// D-9341 (mechanics/cage/foes/white.ts): its nerve goes today, and it runs in tomorrow.

import { describe, expect, it } from "vitest";
import { legalActions } from "../../../../packages/core/src/index.ts";
import { cageIn } from "../helpers/cage-fixture.ts";
import type { FoeFight, FoeFightOpts } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn, viewOf } from "../helpers/foe-fight.ts";

const inside = (f: FoeFight): readonly number[] => cageIn(f.s, f.game).inCage;
/** The fight with its hand made what he holds now, so `playIn` plays by place in it. */
const now = (f: FoeFight): FoeFight => ({ ...f, hand: legalActions(f.game, f.s).flatMap((l) => (l.action.t === "play" ? [l.action.card] : [])).filter((c, i, all) => all.indexOf(c) === i) });
/** Its nerve gone on his first turn, with this many bars up, and his next turn's hand. */
const spent = (bars: number, opts: FoeFightOpts = {}): FoeFight & { readonly signs: readonly unknown[] } => playIn(foeFight([{ key: "white", fright: 11 }], ["surprise"], { bars, ...opts }), 0, 0);

describe("D-9341", () => {

  // Regression (the players' runs, 2026-12-22): a deck that frightens the whole room put its own noise on the push of a
  // thing it could not yet shut in, all night long, and came to 20 and that panic with three Put Up Bars.
  it("no Fright panics it before it is in, the card's that takes its nerve and the one's it runs in with among them; in there it panics as any thing", () => {
    const day = now(asShown(spent(20, { pile: Array.from({ length: 10 }, () => "surprise" as const) })).after);
    const g = playIn(day, 0, 0);
    expect([inside(g).length, lineOf(g, 0).panic, viewOf(g).push]).toEqual([1, 0, 14]);
    const loud = now(asShown(spent(20, { pile: Array.from({ length: 10 }, () => "hello" as const) })).after);
    const [first, second] = [playIn(loud, 0), playIn(playIn(loud, 0), 1)];
    expect([lineOf(first, 0).panic, lineOf(second, 0).panic > 0]).toEqual([0, true]);
  });

});
