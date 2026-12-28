// The new look stood on a page of its own and kept its runs under a name of its own; when it became the game they came along (2026-12-24).

import { expect, test } from "vitest";
import { bringOver, ownKey } from "../client/keys.ts";

const kept = (from: Readonly<Record<string, string>>) => {
  const m = new Map(Object.entries(from));
  return { m, get length() { return m.size; }, key: (i: number) => [...m.keys()][i] ?? null, getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};

test("a run begun on the page of the new look goes on in the game, and one that lay there stands aside", () => {
  const s = kept({ "yard.look.viviston.save": "new", "yard.look.viviston.settings": "loud", "yard.look.viviston.went": "1", "yard.viviston.save": "old", "yard.viviston.settings": "quiet", "yard.delve.save": "other" });
  bringOver(s);
  expect([ownKey("save"), ownKey("aside"), ownKey("settings"), ownKey("went"), "yard.delve.save"].map((k) => s.getItem(k))).toEqual(["new", "old", "quiet", "1", "other"]);
  // Once: the run that is played on from there is not written over the next time.
  s.setItem(ownKey("save"), "further"); bringOver(s);
  expect(s.getItem(ownKey("save"))).toBe("further");
});

test("a run of the game itself stays where it is when the new look kept none", () => {
  const s = kept({ "yard.viviston.save": "old", "yard.look.viviston.went": "1" });
  bringOver(s);
  expect([s.getItem(ownKey("save")), s.getItem(ownKey("aside"))]).toEqual(["old", null]);
});
