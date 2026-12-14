// The finals step's promises (finals.ts): a pose swap does not move a
// character's feet, the cast keeps its relative heights, a bust or relic is
// centred on its square, a card, plate or panel loses nothing, every
// background key says whether it rains, a bystander stands on its own canvas
// at its height, and the files land under the names sync-art.ts copies,
// including the art the client does not list yet (rows.ts: a bystander,
// the detective's force pose, a case's own plate). The last group runs the whole command on small painted
// images, so it needs python3 with Pillow, as codex_image.py does.
//
// Run: pnpm exec vitest run --config tools/art/vitest.config.ts (from yard/).

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { noir } from "../../packages/content-noir/src/index.ts";
import { buildCatalog } from "../../packages/client/src/shared/assets/catalog.ts";
import type { Box, Figure, Manifest } from "./finals.ts";
import { DETECTIVE_HEIGHT, MANIFEST, PAD, RAINING_OVERRIDE, SPRITE_PX_PER_UNIT, backgroundsOf, layoutCharacter, layoutFit, layoutFlat, layoutSquare, makeFinals as makeAny, polygonFault } from "./finals.ts";
import { DRAWN_SCALE, HEIGHTS, finals as FIRST_GAME_TABLE, hubManifest } from "../../games/four-dollars/art/finals.ts";
import { HUB_SPOTS } from "../../games/four-dollars/art/hubspots.ts";
import { STAGE_CUTS } from "./cuts.ts";
import { ACT_FIGURES } from "../../games/four-dollars/art/acts.ts";
import { ENEMY_NAMES } from "../../games/four-dollars/art/skins.ts";
import { DEBTOR_FIGURES } from "../../games/four-dollars/art/debtors.ts";
import { PEOPLE } from "../../games/four-dollars/art/people.ts";
import { artRows } from "../../games/four-dollars/art/rows.ts";
import type { Scene } from "../../games/four-dollars/art/scenes.ts";
import { PLATE_SCENES } from "../../games/four-dollars/art/scenes.ts";

const rows = buildCatalog(noir.content);

/** The finals step on the first game's table (games/four-dollars/art/finals.ts), as `pnpm art:finals --game four-dollars` runs it. */
const makeFinals = (o: Omit<Parameters<typeof makeAny>[0], "table">) => makeAny({ table: FIRST_GAME_TABLE, ...o });

/** A figure inside a source canvas of up to 2000 px: its box and a feet x inside it. */
const figureArb: fc.Arbitrary<Figure> = fc
  .record({ l: fc.integer({ min: 0, max: 1500 }), t: fc.integer({ min: 0, max: 1500 }), w: fc.integer({ min: 20, max: 1500 }), h: fc.integer({ min: 20, max: 1500 }), f: fc.double({ min: 0, max: 1, noNaN: true }) })
  .map(({ l, t, w, h, f }) => ({ box: [l, t, l + w, t + h] as Box, feetX: l + f * w }));

const posesArb = fc
  .tuple(figureArb, fc.array(fc.tuple(fc.constantFrom("boot", "lens", "hit", "attack", "attack1", "defeat"), figureArb), { maxLength: 6 }))
  .map(([idle, rest]) => new Map<string, Figure>([["idle", idle], ...rest]));

