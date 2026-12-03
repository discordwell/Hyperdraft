// The asset catalog (SPEC §10, §16): catalog.gen.ts is the catalog content
// gives today; every enemy, card, relic and case has its keys; and every
// card's drawn motif differs from every other's, so no two faces look alike.

import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { noir } from "@yard/content-noir";
import { buildCatalog, catalogSource } from "../../src/shared/assets/catalog.ts";
import { motifSvg } from "../../src/shared/assets/draw/motif.ts";
import { hashId } from "../../src/shared/assets/draw/seed.ts";

describe("the asset catalog", () => {
  it("is up to date with content (run pnpm client:art when this fails)", () => {
    const file = readFileSync(new URL("../../src/shared/assets/catalog.gen.ts", import.meta.url), "utf8");
    expect(file).toBe(catalogSource(buildCatalog(noir.content)));
  });

  it("has a key for every enemy pose, card, relic and case", () => {
    const keys = new Set(buildCatalog(noir.content).map((r) => r.key));
    const c = noir.content;
    for (const id of Object.keys(c.enemies)) expect(keys.has(`char/${id}/idle`), id).toBe(true);
    for (const id of Object.keys(c.cards)) expect(keys.has(`card/${id}`), id).toBe(true);
    for (const id of Object.keys(c.relics)) expect(keys.has(`relic/${id}`), id).toBe(true);
    for (const id of Object.keys(c.cases)) expect(keys.has(`bg/case/${id}`), id).toBe(true);
    for (const pose of ["idle", "boot", "lens", "lips", "key", "book", "drink", "hurt"]) expect(keys.has(`char/augie/${pose}`)).toBe(true);
  });

  it("draws a different motif for every card", () => {
    const seen = new Map<number, string>();
    for (const def of Object.values(noir.content.cards)) {
      const h = hashId(motifSvg(def, def.type === "junk" ? [] : def.symbols, 1));
      expect(seen.get(h), `${def.id} draws like ${seen.get(h)}`).toBeUndefined();
      seen.set(h, def.id);
    }
    expect(seen.size).toBe(Object.keys(noir.content.cards).length);
  });
});
