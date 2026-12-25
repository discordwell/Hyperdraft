// The art check (check.ts): each fault that a batch of pictures once passed it with, laid before it again. From yard/:
//   node_modules/.bin/vitest run --config tools/art/check/vitest.config.ts   (needs python3 with numpy, scipy and Pillow)

import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { expect, it } from "vitest";
import { artRows } from "../../../games/four-dollars/art/rows.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { buildCatalog } from "../../../packages/client/src/shared/assets/catalog.ts";
import { noir } from "../../../packages/content-noir/src/index.ts";
import { testDir } from "../../../packages/tmp/src/test.ts";
import { plantedBatch } from "../built/plant.ts";
import { parseName, readBatch } from "./batch.ts";
import { artCheck, defaultParts, referencesFor } from "./check.ts";
import type { GameArt, Wanted } from "./game.ts";
import { REPO, parsePosePlan, referencesAt, referencesPath, wantedFromContent } from "./game.ts";
import type { Band, Colour } from "./pixels.ts";
import { BANDS, PICTURE_CODE, SCREEN_CODE, isCurrent } from "./pixels.ts";
import { recordOutline, recordStyleScreens, withAccepted, withStyleScreens } from "./record.ts";
import { SCREEN_BLOCKS } from "./restamp.ts";
import type { Part } from "./rules.ts";
import { batchVerdict, consistency, coverage, hueSpread, likenessList, screens, vibrancy } from "./rules.ts";

