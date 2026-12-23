const lines=[];
for (const [w,h,pw] of [[390,800,46],[360,596,34]]) { const {cost,pos}=run(w,h,pw); lines.push(`== ${w}`);
 for (const who of ['foe','you']) for (const n of [0,1,2]) for (const [k,now] of [['1',[13,.62]],['2',[13,.62]],['3h',[17,.5]],['5h2',[13,.6]]]) {
  const row=pos[k]; const c0=cost(who,n,now[0],now[1],0,row); const all=[]; for (let x=7;x<=20;x++) for (let v=.4;v<=1.051;v+=.05) for (const r of [0,8,14]) { const [c,s]=cost(who,n,x,v,r,row); all.push([c,x,+v.toFixed(2),r,s]); } all.sort((a,b)=>a[0]-b[0]);
  lines.push(`${who} lane${n} ${k}: now ${c0[0].toFixed()} ${JSON.stringify(Object.fromEntries(Object.entries(c0[1]).map(([a,b])=>[a,Math.round(b)]).filter(e=>e[1])))} best ${all.slice(0,4).map(a=>`${a[0].toFixed()}@x${a[1]} v${a[2]} r${a[3]}`).join(' | ')}`); } }
return lines.join('\n');
