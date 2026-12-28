// One file of these tools as one file for plain Node, the page's .tsx in it: node games/pelagic/tools/bundle.mjs ENTRY OUT.mjs, from yard/.
// The page's own module imports pictures and .tsx, which Node does not read by itself.
import { cpSync } from "node:fs";
import { createRequire } from "node:module";
import { basename, dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const yard = process.cwd(), shell = join(yard, "packages/shell"), [entry, out] = process.argv.slice(2).map((p) => resolve(p));
const { build } = await import(pathToFileURL(createRequire(join(shell, "package.json")).resolve("vite")).href.replace(/index\.cjs$/, "dist/node/index.js"));
await build({
  root: shell, configFile: false, logLevel: "warn", define: { "import.meta.env": "({})" },
  resolve: { alias: [{ find: /^(react|react-dom|three)(\/.*)?$/, replacement: `${shell}/node_modules/$1$2` }] },
  build: { ssr: entry, outDir: dirname(out), emptyOutDir: false, minify: false, target: "node24", rollupOptions: { output: { entryFileNames: basename(out), format: "es", codeSplitting: false } } },
  ssr: { noExternal: true },
});
// The player reads its table beside itself.
cpSync(join(yard, "packages/sim/policy"), join(dirname(out), "../policy"), { recursive: true });
