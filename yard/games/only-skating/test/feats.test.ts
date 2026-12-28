// What pays a debt: the feats of each act, which god takes which, what the counter under the bar says is still missing, and the ways to pay
// that lie on a debt's card. A bar is written spin, grind, hands, flip.

import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { SettleIn } from "../mechanics/feats.ts";
import { asked, counterWords, nearer, nearestTo, settle, waysToPay } from "../mechanics/feats.ts";
import type { Bar, Kind, Seen } from "../mechanics/types.ts";
import { KINDS } from "../mechanics/types.ts";
import { debtIn, edit, endTurn, giftOf, holding, inHand, plantHand, play } from "./helpers/fight.ts";
import { spotFight, standing, tricksFor, unhurt } from "./helpers/spots.ts";

type Counts = readonly [spin: number, grind: number, hands: number, flip: number];
const bar = (n: Counts): Bar => ({ spin: n[0], grind: n[1], hands: n[2], flip: n[3] });
const plus = (a: Bar, b: Bar): Bar => bar(KINDS.map((k) => a[k] + b[k]) as unknown as Counts);
const at = (b: Bar, act: number, gods: readonly Kind[], seen: readonly Seen[] = []): SettleIn => ({ bar: b, act, debts: gods.map((god, i) => ({ id: i + 1, god })), seen, seenRule: true });
/** Every bar of up to `most` of each kind. */
const bars = (most: number): Bar[] => Array.from({ length: (most + 1) ** 4 }, (_, n) => bar([0, 1, 2, 3].map((i) => Math.floor(n / (most + 1) ** i) % (most + 1)) as unknown as Counts));

// LN263, LN498: four of a kind; LN611: the owner's own three. LN624: a god for each kind, who takes the feat his own kind leads.
it.each<readonly [Counts, number, readonly Kind[], readonly number[], string]>([
  [[4, 0, 0, 0], 1, ["spin"], [1], "a 720 lets a debt go"],
  [[3, 0, 0, 0], 1, ["spin"], [], "three spins do not"],
  [[4, 1, 1, 1], 1, ["spin", "grind"], [1, 2], "a double lets two go"],
  [[4, 1, 1, 0], 1, ["spin", "grind"], [1], "no trick counts twice"],
  [[4, 1, 1, 1], 1, ["spin", "spin"], [1], "a god takes only what his kind is in"],
  [[8, 0, 0, 0], 1, ["spin", "spin"], [1, 2], "two in one line are judged together"],
  [[4, 0, 0, 0], 2, ["spin"], [], "Act 2 asks more"],
  [[5, 5, 2, 2], 2, ["grind", "spin"], [1, 2], "two 4x4s"],
  [[5, 5, 2, 2], 2, ["hands", "spin"], [2], "led by neither of theirs"],
  [[4, 1, 1, 1], 3, ["spin"], [], "Act 3 asks the Groove"],
  [[4, 4, 4, 4], 3, ["hands", "spin"], [1], "the Groove is every god's, and one debt's"],
  [[8, 8, 8, 8], 4, ["spin", "flip", "hands"], [1, 2], "the 8x4 is two"],
])("a line of %j in Act %i, owing %j, pays %j: %s", (n, act, gods, pays) => {
  expect(settle(at(bar(n), act, gods)).letGo.map((l) => l.debt)).toEqual(pays);
});

// LN569, the owner, of the same feat a second time in Act 1.
it("in Act 1 a feat that has paid pays no other debt, and another feat does; from Act 2 on it goes by the line alone", () => {
  const { seen } = settle(at(bar([4, 0, 0, 0]), 1, ["spin"]));
  const pays = (n: Counts, act: number): number => settle(at(bar(n), act, ["spin"], seen)).letGo.length;
  expect([pays([4, 0, 0, 0], 1), pays([4, 1, 1, 0], 1), pays([4, 1, 1, 1], 2)]).toEqual([0, 1, 1]);
});

