await page2(); await open(20); const out=[];
const st=await find('.','.hs-trough[data-who=you] .hs-stone'), ha=await find('.','.t-hand [data-thing]'); out.push(st.map(s=>s.label+'@'+Math.round(s.x)+','+Math.round(s.y)).join('; '), ha.map(s=>s.label+'@'+Math.round(s.l)+','+Math.round(s.t)+' w'+Math.round(s.w)).join('; '));
let bad=0,n=0; for(const h of ha) for (const s of st){ await go(900,300,4); await wait(200); await go(h.x,h.y+20,8); await wait(400); await go(s.x,s.y,10); const at0=await under(s.x,s.y); await wait(250); const at1=await under(s.x,s.y); n++; if(at1!==s.label||at0!==s.label){bad++; out.push(`${h.label} -> ${s.label}: at once ${at0}, later ${at1}`)} }
out.push(bad+' of '+n); await sh('a1'); return out.join('\n')+'\n'+errs();
