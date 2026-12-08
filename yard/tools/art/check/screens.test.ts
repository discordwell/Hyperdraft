// Composed screens and outlines (asks T6-screens, T6-widths, T6-outline): the art check reads a composed screen whole,
// against anchors the game's references record; it holds a screen at its own width, so a narrower screen is not read
// as busier than the same screen at full width; it fails a figure that loses its outline on its ground. Each registered
// check catches its plant. The rules are tested on made-up readings, screen.py on controls it writes itself, and the
// rest on the second game's own screens (art-runs/yard-delve, in git) and, where on disk, the first game's accepted ones.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Ctx, Verdict } from "../../../harness/checks/types.ts";
import type { ArtCtx } from "../../../harness/checks/art/run.ts";
import { runParts } from "../../../harness/checks/art/run.ts";
import busyScreen from "../../../harness/plants/art/busy-screen.plant.ts";
import lostOutline from "../../../harness/plants/art/lost-outline.plant.ts";
import screensCheck from "../../../harness/checks/art/screens.check.ts";
import outlineCheck from "../../../harness/checks/art/outline.check.ts";
import { readBatch } from "./batch.ts";
import { artCheck, defaultParts, readReferences, referencesFor } from "./check.ts";
import { REPO } from "./game.ts";
import { measureScreens } from "./pixels.ts";
import { ACCEPTED_SCREENS, SHIP_WIDTHS, recordOutline, recordScreens, withAccepted } from "./record.ts";
import { referencesText } from "./references.ts";
import type { OutlineLine, References, ScreenAnchors } from "./rules.ts";
import { NO_MASK, outline, screens } from "./rules.ts";

const FIRST = referencesFor("four-dollars")!;
const ANCHORS: ScreenAnchors = FIRST.accepted!.screens!;
const LINE: OutlineLine = { what: "toy", method: "toy", dE: 10, median: 14.5, under: 0.146, figures: [] };
const REFS: References = { ...FIRST, accepted: { ...FIRST.accepted!, screens: ANCHORS, outline: LINE } };
const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 };

/** References with no composed screens' anchors and no outline line recorded. */
function withoutScreens(r: References): References {
  if (r.accepted === null) return r;
  const { screens: _s, outline: _o, ...rest } = r.accepted;
  return { ...r, accepted: rest };
}

