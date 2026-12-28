// Nothing one presses is out of a finger's reach: on the map of any run and on a fight's page, on a desk and on a phone held sideways, each is as large
// as a finger, on the page, and lies on no other.

import { expect, test } from "vitest";
import type { MapFacts, Rect } from "../../../packages/shell/src/game.ts";
import { engine } from "../client/engine.ts";
import { phoneHigh, plan } from "../client/house.ts";
import { TAP, laidRungs, phoneFight } from "../client/phone.ts";
import { TOP } from "../fight/beam.ts";

const PHONES = [[712, 300], [740, 360], [844, 390], [932, 430]] as const;
/** What is wrong with where they lie. */
const faults = (all: readonly Rect[], w: number, h: number, least = TAP): readonly string[] => all.flatMap((a, i) => [
  ...(Math.min(a.w, a.h) < least ? [`${i} is ${a.w} by ${a.h}`] : []), ...(a.x < 0 || a.y < 0 || a.x + a.w > w || a.y + a.h > h ? [`${i} is off the page`] : []),
  ...all.slice(i + 1).flatMap((b, k) => (a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y ? [] : [`${i} lies on ${i + 1 + k}`])),
]);

test("every stop of the map", () => {
  for (let seed = 1; seed <= 20; seed++) for (const act of [1, 2]) {
    const { stops } = engine.observe(engine.newRun({ seed, difficulty: "regular", variant: null }, engine.profiles.fresh)).chart;
    const map: MapFacts = { at: null, kinds: {}, next: [], stops: stops.map(({ id, kind, row, col }) => ({ id, kind, row, col })), paths: stops.flatMap((s) => s.next.map((n) => [s.id, n] as const)) };
    for (const [w, h, phone] of [[1728, 898, false], [1440, 764, false], [356, 794, false], ...PHONES.map(([w]) => [w, phoneHigh(map, act), true] as const)] as const) {
      const p = plan(map, act, w, h, phone);
      expect(faults(stops.map(({ id }) => ({ x: p.at(id).x - p.sign.w / 2, y: p.at(id).y - p.sign.h / 2, w: p.sign.w, h: p.sign.h })), w, h), `${seed} at ${w}, act ${act}`).toEqual([]);
    }
  }
});

test.each(PHONES)("the hand, END TURN, UNDO, the piles and the rungs on a phone of %i by %i", (w, h) => {
  const { row, end, undo, piles } = phoneFight({ w, h });
  expect(faults([row, end, undo, ...piles], w, h)).toEqual([]);
  for (const right of [false, true]) for (let n = 1; n <= TOP; n++) expect(faults([laidRungs({ w, h }, n, right)].flatMap(({ x, y, w: wide, each }) => Array.from({ length: n }, (_, i) => ({ x, y: y + i * each, w: wide, h: each }))), w, h, 36)).toEqual([]);
});
