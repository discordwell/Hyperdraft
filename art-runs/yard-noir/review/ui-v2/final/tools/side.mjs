// Today's photographed moment beside this design's, with the word count of each.
import { writeFileSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";
const here = dirname(fileURLToPath(import.meta.url)), out = resolve(here, ".."), repo = resolve(out, "../../../../..");
const { chromium } = createRequire(join(repo, "yard/packages/client/package.json"))("@playwright/test");
const words = JSON.parse(readFileSync(join(out, "words.json"), "utf8"))["1-same-moment"];
const today = "../../../../../yard/packages/client/shots/skin-b/B-encounter-1440x900.png";
writeFileSync(join(out, "1-side-by-side.html"), `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="tools/screen.css"><style>
body{background:#1D1A19;display:flex;gap:20px;padding:16px 20px} figure{display:flex;flex-direction:column;gap:8px}
figcaption{font:400 30px "League Gothic";color:#F3ECDA;letter-spacing:.03em} figcaption b{color:#F2D03C;font-weight:400}
img{width:1420px;height:auto;display:block;border:1px solid #3E5268}</style></head><body>
<figure><figcaption>TODAY · <b>87 WORDS</b></figcaption><img src="${today}"></figure>
<figure><figcaption>THIS DESIGN · <b>${words.total} WORDS</b></figcaption><img src="1-same-moment-1440x900.png"></figure>
<script>document.body.dataset.ready=1</script></body></html>`);
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 2900, height: 954 } });
await p.goto(pathToFileURL(join(out, "1-side-by-side.html")).href);
await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200);
await p.screenshot({ path: join(out, "1-side-by-side.png") });
await b.close();
