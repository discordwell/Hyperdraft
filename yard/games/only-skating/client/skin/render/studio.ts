// The room the look's pictures are drawn in: a page server for the look's own code and one headless Chromium with software
// graphics (the SOFTWARE flags of yard/loops/picture-diff.ts, read from that file so the two never drift), in the
// machine's browser slot (packages/lock).
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { Browser, BrowserContext } from "@playwright/test";

const HERE = dirname(fileURLToPath(import.meta.url));
export const YARD = resolve(HERE, "../../../../..");
if (!existsSync(join(YARD, "loops/picture-diff.ts"))) throw new Error(`render: ${YARD} is not yard/`);
export const ROOT = resolve(YARD, "..");
/** The keys whose picture is a painting (card.ollie): what is drawn here never takes a painting's file. */
export const PAINTED: ReadonlySet<string> = new Set(Object.keys(JSON.parse(readFileSync(join(ROOT, "art-runs/yard-only-skating/arrived.json"), "utf8")) as object));

const SOFTWARE: readonly string[] = (() => {
  const text = readFileSync(join(YARD, "loops/picture-diff.ts"), "utf8");
  const m = /export const SOFTWARE = (\[[^\]]*\]);/.exec(text);
  if (m === null) throw new Error("render: no SOFTWARE flags found in yard/loops/picture-diff.ts");
  return JSON.parse(m[1]!) as string[];
})();

export type Studio = { readonly url: string; readonly browser: Browser; readonly ctx: BrowserContext; close(): Promise<void> };

/** Opens the page server on `page` (a file of this folder) and the browser; nothing but the page's own server is reached. */
export async function openStudio(page: string, cacheDir: string, what: string): Promise<Studio> {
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
    cacheDir,
    clearScreen: false,
    // three is the shell's; the yard's own type is the client package's (`import "@fontsource/league-gothic/index.css"`).
    // React, React DOM and Pixi are the shell's, which its 3D stage route imports (render/theatre.ts reads the Theatre through
    // it); React is CommonJS, so it is bundled once before the page loads.
    resolve: { alias: [{ find: /^three$/, replacement: join(three, "build/three.module.js") }, { find: /^three\/addons\/(.*)$/, replacement: `${three}/examples/jsm/$1` }, { find: /^three\/(.*)$/, replacement: `${three}/$1` }, { find: /^@fontsource\/(.*)$/, replacement: join(YARD, "packages/client/node_modules/@fontsource/$1") }, { find: /^(react|react-dom|pixi\.js)(\/.*)?$/, replacement: `${join(YARD, "packages/shell/node_modules")}/$1$2` }] },
    optimizeDeps: { noDiscovery: true, include: ["react", "react/jsx-runtime", "react/jsx-dev-runtime", "react-dom", "react-dom/client", "pixi.js"] },
    esbuild: { jsx: "automatic" },
    server: { host: "127.0.0.1", port: 0, strictPort: false, hmr: false, watch: null, fs: { allow: [YARD, resolve(HERE, "..")] } },
  });
  await server.listen();
  const address = server.httpServer?.address();
  if (address === null || address === undefined || typeof address === "string") throw new Error("render: the page server has no port");
  const origin = `http://127.0.0.1:${address.port}/`;
  const browser = await openInSlot(what, () => chromium.launch({ channel: "chromium", args: [...SOFTWARE] }));
  const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 }, deviceScaleFactor: 1 });
  await ctx.route("**/*", (r) => (/^(data|blob):/.test(r.request().url()) || r.request().url().startsWith(origin) ? r.continue() : r.abort()));
  return { url: origin + page, browser, ctx, close: async () => { await browser.close(); await server.close(); } };
}