describe("a character's poses share one canvas", () => {
  it("puts every pose's lowest row on the baseline and its feet on the anchor, at one scale, inside a clear pad", () => {
    fc.assert(
      fc.property(posesArb, fc.integer({ min: 100, max: 1200 }), (poses, idlePx) => {
        const lay = layoutCharacter(idlePx, poses);
        expect(lay.poses.size).toBe(poses.size);
        for (const [pose, f] of poses) {
          const p = lay.poses.get(pose)!;
          const [bw, bh] = [f.box[2] - f.box[0], f.box[3] - f.box[1]];
          expect(p.canvas).toEqual(lay.canvas);
          expect(p.at[1] + p.size[1]).toBe(lay.baseline);
          // One constant: each pose's size is its box times the idle's scale, to the pixel.
          expect(Math.abs(p.size[0] - bw * lay.scale)).toBeLessThanOrEqual(0.5 + 1e-9 + (bw * lay.scale < 1 ? 1 : 0));
          expect(Math.abs(p.size[1] - bh * lay.scale)).toBeLessThanOrEqual(0.5 + 1e-9 + (bh * lay.scale < 1 ? 1 : 0));
          // The feet's middle, carried through the crop and the resize, lands on the anchor.
          const feet = p.at[0] + ((f.feetX - f.box[0]) * p.size[0]) / bw;
          expect(Math.abs(feet - lay.anchor)).toBeLessThanOrEqual(1);
          expect(p.at[0]).toBeGreaterThanOrEqual(PAD);
          expect(p.at[1]).toBeGreaterThanOrEqual(PAD);
          expect(p.at[0] + p.size[0]).toBeLessThanOrEqual(lay.canvas[0] - PAD);
          expect(lay.baseline).toBe(lay.canvas[1] - PAD);
        }
        expect(lay.poses.get("idle")!.size[1]).toBe(Math.round(idlePx));
      }),
    );
  });

  it("takes the scale from the idle pose and refuses a character without one", () => {
    const idle: Figure = { box: [100, 50, 400, 1050], feetX: 250 };
    const lay = layoutCharacter(500, new Map([["idle", idle], ["boot", { box: [0, 0, 800, 800], feetX: 300 }]]));
    expect(lay.scale).toBe(0.5);
    expect(lay.poses.get("boot")!.size).toEqual([400, 400]);
    expect(() => layoutCharacter(500, new Map([["boot", idle]]))).toThrow(/idle/);
    expect(() => layoutCharacter(500, new Map([["idle", { ...idle, drawn: 0.8 }]]))).toThrow(/idle/);
  });

  // Words-art 2 (2026-12-09): the first game's four falls (gus, peacoat, picket_captain, sandhog) lie behind the prop they
  // dropped; standing the whole alpha box on the baseline floated each man up to 96 px off it, which the art check failed.
  it("stands a pose in several pieces on its largest piece, the piece below it hanging under the baseline", () => {
    const idle: Figure = { box: [0, 0, 100, 1000], feetX: 50 };
    const fall: Figure = { box: [0, 400, 300, 1000], feetX: 100, lift: 200 };
    const lay = layoutCharacter(500, new Map([["idle", idle], ["defeat", fall]]));
    const [i, d] = [lay.poses.get("idle")!, lay.poses.get("defeat")!];
    expect(i.at[1] + i.size[1]).toBe(lay.baseline);
    expect(d.at[1] + (1000 - 200 - 400) * lay.scale).toBe(lay.baseline);
    expect(d.at[1] + d.size[1]).toBe(lay.baseline + 100);
    expect(lay.canvas[1]).toBe(lay.baseline + 100 + PAD);
    expect(Math.abs(d.at[0] + (100 * d.size[0]) / 300 - lay.anchor)).toBeLessThanOrEqual(1);
    // With no piece below, the canvas is as before: the baseline its last row but the pad.
    const plain = layoutCharacter(500, new Map([["idle", idle], ["defeat", { ...fall, lift: 0 }]]));
    expect(plain.canvas[1]).toBe(plain.baseline + PAD);
  });

  it("divides a pose the generator drew at another scale by its ratio, its feet still on the baseline and anchor", () => {
    fc.assert(
      fc.property(posesArb, fc.double({ min: 0.5, max: 2, noNaN: true }), fc.integer({ min: 100, max: 1200 }), (poses, ratio, idlePx) => {
        const [pose, f] = [...poses].find(([p]) => p !== "idle") ?? ["boot", poses.get("idle")!];
        const lay = layoutCharacter(idlePx, new Map([...poses, [pose, { ...f, drawn: ratio }]]));
        const p = lay.poses.get(pose)!;
        const [bw, bh] = [f.box[2] - f.box[0], f.box[3] - f.box[1]];
        const s = lay.scale / ratio;
        expect(Math.abs(p.size[0] - bw * s)).toBeLessThanOrEqual(0.5 + 1e-9 + (bw * s < 1 ? 1 : 0));
        expect(Math.abs(p.size[1] - bh * s)).toBeLessThanOrEqual(0.5 + 1e-9 + (bh * s < 1 ? 1 : 0));
        expect(p.at[1] + p.size[1]).toBe(lay.baseline);
        expect(Math.abs(p.at[0] + ((f.feetX - f.box[0]) * p.size[0]) / bw - lay.anchor)).toBeLessThanOrEqual(1);
        expect(p.at[0] + p.size[0]).toBeLessThanOrEqual(lay.canvas[0] - PAD);
        expect(lay.poses.get("idle")!.size[1]).toBe(Math.round(idlePx));
      }),
    );
  });

  it("lists, for each style, only poses with an image of their own, each with its raw image, ratio and reason", () => {
    const poses = new Set(artRows(rows, () => false).filter((r) => r.kind === "char" && r.parent === null && r.pose !== "idle").map((r) => r.key));
    for (const entries of Object.values(DRAWN_SCALE)) {
      for (const [key, d] of Object.entries(entries)) {
        expect(poses.has(key), key).toBe(true);
        expect(d.raw).toMatch(/^[0-9a-f]{12,64}$/);
        expect(d.ratio).toBeGreaterThan(0.5);
        expect(d.ratio).toBeLessThan(2);
        // A jump of exactly 15% is listed (the rule's "15% or more"); 1.15 - 1 is 0.1499... in floating point.
        expect(Math.abs(d.ratio - 1)).toBeGreaterThanOrEqual(0.15 - 1e-9);
        expect(d.why.length).toBeGreaterThan(20);
      }
    }
  });
});

describe("the cast's heights", () => {
  // An enemy painted under a person's id (skins.ts ENEMY_NAMES: Benny Lusk) takes that person's canvas, not a height of its own.
  const enemies = Object.keys(noir.content.enemies).filter((id) => ENEMY_NAMES[id] === undefined);

  it("has a height for the detective, every enemy in content, every Debtor figure (debtors.ts) and every figure of Acts 2 and 3 (acts.ts)", () => {
    expect(Object.keys(HEIGHTS).sort()).toEqual([...new Set(["augie", ...enemies, ...Object.keys(DEBTOR_FIGURES), ...Object.keys(ACT_FIGURES)])].sort());
    for (const [id, f] of Object.entries(ACT_FIGURES)) expect([HEIGHTS[id]!.share, HEIGHTS[id]!.anchor], id).toEqual([f.share, f.anchor]);
    for (const id of Object.keys(DEBTOR_FIGURES)) {
      expect(HEIGHTS[id]!.share, id).toBeGreaterThan(0.85);
      expect(HEIGHTS[id]!.share, id).toBeLessThan(1.1);
    }
  });

  it("keeps the story's sizes: ordinary adults at the detective's height, the rat small, Big Sal big, the Peacoat half again as tall", () => {
    for (const id of ["pickpocket", "mugger", "goon", "nightbird", "mack", "yard_bull"]) expect(HEIGHTS[id]!.share).toBe(1);
    expect(HEIGHTS["sewer_rat"]!.share).toBeLessThan(0.5);
    expect(HEIGHTS["big_sal"]!.share).toBeGreaterThan(1);
    expect(HEIGHTS["peacoat"]!.share).toBe(1.5);
  });

  it("stands the detective's idle from 40% to 82% of the background's height", () => {
    expect(DETECTIVE_HEIGHT).toBeCloseTo(0.42, 10);
  });

  it("gives every bystander a height near a standing adult's, a seated one lower, each with its reason", () => {
    for (const [id, p] of Object.entries(PEOPLE)) {
      // Top-up 4: the trapped sandhog lies pinned under a beam, raised on one elbow; his box is half a standing man's.
      expect(p.share, id).toBeGreaterThan(id === "trapped_sandhog" ? 0.4 : 0.6);
      expect(p.share, id).toBeLessThan(1.2);
      expect(p.why.length, id).toBeGreaterThan(10);
    }
    expect(PEOPLE["june"]!.share).toBeLessThan(PEOPLE["bridget"]!.share);
  });
});

