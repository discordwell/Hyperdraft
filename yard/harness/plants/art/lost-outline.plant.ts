// A figure that loses its outline on its ground (ask T6-outline; LN15): the game's own composed screens, each figure of
// each screen's mask printed in its ground's own colour (each of its pixels 85% the colour of the ground nearest it), as
// the second game's draft-1 printed its unread arrival in the dark's own ink and draft-2 dimmed a stone 55% toward the
// night.
// `art.outline` must fail it, naming the figures. Only the screens with a mask are planted and read, so the plant is
// caught on the figures and not on a missing mask.

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Plant } from "../../checks/types.ts";
import { plantSource, screensSource } from "../../checks/art/run.ts";

const IMAGE = /\.(png|webp|jpe?g)$/i;

/** Every figure of the mask repainted in the ground's colour: what each screen of the planted folder shows. */
const PAINT = `
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage
src, out = Path(sys.argv[1]), Path(sys.argv[2])
(out / "masks").mkdir(parents=True, exist_ok=True)
for name in sys.argv[3:]:
    im = np.asarray(Image.open(src / name).convert("RGB")).astype(float)
    mk = Image.open(src / "masks" / name).convert("L")
    a = np.asarray(mk) > 127
    # The ground: 3 to 12 px outside the figures (past a keyline or a cast shadow), averaged over 25 px; each pixel of
    # the figures and of their 3 px keyline zone takes the averaged ground nearest it.
    ring = ndimage.binary_dilation(a, iterations=12) & ~ndimage.binary_dilation(a, iterations=3)
    if a.any() and ring.any():
        w = ndimage.uniform_filter(ring.astype(float), 25)
        loc = np.stack([ndimage.uniform_filter(im[..., c] * ring, 25) for c in range(3)], -1) / np.maximum(w, 1e-6)[..., None]
        _, (iy, ix) = ndimage.distance_transform_edt(~ring, return_indices=True)
        fill = ndimage.binary_dilation(a, iterations=3)
        im[fill] = 0.85 * loc[iy[fill], ix[fill]] + 0.15 * im[fill]
    Image.fromarray(im.round().clip(0, 255).astype(np.uint8)).save(out / Path(name).with_suffix(".png"))
    mk.save(out / "masks" / Path(name).with_suffix(".png"))
`;

const plant: Plant = {
  id: "art.lost-outline",
  rows: ["L57"],
  what: "the game's composed screens with every figure of each mask printed in its ground's colour; the art check must fail each figure on its outline",
  make: async (game, ctx) => ({
    game,
    ...(await plantSource(
      ctx,
      (_, own) => {
        const masked = existsSync(own.dir) ? readdirSync(own.dir).filter((f) => IMAGE.test(f) && existsSync(join(own.dir, "masks", f))).sort() : [];
        if (masked.length === 0) return { ...own, what: `${own.what}: no screen with a mask beside it, so no figure to plant` };
        const key = createHash("sha256").update(JSON.stringify([PAINT, own.dir, masked.map((f) => [f, statSync(join(own.dir, f)).mtimeMs, statSync(join(own.dir, "masks", f)).mtimeMs])])).digest("hex").slice(0, 16);
        const out = join(tmpdir(), `yard-art-plant-lost-outline-${key}`);
        if (!existsSync(join(out, "done"))) {
          const r = spawnSync(process.env["YARD_PYTHON"] ?? "python3", ["-I", "-c", PAINT, own.dir, out, ...masked], { encoding: "utf8" });
          if (r.status !== 0) throw new Error(`art.lost-outline could not paint its screens: ${r.stderr.trim().split("\n").slice(-2).join(" | ")}`);
          mkdirSync(join(out, "done"), { recursive: true });
        }
        return { what: `${own.what}, ${masked.length} screens with every figure printed in its ground's colour`, dir: out, screens: true };
      },
      screensSource,
    )),
  }),
};

export default plant;