describe("the rules", () => {
  it("holds each screen to the accepted screens' least hues and their busiest figure band at the screen's own width", () => {
    const ok = screens([{ file: "a.png", width: 1440, hues: 4.5, edgeBand: 0.1 }, { file: "b.png", width: 1024, hues: 4.0, edgeBand: 0.118 }], REFS);
    expect(ok.state).toBe("pass");
    // 11.8% at 1024 wide is under the accepted screens' 12.06% read at 1024; held to the full width's 10.55% it would fail.
    expect(ok.printed.join("\n")).toMatch(/b\.png: 4\.00 hues, figure band 11\.8% at 1024 wide \(line 12\.1%\)/);
    const bad = screens([{ file: "dull.png", width: 1440, hues: 2.4, edgeBand: 0.05 }, { file: "busy.png", width: 1440, hues: 4.5, edgeBand: 0.13 }, { file: "odd.png", width: 1366, hues: 4.5, edgeBand: 0.05 }], REFS);
    expect(bad.state).toBe("fail");
    expect(bad.faults.map((f) => f.path)).toEqual(["dull.png", "busy.png", "odd.png"]);
    expect(bad.faults[1]!.message).toMatch(/over the accepted screens' 11\.2% at 1440 wide/);
    expect(bad.faults[2]!.message).toMatch(/only at 1024, 1280, 1440, 1920, 2560 wide: record them at 1366/);
    expect(screens([{ file: "a.png", width: 1440, hues: 4.5, edgeBand: 0.1 }], withoutScreens(FIRST)).state).toBe("undecided");
    expect(screens([], REFS).state).toBe("not read");
  });

  it("fails a figure that loses its outline, and a screen whose figures were not read", () => {
    const fig = (screen: string, median: number, under: number) => ({ screen, box: [1, 2, 3, 4], median, under });
    const ok = outline({ figures: [fig("a.png", 20, 0.05), fig("a.png", 14.5, 0.146)], masked: ["a.png"], unmasked: [] }, REFS);
    expect(ok.state).toBe("pass");
    const r = outline({ figures: [fig("a.png", 20, 0.05), fig("a.png", 10, 0.5), fig("b.png", 30, 0.2)], masked: ["a.png", "b.png"], unmasked: [{ file: "c.png", why: NO_MASK }] }, REFS);
    expect(r.state).toBe("fail");
    expect(r.faults.map((f) => f.path)).toEqual(["c.png", "a.png@1,2,3,4", "b.png@1,2,3,4"]);
    expect(r.faults[1]!.message).toMatch(/median difference 10\.0, under 14\.5; 50\.0% of its edge under 10, over 14\.6%/);
    expect(outline({ figures: [fig("a.png", 20, 0.05)], masked: ["a.png"], unmasked: [] }, FIRST).state).toBe("undecided");
    expect(outline({ figures: [], masked: ["g.png"], unmasked: [] }, REFS).state).toBe("not read");
  });
});

describe("screen.py and the batch on controls", () => {
  let dir = "";
  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), "yard-art-screens-"));
    // A night ground with a lit figure and a figure in the ground's own colour; its mask; the same screen at three sizes.
    const py = `
import sys
from pathlib import Path
from PIL import Image, ImageDraw
d = Path(sys.argv[1]); (d / "screens" / "masks").mkdir(parents=True)
for w, h in ((1440, 900), (1024, 768), (1920, 1200)):
    im = Image.new("RGB", (w, h), (30, 40, 90)); dr = ImageDraw.Draw(im)
    m = Image.new("L", (w, h), 0); dm = ImageDraw.Draw(m)
    a = (int(w * .2), int(h * .3), int(w * .3), int(h * .8)); b = (int(w * .6), int(h * .3), int(w * .7), int(h * .8))
    dr.rectangle(a, fill=(220, 120, 60)); dr.rectangle(b, fill=(33, 43, 93))
    dm.rectangle(a, fill=255); dm.rectangle(b, fill=255)
    im.save(d / "screens" / f"fight.{w}x{h}.png"); m.save(d / "screens" / "masks" / f"fight.{w}x{h}.png")
Image.new("L", (10, 10), 0).save(d / "screens" / "masks" / "small.png")
Image.new("RGB", (1440, 900), (30, 40, 90)).save(d / "screens" / "small.png")
Image.new("RGB", (64, 64), (200, 30, 30)).save(d / "card.jab.png")
`;
    const r = spawnSync(process.env["YARD_PYTHON"] ?? "python3", ["-I", "-c", py, dir], { encoding: "utf8" });
    if (r.status !== 0) throw new Error(r.stderr);
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it("reads a screen at its own scale, and each figure of its mask on its ground", () => {
    const shots = ["fight.1440x900", "fight.1024x768", "fight.1920x1200"].map((n) => join(dir, "screens", `${n}.png`));
    const ms = measureScreens(shots.map((path) => ({ path, mask: join(dir, "screens/masks", path.split("/").pop()!) })), 1);
    const read = ms.map((m) => {
      if ("error" in m) throw new Error(m.error);
      return m;
    });
    expect(read.map((m) => m.width)).toEqual([1440, 1024, 1920]);
    for (const m of read) {
      const [lit, dark] = m.figures!;
      expect(lit!.median).toBeGreaterThan(50);
      expect(lit!.under).toBe(0);
      // The figure in the ground's own colour (5 apart in each channel) has lost its whole edge.
      expect(dark!.median).toBeLessThan(10);
      expect(dark!.under).toBe(1);
    }
    const [small] = measureScreens([{ path: join(dir, "screens/small.png"), mask: join(dir, "screens/masks/small.png") }], 1);
    expect(small && "mask_error" in small ? small.mask_error : null).toMatch(/the mask is 10x10, the screen 1440x900/);
  });

  // Regression (the first game's verdict unchanged): the parts read by default are a picture batch's as before; a
  // folder named screens, or a file named screen.<name>, is read as composed screens on the screen parts.
  it("reads a picture batch on the picture parts and a screens folder on the screen parts", () => {
    expect(defaultParts(readBatch(dir), false)).toEqual(["hue", "vibrancy", "busyness", "consistency", "weather", "likeness"]);
    expect(defaultParts(readBatch(join(dir, "screens")), true)).toEqual(["screens", "outline"]);
    expect(readBatch(join(dir, "screens")).pictures.every((p) => p.kind === "screen")).toBe(true);
    const r = artCheck({ batch: readBatch(join(dir, "screens")), refs: REFS, margin: 0.05, wanted: null, workers: 1 });
    expect(r.parts.outline?.faults.map((f) => f.path)).toContain("small.png");
    expect(r.parts.outline?.faults.find((f) => f.path === "small.png")?.message).toMatch(/could not be read: the mask is 10x10/);
    expect(r.parts.outline?.faults.filter((f) => f.path.startsWith("fight.")).length).toBe(3);
  });
});

