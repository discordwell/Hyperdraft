// Whose shells hang before a run (shells.ts).
import { expect, it } from "vitest";
import { namespaceOf, storageKey } from "../../../../packages/shell/src/game.ts";
import { brokeBefore } from "../shells.ts";

const ns = namespaceOf("moult");
const browser = (kept: Readonly<Record<string, string>>) => {
  const all = new Map(Object.entries(kept).map(([k, v]) => [storageKey(ns, k), v]));
  return { getItem: (k: string) => all.get(k) ?? null, setItem: (k: string, v: string) => void all.set(k, v), removeItem: (k: string) => void all.delete(k) };
};

it("whoever had come to the second act before there were shells to win has those of the first act's bosses met by then, and of none met later", () => {
  const old = browser({ reached: "2", stood: '["watchman","dor","forty_legs","porter"]' }), fresh = browser({ reached: "1", stood: '["watchman","stag"]' });
  for (const look of [1, 2]) expect([brokeBefore(old), brokeBefore(fresh), brokeBefore(null)], `look ${look}`).toEqual([["dor", "forty-legs"], [], []]);
  for (const b of [old, fresh]) { b.setItem(storageKey(ns, "reached"), "3"); b.setItem(storageKey(ns, "stood"), '["stag","dor","forty_legs","hornet"]'); }
  expect([brokeBefore(old), brokeBefore(fresh)]).toEqual([["dor", "forty-legs"], []]);
});
