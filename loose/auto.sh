cd ~/lab/critic14/c
for r in 7 8 9 10 11 12; do
 ./d <<< "const s=await api(-1); const b=s.steps.at(-1).board; if(s.result) return 'over '+JSON.stringify(s.result); const ids=b.you.hand.map(i=>i.id??i).filter(Boolean); const best=ids.find(i=>b.marks?.[i]?.wins===true)??ids[0]; await shot('p-r$r-a'); const r1=await drag(best,[268,455]); await wait(500); const m=await mine(60000); await wait(600); await shot('p-r$r-b'); return 'round '+b.turn+' '+(b.trick?.lead?'answer ':'lead ')+best+' '+r1+' '+m.ms+' last '+(await api()).last+' '+(await buttons()).split('\n').slice(5).join(' / ')+' '+(problems()+'')"
done
