// The art check's promises (BUILD.md M1): one verdict for a batch; it fails the two discarded palettes and passes the
// kept one; it prints each style's red-plus-orange share; the likeness list names the old cast's pairs that share a
// face; a drawn stand-in for an enemy fails coverage. And each registered art check catches its plant.
//
// The rules are tested on made-up measures. measure.py is tested on flat controls it writes itself. The promises on
// the first game's pictures run when YARD_ART_RUNS names its art run (art-runs/yard-noir).

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Ctx, Plant, Verdict } from "../../../harness/checks/types.ts";
import { openHarness } from "../../../harness/checks/registry.ts";
import { loadGame, loadPlan } from "../../../harness/cmd/check.ts";
import { readBatch } from "./batch.ts";
import { parseName } from "./batch.ts";
import type { ArtCtx } from "../../../harness/checks/art/run.ts";
import { plantFolder, runParts } from "../../../harness/checks/art/run.ts";
import { artCheck, compareStyles, formatReport, referencesFor } from "./check.ts";
import type { Wanted } from "./game.ts";
import { REPO, parsePosePlan, posePlanOf, wantedFor, wantedFromContent } from "./game.ts";
import type { Band, Colour } from "./pixels.ts";
import { BANDS, likeness, measure } from "./pixels.ts";
import type { References } from "./rules.ts";
import { batchVerdict, busyness, consistency, coverage, hueSpread, likenessList, vibrancy, weather } from "./rules.ts";
import { draftName } from "../../../harness/plants/art/partial-read.plant.ts";
import { noir } from "../../../packages/content-noir/src/index.ts";
import { buildCatalog } from "../../../packages/client/src/shared/assets/catalog.ts";
import { artRows } from "../../../games/four-dollars/art/rows.ts";
import { game as scaffoldGame } from "../../../harness/scaffold/content/index.ts";

const colour = (bands: Partial<Record<Band, number>>, chroma = 20, saturated = 0.35): Colour => {
  const all = Object.fromEntries(BANDS.map((b) => [b, bands[b] ?? 0])) as Record<Band, number>;
  const top = BANDS.reduce((a, b) => (all[b] > all[a] ? b : a), BANDS[0]);
  return { pixels: 1000, bands: all, saturated, muted: 0, neutral: 0, black: 0, white: 0, chroma, L_mean: 50, top_band: top, top_band_share: all[top] };
};

const s = (mean: number, p10 = mean, p90 = mean) => ({ mean, p10, median: mean, p90 });

/** References like the first game's, rounded: covers red 14%, orange 20%, chroma 15 to 40. */
const REFS: References = {
  game: "toy",
  method: "toy",
  named: { style: "toy covers", quote: "a toy quote" },
  covers: { what: "toy", crop: [0, 1, 0, 1], sources: [], measures: [] },
  summary: {
    n: 40,
    bands: Object.fromEntries(BANDS.map((b) => [b, s(b === "red" ? 0.14 : b === "orange" ? 0.2 : 0.005)])) as Record<Band, ReturnType<typeof s>>,
    redOrange: s(0.34, 0.15, 0.56),
    chroma: s(23, 15, 40),
    saturated: s(0.44, 0.22, 0.69),
  },
  picked: { style: "K", batch: "toy", n: 100, saturated: { mean: 0.36, se: 0.01, floor: 0.34 }, chroma: 21, redOrange: 0.26 },
  accepted: { what: "toy", plates: [], edgeBandMax: 0.065 },
  discarded: [],
};

