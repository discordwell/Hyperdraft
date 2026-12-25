// A foe that moves before it falls (mechanics/types.ts `FoeData.parting`, mechanics/train/foe-words/round.ts): felled in a
// turn it began with more than half its health, it makes the move it shows first, whatever fells it; brought to half before,
// it falls without one. Every end of a turn and every card here is held to what the page said before it (helpers/scene.ts).

import { describe, expect, it } from "vitest";
import { block as gains, hit, onCar } from "../../content/foes/rows.ts";
import type { FoeRow } from "../../content/foes/rows.ts";
import type { Scene } from "../helpers/scene.ts";
import { foe, hits, idle, scene } from "../helpers/scene.ts";

const HARD = 20;
const lost = (from: Scene, to: Scene): number => from.health - to.health;
/** What a coupled Brace gains and a coupled Headbutt deals, each time it activates, and a Headbutt played. */
const [BRACE, BUTT] = [scene({ cars: ["brace"], foes: [hits(0)] }).end().block, 200 - scene({ cars: ["headbutt"], foes: [hits(0)] }).end().foes[0]!];
const PLAYED = ((s: Scene) => s.foes[0]! - s.play("headbutt").foes[0]!)(scene({ hand: ["headbutt"], foes: [idle()] }));

const parts = (moves: Parameters<typeof foe>[0], hp: number): FoeRow => foe(moves, hp, { parting: true });
/** One that hits for this and has this much health, beside another that never does anything, so that the fight goes on. */
const pair = (hp: number, moves: Parameters<typeof foe>[0] = [[hit(HARD)]]): readonly FoeRow[] => [parts(moves, hp), idle(900)];

describe("a foe that moves before it falls", () => {
  it("makes its move first when a card from your hand fells it, and falls all the same", () => {
    const s = scene({ hand: ["headbutt"], foes: pair(PLAYED), block: 5 });
    const played = s.play("headbutt");
    expect([lost(s, played), played.foes[0], played.block]).toEqual([HARD - 5, 0, 0]);
    expect(lost(played, played.end())).toBe(0);
  });

  it("makes it on every notch of the lever, against the Block you have by then", () => {
    // Felled by what is coupled in the turn, before a Brace behind it has gained anything; or after one ahead of it has.
    for (const lever of ["end", "highball", "wide"] as const) {
      const s = scene({ hand: ["headbutt", "brace"], foes: pair(BUTT) });
      const [late, early] = [s.end({ lay: { 1: "headbutt", 2: "brace" }, lever }), s.end({ lay: { 1: "brace", 2: "headbutt" }, lever })];
      expect([lost(s, late), lost(s, early), late.foes[0], early.foes[0]], lever).toEqual([HARD, HARD - BRACE, 0, 0]);
    }
    // In the Highball's pass, and not before it: the lever doesn't name it among those who move first.
    for (const lever of ["highball", "wide"] as const) {
      const s = scene({ cars: ["brace", "headbutt"], foes: pair(BUTT) });
      const end = s.end({ lever });
      expect([lost(s, end), end.said!.acts[0]!.during], lever).toEqual([HARD - (lever === "wide" ? 2 : 1) * BRACE, "highball"]);
    }
  });

  it("makes it as a carriage that burns up fells it", () => {
    const s = scene({ cars: ["headbutt"], alight: { 1: 1 }, foes: pair(1) });
    const end = s.end();
    expect([lost(s, end), end.foes[0]]).toEqual([HARD, 0]);
  });

  it("makes its next one too when the pass your next turn starts with fells it", () => {
    const s = scene({ cars: ["headbutt"], foes: pair(BUTT, [[hit(3)], [hit(5)]]) });
    const end = s.end();
    expect([lost(s, end), end.foes[0], end.said!.acts.map((a) => a.during ?? "its turn")]).toEqual([3 + 5, 0, ["its turn", "its turn", "pass"]]);
  });

  it("falls without a move in a turn it starts with half its health or less, and shows no sign of one", () => {
    const one = scene({ cars: ["headbutt"], hand: ["headbutt", "headbutt"], foes: pair(2 * BUTT) });
    const owes = (s: Scene): readonly number[] => (s.s.screen.screen === "encounter" ? ((s.s.screen.enc.mech!["train"] as unknown as { turn: { parting?: readonly number[] } }).turn.parting ?? []) : []);
    // The pass that opens the turn takes it to half: it began that turn whole, and still owes its move.
    const two = one.end();
    expect([two.foes[0], owes(two).length]).toEqual([BUTT, 1]);
    expect(lost(two, two.end({ lever: "highball" }))).toBe(HARD);
    // A turn later it doesn't.
    const three = scene({ cars: ["brace"], hand: ["headbutt"], foes: pair(2 * PLAYED) }).play("headbutt").end();
    expect([three.foes[0], owes(three).length]).toEqual([PLAYED, 0]);
    const felled = scene({ cars: ["headbutt"], hand: ["headbutt"], foes: pair(PLAYED + BUTT, [[hit(HARD)], [hit(7)]]) });
    const after = felled.play("headbutt").end();
    expect([after.foes[0], lost(felled, after)]).toEqual([0, HARD]);
  });

  it("falls to the blow it answered, whatever Block its move gave it", () => {
    const s = scene({ hand: ["headbutt"], foes: pair(PLAYED, [[gains(50)]]) });
    expect(s.play("headbutt").foes[0]).toBe(0);
  });

  it("makes one move a turn: hit and still standing, it has it in the foes' turn as ever", () => {
    const s = scene({ hand: ["headbutt"], foes: pair(PLAYED + 1) });
    const played = s.play("headbutt");
    expect([lost(s, played), lost(played, played.end())]).toEqual([0, HARD]);
  });

  it("owes nothing in the foes' turn: felled there before its move, it makes none", () => {
    // The first hits the Powder Car, which goes off and fells the second.
    const s = scene({ cars: ["powder_car"], foes: [foe([[onCar(30, "car:rear")]], 900), parts([[hit(HARD)]], 5)] });
    const end = s.end();
    expect([end.foes[1], end.said!.foes[Object.keys(end.said!.foes)[1]!]!.falls]).toEqual([0, "before"]);
  });

  it("stops the train where its move takes the last of your health", () => {
    const s = scene({ cars: ["headbutt"], foes: [parts([[hit(900)]], BUTT)] });
    const end = s.end({ lever: "highball" });
    expect([end.health, end.said!.daisy.falls, end.said!.won]).toEqual([0, true, false]);
  });

  it("leaves the others where they are: each moves before its own fall alone", () => {
    const s = scene({ hand: ["headbutt"], foes: [parts([[hit(3)]], PLAYED), parts([[hit(5)]], 200)] });
    const played = s.play("headbutt");
    expect([lost(s, played), lost(played, played.end())]).toEqual([3, 5]);
  });
});