describe("squares and whole pictures", () => {
  it("centres a bust or relic on its square, aspect kept, inside the margin", () => {
    fc.assert(
      fc.property(figureArb, fc.constantFrom(512, 1024), ({ box }, side) => {
        const p = layoutSquare(box, side);
        const [w, h] = p.size;
        expect(p.canvas).toEqual([side, side]);
        expect(Math.max(w, h)).toBe(side - 2 * Math.round(side * 0.03));
        expect(Math.abs(p.at[0] - (side - w - p.at[0]))).toBeLessThanOrEqual(1);
        expect(Math.abs(p.at[1] - (side - h - p.at[1]))).toBeLessThanOrEqual(1);
        // Aspect kept: both sides are the box's times one scale, to the pixel.
        const s = (side - 2 * Math.round(side * 0.03)) / Math.max(box[2] - box[0], box[3] - box[1]);
        expect(Math.abs(w - (box[2] - box[0]) * s)).toBeLessThanOrEqual(0.5 + 1e-9);
        expect(Math.abs(h - (box[3] - box[1]) * s)).toBeLessThanOrEqual(1);
      }),
    );
  });

  it("keeps a card, plate or panel whole at the catalog's width, never wider than the picture", () => {
    expect(layoutFlat([2172, 724], [1536, 512])).toEqual({ box: null, size: [1536, 512], canvas: [1536, 512], at: [0, 0] });
    expect(layoutFlat([1536, 1024], [1536, 512]).size).toEqual([1536, 1024]);
    expect(layoutFlat([1774, 887], [1536, 512]).size).toEqual([1536, 768]);
    expect(layoutFlat([1672, 941], [1672, 941]).size).toEqual([1672, 941]);
    expect(layoutFlat([800, 450], [1672, 941]).size).toEqual([800, 450]);
  });
});

describe("raining backgrounds", () => {
  const dry = PLATE_SCENES["bg/case/the_paddy_wagon_act1"]!;
  const scenes: Readonly<Record<string, Scene>> = { ...PLATE_SCENES, "bg/case/the_paddy_wagon_act1": { ...dry, raining: true } };
  const bgKeys = rows.filter((r) => r.kind === "bgCase" || r.kind === "bgDistrict" || r.kind === "bgAct").map((r) => r.key);

  it("names every background key, dry unless its scene says it rains", () => {
    const b = backgroundsOf(rows, scenes);
    expect(Object.keys(b).sort()).toEqual([...bgKeys].sort());
    expect(b["bg/case/the_paddy_wagon_act1"]).toEqual({ raining: true });
    expect(b["bg/case/night_court"]).toEqual({ raining: false });
    expect(b["bg/act/1"]).toEqual({ raining: false });
  });

  it("gives a case staged on its district the district's weather, and lets the override file win", () => {
    // No Act 1 case is staged on its district since the client lists each case's own picture (2026-12-04): one that is takes its district's weather.
    const staged = { ...rows.find((r) => r.kind === "bgCase")!, key: "bg/case/staged_on_the_flats", contentId: "staged_on_the_flats", parent: "bg/district/flats" };
    const b = backgroundsOf([...rows, staged], { ...PLATE_SCENES, "bg/district/flats": { ...PLATE_SCENES["bg/district/flats"]!, raining: true } }, { "bg/district/narrows": true });
    expect(b[staged.key]).toEqual({ raining: true });
    expect(b["bg/district/narrows"]).toEqual({ raining: true });
    expect(backgroundsOf(rows, scenes, { "bg/case/the_paddy_wagon_act1": false })["bg/case/the_paddy_wagon_act1"]).toEqual({ raining: false });
    expect(() => backgroundsOf(rows, scenes, { "bg/case/no_such_case": true })).toThrow(/no background key/);
  });
});

