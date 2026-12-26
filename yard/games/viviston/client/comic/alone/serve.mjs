// The comic alone.   node serve.mjs [--port 5188]      serves it; with ?layout=1 in the address SAVE writes the page's file
//                    node serve.mjs --build DIR        builds it into DIR
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url)), shell = resolve(here, "../../../../../packages/shell"), pages = resolve(here, "../../../story/comic/pages"), args = process.argv.slice(2);
const option = (name, or) => { const i = args.indexOf(name); return i < 0 ? or : args[i + 1]; };
const vite = await import(pathToFileURL(join(dirname(createRequire(join(shell, "package.json")).resolve("vite/package.json")), "dist/node/index.js")).href);

/** Writes the numbers of a page's balloons over those in its file: the balloons stand there in the same order. */
function write({ page, lines }) {
  const file = join(pages, `${page.replace(/\W/g, "")}.ts`), was = readFileSync(file, "utf8");
  let i = 0;
  const now = was.replace(/\bat: \[[^\]]*\](, to: \[(?:\[[^\]]*\](?:, )?)*\])?(, wide: \d+)?/g, (had) => { const next = lines[i++] ?? had; return next; });
  if (i !== lines.length) return `The file has ${i} balloons, the page ${lines.length}: nothing written.`;
  writeFileSync(file, now);
  return "Saved.";
}
const config = {
  configFile: false, root: here, base: "./", logLevel: "warn",
  resolve: { alias: [{ find: /^(react|react-dom)(\/.*)?$/, replacement: `${shell}/node_modules/$1$2` }] },
  define: { "import.meta.env.VITE_YARD_RUNLOG": '"off"' },
  plugins: [{ name: "lay", configureServer: (server) => { server.middlewares.use("/__lay", (q, r) => { let body = ""; q.on("data", (d) => { body += d; }); q.on("end", () => { r.setHeader("content-type", "text/plain"); try { r.end(write(JSON.parse(body))); } catch (e) { r.end(`Not written: ${e.message}`); } }); }); } }],
};
const out = option("--build", null);
if (out !== null) await vite.build({ ...config, build: { outDir: resolve(out), emptyOutDir: true, target: "es2023", assetsInlineLimit: 0, rollupOptions: { input: [join(here, "index.html"), join(here, "chapters.html"), join(here, "saga.html")] } } });
else { const server = await vite.createServer({ ...config, server: { port: Number(option("--port", 5188)), host: "127.0.0.1", fs: { allow: [resolve(here, "../../../../..")] } } }); await server.listen(); server.printUrls(); console.log("serves the comic"); }
