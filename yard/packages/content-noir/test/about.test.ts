// Whom the map shows for a case he has not come to (core observe.ts `whoItIsAbout`).
import { enemiesOfCase, whoItIsAbout } from "@yard/core";
import { expect, it } from "vitest";
import { noir } from "../src/index.ts";

// Regression (a newcomer, 2026-12-28): the last case of Act 3 stood on the map as Caspar Lund, who is in it only for one who
// let him go; he met another man, and nobody ever said who Lund was.
it("the one a case is about is there for everybody", () => {
  const always = (c: (typeof cases)[number]) => ({ ...c, enemies: c.enemies.filter((s) => s.ifFlag === undefined && s.ifFists === undefined), waves: c.waves.map((w) => ({ ...w, enemies: w.enemies.filter((s) => s.ifFlag === undefined && s.ifFists === undefined) as unknown as typeof w.enemies })) });
  const cases = Object.values(noir.content.cases);
  const absent = cases.filter((c) => {
    const who = whoItIsAbout(noir, c.id);
    return who !== null && !enemiesOfCase(noir.content, always(c)).has(who.enemy);
  });
  expect(absent.map((c) => c.id)).toEqual([]);
});
