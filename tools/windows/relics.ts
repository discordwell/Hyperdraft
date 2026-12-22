import { game } from "~/wt/contract/yard/games/pelagic/content/index.ts";
import { treasure } from "~/wt/contract/yard/games/pelagic/skin/treasures.ts";
import { svg } from "~/wt/contract/yard/games/pelagic/skin/sea.ts";
import { writeFileSync } from "node:fs"; import { createHash } from "node:crypto";
const out:string[]=[]; const seen=new Map<string,string[]>();
for (const id of Object.keys(game.content.relics)) { const inner=treasure(id as never); const s=svg({w:120,h:120} as never,100,100,inner,"xMidYMid meet") as string;
 const h=createHash("sha1").update(inner).digest("hex"); seen.set(h,[...(seen.get(h)??[]),id]);
 out.push(`<div><img src="data:image/svg+xml;base64,${Buffer.from(s.startsWith("data:")?decodeURIComponent(s.slice(s.indexOf(",")+1)):s).toString("base64")}" width=120 height=120><p>${(game.content.relics as any)[id].name}</p></div>`); }
writeFileSync("relic.html",`<style>body{margin:4px;background:#17332f;color:#fff;display:grid;grid-template-columns:repeat(12,130px);gap:6px;font:12px sans-serif}p{margin:0}</style>`+out.join(""));
console.log(out.length,[...seen.values()].filter(x=>x.length>1).map(x=>x.join("=")).join("; "));
