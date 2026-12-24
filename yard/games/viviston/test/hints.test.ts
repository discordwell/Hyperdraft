// What the wiki tells a player beside the rules (asked for so, 2026-12-24): no ship is missing, whoever is named is there, and each line is short and in the words of the game.

import { expect, test } from "vitest";
import { CARDS } from "../content/cards.ts";
import { FOE_NAMES, KINDS } from "../content/foes.ts";
import { hints } from "../wiki/hints.ts";

const LONGEST = 160;
const lines = [...hints.play, ...hints.ways.flatMap((w) => [w.name, ...w.lines]), ...hints.mistakes, ...Object.values(hints.helps)];

// Those of acts 2 and 3 follow.
const LATER = new Set(Object.keys(KINDS).filter((id) => (KINDS[id]?.act ?? 0) > 1 || ["pigeon", "turretA", "turretB", "turretC", "turretD", "cable", "porter", "station"].includes(id)));
test("every ship has its line, and nobody else has one", () => {
  expect(Object.keys(hints.helps).sort()).toEqual(Object.keys(KINDS).filter((id) => !LATER.has(id)).sort());
});

test("a way to win is built on parts there are", () => {
  for (const w of hints.ways) { expect(w.cards, w.name).not.toHaveLength(0); for (const id of w.cards ?? []) expect(CARDS[id], `${w.name}: ${id}`).toBeDefined(); }
});

test("each line is short, and has none of the words the board does not use", () => {
  for (const line of lines) {
    expect(line.length, line).toBeLessThanOrEqual(LONGEST);
    expect(line).not.toMatch(/\b(?:things?|counts?|foes?|racks?|shoots?|fires?|shots?|enem(?:y|ies))\b/i);
  }
});

test("no line names a ship, for nobody hears of one before it comes", () => {
  const ships = Object.entries(FOE_NAMES).filter(([id]) => KINDS[id]?.act !== 0).map(([, name]) => name);
  for (const line of lines) for (const name of ships) expect(line).not.toMatch(new RegExp(`\\b${name}\\b`));
});