const refs = referencesFor("four-dollars")!, dir = testDir("yard-art-check-");
const colour = (bands: Partial<Record<Band, number>>, chroma: number, saturated: number): Colour => ({ pixels: 1000, bands: Object.fromEntries(BANDS.map((b) => [b, bands[b] ?? 0])) as Record<Band, number>, saturated, muted: 0, neutral: 0, black: 0.2, white: 0, chroma, L_mean: 50, top_band: "azure", top_band_share: 0 });
const paint = (code: string): void => {
  const r = spawnSync(process.env["YARD_PYTHON"] ?? "python3", ["-I", "-c", `import sys\nfrom pathlib import Path\nfrom PIL import Image, ImageDraw\nd = Path(sys.argv[1])\n${code}`, dir], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(r.stderr);
};
const check = (folder: string, parts?: readonly Part[], by = refs) => artCheck({ batch: readBatch(join(dir, folder)), refs: by, margin: 0.05, wanted: null, workers: 1, ...(parts === undefined ? {} : { parts }) });
const paths = (r: { readonly faults: readonly { readonly path: string }[] } | undefined): readonly string[] => (r?.faults ?? []).map((f) => f.path);

// 2026-12-07: a batch of pictures that had never been fetched passed, and so did an empty folder. 2026-12-08: so did a draft of
// which two pictures in five could be read.
it("a batch of which the check could read nothing, or only a part, does not pass", () => {
  for (const f of ["pointers", "empty", "part"]) mkdirSync(join(dir, f));
  for (const f of ["bust.dot", "bg.case.night_court"]) writeFileSync(join(dir, "pointers", `${f}.png`), `version https://git-lfs.github.com/spec/v1\noid sha256:${"0".repeat(64)}\nsize 123456\n`);
  paint(`
for name in ("sheet.wren", "wren.idle"):
    im = Image.new("RGBA", (200, 300), (0, 0, 0, 0)); ImageDraw.Draw(im).rectangle((50, 40, 150, 290), fill=(40, 90, 200, 255)); im.save(d / "part" / f"{name}.png")`);
  const [pointers, empty, part] = ["pointers", "empty", "part"].map((f) => check(f, ["hue", "busyness"]));
  expect([pointers!.verdict, pointers!.unreadable.length, empty!.verdict]).toEqual(["fail", 2, "fail"]);
  expect([part!.verdict, part!.parts.hue?.examined, part!.unnamed]).toEqual(["fail", 1, ["wren.idle.png"]]);
});

it("a part whose line nobody has recorded leaves the batch undecided, never passed", () => {
  const plain = { state: "pass" as const, examined: 1, line: "", printed: [], faults: [] }, unset = vibrancy([colour({ azure: 0.2 }, 21, 0.4)], { ...refs, picked: null });
  expect([unset.state, batchVerdict({ hue: plain, vibrancy: unset }), batchVerdict({ hue: plain })]).toEqual(["undecided", "undecided", "pass"]);
});

// The owner set two palettes of the first game aside: one all orange, one dull. 2026-12-11: a batch of a style's own pale things
// failed for its colours though the cast it joins stays over the floor.
it("a cast in the colours that were set aside fails, and a few pale figures among a cast that keeps its colour do not", () => {
  expect([hueSpread([colour({ red: 0.315, orange: 0.3 }, 25, 0.5)], refs, 0.05).state, hueSpread([colour({ red: 0.07, orange: 0.19, azure: 0.05 }, 21, 0.4)], refs, 0.05).state]).toEqual(["fail", "pass"]);
  const vivid = Array.from({ length: 20 }, () => colour({ orange: 0.2 }, 21, 0.45)), pale = Array.from({ length: 3 }, () => colour({ orange: 0.2 }, 18, 0.12));
  expect([vibrancy(vivid, refs).state, vibrancy(pale, refs).state, vibrancy(pale, refs, [...vivid, ...pale]).state]).toEqual(["pass", "fail", "pass"]);
});

// Coverage once asked for one pose of each enemy, for no car of a card, for a picture of each fight whatever ground it stands on
// (27 that nothing draws), and for one of every stand-in of the template; and every foe was to look left (2026-12-08 to 14).
it("each picture a game draws is asked for, and none that it does not", () => {
  const plate = (p: string) => ({ place: { plate: p } });
  const content = { enemies: { eel: { id: "eel", role: "minion" }, wolf: { id: "wolf", role: "ahead" }, stowe: { id: "stowe", role: "boss" }, scaffold_brute: { id: "scaffold_brute", role: "minion" } }, people: {}, cards: { coal: {}, scaffold_strike: {} }, relics: {}, cases: { shore: plate("bg/district/coast"), pier: plate("bg/district/coast"), scaffold_case: {} } };
  const plan = parsePosePlan({ painted: ["idle", "hit"], roles: { boss: ["contact"] }, facing: { ahead: "right" }, pieces: { "*": ["char.car_{id}.idle"] } }, "this test"), wanted = wantedFromContent({ content } as never, plan);
  const all = ["bg.district.coast", "card.coal", "char.car_coal.idle", "char.eel.hit", "char.eel.idle", "char.stowe.contact", "char.stowe.hit", "char.stowe.idle", "char.wolf.hit", "char.wolf.idle"];
  expect([wanted.map((w) => w.own[0]).sort(), wantedFromContent(scaffold)]).toEqual([all, []]);
  expect(new Map(wanted.filter((w) => w.need === "enemy").map((w) => [w.id, w.facing]))).toEqual(new Map([["eel", "left"], ["stowe", "left"], ["wolf", "right"]]));
  // One that is missing fails, as does an enemy in another's picture; a card with no picture is drawn in code.
  const had = new Set(all.filter((f) => !["char.stowe.contact", "char.car_coal.idle", "card.coal"].includes(f)));
  expect(paths(coverage(wanted, had)).toSorted()).toEqual(["card/coal/char.car_coal.idle", "enemy/stowe/contact"]);
  const borrowed: Wanted = { need: "enemy", id: "runner", own: ["char.runner.idle"], borrows: "char.eel.idle", standin: null, facing: null };
  expect(paths(coverage([borrowed], had))).toEqual(["enemy/runner"]);
});

// 2026-12-08: a figure painted 60 px over its ground passed, and jumped when its pose changed.
it("a figure off its ground, off its canvas, facing the wrong way or with a stray piece fails", () => {
  const fig = (pose: string, over: object = {}) => ({ file: `char.mugger.${pose}`, id: "mugger", kind: "char" as const, size: [100, 200] as const, pieces: 1, stray: 0, cut: [], box: [10, 20, 90, 196], ...over });
  const read = (figures: Parameters<typeof consistency>[0], facing = "left") => paths(consistency(figures, { characters: { mugger: { facing, canvas: [100, 200], baseline: 196 } }, people: {}, backgrounds: {} }, new Map([["mugger", "left"]])));
  expect(read([fig("idle"), fig("hit", { pieces: 4 }), fig("low", { box: [10, 20, 90, 194] })])).toEqual([]);
  expect(read([fig("idle"), fig("up", { box: [10, 20, 90, 136] }), fig("wide", { size: [100, 210] }), fig("bits", { stray: 1 })]).toSorted()).toEqual(["char.mugger.bits", "char.mugger.up", "char.mugger.wide"]);
  expect(read([fig("idle")], "right")).toEqual(["mugger"]);
});

// Three games' pictures had names the check could not place, so their batches could not pass: the first game's pieces, a logo,
// a close (2026-12-08 to 14).
it("every name that a game's art tables give a picture is one the check can place", () => {
  const names = [...artRows(buildCatalog(noir.content), () => true).map((r) => r.file), "logo.last_train", "close.sal", "lead.packard"];
  expect(names.filter((f) => parseName(f).kind === "other")).toEqual([]);
});

// The owner on the first game's women: the same one in three acts (2026-12-03).
it("two people as alike as two paintings of one person are listed", () => {
  const pairs: [string, string, number][] = [["bust/b", "bust/c", 0.8], ["bust/e", "person/e", 0.7], ["bust/a", "person/a", 0.6], ["bust/c", "bust/d", 0.55], ["bust/f", "person/f", 0.5]];
  const faces = Object.fromEntries(pairs.flatMap(([a, b]) => [a, b]).map((k) => [k, { box: [], scale: 1 }]));
  expect(likenessList({ faces, pairs }, (k) => k.split("/")[1]!, []).entries).toEqual(["bust/b ~ bust/c"]);
});

// 2026-12-08: a narrow screen was held to a wide one's line and called too busy. 2026-12-10: a draft with muted grounds passed,
// as only its hues and its edges were read.
it("a screen of a game is held to the accepted screens at its own width, and to its style's own strength of colour", () => {
  const shot = (file: string, width: number, edgeBand: number, strong = 0.8) => ({ file, width, hues: 4.5, edgeBand, strong }), by = { ...refs, picked: { ...refs.picked!, screens: { what: "", method: "", files: [], strong: 0.71 } } };
  const at = refs.accepted!.screens!.edgeBandAt, between = (at["1024"]! + at["1920"]!) / 2;
  expect(paths(screens([shot("narrow", 1024, between), shot("wide", 1920, between), shot("dull", 1440, 0.05, 0.633)], by))).toEqual(["wide", "dull"]);
});

// 2026-12-10: a picture that moved from the screens to the scenes beside them was read by nothing. 2026-12-11: a pale one there
// set the floor of the screens' colour. 2026-12-08: a figure in its ground's own colour had lost its outline.
it("the scenes beside a folder of screens are read too, as scenes, and a figure that is lost on its ground fails", () => {
  paint(`
inks = [(30, 60, 200), (40, 170, 220), (60, 200, 120), (220, 200, 40), (210, 60, 160), (110, 80, 190), (60, 120, 60), (160, 60, 60)]
for sub in ("kept", "lost"): (d / sub / "screens" / "masks").mkdir(parents=True)
(d / "kept" / "scenes").mkdir()
for sub, ink in (("kept", (250, 245, 235)), ("lost", (43, 173, 223))):
    im = Image.new("RGB", (1440, 900)); dr = ImageDraw.Draw(im); m = Image.new("L", (1440, 900), 0)
    for i, c in enumerate(inks): dr.rectangle((i * 180, 0, (i + 1) * 180, 900), fill=c)
    dr.rectangle((210, 300, 320, 700), fill=ink); ImageDraw.Draw(m).rectangle((210, 300, 320, 700), fill=255)
    im.save(d / sub / "screens" / "fight.png"); m.save(d / sub / "screens" / "masks" / "fight.png")
Image.new("RGB", (1440, 900), (128, 126, 124)).save(d / "kept" / "scenes" / "call.png")`);
  const kept = join(dir, "kept", "screens"), batch = readBatch(kept), floor = recordStyleScreens([kept], "", 1, (f) => relative(dir, f));
  expect([batch.pictures.map((p) => [p.kind, p.file]), defaultParts(batch, true)]).toEqual([[["screen", "fight"], ["scene", "scenes/call"]], ["screens", "scenes", "outline"]]);
  expect(floor.files.map((f) => f.file)).toEqual(["kept/screens/fight.png"]);
  const by = withStyleScreens(withAccepted(refs, { outline: recordOutline(kept, "", 1) }, "this test"), floor, "this test");
  const own = check("kept/screens", undefined, by).parts, lost = check("lost/screens", undefined, by).parts;
  expect([own.screens!.state, own.outline!.state, own.scenes!.examined, lost.outline!.state]).toEqual(["pass", "pass", 1, "fail"]);
});

// A game's style had its references beside it, and the check read the harness's folder and found none (2026-12-08).
it("a game's references are the file its manifest names", () => {
  const at = "docs/yard/toy/style/references.json", art: GameArt = { runs: "art-runs/yard-toy", style: "print", references: at, table: "content" };
  mkdirSync(join(dir, at, ".."), { recursive: true });
  copyFileSync(referencesPath("four-dollars.json"), join(dir, at));
  const found = referencesAt("toy", art, dir);
  expect([found.file, referencesFor("toy", found)?.picked]).toEqual([join(dir, at), refs.picked]);
  expect(referencesFor("toy", referencesAt("toy", { ...art, references: "docs/yard/toy/style/gone.json" }, dir))).toBeNull();
});

// A change to screen.py left every recorded line of it stale, and no one saw it until two branches were merged (2026-12-13).
it("every line that is recorded for a game was read by the measure as it is now", () => {
  const files = [...readdirSync(referencesPath("")).filter((f) => /^(?!.*accepted).*\.json$/.test(f)).map((f) => referencesPath(f)), ...readdirSync(join(REPO, "docs/yard")).map((g) => join(REPO, "docs/yard", g, "style/references.json")).filter((f) => existsSync(f))];
  const stale = files.flatMap((file) => {
    const raw = JSON.parse(readFileSync(file, "utf8")) as Record<string, Record<string, { readonly method?: string } | undefined> | undefined> & { readonly method?: string }, shown = relative(REPO, file);
    const blocks = SCREEN_BLOCKS.filter((b) => ((m) => m !== undefined && !isCurrent(m, SCREEN_CODE))(raw[b.split(".")[0]!]?.[b.split(".")[1]!]?.method));
    return [...(raw.method === undefined || isCurrent(raw.method, PICTURE_CODE) ? [] : [`${shown}: measured by an older measure.py: record it again (record.ts)`]), ...blocks.map((b) => `${shown} ${b}: from yard/, node tools/art/check/restamp.ts --refs ${shown}`)];
  });
  expect([files.length > 1, stale]).toEqual([true, []]);
});

// 2026-12-22: the script that reads a built style's figures was taken out as one that nothing used, and every built batch failed.
it("figures that are built, not painted, are read, and pass when they stand and move and are not each other's twin", async () => {
  const batch = readBatch(await plantedBatch("clean", () => undefined)), r = artCheck({ batch, refs: null, margin: 0.05, wanted: null, parts: ["built"] }).parts.built!;
  expect([defaultParts(batch, false).includes("built"), r.state, r.faults]).toEqual([true, "pass", []]);
});
