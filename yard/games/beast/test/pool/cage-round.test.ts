// The cage, the Crowd and the Build of the cards round (2026-12-22, Part 2e): each face the round gave a new rule, played
// in a fight and read off the board. better-faces.test.ts holds the faces that changed by a number.

import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, GameState } from "../../../../packages/core/src/index.ts";
import { observe } from "../../../../packages/core/src/index.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import type { CageState } from "../../mechanics/types.ts";
import type { CageView } from "../../mechanics/cage/words.ts";
import { cageObserve } from "../../mechanics/cage/words.ts";
import { cageIn, deckOf, edit, fightOf, fixture, frightOf, play, read, thingAt, toHand } from "../helpers/cage-fixture.ts";

type Tier = 0 | 1;
type Change = (es: EncSim, c: CageState) => void;

/** A fight with these cards in the hand in order, each at a tier, over ten Ducks to draw, and the board changed. */
function table(fight: string, cards: readonly (readonly [KindKey, Tier])[], change: Change = () => {}, hp = 70): { readonly s: GameState; readonly uids: readonly CardUid[] } {
  const s0 = fightOf(fight, [...cards, ...Array.from({ length: 10 }, () => "duck" as const)], { hp });
  const uids = cards.map(([k], i) => deckOf(s0, k)[cards.slice(0, i).filter(([x]) => x === k).length]!);
  const s = edit(s0, (es, c) => {
    const p = es.enc.piles;
    p.unseen.push(...p.hand.map((h) => h.uid));
    p.hand = [];
    for (const u of uids) toHand(es, u);
    change(es, c);
  });
  return { s, uids };
}

const cell = (...kinds: readonly string[]) => ({ heads: kinds.length, kinds, classes: ["safe" as const], row: 0, hundred: false });

const view = (s: GameState): CageView => cageObserve(read(s), cageIn(s)) as unknown as CageView;
const hp = (s: GameState): number => s.run.hp;
const uids = (s: GameState): number[] => read(s).enc.enemies.map((e) => e.uid);

describe("the cage, the Crowd and the Build of the cards round, each new face played in a fight", () => {

  describe("Conga Line", () => {
    const line = (tier: Tier, fright: readonly number[]) => {
      const { s, uids: [u] } = table("mixed", [["conga_line", tier]], (es) => fright.forEach((f, i) => void (es.enc.enemies[i]!.hp -= f)));
      return { s, after: play(s, u!).state };
    };
    // Regression (a player by mouse, 2026-12-25): its own noise ran the last one in, and the line stood still over "goes again".
    it("goes again where it is its own noise that runs one in", () => {
      // 5 leaves the moth 3 short of its nerve, and the card's Loud 3 is the rest; 5 more runs nothing in.
      const { s, after } = line(0, [0, 0, 0]);
      expect(cageIn(after).inCage).toEqual([uids(s)[2]]);
      expect(frightOf(after, thingAt(s, 0))).toBe(5 + 3 + 5);
    });
  });

  // The number a count makes now (ops/family.ts `Family.now`): what the face in the hand says is what the play gives.
  describe("the number now on each face that counts", () => {
    const face = (s: GameState, uid: CardUid): string => {
      const v = observe(fixture, s).screen;
      if (v.view !== "encounter") throw new Error("no fight");
      return v.hand.find((c) => c.uid === uid)!.text;
    };
    const cells = (n: number): Change => (_es, c) => void c.cells.push(...Array.from({ length: n }, () => cell("moth")));

    // Regression (2026-12-22): a thing let back out of its cell (a Fire Eater, SCP-106) was shut in this run, as the play
    // counts it, and the hand's number left it out.
    it("Tally Marks' number in the hand counts what was let back out of a cell, as its play does", () => {
      for (const tier of [0, 1] as const) {
        const { s, uids: [u] } = table("eyes", [["tally_marks", tier]], (_es, c) => {
          c.fam!.build!.caught = 9;
          c.opened = [900];
          c.cells.push(cell("moth"));
        });
        expect(cageIn(play(s, u!).state).bars).toBe(Number(/\((\d+) now\)/.exec(face(s, u!))?.[1]));
      }
    });
  });
});
