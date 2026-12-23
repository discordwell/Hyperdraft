import { readdirSync, readFileSync } from 'node:fs'
const L=/attack|strike|fight/i, d='/tmp/pace/m/', out={}
for (const f of readdirSync(d)) { let m; try { m=JSON.parse(readFileSync(d+f)) } catch { continue }
  const g=f.split('-')[0]; const steps=m.steps ?? m.page?.steps ?? (Array.isArray(m)?m:[]); 
  for (const s of steps) { const b=(s.beats??[]).map(x=>x.kind??x.what??x.is); const o=out[g]??={};
    if (L.test(s.kind)) { const k=`step ${s.kind}${s.beats?.length?' +beats':''} src:${s.source?1:0} tg:${s.targets?.length}`; o[k]=(o[k]??0)+1 }
    for (const x of new Set(b)) if (L.test(x)) { const k='beat '+x; o[k]=(o[k]??0)+1 } } }
console.log(JSON.stringify(out,null,1))
