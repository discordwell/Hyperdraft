// Renders the kept look's pictures (LN526 (4)): every shot the page lists (render/page.ts `window.__look`), drawn by the
// look's own three.js and SVG code in headless Chromium with software GL (the SOFTWARE flags of
// yard/loops/picture-diff.ts, read from that file so the two never drift), in the machine's browser slot
// (slots.browsers, packages/lock). The working renders are not committed: the output folder carries a .gitignore of
// `*`. The kept pictures are copied out of it by art-runs/yard-only-skating/style/vigil/keep.py.
//
//   node games/only-skating/client/skin/render/render.ts [--only id,id] [--kinds screen,figure] [--out DIR]
//        [--cache DIR] [--timeout SECONDS]
//
// Run from yard/. The default out is art-runs/yard-only-skating/style/vigil/render under the checkout's root; a
// figure, place, card, relic or panel goes to final/, a composed screen to screens/ (its figure mask to
// screens/masks/), a scene to scenes/, the Theatre on the client's layout to theatre/ (render/theatre.ts; never kept). The log of every shot (time taken, console errors) is render-log.json there.

import { existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

type Kind = "figure" | "place" | "card" | "relic" | "panel" | "screen" | "scene" | "theatre" | "strip";
type Shot = { readonly id: string; readonly file: string; readonly kind: Kind; readonly width: number; readonly height: number; readonly transparent: boolean; readonly mask: boolean };

const HERE = dirname(fileURLToPath(import.meta.url));
const TREATMENT = resolve(HERE, "..");
const YARD = resolve(HERE, "../../../../..");
if (!existsSync(join(YARD, "loops/picture-diff.ts"))) throw new Error(`render: ${YARD} is not yard/`);
const ROOT = resolve(YARD, "..");

function arg(name: string): string | null {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? (process.argv[i + 1] ?? null) : null;
}
const list = (s: string | null): readonly string[] | null => (s === null ? null : s.split(",").map((x) => x.trim()).filter((x) => x !== ""));

const OUT = resolve(arg("out") ?? join(ROOT, "art-runs/yard-only-skating/style/vigil/render"));
const CACHE = resolve(arg("cache") ?? join(OUT, ".vite-cache"));
const ONLY = list(arg("only"));
const KINDS = list(arg("kinds"));
const TIMEOUT_MS = Number(arg("timeout") ?? "240") * 1000;

const SOFTWARE: readonly string[] = (() => {
  const text = readFileSync(join(YARD, "loops/picture-diff.ts"), "utf8");
  const m = /export const SOFTWARE = (\[[^\]]*\]);/.exec(text);
  if (m === null) throw new Error("render: no SOFTWARE flags found in yard/loops/picture-diff.ts");
  return JSON.parse(m[1]!) as string[];
})();

const FOLDER: Readonly<Record<Kind, string>> = { figure: "final", place: "final", card: "final", relic: "final", panel: "final", screen: "screens", scene: "scenes", theatre: "theatre", strip: "strip" };

mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, ".gitignore"), "# Working renders stay on disk and are not committed (LN526); the kept ones are copied out by keep.py.\n*\n");

const shellRequire = createRequire(join(YARD, "packages/shell/package.json"));
const vite = (await import(pathToFileURL(shellRequire.resolve("vite")).href)) as typeof import("vite");
const pw = await import(pathToFileURL(shellRequire.resolve("@playwright/test")).href);
const chromium = (pw.chromium ?? pw.default.chromium) as typeof import("@playwright/test").chromium;
const { openInSlot } = (await import(pathToFileURL(join(YARD, "packages/lock/src/index.ts")).href)) as typeof import("../../../../../packages/lock/src/index.ts");

