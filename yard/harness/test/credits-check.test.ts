// The credits check (harness/checks/page/credits-shown.check.ts; B5.26-licence; asks G5-shell-credits, T1-credits,
// T2-credit-3125, T2-credit-wiki) on the frame fixture: a bible line credited on the game's page and in its wiki passes;
// the same line credited nowhere fails on both; a graphics stage reads the page alone and a words stage the wiki alone;
// a game that names no source passes, having nothing to credit.

import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Registry } from "../checks/registry.ts";
import { openHarness } from "../checks/registry.ts";
import type { Ctx, Verdict } from "../checks/types.ts";
import { STAMP } from "../checks/screen/test/ctx.ts";
import { game as scaffold } from "../scaffold/content/index.ts";
import { FIXTURE, plantedRoot } from "../plants/page/base.ts";
import { plantBible } from "../plants/page/credit-missing.plant.ts";
import { LINE } from "../../games/stub-frame/client/planted/credit.ts";

const HARNESS = join(import.meta.dirname, "..");
let registry: Registry;
let root: string;
const ctx = (stage: string | null = null): Ctx => ({ gameId: FIXTURE, plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 1, plant: null, stage });
beforeAll(async () => {
  registry = (await openHarness(HARNESS)).registry;
  root = mkdtempSync(join(tmpdir(), "yard-credits-"));
});
afterAll(() => rmSync(root, { recursive: true, force: true }));

const check = () => registry.checks.get("page.credits-shown")!;
const codes = (v: Verdict) => [...new Set((v.faults ?? []).map((f) => f.code))].sort();

/** The fixture's root with the bible line, its client and wiki crediting it. */
function credited(stage: string | null): Ctx {
  const c = plantedRoot(ctx(stage), "credited", "yard/games/stub-frame/client/planted/credited.tsx");
  plantBible(c, LINE);
  const manifest = join(c.root, "games", FIXTURE, "game.json");
  writeFileSync(manifest, JSON.stringify({ id: FIXTURE, title: "Stub, dressed", hook: "The scaffold's pack, dressed as a video.", pack: { module: "yard/harness/scaffold/content/index.ts", export: "game" }, client: "yard/games/stub-frame/client/planted/credited.tsx", wiki: "yard/games/stub-frame/client/planted/credited-wiki.ts" }));
  return c;
}

describe("what the game takes is credited in the game and its wiki", () => {
  it("registers, refused by nothing", () => {
    expect(registry.refused.filter((r) => r.id === "page.credits-shown")).toEqual([]);
    expect(check().cls).toBe("gate");
  });

  it("passes a bible line credited on the game's page, reached from the title and the settings, and on the wiki's", async () => {
    const v = await check().run(scaffold, credited(null));
    expect(v.faults ?? [], v.evidence).toEqual([]);
    expect(v.state).toBe("pass");
    expect(v.examined).toBe(1);
  }, 300_000);

  it("fails the line credited nowhere, on both, and reads only the lane's own half at a graphics or a words stage", async () => {
    const made = await registry.plants.get("page.credit-missing")!.make(scaffold, ctx());
    const both = await check().run(made.game, made.ctx);
    expect(both.state).toBe("fail");
    expect(codes(both)).toEqual(["credits.no-wiki", "credits.page-missing"]);
    const page = await check().run(made.game, { ...made.ctx, stage: "T7" });
    expect(codes(page)).toEqual(["credits.page-missing"]);
    const wiki = await check().run(made.game, { ...made.ctx, stage: "W1" });
    expect(codes(wiki)).toEqual(["credits.no-wiki"]);
  }, 300_000);

  // The HV check, not held 2: a share-alike source credited as the bible writes it said nothing of sharing alike.
  it("fails a share-alike line credited with no word that what is made from it is shared alike, on both", async () => {
    const made = await registry.plants.get("page.share-alike-unsaid")!.make(scaffold, ctx());
    const v = await check().run(made.game, made.ctx);
    expect([v.state, codes(v)]).toEqual(["fail", ["credits.page-missing", "credits.wiki-missing"]]);
    expect((v.faults ?? []).every((f) => /names a share-alike licence, and its credit does not say/.test(f.message))).toBe(true);
  }, 300_000);

  it("passes a game that names no source", async () => {
    const v = await check().run(scaffold, ctx());
    expect(v.state, v.evidence).toBe("pass");
    expect(v.examined).toBe(0);
  }, 300_000);
});