describe("stage cuts (cuts.ts; the screen's asks 1 and 2: occluders and ways as polygons of the unmirrored plate)", () => {
  const desk: readonly (readonly [number, number])[] = [[0.2, 0.6], [0.7, 0.6], [0.7, 0.88], [0.2, 0.88]];
  const door: readonly (readonly [number, number])[] = [[0.05, 0.4], [0.12, 0.4], [0.12, 0.85], [0.05, 0.85]];

  it("writes a plate's occluders as a list and its ways by id, and gives a case staged on its district the district's", () => {
    // Content no longer stages a case on the Flats (the yard-screen merge, 2026-12-05), so one staged there stands in.
    const staged = { key: "bg/case/staged_on_the_flats", kind: "bgCase", contentId: "staged_on_the_flats", pose: null, file: "bg.case.staged_on_the_flats", parent: "bg/district/flats", standin: null, facing: "right", standinFacing: "right", poseScale: 1, role: null, act: 1 } as const;
    const b = backgroundsOf([...rows, staged], PLATE_SCENES, {}, {
      "bg/case/night_court": { raw: "x", occluders: { desk }, why: "test" },
      "bg/district/flats": { raw: "x", ways: { cellar_door: door }, why: "test" },
    });
    expect(b["bg/case/night_court"]).toEqual({ raining: false, occluders: [desk] });
    expect(b["bg/district/flats"]).toEqual({ raining: false, ways: { cellar_door: door } });
    expect(b[staged.key]).toEqual({ raining: false, ways: { cellar_door: door } });
    expect(b["bg/case/wine_cellar"]).toEqual({ raining: false });
  });

  it("checks every polygon of the style's cuts: three points or more, every point on the plate, every key a picture of its own", () => {
    expect(polygonFault(desk)).toBeNull();
    expect(polygonFault([[0, 0], [1, 1]])).toMatch(/2 points/);
    expect(polygonFault([[0, 0], [1.2, 0.5], [0.5, 1]])).toMatch(/outside the plate/);
    for (const [style, plates] of Object.entries(STAGE_CUTS))
      for (const [key, c] of Object.entries(plates)) {
        expect(PLATE_SCENES[key], `${style} ${key}`).toBeDefined();
        expect(c.raw, `${style} ${key}`).toMatch(/^[0-9a-f]{12}$/);
        expect((c.occluders === undefined ? 0 : Object.keys(c.occluders).length) + (c.ways === undefined ? 0 : Object.keys(c.ways).length), `${style} ${key}`).toBeGreaterThan(0);
        for (const [name, p] of [...Object.entries(c.occluders ?? {}), ...Object.entries(c.ways ?? {})]) expect(polygonFault(p), `${style} ${key} ${name}`).toBeNull();
        expect(c.why.length, `${style} ${key}`).toBeGreaterThan(20);
      }
  });
});

// ---------------------------------------------------------------------------
// The whole command on painted test images.

/** Runs Python with Pillow on a script; its stdout's last line is JSON. */
function py(code: string, ...args: string[]): unknown {
  const r = spawnSync("python3", ["-c", code, ...args], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`python3 failed: ${r.stderr}`);
  return JSON.parse(r.stdout.trim().split("\n").pop()!);
}

/**
 * Painted test images: a figure is a body, red on its left half and blue on its
 * right, on two green feet taller than the bottom 6% the feet are read from,
 * on a clear canvas. The feet stand left of the body's middle, so an anchor on
 * the box's middle would fail; the boot pose is drawn smaller, wider and
 * elsewhere on a bigger canvas than the idle.
 */
const PAINT = `
import json, sys
from PIL import Image, ImageDraw
raw = sys.argv[1]
def figure(name, size, x, y, w, h, feet):
    im = Image.new("RGBA", size, (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rectangle((x, y, x + w // 2 - 1, y + h - 31), fill=(220, 30, 30, 255))
    d.rectangle((x + w // 2, y, x + w - 1, y + h - 31), fill=(30, 30, 220, 255))
    for fx in feet:
        d.rectangle((x + fx - 6, y + h - 30, x + fx + 5, y + h - 1), fill=(40, 200, 40, 255))
    im.save(f"{raw}/{name}.png")
figure("char.augie.idle", (300, 450), 100, 40, 80, 360, (20, 40))
figure("char.augie.boot", (500, 400), 60, 100, 200, 240, (20, 70))
figure("char.augie.force", (500, 400), 40, 60, 260, 300, (30, 230))
figure("person.june", (500, 500), 80, 120, 300, 260, (40, 250))
figure("char.sewer_rat.idle", (500, 300), 50, 100, 300, 120, (40, 110))
figure("bust.dot", (400, 300), 20, 40, 300, 200, (100, 200))
figure("relic.lead_pipe", (300, 300), 100, 120, 60, 40, (30,))
figure("duty.study", (500, 400), 40, 100, 400, 200, (100, 300))
for pose in ("idle", "attack", "hit"):
    figure(f"char.debtor_june.{pose}", (300, 450), 100, 40, 80, 340, (20, 40))
figure("char.debtor_yard_man_2.idle", (300, 450), 100, 40, 80, 320, (20, 40))
figure("char.debtor_yard_man_1.idle", (300, 450), 100, 40, 80, 330, (20, 40))
figure("char.debtor_leon.attack", (300, 450), 100, 40, 80, 330, (20, 40))
Image.new("RGB", (600, 300), (90, 60, 40)).save(f"{raw}/card.jab.png")
Image.new("RGB", (836, 470), (20, 20, 60)).save(f"{raw}/bg.case.night_court.png")
Image.new("RGB", (836, 470), (40, 20, 60)).save(f"{raw}/bg.case.chalk_on_the_water_tower.png")
Image.new("RGB", (836, 470), (60, 20, 40)).save(f"{raw}/bg.act.2.png")
print(json.dumps("ok"))
`;

/** What a final shows: its size, alpha box, the middle of the green feet, and which side of the figure is red. */
const READ = `
import json, sys
from PIL import Image
out = {}
for p in sys.argv[1:]:
    im = Image.open(p)
    rgba = im.convert("RGBA")
    a = rgba.getchannel("A")
    box = a.getbbox()
    px = rgba.load()
    w, h = im.size
    feet = [x for y in range(h) for x in range(w) if px[x, y][3] > 128 and px[x, y][1] > 150 and px[x, y][0] < 100]
    left = right = None
    if box:
        mid_y = (box[1] + box[3]) // 2
        left = px[box[0] + 2, mid_y][:3]
        right = px[box[2] - 3, mid_y][:3]
    out[p] = {"size": [w, h], "format": im.format, "box": box, "feet": (sum(feet) / len(feet) + 0.5) if feet else None, "left": left, "right": right}
print(json.dumps(out))
`;

