// The state ask T6-screens-strong corrects: a composed screen half dull whose hues and figure band pass (the second
// game's round-4 draft muted its grounds to hold the hue count; its built screens read 20% to 63% strong colour while
// its kept style's read 71% to 90%). The plant is the game's own composed screens with their colour drawn down to a
// quarter (PIL's colour enhance at 0.25), the same pictures, figures and masks; `art.screens` must fail them on the
// picked style's floor of strong colour for its screens.

import { spawnSync } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Plant } from "../../checks/types.ts";
import { plantSource, screensSource } from "../../checks/art/run.ts";

/** A copy of the composed screens in `dir` (and their masks) with their colour drawn down to `k`, in a new folder. */
export function dulled(dir: string, k = 0.25): string {
  const out = mkdtempSync(join(tmpdir(), "yard-dull-screens-"));
  const py = [
    "import sys, shutil",
    "from pathlib import Path",
    "from PIL import Image, ImageEnhance",
    "src, dst, k = Path(sys.argv[1]), Path(sys.argv[2]), float(sys.argv[3])",
    "for p in sorted(src.iterdir()) if src.is_dir() else []:",
    "    if p.suffix.lower() in ('.png', '.jpg', '.jpeg', '.webp'):",
    "        ImageEnhance.Color(Image.open(p).convert('RGB')).enhance(k).save(dst / (p.stem + '.png'))",
    "if (src / 'masks').is_dir():",
    "    shutil.copytree(src / 'masks', dst / 'masks')",
  ].join("\n");
  const r = spawnSync(process.env["YARD_PYTHON"] ?? "python3", ["-I", "-c", py, dir, out, String(k)], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`the dull screens could not be made: ${r.stderr}`);
  return out;
}

const plant: Plant = {
  id: "art.dull-screen",
  rows: ["L57"],
  what: "the game's composed screens with their colour drawn down to a quarter: half dull, the same hues and figures",
  make: async (game, ctx) => ({
    game,
    ...(await plantSource(ctx, (_runs, own) => ({ what: `${own.what}, their colour drawn down to a quarter`, dir: dulled(own.dir), screens: true }), screensSource)),
  }),
};

export default plant;
