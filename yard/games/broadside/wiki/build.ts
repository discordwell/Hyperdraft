// The handbook as one file beside the game: `node games/broadside/wiki/build.ts [--out DIR]` writes DIR/index.html, by
// default into the wiki folder of the client's last build, where the shell's build has put ask.json.

import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { TITLE } from "../content/names.ts";
import { BOOK_WORDS } from "./words.ts";

const GAME = resolve(import.meta.dirname, "..");
const SHELL = resolve(GAME, "../../packages/shell");

/** What is used of the shell's own bundler, which this folder has no copy of. */
type Bundler = { build(config: object): Promise<{ readonly output: readonly { readonly type: string; readonly code?: string }[] }[]> };
const from = async <T>(name: string): Promise<T> => (await import(pathToFileURL(createRequire(join(SHELL, "package.json")).resolve(name)).href)) as T;

export async function buildHandbook(out: string): Promise<string> {
  const { build } = await from<Bundler>("vite");
  const { default: react } = await from<{ readonly default: () => object }>("@vitejs/plugin-react");
  const made = await build({
    root: SHELL, configFile: false, logLevel: "warn", plugins: [react()],
    resolve: { dedupe: ["react", "react-dom"] },
    define: { "process.env.NODE_ENV": '"production"' },
    build: { write: false, target: "es2023", assetsInlineLimit: () => true, lib: { entry: join(GAME, "client/handbook/site.tsx"), formats: ["iife"], name: "handbook" } },
  });
  const code = made.flatMap((m) => m.output).map((o) => o.code ?? "").join("\n").replaceAll("</script", "<\\/script");
  const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${BOOK_WORDS.title} · ${TITLE}</title><link rel="icon" href="data:,"></head>
<body><div id="root"></div><script>${code}</script></body>
</html>
`;
  mkdirSync(out, { recursive: true });
  const at = join(out, "index.html");
  writeFileSync(at, html);
  return at;
}

if (import.meta.main) {
  const i = process.argv.indexOf("--out");
  const at = await buildHandbook(i < 0 ? join(SHELL, "dist/broadside/wiki") : resolve(process.argv[i + 1] ?? "."));
  console.log(`wrote ${at}`);
}