describe("the rules", () => {
  it("fails a red-and-orange cast against the references and passes one under their share", () => {
    const orange = hueSpread([colour({ red: 0.33, orange: 0.27 }), colour({ red: 0.3, orange: 0.33 })], REFS, 0.05);
    expect(orange.state).toBe("fail");
    expect(orange.value).toBeCloseTo(0.615, 3);
    expect(orange.printed.join(" ")).toMatch(/red 31\.5% > 19\.0%/);
    const kept = hueSpread([colour({ red: 0.07, orange: 0.19, azure: 0.05 })], REFS, 0.05);
    expect(kept.state).toBe("pass");
    // A blue coat is printed against the margin and decides nothing: the covers' cool bands are greyed by age.
    expect(kept.printed.join(" ")).toMatch(/none over/);
  });

  it("fails a dull cast on chroma and on the picked style's floor of strong colour", () => {
    const dull = vibrancy([colour({ orange: 0.2 }, 12, 0.24)], REFS);
    expect(dull.state).toBe("fail");
    expect(dull.faults.map((f) => f.message).join(" ")).toMatch(/chroma 12\.0 is outside/);
    expect(dull.faults.map((f) => f.message).join(" ")).toMatch(/under the floor/);
    expect(vibrancy([colour({ orange: 0.2 }, 21, 0.36)], REFS).state).toBe("pass");
  });

  it("fails a plate busier than the accepted screens' busiest, and names it", () => {
    const r = busyness([{ file: "bg.a", edgeBand: 0.02 }, { file: "bg.busy", edgeBand: 0.158 }], REFS);
    expect(r.state).toBe("fail");
    expect(r.faults.map((f) => f.path)).toEqual(["bg.busy"]);
    expect(busyness([{ file: "bg.a", edgeBand: 0.065 }], REFS).state).toBe("pass");
  });

  const want = (need: Wanted["need"], id: string, own: string[], borrows: string | null = null): Wanted => ({ need, id, own, borrows, standin: null, facing: null });

  it("fails an enemy drawn as a stand-in or on another's painting, and lists a card drawn in code", () => {
    const files = new Set(["char.mugger.idle", "bg.case.x", "card.jab"]);
    const r = coverage([want("enemy", "mugger", ["char.mugger.idle"]), want("enemy", "nightbird", ["char.nightbird.idle"]), want("enemy", "runner", ["char.runner.idle"], "char.mugger.idle"), want("card", "jab", ["card.jab"]), want("card", "hook", ["card.hook"]), want("place", "bg/case/y", ["bg.case.y"], "bg.case.x")], files);
    expect(r.state).toBe("fail");
    expect(r.faults.map((f) => f.path)).toEqual(["enemy/nightbird", "enemy/runner"]);
    expect(r.faults[0]!.message).toMatch(/stand-in/);
    expect(r.faults[1]!.message).toMatch(/char\.mugger\.idle, another's painting/);
    expect(r.entries).toEqual(["card/hook"]);
    expect(coverage([want("card", "hook", ["card.hook"])], new Set()).state).toBe("pass");
  });

  // Regression (T1-art-poses, T6-poses): for a game whose art table is its content, coverage asked one idle an enemy,
  // where every game paints idle, attack and hit and the second game's plan adds a contact frame for the armed.
  it("asks each enemy for every pose the game's plan paints, and names the pose it lacks", () => {
    const game = { content: { enemies: { eel: { id: "eel", role: "minion" }, stowe: { id: "stowe", role: "boss" } }, people: {}, cards: {}, relics: {}, cases: {} } } as never;
    const keys = (ws: readonly Wanted[]) => ws.filter((w) => w.need === "enemy").map((w) => w.own[0]);
    expect(keys(wantedFromContent(game))).toEqual(["char.eel.idle", "char.eel.attack", "char.eel.hit", "char.stowe.idle", "char.stowe.attack", "char.stowe.hit"]);
    const plan = parsePosePlan({ painted: ["idle", "attack", "hit"], roles: { boss: ["contact"] }, enemies: { eel: ["guard"] }, code: ["recover", "defeat"] }, "poses.json");
    expect(keys(wantedFromContent(game, plan))).toEqual(["char.eel.idle", "char.eel.attack", "char.eel.hit", "char.eel.guard", "char.stowe.idle", "char.stowe.attack", "char.stowe.hit", "char.stowe.contact"]);
    const r = coverage(wantedFromContent(game, plan), new Set(["char.eel.idle", "char.eel.attack", "char.eel.hit", "char.eel.guard", "char.stowe.idle", "char.stowe.hit"]));
    expect(r.state).toBe("fail");
    expect(r.faults.map((f) => f.path)).toEqual(["enemy/stowe/attack", "enemy/stowe/contact"]);
    expect(r.line).toMatch(/^coverage: 8 keys \(2 enemies in 8 poses,/);
  });

  // Regression (asks last-train T6-foe-ahead-facing, T6-car-coverage, 2026-12-13): every enemy was asked to face left,
  // though a foe ahead on the line faces the train, screen-right, as its art table says; and nothing asked each card for
  // its car, so a card with no car picture passed every check.
  it("reads an enemy's facing from the game's art table or plan, and asks each card for the pieces its plan names", () => {
    const game = { content: { enemies: { rail_wolf: { id: "rail_wolf", role: "ahead" }, eel: { id: "eel", role: "minion" } }, people: {}, cards: { stoker: {}, coal_shovel: {} }, relics: {}, cases: {} } } as never;
    const plan = parsePosePlan({ painted: ["idle"], facing: { ahead: "right" }, pieces: { "*": ["char.car_{id}.idle"], stoker: ["char.car_{id}.attack"] } }, "poses.json");
    const ws = wantedFromContent(game, plan);
    expect(ws.filter((w) => w.need === "enemy").map((w) => [w.id, w.facing])).toEqual([["eel", "left"], ["rail_wolf", "right"]]);
    expect(ws.filter((w) => w.need === "piece").map((w) => w.own[0])).toEqual(["char.car_coal_shovel.idle", "char.car_stoker.idle", "char.car_stoker.attack"]);
    // The art table's facing by id stands over the plan's by role.
    expect(wantedFromContent(game, { ...plan, facing: { ...plan.facing, rail_wolf: "left" } }).find((w) => w.id === "rail_wolf")?.facing).toBe("left");
    // A card whose car is missing fails as a missing figure does; its card picture alone is drawn in code and listed.
    const files = new Set(["char.eel.idle", "char.rail_wolf.idle", "char.car_coal_shovel.idle", "char.car_stoker.idle", "card.stoker"]);
    const r = coverage(ws, files);
    expect([r.state, r.faults.map((f) => f.path)]).toEqual(["fail", ["card/stoker/char.car_stoker.attack"]]);
    expect(r.line).toMatch(/2 cards and 3 pieces of theirs/);
    // The facing the check holds the manifest to is the table's: a foe ahead painted facing left fails.
    const facing = new Map(ws.filter((w) => w.need === "enemy" && w.facing !== null).map((w) => [w.id, w.facing!] as const));
    const fig = { file: "char.rail_wolf.idle", id: "rail_wolf", kind: "char" as const, size: [100, 200] as const, pieces: 1, stray: 0, cut: [] };
    const manifest = { characters: { rail_wolf: { facing: "left", canvas: [100, 200] } }, people: {}, backgrounds: {} };
    expect(consistency([fig], manifest, facing).faults.map((f) => f.path)).toEqual(["rail_wolf"]);
    expect(() => parsePosePlan({ painted: ["idle"], facing: { eel: "up" } }, "p")).toThrow(/facing must map/);
    expect(() => parsePosePlan({ painted: ["idle"], pieces: { "*": "char.car_{id}.idle" } }, "p")).toThrow(/pieces must map/);
  });

  // Regression (HY-c): coverage asked each case for `bg.case.<case id>`, whatever plate the case stands on, so a game whose
  // cases share a district's plate (the sixth game's 27 fights on its acts' coasts) was asked for 27 pictures nothing
  // draws and never for the plates the client does draw.
  it("asks for the plate each case stands on, once, by the key the client draws it by", () => {
    const game = { content: { enemies: {}, people: {}, cards: {}, relics: {}, cases: { shore: { id: "shore", place: { plate: "bg/district/coast" } }, pier: { id: "pier", place: { plate: "bg/district/coast" } }, gate: { id: "gate", place: { plate: "bg/case/gate" } } } } } as never;
    expect(wantedFromContent(game).map((w) => [w.need, w.id, w.own[0]])).toEqual([["place", "bg/case/gate", "bg.case.gate"], ["place", "bg/district/coast", "bg.district.coast"]]);
    expect(coverage(wantedFromContent(game), new Set(["bg.district.coast", "bg.case.gate"])).state).toBe("pass");
  });

  // Regression (HB): a second game's art stages run while its pool may still be the scaffold's, and coverage asked a
  // picture of each scaffold card, enemy and case, which no stage paints, so the art gate could not pass.
  it("asks no picture of the scaffold's stand-in keys", () => {
    const game = { content: { enemies: { eel: { id: "eel", role: "minion" }, scaffold_brute: { id: "scaffold_brute", role: "minion" } }, people: {}, cards: { scaffold_strike: {}, pick: {} }, relics: {}, cases: { scaffold_case: {} } } } as never;
    expect(wantedFromContent(game).map((w) => w.own[0])).toEqual(["char.eel.idle", "char.eel.attack", "char.eel.hit", "card.pick"]);
    // The scaffold's own pack, which every new game starts from, asks for nothing.
    expect(wantedFromContent(scaffoldGame)).toEqual([]);
  });

  it("reads a game's pose plan from its style folder, and refuses one that is not a plan", () => {
    const root = mkdtempSync(join(tmpdir(), "yard-poses-"));
    try {
      expect(posePlanOf("toy", root)).toMatchObject({ painted: ["idle", "attack", "hit"], from: expect.stringMatching(/^the default/) });
      mkdirSync(join(root, "yard/games/toy/style"), { recursive: true });
      writeFileSync(join(root, "yard/games/toy/style/poses.json"), JSON.stringify({ painted: ["idle", "attack", "hit"], roles: { boss: ["contact"] }, code: ["recover"] }));
      expect(posePlanOf("toy", root)).toMatchObject({ roles: { boss: ["contact"] }, code: ["recover"], from: "yard/games/toy/style/poses.json" });
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
    expect(() => parsePosePlan({ painted: ["attack"] }, "p")).toThrow(/must hold idle/);
    expect(() => parsePosePlan({ painted: ["idle", "defeat"], code: ["defeat"] }, "p")).toThrow(/defeat is both painted and made in code/);
    expect(() => parsePosePlan({ painted: ["idle", "Attack"] }, "p")).toThrow(/pose names/);
  });

  it("fails a stray piece, a pose off its canvas and a figure facing the wrong way; lists several pieces", () => {
    const fig = (file: string, over: Partial<Parameters<typeof consistency>[0][number]> = {}) => ({ file, id: "mugger", kind: "char" as const, size: [100, 200] as const, pieces: 1, stray: 0, cut: [], ...over });
    const manifest = { characters: { mugger: { facing: "right", canvas: [100, 200] } }, people: {}, backgrounds: {} };
    const r = consistency([fig("char.mugger.idle", { stray: 1 }), fig("char.mugger.hit", { pieces: 4 }), fig("char.mugger.attack", { size: [100, 210] })], manifest, new Map([["mugger", "left"]]));
    expect(r.faults.map((f) => f.path)).toEqual(["char.mugger.idle", "char.mugger.attack", "mugger"]);
    expect(r.printed.join(" ")).toMatch(/several pieces, listed: 1/);
    expect(consistency([fig("char.mugger.hit", { pieces: 4 })], { ...manifest, characters: { mugger: { facing: "left", canvas: [100, 200] } } }, new Map([["mugger", "left"]])).state).toBe("pass");
  });

  // Regression (the HB check, 2026-12-08): a final whose figure stood 60 px above its baseline, on the canvas the
  // manifest gives, passed: consistency read the canvas and the facing, never where the feet stand.
  it("fails a pose whose feet are off the manifest's baseline, within the alpha threshold's two rows", () => {
    const fig = (file: string, bottom: number) => ({ file, id: "mugger", kind: "char" as const, size: [100, 200] as const, pieces: 1, stray: 0, cut: [], box: [10, 20, 90, bottom] });
    const manifest = { characters: { mugger: { facing: "left", canvas: [100, 200], baseline: 196 } }, people: {}, backgrounds: {} };
    const r = consistency([fig("char.mugger.idle", 196), fig("char.mugger.hit", 194), fig("char.mugger.attack", 136)], manifest, new Map([["mugger", "left"]]));
    expect(r.faults.map((f) => [f.path, f.message])).toEqual([["char.mugger.attack", "stands with its feet at row 136, but the manifest gives mugger the baseline 196: the figure jumps when the pose changes"]]);
  });

  it("counts the rain and never fails on it", () => {
    const r = weather({ characters: {}, people: {}, backgrounds: { a: { raining: true }, b: { raining: false }, c: {} } });
    expect(r.state).toBe("pass");
    expect(r.value).toBeCloseTo(1 / 3);
    expect(r.entries).toEqual(["a"]);
  });

  it("lists pairs of people as alike as one person's own paintings, then below a reader's accepted pair", () => {
    const face = { box: [], scale: 1 };
    const pairs: [string, string, number][] = [
      ["bust/b", "bust/c", 0.8], ["bust/e", "person/e", 0.7], ["bust/d", "bust/e", 0.62], ["bust/a", "person/a", 0.6],
      ["bust/c", "bust/d", 0.55], ["bust/f", "person/f", 0.5], ["bust/a", "bust/b", 0.3],
    ];
    const lk = { faces: Object.fromEntries(["bust/a", "person/a", "bust/b", "bust/c", "bust/d", "bust/e", "person/e", "bust/f", "person/f"].map((k) => [k, face])), pairs };
    const of = (k: string) => k.split("/")[1]!;
    // The bar is the median of the three people's own two paintings: 0.6.
    expect(likenessList(lk, of, []).entries).toEqual(["bust/b ~ bust/c", "bust/d ~ bust/e"]);
    // A reader accepted a and b as two people at 0.3: everything closer is listed.
    expect(likenessList(lk, of, [["bust/a", "bust/b"]]).entries).toEqual(["bust/b ~ bust/c", "bust/d ~ bust/e", "bust/c ~ bust/d"]);
    // One pair of a person's own paintings is no median: each face's mutual nearest look-alike.
    const few = { ...lk, pairs: pairs.filter(([a]) => a !== "bust/e" && a !== "bust/f") };
    expect(likenessList(few, of, []).entries).toEqual(["bust/b ~ bust/c", "bust/d ~ bust/e"]);
    expect(likenessList(few, of, []).line).toMatch(/each other's nearest/);
  });

  it("gives one verdict for a batch: a failing gate or band fails it, a list never does", () => {
    const pass = { state: "pass" as const, examined: 1, line: "", printed: [], faults: [] };
    expect(batchVerdict({ hue: pass, weather: { ...pass, state: "fail" } })).toBe("pass");
    expect(batchVerdict({ hue: { ...pass, state: "fail" } })).toBe("fail");
    // Regression (T6-partial): a part asked for that read nothing (busyness on a batch with no plate) passed beside a
    // part that read something. A check that looked at too little has not passed; nor has a batch with a picture no
    // part could place.
    expect(batchVerdict({ hue: { ...pass, state: "not read" }, busyness: pass })).toBe("fail");
    expect(batchVerdict({ hue: pass, busyness: pass }, 0, 1)).toBe("fail");
    expect(batchVerdict({ hue: pass, weather: { ...pass, state: "not read" } })).toBe("pass");
    // A batch that read no part that decides looked at nothing, and a picture that could not be read fails it.
    expect(batchVerdict({ hue: { ...pass, state: "not read" }, weather: pass })).toBe("fail");
    expect(batchVerdict({ weather: pass })).toBe("pass");
    expect(batchVerdict({ hue: pass }, 1)).toBe("fail");
  });

  it("reads keys from the catalog's file names and the style probes' names", () => {
    expect(parseName("char.augie.lips.left")).toMatchObject({ key: "char/augie/lips.left", kind: "char", id: "augie", pose: "lips.left" });
    expect(parseName("bg.case.night_court")).toMatchObject({ key: "bg/case/night_court", kind: "plate" });
    expect(parseName("bust.dot")).toMatchObject({ key: "bust/dot", kind: "bust", id: "dot" });
    expect(parseName("map.lights.1")).toMatchObject({ kind: "hub" });
    expect(parseName("bg_alley")).toMatchObject({ kind: "plate" });
    expect(parseName("detective_sheet")).toMatchObject({ kind: "sheet", id: "detective" });
    expect(parseName("hoodlum_idle")).toMatchObject({ kind: "char", id: "hoodlum", pose: "idle" });
    // Every kind the catalog names is placed; a style draft's own names are not (T6-partial).
    for (const f of ["duty.study", "fx.mirror_door", "scene.landlord"]) expect(parseName(f).kind).not.toBe("other");
    // Words-art (2026-12-09): a close's picture and a lead card's own picture are story pictures, read as panels.
    for (const f of ["close.sal", "close.study.fought", "lead.packard"]) expect(parseName(f).kind).toBe("panel");
    for (const f of ["wren.idle", "ground_fell", "intro.well"]) expect(parseName(f).kind).toBe("other");
    // Regression (HY-c): a logo's final was a name the check could not place, so three logos failed every part.
    expect(parseName("logo.last_train")).toMatchObject({ key: "logo/last_train", kind: "overlay" });
    expect(draftName("char.augie.idle")).toBe("augie.idle");
    expect(parseName(draftName("card.rub_salt_in")).kind).toBe("other");
  });

  // Regression (HB): the first game's art tables paint five ritual pieces (`piece.<id>`, hub.ts) that the check could
  // not place, so its own kept finals would have failed the art check as a batch read in part once they were made.
  // The class: every file a game's art tables name is a name the check places.
  it("places every file the first game's art tables name", () => {
    const rows = artRows(buildCatalog(noir.content), () => true);
    expect(rows.filter((r) => r.file.startsWith("piece.")).length).toBeGreaterThan(0);
    expect(rows.filter((r) => parseName(r.file).kind === "other").map((r) => r.file)).toEqual([]);
  });
});

describe("measure.py on controls it can be checked against by hand", () => {
  let dir = "";
  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), "yard-art-controls-"));
    // Flat swatches and two matted figures, drawn by Pillow: no image model.
    const py = `
import sys
from PIL import Image, ImageDraw
d = sys.argv[1]
Image.new("RGB", (64, 64), (224, 60, 49)).save(f"{d}/red.png")
Image.new("RGB", (64, 64), (240, 138, 36)).save(f"{d}/orange.png")
Image.new("RGB", (64, 64), (128, 128, 128)).save(f"{d}/grey.png")
fig = Image.new("RGBA", (200, 300), (0, 0, 0, 0)); ImageDraw.Draw(fig).rectangle((50, 40, 150, 290), fill=(30, 90, 200, 255)); fig.save(f"{d}/one.png")
two = fig.copy(); ImageDraw.Draw(two).rectangle((0, 0, 12, 12), fill=(255, 255, 255, 255)); two.save(f"{d}/stray.png")
plate = Image.new("RGB", (1920, 1080), (40, 60, 120)); dr = ImageDraw.Draw(plate)
for x in range(0, 1920, 8): dr.line((x, 430, x, 880), fill=(240, 230, 200), width=2)
plate.save(f"{d}/busy.png")
Image.new("RGB", (1920, 1080), (40, 60, 120)).save(f"{d}/flat.png")
face = Image.new("RGBA", (400, 500), (0, 0, 0, 0)); fd = ImageDraw.Draw(face)
fd.rectangle((60, 380, 340, 500), fill=(40, 60, 140, 255)); fd.ellipse((110, 60, 290, 300), fill=(232, 180, 150, 255))
fd.ellipse((150, 150, 180, 170), fill=(40, 30, 30, 255)); fd.ellipse((220, 150, 250, 170), fill=(40, 30, 30, 255)); fd.ellipse((175, 230, 225, 250), fill=(200, 40, 50, 255))
fd.rectangle((185, 300, 215, 380), fill=(232, 180, 150, 255)); face.save(f"{d}/face_a.png"); face.transpose(Image.FLIP_LEFT_RIGHT).save(f"{d}/face_b.png")
`;
    const r = spawnSync(process.env["YARD_PYTHON"] ?? "python3", ["-I", "-c", py, dir], { encoding: "utf8" });
    if (r.status !== 0) throw new Error(r.stderr);
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it("puts a flat red, a flat orange and a grey where they belong", () => {
    const [red, orange, grey] = measure(["red", "orange", "grey"].map((n) => ({ path: join(dir, `${n}.png`), kind: "picture" as const })), 1);
    if (red === undefined || "error" in red || orange === undefined || "error" in orange || grey === undefined || "error" in grey) throw new Error("unreadable control");
    expect(red.colour.bands.red).toBe(1);
    expect(orange.colour.bands.orange).toBe(1);
    expect(grey.colour.saturated).toBe(0);
    expect(grey.colour.neutral).toBe(1);
  });

  it("finds the stray block in a corner, and none in a clean figure", () => {
    const [one, stray] = measure([{ path: join(dir, "one.png"), kind: "figure" as const }, { path: join(dir, "stray.png"), kind: "figure" as const }], 1);
    if (one === undefined || "error" in one || stray === undefined || "error" in stray) throw new Error("unreadable control");
    expect(one.matte).toMatchObject({ pieces: 1, stray: 0 });
    expect(stray.matte?.stray).toBe(1);
  });

  it("reads edges in the figure band of a busy plate and none on a flat one", () => {
    const [busy, flat] = measure([{ path: join(dir, "busy.png"), kind: "plate" as const }, { path: join(dir, "flat.png"), kind: "plate" as const }], 1);
    if (busy === undefined || "error" in busy || flat === undefined || "error" in flat) throw new Error("unreadable control");
    expect(busy.edges?.edge_share_band).toBeGreaterThan(0.3);
    expect(flat.edges?.edge_share_band).toBe(0);
  });

  // Regression (wave 2a integration): a batch of Git LFS pointers (the art store never pulled, CLAUDE.md's first
  // symptom) read every picture as unreadable, read no part, and passed. So did an empty folder.
  it("fails a batch of LFS pointers and an empty batch: a batch that looked at nothing has not passed", async () => {
    const pointers = join(dir, "pointers");
    const empty = join(dir, "empty");
    mkdirSync(pointers);
    mkdirSync(empty);
    for (const name of ["bust.dot", "char.mugger.idle", "bg.case.night_court"]) writeFileSync(join(pointers, `${name}.png`), `version https://git-lfs.github.com/spec/v1\noid sha256:${"0".repeat(64)}\nsize 123456\n`);
    const refs = referencesFor("four-dollars")!;
    const check = (d: string) => artCheck({ batch: readBatch(d), refs, margin: 0.05, wanted: null, parts: ["hue", "vibrancy", "busyness", "consistency", "weather"], workers: 1 });
    const p = check(pointers);
    expect(p.unreadable.length).toBe(3);
    expect(p.verdict).toBe("fail");
    expect(formatReport(p).join("\n")).toMatch(/FAULT 3 of its pictures could not be read/);
    const e = check(empty);
    expect(e.verdict).toBe("fail");
    expect(formatReport(e).join("\n")).toMatch(/FAULT hue read nothing/);
    // A registered check on the same pointers fails with each picture named, and does not settle as a pass.
    const ctx: ArtCtx = { gameId: "four-dollars", plan: { source: "a test", counts: {} }, root: dir, stamp: { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 }, workers: 1, plant: null, art: { what: "LFS pointers", dir: pointers } };
    const v = await runParts("art.hue-spread", ["hue"], { hue: "L58" }, {} as never, ctx);
    expect(v.state).toBe("fail");
    expect((v.faults ?? []).filter((f) => f.code === "art.unreadable").map((f) => f.path).sort()).toEqual(["bust.dot", "char.mugger.idle"]);
  });

  // Regression (T6-partial; T6 round 1's referee, F1): a style draft's batch, its pictures saved by figure and pose, was
  // read on its two model sheets and passed, its busyness on no plate. It fails now, and every unread file is named.
  it("fails a batch it can read only in part, and names each picture no part read", async () => {
    const part = join(dir, "partial");
    mkdirSync(part);
    const py = `
import sys
from PIL import Image, ImageDraw
d = sys.argv[1]
for name, colour in [("sheet.wren", (40, 90, 200)), ("sheet.stowe", (120, 60, 180)), ("wren.idle", (40, 90, 200)), ("stone.hit", (90, 90, 120))]:
    im = Image.new("RGBA", (200, 300), (0, 0, 0, 0)); ImageDraw.Draw(im).rectangle((50, 40, 150, 290), fill=colour + (255,)); im.save(f"{d}/{name}.png")
Image.new("RGB", (1920, 1080), (40, 60, 120)).save(f"{d}/ground_fell.png")
`;
    const r = spawnSync(process.env["YARD_PYTHON"] ?? "python3", ["-I", "-c", py, part], { encoding: "utf8" });
    if (r.status !== 0) throw new Error(r.stderr);
    const refs = referencesFor("four-dollars")!;
    const report = artCheck({ batch: readBatch(part), refs, margin: 0.05, wanted: null, parts: ["hue", "busyness"], workers: 1 });
    expect(report.parts.hue?.examined).toBe(2);
    expect(report.unnamed).toEqual(["ground_fell.png", "stone.hit.png", "wren.idle.png"]);
    expect(report.verdict).toBe("fail");
    const text = formatReport(report).join("\n");
    for (const f of report.unnamed) expect(text).toContain(f);
    expect(text).toMatch(/FAULT busyness read nothing/);
    // The registered checks fail it the same way, each file a fault.
    const ctx: ArtCtx = { gameId: "four-dollars", plan: { source: "a test", counts: {} }, root: dir, stamp: { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 }, workers: 1, plant: null, art: { what: "a style draft's batch", dir: part } };
    const v = await runParts("art.hue-spread", ["hue"], { hue: "L58" }, {} as never, ctx);
    expect(v.state).toBe("fail");
    expect((v.faults ?? []).filter((f) => f.code === "art.unnamed").map((f) => f.path)).toEqual(["ground_fell.png", "stone.hit.png", "wren.idle.png"]);
    const b = await runParts("art.vibrancy-and-busyness", ["busyness"], { busyness: "L57" }, {} as never, { ...ctx, art: { what: "sheets only", dir: part, drop: ["wren.idle", "stone.hit", "ground_fell"] } } as ArtCtx);
    expect(b.state).toBe("fail");
    expect(b.faults?.[0]?.message).toMatch(/no plates in the batch: a part that read nothing has not passed/);
  });

  // Regression (the HA2 check, 2026-12-08): the second game's manifest named the harness's research file, which records
  // no picked style. Vibrancy read undecided, the band was listed, and the style stage's gate would have ended the stage
  // with its floor of strong colour never read. At a gate it fails, naming where the references came from.
  it("fails vibrancy at a gate whose references record no picked style, and passes the same batch against a pick", async () => {
    const kept = join(dir, "kept");
    mkdirSync(kept);
    const py = `
import sys
from PIL import Image, ImageDraw
d = sys.argv[1]
for name, colour in [("char.eel.idle", (40, 90, 200)), ("char.stowe.idle", (150, 60, 190))]:
    im = Image.new("RGBA", (200, 300), (0, 0, 0, 0)); ImageDraw.Draw(im).rectangle((50, 40, 150, 290), fill=colour + (255,)); im.save(f"{d}/{name}.png")
Image.new("RGB", (1920, 1080), (40, 60, 120)).save(f"{d}/bg.fell.ground.png")
`;
    const r = spawnSync(process.env["YARD_PYTHON"] ?? "python3", ["-I", "-c", py, kept], { encoding: "utf8" });
    if (r.status !== 0) throw new Error(r.stderr);
    const write = (name: string, refs: References) => {
      writeFileSync(join(dir, name), JSON.stringify(refs));
      return { file: join(dir, name), shown: `test/${name}`, from: "game" as const };
    };
    const ctx = (refs: ReturnType<typeof write>): ArtCtx => ({ gameId: "toy", plan: { source: "a test", counts: {} }, root: dir, stamp: { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 }, workers: 1, plant: null, art: { what: "a kept style", dir: kept }, refs });
    const lenient: References = { ...REFS, summary: { ...REFS.summary, chroma: s(30, 1, 200) } };
    const v = await runParts("art.vibrancy-and-busyness", ["vibrancy", "busyness"], { vibrancy: "L57", busyness: "L57" }, {} as never, ctx(write("unpicked.json", { ...lenient, picked: null })));
    expect(v.state).toBe("fail");
    expect(v.faults?.find((f) => f.code === "art.no-pick")).toMatchObject({ path: "test/unpicked.json", row: "L57" });
    const picked = await runParts("art.vibrancy-and-busyness", ["vibrancy", "busyness"], { vibrancy: "L57", busyness: "L57" }, {} as never, ctx(write("picked.json", { ...lenient, picked: { ...REFS.picked!, saturated: { mean: 0.5, se: 0.01, floor: 0 } } })));
    expect(picked.faults?.some((f) => f.code === "art.no-pick")).toBe(false);
    expect(picked.state).toBe("pass");
  });

  // Regression (T6-plant): the art plants read the first game's folders, which a second game's art run lacks, so a plant
  // on it read nothing and was never caught. A game names its own in its art run's plants.json.
  it("a plant reads the game's own folder where its art run names one, else the first game's", () => {
    const runs = join(dir, "runs");
    mkdirSync(join(runs, "style/draft-2/raw"), { recursive: true });
    expect(plantFolder(runs, "art.discarded-dull", "raw/C")).toEqual({ dir: join(runs, "raw/C"), what: "raw/C" });
    writeFileSync(join(runs, "plants.json"), JSON.stringify({ "art.discarded-dull": "style/draft-2/raw", "art.busy-original": "../elsewhere" }));
    expect(plantFolder(runs, "art.discarded-dull", "raw/C")).toEqual({ dir: join(runs, "style/draft-2/raw"), what: "the game's own (style/draft-2/raw, plants.json)" });
    expect(plantFolder(runs, "art.busy-original", "style/B/raw").dir).toBe(join(runs, "style/B/raw"));
  });

  it("finds a face, and holds a face and its mirror to be the same", () => {
    const lk = likeness([{ id: "bust/a", path: join(dir, "face_a.png") }, { id: "bust/b", path: join(dir, "face_b.png") }]);
    expect(lk.faces["bust/a"]).not.toBeNull();
    expect(lk.pairs[0]![2]).toBeGreaterThan(0.95);
  });
});

// Opt-in: they read some 600 pictures (about a minute cold, 45 s cached), too long for `pnpm game`.
const RUNS = process.env["YARD_ART_RUNS"] ?? "";
const HAVE_ART = RUNS !== "" && existsSync(join(RUNS, "final/B/manifest.json")) && existsSync(join(RUNS, "raw/B-orange")) && existsSync(join(RUNS, "raw/C"));

describe.skipIf(!HAVE_ART)("on the first game's pictures", () => {
  const refs = referencesFor("four-dollars")!;
  const style = (name: string) => artCheck({ batch: readBatch(join(RUNS, "raw", name)), refs, margin: 0.05, wanted: null, parts: ["hue", "vibrancy", "busyness"], workers: 2 });

  it("fails the two discarded palettes, passes the kept one, and prints each style's red plus orange", () => {
    const [kept, orange, dull] = ["B", "B-orange", "C"].map(style) as [ReturnType<typeof style>, ReturnType<typeof style>, ReturnType<typeof style>];
    expect(kept.verdict).toBe("pass");
    expect(orange.verdict).toBe("fail");
    expect(orange.parts.hue?.state).toBe("fail");
    expect(dull.verdict).toBe("fail");
    expect(dull.parts.vibrancy?.state).toBe("fail");
    const lines = compareStyles([kept, orange, dull], refs).join("\n");
    for (const name of ["B", "B-orange", "C"]) expect(lines).toMatch(new RegExp(`^  ${name}\\s+\\d+\\.\\d%`, "m"));
    expect(lines).toMatch(/B-orange \(discarded\)\s+62\.\d%/);
  });

  it("fails style B as first drawn on busyness", () => {
    const r = artCheck({ batch: readBatch(join(RUNS, "style/B/raw")), refs, margin: 0.05, wanted: null, parts: ["busyness"], workers: 2 });
    expect(r.parts.busyness?.state).toBe("fail");
  });

  it("names, on the old cast, the pairs that share a face", () => {
    const r = artCheck({ batch: readBatch(join(RUNS, "final/B")), refs, margin: 0.05, wanted: null, parts: ["likeness"], workers: 2 });
    const listed = new Set((r.parts.likeness?.entries ?? []).map((e) => e.split(" ~ ").map((k) => k.split("/")[1]).sort().join("+")));
    // The places look (2026-12-03): "Most of the young women's busts share one face (dot, rosa, june, bridget, lottie)".
    expect(listed).toContain("bridget+rosa");
    // The owner's "same chick" in three acts: Dot's Act 2 figure and her League figure, beside the young women.
    expect(listed).toContain("dot+lottie");
    expect(listed).toContain("bridget+dot_league");
  });

  it("fails coverage on a drawn stand-in for an enemy, and only lists a card drawn in code", async () => {
    const game = await loadGame("four-dollars");
    const wanted = await wantedFor("four-dollars", game);
    const dropped = readBatch(join(RUNS, "final/B"), { drop: ["char.nightbird.idle", "char.nightbird.attack", "char.nightbird.hit", "card.jab"] });
    const r = artCheck({ batch: dropped, refs, margin: 0.05, wanted, parts: ["coverage"], workers: 2 });
    expect(r.verdict).toBe("fail");
    expect(r.parts.coverage?.faults.find((f) => f.path === "enemy/nightbird")?.message).toMatch(/stand-in/);
    expect(r.parts.coverage?.faults.some((f) => f.path === "card/jab")).toBe(false);
    expect(r.parts.coverage?.entries).toContain("card/jab");
  });

  describe("each registered art check catches its plant", () => {
    const harnessDir = join(REPO, "yard/harness");
    const run = async (checkId: string, plantId: string | null): Promise<Verdict> => {
      const h = await openHarness(harnessDir);
      expect(h.registry.refused.filter((r) => r.id.startsWith("art."))).toEqual([]);
      const check = h.registry.checks.get(checkId)!;
      const game = await loadGame("four-dollars");
      const plan = await loadPlan("four-dollars", game);
      const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 };
      const ctx: Ctx = { gameId: "four-dollars", plan, root: join(REPO, "yard"), stamp, workers: 2, plant: plantId };
      if (plantId === null) return check.run(game, ctx);
      const plant: Plant = h.registry.plants.get(plantId)!;
      const planted = await plant.make(game, ctx);
      return check.run(planted.game, planted.ctx);
    };
    const paths = (v: Verdict) => (v.faults ?? []).map((f) => f.path);

    it("hue spread: the discarded orange palette", async () => {
      expect((await run("art.hue-spread", null)).state).toBe("pass");
      expect((await run("art.hue-spread", "art.discarded-orange")).state).toBe("fail");
    });
    it("hue spread, vibrancy and busyness: a batch read only in part", async () => {
      for (const id of ["art.hue-spread", "art.vibrancy-and-busyness"]) {
        const v = await run(id, "art.partial-read");
        expect(v.state).toBe("fail");
        expect(paths(v)).toContain("augie.idle.webp");
      }
    });
    it("vibrancy and busyness: the discarded dull palette, and B as first drawn", async () => {
      expect((await run("art.vibrancy-and-busyness", null)).state).toBe("pass");
      const dull = await run("art.vibrancy-and-busyness", "art.discarded-dull");
      expect(dull.faults?.some((f) => f.code === "art.vibrancy")).toBe(true);
      const busy = await run("art.vibrancy-and-busyness", "art.busy-original");
      expect(busy.faults?.some((f) => f.code === "art.busyness")).toBe(true);
    });
    it("coverage: an enemy's pictures removed, and the office's", async () => {
      const own = paths(await run("art.coverage", null));
      expect(own).not.toContain("enemy/nightbird");
      expect(paths(await run("art.coverage", "art.enemy-standin"))).toContain("enemy/nightbird");
      expect(paths(await run("art.coverage", "art.place-missing"))).toContain("office/base");
    });
    it("consistency: the pilot's Mugger with a stray block", async () => {
      expect((await run("art.consistency", null)).state).toBe("pass");
      expect(paths(await run("art.consistency", "art.stray-piece"))).toContain("char.mugger.idle");
    });
    it("weather: every place raining", async () => {
      const own = await run("art.weather", null);
      const wet = await run("art.weather", "art.always-raining");
      expect(own.value).toBeLessThan(0.5);
      expect(wet.value).toBe(1);
    });
    it("likeness: June's bust painted as Rosa's", async () => {
      const v = await run("art.likeness", "art.one-face");
      expect((v.entries ?? []).map((e) => e.path)).toContainEqual(expect.stringMatching(/^bust\/(june ~ bust\/rosa|rosa ~ bust\/june)$/));
    });
  });
});