const three = realpathSync(join(YARD, "packages/shell/node_modules/three"));
const server = await vite.createServer({
  root: HERE,
  configFile: false,
  logLevel: "error",
  cacheDir: CACHE,
  clearScreen: false,
  // three is the shell's; the yard's own type is the client package's (`import "@fontsource/league-gothic/index.css"`).
  // React, React DOM and Pixi are the shell's, which its 3D stage route imports (render/theatre.ts reads the Theatre through
  // it); React is CommonJS, so it is bundled once before the page loads.
  resolve: { alias: [{ find: /^three$/, replacement: join(three, "build/three.module.js") }, { find: /^three\/addons\/(.*)$/, replacement: `${three}/examples/jsm/$1` }, { find: /^three\/(.*)$/, replacement: `${three}/$1` }, { find: /^@fontsource\/(.*)$/, replacement: join(YARD, "packages/client/node_modules/@fontsource/$1") }, { find: /^(react|react-dom|pixi\.js)(\/.*)?$/, replacement: `${join(YARD, "packages/shell/node_modules")}/$1$2` }] },
  optimizeDeps: { noDiscovery: true, include: ["react", "react/jsx-runtime", "react/jsx-dev-runtime", "react-dom", "react-dom/client", "pixi.js"] },
  esbuild: { jsx: "automatic" },
  server: { host: "127.0.0.1", port: 0, strictPort: false, hmr: false, watch: null, fs: { allow: [YARD, TREATMENT] } },
});
await server.listen();
const address = server.httpServer?.address();
if (address === null || address === undefined || typeof address === "string") throw new Error("render: the page server has no port");
const url = `http://127.0.0.1:${address.port}/index.html`;

type Logged = { id: string; file: string; ms: number; errors: string[] };
const log: Logged[] = [];
const failed: string[] = [];
const browser = await openInSlot("only-skating look vigil render", () => chromium.launch({ channel: "chromium", args: [...SOFTWARE] }));
try {
  const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 }, deviceScaleFactor: 1 });
  await ctx.route("**/*", (r) => (r.request().url().startsWith(`http://127.0.0.1:${address.port}/`) || r.request().url().startsWith("data:") || r.request().url().startsWith("blob:") ? r.continue() : r.abort()));
  const page = await ctx.newPage();
  let errors: string[] = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(String(e)));
  await page.goto(url);
  await page.waitForFunction("window.__look !== undefined", undefined, { timeout: 120_000 });
  const all = (await page.evaluate("window.__look.shots()")) as Shot[];
  const shots = all.filter((s) => (ONLY === null || ONLY.includes(s.id)) && (KINDS === null || KINDS.includes(s.kind)));
  writeFileSync(join(OUT, "shots.json"), `${JSON.stringify(all, null, 1)}\n`);
  for (const s of shots) {
    const started = Date.now();
    errors = [];
    const dir = join(OUT, FOLDER[s.kind]);
    mkdirSync(dir, { recursive: true });
    try {
      await page.setViewportSize({ width: s.width, height: s.height });
      for (const mask of s.mask ? [false, true] : [false]) {
        const drawn = page.evaluate(([id, m]) => (window as unknown as { __look: { draw(id: string, o: { mask: boolean }): Promise<void> } }).__look.draw(id as string, { mask: m as boolean }), [s.id, mask] as const);
        await Promise.race([drawn, new Promise((_, no) => setTimeout(() => no(new Error(`timed out after ${TIMEOUT_MS / 1000} s`)), TIMEOUT_MS))]);
        const png = await page.screenshot({ type: "png", omitBackground: s.transparent && !mask, timeout: TIMEOUT_MS });
        const to = mask ? join(dir, "masks", `${s.file}.png`) : join(dir, `${s.file}.png`);
        mkdirSync(dirname(to), { recursive: true });
        writeFileSync(to, png);
      }
    } catch (e) {
      errors.push(`render: ${String(e)}`);
      failed.push(s.id);
    }
    log.push({ id: s.id, file: `${FOLDER[s.kind]}/${s.file}.png`, ms: Date.now() - started, errors });
    console.log(`${errors.length === 0 ? "ok  " : "FAIL"} ${s.id} -> ${FOLDER[s.kind]}/${s.file}.png (${Date.now() - started} ms)${errors.length === 0 ? "" : `: ${errors.join(" | ").slice(0, 400)}`}`);
  }
} finally {
  await browser.close();
  await server.close();
}
const previous = existsSync(join(OUT, "render-log.json")) ? (JSON.parse(readFileSync(join(OUT, "render-log.json"), "utf8")) as Logged[]) : [];
const merged = [...previous.filter((p) => !log.some((l) => l.id === p.id)), ...log];
writeFileSync(join(OUT, "render-log.json"), `${JSON.stringify(merged, null, 1)}\n`);
console.log(`render: ${log.length - failed.length} of ${log.length} shots drawn into ${OUT}${failed.length === 0 ? "" : `; failed: ${failed.join(", ")}`}`);
process.exit(failed.length === 0 ? 0 : 1);
