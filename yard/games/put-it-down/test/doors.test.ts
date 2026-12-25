// Who is still behind the doors: for everybody who goes home the next one gets on, and the floor is won when nobody is left there either.

import { expect, test } from "vitest";
import type { Rank } from "../../../packages/run/src/index.ts";
import { book } from "../content/index.ts";
import { type Fight, OWN, comesNow, own, people } from "../fight/beam.ts";
import { door } from "../fight/door.ts";
import { GROUPS, LATER, UPPER, laterOn } from "../fight/foes.ts";
import { saysOf } from "../fight/behind.ts";
import { act } from "./landing.ts";

const begun = (group: string, floor: number, foeHits = 1): Fight => door.start({ seed: 1, act: 1, rank: GROUPS[group]!.rank as Rank, group, foes: GROUPS[group]!.foes, deck: [], artifacts: [], health: 16, healthMax: 16, own: { late: false, floor }, rules: { offer: 0, mends: 0, price: 1, rest: 1, ...book.numbers.rules, foeHits } });
const strong = (f: Fight): Fight => ({ ...f, hold: [30, 30] });
/** The first of them wants next to nothing more, and is thrown. */
const sent = (f: Fight): Fight => act({ ...f, who: f.who.map((w) => ({ ...w, want: 1 })) }, "lift:1=1");

test("nobody waits on the first floor, and more of them the higher one gets", () => {
  expect([0, 1, 4, 5, 9, 12].map((n) => laterOn(n, false))).toEqual([0, 1, 1, 2, 3, 3]);
  expect([0, 1, 4, 5, UPPER, 12].map((n) => laterOn(n, true))).toEqual([0, 1, 1, 2, 3, 3]);
  expect(begun("rules", 0).waits).toEqual([]);
  expect(begun("rules", 9).waits.map((w) => w.id)).toEqual(LATER["rules"]);
});
test("when all who are on it have gone home the floor is not won while somebody waits, and the next ones are on it when the turn has ended", () => {
  const f = sent(begun("rules", 9));
  expect(people(f)).toEqual([]);
  expect(door.over(f)).toBeNull();
  // The end of the turn shows them before it comes.
  expect(people(door.forecast(strong(f))).map((w) => w.id)).toEqual(LATER["rules"]!.slice(0, f.crowd));
  const next = act(strong(f), "end");
  expect(people(next).map((w) => [w.id, w.place >= 0, w.side])).toEqual(f.waits.slice(0, f.crowd).map((w) => [w.id, true, w.side]));
  expect(next.waits).toHaveLength(f.waits.length - f.crowd);
});
test("on Hard, from the ninth floor on, the piano is heavier from the first turn, and where the whole floor is against them one more gets on as it ends; elsewhere nobody comes unasked", () => {
  const after = (group: string, floor: number, foeHits = 1): readonly unknown[] => ((f) => [own(f), people(f).length, comesNow(f), people(act(strong(f), "end")).length])(begun(group, floor, foeHits));
  const whole = Object.keys(GROUPS).find((g) => GROUPS[g]!.rank === "hard")!, all = GROUPS[whole]!.foes.length, regular = 0.5;
  expect([after(whole, UPPER), after(whole, UPPER - 1), after(whole, UPPER, regular)]).toEqual([[OWN + 1, all, true, all + 1], [OWN, all, false, all], [OWN, all, false, all]]);
  expect(after("rules", UPPER)).toEqual([OWN + 1, 2, false, 2]);
  expect([own(begun("lift", 12)), begun("lift", 12).waits]).toEqual([OWN + 1, []]);
});
test("the last of them gone, the floor is won", () => {
  const f = sent(begun("rules", 0));
  expect([people(f).length, door.over(f)]).toEqual([0, "won"]);
});
test("the sleeper is alone with nobody who jumps", () => {
  for (const [group, later] of Object.entries(LATER)) if (GROUPS[group]!.foes.includes("night")) expect(later).not.toContain("boy");
});
test("pointing at them says who comes, when, at which end, and who after that", () => {
  const f = begun("rules", 9), end = f.waits[0]!.side === 0 ? "his" : "her", then = "After that come the aunt with the crates and the widow who played.";
  expect(saysOf({ ...f, crowd: 3 })).toEqual({ title: "The boy", line: `Still behind the door. Comes out as this turn ends, and gets on at ${end} end. ${then}` });
  expect(saysOf(f)).toEqual({ title: "The boy", line: `Still behind the door. When one of them goes home, the next one gets on at ${end} end as the turn ends. ${then}` });
  expect(saysOf({ ...f, waits: f.waits.slice(0, 1) }).line).not.toContain("After");
});
