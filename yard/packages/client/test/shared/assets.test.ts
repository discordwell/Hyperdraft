// The asset catalog (SPEC §10, §16): catalog.gen.ts is the catalog content
// gives today; every enemy, card, relic and case has its keys; and every
// card's drawn motif differs from every other's, so no two faces look alike.

import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { noir } from "@yard/content-noir";
import { buildCatalog, catalogSource } from "../../src/shared/assets/catalog.ts";

describe("the asset catalog", () => {
  it("is up to date with content (run pnpm client:art when this fails)", () => {
    const file = readFileSync(new URL("../../src/shared/assets/catalog.gen.ts", import.meta.url), "utf8");
    expect(file).toBe(catalogSource(buildCatalog(noir.content)));
  });
});
