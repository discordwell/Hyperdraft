import { expect, it } from "vitest";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { askFor } from "../../../packages/wiki/bin/ask.ts";
import { game } from "../content/index.ts";
import { choices } from "../content/road.ts";
import { hints } from "../wiki/hints.ts";

const foes = Object.values(game.content.enemies);
const named = (names: readonly string[], text: string): string[] => names.filter((n) => new RegExp(`\\b${n}\\b`).test(text));

// KEEP 42 (2026-12-23).
it("what a player can read before he has met anybody names no foe past the first beacon and no choice in the dark water", async () => {
  const open = JSON.stringify((await askFor(readManifest("mothlight")))!.pages);
  const early = [...hints.play, ...hints.ways.flatMap((w) => w.lines), ...hints.mistakes].join(" ");
  const later = foes.filter((f) => !f.acts.includes(1)).map((f) => f.name);
  expect(later.length).toBeGreaterThan(10);
  expect(named([...later, ...choices.flatMap((c) => [c.name, ...c.answers.map((a) => a.says)])], open)).toEqual([]);
  expect(named(foes.map((f) => f.name), early)).toEqual([]);
});

// KEEP 42 (2026-12-23).
it("a hint against a foe has no number that is not that foe's own", () => {
  const numbers = (text: string): number[] => (text.match(/\d+/g) ?? []).map(Number);
  /** The numbers of its rules, and of the rules of those it comes back as. */
  const own = (id: string): number[] => {
    const rules = JSON.stringify(game.content.enemies[id as never]!.mech?.["foes"] ?? []), shapes = foes.filter((f) => f.id !== id && rules.includes(`"${f.id}"`));
    return [...numbers(rules.replace(/moth_\d/g, "").replace(/"says":"[^"]*"/g, "")), ...shapes.flatMap((f) => own(f.id))];
  };
  expect(Object.entries(hints.helps).flatMap(([id, says]) => numbers(says).filter((n) => n > 1 && !own(id).includes(n)).map((n) => `${game.content.enemies[id as never]!.name}: ${n} in "${says}"`))).toEqual([]);
});
