// The Foxhound (mechanics/cage/foes/kennel_dog.ts): every noise of his lands harder on what hears it while it is not
// shut in, and is no louder for what counts loud cards; the last of a pack runs in a day late.

import { describe, expect, it } from "vitest";
import { HARD_PUSH } from "../../content/hard.ts";
import { cageIn, frightOf, read, thingAt } from "../helpers/cage-fixture.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown, foeFight, lineOf, playIn } from "../helpers/foe-fight.ts";

const fright = (f: FoeFight): number[] => f.things.map((_, i) => frightOf(f.s, thingAt(f.s, i, f.game), f.game));
const hand = (f: FoeFight): number => read(f.s, f.game).enc.piles.hand.length;

describe("the Foxhound", () => {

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

  describe("the last of a pack", () => {
    // On Hard, where it has half as much nerve again (content/hard.ts).
    const near = { key: "kennel_dog", fright: 29 } as const;
    const inside = (f: FoeFight): readonly number[] => cageIn(f.s, f.game).inCage.map((uid) => f.things.indexOf(uid));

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
  });
});