// Regression (played by thumb, 2026-12-28): two debts shared a way, the landing that paid one struck it on the other, and nothing had said so.
it("a way that a landing shuts on the debt it leaves is struck before that landing is made, and no other is", () => {
  const gods = ["flip", "grind"] as const, shut = new Set<boolean>();
  for (const b of bars(2)) {
    const now = at(b, 1, gods), { letGo, seen } = settle(now);
    for (const { debt, god, ways } of asked(now).filter((a) => !letGo.some((x) => x.debt === a.debt)))
      for (const { feat, shuts } of ways) {
        const w = waysToPay(god, 1).find((x) => x.feat === feat)!, others = KINDS.filter((k) => k !== god).slice(0, w.others);
        const later = settle({ ...now, bar: bar(KINDS.map((k) => w.needs[k] + Number(others.includes(k))) as unknown as Counts), debts: [{ id: debt, god }], seen });
        expect(shuts, JSON.stringify([b, god, feat])).toBe(later.letGo.length === 0);
        shut.add(shuts);
      }
  }
  expect(shut.size).toBe(2);
});

// 2026-12-19, LN602: the owner's own words for it.
it("counts what is missing: Land 2 more grinds to clear the debt", () => {
  const says = (i: SettleIn): string | null => counterWords(settle(i), i.debts.length);
  expect(says(at(bar([0, 2, 0, 0]), 1, ["grind"], ["hatTrick"]))).toBe("Land 2 more grinds to clear the debt");
  // With three kinds in one line not yet seen, two of the others would do as well, so no kind is named.
  expect(says(at(bar([0, 2, 0, 0]), 1, ["grind"]))).toBe("Land 2 more to clear the debt");
  expect(says(at(bar([4, 0, 0, 0]), 1, ["spin", "grind"]))).toBe("Land 3 more to clear both debts");
  expect([says(at(bar([4, 0, 0, 0]), 1, ["spin"])), says(at(bar([3, 0, 0, 0]), 1, []))]).toEqual([null, null]);
});

// Regression (2026-12-23, a run with Grip Tape Halo): "Land 16 more" stood under an empty bar that twelve tricks fill.
it("what the counter says is missing lets one more debt go, and nothing less does, with Grip Tape Halo's one more of each kind too", () => {
  const less = bars(2).filter((b) => KINDS.reduce((n, k) => n + b[k], 0) <= 2);
  for (const halo of [0, 1])
    for (const [act, gods, seen] of [[1, ["grind", "spin"], []], [1, ["flip"], ["hatTrick"]], [2, ["hands", "flip"], []], [3, ["grind"], []]] as const)
      for (const b of bars(3)) {
        const under = (x: Bar) => settle({ ...at(bar(KINDS.map((k) => (x[k] > 0 ? x[k] + halo : 0)) as unknown as Counts), act, gods, seen), first: halo });
        const now = under(b), more = (add: Bar): number => under(plus(b, add)).letGo.length - now.letGo.length, where = JSON.stringify([halo, act, b, now.missing]);
        if (now.short === 0) expect(now.letGo.length, where).toBe(gods.length);
        else expect(more(now.missing), where).toBeGreaterThan(0);
        for (const add of less) if (KINDS.reduce((n, k) => n + add[k], 0) < now.short) expect(more(add), where).toBe(0);
      }
});

// The offer never said which feat a god asks, and three kinds that had paid already paid nothing.
it("the ways to pay on a god's offer are what his debt is let go for, and one trick less is not", () => {
  for (const god of KINDS)
    for (const act of [1, 2, 3])
      for (const seen of [[], ["hatTrick"], [`ultimate-${god}`]] as Seen[][])
        for (const w of waysToPay(god, act, seen)) {
          const need = { ...w.needs };
          for (const k of KINDS.filter((x) => x !== god).slice(0, w.others)) need[k] += 1;
          const pays = (b: Bar): number => settle(at(b, act, [god], seen)).letGo.length;
          expect([pays(need), ...KINDS.filter((k) => need[k] > 0).map((k) => pays({ ...need, [k]: need[k] - 1 }))].reduce((a, b) => a + b), JSON.stringify([god, act, seen, w])).toBe(1);
        }
});

/** Each debt's ways as its card draws them: which pays, which is struck, and how many tricks of each it has. */
const drawn = (i: SettleIn) => asked(i).map((a) => a.ways.map((w) => `${w.feat}${w.pays ? " pays" : w.spent ? " struck" : ""} ${w.tricks.filter((t) => t.has).length}/${w.tricks.length}`));

