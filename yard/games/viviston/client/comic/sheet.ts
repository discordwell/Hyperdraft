// Pages as they are drawn, side by side in one file, for looking at them without the game:
//   node client/comic/sheet.ts OUT.html [page ids]
import { readFileSync, writeFileSync } from "node:fs";
import { INTRO as FIRST } from "../../story/comic/intro.ts";
import { PAGE_6A } from "../../story/comic/pages/6a.ts";
import { FACE, drawn } from "./draw.ts";
import { odd } from "./odd.ts";
import { stand } from "./stand/pictures.ts";

const INTRO = [...FIRST, PAGE_6A];
const [out = "sheet.html", ...ids] = process.argv.slice(2), font = readFileSync(new URL("./letters.woff2", import.meta.url)).toString("base64");
writeFileSync(out, `<!doctype html><meta charset="utf-8"><style>@font-face{font-family:"${FACE}";src:url(data:font/woff2;base64,${font})}body{margin:0;background:#4a5560;display:flex;flex-wrap:wrap;gap:16px;padding:16px;box-sizing:border-box}svg{display:block}body>svg{width:var(--w,700px);height:auto}</style>${INTRO.filter((p) => ids.length === 0 || ids.includes(p.id)).map((p) => drawn(p, { art: stand })).join("")}`);
for (const p of INTRO) for (const line of odd(p)) console.log(`${p.id}: ${line}`);
