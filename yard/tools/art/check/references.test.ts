// A game's references before its style is picked (HA, T1-refs): the second game's research measured 43 references
// with the art check's own measure.py, and its style stage's gate reads them. The parts only a style stage or the owner
// gives (the style named, the picked style's floor, the screens the owner accepted, the palettes set aside) stay empty,
// and each check that needs one reads undecided and says why: never a pass on a line nobody recorded.
//
//   node_modules/.bin/vitest run --config tools/art/check/vitest.config.ts references   (from yard/)

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { referencesFor } from "./check.ts";
import { REPO, referencesPath } from "./game.ts";
import type { Band, Colour } from "./pixels.ts";
import { BANDS, method } from "./pixels.ts";
import { recordFrom } from "./record.ts";
import { ReferencesError, asReferences, mergeReferences, parseReferences, referencesText } from "./references.ts";
import { batchVerdict, batchWhy, busyness, hueSpread, vibrancy } from "./rules.ts";

const RESEARCH = "docs/yard/delve/research/references/references.json";

const colour = (bands: Partial<Record<Band, number>>, chroma = 20, saturated = 0.35, black = 0.2): Colour => {
  const all = Object.fromEntries(BANDS.map((b) => [b, bands[b] ?? 0])) as Record<Band, number>;
  return { pixels: 1000, bands: all, saturated, muted: 0, neutral: 0, black, white: 0, chroma, L_mean: 50, top_band: "azure", top_band_share: all.azure };
};

describe("the second game's references, recorded from its research", () => {
  const refs = referencesFor("delve");

  it("are found by the game's id before its manifest names an art run, measured by this measure.py", () => {
    expect(refs).not.toBeNull();
    expect(refs!.game).toBe("delve");
    expect(refs!.method).toBe(method());
    expect(refs!.summary.n).toBe(43);
    expect(refs!.covers.measures.length).toBeGreaterThanOrEqual(200);
    expect(refs!.covers.crop).toBeNull();
  });

  it("leave empty what only the style stage and the owner give", () => {
    expect([refs!.named, refs!.picked, refs!.accepted, refs!.discarded]).toEqual([null, null, null, []]);
  });

  it("hold a store screenshot by its app, its place in the list and its file name, and a Commons file by its title", () => {
    const store = refs!.covers.sources.find((s) => "store" in s);
    expect(store).toMatchObject({ file: expect.stringMatching(/^ss_[0-9a-f]{40}$/), ref: expect.any(String), store: { appid: expect.any(Number), id: expect.any(Number) } });
    expect(refs!.covers.sources.find((s) => "commons" in s)).toMatchObject({ commons: expect.stringMatching(/^File:/) });
    // A picture on a reference's own page is named by the reference, never by its address.
    expect(readFileSync(referencesPath("delve.json"), "utf8")).not.toMatch(/:\/\/|www\.|\.com\b/);
  });

  it("are exactly what record.ts makes from the research's file, so the file is never edited by hand", () => {
    expect(readFileSync(referencesPath("delve.json"), "utf8")).toBe(referencesText(recordFrom("delve", [join(REPO, RESEARCH)])));
  });
});

describe("a check whose line the references do not hold yet", () => {
  const refs = asReferences(JSON.parse(readFileSync(join(REPO, RESEARCH), "utf8")), "delve", RESEARCH);
  const cast = [colour({ azure: 0.2, orange: 0.05 }, 20, 0.35)];

  it("vibrancy is undecided without a picked style, says so, and still fails a chroma outside the references", () => {
    const v = vibrancy(cast, refs);
    expect(v.state).toBe("undecided");
    expect(v.line).toMatch(/no floor: delve has no picked style recorded yet/);
    expect(vibrancy([colour({ azure: 0.2 }, 2, 0.35)], refs).state).toBe("fail");
  });

  it("busyness is undecided without the screens the owner accepted, and says so", () => {
    const b = busyness([{ file: "bg.a", edgeBand: 0.05 }], refs);
    expect(b.state).toBe("undecided");
    expect(b.line).toMatch(/no screens the owner accepted recorded yet/);
  });

  it("hue spread is read against the measured references, with near-black printed beside it", () => {
    const h = hueSpread(cast, refs, 0.05);
    expect(h.state).toBe("pass");
    expect(h.line).toMatch(/43 references/);
    expect(h.printed.join("\n")).toMatch(/near-black 20\.0% of the cast's pixels, the references' \d+\.\d%/);
    expect(hueSpread([colour({ red: 0.2, orange: 0.3 })], refs, 0.05).state).toBe("fail");
  });

  it("leaves the batch undecided, never passed, and names the part", () => {
    const parts = { hue: hueSpread(cast, refs, 0.05), vibrancy: vibrancy(cast, refs), busyness: busyness([{ file: "bg.a", edgeBand: 0.05 }], refs) };
    expect(batchVerdict(parts)).toBe("undecided");
    expect(batchWhy(parts, 0)).toEqual(["UNDECIDED vibrancy: the game's references lack its line, so the batch is not passed on it", "UNDECIDED busyness: the game's references lack its line, so the batch is not passed on it"]);
    expect(batchVerdict({ ...parts, hue: { ...parts.hue, state: "fail" } })).toBe("fail");
  });
});

describe("a style stage's file recorded over the research's", () => {
  const research = asReferences(JSON.parse(readFileSync(join(REPO, RESEARCH), "utf8")), "delve", RESEARCH);
  const picked = { style: "print", batch: "style/print", n: 25, saturated: { mean: 0.4, se: 0.01, floor: 0.38 }, chroma: 22, redOrange: 0.08 };

  it("fills the picked style and keeps the research's measures where it gives none", () => {
    const style = parseReferences({ ...research, covers: { ...research.covers, measures: [], sources: [] }, picked, named: { style: "the myth told in prints", quote: "(the synthesis's pick)" } }, "style.json");
    const both = mergeReferences([research, style]);
    expect(both.picked).toEqual(picked);
    expect(both.covers.measures).toBe(research.covers.measures);
    expect(vibrancy([colour({ azure: 0.2 }, 20, 0.39)], both).state).toBe("pass");
    expect(vibrancy([colour({ azure: 0.2 }, 20, 0.3)], both).state).toBe("fail");
  });

  it("is refused at the boundary when a part every check reads is missing", () => {
    const { summary: _gone, ...noSummary } = research;
    expect(() => parseReferences(noSummary, "style.json")).toThrow(ReferencesError);
    expect(() => parseReferences({ ...research, picked: "B" }, "style.json")).toThrow(/picked must be an object or null/);
  });
});
