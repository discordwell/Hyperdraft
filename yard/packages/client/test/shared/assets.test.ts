// The asset catalog (SPEC §10, §16): catalog.gen.ts is the catalog content
// gives today; every enemy, card, relic and case has its keys; and every
// card's drawn motif differs from every other's, so no two faces look alike.

import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { noir } from "@yard/content-noir";
import { buildCatalog, catalogSource } from "../../src/shared/assets/catalog.ts";
import { emblemObject, frameOf } from "../../src/shared/assets/draw/emblem.ts";
import { objectOf } from "../../src/shared/assets/draw/objects.ts";
import { motifPath, motifSvg } from "../../src/shared/assets/draw/motif.ts";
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

  // A hash differs for any change, so it could not catch what the verifier saw by eye (2026-12-03, VERIFY-client
  // defect 11): every relic the same medallion with a tiny mark, and most attacks the same fist. These compare what
  // is drawn: a relic's frame and object, a card's object.
  it("draws each relic as a frame and an object no other relic of its frame shares", () => {
    const byLook = new Map<string, string>();
    for (const def of Object.values(noir.content.relics)) {
      const look = `${frameOf(def)}|${emblemObject(def)}`;
      expect(byLook.get(look), `${def.id} looks like ${byLook.get(look)}`).toBeUndefined();
      byLook.set(look, def.id);
    }
  });

  // The doubled pool (2026-12-20) has no pictures yet, so each of its cards and relics is drawn in code. Twenty attacks
  // fell to the one fist and nine relics to another's object, four of them by a word inside the name.
  it("draws the doubled pool's names as what they are: a booth for Corner Booth, not the boot its letters hold", () => {
    const drawn = (names: string[]) => names.map(objectOf);
    expect(drawn(["Corner Booth", "Fight Card", "Shot Glass", "Bar Napkin", "Roll of Nickels"])).toEqual(["booth", "bell", "shotglass", "napkin", "roll"]);
    expect(drawn(["Calling Card", "Bar Tab", "Two-Headed Coin", "Shoe Leather"])).toEqual(["card", "tumbler", "coin", "shoe"]);
    // Every relic is drawn as the thing it is named for, none by its first trigger's mark alone.
    for (const def of Object.values(noir.content.relics)) expect(objectOf(def.name), def.name).not.toBeNull();
  });

  it("draws attacks as many different things, not one fist", () => {
    const attacks = Object.values(noir.content.cards).filter((d) => d.type === "attack");
    const uses = new Map<string, string[]>();
    for (const d of attacks) uses.set(motifPath(d), [...(uses.get(motifPath(d)) ?? []), d.id]);
    const most = Math.max(...[...uses.values()].map((x) => x.length));
    expect(most, JSON.stringify([...uses.values()].filter((x) => x.length === most))).toBeLessThanOrEqual(4);
    expect(uses.size).toBeGreaterThanOrEqual(Math.ceil(attacks.length * 0.6));
  });
});
