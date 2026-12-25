// The pictures of the task forces and the Site's people that stand in a fight, and on a small picture of them, until their
// bodies are here (client/skin/figures/foes/*.webp: client/skin/body/foe-still.ts). They are taken of the bodies themselves,
// so when a file or the pose its owner stands in changes they have to be taken again: else he jumps as his body comes. Run
// from yard/, with the page server up; names behind it take only those:
//
//   YARD_GAME=beast HOST=localhost pnpm --filter @yard/shell dev
//   node games/beast/art/foe-stills.ts --at http://localhost:5173 [guard hands ... fallen]

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { launch } from "../../../packages/shell/gfx/browser.ts";

const SKIN = join(import.meta.dirname, "../client/skin");
/** As fine as the largest window draws one of them, and as light as `MOST` bytes: it is the first of him that a slow line brings. */
const HIGH = 640, MOST = 34_000;
/** How wide one of the fallen is taken, pixels. */
const LAID = 720;
/** The wiki shows the art run's finals: of those of them no final is painted of, it has this picture without the room round him, by its id. */
const WIKI = join(import.meta.dirname, "../../../../art-runs/yard-beast/final/gloss/wiki"), UNPAINTED: Readonly<Record<string, string>> = { ...Object.fromEntries(["chair", "third_chair", "captain", "a2_security", "scp_096", "a2_scp_106", "a3_scp_035", "a3_gate_one"].map((name) => [name, `beast_${name}`])), director: "beast_a2_director" };
/** How much of nothing is left round him there, pixels. */
const ROUND = 14;

/** A picture cut to who is in it (in the page). */
async function cutOut({ url, round }: { readonly url: string; readonly round: number }): Promise<string> {
  const from = new Image();
  from.src = url;
  await from.decode();
  const all = new OffscreenCanvas(from.width, from.height).getContext("2d")!;
  all.drawImage(from, 0, 0);
  const { data } = all.getImageData(0, 0, from.width, from.height), xs: number[] = [], ys: number[] = [];
  for (let k = 3; k < data.length; k += 4) if (data[k]! > 10) { const at = (k - 3) / 4; xs.push(at % from.width); ys.push(Math.floor(at / from.width)); }
  const least = (of: readonly number[]): number => of.reduce((a, b) => Math.min(a, b)), most = (of: readonly number[]): number => of.reduce((a, b) => Math.max(a, b));
  const x = Math.max(0, least(xs) - round), y = Math.max(0, least(ys) - round), sheet = document.createElement("canvas");
  sheet.width = Math.min(from.width, most(xs) + 1 + round) - x;
  sheet.height = Math.min(from.height, most(ys) + 1 + round) - y;
  sheet.getContext("2d")!.drawImage(from, -x, -y);
  return sheet.toDataURL("image/webp", 0.84);
}

const { values, positionals } = parseArgs({ options: { at: { type: "string", default: "http://localhost:5173" } }, allowPositionals: true });
const browser = await launch();
try {
  const page = await browser.newPage();
  await page.goto(new URL("index.html", values.at).href);
  const file = `/@fs${join(SKIN, "body/foe-shot.ts")}`;
  type Shots = { foeShots(): readonly { id: string; who: number; name: string }[]; foeShot(id: string, who: number, high: number, quality: number, asBuilt?: boolean, name?: string): Promise<string>; fallenShots(): readonly string[]; fallenShot(role: string, wide: number, quality: number): Promise<string> };
  const all = await page.evaluate(async (at) => ((await import(at)) as Shots).foeShots(), file);
  for (const { id, who, name } of all.filter((one) => positionals.length === 0 || positionals.includes(one.id))) {
    for (let quality = 0.86; ; quality -= 0.06) {
      const url = await page.evaluate(async ({ file, id, who, name, high, quality }) => ((await import(file)) as Shots).foeShot(id, who, high, quality, false, name), { file, id, who, name, high: HIGH, quality });
      const picture = Buffer.from(url.split(",")[1]!, "base64");
      if (picture.length > MOST && quality > 0.4) continue;
      writeFileSync(join(SKIN, `figures/foes/${name}.webp`), picture);
      console.log(`${name}.webp: ${HIGH} high, ${Math.round(picture.length / 1000)} KB at quality ${quality.toFixed(2)}`);
      const book = UNPAINTED[name];
      if (book !== undefined) {
        const whole = await page.evaluate(async ({ file, id, who, name, high }) => ((await import(file)) as Shots).foeShot(id, who, high, 0.95, true, name), { file, id, who, name, high: HIGH });
        writeFileSync(join(WIKI, `char.${book}.idle.webp`), Buffer.from((await page.evaluate(cutOut, { url: whole, round: ROUND })).split(",")[1]!, "base64"));
      }
      break;
    }
  }
  // Who lies on a room's floor, out of the same bodies.
  for (const role of positionals.length === 0 || positionals.includes("fallen") ? await page.evaluate(async (at) => ((await import(at)) as Shots).fallenShots(), file) : []) {
    const url = await page.evaluate(async ({ file, role, wide }) => ((await import(file)) as Shots).fallenShot(role, wide, 0.82), { file, role, wide: LAID });
    writeFileSync(join(SKIN, `figures/foes/fallen-${role}.webp`), Buffer.from(url.split(",")[1]!, "base64"));
    console.log(`fallen-${role}.webp: ${LAID} wide`);
  }
} finally {
  await browser.close();
}
