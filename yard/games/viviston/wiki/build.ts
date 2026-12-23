// The wiki as a page beside the game: `node games/viviston/wiki/build.ts [--out DIR]` writes DIR/index.html with its
// pictures in DIR/pictures, by default into the wiki folder of the client's last build, where the shell's build has put
// ask.json. Everything else is in the one file, the painted ships too: their outlines are cut from them, which a browser
// does not do with a picture beside a page that was opened from a disk.

import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { TITLE } from "../content/names.ts";
import { BOOK } from "./words.ts";

const GAME = resolve(import.meta.dirname, "..");
const SHELL = resolve(GAME, "../../packages/shell");

/** What is used of the shell's own bundler, which this folder has no copy of. */
type Built = { readonly type: "chunk"; readonly code: string } | { readonly type: "asset"; readonly fileName: string; readonly source: string | Uint8Array };
type Bundler = { build(config: object): Promise<{ readonly output: readonly Built[] }> };
const from = async <T>(name: string): Promise<T> => (await import(pathToFileURL(createRequire(join(SHELL, "package.json")).resolve(name)).href)) as T;

/** Runs `work` for production: the bundler goes by the process's NODE_ENV before anything it is told, and a page made for development calls what the React it carries does not have. */
async function forProduction<T>(work: () => Promise<T>): Promise<T> {
  const was = process.env["NODE_ENV"];
  process.env["NODE_ENV"] = "production";
  try { return await work(); } finally { if (was === undefined) delete process.env["NODE_ENV"]; else process.env["NODE_ENV"] = was; }
}

export async function buildHandbook(out: string): Promise<string> {
  const { build } = await from<Bundler>("vite");
  const { default: react } = await from<{ readonly default: () => object }>("@vitejs/plugin-react");
  const made = await forProduction(() => build({
    mode: "production", root: SHELL, base: "./", configFile: false, logLevel: "warn", plugins: [react()],
    resolve: { dedupe: ["react", "react-dom"] },
    define: { "process.env.NODE_ENV": '"production"' },
    build: {
      write: false, target: "es2023", copyPublicDir: false, assetsInlineLimit: (file: string) => !file.endsWith(".webp") || file.includes("/art/foe/"),
      rollupOptions: { input: join(GAME, "client/handbook/site.tsx"), output: { format: "iife", entryFileNames: "wiki.js", assetFileNames: "pictures/[name]-[hash][extname]" } },
    },
  }));
  const code = made.output.map((o) => (o.type === "chunk" ? o.code : "")).join("\n").replaceAll("</script", "<\\/script");
  const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${BOOK.title} · ${TITLE}</title><link rel="icon" href="data:,"></head>
<body><div id="root"></div><script>${code}</script></body>
</html>
`;
  mkdirSync(out, { recursive: true });
  // A worker's file goes where the bundler puts it, which is not among the pictures.
  for (const o of made.output) if (o.type === "asset") { const file = join(out, o.fileName); mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, o.source); }
  const at = join(out, "index.html");
  writeFileSync(at, html);
  return at;
}

if (import.meta.main) {
  const i = process.argv.indexOf("--out");
  const at = await buildHandbook(i < 0 ? join(SHELL, "dist/viviston/wiki") : resolve(process.argv[i + 1] ?? "."));
  console.log(`wrote ${at}`);
}
