import { game } from "~/wt/contract/yard/games/pelagic/content/index.ts";
import { cardOf } from "~/wt/contract/yard/games/pelagic/mechanics/fall/data.ts";
import { windowArt } from "~/wt/contract/yard/games/pelagic/skin/windows.ts";
import { svg } from "~/wt/contract/yard/games/pelagic/skin/sea.ts";
import { writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const kind = process.argv[2]!;
const out:string[]=[]; const seen=new Map<string,string[]>();
for (const id of Object.keys(game.content.cards)) { const d:any=cardOf(game,id as never); if(!d||d.kind!==kind) continue;
 const inner=windowArt(id,(d.colours??Object.keys(d.cost?.pips??{})) as never); const s=svg({w:400,h:200} as never,1600,800,inner) as string;
 const h=createHash("sha1").update(inner).digest("hex"); seen.set(h,[...(seen.get(h)??[]),id]);
 out.push(`<div><img src="data:image/svg+xml;base64,${Buffer.from(s.startsWith("data:")?decodeURIComponent(s.slice(s.indexOf(",")+1)):s).toString("base64")}" width=400 height=200><p>${(game.content.cards as any)[id].name}: ${id} ${s.length>>10}k</p></div>`); }
writeFileSync(process.argv[3]!,`<style>body{margin:4px;display:grid;grid-template-columns:repeat(4,400px);gap:6px;font:15px sans-serif}p{margin:0}</style>`+out.join(""));
console.log(out.length,"cards;",[...seen.values()].filter(x=>x.length>1).map(x=>x.join("=")).join("; "));
