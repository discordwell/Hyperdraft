// The rule of the house: a number over a head is always whole, whatever stands beside it or over it.

import { expect, test } from "vitest";
import { type Box, type Says, type Talk, boxOf, talks } from "../fight/talks.ts";

const MOST = 40;
const says = (uid: string, x: number, head: number, w: number, h: number): Says => ({ uid, x, head, w, h, from: 296, to: 1144 });
const over = (a: Box, b: Box): boolean => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 1 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 1;
const placed = (all: readonly Says[], out: ReadonlyMap<string, Talk>): readonly Box[] => all.map((w) => boxOf(w, out.get(w.uid)!, MOST));
/** Whose words lie on whose, and who says it off the top of the page. */
const faults = (all: readonly Says[], taken: readonly Box[] = []): readonly string[] => {
  const boxes = placed(all, talks(all, MOST, 1, taken));
  return boxes.flatMap((b, i) => [...boxes.flatMap((o, k) => (k > i && over(b, o) ? [`${all[i]!.uid} and ${all[k]!.uid}`] : [])), ...taken.flatMap((o) => (over(b, o) ? [`${all[i]!.uid} on what stands there`] : [])), ...(b[1] < MOST - 1 ? [`${all[i]!.uid} over the top`] : [])]);
};

// His end hangs high, all three say it beside their heads, and his words lay under the aunt's: "412 → 37" (12-24; a stranger met the same on the tenth floor).
test("two who say it beside their heads do not say it on each other", () => {
  expect(faults([says("lunch", 416, 95, 140, 80), says("aunt", 735, 82, 116, 80), says("caretaker", 812, 68, 140, 80)])).toEqual([]);
});
test("nor on one who says it over his head", () => {
  expect(faults([says("aunt", 540, 90, 70, 80), says("widow", 610, 70, 142, 80), says("night", 760, 178, 116, 56)])).toEqual([]);
});
test("nor on a number that somebody wears before him, or on the sign over the cage", () => {
  expect(faults([says("hung", 1000, 150, 110, 80)], [[940, 60, 1060, 140]])).toEqual([]);
  expect(faults([says("lunch", 1230, 200, 110, 56), says("widow", 1310, 190, 110, 56)], [[1210, 96, 1420, 170]])).toEqual([]);
});
test("nor off the side of the page", () => {
  const all = [says("lunch", 1200, 200, 70, 56), says("boy", 1250, 260, 70, 56), says("widow", 1290, 190, 70, 56)].map((w): Says => ({ ...w, from: 1170, to: 1384, ends: true })), sign: Box = [1190, 96, 1384, 190];
  expect(faults(all, [sign])).toEqual([]);
  for (const [from, , to] of placed(all, talks(all, MOST, 1, [sign]))) expect([from >= 1140, to <= 1385]).toEqual([true, true]);
});
// The cage hangs over him and the page ends beside him: his "445 → 403" went past its edge, and "445 → 40" was read (a stranger, 12-24).
test("one alone at the page's edge says it under his face, whole and off nobody's sign", () => {
  const all: Says[] = [{ ...says("aunt", 1310, 250, 130, 80), from: 1210, to: 1384, ends: true }], sign: Box = [1210, 96, 1420, 190], out = talks(all, MOST, 1, [sign]);
  expect(faults(all, [sign])).toEqual([]);
  const [from, top, to] = placed(all, out)[0]!;
  expect([from >= 1210, to <= 1385, top >= 250 + 44]).toEqual([true, true, true]);
});
test("where nobody's words touch another's each stays where he was", () => {
  const out = talks([says("a", 500, 200, 80, 60), says("b", 900, 200, 80, 60)], MOST);
  expect([...out.values()].map(({ aside, up, beside }) => [aside, up, beside])).toEqual([[0, 0, 0], [0, 0, 0]]);
});
test("up to four on the lid, wherever they sit and however it hangs: every number is whole", () => {
  let seed = 7;
  const next = (): number => (seed = (seed * 16807) % 2147483647) / 2147483647, bad: string[] = [];
  for (let n = 0; n < 400; n++) {
    const many = 2 + Math.floor(next() * 3), steep = (next() - 0.5) * 220, seats = [0, 1, 2, 3, 4, 5, 6, 7, 8].sort(() => next() - 0.5).slice(0, many).sort((a, b) => a - b);
    const all = seats.map((p, i) => says(`${i}`, 416 + p * 76, 130 + steep * (p / 8 - 0.5) + (next() - 0.5) * 60, 70 + next() * 80, 56 + (next() < 0.5 ? 0 : 47)));
    for (const f of faults(all)) bad.push(`${n}: ${f}`);
  }
  expect(bad).toEqual([]);
});
