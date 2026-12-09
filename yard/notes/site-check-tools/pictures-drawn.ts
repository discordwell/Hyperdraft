// The first game's drawn screens (packages/client/gfx/drawn/screens.spec.ts: title, NEW RUN, its variant, the
// settings and credits drawers, both skins, two sizes), base against head, one browser at a time: A base, B head,
// C base again. Writes nothing in the repository.
//   node drawn.ts <yard> <base-dist> <head-dist> <out> [--port N]
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const [YARD, baseDist, headDist, out] = process.argv.slice(2) as [string, string, string, string];
const port = 4893;
const pd = await import(pathToFileURL(join(YARD, "loops/picture-diff.ts")).href);
const { LAUNCH, FROZEN_PAGE } = await import(pathToFileURL(join(YARD, "packages/client/gfx/browser.ts")).href);
const { serve } = await import(pathToFileURL(join(YARD, "packages/client/gfx/serve.ts")).href);
const pw = createRequire(join(YARD, "packages/client/package.json")).resolve("@playwright/test");
const mod = await import(pathToFileURL(pw).href);
const chromium = mod.chromium ?? mod.default.chromium;
const SCREENS: { name: string; click: string | null; query?: string }[] = [
  { name: "title", click: null },
  { name: "new-run", click: "[data-control=new-run]" },
  { name: "new-run-extra-loose", click: "[data-control=new-run]", query: "&variant=extra-loose" },
  { name: "settings", click: "[data-control=settings]" },
  { name: "credits", click: "[data-control=credits]" },
];
const shots = ["B", "A"].flatMap((look) => [{ width: 1440, height: 900 }, { width: 1024, height: 768 }].flatMap((size) => SCREENS.map((s) => ({ look, size, s, file: `${s.name}-${look}-${size.width}x${size.height}.png` }))));

async function pass(name: string, dist: string): Promise<void> {
  const dir = join(out, name);
  mkdirSync(dir, { recursive: true });
  const server = await serve(port, undefined, dist);
  const browser = await chromium.launch({ ...LAUNCH, args: pd.SOFTWARE });
  try {
    const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })).newPage();
    for (const x of shots) {
      await page.setViewportSize(x.size);
      await page.goto(`${server.url}${FROZEN_PAGE}&skin=${x.look}${x.s.query ?? ""}`);
      await page.evaluate(() => localStorage.clear());
      await page.reload();
      await page.evaluate("window.__yard.ready()");
      if (x.s.click !== null) await page.locator(x.s.click).click();
      await page.evaluate("window.__yard.settled()");
      writeFileSync(join(dir, x.file), await page.screenshot());
    }
  } finally {
    await browser.close();
    server.close();
  }
}
await pass("A-base", baseDist);
await pass("B-head", headDist);
await pass("C-base-again", baseDist);
const differ: string[] = [];
const unsteady: string[] = [];
for (const x of shots) {
  const [A, B, C] = ["A-base", "B-head", "C-base-again"].map((d) => readFileSync(join(out, d, x.file)));
  if (!A!.equals(C!) && !pd.diffPictures(pd.decodePng(A), pd.decodePng(C)).same) { unsteady.push(x.file); continue; }
  if (A!.equals(B!)) continue;
  const d = pd.diffPictures(pd.decodePng(A), pd.decodePng(B));
  if (!d.same) differ.push(pd.diffLine(x.file, d));
}
writeFileSync(join(out, "report.json"), `${JSON.stringify({ shots: shots.length, unsteady, differ }, null, 1)}\n`);
console.log(`drawn screens: ${shots.length}, unsteady ${unsteady.length}, differ ${differ.length}`);
for (const d of differ) console.log(`DIFFER ${d}`);
for (const u of unsteady) console.log(`UNSTEADY ${u}`);