// The screens the anchors were read on (the first game's accepted three), where they are on disk.
const RUNS_NOIR = process.env["YARD_ART_RUNS"] ?? join(REPO, "art-runs/yard-noir");
const HAVE_ACCEPTED = ACCEPTED_SCREENS.every((f) => existsSync(join(RUNS_NOIR, f)));
// The style stage's own measure of them (art-runs/yard-delve/style/packet/measure/anchors.json, measure_screens.py).
const STAGE_ANCHORS = join(REPO, "art-runs/yard-delve/style/packet/measure/anchors.json");

describe("the first game's accepted screens", () => {
  it.skipIf(!existsSync(STAGE_ANCHORS))("are recorded with the numbers the style stage's script read on them", () => {
    const stage = JSON.parse(readFileSync(STAGE_ANCHORS, "utf8")) as { screens: Record<string, { sha256: string; hue: { hues: number }; busy_band_at: Record<string, number> }>; line: { hues_min: number; busy_max_at: Record<string, number> } };
    expect(ANCHORS.hues).toBe(stage.line.hues_min);
    for (const [w, x] of Object.entries(stage.line.busy_max_at)) expect(ANCHORS.edgeBandAt[w]).toBe(x);
    for (const f of ANCHORS.files) {
      const s = stage.screens[f.file.split("/").pop()!]!;
      expect(f.sha256).toBe(s.sha256);
      expect(f.hues).toBe(s.hue.hues);
      for (const [w, x] of Object.entries(s.busy_band_at)) expect(f.edgeBand[w]).toBe(x);
    }
  });

  it.skipIf(!HAVE_ACCEPTED)("measure again to the recorded anchors", () => {
    const again = recordScreens(ACCEPTED_SCREENS.map((f) => join(RUNS_NOIR, f)), SHIP_WIDTHS, ANCHORS.what, 2, (f) => `art-runs/yard-noir/${f.slice(RUNS_NOIR.length + 1)}`);
    expect(again).toEqual(ANCHORS);
  });

  // The plant on the first game: B as the owner was shown it ("I just wish it weren't so busy").
  it.skipIf(!HAVE_ACCEPTED || process.env["YARD_ART_RUNS"] === undefined)("art.screens fails B as first shown, its plant", async () => {
    const c: Ctx = { gameId: "four-dollars", plan: { source: "a test", counts: {} }, root: REPO, stamp: STAMP, workers: 2, plant: "art.busy-screen" };
    const planted = await busyScreen.make({} as never, c);
    const v = await screensCheck.run(planted.game, planted.ctx);
    expect(v.state).toBe("fail");
    expect(v.faults?.find((f) => f.code === "art.screens")).toMatchObject({ path: "screen_B_shown.jpg", message: expect.stringMatching(/figure band 23\.8% edges, over the accepted screens' 10\.5% at 1920 wide/) });
  });
});

// The second game's art run is in git: its style stage's composed screens, their masks, and round 1's busy screens.
const DELVE = join(REPO, "art-runs/yard-delve");
const PICKED = join(DELVE, "style/packet/screens/picked");
const HAVE_DELVE = existsSync(join(PICKED, "masks")) && existsSync(join(DELVE, "style/draft-1/screens"));

describe.skipIf(!HAVE_DELVE)("on the second game's composed screens", () => {
  let dir = "";
  let refsAt = { file: "", shown: "", from: "game" as const };
  const GROUNDS = ["ground_fell.1440x900", "ground_noon.1440x900", "ground_salt.1440x900"];
  const ctx = (art: ArtCtx["art"]): ArtCtx => ({ gameId: "delve", plan: { source: "a test", counts: {} }, root: dir, stamp: STAMP, workers: 2, plant: null, refs: refsAt, ...(art === undefined ? {} : { art }) });
  const picked = { what: "the picked print's screens, the bare grounds left out", dir: PICKED, screens: true, drop: GROUNDS };

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), "yard-art-screens-delve-"));
    // The second game's references with the first game's screen anchors carried, and the outline line recorded on its
    // picked screens' figures, by the art check's own recorder.
    const file = join(dir, "references.json");
    const refs = readReferences(join(REPO, "docs/yard/delve/style/references.json"));
    writeFileSync(file, referencesText(withAccepted(refs, { screens: ANCHORS, outline: recordOutline(PICKED, "the picked print's figures", 2) }, "test")));
    refsAt = { file, shown: "test/references.json", from: "game" };
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  // Regression (T6-widths): round 2 held a 1024-wide fight to the full width's line. The Noon Hall fight at 1024 wide
  // reads 11.6%: over the 10.55% of the accepted screens at their own 1920, under their 12.06% read at 1024.
  it("passes the picked screens, a narrower one held at its own width", async () => {
    const v = await screensCheck.run({} as never, ctx(picked) as Ctx);
    expect(v.state).toBe("pass");
    expect(v.evidence).toMatch(/fight_noon\.1024x768\.png: 4\.63 hues, figure band 11\.6% at 1024 wide \(line 12\.1%\)/);
    const o = await outlineCheck.run({} as never, ctx(picked) as Ctx);
    expect(o.state).toBe("pass");
    expect(o.examined).toBe(19);
  });

  // Its plant reads the game's busy screens where its art run's plants.json names them (the graphics lane's line:
  // "art.busy-screen": "style/draft-1/screens"); here the folder is given as that line would give it.
  it("fails round 1's busy, single-ink screens", async () => {
    const v = await screensCheck.run({} as never, ctx({ what: "round 1", dir: join(DELVE, "style/draft-1/screens"), screens: true, drop: GROUNDS }) as Ctx);
    expect(v.state).toBe("fail");
    const faults = (v.faults ?? []).filter((f) => f.code === "art.screens");
    expect(faults.map((f) => f.path)).toContain("fight_noon.1440x900.png");
    expect(faults.find((f) => f.path === "fight_noon.1440x900.png" && /figure band/.test(f.message))?.message).toMatch(/17\.3% edges, over the accepted screens' 11\.2% at 1440 wide/);
  });

  it("fails every figure printed in its ground's colour, naming each", async () => {
    const planted = await lostOutline.make({} as never, ctx(picked) as Ctx);
    const v: Verdict = await outlineCheck.run(planted.game, planted.ctx);
    expect(v.state).toBe("fail");
    const figs = (v.faults ?? []).filter((f) => f.code === "art.outline");
    expect(figs.length).toBe(19);
    expect(figs.every((f) => /loses its outline on its ground/.test(f.message))).toBe(true);
  });

  it("fails a stage that composed no screens, and references that hold no anchors, with the fix", async () => {
    const none = await runParts("art.screens", ["screens"], { screens: "L57" }, {} as never, { gameId: "delve", plan: { source: "a test", counts: {} }, root: dir, stamp: STAMP, workers: 2, plant: null, refs: refsAt } as ArtCtx, async () => ({ what: "no screens", dir: join(dir, "final/print/screens"), screens: true, missing: "compose them" }));
    // The second game's art run is on disk, the folder is not: the stage composed nothing.
    expect(none.state).toBe("fail");
    expect(none.faults?.[0]).toMatchObject({ code: "art.no-screens", fix: "compose them" });
    const bare = join(dir, "bare.json");
    writeFileSync(bare, referencesText(withoutScreens(readReferences(refsAt.file))));
    const noAnchor = await screensCheck.run({} as never, { ...ctx(picked), refs: { file: bare, shown: "test/bare.json", from: "game" } } as Ctx);
    expect(noAnchor.state).toBe("fail");
    expect(noAnchor.faults?.find((f) => f.code === "art.no-anchor")?.fix).toMatch(/record\.ts --screens/);
    const noLine = await outlineCheck.run({} as never, { ...ctx(picked), refs: { file: bare, shown: "test/bare.json", from: "game" } } as Ctx);
    expect(noLine.faults?.find((f) => f.code === "art.no-anchor")?.fix).toMatch(/record\.ts --outline/);
  });
});
