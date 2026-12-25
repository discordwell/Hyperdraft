// What some foes have of their own on Hard alone (content/foes.ts `HARDS`), on every notch of the lever. The promise each
// holds (the owner, 2026-12-18): what the page foretells is what happens. Every end of a turn and every card here is held to
// what the page said before it (helpers/scene.ts); turns of the fights themselves are in ahead.test.ts.

import { describe, expect, it } from "vitest";
import { drag, everyFoe, hit, onCar } from "../../content/foes/rows.ts";
import type { FoeData } from "../../mechanics/types.ts";
import type { Scene } from "../helpers/scene.ts";
import { foe, idle, scene } from "../helpers/scene.ts";

const NOTCHES = ["end", "highball", "wide"] as const;
const [BLOW, BLOCK, MANY] = [20, 5, 900];
/** One that hits for `BLOW` each turn. */
const one = (hp: number, own: Partial<FoeData>) => foe([[hit(BLOW)]], hp, own);
const lost = (from: Scene, to: Scene): number => from.health - to.health;
/** The health of all on the board, in its order. */
const board = (s: Scene): readonly number[] => (s.s.screen.screen === "encounter" ? s.s.screen.enc.enemies.map((e) => e.hp) : []);

describe("on Hard, on every notch of the lever", () => {
  it("one that moves before a Highball meets the Block she has before it, where any other meets what the Highball adds", () => {
    for (const lever of NOTCHES) {
      const [quick, plain] = [{ quick: true as const }, {}].map((own) => {
        const s = scene({ cars: ["brace"], foes: [one(MANY, own)], block: BLOCK });
        return lost(s, s.end({ lever }));
      }) as [number, number];
      expect([quick, plain < quick], lever).toEqual([BLOW - BLOCK, lever !== "end"]);
    }
  });

  it("one that moves before it falls has its move first, and none in a turn it begins with half its health", () => {
    for (const lever of NOTCHES) {
      const s = scene({ hand: ["headbutt"], foes: [one(1, { parting: true }), idle(MANY)] });
      const end = s.end({ lay: { 1: "headbutt" }, lever });
      expect([lost(s, end), board(end).length], lever).toEqual([BLOW, 1]);
    }
    // Brought to half by the card of one turn, and felled by the same card in the next.
    const dealt = MANY - scene({ hand: ["headbutt"], foes: [idle(MANY)] }).play("headbutt").foes[0]!;
    const next = scene({ hand: ["headbutt"], draw: ["headbutt", "headbutt", "headbutt", "headbutt", "headbutt"], foes: [one(2 * dealt, { parting: true }), idle(MANY)] }).play("headbutt").end();
    const felled = next.play("headbutt");
    expect([next.foes[0], felled.foes[0], lost(next, felled)]).toEqual([dealt, 0, 0]);
  });

  it("one that sings is not felled in the turn of its song, and has the health the song gives back after it; before that turn it falls", () => {
    const singer = (move: number) => foe([[drag(0)], [drag(0)]], 2, { sings: { move, health: 2 } });
    for (const lever of NOTCHES) {
      const s = scene({ hand: ["headbutt"], cars: ["brace"], foes: [singer(1), idle(MANY)] });
      const [now, then] = [s.end({ lay: { 2: "headbutt" }, lever }), s.play("headbutt").end({ lever })];
      // The carriage fells it only as the next turn opens, once the song is over.
      expect([Object.values(now.said!.foes)[0]!.falls, then.foes[0]], lever).toEqual(["after", 2]);
    }
    expect(scene({ hand: ["headbutt"], foes: [singer(2), idle(MANY)] }).play("headbutt").foes[0]).toBe(0);
  });

  it("one whose Strength gets past Block takes that much whatever Block she has, and on a carriage that much destroys it; without the word all of it is stopped", () => {
    const grown = 3;
    for (const lever of NOTCHES) {
      const [past, plain] = [{ past: true as const }, {}].map((own) =>
        [hit(BLOW), onCar(BLOW, "car:rear")].map((does) => {
          const s = scene({ cars: ["brace"], foes: [foe([[everyFoe(grown)], [does]], MANY, own)] }).end().change({ block: MANY });
          const end = s.end({ lever });
          return [lost(s, end), end.train.length];
        }),
      );
      expect([past, plain], lever).toEqual([[[grown, 1], [0, 0]], [[0, 1], [0, 1]]]);
    }
  });

  it("where more wait behind one, the next has its place as it falls: the same pass goes on into it, and it hits with the others", () => {
    for (const [lever, passes] of [["end", 1], ["highball", 2], ["wide", 4]] as const) {
      const [cars, wait] = [3, 20];
      const s = scene({ cars: ["headbutt", "headbutt", "headbutt"], foes: [one(1, { behind: wait }), idle(MANY)] });
      const end = s.end({ lever });
      // Each hit of each pass, the one that opens the next turn too, fells whoever stands there by then.
      expect([end.said!.arrives.length, board(end), lost(s, end)], lever).toEqual([cars * passes, [1, MANY], BLOW]);
    }
    expect(board(scene({ cars: ["headbutt", "headbutt"], foes: [one(1, { behind: 1 }), idle(MANY)] }).end())).toEqual([MANY]);
  });
});
