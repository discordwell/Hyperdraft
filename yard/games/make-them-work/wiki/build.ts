// The wiki beside the game: `node games/make-them-work/wiki/build.ts --out DIR` writes DIR/entries.json (book.ts), which the wiki in the game
// is drawn from too, its pictures as DIR/pics/*.png (stills.ts), and DIR/index.html, the wiki on a page of its own
// (client/wiki-page.tsx). The game's build runs it with its own wiki/ (packages/shell/bin/build.ts `buildOwnWiki`).

import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { entries } from "./book.ts";
import { stills } from "./stills.ts";
import { TITLE } from "./terms.ts";

const asked = process.argv.indexOf("--out"), out = asked < 0 ? undefined : process.argv[asked + 1];
if (out === undefined) throw new Error("say where: --out DIR");
const dir = resolve(out), put = (name: string, what: string | Uint8Array): void => (mkdirSync(dirname(join(dir, name)), { recursive: true }), writeFileSync(join(dir, name), what));

const pictures = stills();
put("entries.json", `${JSON.stringify(entries(new Set(pictures.keys())))}\n`);
for (const [name, make] of pictures) put(`pics/${name}.png`, make());

/** The part of Vite's build that is used here. The bundler and React are the shell's. */
type Vite = { build(of: object): Promise<{ readonly output: readonly { readonly type: "chunk" | "asset"; readonly fileName: string; readonly isEntry?: boolean; readonly code?: string; readonly source?: string | Uint8Array }[] }> };
const shell = createRequire(join(import.meta.dirname, "../../../packages/shell/package.json")), from = async <T>(name: string): Promise<T> => (await import(pathToFileURL(shell.resolve(name)).href)) as T;
const [{ build }, { default: react }] = await Promise.all([from<Vite>("vite"), from<{ readonly default: () => object }>("@vitejs/plugin-react")]);
const { output } = await build({
  configFile: false, root: join(import.meta.dirname, "../../../packages/shell"), base: "./", logLevel: "error", plugins: [react()], define: { "process.env.NODE_ENV": '"production"' }, resolve: { dedupe: ["react", "react-dom"] },
  build: { write: false, target: "es2022", assetsInlineLimit: 0, rollupOptions: { input: join(import.meta.dirname, "../client/wiki-page.tsx") } },
});
for (const f of output) put(f.fileName, f.code ?? f.source!);
const script = output.find((f) => f.isEntry === true)!.fileName;
put("index.html", `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${TITLE} The wiki</title>
<base href="../">
<link rel="icon" href="icon-32.png">
<link rel="preload" href="wiki/entries.json" as="fetch" crossorigin>
<style>html, body { margin: 0; height: 100%; overflow: hidden; background: #2c2f35; color: #f2f2f2; font: 18px/1.4 "Helvetica Neue", Arial, sans-serif; } *, *::before, *::after { box-sizing: border-box; } #root { position: fixed; inset: 0; } #root > p { padding: 24px; }</style>
</head>
<body>
<div id="root"><p>Opening the wiki</p></div>
<noscript><p>The wiki needs a script to be read. The game does too.</p></noscript>
<script type="module" src="wiki/${script}"></script>
</body>
</html>
`);