/** The middle of a final's alpha, weighted by coverage: a figure's body middle. */
const BODY_X = `
import json, sys
from PIL import Image
a = Image.open(sys.argv[1]).convert("RGBA").getchannel("A")
w, h = a.size
px = a.load()
cols = [sum(px[x, y] for y in range(h)) for x in range(w)]
print(json.dumps(sum((x + 0.5) * c for x, c in enumerate(cols)) / sum(cols)))
`;

describe("pnpm art:finals on painted images", () => {
  const root = mkdtempSync(join(tmpdir(), "yard-finals-test-"));
  const raw = join(root, "raw", "T");
  const out = join(root, "final", "T");
  mkdirSync(raw, { recursive: true });
  mkdirSync(out, { recursive: true });
  py(PAINT, raw);
  // A final left from an earlier run whose raw image a looker has since set aside, and a file that is not a final.
  writeFileSync(join(out, "char.goon.idle.webp"), "stale");
  mkdirSync(join(root, "rejected", "T"), { recursive: true });
  writeFileSync(join(root, "rejected", "T", "char.goon.idle.a1.png"), "");
  writeFileSync(join(out, "notes.txt"), "keep me");
  writeFileSync(join(out, RAINING_OVERRIDE), JSON.stringify({ "bg/case/night_court": true }));
  const rep = makeFinals({ style: "T", from: raw, out, j: 1 });
  const manifest = JSON.parse(readFileSync(join(out, MANIFEST), "utf8")) as Manifest;
  const debtors = ["char.debtor_june.idle", "char.debtor_june.attack", "char.debtor_june.hit", "char.debtor_yard_man_1.idle", "char.debtor_yard_man_2.idle"];
  const files = ["char.augie.idle", "char.augie.boot", "char.augie.force", "char.sewer_rat.idle", "person.june", "bust.dot", "relic.lead_pipe", "duty.study", "card.jab", "bg.case.night_court", "bg.case.chalk_on_the_water_tower", "bg.act.2", ...debtors];
  const seen = py(READ, ...files.map((f) => join(out, `${f}.webp`))) as Record<string, { size: [number, number]; format: string; box: Box | null; feet: number | null; left: number[]; right: number[] }>;
  const at = (f: string) => seen[join(out, `${f}.webp`)]!;

  it("writes WebP under the catalog's flat names, removes a stale final and keeps other files", () => {
    for (const f of files) expect(at(f).format).toBe("WEBP");
    expect(rep.written.map((w) => w.file).sort()).toEqual(files.map((f) => `${f}.webp`).sort());
    // A Debtor figure with no idle has no scale, so its other poses are left out, and said so.
    expect(rep.warnings).toContain("debtor_leon: no idle pose, so no scale; its 1 poses are left out");
    expect(existsSync(join(out, "char.goon.idle.webp"))).toBe(false);
    expect(rep.removed).toEqual(["char.goon.idle.webp"]);
    expect(existsSync(join(out, "notes.txt"))).toBe(true);
  });

  it("stands both of the detective's poses on the manifest's baseline and anchor, unflipped, the idle at his height", () => {
    const c = manifest.characters["augie"]!;
    expect(c.height).toBeCloseTo(DETECTIVE_HEIGHT, 4);
    expect(c.facing).toBe("right");
    expect([...c.poses].sort()).toEqual(["boot", "force", "idle"]);
    for (const pose of ["idle", "boot", "force"]) {
      const s = at(`char.augie.${pose}`);
      expect(s.size).toEqual([...c.canvas]);
      expect(s.box![3]).toBe(c.baseline);
      expect(Math.abs(s.feet! - c.anchor)).toBeLessThanOrEqual(1.5);
      expect(s.left[0]).toBeGreaterThan(150); // red stays on the left
      expect(s.right[2]).toBeGreaterThan(150); // blue on the right
    }
    expect(Math.abs(at("char.augie.idle").box![3] - at("char.augie.idle").box![1] - DETECTIVE_HEIGHT * SPRITE_PX_PER_UNIT)).toBeLessThanOrEqual(1);
  });

  it("keeps the cast's relative heights: the rat at its share of the detective's", () => {
    const rat = at("char.sewer_rat.idle");
    expect(manifest.characters["sewer_rat"]!.height).toBeCloseTo(HEIGHTS["sewer_rat"]!.share * DETECTIVE_HEIGHT, 4);
    expect(Math.abs(rat.box![3] - rat.box![1] - HEIGHTS["sewer_rat"]!.share * DETECTIVE_HEIGHT * SPRITE_PX_PER_UNIT)).toBeLessThanOrEqual(1);
  });

  it("anchors the rat at its body's middle, not under its feet (the screen's ask 3: the plate and the aim's ring under the whole rat)", () => {
    // The painted rat's feet stand in its left half, so its feet's middle is far from its body's.
    expect(HEIGHTS["sewer_rat"]!.anchor).toBe("body");
    const c = manifest.characters["sewer_rat"]!;
    const rat = at("char.sewer_rat.idle");
    const body = py(BODY_X, join(out, "char.sewer_rat.idle.webp")) as number;
    expect(Math.abs(body - c.anchor)).toBeLessThanOrEqual(1.5);
    expect(Math.abs(rat.feet! - c.anchor)).toBeGreaterThan(20);
    // The detective keeps his feet's middle.
    expect(Math.abs(at("char.augie.idle").feet! - manifest.characters["augie"]!.anchor)).toBeLessThanOrEqual(1.5);
  });

  it("centres the bust and the relic on their squares and keeps the card and the plate whole", () => {
    expect(at("bust.dot").size).toEqual([1024, 1024]);
    expect(at("relic.lead_pipe").size).toEqual([512, 512]);
    expect(at("duty.study").size).toEqual([1024, 1024]);
    for (const f of ["bust.dot", "relic.lead_pipe", "duty.study"]) {
      const { size, box } = at(f);
      expect(Math.abs(box![0] - (size[0] - box![2]))).toBeLessThanOrEqual(2);
      expect(Math.abs(box![1] - (size[1] - box![3]))).toBeLessThanOrEqual(2);
    }
    expect(at("card.jab").size).toEqual([600, 300]);
    for (const f of ["bg.case.night_court", "bg.case.chalk_on_the_water_tower", "bg.act.2"]) expect(at(f).size, f).toEqual([836, 470]);
  });

  it("stands a bystander on its own canvas at its share of the detective's height, its feet on its baseline and anchor, facing as its case stands it", () => {
    const p = manifest.people["june"]!;
    const s = at("person.june");
    expect(p.height).toBeCloseTo(PEOPLE["june"]!.share * DETECTIVE_HEIGHT, 4);
    expect(p.facing).toBe("left");
    expect(s.size).toEqual([...p.canvas]);
    expect(s.box![3]).toBe(p.baseline);
    expect(Math.abs(s.feet! - p.anchor)).toBeLessThanOrEqual(1.5);
    expect(Math.abs(s.box![3] - s.box![1] - PEOPLE["june"]!.share * DETECTIVE_HEIGHT * SPRITE_PX_PER_UNIT)).toBeLessThanOrEqual(1);
    expect(s.left[0]).toBeGreaterThan(150);
    expect(Object.keys(manifest.people)).toEqual(["june"]);
  });

  it("writes the manifest: the stage, each character's geometry, the Debtor on the Mugger's art only when it exists, every background's weather", () => {
    expect(manifest.stage).toEqual({ unit: "the background's height", head: 0.4, feet: 0.82, detectiveX: 0.17, enemyX: [0.62, 0.77, 0.92], spritePxPerUnit: SPRITE_PX_PER_UNIT });
    expect(Object.keys(manifest.characters).sort()).toEqual(["augie", "debtor_june", "debtor_yard_man_1", "debtor_yard_man_2", "sewer_rat"]);
    expect(manifest.backgrounds["bg/case/night_court"]).toEqual({ raining: true });
    expect(manifest.backgrounds["bg/case/wine_cellar"]).toEqual({ raining: false });
    expect(manifest.backgrounds["bg/case/chalk_on_the_water_tower"]).toEqual({ raining: false });
  });
});

