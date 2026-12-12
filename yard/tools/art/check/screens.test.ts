// Composed screens and outlines (asks T6-screens, T6-widths, T6-outline): the art check reads a composed screen whole,
// against anchors the game's references record; it holds a screen at its own width, so a narrower screen is not read
// as busier than the same screen at full width; it fails a figure that loses its outline on its ground. Each registered
// check catches its plant. The rules are tested on made-up readings, screen.py and the checks on controls it writes
// itself, and the anchors against the style stage's measure of the first game's accepted screens and, where they are on
// disk, those screens themselves. No test reads a game the harness is carrying (harness/test/live-games.test.ts).

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Ctx, Verdict } from "../../../harness/checks/types.ts";
import type { ArtCtx } from "../../../harness/checks/art/run.ts";
import { runParts } from "../../../harness/checks/art/run.ts";
import busyScreen from "../../../harness/plants/art/busy-screen.plant.ts";
import dullScreen from "../../../harness/plants/art/dull-screen.plant.ts";
import lostOutline from "../../../harness/plants/art/lost-outline.plant.ts";
import screensCheck from "../../../harness/checks/art/screens.check.ts";
import outlineCheck from "../../../harness/checks/art/outline.check.ts";
import { readBatch } from "./batch.ts";
import { artCheck, defaultParts, readReferences, referencesFor } from "./check.ts";
import { REPO } from "./game.ts";
import { measureScreens } from "./pixels.ts";
import { ACCEPTED_SCREENS, SHIP_WIDTHS, recordOutline, recordScreens, recordStyleScreens, withAccepted, withStyleScreens } from "./record.ts";
import { referencesText } from "./references.ts";
import type { OutlineLine, References, ScreenAnchors, StyleScreens } from "./rules.ts";
import { NO_MASK, NO_STRONG_FLOOR, outline, screens } from "./rules.ts";

const FIRST = referencesFor("four-dollars")!;
const ANCHORS: ScreenAnchors = FIRST.accepted!.screens!;
const LINE: OutlineLine = { what: "toy", method: "toy", dE: 10, median: 14.5, under: 0.146, figures: [] };
/** A picked style's floor of strong colour for its screens: the first game's accepted three read 39.1% at the least. */
const STRONG: StyleScreens = { what: "toy", method: "toy", files: [], strong: 0.391 };
const REFS: References = { ...FIRST, picked: { ...FIRST.picked!, screens: STRONG }, accepted: { ...FIRST.accepted!, screens: ANCHORS, outline: LINE } };
const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 };

/** References with no composed screens' anchors and no outline line recorded. */
function withoutScreens(r: References): References {
  if (r.accepted === null) return r;
  const { screens: _s, outline: _o, ...rest } = r.accepted;
  return { ...r, accepted: rest };
}

