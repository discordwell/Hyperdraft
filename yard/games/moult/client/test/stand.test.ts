// A card that leaves the hand under the mouse leaves its place: the next one came to lie there, and the next press played it
// (a player, 2026-12-23: Cut in place of Plate).

import { expect, it } from "vitest";
import { placesAfter, withComing } from "../stand.ts";

it("keeps every other card where it was", () => {
  const one = placesAfter([1, 2, 3, 4], [1, 3, 4], true);
  expect(one).toEqual([1, null, 3, 4]);
  expect(placesAfter(one, [1, 4], true)).toEqual([1, null, null, 4]);
});
it("closes up where the mouse is not over the hand", () => {
  expect(placesAfter([1, 2, 3], [1, 3], false)).toEqual([1, 3]);
});
it("stands anew for a card that came, or a hand in another order", () => {
  expect(placesAfter([1, null, 3], [1, 3, 5], true)).toEqual([1, 3, 5]);
  expect(placesAfter([1, 2, 3], [3, 1], true)).toEqual([3, 1]);
});
it("has the places of the cards to come from the first card dealt on", () => {
  expect(withComing([], [], [1, 2, 3])).toEqual([null, null, null]);
  expect(withComing([1, 2], [1, 2], [1, 2, 3])).toEqual([1, 2, null]);
  expect(withComing([1, 2, 3], [1, 2, 3], [1, 2, 3])).toEqual([1, 2, 3]);
});
it("leaves a hand that is being put away where it stood", () => {
  expect(withComing([1, 2, 3], [1, 2, 3], [4, 5, 6, 7])).toEqual([1, 2, 3]);
  expect(withComing([1, null, 3], [1, 3], [1, 3])).toEqual([1, null, 3]);
});
