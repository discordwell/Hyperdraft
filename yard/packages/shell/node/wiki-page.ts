// Builds a game's wiki on a page of its own (src/wiki/own-page.tsx): the files that lie in `wiki/` beside the game, by their names there.
// A game's `wiki/build.ts` calls it and writes them; its entries and its pictures it writes itself.

import react from "@vitejs/plugin-react";
import { build } from "vite";

export type WikiPage = {
  /** The module that calls `openWiki`. */
  readonly entry: string;
  /** What stands on the browser's tab. */
  readonly title: string;
  /** What is seen until the wiki is there: the colour of its ground, and of the words on it. */
  readonly ground: string;
  readonly ink: string;
};

export async function wikiPage(of: WikiPage): Promise<ReadonlyMap<string, string | Uint8Array>> {
  const made = await build({
    configFile: false, root: import.meta.dirname, base: "./", logLevel: "error", plugins: [react()], define: { "process.env.NODE_ENV": '"production"' }, resolve: { dedupe: ["react", "react-dom"] },
    build: { write: false, target: "es2022", assetsInlineLimit: 0, rollupOptions: { input: of.entry } },
  });
  if (!("output" in made)) throw new Error("the wiki's page was built more than once, or is watched");
  const files = new Map<string, string | Uint8Array>(made.output.map((f) => [f.fileName, f.type === "chunk" ? f.code : f.source]));
  const script = made.output.find((f) => f.type === "chunk" && f.isEntry)!.fileName;
  return files.set("index.html", `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${of.title}</title>
<base href="../">
<link rel="icon" href="icon-32.png">
<link rel="preload" href="wiki/entries.json" as="fetch" crossorigin>
<style>html, body { margin: 0; height: 100%; overflow: hidden; background: ${of.ground}; color: ${of.ink}; font: 18px/1.4 "Helvetica Neue", Arial, sans-serif; } *, *::before, *::after { box-sizing: border-box; } #root { position: fixed; inset: 0; } #root > p { padding: 24px; }</style>
</head>
<body>
<div id="root"><p>Opening the wiki</p></div>
<noscript><p>The wiki needs a script to be read. The game does too.</p></noscript>
<script type="module" src="wiki/${script}"></script>
</body>
</html>
`);
}
