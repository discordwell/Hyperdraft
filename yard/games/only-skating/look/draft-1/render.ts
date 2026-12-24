// Renders this treatment's pictures (T6, LN526 point 4): the look's own page, served by Vite from this folder, is drawn
// in Playwright's Chromium with software GL (the SOFTWARE flags of yard/loops/picture-diff.ts, read from that file so
// the two never differ), one job at a time, each at its own window size, into the treatment's render folder. The page
// says what it can draw: `window.__look.jobs()` lists every picture, and `window.__look.draw(id)` draws one and
// resolves once its frame is on screen. A job marked `transparent` is shot with no background (a figure alone).
//
//   node games/only-skating/look/draft-1/render.ts [--only <regex>] [--out <folder>] [--list]
//
// Run from `yard/`. --out defaults to art-runs/yard-only-skating/style/draft-1/r3 at the repository's root. It takes
// the machine's browser slot (packages/lock, slots.browsers) for the whole batch. It writes render.txt beside the
// pictures: one line a job, its file, size, milliseconds, and the page's error if it failed. Exit 1 when a job failed.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

const HERE = dirname(fileURLToPath(import.meta.url));
const YARD = resolve(HERE, "../../../..");
const ROOT = resolve(YARD, "..");
const CLIENT = join(YARD, "packages/client/package.json");
const THREE = join(YARD, "packages/shell/node_modules/three");

export type Job = {
  readonly id: string;
  /** The file, from the render folder: `char.scuff.idle.png`, `screens/1-holy-ground-fight.2560x1440.png`. */
  readonly file: string;
  readonly width: number;
  readonly height: number;
  readonly transparent?: boolean;
};

/** The SOFTWARE flags, read from yard/loops/picture-diff.ts so they cannot drift from the graphics loop's. */
export function softwareFlags(): string[] {
  const text = readFileSync(join(YARD, "loops/picture-diff.ts"), "utf8");
  const m = /export const SOFTWARE = (\[[^\]]*\]);/.exec(text);
  if (m === null) throw new Error("render: no SOFTWARE flags in yard/loops/picture-diff.ts");
  return JSON.parse(m[1]!) as string[];
}

async function main(): Promise<number> {
  const { values } = parseArgs({ options: { only: { type: "string" }, out: { type: "string" }, list: { type: "boolean" } } });
  const out = resolve(values.out ?? join(ROOT, "art-runs/yard-only-skating/style/draft-1/r3"));
  const only = values.only === undefined ? null : new RegExp(values.only);
  const req = createRequire(CLIENT);
  const vite = (await import(pathToFileURL(req.resolve("vite")).href)) as typeof import("vite");
  const pw = (await import(pathToFileURL(req.resolve("@playwright/test")).href)) as typeof import("@playwright/test") & { readonly default?: typeof import("@playwright/test") };
  const chromium = pw.chromium ?? pw.default!.chromium;
  const { withBrowser } = (await import(pathToFileURL(join(YARD, "packages/lock/src/browsers.ts")).href)) as typeof import("../../../../packages/lock/src/browsers.ts");

  const server = await vite.createServer({
    root: HERE,
    configFile: false,
    logLevel: "error",
    clearScreen: false,
    server: { host: "127.0.0.1", port: 0, strictPort: false, hmr: false, watch: null, fs: { allow: [YARD] } },
    resolve: {
      alias: [
        { find: /^three$/, replacement: join(THREE, "build/three.module.js") },
        { find: /^three\/addons\/(.*)$/, replacement: join(THREE, "examples/jsm/$1") },
        { find: /^three\/examples\/jsm\/(.*)$/, replacement: join(THREE, "examples/jsm/$1") },
        // The yard's own type (the client's packages): `import "@fontsource/league-gothic/index.css"`.
        { find: /^@fontsource\/(.*)$/, replacement: join(YARD, "packages/client/node_modules/@fontsource/$1") },
      ],
    },
    optimizeDeps: { noDiscovery: true, include: [] },
  });
  await server.listen();
  const addr = server.httpServer?.address();
  const port = typeof addr === "object" && addr !== null ? addr.port : 0;
  const url = `http://127.0.0.1:${port}/index.html?render=1`;
  const lines: string[] = [];
  let failed = 0;
  try {
    await withBrowser("only-skating look draft-1 render", async () => {
      const browser = await chromium.launch({ channel: "chromium", args: softwareFlags() });
      try {
        const page = await browser.newPage({ viewport: { width: 1024, height: 768 }, deviceScaleFactor: 1 });
        const errors: string[] = [];
        page.on("pageerror", (e) => errors.push(String(e.message ?? e)));
        page.on("console", (m) => {
          if (m.type() === "error") errors.push(m.text());
        });
        await page.goto(url);
        await page.waitForFunction("window.__look !== undefined", undefined, { timeout: 120_000 });
        const jobs = (await page.evaluate("window.__look.jobs()")) as Job[];
        const todo = jobs.filter((j) => only === null || only.test(j.id) || only.test(j.file));
        if (values.list) {
          for (const j of todo) console.log(`${j.id}\t${j.file}\t${j.width}x${j.height}${j.transparent ? "\ttransparent" : ""}`);
          return;
        }
        for (const j of todo) {
          const t0 = Date.now();
          errors.length = 0;
          const file = join(out, j.file);
          mkdirSync(dirname(file), { recursive: true });
          try {
            await page.setViewportSize({ width: j.width, height: j.height });
            await page.evaluate((id) => (window as unknown as { __look: { draw(id: string): Promise<void> } }).__look.draw(id), j.id);
            await page.screenshot({ path: file, omitBackground: j.transparent === true, timeout: 300_000 });
            const ms = Date.now() - t0;
            lines.push(`ok\t${j.file}\t${j.width}x${j.height}\t${ms} ms${errors.length > 0 ? `\tpage said: ${errors.join(" | ").slice(0, 400)}` : ""}`);
            console.log(`ok ${j.file} ${ms} ms`);
          } catch (e) {
            failed++;
            const why = `${String((e as Error).message ?? e).split("\n")[0]}${errors.length > 0 ? ` | page said: ${errors.join(" | ")}` : ""}`;
            lines.push(`FAILED\t${j.file}\t${j.width}x${j.height}\t${why.slice(0, 600)}`);
            console.log(`FAILED ${j.file}: ${why.slice(0, 600)}`);
            await page.goto(url);
            await page.waitForFunction("window.__look !== undefined", undefined, { timeout: 120_000 });
          }
        }
      } finally {
        await browser.close();
      }
    });
  } finally {
    await server.close();
  }
  if (!values.list) {
    mkdirSync(out, { recursive: true });
    const head = `# render of ${relative(ROOT, HERE)} into ${relative(ROOT, out)}, ${new Date().toISOString()}${only === null ? "" : `, only ${only.source}`}`;
    writeFileSync(join(out, only === null ? "render.txt" : "render.only.txt"), [head, ...lines, ""].join("\n"));
  }
  return failed > 0 ? 1 : 0;
}

if (resolve(process.argv[1] ?? "") === fileURLToPath(import.meta.url)) process.exit(await main());
