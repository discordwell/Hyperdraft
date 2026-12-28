import { readdirSync } from "node:fs";
import { expect, test } from "vitest";
import { inOrder } from "../client/ahead.ts";

// Pictures came when they were first drawn, and then a landing of the floors above and four keys came before the people of the first one (12-24, on a slow line).
test("every picture is fetched ahead, and whoever is seen on the first landing before all that is seen later", () => {
  const names = readdirSync(new URL("../art", import.meta.url)).filter((n) => n.endsWith(".webp")).map((n) => n.slice(0, -5)), all = inOrder(names), at = (...of: readonly string[]): number[] => of.map((n) => all.indexOf(n));
  expect([...all].sort()).toEqual([...names].sort());
  const comes = at("bg.fight.low", "grand", "mover.0.shoulder", "mover.1.shoulder", "foe.sitter.sits", "foe.aunt.stands", "foe.boy.climbs");
  expect(Math.min(...comes)).toBeGreaterThanOrEqual(0);
  expect(Math.max(...comes)).toBeLessThan(Math.min(...at("mover.0.low", "card.brace", "bg.fight", "bg.offer", "bg.lost", "bg.won")));
});
