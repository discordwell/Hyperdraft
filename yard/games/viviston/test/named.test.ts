// The names of what her hands hold, on a phone's page of a run that has ended (reported 2026-12-25: they lay on one another's hands and on the signs of her way).

import { expect, test } from "vitest";
import { roomy } from "../look/named.ts";

const hand = (x: number, y: number) => [{ x: x - 20, y: y - 30 }, { x: x + 20, y: y - 30 }, { x: x + 20, y: y + 30 }, { x: x - 20, y: y + 30 }];
const seat = (name: string, x: number, line: number, own = hand(x, line - 40)) => ({ name, mid: x, half: 30, line, hangs: true, rim: own });
const names = (seats: readonly ReturnType<typeof seat>[], way = 300): readonly string[] => roomy(seats, 13, () => way).map((q) => q!.name);

test("a name with room for it is written", () => expect(names([seat("Shears", 100, 200), seat("Casting Rod", 200, 220)])).toEqual(["Shears", "Casting Rod"]));
test("one that would lie on the signs of her way is not, and the others stay", () => expect(names([seat("Shears", 100, 200), seat("Wreck Lance", 200, 290)])).toEqual(["Shears", ""]));
test("nor is one that would lie on another hand, but its own never takes it away", () => {
  expect(names([seat("Good Riddance", 100, 200), seat("Flaying Edge", 130, 260, hand(130, 205))])).toEqual(["", "Flaying Edge"]);
  expect(names([seat("Slender Hand", 100, 200, hand(100, 205))])).toEqual(["Slender Hand"]);
});
