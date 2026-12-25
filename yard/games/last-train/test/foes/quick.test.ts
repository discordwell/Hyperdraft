// A quick foe (mechanics/types.ts `FoeData.quick`, mechanics/train/foe-words/round.ts): it makes its move as she Highballs,
// before the train goes round, and none once her turn is over; and it is a foe like any other on a turn without a Highball.
// Every end of a turn and every card here is held to what the page said before it (helpers/scene.ts).

import { describe, expect, it } from "vitest";
import { hit, block as gains, move, word } from "../../content/foes/rows.ts";
import type { FoeRow } from "../../content/foes/rows.ts";
import type { Scene } from "../helpers/scene.ts";
import { bothTiers, foe, hits, scene } from "../helpers/scene.ts";
import { trainIn } from "../helpers/train-fixture.ts";

const quick = (moves: Parameters<typeof foe>[0], hp = 200): FoeRow => foe(moves, hp, { quick: true });
const HARD = 20;
const bites = (hp?: number): FoeRow => quick([[hit(HARD)]], hp);
const lost = (from: Scene, to: Scene): number => from.health - to.health;
/** What a coupled Brace gains and a coupled Headbutt deals, each time it activates. */
const [BRACE, BUTT] = [scene({ cars: ["brace"], foes: [hits(0)] }).end().block, 200 - scene({ cars: ["headbutt"], foes: [hits(0)] }).end().foes[0]!];

describe("a foe that moves before a Highball", () => {
  it("moves after your turn when you only end it, as every foe does", () => {
    const s = scene({ cars: ["brace"], foes: [bites()], block: 5 });
    expect(lost(s, s.end())).toBe(HARD - 5);
  });

  it("meets only the Block you have before the Highball, and what the Highball gives comes too late for it", () => {
    for (const lever of ["highball", "wide"] as const) {
      const [first, waits] = [bites(), hits(HARD)].map((f) => scene({ cars: ["brace"], foes: [f], block: 5 }));
      expect(lost(first!, first!.end({ lever }))).toBe(HARD - 5);
      expect(lost(waits!, waits!.end({ lever }))).toBe(HARD - 5 - (lever === "wide" ? 2 : 1) * BRACE);
    }
  });

  it("meets what a card you lay this turn gains, for that one activates before the Highball", () => {
    const s = scene({ hand: ["brace"], foes: [bites()] });
    expect(lost(s, s.end({ lay: { 1: "brace" }, lever: "highball" }))).toBe(HARD - BRACE);
  });

  it("makes no move where what you lay fells it first, and has made it where the Highball does", () => {
    const laid = scene({ hand: ["headbutt"], foes: [bites(BUTT), hits(0)] });
    const [a, b] = [laid.end({ lay: { 1: "headbutt" }, lever: "highball" }), scene({ cars: ["headbutt"], foes: [bites(BUTT), hits(0)] })];
    expect([a.foes[0], lost(laid, a)]).toEqual([0, 0]);
    const after = b.end({ lever: "highball" });
    expect([after.foes[0], lost(b, after)]).toEqual([0, HARD]);
  });

  it("makes one move a turn all the same, and shows the next of its order as your turn starts", () => {
    const s = scene({ foes: [quick([[hit(3)], [hit(5)], [hit(9)]])], cars: ["straw_cow"] });
    const one = s.end({ lever: "highball" }), two = one.end(), three = two.end({ lever: "highball" });
    expect([lost(s, one), lost(one, two), lost(two, three)]).toEqual([3, 5, 9]);
  });

  it("goes first alone: the others wait for your turn to end", () => {
    const s = scene({ cars: ["brace"], foes: [hits(HARD), bites()] });
    expect(lost(s, s.end({ lever: "highball" }))).toBe(HARD + HARD - BRACE);
  });

  it("keeps the Block it gains until its next move, and your Highball meets it", () => {
    const s = scene({ cars: ["headbutt"], foes: [quick([[gains(4)], [hit(1)]])] });
    const one = s.end({ lever: "highball" });
    // Hit in the Highball for what its Block lets by, and in the pass your next turn starts with, with that Block spent.
    expect(one.foes[0]).toBe(200 - 2 * BUTT + 4);
  });

  it("answers a card's Highball as the card is played, and no other that turn", () => {
    bothTiers("open_her_up", (card) => {
      const s = scene({ hand: [card], cars: ["brace"], foes: [bites()] });
      const played = s.play(card);
      expect(lost(s, played)).toBe(HARD);
      expect(lost(played, played.end())).toBe(0);
      expect(lost(played, played.end({ lever: "highball" }))).toBe(0);
    });
  });

  it("stops the train where it takes the last of your health", () => {
    const s = scene({ cars: ["headbutt"], foes: [quick([[hit(900)]], BUTT)] });
    const end = s.end({ lever: "highball" });
    expect([end.health, end.said!.daisy.falls, end.said!.won]).toEqual([0, true, false]);
  });

  it("does to the train what it shows before the Highball passes over it", () => {
    // The carriage it takes makes no pass of the Highball; the Drag it adds is shaken off by it.
    const s = scene({ cars: ["headbutt", "headbutt"], foes: [quick([[word("hook:rear")], [hit(0)]]), hits(0)] });
    const one = s.end({ lever: "highball" });
    expect([one.train, 400 - one.foes[0]! - one.foes[1]!]).toEqual([["headbutt"], 2 * BUTT]);
    const drags = scene({ cars: ["headbutt"], foes: [quick([[word("drag", 1)], [hit(0)]])] }).end({ lever: "highball" });
    expect([trainIn(drags.s, drags.game).drag, 200 - drags.foes[0]!]).toEqual([0, 2 * BUTT]);
  });
});
