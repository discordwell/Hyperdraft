// The noir game's variants folder (docs/yard/harness/DESIGN.md 5.6, BUILD.md V1): a variant is a file of overrides by
// path, one file a variant, read into the same structure as a named tuning. Every file the folder holds is a variant
// the game lists, in the folder's order, and each reads back as the named tuning the game plays.

import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { knownVariant, readVariant, variantFileFaults, variantsOf } from "@yard/core";
import { noir } from "../src/index.ts";
import { EXTRA_LOOSE, LOOSE, VARIANT_FILES } from "../variants/index.ts";

const folder = fileURLToPath(new URL("../variants/", import.meta.url));

describe("the variants folder", () => {
  it("lists every file it holds, loose first, and the game offers them in that order", () => {
    const files = readdirSync(folder)
      .filter((f) => f.endsWith(".ts") && f !== "index.ts")
      .map((f) => f.slice(0, -3))
      .sort();
    expect([...VARIANT_FILES].sort()).toEqual(files);
    expect(VARIANT_FILES[0]).toBe("loose");
    expect(noir.tunings?.list.map((t) => t.name)).toEqual(VARIANT_FILES);
    expect(variantsOf(noir).map((v) => [v.name, v.title, v.isDefault])).toEqual([
      ["loose", "Loose", true],
      ["extra-loose", "Extra loose", false],
    ]);
  });

  it("reads each file into the named tuning the game plays", () => {
    expect(LOOSE).toEqual({ name: "loose", title: "Loose", about: LOOSE.about, sets: {} });
    expect(EXTRA_LOOSE.name).toBe("extra-loose");
    expect(readVariant("extra-loose", { title: EXTRA_LOOSE.title, about: EXTRA_LOOSE.about, sets: EXTRA_LOOSE.sets })).toEqual(EXTRA_LOOSE);
  });

  it("refuses a file that is not a variant, with the reason", () => {
    expect(variantFileFaults("loose", { title: "Loose", about: "x", sets: {} })).toEqual([]);
    expect(variantFileFaults("Extra Loose", { title: "x", about: "x", sets: {} })[0]).toMatch(/lower-case words/);
    expect(variantFileFaults("x", { title: "", about: "x", sets: {} })).toEqual(["its title is missing"]);
    expect(variantFileFaults("x", { title: "X", about: "x", sets: { "cards.jab.base.cost": { n: 1 } } })[0]).toMatch(/is not a number/);
    expect(variantFileFaults("x", { name: "y", title: "X", about: "x", sets: {} })[0]).toMatch(/not its file's name/);
    expect(variantFileFaults("x", { title: "X", about: "x", sets: {}, odds: 3 })[0]).toMatch(/does not take/);
    expect(() => readVariant("x", null)).toThrow(/holds an object/);
  });

  it("names a variant from an address or a flag only when the game has it", () => {
    expect(knownVariant(noir, "extra-loose")).toBe("extra-loose");
    expect(knownVariant(noir, "tight")).toBeNull();
    expect(knownVariant(noir, "")).toBeNull();
    expect(knownVariant(noir, null)).toBeNull();
  });
});
