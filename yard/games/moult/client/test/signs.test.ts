// The fight page tells everything by a sign and its number (the owner, 2026-12-23), so a sign has to be there, to be the only one like it,
// and to say what happens.

import { afterEach, describe, expect, it } from "vitest";
import type { KeyValueStore } from "../../../../packages/shell/src/session/save.ts";
import { deedGlyph, encounterOf, intentOf, landing, signOfRule, traitChips } from "../table.tsx";
import { glyphs } from "../glyphs.tsx";
import { SIGNS, paintOf } from "../signs/signs.ts";
import { did } from "../stage/castnow.ts";
import { DEED_SIGNS, forgets, meets } from "../stage/deeds.ts";
import { MARKED } from "../stage/marks.ts";
import { fights } from "./fights.ts";

const painted = (id: string): boolean => id in glyphs && glyphs[id]!.svg.includes('data-sign="paint"');

describe("a sign", () => {
  it("is painted for every rule of every foe, every deed and all that comes", () => {
    const all = new Set([...DEED_SIGNS, signOfRule("drags"), ...fights(1).flatMap((f) => f.seen.flatMap((o) => encounterOf(o)!.enemies.flatMap((e) => [...traitChips(e), ...(intentOf(e.intent, false, e.traits)?.chips ?? [])].map((c) => c.glyph))))]);
    expect([...all].filter((id) => !painted(id) || id === "act")).toEqual([]);
  });
  // A candle was a foe's that waits for her and a thing of hers that can wait; a beetle on its back stood for one that charges (2026-12-23).
  it("is no other's, but where the two are one thing", () => {
    const same = new Map<string, string[]>();
    for (const id of new Set([...MARKED, "lies", "winds", "still", "busy", "hit", "grit", "exposed", "shaken", "bleeding", "slip", "soft", "guard", "cast", "stand", "limb", "arrive", "flee"])) same.set(paintOf(id), [...(same.get(paintOf(id)) ?? []), id]);
    expect([...same.values()].filter((ids) => ids.length > 1).map((ids) => ids.sort().join(" ")).sort()).toEqual(["limbs nips", "sours squirts"]);
  });
  it("is the same for every blow of the turn after", () => {
    expect(new Set(["winds", "steps", "coming", "out", "looks", "behind", "ropes", "feelers"].map((ev) => deedGlyph(ev, "")))).toEqual(new Set(["winds"]));
    expect(SIGNS["winds"]).not.toBe(SIGNS["hit"]);
  });
  it("has a number only for what happens", () => {
    const seen = fights(1).flatMap((f) => f.seen.flatMap((o) => { const enc = encounterOf(o)!; return enc.enemies.flatMap((e) => (landing(intentOf(e.intent, false, e.traits), e, enc)?.chips ?? []).map((c) => ({ ...c, who: e.name }))); }));
    // One limb is taken, and three health healed: the shears had a 3 beside them.
    expect(seen.filter((c) => c.glyph === "trims" && c.n !== null)).toEqual([]);
    // "No Grub: too little Shell", under the sign of a Grub that is laid.
    expect(seen.filter((c) => c.glyph === "lays" && c.tip.includes("no Grub"))).toEqual([]);
    expect(seen.filter((c) => c.glyph === "undoes" && c.n === null)).toEqual([]);
    expect(seen.filter((c) => c.glyph === "hit" && c.n === null)).toEqual([]);
  });
});

describe("what a rule has just done", () => {
  afterEach(() => { forgets(); did.put([]); });
  const kept = (): KeyValueStore & { readonly all: Map<string, string> } => { const all = new Map<string, string>(); return { all, getItem: (k: string) => all.get(k) ?? null, setItem: (k: string, v: string) => void all.set(k, v), removeItem: (k: string) => void all.delete(k) }; };
  const page = (store: KeyValueStore) => ({ deviceStore: () => store, game: { ns: "moult" as never } });
  it("is said in words the first time ever, and then by its sign alone", () => {
    const store = kept();
    meets(page(store));
    did.tell("e1", "glues", 2, "Glues two cards.", 1, 0);
    expect(did.get()).toEqual([expect.objectContaining({ sign: "glues", n: 2, words: "Glues two cards." })]);
    did.tell("e1", "glues", 3, "Glues three cards.", 2, 5000);
    expect(did.get()).toEqual([expect.objectContaining({ sign: "glues", n: 3, words: null })]);
    // The page is opened again another day.
    forgets();
    meets(page(store));
    did.tell("e1", "glues", 1, "Glues one card.", 1, 0);
    did.tell("e2", "trims", 1, "Takes a limb.", 1, 0);
    expect(did.get()).toEqual([expect.objectContaining({ who: "e1", words: null }), expect.objectContaining({ who: "e2", sign: "barbers", n: null, words: "Takes a limb." })]);
  });
});
