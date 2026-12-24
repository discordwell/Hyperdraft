// "A hint that is not true is worse than none" (the lead, 2026-12-24). Whether one is good advice no test can say; that it speaks of
// things the game has, and takes its numbers from the game, this one does.

import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { game } from "../content/index.ts";
import { hints } from "../wiki/hints.ts";

const { cards, relics, enemies } = game.content;

it("every card, relic and foe a hint names is in the game", () => {
  expect(hints.ways.flatMap((w) => w.cards).filter((id) => !(id in cards))).toEqual([]);
  expect(hints.ways.flatMap((w) => w.relics).filter((id) => !(id in relics))).toEqual([]);
  expect(Object.keys(hints.helps).filter((id) => !(id in enemies))).toEqual([]);
  const without = Object.keys(enemies).filter((id) => !(id in hints.helps));
  if (without.length > 0) console.log(`no hint yet for: ${without.join(", ")}`);
});

it("no number in a hint is typed: each is put in from the game", () => {
  const source = readFileSync(new URL("../wiki/hints.ts", import.meta.url), "utf8").replace(/^\s*(?:\/\/|\/?\*).*$/gm, "");
  const lines = [...source.matchAll(/"[^"\n]*"|`[^`]*`/g)].map(([said]) => said.replace(/\$\{[^}]*\}/g, "")).filter((said) => said.includes(" "));
  expect(lines.length).toBeGreaterThan(Object.keys(hints.helps).length);
  expect(lines.filter((said) => /\d/.test(said))).toEqual([]);
});
