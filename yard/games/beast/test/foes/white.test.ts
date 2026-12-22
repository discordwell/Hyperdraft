// The Thing in the White Room (mechanics/cage/foes/white.ts): its nerve goes today, and it runs in tomorrow.

import { describe, expect, it } from "vitest";
import { legalActions } from "../../../../packages/core/src/index.ts";
import { cageIn, inHand } from "../helpers/cage-fixture.ts";
import type { FoeFight, FoeFightOpts } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn, viewOf } from "../helpers/foe-fight.ts";

const inside = (f: FoeFight): readonly number[] => cageIn(f.s, f.game).inCage;
/** The fight with its hand made what he holds now, so `playIn` plays by place in it. */
const now = (f: FoeFight): FoeFight => ({ ...f, hand: legalActions(f.game, f.s).flatMap((l) => (l.action.t === "play" ? [l.action.card] : [])).filter((c, i, all) => all.indexOf(c) === i) });
/** Its nerve gone on his first turn, with this many bars up, and his next turn's hand. */
const spent = (bars: number, opts: FoeFightOpts = {}): FoeFight & { readonly signs: readonly unknown[] } => playIn(foeFight([{ key: "white", fright: 11 }], ["surprise"], { bars, ...opts }), 0, 0);

describe("the Thing in the White Room", () => {
  it("nerve 12, push 20: when its nerve goes it stays out, says so once, takes more Fright as panic, and hits", () => {
    const f = foeFight([{ key: "white", fright: 8 }], ["surprise", "surprise"], { bars: 20 });
    expect(lineOf(f, 0)).toMatchObject({ nerve: 12, push: 20, cls: "keter" });
    const g = playIn(f, 0, 0);
    expect(g.signs).toEqual([{ foe: f.things[0], kind: "tomorrow", on: { thing: f.things[0] } }]);
    expect([inside(g), lineOf(g, 0)]).toMatchObject([[], { fright: 14, panic: 2, waits: true, foe: { n: 1 } }]);
    const h = playIn(g, 1, 0);
    expect([h.signs, inside(h), lineOf(h, 0).panic]).toEqual([[], [], 8]);
    // An empty cage keeps its bars, and Scratch a Mark hits 5.
    const night = asShown(h);
    expect([night.lost, cageIn(night.after.s, night.after.game).bars]).toEqual([5, 20]);
  });

  it("runs in with the next turn's first card, any card, and with none before it", () => {
    const day = now(asShown(spent(20)).after);
    expect([inside(day), lineOf(day, 0).foe?.n]).toEqual([[], 0]);
    const g = playIn(day, 0);
    expect(inside(g)).toEqual([day.things[0]]);
    expect(viewOf(g).push).toBe(20 + lineOf(g, 0).panic);
  });

  it("the bars kept overnight shut it in", () => {
    const g = playIn(now(asShown(spent(25)).after), 0);
    expect(asShown(g)).toMatchObject({ does: "shut", heads: 1 });
  });

  it("the first card's own Fright on it is panic, and it runs in after it", () => {
    const day = now(asShown(spent(20, { pile: Array.from({ length: 10 }, () => "surprise" as const) })).after);
    const was = lineOf(day, 0).panic;
    const g = playIn(day, 0, 0);
    expect([inside(g).length, lineOf(g, 0).panic]).toEqual([1, was + 6]);
  });

  it("if he plays no card it goes on waiting, and hits, and the first card after that lets it in", () => {
    const one = asShown(spent(0)).after;
    const two = asShown(one);
    expect([two.lost, inside(two.after)]).toEqual([6, []]);
    expect(inside(playIn(now(two.after), 0))).toHaveLength(1);
  });

  it("if the cage bursts, it waits again when its nerve goes again", () => {
    const day = now(asShown(spent(0, { pile: ["duck", ...Array.from({ length: 12 }, () => "surprise" as const)] })).after);
    const g = playIn(day, 0);
    expect(inside(g)).toHaveLength(1);
    const out = asShown(g);
    expect(out.does).toBe("burst");
    const again = now(out.after);
    expect(lineOf(again, 0)).toMatchObject({ fright: 6, inCage: false, waits: true });
    const h = playIn(again, 0, 0);
    expect([inside(h), lineOf(h, 0).foe?.n, h.signs.map((x) => x.kind)]).toEqual([[], 1, ["tomorrow"]]);
    expect(inside(playIn(now(asShown(h).after), 0, 0))).toHaveLength(1);
  });

  // The critic's ruling (2026-12-22): Lights Flicker as his first card is what ran it in, whatever its Fright came from.
  it("Lights Flicker, his first card, ran it in: up go bars equal to its push, its panic in it, and as his second card none", () => {
    const day = now(asShown(spent(0, { pile: ["flicker", ...Array.from({ length: 10 }, () => "duck" as const)] })).after);
    const flicker = day.hand.indexOf(inHand(day.s, "flicker", day.game)[0]!);
    const g = playIn(day, flicker);
    expect(inside(g)).toHaveLength(1);
    const { push } = lineOf(g, 0);
    expect(push).toBeGreaterThanOrEqual(20);
    expect(viewOf(g)).toMatchObject({ bars: push, push });
    expect(asShown(g)).toMatchObject({ does: "shut", heads: 1 });
    const duck = playIn(day, flicker === 0 ? 1 : 0);
    expect(inside(duck)).toHaveLength(1);
    expect(viewOf(playIn(duck, flicker)).bars).toBe(0);
  });

  it("the Head of the Table waits for it too, and goes in behind it on that first card", () => {
    const pile = Array.from({ length: 10 }, () => "surprise" as const);
    const day = now(asShown(playIn(foeFight([{ key: "head", fright: 24 }, { key: "white", fright: 11 }], ["surprise"], { pile }), 0, 1)).after);
    expect([inside(day), lineOf(day, 0).waits]).toEqual([[], true]);
    expect(inside(playIn(day, 0, 1))).toEqual([day.things[1], day.things[0]]);
  });
});
