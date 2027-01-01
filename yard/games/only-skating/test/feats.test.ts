// The tricks that send the gods' daemons home: who takes which, what the counter under the bar says is still missing, and the ways that
// stand over each of them. A bar is written spin, grind, hands, flip.

import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { SettleIn } from "../mechanics/feats.ts";
import { asked, counterWords, nearer, nearestTo, settle, waysHome } from "../mechanics/feats.ts";
import type { Bar, Kind, Size } from "../mechanics/types.ts";
import { KINDS } from "../mechanics/types.ts";
import { debtIn, edit, endTurn, giftOf, holding, inHand, plantHand, play } from "./helpers/fight.ts";
import { spotFight, standing, unhurt } from "./helpers/spots.ts";

type Counts = readonly [spin: number, grind: number, hands: number, flip: number];
const bar = (n: Counts): Bar => ({ spin: n[0], grind: n[1], hands: n[2], flip: n[3] });
const plus = (a: Bar, b: Bar): Bar => bar(KINDS.map((k) => a[k] + b[k]) as unknown as Counts);
const at = (b: Bar, size: Size, gods: readonly Kind[]): SettleIn => ({ bar: b, asks: gods.map((god, i) => ({ id: i + 1, god, size })) });
/** Every bar of up to `most` of each kind. */
const bars = (most: number): Bar[] => Array.from({ length: (most + 1) ** 4 }, (_, n) => bar([0, 1, 2, 3].map((i) => Math.floor(n / (most + 1) ** i) % (most + 1)) as unknown as Counts));

// LN263, LN498: four of a kind; LN611: the owner's own three. LN624: a god for each kind, who takes the feat his own kind leads.
it.each<readonly [Counts, Size, readonly Kind[], readonly number[], string]>([
  [[4, 0, 0, 0], "small", ["spin"], [1], "a 720 sends one home"],
  [[3, 0, 0, 0], "small", ["spin"], [], "three spins do not"],
  [[4, 0, 0, 0], "small", ["spin", "spin", "spin"], [1], "one line, one of three"],
  [[8, 0, 0, 0], "small", ["spin", "spin", "spin"], [1, 2], "and two in one line two"],
  [[4, 1, 1, 1], "small", ["spin", "grind"], [1, 2], "a double sends two"],
  [[4, 1, 1, 0], "small", ["spin", "grind"], [1], "no trick counts twice"],
  [[4, 1, 1, 1], "small", ["spin", "spin"], [1], "a god takes only what his kind is in"],
  [[4, 0, 0, 0], "middle", ["spin"], [], "the middle one asks more"],
  [[5, 5, 2, 2], "middle", ["hands", "spin"], [2], "led by neither of theirs"],
  [[4, 1, 1, 1], "great", ["spin"], [], "the great one asks the Groove"],
  [[4, 4, 4, 4], "great", ["hands", "spin"], [1], "the Groove is every god's, and one of them's"],
  [[8, 8, 8, 8], "great", ["spin", "flip", "hands"], [1, 2], "the 8x4 is two"],
])("a line of %j before %s ones of %j sends %j home: %s", (n, size, gods, goes) => {
  expect(settle(at(bar(n), size, gods)).sends.map((x) => x.id)).toEqual(goes);
});

// 2026-12-19, LN602: the owner's own words for it, in the last fight, where it is the debts themselves.
it("counts what is missing: Land 2 more grinds", () => {
  const says = (i: SettleIn, debts: boolean): string | null => counterWords(settle(i), i.asks.length, debts);
  expect(says(at(bar([4, 2, 4, 4]), "great", ["grind"]), true)).toBe("Land 2 more grinds to clear the debt");
  // With three kinds in one line two of the others would do as well, so no kind is named.
  expect(says(at(bar([0, 2, 0, 0]), "small", ["grind"]), false)).toBe("Land 2 more to send him home");
  expect(says(at(bar([4, 0, 0, 0]), "small", ["spin", "spin"]), false)).toBe("Land 3 more to send two home");
  expect([says(at(bar([4, 0, 0, 0]), "small", ["spin"]), false), says(at(bar([3, 0, 0, 0]), "small", []), false)]).toEqual([null, null]);
});

