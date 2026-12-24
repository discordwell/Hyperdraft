// The sailor: he slides where it slopes 3 or 4, and where it is steeper his rope is round it and he holds on.

import { expect, test } from "vitest";
import { act, landing, wants } from "./landing.ts";

test("a slope of 3 or 4 takes him, a steeper one does not", () => {
  const moved = [2, 3, 4, 5, 6].map((k) => wants(act(landing([7, 7], [["sailor", 1, 90]]), `lift:1=${7 - k}`))["sailor"]! < 90);
  expect(moved).toEqual([false, true, true, false, false]);
});
test("whoever runs into him takes him along, however steep it is", () => {
  const f = act(landing([7, 7], [["sitter", 0, 200], ["sailor", 3, 200]]), "lift:1=1");
  expect(f.who.find((w) => w.id === "sailor")!.place).toBe(-1);
});
