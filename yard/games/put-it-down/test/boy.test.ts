// The boy: he jumps as the lid tips, and the first throw of a turn passes under him.

import { expect, test } from "vitest";
import { act, landing, wants } from "./landing.ts";

const ON = [["boy", 2, 60], ["sitter", 6, 100]] as const;
const place = (f: ReturnType<typeof landing>, id: string): number => f.who.find((w) => w.id === id)!.place;

test("the first throw of a turn passes under him, the second takes him", () => {
  const f = act(landing([7, 7], ON, ["geton"]), "lift:1=1");
  expect([place(f, "boy"), wants(f)["boy"], place(f, "sitter")]).toEqual([2, 60, -1]);
  const g = act(act(f, "play:c1"), "lift:1=1");
  expect(wants(g)["boy"]).toBeLessThan(60);
});
test("a pull that only makes him jump moves nobody, and is free", () => expect(act(landing([7, 7], ON), "lift:1=6").tips).toBe(1));
test("whoever runs into him takes him along", () => expect(place(act(landing([7, 7], [["sitter", 2, 100], ["boy", 5, 60]]), "lift:1=3"), "boy")).toBe(-1));
test("he shows off to nobody: alone, or among boys, he slides", () => {
  expect(place(act(landing([7, 7], [["boy", 2, 60]]), "lift:1=5"), "boy")).toBe(-1);
  expect(act(landing([7, 7], [["boy", 2, 60], ["boy", 5, 60]]), "lift:1=5").who.every((w) => w.place < 0)).toBe(true);
});
