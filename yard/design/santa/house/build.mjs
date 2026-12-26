// Writes index.html out of page.html, page.js and rules.mjs: one file, everything inside.
import { readFileSync, writeFileSync } from "node:fs";
const at = (f) => new URL(f, import.meta.url), read = (f) => readFileSync(at(f), "utf8");
const rules = read("rules.mjs").replace(/^export /gm, "");
const html = read("page.html").replace("/*JS*/", () => `(() => {\n${rules}\n${read("art.js")}\n${read("page.js")}\n})();`);
writeFileSync(at("index.html"), html);
console.log("index.html", Math.round(html.length / 1024) + " KB");
