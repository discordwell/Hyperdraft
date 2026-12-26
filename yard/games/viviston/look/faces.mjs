// node look/faces.mjs : cuts every small face (`people.ts`) out of its painting, into `art/face-*.webp`, and writes beside them what each was cut from (`faces.json`). A painting or a window that has changed makes another one of it, and `test/people.test.ts` says so.
import { execFileSync } from "node:child_process";
import { readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { cutFrom } from "./faces-from.ts";
import { FACES } from "./people.ts";

/** Dots across: the largest is 84 on the page, on a screen with two or more dots to each. */
const WIDE = 224, art = (name) => fileURLToPath(new URL(`./art/${name}.webp`, import.meta.url)), made = {};
for (const old of readdirSync(new URL("./art/", import.meta.url)).filter((f) => f.startsWith("face-"))) rmSync(new URL(`./art/${old}`, import.meta.url));
let bytes = 0;
for (const [id, { file, round: [x, y, wide] }] of Object.entries(FACES)) {
  const w = Number(execFileSync("identify", ["-format", "%w", art(file)], { encoding: "utf8" })), side = Math.round(wide * w), at = (n) => { const o = Math.round(n * w - side / 2); return o < 0 ? `${o}` : `+${o}`; };
  // `-extent` lets a window go over an edge of its painting: nothing is there.
  execFileSync("convert", [art(file), "-background", "none", "-extent", `${side}x${side}${at(x)}${at(y)}`, "+repage", "-resize", `${WIDE}x${WIDE}>`, "-quality", "82", "-define", "webp:method=6", art(`face-${id}`)]);
  made[id] = cutFrom(id); bytes += statSync(art(`face-${id}`)).size;
}
writeFileSync(new URL("./faces.json", import.meta.url), `${JSON.stringify(made, null, 1)}\n`);
console.log(`${Object.keys(made).length} faces, ${Math.round(bytes / 1000)} KB`);
