// node build.mjs <folder with the pictures> : writes index.html, one file that opens by itself. The folder holds sky/, ship/,
// who/ and part/ as webp, and font/ as woff2.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PARTS, SHIPS, WHO } from "./content.mjs";
const from = process.argv[2];
if (!from) throw new Error("Which folder are the pictures in?");
const read = (f) => readFileSync(new URL(f, import.meta.url), "utf8");
const inline = (f, type) => (existsSync(join(from, f)) ? `data:${type};base64,${readFileSync(join(from, f)).toString("base64")}` : null);
const webp = (f) => inline(`${f}.webp`, "image/webp");
const missing = [];
const need = (f) => { const x = webp(f); if (x === null) missing.push(f); return x; };
const data = {
  skies: Object.fromEntries(["act1", "act2", "act3"].map((a) => [a, need(`sky/${a}`)])),
  ships: SHIPS.map((s) => ({ ...s, picture: need(`ship/${s.id}`), other: webp(`ship/${s.id}-other`) })),
  who: WHO.map((w) => ({ ...w, picture: need(`who/${w.id}`) })),
  parts: PARTS.map((p) => ({ ...p, picture: need(`part/${p.id}`) })),
  fight: webp("sky/fight"),
};
const fonts = [["Spectral", 400, "normal"], ["Spectral", 400, "italic"], ["Spectral", 600, "normal"], ["Barlow", 400, "normal"], ["Barlow", 600, "normal"]]
  .map(([n, w, s]) => `@font-face{font-family:"${n}";font-weight:${w};font-style:${s};src:url(${inline(`font/${n.toLowerCase()}-latin-${w}-${s}.woff2`, "font/woff2")}) format("woff2")}`).join("\n");
const out = read("page.html").replace("/*FONTS*/", () => fonts).replace("/*DATA*/", () => JSON.stringify(data)).replace("/*CODE*/", () => read("page.js"));
writeFileSync(new URL("index.html", import.meta.url), out);
console.log(`${Math.round(out.length / 1000)} KB${missing.length ? `, missing: ${missing.join(" ")}` : ""}`);
