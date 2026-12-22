// node client/art/bring.mjs <folder> : takes the paintings of <folder>/{foe,face,log,part,person,arm,hand,ship}/*.png that are new
// and puts them here as webp, each at the size it is shown and under 200 KB. Wants ImageMagick's `convert`.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const SIZE = { foe: 1000, face: 560, log: 1080, part: 512, person: 512, arm: 512, hand: 512, ship: 2048 };
const from = process.argv[2], here = dirname(fileURLToPath(import.meta.url));
if (!from) throw new Error("Which folder are the paintings in?");
for (const [folder, size] of Object.entries(SIZE)) {
  if (!existsSync(join(from, folder))) continue;
  mkdirSync(join(here, folder), { recursive: true });
  for (const file of readdirSync(join(from, folder)).filter((f) => f.endsWith(".png"))) {
    const [a, b] = [join(from, folder, file), join(here, folder, file.replace(/\.png$/, ".webp"))];
    if (existsSync(b) && statSync(b).mtimeMs >= statSync(a).mtimeMs) continue;
    for (const quality of [84, 74, 62, 48]) {
      // A ship cut out of its picture is shown as large as it is: the empty edge goes.
      execFileSync("convert", [a, ...(folder === "foe" ? ["-trim", "+repage"] : []), "-resize", `${size}x${size}>`, "-quality", String(quality), "-define", "webp:method=5", b]);
      if (statSync(b).size < 200_000) break;
    }
    console.log(folder, file, Math.round(statSync(b).size / 1000), "KB");
  }
}