describe("the rules", () => {
  it("holds each screen to the accepted screens' least hues and their busiest figure band at the screen's own width", () => {
    const ok = screens([{ file: "a.png", width: 1440, hues: 4.5, edgeBand: 0.1, strong: 0.5 }, { file: "b.png", width: 1024, hues: 4.0, edgeBand: 0.118, strong: 0.5 }], REFS);
    expect(ok.state).toBe("pass");
    // 11.8% at 1024 wide is under the accepted screens' 12.06% read at 1024; held to the full width's 10.55% it would fail.
    expect(ok.printed.join("\n")).toMatch(/b\.png: 4\.00 hues, figure band 11\.8% at 1024 wide \(line 12\.1%\)/);
    const bad = screens([{ file: "dull.png", width: 1440, hues: 2.4, edgeBand: 0.05, strong: 0.5 }, { file: "busy.png", width: 1440, hues: 4.5, edgeBand: 0.13, strong: 0.5 }, { file: "odd.png", width: 1366, hues: 4.5, edgeBand: 0.05, strong: 0.5 }], REFS);
    expect(bad.state).toBe("fail");
    expect(bad.faults.map((f) => f.path)).toEqual(["dull.png", "busy.png", "odd.png"]);
    expect(bad.faults[1]!.message).toMatch(/over the accepted screens' 11\.2% at 1440 wide/);
    expect(bad.faults[2]!.message).toMatch(/only at 1024, 1280, 1440, 1920, 2560 wide: record them at 1366/);
    expect(screens([{ file: "a.png", width: 1440, hues: 4.5, edgeBand: 0.1, strong: 0.5 }], withoutScreens(FIRST)).state).toBe("undecided");
    expect(screens([], REFS).state).toBe("not read");
  });

  // Regression (ask T6-screens-strong): the second game's round-4 draft muted its grounds to hold the hue count, and its
  // built screens read 20.4% to 63.3% strong colour, its kept style's 71.0% to 90.0%; both passed on hues and the band.
  it("holds each screen's strong colour to the picked style's own floor, the least of its kept screens", () => {
    const at = (file: string, strong: number) => ({ file, width: 1024, hues: 4.3, edgeBand: 0.1, strong });
    const voxel: References = { ...REFS, picked: { ...REFS.picked!, style: "voxel", screens: { ...STRONG, strong: 0.71 } } };
    const r = screens([at("built-4-run.png", 0.204), at("built-1-meadow-fight.png", 0.633), at("kept-run.png", 0.71)], voxel);
    expect(r.state).toBe("fail");
    expect(r.faults.map((f) => f.path)).toEqual(["built-4-run.png", "built-1-meadow-fight.png"]);
    expect(r.faults[0]!.message).toBe("strong colour 20.4% of the screen, under 71.0%, the least of the picked style's own kept screens (voxel)");
    // Held only to the hues and the band, the half-dull screen passed: the defect.
    const { screens: _floor, ...bare } = REFS.picked!;
    const noFloor: References = { ...REFS, picked: bare };
    const before = screens([at("built-1-meadow-fight.png", 0.633)], noFloor);
    expect(before.state).toBe("undecided");
    expect(before.line).toContain(NO_STRONG_FLOOR);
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

// Regression (ask beast T7-style-screens-scenes): the style's screens' floor was read on the folder of screens and on the
// scenes beside it, so a pale scene would set the screens' floor.
describe("the picked style's screens' floor", () => {
  let dir = "";
  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), "yard-art-style-screens-"));
    const py = `
import sys
from pathlib import Path
from PIL import Image, ImageDraw
d = Path(sys.argv[1])
(d / "style" / "screens").mkdir(parents=True); (d / "style" / "scenes").mkdir(parents=True)
inks = [(30, 60, 200), (40, 170, 220), (60, 200, 120), (220, 200, 40), (210, 60, 160)]
im = Image.new("RGB", (1440, 900)); dr = ImageDraw.Draw(im)
for i, c in enumerate(inks): dr.rectangle((i * 288, 0, (i + 1) * 288, 900), fill=c)
im.save(d / "style" / "screens" / "fight.png")
Image.new("RGB", (1440, 900), (128, 126, 124)).save(d / "style" / "scenes" / "call.png")
`;
    const r = spawnSync(process.env["YARD_PYTHON"] ?? "python3", ["-I", "-c", py, dir], { encoding: "utf8" });
    if (r.status !== 0) throw new Error(r.stderr);
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it("is read on the screens alone, never the scenes beside them", () => {
    const rec = recordStyleScreens([join(dir, "style", "screens")], "the style's screens", 1, (f) => f.slice(dir.length + 1));
    expect(rec.files.map((f) => f.file)).toEqual(["style/screens/fight.png"]);
    expect(rec.strong).toBeGreaterThan(0.5);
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
/** A picture on disk, not the pointer Git LFS leaves in a checkout that has not pulled the art. */
const pictured = (f: string): boolean => existsSync(f) && !readFileSync(f).subarray(0, 40).toString("latin1").startsWith("version https://git-lfs");
const HAVE_ACCEPTED = ACCEPTED_SCREENS.every((f) => pictured(join(RUNS_NOIR, f)));
/**
 * The style stage's own measure of the first game's three accepted screens (the second game's T6, round 2: its
 * measure_screens.py --anchors, written to its art run's style/packet/measure/anchors.json): each screen's sha256, the
 * hues it holds and its figure band at 1920, 1440 and 1024 wide.
 */
const STAGE_ANCHORS = {
  "screen_cleared.jpg": { sha256: "4a8eeaa5af87d0f80bd1efba3fd4d3cd2b8a8c0d41128dd5b3d1f901d75f027c", hues: 5.74, band: { "1920": 0.1055, "1440": 0.1122, "1024": 0.1206 } },
  "screen_cleared_office.jpg": { sha256: "419227e7794b1ff45a685a43728b988de320014d72e6324b3d52423e235df00f", hues: 3.83, band: { "1920": 0.0983, "1440": 0.1049, "1024": 0.1129 } },
  "screen_cleared_rooftop.jpg": { sha256: "bb13df2632bcb25ecc3291f0421188ba8b8a0a78ec7b95e29cf3b38ecc91db78", hues: 5.38, band: { "1920": 0.099, "1440": 0.1057, "1024": 0.1144 } },
} as const;

describe("the first game's accepted screens", () => {
  it("are recorded with the numbers the style stage's script read on them", () => {
    expect(ANCHORS.files.map((f) => f.file.split("/").pop())).toEqual(Object.keys(STAGE_ANCHORS));
    for (const f of ANCHORS.files) {
      const s = STAGE_ANCHORS[f.file.split("/").pop() as keyof typeof STAGE_ANCHORS];
      expect(f.sha256).toBe(s.sha256);
      expect(f.hues).toBe(s.hues);
      for (const [w, x] of Object.entries(s.band)) expect(f.edgeBand[w]).toBe(x);
    }
    expect(ANCHORS.hues).toBe(3.83);
    expect([ANCHORS.edgeBandAt["1920"], ANCHORS.edgeBandAt["1440"], ANCHORS.edgeBandAt["1024"]]).toEqual([0.1055, 0.1122, 0.1206]);
  });

  // Regression (T6-widths): a narrower screen held to the full width's line. The office, the calmest of the three,
  // resized to 1024 wide reads 11.29%: over the 10.55% of the accepted screens at their own 1920, under their 12.06% read
  // at 1024, where it is held.
  it.skipIf(!HAVE_ACCEPTED)("hold a narrower copy of one at its own width", () => {
    const dir = mkdtempSync(join(tmpdir(), "yard-art-narrow-"));
    const py = "import sys\nfrom PIL import Image\nim = Image.open(sys.argv[1]).convert('RGB')\nim.resize((1024, round(im.height * 1024 / im.width)), Image.LANCZOS).save(sys.argv[2])";
    const r = spawnSync(process.env["YARD_PYTHON"] ?? "python3", ["-I", "-c", py, join(RUNS_NOIR, ACCEPTED_SCREENS[1]!), join(dir, "office.1024.png")], { encoding: "utf8" });
    if (r.status !== 0) throw new Error(r.stderr);
    const rep = artCheck({ batch: readBatch(dir, { screens: true }), refs: REFS, margin: 0.05, wanted: null, parts: ["screens"], workers: 1 });
    expect(rep.parts.screens?.state).toBe("pass");
    expect(rep.parts.screens?.printed[0]).toMatch(/office\.1024\.png: 3\.8\d hues, figure band 11\.3% at 1024 wide \(line 12\.1%\)/);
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

// The registered checks and their plants, on composed screens this test paints: a quiet screen of eight inks with a lit
// figure (its mask beside it), the same at three sizes, and a busy one of fine stripes.
describe("the registered checks on painted screens", () => {
  let dir = "";
  let refsAt = { file: "", shown: "", from: "game" as const };
  const ctx = (art: ArtCtx["art"], gameId = "toy"): ArtCtx => ({ gameId, plan: { source: "a test", counts: {} }, root: dir, stamp: STAMP, workers: 1, plant: null, refs: refsAt, ...(art === undefined ? {} : { art }) });
  const quiet = () => ({ what: "quiet screens", dir: join(dir, "quiet", "screens"), screens: true });

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), "yard-art-screens-checks-"));
    const py = `
import sys
from pathlib import Path
from PIL import Image, ImageDraw
d = Path(sys.argv[1])
inks = [(30, 60, 160), (40, 150, 200), (60, 170, 120), (200, 190, 60), (190, 90, 160), (110, 80, 190), (60, 120, 60), (160, 60, 60)]
for w, h in ((1440, 900), (1024, 768), (1920, 1200)):
    (d / "quiet" / "screens" / "masks").mkdir(parents=True, exist_ok=True)
    im = Image.new("RGB", (w, h)); dr = ImageDraw.Draw(im)
    for i, c in enumerate(inks): dr.rectangle((i * w // 8, 0, (i + 1) * w // 8, h), fill=c)
    m = Image.new("L", (w, h), 0); dm = ImageDraw.Draw(m)
    box = (int(w * .2), int(h * .35), int(w * .28), int(h * .8))
    dr.rectangle(box, fill=(240, 235, 225)); dm.rectangle(box, fill=255)
    im.save(d / "quiet" / "screens" / f"fight.{w}x{h}.png"); m.save(d / "quiet" / "screens" / "masks" / f"fight.{w}x{h}.png")
(d / "busy" / "screens").mkdir(parents=True)
im = Image.new("RGB", (1440, 900)); dr = ImageDraw.Draw(im)
for i, c in enumerate(inks): dr.rectangle((i * 180, 0, (i + 1) * 180, 900), fill=c)
for x in range(0, 1440, 6): dr.line((x, 380, x, 680), fill=(250, 250, 240), width=2)
im.save(d / "busy" / "screens" / "fight.1440x900.png")
`;
    const r = spawnSync(process.env["YARD_PYTHON"] ?? "python3", ["-I", "-c", py, dir], { encoding: "utf8" });
    if (r.status !== 0) throw new Error(r.stderr);
    // The first game's references with the outline line recorded on the quiet screens' lit figures, and the quiet
    // screens as the picked style's own kept screens (their least strong colour its floor), by the recorder.
    const file = join(dir, "references.json");
    const quietDir = join(dir, "quiet", "screens");
    const lined = withAccepted(FIRST, { outline: recordOutline(quietDir, "the painted lit figures", 1) }, "test");
    writeFileSync(file, referencesText(withStyleScreens(lined, recordStyleScreens([quietDir], "the painted quiet screens", 1), "test")));
    refsAt = { file, shown: "test/references.json", from: "game" };
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it("pass the quiet screens at each of their widths, and their figures", async () => {
    const v = await screensCheck.run({} as never, ctx(quiet()) as Ctx);
    expect(v.state).toBe("pass");
    expect(v.evidence).toMatch(/fight\.1024x768\.png: [4-8]\.\d\d hues, figure band [0-9.]+% at 1024 wide \(line 12\.1%\)/);
    const o = await outlineCheck.run({} as never, ctx(quiet()) as Ctx);
    expect(o.state).toBe("pass");
    expect(o.examined).toBe(3);
  });

  it("fail a busy screen", async () => {
    const v = await screensCheck.run({} as never, ctx({ what: "busy", dir: join(dir, "busy", "screens"), screens: true }) as Ctx);
    expect(v.state).toBe("fail");
    expect(v.faults?.find((f) => f.code === "art.screens")).toMatchObject({ path: "fight.1440x900.png", message: expect.stringMatching(/over the accepted screens' 11\.2% at 1440 wide/) });
  });

  it("fail the quiet screens with their colour drawn down, art.screens' dull plant, on the style's floor of strong colour", async () => {
    const planted = await dullScreen.make({} as never, ctx(quiet()) as Ctx);
    const v: Verdict = await screensCheck.run(planted.game, planted.ctx);
    expect(v.state).toBe("fail");
    const dull = (v.faults ?? []).filter((f) => f.code === "art.screens" && /^strong colour /.test(f.message));
    expect(dull.map((f) => f.path).sort()).toEqual(["fight.1024x768.png", "fight.1440x900.png", "fight.1920x1200.png"]);
    expect(dull[0]!.message).toMatch(/under [0-9.]+%, the least of the picked style's own kept screens \(B\)/);
    rmSync((planted.ctx as ArtCtx).art!.dir, { recursive: true, force: true });
  });

  it("fail every figure printed in its ground's colour, art.outline's plant, naming each", async () => {
    const planted = await lostOutline.make({} as never, ctx(quiet()) as Ctx);
    const v: Verdict = await outlineCheck.run(planted.game, planted.ctx);
    expect(v.state).toBe("fail");
    const figs = (v.faults ?? []).filter((f) => f.code === "art.outline");
    expect(figs.length).toBe(3);
    expect(figs.every((f) => /loses its outline on its ground/.test(f.message))).toBe(true);
  });

  it("fail references that hold no anchors, with the fix", async () => {
    const bare = join(dir, "bare.json");
    writeFileSync(bare, referencesText(withoutScreens(FIRST)));
    const c = { ...ctx(quiet()), refs: { file: bare, shown: "test/bare.json", from: "game" as const } } as Ctx;
    expect((await screensCheck.run({} as never, c)).faults?.find((f) => f.code === "art.no-anchor")?.fix).toMatch(/record\.ts --screens/);
    // Accepted screens, and no floor of strong colour the picked style states for its own.
    const noFloor = join(dir, "no-floor.json");
    const { screens: _floor, ...unfloored } = REFS.picked!;
    writeFileSync(noFloor, referencesText({ ...REFS, picked: unfloored }));
    const f = { ...ctx(quiet()), refs: { file: noFloor, shown: "test/no-floor.json", from: "game" as const } } as Ctx;
    expect((await screensCheck.run({} as never, f)).faults?.find((x) => x.code === "art.no-anchor")?.fix).toMatch(/record\.ts --style-screens/);
    expect((await outlineCheck.run({} as never, c)).faults?.find((f) => f.code === "art.no-anchor")?.fix).toMatch(/record\.ts --outline/);
  });

  // A game whose art run is on disk and whose stage composed no screens (the first game's art run, here).
  it.skipIf(!existsSync(RUNS_NOIR))("fail a stage that composed no screens, with how to compose them", async () => {
    const none = await runParts("art.screens", ["screens"], { screens: "L57" }, {} as never, ctx(undefined, "four-dollars"), async () => ({ what: "no screens", dir: join(dir, "final/print/screens"), screens: true, missing: "compose them" }));
    expect(none.state).toBe("fail");
    expect(none.faults?.[0]).toMatchObject({ code: "art.no-screens", fix: "compose them" });
  });
});