// Regression (ask beast T7-batch-floor, T7 r1, the packet unit): a batch of the style's own pale old things read 11.4%
// strong colour and failed the floor of 27.4% the whole kept cast set, while the kept cast with that batch in it read
// 30.6%. The floor is read on the kept cast with the batch in it: a batch fails for how it is painted.
describe("a batch read against the kept cast it adds to", () => {
  const vivid = (n: number) => Array.from({ length: n }, () => colour({ orange: 0.2 }, 21, 0.4));
  const pale = (n: number, sat: number) => Array.from({ length: n }, () => colour({ orange: 0.2 }, 18, sat));

  it("passes a batch of pale figures that keeps the kept cast over the floor, and says the batch's own share", () => {
    const batch = pale(3, 0.12);
    expect(vibrancy(batch, REFS).state).toBe("fail");
    const r = vibrancy(batch, REFS, [...vivid(20), ...batch]);
    expect(r.state).toBe("pass");
    expect(r.line).toMatch(/the kept cast's with this batch in it \(23 pictures; the batch alone 12\.0%/);
  });

  it("fails a batch that takes the kept cast under the floor", () => {
    const batch = pale(20, 0.05);
    const r = vibrancy(batch, REFS, [...vivid(4), ...batch]);
    expect(r.state).toBe("fail");
    expect(r.faults.map((f) => f.message).join(" ")).toMatch(/of the kept cast's with this batch in it .* is under the floor/);
  });
});
