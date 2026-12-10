// A scene busier than any the owner accepted (ask T6-scene-line; L57: "I just wish it weren't so busy"): the game's own
// scenes (its art run's plants.json, else the first game's intro pictures, read as scenes) with a fine grid of lines laid
// over each, the same pictures and colours, edges in every row. `art.screens` must fail them on the accepted scenes'
// busy line.

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import type { Plant } from "../../checks/types.ts";
import type { ArtSource } from "../../checks/art/run.ts";
import { plantFolder, plantSource, screensSource } from "../../checks/art/run.ts";

/** The first game's kept finals, and the intro pictures read from them as its scenes. */
export const FIRST = "final/B";
export const FIRST_SCENES = ["panel.intro.city", "panel.intro.desk"];

/**
 * The scenes a plant reads: the batch the context holds when it is scenes, else the scenes beside its screens, else the
 * game's own named in its art run's plants.json, else the first game's intro pictures read as scenes.
 */
export function scenesOf(runs: string, own: ArtSource, plant: string): { readonly dir: string; readonly only: readonly string[] | null; readonly what: string } {
  if (own.scenes === true) return { dir: own.dir, only: own.only ?? null, what: own.what };
  const beside = join(dirname(own.dir), "scenes");
  if (own.dir !== "" && existsSync(beside)) return { dir: beside, only: null, what: `the scenes beside ${own.what}` };
  const f = plantFolder(runs, plant, FIRST);
  return f.what === FIRST ? { dir: f.dir, only: FIRST_SCENES, what: `the first game's intro pictures (${FIRST}: ${FIRST_SCENES.join(", ")})` } : { dir: f.dir, only: null, what: f.what };
}

/** A copy of the pictures in `dir` (those named in `only`, or all) with a grid of thin lines every few pixels, in a new folder. */
export function busied(dir: string, only: readonly string[] | null): string {
  const out = mkdtempSync(join(tmpdir(), "yard-busy-scenes-"));
  const py = [
    "import sys, json",
    "from pathlib import Path",
    "from PIL import Image, ImageDraw",
    "src, dst, only = Path(sys.argv[1]), Path(sys.argv[2]), json.loads(sys.argv[3])",
    "for p in sorted(src.iterdir()):",
    "    if p.suffix.lower() not in ('.png', '.jpg', '.jpeg', '.webp') or (only is not None and p.stem not in only):",
    "        continue",
    "    im = Image.open(p).convert('RGB')",
    "    d = ImageDraw.Draw(im)",
    "    step = max(4, im.width // 240)",
    "    for x in range(0, im.width, step * 2):",
    "        d.line([(x, 0), (x, im.height)], fill=(20, 20, 20), width=max(1, step // 2))",
    "    im.save(dst / (p.stem + '.png'))",
  ].join("\n");
  const r = spawnSync(process.env["YARD_PYTHON"] ?? "python3", ["-I", "-c", py, dir, out, JSON.stringify(only)], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`the busy scenes could not be made: ${r.stderr}`);
  return out;
}

const plant: Plant = {
  id: "art.busy-scene",
  rows: ["L57"],
  what: "the game's scenes (else the first game's intro pictures) with a fine grid of lines laid over each: busier than any scene the owner accepted",
  make: async (game, ctx) => ({
    game,
    ...(await plantSource(
      ctx,
      (runs, own) => {
        const f = scenesOf(runs, own, "art.busy-scene");
        return { what: `${f.what}, made busy: a grid of lines over each`, dir: busied(f.dir, f.only), scenes: true };
      },
      screensSource,
    )),
  }),
};

export default plant;