describe("pnpm art:finals on the Debtors as people (top-up 3: debtors.ts)", () => {
  const root = mkdtempSync(join(tmpdir(), "yard-finals-debtors-"));
  const raw = join(root, "raw", "T");
  const out = join(root, "final", "T");
  mkdirSync(raw, { recursive: true });
  py(PAINT, raw);
  makeFinals({ style: "T", from: raw, out, j: 1 });
  const manifest = JSON.parse(readFileSync(join(out, MANIFEST), "utf8")) as Manifest;

  it("writes each cast name's figures with an idle final, in the order the screen takes them", () => {
    expect(manifest.casts).toEqual({ debtor: { "June Lacey": ["debtor_june"], "a yard man": ["debtor_yard_man_1", "debtor_yard_man_2"] } });
  });

  it("stands each figure's poses on one canvas facing screen-left, at its own share of the detective's height", () => {
    const c = manifest.characters["debtor_june"]!;
    expect(c.facing).toBe("left");
    expect([...c.poses].sort()).toEqual(["attack", "hit", "idle"]);
    expect(c.height).toBeCloseTo(DEBTOR_FIGURES["debtor_june"]!.share * DETECTIVE_HEIGHT, 4);
    expect(manifest.characters["debtor_yard_man_2"]!.height).toBeLessThan(manifest.characters["debtor_yard_man_1"]!.height);
  });
});

describe("pnpm art:finals on an enemy painted under its person's id (skins.ts ENEMY_NAMES)", () => {
  // Top-up 4's independent look (2026-12-07): `char.benny.*` is Benny Lusk himself, but the art check reads an enemy's
  // own picture by the enemy's id, so `enemy/benny_lusk` counted as wearing another's painting.
  const root = mkdtempSync(join(tmpdir(), "yard-finals-names-"));
  const raw = join(root, "raw", "T");
  const out = join(root, "final", "T");
  mkdirSync(raw, { recursive: true });
  py(
    `
import json, sys
from PIL import Image, ImageDraw
for name in sys.argv[2:]:
    im = Image.new("RGBA", (300, 450), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rectangle((100, 40, 179, 370), fill=(220, 30, 30, 255))
    d.rectangle((120, 371, 139, 399), fill=(40, 200, 40, 255))
    im.save(f"{sys.argv[1]}/{name}.png")
print(json.dumps("ok"))
`,
    raw,
    "char.benny.idle",
    "char.benny.contact",
  );
  const rep = makeFinals({ style: "T", from: raw, out, j: 1 });
  const manifest = JSON.parse(readFileSync(join(out, MANIFEST), "utf8")) as Manifest;

  it("writes the person's poses again under the enemy's id, the same pixels on the same canvas, and keeps the person's", () => {
    const files = rep.written.map((w) => w.file);
    const person = files.filter((f) => f.startsWith("char.benny.")).sort();
    expect(person.map((f) => f.replace(/\.(webp|png)$/, ""))).toEqual(["char.benny.contact", "char.benny.idle"]);
    for (const f of person) expect(readFileSync(join(out, f.replace("char.benny.", "char.benny_lusk."))).equals(readFileSync(join(out, f))), f).toBe(true);
    expect(manifest.characters["benny_lusk"]).toEqual(manifest.characters["benny"]);
    expect(manifest.characters["benny_lusk"]!.shows).toBeUndefined();
  });
});

