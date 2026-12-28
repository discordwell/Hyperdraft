// What stands before the title is asked for by name from the page's own file, and all of that comes before anything can be pressed.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { expect, it } from "vitest";

const ROOT = join(import.meta.dirname, "..");
const ASKS = /^(?:import|export)\s+(?!type\b)(?:[^"';]*?\bfrom\s+)?["'](\.[^"']+\.tsx?)["']/gm;

/** Every file of the game that comes with this one, and by which other. */
function comesWith(first: string): ReadonlyMap<string, string | null> {
  const by = new Map<string, string | null>([[first, null]]);
  for (const file of by.keys())
    for (const [, asked] of readFileSync(join(ROOT, file), "utf8").matchAll(ASKS)) {
      const to = relative(ROOT, join(ROOT, dirname(file), asked!));
      if (!to.startsWith("..") && !by.has(to) && existsSync(join(ROOT, to))) by.set(to, file);
    }
  return by;
}

// Regression (2026-12-24): the chart drew a wreck as the fight draws it and asked for that by name. The first script grew by a fifth, and nobody saw it but whoever has a slow line.
// What a page needs of the fight besides comes behind the title: `useFights`, `useRest` (client/behind.ts).
it("has of the fight no more than these four small files", () => {
  const all = comesWith("client/index.tsx"), fight = [...all.keys()].filter((file) => /^(client\/fight|ship-painted)\/|^client\/(fights|rest)\.tsx$/.test(file));
  expect(fight.map((file) => `${file}, asked for by ${all.get(file)}`).sort()).toEqual([
    expect.stringContaining("client/fight/chains.ts,"), expect.stringContaining("client/fight/gape.ts,"), expect.stringContaining("client/fight/gold.ts,"), expect.stringContaining("client/fight/seam.ts,"),
  ]);
});