// Regressions (2026-12-23, a stranger's first runs): they landed a line that paid the other debt than the one they meant, and twice three
// kinds that had paid already; the way that had paid went on filling as they played, and nothing said why it was struck.
it("each debt's ways fill with what the others leave it, the one that has paid is struck and says why, and what lights up is what the landing pays", () => {
  expect(drawn(at(bar([1, 1, 1, 1]), 1, ["spin", "flip"]))).toEqual([["ultimate 0/4", "hatTrick pays 3/3"], ["ultimate 1/4", "hatTrick 1/3"]]);
  expect(drawn(at(bar([5, 1, 0, 1]), 1, ["spin", "flip"]))).toEqual([["ultimate pays 4/4", "hatTrick 0/3"], ["ultimate 0/4", "hatTrick pays 3/3"]]);
  const spent = at(bar([1, 1, 0, 1]), 1, ["flip"], ["hatTrick"]);
  expect([drawn(spent), asked(spent)[0]!.shut]).toEqual([[["ultimate 1/4", "hatTrick struck 0/3"]], "Three kinds in one line already paid a debt."]);
  for (const act of [1, 2])
    for (const b of bars(4)) {
      const i = at(b, act, ["spin", "flip"]);
      expect(asked(i).filter((a) => a.ways.some((w) => w.pays)).map((a) => a.debt), JSON.stringify([act, b])).toEqual(settle(i).letGo.map((x) => x.debt).sort());
    }
});

// Regression (2026-12-24, somebody who read the prices): with one of two debts paid by the line as it lay, the other's three kinds were
// struck out, "This landing pays another debt with three kinds", while the counter said one trick more would clear both, as it does.
it("strikes no way while the line is up that the same landing would still pay", () => {
  const line = at(bar([2, 1, 1, 1]), 1, ["spin", "flip"]);
  expect(asked(line).map((a) => [a.shut, a.ways.some((w) => w.spent)])).toEqual([[null, false], [null, false]]);
  expect(settle(at(bar([2, 2, 1, 1]), 1, ["spin", "flip"])).letGo.map((x) => x.feat.feat)).toEqual(["hatTrick", "hatTrick"]);
});

// What the last page of a lost run says of the secret way: how near she came.
it("the nearest landing to what a god asks is the one with the fewest tricks missing, the later of two", () => {
  const wide = nearer(undefined, bar([9, 9, 0, 0])), even = nearer(wide, bar([4, 4, 4, 2])), after = nearer(even, bar([9, 9, 0, 0]));
  expect([nearestTo(undefined, "flip", 3), nearestTo(wide, "flip", 3), nearestTo(after, "flip", 3), nearestTo(nearer(after, bar([4, 4, 2, 4])), "spin", 3)].map((b) => b && KINDS.map((k) => b[k]))).toEqual([null, [9, 9, 0, 0], [4, 4, 4, 2], [4, 4, 2, 4]]);
});

// Regression (2026-12-24): Kick Out landed four hand tricks as they hit her, and the Catch was still owed: the gods heard a landing as her
// own turn ended or from a card she played, and none in theirs.
it("a line pays as it lands, on her turn or in theirs, by what the act she is in asks", () => {
  const s = (key: string, deck: readonly string[] = ["kick_out", "hang_on"]): GameState =>
    edit(game, unhurt(spotFight(key, { debt: holding([giftOf("hands")]) }, [...deck, "ollie", "ollie", "ollie", "ollie"])), (es) => es.enc.enemies.forEach((e) => void (e.hp = 900)));
  const owes = (x: GameState): number => debtIn(game, x).owed.length;
  const lands = (key: string): number => { const x = tricksFor(s(key), [[9, "hands"], [9, "hands"], [9, "hands"], [9, "hands"]]); return owes(endTurn(game, x, `land:${standing(x)[0]!.uid}`).state); };
  expect([lands("a1-label"), lands("a2-gap")]).toEqual([0, 1]);
  const kicks = (hand: readonly string[]): number => owes(endTurn(game, hand.reduce((x, k) => play(game, x, inHand(game, x, k)[0]!).state, plantHand(game, s("a1-first-boots", hand), hand)), "ride").state);
  expect([kicks(["kick_out", "hang_on"]), kicks(["kick_out", "nose_grab"])]).toEqual([0, 1]);
});
