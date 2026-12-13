// A game's references before its style is picked (HA, T1-refs): the second game's research measured 43 references
// with the art check's own measure.py, and its style stage's gate reads them. The parts only a style stage or the owner
// gives (the style named, the picked style's floor, the screens the owner accepted, the palettes set aside) stay empty,
// and each check that needs one reads undecided and says why: never a pass on a line nobody recorded.
//
//   node_modules/.bin/vitest run --config tools/art/check/vitest.config.ts references   (from yard/)

import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { acceptedFor, referencesFor } from "./check.ts";
import { type GameArt, REPO, referencesAt, referencesPath, refsLine } from "./game.ts";
import type { Band, Colour } from "./pixels.ts";
import { BANDS, PICTURE_CODE, isCurrent } from "./pixels.ts";
import { recordFrom } from "./record.ts";
import { ReferencesError, asReferences, mergeReferences, parseReferences, referencesText } from "./references.ts";
import { batchVerdict, batchWhy, busyness, hueSpread, vibrancy } from "./rules.ts";

const RESEARCH = "docs/yard/delve/research/references/references.json";

const colour = (bands: Partial<Record<Band, number>>, chroma = 20, saturated = 0.35, black = 0.2): Colour => {
  const all = Object.fromEntries(BANDS.map((b) => [b, bands[b] ?? 0])) as Record<Band, number>;
  return { pixels: 1000, bands: all, saturated, muted: 0, neutral: 0, black, white: 0, chroma, L_mean: 50, top_band: "azure", top_band_share: all.azure };
};

describe("the second game's references, recorded from its research", () => {
  // The harness's fallback, read when a game has no picked style: what its research measured. Read by its own path:
  // the live game's manifest names its style's references once its style stage has picked (ask T6-pinned-tests), and
  // an undefined argument would take that manifest by default.
  const refs = referencesFor("delve", referencesAt("delve", { runs: "art-runs/yard-delve", style: null, references: null, table: null } as unknown as GameArt));

  it("are found by the game's id while its manifest names no references, measured by this measure.py", () => {
    expect(refs).not.toBeNull();
    expect(refs!.game).toBe("delve");
    expect(isCurrent(refs!.method, PICTURE_CODE)).toBe(true);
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

// Regression (T6-refs, T1-refs): the style stage wrote its references beside its packet, its manifest named them, and the
// gate read only the harness's folder, so it failed "the game has no references recorded" until someone copied the
// file onto the trunk by hand. A game's references are the game's: the file its manifest names, in this checkout.
describe("a game's references are the file its manifest names", () => {
  const root = mkdtempSync(join(tmpdir(), "yard-refs-"));
  afterAll(() => rmSync(root, { recursive: true, force: true }));
  const art = (references: string | null): GameArt => ({ runs: "art-runs/yard-toy", style: "print", references, table: "content" });

  it("reads a path from the repository's root in the checkout the check runs in, with its accepted pairs beside it", () => {
    mkdirSync(join(root, "docs/yard/toy/style"), { recursive: true });
    copyFileSync(referencesPath("four-dollars.json"), join(root, "docs/yard/toy/style/references.json"));
    const at = referencesAt("toy", art("docs/yard/toy/style/references.json"), root);
    expect(at).toEqual({ file: join(root, "docs/yard/toy/style/references.json"), shown: "docs/yard/toy/style/references.json", from: "game" });
    expect(referencesFor("toy", at)?.picked).not.toBeNull();
    expect(refsLine(at)).toBe("references: docs/yard/toy/style/references.json (the game's, named by its manifest's art)");
    expect(acceptedFor("toy", at)).toEqual([]);
  });

  it("reads a bare name in the harness's folder (the first game's), and a game with no picked style the fallback", () => {
    expect(referencesAt("four-dollars", art("four-dollars.json"), root)).toMatchObject({ file: referencesPath("four-dollars.json"), from: "harness" });
    expect(referencesAt("toy", art(null), root)).toMatchObject({ file: referencesPath("toy.json"), from: "fallback" });
    expect(referencesAt("toy", undefined, root)).toMatchObject({ file: referencesPath("toy.json"), from: "fallback" });
    expect(refsLine(referencesAt("toy", undefined, root))).toMatch(/the harness's fallback: the game's manifest names no references/);
  });

  it("is none when the named file is not on disk, and says where it looked", () => {
    const at = referencesAt("toy", art("docs/yard/toy/style/missing.json"), root);
    expect(referencesFor("toy", at)).toBeNull();
    expect(refsLine(at)).toMatch(/docs\/yard\/toy\/style\/missing\.json/);
  });
});