describe("pnpm art:finals with stage cuts", () => {
  const root = mkdtempSync(join(tmpdir(), "yard-finals-cuts-"));
  const raw = join(root, "raw", "T");
  mkdirSync(raw, { recursive: true });
  py(PAINT, raw);
  const sha = (f: string): string => createHash("sha256").update(readFileSync(join(raw, f))).digest("hex").slice(0, 12);
  const window: readonly (readonly [number, number])[] = [[0.85, 0.15], [0.97, 0.08], [0.97, 0.33], [0.85, 0.36]];
  const out = join(root, "final");
  const rep = makeFinals({
    style: "T",
    from: raw,
    out,
    j: 1,
    cuts: {
      "bg/case/night_court": { raw: sha("bg.case.night_court.png"), occluders: { rail: [[0, 0.7], [1, 0.7], [1, 0.8]] }, ways: { window }, why: "measured on this raw" },
      "bg/case/chalk_on_the_water_tower": { raw: "000000000000", ways: { yard_office: window }, why: "measured on another raw" },
    },
  });
  const manifest = JSON.parse(readFileSync(join(out, MANIFEST), "utf8")) as Manifest;

  it("writes the cuts measured on this plate into the manifest", () => {
    expect(manifest.backgrounds["bg/case/night_court"]).toEqual({ raining: false, occluders: [[[0, 0.7], [1, 0.7], [1, 0.8]]], ways: { window } });
  });

  it("leaves out, and says so, the cuts measured on another picture of the plate", () => {
    expect(manifest.backgrounds["bg/case/chalk_on_the_water_tower"]).toEqual({ raining: false });
    expect(rep.warnings.join("\n")).toMatch(/bg\/case\/chalk_on_the_water_tower: STAGE_CUTS were measured on raw 000000000000, .*measure them again/);
  });

  it("refuses a polygon that cannot be drawn, or a key that is no picture of its own", () => {
    expect(() => makeFinals({ style: "T", from: raw, out: join(root, "refused"), j: 1, cuts: { "bg/case/night_court": { raw: "x", ways: { door: [[0, 0], [1, 1]] }, why: "two points" } } })).toThrow(/STAGE_CUTS bg\/case\/night_court door: 2 points/);
    expect(() => makeFinals({ style: "T", from: raw, out: join(root, "refused"), j: 1, cuts: { "char/augie/idle": { raw: "x", ways: { door: window }, why: "not a plate" } } })).toThrow(/STAGE_CUTS names char\/augie\/idle/);
  });
});

/** The idle, and the lens pose painted the same figure at half its scale, as the generator drew style B's crouch at 1.34. */
const PAINT_HALF = `
import json, sys
from PIL import Image, ImageDraw
raw = sys.argv[1]
def figure(name, size, x, y, k):
    im = Image.new("RGBA", size, (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rectangle((x, y, x + 80 * k - 1, y + 330 * k - 1), fill=(220, 30, 30, 255))
    d.rectangle((x + 10 * k, y + 330 * k, x + 30 * k - 1, y + 360 * k - 1), fill=(40, 200, 40, 255))
    im.save(f"{raw}/{name}.png")
figure("char.augie.idle", (300, 450), 100, 40, 1)
figure("char.augie.lens", (300, 450), 60, 200, 0.5)
print(json.dumps("ok"))
`;

/** A fall in two pieces: the man kneeling, and below him the sign he dropped, apart from him. */
const PAINT_FALL = `
import json, sys
from PIL import Image, ImageDraw
raw = sys.argv[1]
im = Image.new("RGBA", (300, 450), (0, 0, 0, 0))
d = ImageDraw.Draw(im)
d.rectangle((100, 40, 179, 400), fill=(220, 30, 30, 255))
im.save(f"{raw}/char.augie.idle.png")
im = Image.new("RGBA", (400, 450), (0, 0, 0, 0))
d = ImageDraw.Draw(im)
d.rectangle((150, 150, 249, 330), fill=(220, 30, 30, 255))
d.rectangle((40, 360, 139, 399), fill=(240, 240, 200, 255))
im.save(f"{raw}/char.augie.hurt.png")
print(json.dumps("ok"))
`;

/** The largest piece's bottom row of a final, read as the art check reads it (alpha over 127, 4-connected). */
const PIECE_BOTTOM = `
import json, sys
import numpy as np
from PIL import Image
from scipy import ndimage
a = np.asarray(Image.open(sys.argv[1]).convert("RGBA").getchannel("A")) > 127
lbl, n = ndimage.label(a)
sizes = ndimage.sum(a, lbl, range(1, n + 1))
ys = np.nonzero((lbl == int(np.argmax(sizes)) + 1).any(1))[0]
print(json.dumps({"pieces": int(n), "bottom": int(ys.max()) + 1, "all": int(np.nonzero(a.any(1))[0].max()) + 1}))
`;

