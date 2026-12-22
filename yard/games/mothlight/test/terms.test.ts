// The wiki in the page keeps what the game keeps for the player to find (wiki/index.ts, wiki/terms.ts): who waits past
// the first beacon, the page of what rises as a boss falls, and what is in the dark water. And a line of its terms that
// speaks of every card holds for every card.
// From yard/: node_modules/.bin/vitest run --config vitest.config.ts games/mothlight/test/terms.test.ts

import { describe, expect, it } from "vitest";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { askFor } from "../../../packages/wiki/bin/ask.ts";
import { game } from "../content/index.ts";
import { choices } from "../content/road.ts";
import { wikiData } from "../wiki/index.ts";

const file = (await askFor(readManifest("mothlight")))!;
const foes = Object.values(game.content.enemies);
/** What a boss alone turns into: the Choristers a fallen boss calls have fights of their own in her act. */
const shapes = new Set(Object.values(wikiData.comesBack!).flat().filter((id) => !file.later!.some((p) => p.id === `e:${id}`)));
const open = JSON.stringify(file.pages);
const named = (names: readonly string[], text: string): string[] => names.filter((n) => new RegExp(`\\b${n}\\b`).test(text));

describe("the wiki in the page", () => {
  it("names nobody who waits past the first beacon until the run has come there", () => {
    const later = foes.filter((f) => !shapes.has(f.id) && !f.acts.includes(1));
    expect(later.length).toBeGreaterThan(10);
    expect(named(later.map((f) => f.name), open)).toEqual([]);
    expect(file.later!.map((p) => p.id).sort()).toEqual(later.map((f) => `e:${f.id}`).sort());
  });

  // Its plate says so from the start, and its page with it (the lead of Mothlight, 2026-12-22).
  it("says on a boss's own page alone that it comes back, and has the page of what rises once that has stood in front of the player", () => {
    expect(shapes.size).toBeGreaterThan(5);
    const bosses = foes.filter((f) => wikiData.comesBack![f.id] !== undefined);
    const pageOf = (id: string) => file.later!.find((p) => p.id === `e:${id}`)!;
    expect(named(foes.filter((f) => shapes.has(f.id)).map((f) => f.name), JSON.stringify([file.pages, file.later!.filter((p) => !bosses.some((b) => p.id === `e:${b.id}`))]))).toEqual([]);
    for (const b of bosses) expect(pageOf(b.id).text, b.name).toContain(`Comes back: ${b.traits!.find((t) => t.id === "returns")!.says}`);
    for (const id of shapes) expect(file.met!.find((p) => p.id === `e:${id}`)?.met, id).toEqual([`e:${id}`]);
  });

  it("says nothing of what waits in the dark water", () => {
    expect(open).not.toMatch(/ambush/i);
    expect(named(choices.flatMap((c) => [c.name, ...c.answers.map((a) => a.says)]), open)).toEqual([]);
  });
});

describe("what a term's page says of every card", () => {
  const cards = Object.values(game.content.cards);
  const ops = (v: unknown): readonly Readonly<Record<string, unknown>>[] => (typeof v !== "object" || v === null ? [] : Array.isArray(v) ? v.flatMap(ops) : [v as Readonly<Record<string, unknown>>, ...Object.values(v).flatMap(ops)]);

  it("holds: an attack does damage or puts a status on the foe it is aimed at, and a skill does no damage", () => {
    for (const c of cards) {
      if (c.type !== "attack" && c.type !== "skill") continue;
      const does = ops(c.base.effect);
      const damage = does.some((o) => o["op"] === "damage");
      const puts = does.some((o) => o["op"] === "applyStatus" && (o["target"] as { readonly sel?: string }).sel === "chosen");
      expect({ card: c.name, attack: c.type === "attack" }).toEqual({ card: c.name, attack: damage || puts });
    }
  });
});
