// node client/art/bring.mjs <folder> [face scene whole organ sky place] : takes the paintings of <folder>/{face,scene,whole,organ,sky,place}/*.png
// or .webp that are new and puts them here as webp, each at the size it is shown and under 200 KB (250 for what fills the
// window: `sky/act1`, `act2`, `act3`, `title`, `viviston`). `scene` is a picture of the log. `whole` is somebody from head to foot on nothing, `organ` a part of
// her: what is empty round them is cut away, so that they stand on the page's own ground and are as large as it lets them be. Wants ImageMagick's `convert`.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SIZE = { face: 1000, scene: 1440, whole: 1280, organ: 900, sky: 2560, place: 2048 };
/** What cuts off the rows and columns in which nothing is even half there. */
const trimmed = (a) => ["-crop", execFileSync("convert", [a, "-alpha", "extract", "-threshold", "50%", "-format", "%@", "info:"], { encoding: "utf8" }).trim(), "+repage"];
/** Whether somebody is cut off by the lower edge of the picture: more than a quarter of its last rows is them. */
const endsBelow = (a) => Number(execFileSync("convert", [a, "-alpha", "extract", "-gravity", "south", "-crop", "100%x1%+0+0", "+repage", "-threshold", "50%", "-format", "%[fx:mean]", "info:"], { encoding: "utf8" })) > 0.25;
const WINDOW = new Set(["sky", "place"]);
const from = process.argv[2], here = dirname(fileURLToPath(import.meta.url));
if (!from) throw new Error("Which folder are the paintings in?");
const only = process.argv.slice(3);
for (const [folder, size] of Object.entries(SIZE)) {
  if (only.length > 0 && !only.includes(folder)) continue;
  if (!existsSync(join(from, folder))) continue;
  const to = join(here, { place: "sky", scene: "log" }[folder] ?? folder);
  mkdirSync(to, { recursive: true });
  // A name that begins with a dot is still being copied. Of `tam`, `tam-2` and `tam-3` the last one stands for Tam.
  const best = new Map();
  for (const file of readdirSync(join(from, folder)).filter((f) => /^[^.].*\.(png|webp)$/.test(f))) {
    const [, name, n = "1"] = /^(.*?)(?:-(\d+))?$/.exec(file.slice(0, file.lastIndexOf(".")));
    if (Number(n) > (best.get(name)?.n ?? 0)) best.set(name, { file, n: Number(n) });
  }
  for (const [name, { file }] of best) {
    const [a, b] = [join(from, folder, file), join(to, `${folder === "sky" ? name.split("-")[0] : name}.webp`)];
    if (existsSync(b) && statSync(b).mtimeMs >= statSync(a).mtimeMs) continue;
    const cut = folder === "whole" || folder === "organ" ? trimmed(a) : [];
    for (const [quality, alpha] of [[84, 80], [74, 80], [62, 80], [48, 80], [62, 25], [48, 25], [28, 25]]) {
      execFileSync("convert", [a, ...cut, "-resize", `${size}x${size}>`, "-quality", String(quality), "-define", "webp:method=5", "-define", `webp:alpha-quality=${alpha}`, b]);
      if (statSync(b).size < (WINDOW.has(folder) ? 250_000 : folder === "organ" ? 110_000 : 200_000)) break;
    }
    console.log(folder, file, Math.round(statSync(b).size / 1000), "KB", folder === "whole" && endsBelow(a) ? `ends below: its line in client/heads.ts wants "waist"` : "");
  }
}
