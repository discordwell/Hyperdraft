// Scenes (ask T6-scene-line): a painted picture shown whole on a screen (an intro's picture, an act's close) is measured
// whole, as a composed screen is, and held to a scene's own lines: at least the hues of the least of the picked style's
// own kept scenes, its figure band at most the busiest scene the owner accepted at its width. A `scenes` folder beside a
// `screens` folder is read with it, so a scene moved out of the screens is never left unread; a scene under references
// with no reading for scenes fails. The rules on made-up readings, the batch and the checks on scenes this test paints,
// and the first game's accepted scenes as recorded. No test reads a game the harness is carrying.

import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Ctx } from "../../../harness/checks/types.ts";
import type { ArtCtx } from "../../../harness/checks/art/run.ts";
import busyScene from "../../../harness/plants/art/busy-scene.plant.ts";
import sceneNoLine from "../../../harness/plants/art/scene-no-line.plant.ts";
import screensCheck from "../../../harness/checks/art/screens.check.ts";
import { readBatch } from "./batch.ts";
import { artCheck, defaultParts, referencesFor } from "./check.ts";
import { firstGameScenes, recordScreens, recordStyleScenes, withAccepted, withStyleScenes } from "./record.ts";
import { ReferencesError, parseReferences, referencesText } from "./references.ts";
import type { References, ScreenAnchors, StyleScenes } from "./rules.ts";
import { NO_SCENE_LINE, scenes } from "./rules.ts";

const FIRST = referencesFor("four-dollars")!;
const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 };

/** References with no reading for scenes. */
function withoutScenes(r: References): References {
  const { scenes: _a, ...accepted } = r.accepted!;
  const { scenes: _p, ...picked } = r.picked!;
  return { ...r, accepted, picked };
}

