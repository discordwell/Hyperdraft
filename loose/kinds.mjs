const S='http://127.0.0.1:8941/api/table'
const ask=async(p,b)=>(await fetch(S+p,b&&{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)})).json()
let m=await ask('',{game:'scp',level:'regular',seed:3,deck:'graves',foe_deck:'nightshift'})
for(let i=0;i<14&&!m.over;i++){ while(m.turn==='foe'&&!m.over) m=await ask(`/${m.id}?since=${m.last-1}&wait=20`)
 const can=m.moves.filter(x=>!x.why_not); console.log(i, m.steps.at(-1)?.board.ask?.kind??'', can.map(x=>`${x.kind}:${x.label??x.id}`).slice(0,14).join(' | '))
 const mv=can.find(x=>x.kind==='keep')??can.find(x=>/run|break|open|take/.test(x.kind))??can.find(x=>x.kind==='go')??can[0]; m=await ask(`/${m.id}/move`,{move:mv.id,at:m.last}) }
