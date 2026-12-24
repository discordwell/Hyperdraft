// Topple and Burst the Vein with one, three and six pieces (2026-12-22), on the pack's own game: what the laid card shows
// before the Work, what the foes lose in it, and the number a player works out from the card's words.

import { describe, expect, it } from "vitest";
import { preview } from "../../mechanics/course/forecast.ts";
import { LIFT, sizeAt, stepsAt } from "../../mechanics/course/tiers.ts";
import { COURSE_TUNING } from "../../mechanics/course/tuning.ts";
import { fight } from "../helpers/pack-fight.ts";
import type { Card, Fight } from "../helpers/pack-fight.ts";

const PIECES = [1, 3, 6] as const;
const TIERS = [0, 1, 2, 3, 4, 5] as const;
const rise = (n: number): number => (n * (n + 1)) / 2;

/** Work on a row: what the deck's card `i` is shown to deal each foe before it, held to what it deals. */
function dealt(f: Fight, i: number, row: string): number[] {
  const payload = row.split(" ").map((x) => x.split("@").map(Number)).map(([c, at]) => `${f.uid(c!)}@${at!}`).join(",");
  const shown = preview(f.game, f.s, payload)!.dealt.filter((d) => d.card === f.uid(i));
  const foes = shown.map((d) => d.foe).filter((x, k, all) => all.indexOf(x) === k).sort((a, b) => a - b);
  const sums = foes.map((x) => shown.filter((d) => d.foe === x).reduce((n, d) => n + d.amount, 0));
  const was = f.after === null ? [0, 0] : [f.hurt(0), f.hurt(1)];
  f.work(row);
  expect([f.hurt(0) - was[0]!, f.hurt(1) - was[1]!].filter((n) => n > 0), "what is shown is what is dealt").toEqual(sums);
  return sums;
}

/** `n` walls built one Work before, on a course of eight blocks: each stands at 15 as Topple, laid after them, fires. */
function topple(n: number, tier = 1, before: readonly Card[] = []): number[] {
  const deck: Card[] = [...Array.from({ length: n }, () => "wall" as const), ["topple", tier], ...before];
  const f = fight(deck).change((c, es) => {
    (c as { len: number }).len = 8;
    const p = es.enc.piles;
    p.hand.push(...p.unseen.map((uid) => ({ uid, paired: false })));
    p.unseen = [];
  });
  f.work(Array.from({ length: n }, (_, i) => `${i}@${i}`).join(" "));
  const hits = dealt(f, n, [...before.map((_, k) => `${n + 1 + k}@${n + k}`), `${n}@${n + before.length}`].join(" "));
  expect(f.course.built, "every wall is thrown").toEqual([]);
  return hits;
}

/**
 * Burst the Vein counts `n` ore: the one it shakes loose itself, and what a roots-metal Pick on the face digs after it,
 * from a seam that holds just as much as it takes for the rest.
 */
function burst(n: number, tier = 1, before: readonly Card[] = []): number[] {
  const own = 1 + before.length;
  const f = fight([["burst", tier], ["pick", 4], ...before], { seam: { metal: 0, ore: n - own } });
  const hits = dealt(f, 0, [...before.map((_, k) => `${2 + k}@${k}`), `0@${before.length}`, ...(n > own ? ["1@3"] : [])].join(" "));
  expect([f.course.dug, f.course.loose]).toEqual([n - own, own]);
  return hits;
}

describe("Topple: its own hit, then each wall thrown hits for the health of them all", () => {
  it("one, three and six walls of 15 at stone: 20, 140 and 545, on the front foe alone", () => {
    expect(PIECES.map((n) => topple(n))).toEqual([[20], [140], [545]]);
  });
  it("a raised one's last wall hits again, once more for each tier it gives", () => {
    const m = (t: number): number => sizeAt(COURSE_TUNING, { m: 1, plus: 0 }, t);
    for (const n of PIECES) expect(TIERS.map((t) => topple(n, t))).toEqual(TIERS.map((t) => [m(t) + (n + stepsAt(LIFT, t)) * n * 15]));
  });
  it("fired twice, it finds no wall the second time and makes its own hit again", () => {
    expect(topple(3, 1, ["swing"])).toEqual([145]);
  });
});

describe("Burst the Vein: it shakes one ore loose, and each ore hits every foe for more than the one before", () => {
  it("one, three and six ore at stone, its own and what is dug after it in the same Work: 2, 12 and 42", () => {
    expect(PIECES.map((n) => burst(n))).toEqual([[2, 2], [12, 12], [42, 42]]);
  });
  it("grows with its metal as every hit does: the first ore 1, 2, 3, 5 and 10, wood to roots-metal", () => {
    expect([0, 1, 2, 3, 4].map((t) => PIECES.map((n) => burst(n, t)[0]))).toEqual([1, 2, 3, 5, 10].map((first) => PIECES.map((n) => first * rise(n))));
  });
  it("fired twice, it shakes one loose each time and hits for all of it twice", () => {
    expect(burst(3, 1, ["swing"])).toEqual([24, 24]);
  });
  it("laid alone in three Works it hits for 2, 6 and 12, and each makes one noise", () => {
    const f = fight(["burst"], { seam: { metal: 0, ore: 0 } });
    expect([1, 2, 3].map(() => dealt(f, 0, "0@0"))).toEqual([[2, 2], [6, 6], [12, 12]]);
    expect([f.course.loose, f.course.burnt, f.events(0).filter((e) => e === "loosed" || e === "rang")]).toEqual([3, 3, ["loosed", "rang"]]);
  });
});
