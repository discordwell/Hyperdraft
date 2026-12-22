import { game } from "~/wt/contract/yard/games/pelagic/content/index.ts";
import { figureOf } from "~/wt/contract/yard/games/pelagic/skin/roster.ts"; import { subjectOf } from "~/wt/contract/yard/games/pelagic/skin/cast.ts";
import { homeOf } from "~/wt/contract/yard/games/pelagic/skin/figures.ts";
import { portrait, profile } from "~/wt/contract/yard/games/pelagic/skin/profile.ts";
import { svg, sea } from "~/wt/contract/yard/games/pelagic/skin/sea.ts";
import { writeFileSync } from "node:fs";
const out:string[]=[]; const by=new Map<string,string[]>();
for (const f of Object.values(game.content.enemies??(game.content as any).foes) as any[]) { const s=subjectOf(figureOf("foe",f.id)) as any; by.set(String(s?.id),[...(by.get(String(s?.id))??[]),f.id]); if(!s){ out.push(`<div>NONE ${f.id}</div>`); continue; }
 const act=homeOf(s.id); const art=svg({w:400,h:240} as never,400,240,sea(act as never,true).replace(/^/,"")+portrait(s.id,act as never,200,120,360,210,s.flip),"xMidYMid slice") as string;
 out.push(`<div><img src="data:image/svg+xml;base64,${Buffer.from(art.startsWith("data:")?decodeURIComponent(art.slice(art.indexOf(",")+1)):art).toString("base64")}" width=260 height=156><p>${f.name} (${f.id}) = ${s.id}</p></div>`); }
writeFileSync("foe.html",`<style>body{margin:4px;display:grid;grid-template-columns:repeat(6,265px);gap:4px;font:12px sans-serif}p{margin:0}</style>`+out.join(""));
console.log(out.length,[...by.entries()].filter(([,v])=>v.length>1).map(([k,v])=>k+": "+v.join("=")).join("; "));