describe("the first game's accepted scenes", () => {
  it("are recorded from its intro's and its acts' pictures: a scene's own busy line, and its style's own least hues", () => {
    const busy: ScreenAnchors = FIRST.accepted!.scenes!;
    const own: StyleScenes = FIRST.picked!.scenes!;
    expect(busy.files.length).toBe(14);
    expect(busy.files.every((f) => /^art-runs\/yard-noir\/final\/B\/panel\.(intro|a[123])\./.test(f.file))).toBe(true);
    // The busiest, the third act's office: twice a fight's line (the accepted screens' 12.1% at 1024).
    expect(busy.edgeBandAt["1024"]).toBeCloseTo(0.2221, 3);
    expect(busy.edgeBandAt["2560"]).toBeCloseTo(0.2777, 3);
    expect(busy.edgeBandAt["1024"]!).toBeGreaterThan(FIRST.accepted!.screens!.edgeBandAt["1024"]!);
    expect(own.hues).toBeCloseTo(1.76, 2);
  });

  it("are carried, unmeasured, into a game that has none of its own (record.ts --carry-scenes)", () => {
    const carried = firstGameScenes();
    expect([carried.edgeBandAt, carried.files, carried.method]).toEqual([FIRST.accepted!.scenes!.edgeBandAt, FIRST.accepted!.scenes!.files, FIRST.accepted!.scenes!.method]);
    expect(carried.what).toMatch(/^carried from the first game's references/);
  });
});

describe("the scenes rule", () => {
  const at = (file: string, width: number, hues: number, edgeBand: number) => ({ file, width, hues, edgeBand, strong: 0.5 });

  it("holds each scene to its style's own least hues and the busiest accepted scene at its own width", () => {
    const ok = scenes([at("close.png", 1024, 4.5, 0.2), at("intro.png", 2560, 2.0, 0.27)], FIRST);
    expect(ok.state).toBe("pass");
    expect(ok.printed[0]).toBe("close.png: 4.50 hues, figure band 20.0% at 1024 wide, strong colour 50.0%");
    // The third game's draft-2 Act 1 close as measured: 2.65 hues, its band 25.6% at 1024 and 26.2% at 2560.
    const style = { ...FIRST, picked: { ...FIRST.picked!, scenes: { ...FIRST.picked!.scenes!, hues: 4.48 } } };
    const bad = scenes([at("draft-close.1024.png", 1024, 2.65, 0.256), at("draft-close.2560.png", 2560, 2.65, 0.262), at("odd.png", 1366, 5, 0.1)], style);
    expect(bad.state).toBe("fail");
    expect(bad.faults.map((f) => f.path)).toEqual(["draft-close.1024.png", "draft-close.1024.png", "draft-close.2560.png", "odd.png"]);
    expect(bad.faults[0]!.message).toBe("holds 2.65 hues, under 4.48, the least of the picked style's own kept scenes");
    expect(bad.faults[1]!.message).toBe("figure band 25.6% edges, over the accepted scenes' 22.2% at 1024 wide");
    expect(bad.faults[3]!.message).toMatch(/record them at 1366/);
    expect(scenes([], FIRST).state).toBe("not read");
  });

  it("fails a scene under references with no reading for scenes, never passing it unread", () => {
    const r = scenes([at("close.png", 1024, 4.5, 0.1)], withoutScenes(FIRST));
    expect(r.state).toBe("fail");
    expect(r.line).toContain(NO_SCENE_LINE);
    expect(r.faults[0]!.message).toMatch(/record\.ts --style-scenes .*record\.ts --scenes/);
  });
});

// Scenes this test paints: a quiet fight of eight inks in `screens/`, and beside it in `scenes/` a calm scene and a busy
// one of fine stripes, as the third game's drafts laid out their Act 1 close.
describe("the batch and the checks on painted scenes", () => {
  let dir = "";
  let refsAt = { file: "", shown: "", from: "game" as const };
  const ctx = (art: ArtCtx["art"]): ArtCtx => ({ gameId: "toy", plan: { source: "a test", counts: {} }, root: dir, stamp: STAMP, workers: 1, plant: null, refs: refsAt, ...(art === undefined ? {} : { art }) });

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), "yard-art-scenes-"));
    const py = `
import sys
from pathlib import Path
from PIL import Image, ImageDraw
d = Path(sys.argv[1])
inks = [(30, 60, 160), (40, 150, 200), (60, 170, 120), (200, 190, 60), (190, 90, 160), (110, 80, 190), (60, 120, 60), (160, 60, 60)]
def ground(w, h):
    im = Image.new("RGB", (w, h)); dr = ImageDraw.Draw(im)
    for i, c in enumerate(inks): dr.rectangle((i * w // 8, 0, (i + 1) * w // 8, h), fill=c)
    return im, dr
for sub in ("style/screens", "style/scenes", "calm/scenes"): (d / sub).mkdir(parents=True)
im, dr = ground(1440, 900); dr.rectangle((300, 300, 400, 700), fill=(240, 235, 225)); im.save(d / "style/screens/fight.1440x900.png")
im, dr = ground(1440, 900); dr.ellipse((500, 250, 900, 650), fill=(240, 235, 225)); im.save(d / "style/scenes/calm.1440x900.png"); im.save(d / "calm/scenes/calm.1440x900.png")
im, dr = ground(1440, 900)
for x in range(0, 1440, 6): dr.line((x, 380, x, 680), fill=(250, 250, 240), width=2)
im.save(d / "style/scenes/close.1440x900.png")
`;
    const r = spawnSync(process.env["YARD_PYTHON"] ?? "python3", ["-I", "-c", py, dir], { encoding: "utf8" });
    if (r.status !== 0) throw new Error(r.stderr);
    const file = join(dir, "references.json");
    writeFileSync(file, referencesText(FIRST));
    refsAt = { file, shown: "test/references.json", from: "game" };
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  // Regression (ask T6-scene-line): a scene moved out of `screens/` into `scenes/` was read by no line. A screens folder
  // now brings the scenes beside it, each as a scene; a folder of scenes is read on the scenes part.
  it("reads the scenes beside a screens folder with it, and a scenes folder on the scenes part", () => {
    const b = readBatch(join(dir, "style/screens"));
    expect(b.pictures.map((p) => [p.kind, p.file])).toEqual([["screen", "fight.1440x900"], ["scene", "scenes/calm.1440x900"], ["scene", "scenes/close.1440x900"]]);
    expect(defaultParts(b, true)).toEqual(["screens", "scenes", "outline"]);
    expect(defaultParts(readBatch(join(dir, "style/scenes")), true)).toEqual(["scenes"]);
    // A plant that takes one screen of a folder reads that screen alone.
    expect(readBatch(join(dir, "style/screens"), { only: ["fight.1440x900"] }).pictures.map((p) => p.kind)).toEqual(["screen"]);
  });

  it("holds the busy scene to the accepted scenes' line, and the calm one passes", () => {
    const r = artCheck({ batch: readBatch(join(dir, "style/scenes")), refs: FIRST, margin: 0.03, wanted: null, workers: 1 });
    expect(r.parts.scenes!.faults.map((f) => f.path)).toEqual(["close.1440x900.png"]);
    expect(r.parts.scenes!.faults[0]!.message).toMatch(/over the accepted scenes' 26\.7% at 1440 wide/);
    expect(r.verdict).toBe("fail");
    const calm = artCheck({ batch: readBatch(join(dir, "calm/scenes")), refs: FIRST, margin: 0.03, wanted: null, workers: 1 });
    expect([calm.parts.scenes!.state, calm.verdict]).toEqual(["pass", "pass"]);
    const unread = artCheck({ batch: readBatch(join(dir, "calm/scenes")), refs: withoutScenes(FIRST), margin: 0.03, wanted: null, workers: 1 });
    expect([unread.parts.scenes!.state, unread.verdict]).toEqual(["fail", "fail"]);
  });

  it("art.screens reads the scenes beside the screens, and a folder with none on the screens alone", async () => {
    const v = await screensCheck.run({} as never, ctx({ what: "the painted style", dir: join(dir, "style/screens"), screens: true }) as Ctx);
    expect(v.state).toBe("fail");
    expect((v.faults ?? []).filter((f) => f.code === "art.scenes").map((f) => f.path)).toEqual(["scenes/close.1440x900.png"]);
    expect(v.evidence).toMatch(/scenes: 2 scenes, hues at least 1\.76/);
    const alone = await screensCheck.run({} as never, ctx({ what: "screens alone", dir: join(dir, "style/screens"), screens: true, only: ["fight.1440x900"] }) as Ctx);
    expect(alone.evidence).not.toMatch(/scenes:/);
  });

  it("catches its scene plants: a scene made busy, and a scene against no reading for scenes", async () => {
    const calm = () => ({ what: "a calm scene", dir: join(dir, "calm/scenes"), scenes: true });
    expect((await screensCheck.run({} as never, ctx(calm()) as Ctx)).state).toBe("pass");
    const busy = await busyScene.make({} as never, ctx(calm()) as Ctx);
    const vb = await screensCheck.run(busy.game, busy.ctx);
    expect(vb.state).toBe("fail");
    expect(vb.faults?.find((f) => f.code === "art.scenes")?.message).toMatch(/over the accepted scenes'/);
    rmSync((busy.ctx as ArtCtx).art!.dir, { recursive: true, force: true });
    const none = await sceneNoLine.make({} as never, ctx(calm()) as Ctx);
    const vn = await screensCheck.run(none.game, none.ctx);
    expect(vn.state).toBe("fail");
    expect(vn.faults?.find((f) => f.code === "art.scenes")?.message).toMatch(/a scene read against no line/);
  });

  it("records a style's own scenes and accepted scenes, and the references read them back", () => {
    const own = recordStyleScenes([join(dir, "calm/scenes")], "the painted calm scene", 1);
    expect(own.files.map((f) => f.file)).toEqual(["calm.1440x900.png"]);
    const busy = recordScreens([join(dir, "calm/scenes/calm.1440x900.png")], [1440], "the painted calm scene", 1);
    const r = withAccepted(withStyleScenes(withoutScenes(FIRST), own, "t"), { scenes: busy }, "t");
    const back = parseReferences(JSON.parse(referencesText(r)), "t");
    expect([back.picked!.scenes!.hues, back.accepted!.scenes!.widths]).toEqual([own.hues, [1440]]);
    expect(() => parseReferences({ ...JSON.parse(referencesText(r)), accepted: { ...r.accepted, scenes: { method: "x", widths: [1440], files: [], hues: 1, edgeBandAt: {} } } }, "t")).toThrow(ReferencesError);
    expect(() => parseReferences({ ...JSON.parse(referencesText(r)), picked: { ...r.picked, scenes: { method: "x" } } }, "t")).toThrow(/picked\.scenes must hold/);
  });
});
