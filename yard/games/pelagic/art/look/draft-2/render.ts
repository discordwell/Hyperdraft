// The render script of draft-2's treatment, the engraved deep (LN2037 (3), LN2040, LN2047 E). It bundles the
// treatment's page (`page.ts` beside this file), opens it in headless Chromium with software GL (the SOFTWARE switches
// of yard/loops/picture-diff.ts) in one of the machine's browser slots, and saves every picture the page lists, at its
// own size, into the treatment's folder of the art run. The pictures are renders: never committed (.gitignore holds
// art-runs/yard-pelagic's pictures out), and made again on any machine by this one command, run from yard/:
//
//   node games/pelagic/art/look/draft-2/render.ts [--only <name>[,<name>...]] [--out <folder>] [--time] [--list]
//
//   --only   render only these pictures, by name; a name ending in * takes every name it starts
//   --out    the folder to write into (default: art-runs/yard-pelagic/style/draft-2 at the repository's root)
//   --time   also measure each timed job's frame time in software GL (the page's live loop, 30 frames)
//   --list   print the pictures the page lists, and render nothing
//
// The page's side of the contract, set by page.ts on `window.__look`:
//   jobs(): Job[]                              every picture the treatment renders
//   draw(job, mode): Promise<void>             draws the job at the page's current size ("picture", or "mask": the
//                                              figures white on black, nothing else); resolves when the frame is final
//   time(job, frames): Promise<number>         mean milliseconds a frame over `frames` frames of the job's live loop
// The script sets the page's size to the job's before each draw, saves the page's pixels (with the page's own alpha
// for a transparent job), and writes `renders.json` beside the pictures: what was made, at what size, and the frame
// times, every path from the repository's root.

import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { withBrowser } from "../../../../../packages/lock/src/index.ts";
import { SOFTWARE } from "../../../../../loops/picture-diff.ts";

export type Job = {
  /** The picture's file name without its extension, as the art check names it: `char.maren.idle`, `bg.blue.fight`. */
  readonly name: string;
  /** The folder under the output folder: `final`, `screens`, `scenes`, `parts`. */
  readonly folder: string;
  readonly width: number;
  readonly height: number;
  /** Saved with the page's alpha (a figure or a relic alone). */
  readonly transparent?: boolean;
  /** Also drawn as a figure mask into `<folder>/masks/<name>.png` (a composed screen). */
  readonly mask?: boolean;
  /** Its frame time is measured with --time (a fight). */
  readonly time?: boolean;
};

type Look = {
  jobs(): Job[];
  draw(job: Job, mode: "picture" | "mask"): Promise<void>;
  time(job: Job, frames: number): Promise<number>;
};

const HERE = dirname(fileURLToPath(import.meta.url));
const YARD = resolve(HERE, "../../../../..");
const ROOT = resolve(YARD, "..");
const FROM_ROOT = (p: string): string => relative(ROOT, p).split("\\").join("/");
const DRAW_MS = 240_000;
const FRAMES = 30;

/** The promise, or a failure after `ms`: a draw that never settles fails its job instead of holding the slot. */
const within = <T>(ms: number, what: string, p: Promise<T>): Promise<T> =>
  Promise.race([p, new Promise<never>((_, no) => setTimeout(() => no(new Error(`${what}: no answer in ${ms / 1000} s`)), ms).unref())]);

function args(argv: readonly string[]): { only: readonly string[] | null; out: string; time: boolean; list: boolean } {
  let only: string[] | null = null;
  let out = join(ROOT, "art-runs/yard-pelagic/style/draft-2");
  let time = false;
  let list = false;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    if (a === "--only") only = (argv[++i] ?? "").split(",").filter((s) => s !== "");
    else if (a === "--out") out = resolve(argv[++i] ?? out);
    else if (a === "--time") time = true;
    else if (a === "--list") list = true;
    else throw new Error(`render: unknown argument ${a}`);
  }
  return { only, out, time, list };
}

const wanted = (only: readonly string[] | null, name: string): boolean =>
  only === null || only.some((o) => (o.endsWith("*") ? name.startsWith(o.slice(0, -1)) : name === o));

/** The page's code: page.ts and what it imports, three.js among them, in one script for the browser. */
async function bundle(): Promise<string> {
  const shell = createRequire(join(YARD, "packages/shell/package.json"));
  const rolldownAt = createRequire(shell.resolve("vite/package.json")).resolve("rolldown");
  const { rolldown } = (await import(pathToFileURL(rolldownAt).href)) as typeof import("rolldown");
  const built = await rolldown({ input: join(HERE, "page.ts"), platform: "browser", resolve: { alias: { three: join(YARD, "packages/shell/node_modules/three") } }, logLevel: "warn" });
  const { output } = await built.generate({ format: "iife" });
  await built.close();
  return output[0].code;
}

type Chromium = { launch(o: { channel: string; args: string[] }): Promise<import("@playwright/test").Browser> };

