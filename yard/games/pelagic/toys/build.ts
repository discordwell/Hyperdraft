// Builds a toy into one file that asks nothing of anybody: `node games/pelagic/toys/build.ts ink` (from yard/) reads
// toys/ink/main.tsx and writes toys/ink/index.html, its script, styles and drawings inside it. Bundled in memory by the
// shell's own Vite, as skin/render.ts is.
import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { build } from "../../../packages/shell/node_modules/vite/dist/node/index.js";

const shell = resolve(import.meta.dirname, "../../../packages/shell");

/** A toy with a `figures.ts` of its own has it stand in for the skin's: animals that are drawn already and not yet on this branch. */
function figuresOf(name: string) {
  const own = join(import.meta.dirname, name, "figures.ts");
  const skins = resolve(import.meta.dirname, "../skin/figures.ts");
  return {
    name: "toy-figures",
    enforce: "pre" as const,
    resolveId: (source: string, from: string | undefined): string | null => (from !== undefined && from !== own && source.endsWith("/figures.ts") && resolve(dirname(from), source) === skins && existsSync(own) ? own : null),
  };
}

/** The toy's page, whole. */
export async function pageOf(name: string, minify = true): Promise<string> {
  const built = await build({
    root: shell,
    configFile: false,
    publicDir: false,
    logLevel: "error",
    plugins: [figuresOf(name)],
    define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false" },
    resolve: { alias: { three: join(shell, "node_modules/three"), react: join(shell, "node_modules/react"), "react-dom": join(shell, "node_modules/react-dom") } },
    build: { write: false, target: "es2022", minify: minify ? "oxc" : false, lib: { entry: join(import.meta.dirname, name, "main.tsx"), name: "Toy", formats: ["iife"] } },
  });
  const out = (Array.isArray(built) ? built[0] : built) as { readonly output: readonly { readonly type: string; readonly code?: string; readonly fileName: string; readonly source?: string | Uint8Array }[] };
  const code = out.output.find((x) => x.type === "chunk")?.code;
  if (code === undefined) throw new Error(`no script for the toy ${name}`);
  const extra = out.output.filter((x) => x.type !== "chunk");
  if (extra.length > 0) throw new Error(`the toy ${name} leaves files beside its page: ${extra.map((x) => x.fileName).join(", ")}`);
  // A script inside a page ends at the first `</script`, wherever it stands.
  const safe = code.replaceAll("</script", "<\\/script").replaceAll("<!--", "<\\!--");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Pelagic</title>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, user-scalable=no">
<meta name="mobile-web-app-capable" content="yes">
<link rel="icon" href="data:,">
<style>html,body{margin:0;height:100%;overflow:hidden;background:#1f4a3a;overscroll-behavior:none}#toy{position:fixed;inset:0;overflow:hidden}</style>
</head>
<body>
<div id="toy"></div>
<script>${safe}</script>
</body>
</html>
`;
}

if (import.meta.main) {
  const names = process.argv.slice(2);
  if (names.length === 0) throw new Error("name a toy: node games/pelagic/toys/build.ts ink");
  for (const name of names) {
    const page = await pageOf(name);
    const file = join(import.meta.dirname, name, "index.html");
    await mkdir(join(import.meta.dirname, name), { recursive: true });
    await writeFile(file, page);
    console.log(`${file} ${(page.length / 1e6).toFixed(2)} MB`);
  }
}
