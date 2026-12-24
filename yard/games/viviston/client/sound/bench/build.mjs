// node build.mjs: the bench, one file with everything in it, to ../bench.html. node build.mjs look.ts <out.html>: the ears.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const pnpm = join(here, "../../../../../node_modules/.pnpm");
const { rolldown } = await import(join(pnpm, readdirSync(pnpm).find((d) => d.startsWith("rolldown@")), "node_modules/rolldown/dist/index.mjs"));
const [entry = "page.ts", out = "../bench.html"] = process.argv.slice(2);
// No worker in one file: the records are made on the page, a little at a time (press.ts).
const bundle = await rolldown({ input: join(here, entry), logLevel: "warn", transform: { define: { "import.meta": "{}" } } });
const { output } = await bundle.generate({ format: "iife", codeSplitting: false, minify: entry === "page.ts" });
const js = output[0].code.replaceAll("</script", "<\\/script");
const file = resolve(here, out);
writeFileSync(file, `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>HOLD FAST: the sound</title></head><body><script>${js}</script></body></html>\n`);
console.log(file, Math.round(readFileSync(file).length / 1024), "KB");
