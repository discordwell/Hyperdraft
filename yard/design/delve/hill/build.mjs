// Writes index.html out of page.html and page.js and all they import: one file, everything inside, no network.
//   node build.mjs [out.html]
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url)), shell = createRequire(join(here, "../../../packages/shell/package.json"));
const { build } = await import(shell.resolve("vite"));

// The game's inks stand in a file that also has its pages' frames, so what those import is left out here.
const EMPTY = "\0nothing";
const leftOut = { name: "left-out", enforce: "pre", resolveId: (id) => (/^react|typefaces|\/reads\.ts$/.test(id) ? EMPTY : null), load: (id) => (id === EMPTY ? "export const FAMILIES = {}, loadType = null, readsAt = null, jsx = null, jsxs = null, Fragment = null, useState = null; export default {};" : null) };

const made = await build({
  root: here, configFile: false, logLevel: "warn", plugins: [leftOut],
  build: { write: false, minify: true, target: "es2022", rollupOptions: { input: join(here, "page.js"), output: { format: "iife" } } },
});
const js = [made].flat()[0].output.find((o) => o.type === "chunk").code.replaceAll("</script", "<\\/script");
const FONTS = "../../../games/delve/client/fonts/", face = (family, file, weight) => `@font-face { font-family: "${family}"; font-weight: ${weight}; src: url(data:font/woff2;base64,${readFileSync(join(here, FONTS, file)).toString("base64")}) format("woff2"); }`;
const fonts = [face("Delve Names", "delve-names.woff2", "100 900"), face("Delve Words", "delve-words.woff2", "100 640"), face("Delve Words", "delve-strong.woff2", "650 900")].join("\n");
const html = readFileSync(join(here, "page.html"), "utf8").replace("/*FONTS*/", () => fonts).replace("/*JS*/", () => js), out = process.argv[2] ?? join(here, "index.html");
writeFileSync(out, html);
console.log(out, `${Math.round(html.length / 1024)} KB`);