async function main(argv: readonly string[]): Promise<number> {
  const a = args(argv);
  const code = await bundle();
  const pw = createRequire(join(YARD, "packages/client/package.json")).resolve("@playwright/test");
  const mod = (await import(pathToFileURL(pw).href)) as { readonly chromium?: Chromium; readonly default?: { readonly chromium: Chromium } };
  const chromium = mod.chromium ?? mod.default!.chromium;
  return withBrowser("pelagic T6 draft-2: the engraved deep's renders", async () => {
    const browser = await chromium.launch({ channel: "chromium", args: [...SOFTWARE] });
    const errors: string[] = [];
    try {
      const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
      page.on("pageerror", (e) => errors.push(`page error: ${e.message}`));
      page.on("console", (m) => (m.type() === "error" ? errors.push(`console: ${m.text()}`) : undefined));
      await page.setContent('<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;background:transparent;overflow:hidden}</style></head><body></body></html>');
      await page.addScriptTag({ content: code });
      await page.waitForFunction("window.__look !== undefined", undefined, { timeout: 30_000 });
      const jobs = ((await page.evaluate("window.__look.jobs()")) as Job[]).filter((j) => wanted(a.only, j.name));
      if (a.list) {
        for (const j of jobs) console.log(`${j.folder}/${j.name}  ${j.width}x${j.height}${j.transparent ? "  transparent" : ""}${j.mask ? "  mask" : ""}${j.time ? "  timed" : ""}`);
        return 0;
      }
      const made: { path: string; width: number; height: number; mask: string | null; ms: number }[] = [];
      const times: { name: string; width: number; height: number; msPerFrame: number; frames: number }[] = [];
      let failed = 0;
      for (const job of jobs) {
        const dir = join(a.out, job.folder);
        mkdirSync(dir, { recursive: true });
        const file = join(dir, `${job.name}.png`);
        const t0 = Date.now();
        try {
          await page.setViewportSize({ width: job.width, height: job.height });
          await within(DRAW_MS, "draw", page.evaluate(([j, mode]) => (window as unknown as { __look: Look }).__look.draw(j as Job, mode as "picture"), [job, "picture"] as const));
          await page.screenshot({ path: file, omitBackground: job.transparent === true, timeout: DRAW_MS });
          let mask: string | null = null;
          if (job.mask === true) {
            mkdirSync(join(dir, "masks"), { recursive: true });
            mask = join(dir, "masks", `${job.name}.png`);
            await within(DRAW_MS, "mask", page.evaluate(([j, mode]) => (window as unknown as { __look: Look }).__look.draw(j as Job, mode as "mask"), [job, "mask"] as const));
            await page.screenshot({ path: mask, timeout: DRAW_MS });
          }
          if (job.time === true && a.time) {
            const ms = (await within(DRAW_MS, "time", page.evaluate(([j, n]) => (window as unknown as { __look: Look }).__look.time(j as Job, n as number), [job, FRAMES] as const))) as number;
            times.push({ name: job.name, width: job.width, height: job.height, msPerFrame: Math.round(ms * 10) / 10, frames: FRAMES });
          }
          made.push({ path: FROM_ROOT(file), width: job.width, height: job.height, mask: mask === null ? null : FROM_ROOT(mask), ms: Date.now() - t0 });
          console.log(`${FROM_ROOT(file)}  ${job.width}x${job.height}  ${Date.now() - t0} ms${mask === null ? "" : "  + mask"}`);
        } catch (e) {
          failed++;
          console.error(`FAILED ${job.folder}/${job.name}: ${(e as Error).message.split("\n")[0]}`);
        }
        for (const err of errors.splice(0)) console.error(`  ${job.name}: ${err}`);
      }
      const sidecar = join(a.out, "renders.json");
      const before = existsSync(sidecar) ? (JSON.parse(readFileSync(sidecar, "utf8")) as { pictures?: typeof made; frameTimes?: typeof times }) : {};
      const keep = (before.pictures ?? []).filter((p) => !made.some((m) => m.path === p.path));
      const keepTimes = (before.frameTimes ?? []).filter((t) => !times.some((m) => m.name === t.name && m.width === t.width));
      writeFileSync(
        sidecar,
        `${JSON.stringify(
          {
            treatment: "draft-2",
            what: "Renders of pelagic's T6 draft-2 treatment, the engraved deep (LN2047 E), drawn in code; never committed, made again by the command",
            command: "node games/pelagic/art/look/draft-2/render.ts (from yard/)",
            code: FROM_ROOT(HERE),
            render: "headless Chromium, software GL (yard/loops/picture-diff.ts SOFTWARE)",
            browser: browser.version(),
            pictures: [...keep, ...made].sort((x, y) => x.path.localeCompare(y.path)),
            frameTimes: [...keepTimes, ...times],
          },
          null,
          1,
        )}\n`,
      );
      console.log(`${made.length} pictures made, ${failed} failed; ${FROM_ROOT(sidecar)}`);
      return failed === 0 ? 0 : 1;
    } finally {
      await browser.close();
    }
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) process.exit(await main(process.argv.slice(2)));
