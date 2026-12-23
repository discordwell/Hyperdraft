import { readdirSync, readFileSync } from 'node:fs'
const d='/tmp/pace/m/', out={}
for (const f of readdirSync(d)) { const g=f.split('-')[0]; if (out[g]) continue; const m=JSON.parse(readFileSync(d+f)); const steps=m.steps; const b=steps[Math.min(30,steps.length-1)].board
 const cs=Object.values(b.cards).filter(c=>c.name); out[g]={you:Object.keys(b.you).join(','), card:JSON.stringify(cs.find(c=>c.cost!==undefined||c.level||c.power)??cs[0])?.slice(0,420)} }
for (const [g,o] of Object.entries(out)) console.log(g,'\n  ',o.you,'\n  ',o.card)
