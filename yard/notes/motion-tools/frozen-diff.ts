// The frozen page is unchanged (notes/motion-design.md 4.1 rule 8): recorded fight states photographed as the graphics
// loop photographs them (motion frozen, the GPU browser; YARD_SOFTWARE=1 for software rendering, about 8 s a picture
// here), on the starting commit's build and on this one, one browser at a time, and compared picture by picture with
// the picture diff's own comparison (loops/picture-diff.ts). Run from yard/ after a build:
// node notes/motion-tools/frozen-diff.ts <start dist> <out dir> [tag] [every]   (default turn-start, every frame; 1440 by 900)
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { chromium } from "../../packages/client/node_modules/@playwright/test/index.mjs";
import { FROZEN_PAGE, LAUNCH } from "../../packages/client/gfx/browser.ts";
import { readFrames } from "../../packages/client/gfx/frames.ts";
import { serve } from "../../packages/client/gfx/serve.ts";
import { SOFTWARE, decodePng, diffPictures } from "../../loops/picture-diff.ts";

const [startDist, out, tag = "turn-start", every = "1"] = process.argv.slice(2);
if (startDist === undefined || out === undefined) throw new Error("usage: frozen-diff.ts <start dist> <out dir> [tag] [every]");
const frames = readFrames(["loops/frames.jsonl"])
  .filter((f) => f.tags.includes(tag))
  .filter((_, i) => i % Number(every) === 0)
  // YARD_ONLY: the pictures to take again by number (a GPU take's differing ones, again in software).
  .filter((_, i) => process.env["YARD_ONLY"] === undefined || process.env["YARD_ONLY"].split(",").map(Number).includes(i));
const builds = [
  { name: "start", dist: startDist },
  // YARD_NOW_DIST: another build in this one's place (the start against itself measures the browser's own noise).
  { name: "now", dist: process.env["YARD_NOW_DIST"] },
] as const;

for (const b of builds) {
  mkdirSync(`${out}/${b.name}`, { recursive: true });
  const server = await serve(Number(process.env["YARD_MOTION_PORT"] ?? 4877), undefined, b.dist);
  const browser = await chromium.launch(process.env["YARD_SOFTWARE"] === "1" ? { ...LAUNCH, args: SOFTWARE } : LAUNCH);
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    await page.goto(`${server.url}${FROZEN_PAGE}`);
    await page.evaluate("window.__yard.ready()");
    for (const [i, f] of frames.entries()) {
      await page.evaluate((save) => (window as unknown as { __yard: { loadSave(s: unknown): Promise<void> } }).__yard.loadSave(save), f.save as unknown);
      await page.evaluate((tags) => (window as unknown as { __yard: { place(t: readonly string[]): Promise<void> } }).__yard.place(tags), f.tags);
      await page.evaluate("window.__yard.settled()");
      writeFileSync(`${out}/${b.name}/${String(i).padStart(3, "0")}.png`, await page.screenshot());
    }
  } finally {
    await browser.close();
    server.close();
  }
  console.log(`${b.name}: ${frames.length} frames`);
}

let same = 0;
const differ: string[] = [];
for (const [i, f] of frames.entries()) {
  const n = `${String(i).padStart(3, "0")}.png`;
  const a = readFileSync(`${out}/start/${n}`);
  const c = readFileSync(`${out}/now/${n}`);
  const d = a.equals(c) ? null : diffPictures(decodePng(a), decodePng(c));
  if (d === null || d.same) same++;
  else differ.push(`${n} ${f.id}: ${JSON.stringify(d).slice(0, 160)}`);
}
console.log(`${same} of ${frames.length} the same${differ.length === 0 ? "" : `; differ:\n${differ.join("\n")}`}`);
