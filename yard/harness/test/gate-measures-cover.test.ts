// A gate's job makes every long measure its checks read, before they run (harness unit HW, gap 2). A check that reads a
// measure its gate's job does not make makes it in line, at the stage's end, on the stage end's own workers: slow, and
// not on the second machine. The HX check found two such (balance.pool-seen and content.pool-seen-census read the pool
// census; balance.no-cruise reads the census and the player's cause) when they landed. This reads each check's own
// source for the calls that make a measure in line and holds its registration (`Check.measures`) to them.

import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { openHarness } from "../checks/registry.ts";
import type { MeasureId } from "../checks/types.ts";

const CHECKS = resolve(import.meta.dirname, "..", "checks");

/** The measures a check's source makes in line when they are missing or stale. */
export function measuresMadeBy(src: string): readonly MeasureId[] {
  const made = new Set<MeasureId>();
  for (const m of src.matchAll(/readOrMake(?:<[^>]*>)?\(\s*game\s*,\s*ctx\s*,\s*"([a-z-]+)"/g)) made.add(m[1] as MeasureId);
  if (/readOrMakeTrust\(/.test(src)) made.add("player-cause");
  if (/\bmakeStrength\(/.test(src)) made.add("strength");
  if (/\bmakeTiers\(/.test(src)) made.add("strength-tiers");
  if (/\bmakeEnds\(/.test(src)) made.add("fight-ends");
  return [...made].sort();
}

function checkFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? (e.name === "test" ? [] : checkFiles(join(dir, e.name))) : e.name.endsWith(".check.ts") ? [join(dir, e.name)] : []));
}

describe("a gate's job makes what its checks read", () => {
  it("reads the calls that make a measure in line", () => {
    expect(measuresMadeBy(`const r = await readOrMake<M>(game, ctx, "pool-seen", "LN334"); const t = await readOrMakeTrust(ctx, game);`)).toEqual(["player-cause", "pool-seen"]);
    expect(measuresMadeBy(`await makeStrength(game, ctx); await makeTiers(game, ctx);`)).toEqual(["strength", "strength-tiers"]);
    expect(measuresMadeBy(`readLab(game, ctx, "census", "LN1")`)).toEqual([]);
  });

  it("states, for every check, each measure the check makes in line", async () => {
    const { checks } = (await openHarness(resolve(CHECKS, ".."))).registry;
    const missing: string[] = [];
    let read = 0;
    for (const file of checkFiles(CHECKS)) {
      const src = readFileSync(file, "utf8");
      const id = /\bid:\s*"([^"]+)"/.exec(src)?.[1];
      const made = measuresMadeBy(src);
      if (id === undefined || made.length === 0) continue;
      read += 1;
      const listed = new Set(checks.get(id)?.measures ?? []);
      for (const m of made) if (!listed.has(m)) missing.push(`${id} makes ${m} in line; its measures lack it`);
    }
    expect(read).toBeGreaterThanOrEqual(9);
    expect(missing).toEqual([]);
  });
});
