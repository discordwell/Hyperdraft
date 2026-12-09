// The first game's frozen-page pictures, base build against head build, in ONE browser at a time (the machine is
// shared): pass A (base), pass B (head), pass C (base again). A picture where A and C differ is unsteady and not judged
// (the client draws a few frames a few pixels apart on another load: loops/picture-diff.ts take). Writes nothing in the
// repository.
//   node onebrowser.ts <yard> <base-dist> <head-dist> <out> [--port N] [--limit N]
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const [YARD, baseDist, headDist, out] = process.argv.slice(2) as [string, string, string, string];
const port = Number(process.argv[process.argv.indexOf("--port") + 1] ?? 4891) || 4891;
const limitAt = process.argv.indexOf("--limit");
const limit = limitAt > 0 ? Number(process.argv[limitAt + 1]) : Infinity;
const pd = await import(pathToFileURL(join(YARD, "loops/picture-diff.ts")).href);
const { clientFrames } = await import(pathToFileURL(join(YARD, "packages/client/gfx/client-frames.ts")).href);
await clientFrames();
const { framePaths, GAME_FRAMES, CLIENT_FRAMES } = await import(pathToFileURL(join(YARD, "packages/client/gfx/frames.ts")).href);
const only = process.argv.includes("--client-only");
const paths: string[] = only || !existsSync(GAME_FRAMES) ? [CLIENT_FRAMES] : [...framePaths(undefined)];
type Frame = { id: string; tags: string[]; save: unknown };
const frames: Frame[] = paths.flatMap((p) => readFileSync(p, "utf8").split("\n").filter((l) => l.trim() !== "").map((l) => JSON.parse(l) as Frame)).slice(0, limit);
const { LAUNCH, FROZEN_PAGE } = await import(pathToFileURL(join(YARD, "packages/client/gfx/browser.ts")).href);
const { serve } = await import(pathToFileURL(join(YARD, "packages/client/gfx/serve.ts")).href);
const pw = createRequire(join(YARD, "packages/client/package.json")).resolve("@playwright/test");
const mod = await import(pathToFileURL(pw).href);
const chromium = mod.chromium ?? mod.default.chromium;
const size = { width: 1440, height: 900 };
const fileOf = (id: string) => `${id.replace(/[^A-Za-z0-9._-]/g, "_")}.png`;

async function pass(name: string, dist: string): Promise<string[]> {
  const dir = join(out, name);
  mkdirSync(dir, { recursive: true });
  const failed: string[] = [];
  const server = await serve(port, undefined, dist);
  const browser = await chromium.launch({ ...LAUNCH, args: pd.SOFTWARE });
  try {
    const page = await (await browser.newContext({ viewport: size, deviceScaleFactor: 1 })).newPage();
    await page.goto(`${server.url}${FROZEN_PAGE}`);
    await page.evaluate("window.__yard.ready()");
    for (const f of frames) {
      try {
        await page.evaluate((save: unknown) => (window as any).__yard.loadSave(save), f.save);
        await page.evaluate((tags: string[]) => (window as any).__yard.place(tags), f.tags);
        await page.evaluate("window.__yard.settled()");
        writeFileSync(join(dir, fileOf(f.id)), await page.screenshot());
      } catch (e) {
        failed.push(`${f.id}: ${e instanceof Error ? e.message.split("\n")[0] : String(e)}`);
      }
    }
  } finally {
    await browser.close();
    server.close();
  }
  console.log(`${name}: ${frames.length - failed.length} of ${frames.length} drawn`);
  return failed;
}

const t0 = Date.now();
const failed = { A: await pass("A-base", baseDist), B: await pass("B-head", headDist), C: await pass("C-base-again", baseDist) };
const differ: { id: string; line: string; tags: string[] }[] = [];
const unsteady: string[] = [];
for (const f of frames) {
  const [a, b, c] = ["A-base", "B-head", "C-base-again"].map((d) => join(out, d, fileOf(f.id)));
  if (!existsSync(a!) || !existsSync(b!) || !existsSync(c!)) continue;
  const A = readFileSync(a!), B = readFileSync(b!), C = readFileSync(c!);
  if (!A.equals(C) && !pd.diffPictures(pd.decodePng(A), pd.decodePng(C)).same) {
    unsteady.push(f.id);
    continue;
  }
  if (A.equals(B)) continue;
  const d = pd.diffPictures(pd.decodePng(A), pd.decodePng(B));
  if (!d.same) differ.push({ id: f.id, line: pd.diffLine(fileOf(f.id), d), tags: f.tags });
}
const report = { frames: frames.length, sources: paths.map((p) => p.slice(YARD.length + 1)), failed, unsteady, differ, seconds: Math.round((Date.now() - t0) / 1000) };
writeFileSync(join(out, "report.json"), `${JSON.stringify(report, null, 1)}\n`);
console.log(`judged ${frames.length - unsteady.length - failed.A.length}, unsteady ${unsteady.length}, differ ${differ.length}`);
for (const d of differ) console.log(`DIFFER ${d.line} [${d.tags.join(" ")}]`);
