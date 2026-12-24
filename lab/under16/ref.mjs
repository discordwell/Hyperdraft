import { readFileSync } from 'node:fs';
const port=process.argv[2], base=`http://127.0.0.1:${port}`, ids=JSON.parse(readFileSync(`~/lab/under16/ids-${port}.json`));
for (const [g,id] of Object.entries(ids)) { const p=await (await fetch(`${base}/api/table/${id}?since=0`)).json(); const cards=Object.assign({},...p.steps.map(s=>s.board?.cards??{}));
  const by={}; for (const m of p.moves) { const k=`${m.kind} ${cards[m.source]?.name??m.source??'-'}`; (by[k]??=new Set()).add(m.why_not??'ok'); }
  console.log(`== ${g} ${p.turn} ${p.ask}`); for (const [k,v] of Object.entries(by)) console.log('  ',k,':',[...v].join(' | ').slice(0,200)); }
