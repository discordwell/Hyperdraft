// node client/art/bring.mjs <folder> [face log whole sky place] : takes the paintings of <folder>/{face,log,whole,sky,place}/*.png
// or .webp that are new and puts them here as webp, each at the size it is shown and under 200 KB (400 for what fills the
// window: `sky/act1`, `act2`, `act3`, `title`, `viviston`). `whole` is somebody from head to foot on nothing: what is empty
// round them is cut away, so that they stand on the page's own ground and are as large as it lets them be. `tam-2` is a
// second try at `tam`, and stays where it is. Wants ImageMagick's `convert`.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SIZE = { face: 1000, log: 1080, whole: 1280, sky: 2560, place: 2048 };
/** What cuts off the rows and columns in which nothing is even half there. */
const trimmed = (a) => ["-crop", execFileSync("convert", [a, "-alpha", "extract", "-threshold", "50%", "-format", "%@", "info:"], { encoding: "utf8" }).trim(), "+repage"];
const WINDOW = new Set(["sky", "place"]);
const from = process.argv[2], here = dirname(fileURLToPath(import.meta.url));
if (!from) throw new Error("Which folder are the paintings in?");
const only = process.argv.slice(3);
for (const [folder, size] of Object.entries(SIZE)) {
  if (only.length > 0 && !only.includes(folder)) continue;
  if (!existsSync(join(from, folder))) continue;
  const to = join(here, WINDOW.has(folder) ? "sky" : folder);
  mkdirSync(to, { recursive: true });
  // A name that begins with a dot is still being copied.
  for (const file of readdirSync(join(from, folder)).filter((f) => /^[^.].*\.(png|webp)$/.test(f))) {
    const name = file.slice(0, file.lastIndexOf("."));
    if (folder === "whole" && name.includes("-")) continue;
    const [a, b] = [join(from, folder, file), join(to, `${folder === "sky" ? name.split("-")[0] : name}.webp`)];
    if (existsSync(b) && statSync(b).mtimeMs >= statSync(a).mtimeMs) continue;
    const cut = folder === "whole" ? trimmed(a) : [];
    for (const quality of [84, 74, 62, 48, 38]) {
      execFileSync("convert", [a, ...cut, "-resize", `${size}x${size}>`, "-quality", String(quality), "-define", "webp:method=5", "-define", "webp:alpha-quality=80", b]);
      if (statSync(b).size < (WINDOW.has(folder) ? 400_000 : 200_000)) break;
    }
    console.log(folder, file, Math.round(statSync(b).size / 1000), "KB");
  }
}
