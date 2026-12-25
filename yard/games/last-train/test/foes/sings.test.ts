// A foe that sings (mechanics/types.ts `FoeData.sings`, mechanics/train/foe-words/sings.ts): in the turn it first sings
// nothing fells it, and its song puts it back at the health it says. Every end of a turn and every card here is held to what
// the page said before it (helpers/scene.ts).

import { describe, expect, it } from "vitest";
import { drag, hit, onCar } from "../../content/foes/rows.ts";
import type { Scene } from "../helpers/scene.ts";
import { foe, hits, idle, scene } from "../helpers/scene.ts";

/** What a coupled Headbutt deals each time it activates, and one played. */
const BUTT = 200 - scene({ cars: ["headbutt"], foes: [hits(0)] }).end().foes[0]!;
const PLAYED = ((s: Scene) => s.foes[0]! - s.play("headbutt").foes[0]!)(scene({ hand: ["headbutt"], foes: [idle()] }));
/** The health its song puts it back at here: less than either takes. */
const BACK = 2;

const [SONG, REST] = [[drag(0)], [drag(0)]];
/** One of `hp` health that does these in turn, the song at this place of them. */
const singer = (hp: number, song = 1, moves: Parameters<typeof foe>[0] = [SONG, REST, REST]) => foe(moves, hp, { sings: { move: song, health: BACK } });

describe("a foe that sings", () => {
  it("is left 1 health by a card that would fell it, and its song puts it back on its feet", () => {
    const s = scene({ hand: ["headbutt", "headbutt"], foes: [singer(PLAYED)] });
    const once = s.play("headbutt");
    expect([once.foes[0], once.play("headbutt").foes[0], once.end().foes[0]]).toEqual([1, 1, BACK]);
  });

  it("keeps what is over that: nothing is given back to one that has as much", () => {
    expect(scene({ hand: ["headbutt"], foes: [singer(PLAYED + BACK + 3)] }).play("headbutt").end().foes[0]).toBe(BACK + 3);
  });

  it("is not felled on any notch of the lever, nor by a carriage that burns up", () => {
    for (const lever of ["end", "highball", "wide"] as const) {
      const s = scene({ hand: ["headbutt"], foes: [singer(BUTT)] });
      // Felled only by the pass her next turn opens with, once its song is over.
      const end = s.end({ lay: { 1: "headbutt" }, lever });
      expect([end.said!.acts.length, end.said!.won, end.said!.foes[Object.keys(end.said!.foes)[0]!]!.falls], lever).toEqual([1, true, "after"]);
    }
    expect(scene({ cars: ["headbutt"], alight: { 1: 1 }, foes: [singer(1 + BACK)] }).end().foes[0]).toBe(BACK);
  });

  it("falls for good in a turn before it sings, and is held up from the pass that opens the one it sings in", () => {
    const early = scene({ hand: ["headbutt"], foes: [singer(PLAYED, 2), idle()] });
    expect(early.play("headbutt").foes[0]).toBe(0);
    const s = scene({ cars: ["headbutt"], foes: [singer(BUTT, 2)] });
    const sings = s.end();
    expect(sings.foes[0]).toBe(1);
    // And back on its feet after it, where the next pass takes it.
    expect(sings.end().said!.won).toBe(true);
  });

  it("is held up until its own song is over, whatever hits it in the foes' turn", () => {
    // The first hits the Powder Car, which goes off among them all.
    const s = scene({ cars: ["powder_car"], foes: [foe([[onCar(30, "car:rear")]], 900), singer(5)] });
    const end = s.end();
    expect([end.foes[1], end.said!.foes[Object.keys(end.said!.foes)[1]!]]).toEqual([BACK, { n: BACK, sure: true, falls: null }]);
  });

  it("sings itself back once: the next time its order comes round to the song it falls like any other", () => {
    const s = scene({ hand: ["headbutt"], foes: [singer(PLAYED, 1, [SONG]), idle()] }).end();
    const again = scene({ hand: ["headbutt"], foes: [singer(PLAYED, 1, [SONG]), idle()] });
    expect(again.play("headbutt").foes[0]).toBe(1);
    expect([s.foes[0], s.hand.includes("headbutt") ? s.play("headbutt").foes[0] : 0]).toEqual([PLAYED, 0]);
  });

  it("is passed by once it has 1 health left: what your train aims by itself goes to another, and never to a herd", () => {
    const herd = foe([REST], 300, { role: "herd", herd: { stampede: 9, spared: 1 } });
    const s = scene({ cars: ["brace", "headbutt"], hand: ["headbutt"], foes: [singer(PLAYED), idle(200), herd] }).play("headbutt");
    const end = s.end({ lever: "highball" });
    // The Highball's pass and the one that opens her next turn: the first past the singer, the second on it, back on its feet.
    expect(end.foes).toEqual([0, 200 - BUTT, 300]);
    // With no other but the herd it stays there, for nothing; then its fall ends the fight, and nobody is run down.
    const alone = scene({ cars: ["headbutt"], hand: ["headbutt"], foes: [singer(PLAYED), herd] }).play("headbutt");
    const won = alone.end({ lever: "highball" });
    expect([won.said!.won, alone.health - won.health]).toEqual([true, 0]);
  });

  it("does what else its move says: only its health is the song's to give", () => {
    const s = scene({ foes: [singer(PLAYED, 1, [[hit(7)], REST])] });
    expect(s.health - s.end().health).toBe(7);
  });
});
