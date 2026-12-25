// The built route (DESIGN 7.1): figures modelled as text and rendered into the finals the painted route makes. From yard/:
//   node_modules/.bin/vitest run --config tools/art/vitest.config.ts built   (needs python3 with Pillow and scipy)

import { cpSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import type { Manifest } from "../../../packages/core/node/manifest.ts";
import { testDir } from "../../../packages/tmp/src/test.ts";
import { REPO } from "../check/game.ts";
import { MODELS_ONLY, buildStyle, figureFrame, figureScene, skippedLines } from "./build.ts";
import { readLook } from "./look.ts";
import { loadModel, parseModel } from "./model.ts";
import { EXAMPLE } from "./plant.ts";
import { recordStale } from "./record.ts";
import { posedParts, render } from "./render.ts";

const dir = testDir("yard-built-test-"), style = join(dir, "style"), out = join(dir, "art", "final", "t"), raw = join(dir, "art", "raw", "t");
const at = (f: string): string => join(style, f), palette = (): string => readFileSync(join(EXAMPLE, "palette.vox"), "utf8"), figure = (id: string) => ["attack", "hit", "idle"].map((p) => `char.${id}.${p}`);
for (const d of ["figures", "scenes"]) mkdirSync(at(d), { recursive: true });
for (const f of ["look.json", "palette.vox", "figures/miner.vox", "figures/prowler.vox", "props"]) cpSync(join(EXAMPLE, f), at(f), { recursive: true });
const build = (o: object = {}) => buildStyle({ m: { id: "test", root: REPO } as unknown as Manifest, style: "t", dir: style, raw, out, table: MODELS_ONLY, ...o });

it("a fault in a model is told with its file and line", () => {
  expect(() => parseModel("use palette\npart a\n  box 0 0 0 1 1 1 orange\n", "t.vox", () => "colour skin #e0b090\n")).toThrow(/t\.vox:3: unknown colour "orange"/);
});

// 2026-12-09: a pick that swung below the feet was taken for the ground, and lifted the figure off it.
it("a figure stands on its feet, whatever it swings", () => {
  const m = parseModel("colour skin #e0b090\npart body\n  box 0 2 0 2 4 2 skin\npart pick parent body pivot 0 2 0 loose\n  box 0 -3 0 1 5 1 skin\n", "t.vox", () => "");
  expect(posedParts(m, "rest", true).find((p) => p.part.name === "body")!.m[7]).toBe(-2);
});

it("a figure that faces left is lit on its face as one that faces right", () => {
  const model = loadModel(join(EXAMPLE, "figures", "prowler.vox"), palette), look = readLook(EXAMPLE);
  const [a, b] = (["right", "left"] as const).map((facing) => ((s) => render(s, figureFrame([s])))(figureScene(model, "idle", look, 3, facing))) as [ReturnType<typeof render>, ReturnType<typeof render>];
  expect([b.w, b.h]).toEqual([a.w, a.h]);
  // The frame's origin is rounded up on each side, so the mirror may sit a pixel over.
  const differ = (dx: number): number => {
    let n = 0;
    for (let y = 0; y < a.h; y++)
      for (let x = 0; x < a.w; x++) {
        const [i, over] = [(y * a.w + x) * 4, b.w - 1 - x + dx], j = (y * b.w + over) * 4;
        if (over >= 0 && over < b.w && [0, 2, 3].some((c) => Math.abs(a.px[i + c]! - b.px[j + c]!) > 8)) n++;
      }
    return n;
  };
  expect(Math.min(differ(-1), differ(0), differ(1))).toBeLessThan(a.w * a.h * 0.001);
});

// One style built three times over: whole; with a height given and one model changed; with that model gone and a table of the game's own.
type Told = { readonly characters: Readonly<Record<string, { readonly height: number; readonly facing: string }>> };
const told = (): Told["characters"] => (JSON.parse(readFileSync(join(out, "manifest.json"), "utf8")) as Told).characters, left = (): readonly string[] => [raw, out].flatMap((d) => readdirSync(d)).filter((f) => f.includes("prowler"));
for (const f of ["map.house", "card.house"]) cpSync(join(EXAMPLE, "scenes", "card.pick_bite.scene"), at(`scenes/${f}.scene`));
const whole = await build(), first = told();
writeFileSync(at("figures/prowler.vox"), `${readFileSync(at("figures/prowler.vox"), "utf8")}\n# changed\n`);
const changed = await build({ stated: { prowler: 0.5 } }), second = told();
rmSync(at("figures/prowler.vox"));
const asked = { key: "card/house", kind: "card", contentId: "house", pose: null, file: "card.house", parent: null, facing: "right" as const };
const without = await build({ table: { ...MODELS_ONLY, rows: () => [asked], finish: () => null } }), third = told();

it("a style is rendered whole, then only what changed, each figure facing its foe and as tall as the game says", () => {
  expect(whole.rendered).toEqual(expect.arrayContaining(["card.house", ...figure("miner"), ...figure("prowler")]));
  expect([first["miner"]!.facing, first["prowler"]!.facing, whole.finals.warnings, [...changed.rendered].sort()]).toEqual(["right", "left", [], figure("prowler")]);
  expect(second["prowler"]!.height / second["miner"]!.height).toBeCloseTo(0.5, 1);
});

// 2026-12-09: a figure renamed in its folder left its old pictures behind, and the art check looked for a model that was gone.
it("a figure that is gone takes its pictures with it", () => {
  expect([without.dropped.filter((f) => f.startsWith("char.")).sort(), Object.keys(third), left()]).toEqual([figure("prowler"), ["miner"], []]);
});

// 2026-12-10: a scene whose name the finals could not place was left out without a word.
it("a scene that no picture is made of is named, and one the game's own table asked for fails the build", () => {
  const said: string[] = [];
  expect([whole.skipped.map((s) => s.file), skippedLines(whole.skipped, (l) => said.push(l)), skippedLines(without.skipped, () => undefined)]).toEqual([["scenes/map.house.scene"], 0, 1]);
  expect(said.join("\n")).toContain("scenes/map.house.scene");
});

it("a batch older than its models is one to build again, also where a model is gone", () => {
  const record = { ...without.record, models: style };
  expect(recordStale(record, "/")).toBeNull();
  renameSync(at("figures/miner.vox"), at("figures/digger.vox"));
  expect(recordStale(record, "/")).toContain("figures/miner.vox is no longer");
});
