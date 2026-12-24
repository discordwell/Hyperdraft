// What the counting of a hand's and a list's manners (gfx/card-manners.ts) does before it opens a page and after: the hands
// it lays out of a saved fight, the fight it takes, and the lines it says. What it finds on a page: input/card-manners.spec.ts.

import { describe, expect, it } from "vitest";
import type { Frame, Manner } from "../card-manners.ts";
import { allWell, fightIn, fullestFight, mannerLines, withHand } from "../card-manners.ts";

type Save = { run: { deck: Record<string, { uid: number; card: string; tier: number }>; nextCardUid: number }; screen: { screen: string; enc?: { pending: unknown; piles: { hand: { uid: number; paired: boolean }[]; window: number[]; unseen: number[]; discard: number[]; exhausted: number[] } } } };
const KINDS = ["strike", "guard", "dash"];
/** A fight with so many cards in hand, still to draw, and thrown away. */
function fight(hand: number, unseen: number, discard: number, pending: unknown = null): Save {
  const uids = Array.from({ length: hand + unseen + discard }, (_, i) => i + 1);
  return {
    run: { deck: Object.fromEntries(uids.map((uid) => [uid, { uid, card: KINDS[uid % 3]!, tier: 0 }])), nextCardUid: uids.length + 1 },
    screen: { screen: "fight", enc: { pending, piles: { hand: uids.slice(0, hand).map((uid) => ({ uid, paired: uid === 1 })), window: [], unseen: uids.slice(hand, hand + unseen), discard: uids.slice(hand + unseen), exhausted: [] } } },
  };
}
const handOf = (save: unknown): readonly number[] => fightIn(save)!.piles.hand.map((h) => h.uid);

describe("a hand of so many cards", () => {
  it("is the fight's own, then what it draws, what it has thrown away, and copies that are cards of their own", () => {
    const save = fight(3, 3, 2);
    expect(handOf(withHand(save, 5))).toEqual([1, 2, 3, 4, 5]);
    expect(handOf(withHand(save, 8))).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    const twelve = withHand(save, 12) as Save;
    expect(new Set(handOf(twelve)).size).toBe(12);
    for (const uid of handOf(twelve)) expect(KINDS).toContain(twelve.run.deck[uid]!.card);
    expect(twelve.run.nextCardUid).toBe(13);
    // What was handed in stays as it was.
    expect(handOf(save)).toEqual([1, 2, 3]);
  });

  it("is the hand of one more before a card was drawn, and gives back what is too many", () => {
    const save = fight(6, 1, 0);
    for (const n of [2, 5, 6, 9]) expect(handOf(withHand(save, n + 1)).slice(0, n)).toEqual(handOf(withHand(save, n)));
    const two = withHand(save, 2) as Save;
    expect(two.screen.enc!.piles.unseen).toEqual([3, 4, 5, 6, 7]);
  });

  it("leaves so many in the discard pile as it is asked to, and one to draw", () => {
    const { piles } = fightIn(withHand(fight(5, 8, 0), 5, 4))!;
    expect([piles.discard.length, piles.unseen!.length]).toEqual([4, 4]);
    expect(fightIn(withHand(fight(5, 3, 0), 5, 9))!.piles.unseen).toHaveLength(1);
  });

  it("is none in a save that is no fight", () => {
    expect(withHand({ ...fight(1, 1, 1), screen: { screen: "map" } }, 5)).toBeNull();
    expect(withHand(null, 5)).toBeNull();
  });
});

it("is read in the fight of the largest deck that waits for nothing and tells nothing", () => {
  const frame = (id: string, save: unknown, ...tags: string[]): Frame => ({ id, tags: ["page:fight", ...tags], save });
  const frames = [frame("small", fight(5, 3, 0)), frame("large", fight(5, 9, 3)), frame("asks", fight(5, 20, 0, { kind: "choose" })), frame("story", fight(5, 20, 0), "scene:boss"), frame("empty", fight(0, 20, 0))];
  expect(fullestFight(frames)?.id).toBe("large");
  expect(fullestFight([])).toBeNull();
});

it("says each kind once, the worst place of it first and then the others", () => {
  const found: Manner[] = [
    { kind: "small", where: "the deck", what: "words of 13.0 px", much: 2 },
    { kind: "covered", where: "8 cards", what: "one shows 9 px less", much: 9 },
    { kind: "covered", where: "12 cards", what: "one shows 60 px less", much: 60 },
    { kind: "covered", where: "8 cards", what: "one shows 4 px less", much: 4 },
  ];
  expect(mannerLines(found)).toEqual(["covered: 12 cards: one shows 60 px less; also 8 cards", "small: the deck: words of 13.0 px"]);
  expect(mannerLines([{ ...found[0]!, at: "1440x900" }])).toEqual(["small: the deck at 1440x900: words of 13.0 px"]);
  expect(mannerLines([])).toEqual([]);
});

// Regression (2026-12-24): no hand of Put It Down could be laid, and its report ended in "nothing is covered, cut, too small or jumps".
it("says that all is well of what was looked at alone, and nothing where nothing was", () => {
  const read = { hands: [5, 8], lists: ["deck"], found: [] };
  expect(allWell(read)).toBe("nothing is covered, cut, too small or jumps");
  expect(allWell({ ...read, lists: [] })).toBe("nothing is covered, cut, too small or jumps in its hand");
  expect(allWell({ ...read, hands: [] })).toBe("nothing is covered, cut or too small in its lists");
  expect(allWell({ hands: [], lists: [], found: [] })).toBeNull();
  expect(allWell({ ...read, found: [{ kind: "small", where: "the deck", what: "words of 13.0 px", much: 2 }] })).toBeNull();
});