// Regression (2026-12-23, a run with Grip Tape Halo): "Land 16 more" stood under an empty bar that twelve tricks fill.
it("what the counter says is missing sends one more home, and nothing less does, with Grip Tape Halo's one more of each kind too", () => {
  const less = bars(2).filter((b) => KINDS.reduce((n, k) => n + b[k], 0) <= 2);
  for (const halo of [0, 1])
    for (const [size, gods] of [["small", ["grind", "spin"]], ["small", ["flip", "flip"]], ["middle", ["hands", "flip"]], ["great", ["grind"]]] as const)
      for (const b of bars(3)) {
        const under = (x: Bar) => settle({ ...at(bar(KINDS.map((k) => (x[k] > 0 ? x[k] + halo : 0)) as unknown as Counts), size, gods), first: halo });
        const now = under(b), more = (add: Bar): number => under(plus(b, add)).sends.length - now.sends.length, where = JSON.stringify([halo, size, b, now.missing]);
        if (now.short === 0) expect(now.sends.length, where).toBe(gods.length);
        else expect(more(now.missing), where).toBeGreaterThan(0);
        for (const add of less) if (KINDS.reduce((n, k) => n + add[k], 0) < now.short) expect(more(add), where).toBe(0);
      }
});

// The offer never said which feat a god asks.
it("the ways home on a god's offer are what sends his daemon there, and one trick less does not", () => {
  for (const god of KINDS)
    for (const size of ["small", "middle", "great"] as const)
      for (const w of waysHome(god, size)) {
        const need = { ...w.needs };
        for (const k of KINDS.filter((x) => x !== god).slice(0, w.others)) need[k] += 1;
        const sends = (b: Bar): number => settle(at(b, size, [god])).sends.length;
        expect([sends(need), ...KINDS.filter((k) => need[k] > 0).map((k) => sends({ ...need, [k]: need[k] - 1 }))].reduce((a, b) => a + b), JSON.stringify([god, size, w])).toBe(1);
      }
});

// Regression (2026-12-23, a stranger's first runs): they landed a line that paid another debt than the one they meant.
it("each one's ways fill with what the others leave him, and what lights up is what the landing does", () => {
  const drawn = (i: SettleIn) => asked(i).map((a) => a.ways.map((w) => `${w.feat}${w.pays ? " pays" : ""} ${w.tricks.filter((t) => t.has).length}/${w.tricks.length}`));
  expect(drawn(at(bar([1, 1, 1, 1]), "small", ["spin", "flip"]))).toEqual([["ultimate 0/4", "hatTrick pays 3/3"], ["ultimate 1/4", "hatTrick 1/3"]]);
  expect(drawn(at(bar([5, 1, 0, 1]), "small", ["spin", "flip"]))).toEqual([["ultimate pays 4/4", "hatTrick 0/3"], ["ultimate 0/4", "hatTrick pays 3/3"]]);
  for (const size of ["small", "middle"] as const)
    for (const b of bars(4)) {
      const i = at(b, size, ["spin", "flip"]);
      expect(asked(i).filter((a) => a.ways.some((w) => w.pays)).map((a) => a.id), JSON.stringify([size, b])).toEqual(settle(i).sends.map((x) => x.id).sort());
    }
});

// What the last page of a lost run says of the secret way: how near she came.
it("the nearest landing to what a god asks is the one with the fewest tricks missing, the later of two", () => {
  const wide = nearer(undefined, bar([9, 9, 0, 0])), even = nearer(wide, bar([4, 4, 4, 2])), after = nearer(even, bar([9, 9, 0, 0]));
  expect([nearestTo(undefined, "flip", "great"), nearestTo(wide, "flip", "great"), nearestTo(after, "flip", "great"), nearestTo(nearer(after, bar([4, 4, 2, 4])), "spin", "great")].map((b) => b && KINDS.map((k) => b[k]))).toEqual([null, [9, 9, 0, 0], [4, 4, 4, 2], [4, 4, 2, 4]]);
});

// Regression (2026-12-24): Kick Out landed four hand tricks as they hit her, and the Catch was still owed: the gods heard a landing as her
// own turn ended or from a card she played, and none in theirs.
it("a trick landed in their turn sends him home as one in hers does", () => {
  const kicks = (hand: readonly string[]): number => {
    const s = edit(game, unhurt(spotFight("a1-boss", { debt: holding([giftOf("hands")]) }, [...hand, "ollie", "ollie", "ollie", "ollie"])), (es) => {
      // The small one in place of the one who stands there, since his is the trick two cards make.
      const debt = debtIn(game, es.state), [him] = debt.standing;
      debt.standing = [{ ...him!, size: "small", looks: 0 }];
      for (const e of es.enc.enemies) e.hp = 900;
    });
    const after = endTurn(game, hand.reduce((x, k) => play(game, x, inHand(game, x, k)[0]!).state, plantHand(game, s, hand)), "ride").state;
    return standing(after).filter((e) => (e.enemy as string) === "fine_print").length;
  };
  expect([kicks(["kick_out", "hang_on"]), kicks(["kick_out", "nose_grab"])]).toEqual([0, 1]);
});