// Words-art 2 (2026-12-09): the art check failed four falls whose dropped prop, lying lowest, was set on the baseline.
describe("pnpm art:finals on a fall in two pieces", () => {
  const root = mkdtempSync(join(tmpdir(), "yard-finals-fall-"));
  const raw = join(root, "raw", "T");
  const out = join(root, "final", "T");
  mkdirSync(raw, { recursive: true });
  py(PAINT_FALL, raw);
  makeFinals({ style: "T", from: raw, out, j: 1 });
  const c = (JSON.parse(readFileSync(join(out, MANIFEST), "utf8")) as Manifest).characters["augie"]!;
  const fall = py(PIECE_BOTTOM, join(out, "char.augie.hurt.webp")) as { pieces: number; bottom: number; all: number };
  const idle = py(PIECE_BOTTOM, join(out, "char.augie.idle.webp")) as { pieces: number; bottom: number; all: number };

  it("stands the man on the baseline, as the art check reads him, with the sign he dropped below it", () => {
    expect(fall.pieces).toBe(2);
    expect(Math.abs(fall.bottom - c.baseline)).toBeLessThanOrEqual(2);
    expect(fall.all).toBeGreaterThan(c.baseline + 10);
    expect(fall.all).toBeLessThanOrEqual(c.canvas[1]);
    expect(Math.abs(idle.bottom - c.baseline)).toBeLessThanOrEqual(2);
  });
});

describe("pnpm art:finals on a pose the generator drew at another scale", () => {
  const root = mkdtempSync(join(tmpdir(), "yard-finals-drawn-"));
  const raw = join(root, "raw", "T");
  mkdirSync(raw, { recursive: true });
  py(PAINT_HALF, raw);
  const sha = createHash("sha256").update(readFileSync(join(raw, "char.augie.lens.png"))).digest("hex");
  const run = (measuredOn: string) => {
    const out = join(root, `final-${measuredOn.slice(0, 4)}`);
    const rep = makeFinals({ style: "T", from: raw, out, j: 1, drawnScale: { "char/augie/lens": { ratio: 0.5, raw: measuredOn, why: "painted at half the idle's scale" } } });
    const seen = py(READ, ...["idle", "lens"].map((p) => join(out, `char.augie.${p}.webp`))) as Record<string, { box: Box; feet: number }>;
    const height = (p: string) => seen[join(out, `char.augie.${p}.webp`)]!.box[3] - seen[join(out, `char.augie.${p}.webp`)]!.box[1];
    return { rep, seen, out, height };
  };
  // Both runs happen while the suite is collected, as the painted-images suite's does, so no test's timeout holds them.
  const measured = run(sha.slice(0, 12));
  const stale = run("000000000000");

  it("draws the pose at the idle's size, its feet on the baseline and the anchor", () => {
    const { rep, seen, out, height } = measured;
    expect(rep.warnings).toEqual([]);
    expect(Math.abs(height("lens") - height("idle"))).toBeLessThanOrEqual(2);
    const c = (JSON.parse(readFileSync(join(out, MANIFEST), "utf8")) as Manifest).characters["augie"]!;
    const lens = seen[join(out, "char.augie.lens.webp")]!;
    expect(lens.box[3]).toBe(c.baseline);
    expect(Math.abs(lens.feet - c.anchor)).toBeLessThanOrEqual(1.5);
  });

  it("leaves a pose at the idle's scale, and says so, when its raw image is not the one the ratio was measured on", () => {
    const { rep, height } = stale;
    expect(rep.warnings.join("\n")).toMatch(/char\/augie\/lens: .*measure it again/);
    expect(Math.abs(height("lens") - height("idle") / 2)).toBeLessThanOrEqual(2);
  });

  it("refuses an entry for an idle or for a key with no image of its own", () => {
    for (const key of ["char/augie/idle", "char/debtor/attack", "bust/dot"]) {
      expect(() => makeFinals({ style: "T", from: raw, out: join(root, "refused"), j: 1, drawnScale: { [key]: { ratio: 0.5, raw: sha, why: "no" } } })).toThrow(/DRAWN_SCALE names/);
    }
  });
});

describe("the hub's finals (art-hub, 2026-12-06)", () => {
  it("cuts a window view from its middle to the pane's shape, and keeps the whole of it when the shapes agree", () => {
    const f = layoutFit([1024, 1536], [550, 834]);
    expect(f.size).toEqual([550, 834]);
    const [x0, y0, x1, y1] = f.box!;
    expect((x1 - x0) / (y1 - y0)).toBeCloseTo(550 / 834, 2);
    expect(Math.abs(x0 + x1 - 1024)).toBeLessThanOrEqual(1);
    expect(layoutFit([1000, 500], [400, 200]).box).toEqual([0, 0, 1000, 500]);
  });

  it("writes a picture's hotspots only while its raw image is the one they were measured on, and says why it dropped them", () => {
    const dir = mkdtempSync(join(tmpdir(), "yard-hub-"));
    const spots = HUB_SPOTS["B"]!;
    const map = spots["map/harrow"]!;
    writeFileSync(join(dir, "map.harrow.png"), "not the painted map");
    const warnings: string[] = [];
    expect(hubManifest(dir, { "map/harrow": map }, warnings)).toEqual({});
    expect(warnings).toEqual([expect.stringMatching(/^map\/harrow: its hotspots were measured on raw /)]);
    const raw = "the painted map";
    const sha = createHash("sha256").update(raw).digest("hex");
    writeFileSync(join(dir, "map.harrow.png"), raw);
    const out = hubManifest(dir, { "map/harrow": { ...map, raw: sha.slice(0, 12) } }, []) as Record<string, Record<string, unknown>>;
    expect(Object.keys(out)).toEqual(["map/harrow"]);
    expect(out["map/harrow"]!["raw"]).toBeUndefined();
    expect(out["map/harrow"]!["lights"]).toEqual({ "1": "map/lights.1", "2": "map/lights.2", "3": "map/lights.3" });
    expect(Object.keys(out["map/harrow"]!["districts"] as object).sort()).toEqual(["crown_hill", "cut", "flats", "lantern_row", "narrows"]);
  });
});
