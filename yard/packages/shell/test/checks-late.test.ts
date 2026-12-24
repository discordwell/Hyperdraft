// What only a page under test reads of a game, its scripted frames and its facts, is no part of the script a player
// waits for (node/checks.ts, src/hooks/checks.ts). Regression (2026-12-22): the two, and the rules' examples, were 17 KB
// of the first script of one game and more of another's, on a line that brings 60 to 90 KB a second.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { readManifest } from "../../core/node/manifest.ts";
import { shellGameIds } from "../node/load.ts";
import { canBeLate, yardChecks } from "../node/checks.ts";
import type { GameClient, GameShape } from "../src/game.ts";
import { checksOf, fetchChecks } from "../src/hooks/checks.ts";
import { tiny } from "./fixture/game.tsx";

describe("a game's frames and facts", () => {
  const { frames, facts } = checksOf(tiny as unknown as GameClient<GameShape>)!;
  const built = { ...tiny, frames: async () => frames, facts: async () => facts } as unknown as GameClient<GameShape>;

  it("are read at once where the client carries them, and fetched where a built page has the way to them", async () => {
    expect(checksOf(built)).toBeNull();
    expect(await fetchChecks(built)).toEqual({ frames, facts });
    expect(await fetchChecks(tiny as unknown as GameClient<GameShape>)).toEqual({ frames, facts });
  });

  it("come late to every game's page that has any", () => {
    const entries = shellGameIds().map((id) => ({ id, client: readFileSync(join(readManifest(id).root, readManifest(id).client!), "utf8") }));
    const has = entries.filter((e) => /from "\.\/facts\.tsx"/.test(e.client));
    expect(has.length).toBeGreaterThan(5);
    expect(has.filter((e) => !canBeLate(e.client)).map((e) => e.id)).toEqual([]);
  });

  it("are given whole to an entry that takes something else of theirs", () => {
    expect(canBeLate('import { facts, frames } from "./facts.tsx";')).toBe(true);
    expect(canBeLate('import { facts, frames, PLAN_SEEDS } from "./facts.tsx";')).toBe(false);
    expect(canBeLate('import { frames } from "./pages.tsx";')).toBe(false);
  });

  it("are fetched by the file beside the entry, and by no other's import of it", () => {
    const entry = join(readManifest("stub").root, readManifest("stub").client!);
    const p = yardChecks(entry) as unknown as { resolveId(id: string, importer: string): string | null; load(id: string): string | null };
    const late = p.resolveId("./facts.tsx", entry)!;
    expect(p.load(late)).toMatch(/export const facts = \(\) => import\("[^"]*\/facts\.tsx"\)\.then\(\(m\) => m\.facts\);/);
    expect(p.resolveId("./facts.tsx", entry.replace("index.tsx", "views.tsx"))).toBeNull();
    expect(p.resolveId("./views.tsx", entry)).toBeNull();
  });
});
