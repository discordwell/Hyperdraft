// The page's tables of its pictures, cut for a build (scripts/tables.ts). Regression (the owner's line, 2026-12-22): the
// tables grew with every painting and came whole before the first scene, a second and a half of it by the evening.

import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { noir } from "@yard/content-noir";
import { describe, expect, it } from "vitest";
import { CATALOG } from "../../src/shared/assets/catalog.gen.ts";
import { openingCases } from "../../src/shared/assets/next.ts";
import type { Tables } from "../../src/shared/assets/tables.ts";

const at = (path: string): string => fileURLToPath(new URL(`../../${path}`, import.meta.url));
const bodies = readdirSync(at("public/bodies")).map((f) => `bodies/${f}`);

function cut(more: readonly string[] = []): { readonly first: Tables; readonly rest: readonly Tables[]; readonly all: Tables } {
  const names = [...new Set([...CATALOG.map((r) => r.file), ...more])];
  const real = Object.fromEntries(names.map((n) => [n, `${n}.webp`]));
  const hashes = Object.fromEntries([...names.map((n) => `art/B/${n}.webp`), ...bodies, "audio/sfx/hit.0.wav"].map((f) => [f, "00000000"]));
  const manifest = { stage: { spritePxPerUnit: 1000 }, characters: Object.fromEntries(CATALOG.filter((r) => r.kind === "char").map((r) => [r.file.split(".")[1]!, {}])), people: {}, backgrounds: {}, hub: { "map/harrow": {} } };
  const { first, rest } = JSON.parse(execFileSync(process.execPath, [at("scripts/tables.ts")], { input: JSON.stringify({ hashes, manifest, real }), encoding: "utf8", maxBuffer: 64 << 20 })) as { first: Tables; rest: Tables[] };
  return { first, rest, all: { ...rest[0]!, hashes: Object.assign({}, ...rest.map((t) => t.hashes)) as Tables["hashes"], manifest: Object.assign({}, ...rest.map((t) => t.manifest)) as Tables["manifest"] } };
}

describe("the page's tables", () => {
  it("know the opening's pictures from the start, and the rest once the rest has come", () => {
    const { first, all: rest } = cut();
    for (const id of openingCases(noir.content)) {
      const c = noir.content.cases[id as keyof typeof noir.content.cases]!;
      expect(first.hashes, id).toHaveProperty([`art/B/${CATALOG.find((r) => r.key === `bg/case/${id}`)!.file}.webp`]);
      for (const e of [c.enemies, ...c.waves.map((w) => w.enemies)].flat()) expect(first.hashes, `${id}: ${e.enemy}`).toHaveProperty([`art/B/${CATALOG.find((r) => r.key === `char/${e.enemy}/idle`)!.file}.webp`]);
    }
    for (const c of noir.content.starterDeck) expect(first.hashes).toHaveProperty([`art/B/card.${c}.webp`]);
    expect(first.hashes).toHaveProperty(["bodies/char.augie.idle.bin"]);
    // Dominic and Cap dig in Box Forty-One under their own names.
    expect(first.made).toEqual(expect.arrayContaining(["char.dominic.idle", "char.cap.idle", "char.augie.idle"]));
    expect(first.hashes).toHaveProperty(["audio/sfx/hit.0.wav"]);
    expect(first.cases).toEqual(openingCases(noir.content));
    expect(rest.cases).toBeNull();
    expect(Object.keys(first.hashes).filter((k) => k in rest.hashes)).toEqual([]);
    expect(rest.hashes).toHaveProperty(["art/B/bg.act.3.webp"]);
    expect(rest.manifest).toHaveProperty(["hub", "map/harrow"]);
  });

  it("weigh nothing more before the first scene for a painting more", () => {
    const [was, now] = [cut(), cut(["char.somebody_new.idle", "bg.case.somewhere_new"])];
    expect(now.first).toEqual(was.first);
    // And a returning player fetches again only where the new ones lie.
    expect(now.rest.filter((t, i) => JSON.stringify(t) !== JSON.stringify(was.rest[i])).length).toBeLessThanOrEqual(2);
    expect(now.all.hashes).toHaveProperty(["art/B/char.somebody_new.idle.webp"]);
  });
});
