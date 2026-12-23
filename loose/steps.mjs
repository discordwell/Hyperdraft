const base='http://127.0.0.1:8631';const api=async(p,b)=>(await fetch(base+p,b?{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(b)}:undefined)).json();
let m=await api('/api/table',{game:'cats',deck:'Couch Empire',foe_deck:"Greg's Diary",level:'regular',seed:5});let all=[];
const take=(a)=>{for(const s of a.steps)if(s.n>=all.length)all.push(s);m=a};take(m);
for(let i=0;i<14&&!m.over;i++){for(let k=0;k<100&&m.turn!=='you'&&!m.over;k++){await new Promise(r=>setTimeout(r,60));take(await api(`/api/table/${m.id}?since=${all.length-1}&wait=1`))}
if(m.over)break;const p=m.moves.filter(x=>!x.why_not);take(await api(`/api/table/${m.id}/move`,{move:p[(i*7+3)%p.length].id,at:m.last}))}
for(const s of all){const t=s.board.trick;console.log(s.n,s.by,s.kind,s.label,'src',s.source,'pl',s.placement,'| trick',t&&JSON.stringify({by:t.by,lead:t.lead,ans:t.answer,cov:t.covered,bl:t.blanket,n:t.number,an:t.answer_number,w:t.winner}),'phase',s.board.phase);for(const b of s.beats)console.log('    beat',b.kind,JSON.stringify({...b,set:b.set&&Object.keys(b.set)}).slice(0,260))}
const f=all.find(s=>s.by==='foe'&&s.beats.length);console.log(JSON.stringify(f.beats[0]).slice(0,1500))
