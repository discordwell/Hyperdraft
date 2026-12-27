// svg.mjs FILE.html OUT.png W H: a drawing of ours on clear ground
import { createRequire } from "node:module"; import { resolve } from "node:path";
const pw = createRequire("HERE/look/yard/packages/shell/package.json")("@playwright/test"), [file, out, w, h] = process.argv.slice(2);
const b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: +w, height: +h } }); await p.goto("file://" + resolve(file)); await p.screenshot({ path: out, omitBackground: true }); await b.close();
