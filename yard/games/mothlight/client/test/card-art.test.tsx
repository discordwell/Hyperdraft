// The cards' pictures as documents: what a picture names is in it, and nothing in it answers to another picture's name.
// Two pictures inlined in one page share its names, and a gradient that finds the other's paints the wrong night.

import { describe, expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { cardArt, pictures } from "../card-art/index.ts";

const drawings = new Map([...Object.values(game.content.cards).map((c) => [c.id as string, cardArt(c)] as const), ...[...pictures].map(([key, draw]) => [`moth_${key}`, draw()] as const)]);
const named = (svg: string): string[] => [...svg.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]!);
const asked = (svg: string): string[] => [...svg.matchAll(/url\(#([^)]+)\)|href="#([^"]+)"/g)].map((m) => (m[1] ?? m[2])!);

describe("the cards' pictures", () => {
  it("draws every card there is, with no number missing", () => {
    for (const [id, svg] of drawings) expect(svg, id).not.toMatch(/NaN|undefined|Infinity/);
  });

  it("holds everything a picture asks for by name", () => {
    for (const [id, svg] of drawings) expect(asked(svg).filter((n) => !named(svg).includes(n)), id).toEqual([]);
  });

  it("paints nothing slow, and stays small", () => {
    for (const [key, draw] of pictures) {
      const svg = draw();
      expect(svg, key).not.toMatch(/<(filter|mask|animate|image|foreignObject)|style=/);
      expect(svg.length, key).toBeLessThan(7000);
    }
  });

  it("gives no two pictures a name in common", () => {
    const owner = new Map<string, string>();
    for (const [id, svg] of drawings) for (const n of named(svg)) { expect(owner.get(n) ?? id, n).toBe(id); owner.set(n, id); }
  });
});
