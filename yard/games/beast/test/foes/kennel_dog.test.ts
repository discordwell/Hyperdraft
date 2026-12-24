// The Kennel Dog (mechanics/cage/foes/kennel_dog.ts): every noise of his lands harder on what hears it while it is not
// shut in, and is no louder for what counts loud cards; the last of a pack runs in a day late.

import { describe, expect, it } from "vitest";
import { HARD_PUSH } from "../../content/hard.ts";
import { observe } from "../../../../packages/core/src/index.ts";
import { cageIn, frightOf, read, thingAt } from "../helpers/cage-fixture.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn } from "../helpers/foe-fight.ts";

const fright = (f: FoeFight): number[] => f.things.map((_, i) => frightOf(f.s, thingAt(f.s, i, f.game), f.game));
const landed = (f: FoeFight): number => cageIn(f.s, f.game).sound?.landed ?? 0;
const hand = (f: FoeFight): number => read(f.s, f.game).enc.piles.hand.length;

describe("the Kennel Dog", () => {
  it.each([[false, 1], [true, 2]] as const)("a noise lands 1 harder on everything that hears it, 2 on Hard, and the card is as loud as it says (hard %s)", (hard, n) => {
    const f = foeFight(["kennel_dog", "monitor"], ["encore", "put_up_bars"], { hard });
    const g = playIn(f, 0);
    expect([landed(g), fright(g)]).toEqual([3, [3 + n, 3 + n]]);
    expect(g.signs).toEqual([{ foe: f.things[0], kind: "barks", on: { card: f.hand[0] }, n, to: f.things }]);
    expect(g.said).toEqual([`The barking makes the noise of Encore land ${n} harder.`]);
    const { screen } = observe(f.game, f.s);
    expect(screen.view === "encounter" ? screen.hand[0]!.text : "").toMatch(/Loud 3\.$/);
    // A quiet card has no noise to bark along with.
    const quiet = playIn(f, 1);
    expect([quiet.signs, fright(quiet)]).toEqual([[], [0, 0]]);
  });

  it("each adds its own, in the open cage too, as Fright and as panic", () => {
    const f = foeFight([{ key: "kennel_dog", in: true }, "kennel_dog", "kennel_dog", "monitor"], ["surprise"], { hard: true });
    // Surprise!: 5, and Loud 1.
    const g = playIn(f, 0, 3);
    expect([fright(g).slice(1), lineOf(g, 0).panic]).toEqual([[7, 7, 12], 7]);
    expect(g.signs).toEqual([{ foe: f.things[0], kind: "barks", on: { card: f.hand[0] }, n: 6, to: f.things }]);
  });

  // Regression (the foes' critic, 2026-12-22): added to the card's Loud, three dogs made every Loud 1 card a Loud 7, and a
  // deck that is paid for loud cards won Loose Dogs on turn 1.
  it("a small noise stays small for what is paid for a loud card or for this turn's Loud", () => {
    const row = ["kennel_dog", "kennel_dog", "kennel_dog"] as const;
    const f = foeFight(row, ["surprise", "lights_out"], { hard: true, trophies: ["popper", "whistle"] });
    const small = playIn(f, 0, 0);
    const alone = playIn(foeFight(["monitor"], ["surprise", "lights_out"], { hard: true, trophies: ["popper", "whistle"] }), 0, 0);
    expect([hand(small), cageIn(small.s, small.game).noise, cageIn(small.s, small.game).bars]).toEqual([hand(alone), 1, cageIn(alone.s, alone.game).bars]);
    expect(cageIn(playIn(f, 1).s, f.game).noise).toBe(5);
  });

  it("one shut in barks no more, with the card that shut it in too", () => {
    const f = foeFight([{ key: "kennel_dog", in: true }, "kennel_dog", "monitor"], ["slam"], { hard: true, bars: 20 });
    const g = playIn(f, 0);
    // Slam the Door: 4 on everything loose, and Loud 3 that one dog barks along with.
    expect([cageIn(g.s, g.game).cells.length, frightOf(g.s, thingAt(g.s, 1, g.game), g.game), g.signs[0]!.n]).toEqual([1, 9, 2]);
  });

  it("a loud card something hushed stays hushed", () => {
    const g = playIn(playIn(foeFight(["kennel_dog", "monitor"], ["quiet_set", "encore"]), 0), 1);
    expect([landed(g), fright(g), g.signs]).toEqual([0, [0, 0], []]);
  });

  it("neither Louder! nor Spooked doubles the barking", () => {
    const f = foeFight(["kennel_dog", "monitor"], ["encore"], { hard: true, before: (es, c) => void ((c.louder = 1), c.spooked.push(es.enc.enemies[1]!.uid)) });
    expect(fright(playIn(f, 0))).toEqual([3 * 2 + 2, 3 * 2 * 2 + 2]);
  });

  it("the sign names who hears it, and leaves out Left Shoes in the air", () => {
    const f = foeFight(["kennel_dog", "shoes", "shoes"], ["encore"], { hard: true });
    const g = playIn(f, 0);
    // The second heap hops on his odd cards.
    expect([g.signs.find((x) => x.kind === "barks")!.to, fright(g)]).toEqual([[f.things[0], f.things[1]], [5, 5, 0]]);
  });

  it("what does not hear the noise does not hear the barking, whoever stands in front", () => {
    expect(fright(playIn(foeFight(["kennel_dog", "quiet", "monitor"], ["encore"], { hard: true }), 0))).toEqual([0, 0, 0]);
    expect(fright(playIn(foeFight(["quiet", "kennel_dog", "monitor"], ["encore"], { hard: true }), 0))).toEqual([0, 0, 0]);
  });

  it("with a noise that makes no panic it makes none either", () => {
    const f = foeFight([{ key: "kennel_dog", in: true }, { key: "monitor", fright: 33 }, "monitor"], [["lights_out", 1]], { hard: true });
    const g = playIn(f, 0);
    expect([lineOf(g, 0).panic, lineOf(g, 1).panic, fright(g)[2]]).toEqual([0, 0, 9]);
  });

  it("it barks along with what a Typewriter types, once each time", () => {
    const turn = asShown(playIn(foeFight(["typewriter", "kennel_dog", "monitor"], ["encore"], { hard: true }), 0));
    expect(turn.signs).toEqual([expect.objectContaining({ kind: "types", n: 3 })]);
    expect(fright(turn.after)[2]).toBe(10);
  });

  describe("the last of a pack", () => {
    // On Hard, where it has half as much nerve again (content/hard.ts).
    const near = { key: "kennel_dog", fright: 29 } as const;
    const inside = (f: FoeFight): readonly number[] => cageIn(f.s, f.game).inCage.map((uid) => f.things.indexOf(uid));

    it("stays out as its nerve goes and says so once, and makes its move", () => {
      const f = foeFight([near, near], ["hello", "encore"], { hard: true, bars: 40 });
      const g = playIn(f, 0);
      expect(g.signs.filter((x) => x.kind === "tomorrow")).toEqual([{ foe: f.things[1], kind: "tomorrow", on: { thing: f.things[1] } }]);
      expect([inside(g), lineOf(g, 1)]).toMatchObject([[0], { waits: true, inCage: false, foe: { n: 1 } }]);
      const h = playIn(g, 1);
      expect([inside(h), h.signs.filter((x) => x.kind === "tomorrow")]).toEqual([[0], []]);
      const night = asShown(h);
      expect([night.does, night.lost]).toEqual(["shut", 5]);
    });

    // Regression (the players' boards, 2026-12-22): the noise that ran the first in was panic on the one left out, and so was
    // all he made that night, so The Kennels' last door asked for 24 health with one dog behind it.
    it("no Fright panics it before it is in, the card's that ran the other in among them, and it runs in with its own push", () => {
      const g = playIn(foeFight([near, near], ["hello", "encore"], { hard: true, bars: 40 }), 0);
      const h = playIn(g, 1);
      expect([lineOf(g, 0).panic > 0, lineOf(g, 1).panic, lineOf(h, 1).panic]).toEqual([true, 0, 0]);
      const day = asShown(h).after;
      const ran = playIn({ ...day, hand: read(day.s, day.game).enc.piles.hand.map((c) => c.uid) }, 0);
      expect([inside(ran), lineOf(ran, 1).push]).toEqual([[1], 3 + HARD_PUSH[2]]);
    });

    it("runs in with the first card of the next turn, whatever it is", () => {
      const day = asShown(playIn(foeFight([near, near], ["hello"], { hard: true, bars: 40 }), 0)).after;
      expect(lineOf(day, 1)).toMatchObject({ waits: true, foe: { n: 0 } });
      expect(inside(playIn({ ...day, hand: read(day.s, day.game).enc.piles.hand.map((c) => c.uid) }, 0))).toEqual([1]);
    });

    it("one that came alone waits for nothing, and none does while more are to come", () => {
      expect(inside(playIn(foeFight([near, { key: "monitor", fright: 32 }], ["hello"], { hard: true }), 0))).toEqual([0, 1]);
      const more = foeFight([near, near], ["hello"], { hard: true, before: (_, c) => void (c.written = 4) });
      expect(inside(playIn(more, 0))).toEqual([0, 1]);
    });
  });

  it("nerve 20, push 3, 5 on its first turn, then 6 twice and 11", () => {
    const f = foeFight(["kennel_dog"]);
    expect([lineOf(f, 0).nerve, lineOf(f, 0).push]).toEqual([20, 3]);
    const first = asShown(f), second = asShown(first.after);
    expect([first.lost, second.lost, asShown(second.after).lost]).toEqual([5, 12, 11]);
  });
});
