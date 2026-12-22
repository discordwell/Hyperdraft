s.w=(ms)=>page.waitForTimeout(ms);
s.txt=()=>page.evaluate(()=>document.body.innerText);
s.film=async(pre,n,ms)=>{for(let i=0;i<n;i++){await s.w(ms);await shot(pre+i)}};
s.btn=async(rx)=>{const bs=page.getByRole('button',{name:rx});const n=await bs.count(); for(let i=n-1;i>=0;i--){if(await bs.nth(i).isVisible()&&await bs.nth(i).isEnabled()){await bs.nth(i).click({timeout:3000});return true}} s.L('no button',String(rx));return false};
s.btns=()=>page.evaluate(()=>[...document.querySelectorAll('button')].filter(b=>b.getBoundingClientRect().width).map(b=>(b.innerText.trim()||b.getAttribute('aria-label')||'?').replace(/\n/g,' ')+(b.disabled?'(off)':'')).join(' | '));
s.pos=(id)=>page.evaluate(id=>{const es=[...document.querySelectorAll('[data-thing]:not([data-ghost])')].filter(x=>x.dataset.thing===id);const e=es.find(x=>x.getBoundingClientRect().width);if(!e)return null;const r=e.getBoundingClientRect();const spots=[[.5,.5],[.3,.5],[.2,.4],[.15,.3],[.8,.5],[.5,.2],[.5,.8]].map(([a,b])=>[r.left+r.width*a,r.top+r.height*b]);return spots.find(([x,y])=>document.elementFromPoint(x,y)?.closest('[data-thing]')===e)||spots[0]},id);
s.full=()=>page.evaluate(async()=>{const id=location.pathname.split('/').pop(); return await (await fetch(`/api/table/${id}`)).json()});
s.st=async(from)=>{const log=s.L; const b=await s.full(); const B=b.steps.at(-1).board, C=B.cards; s.B=B;s.C=C;s.b=b;
 const n=(i)=>{const o=typeof i==='object'?i:{};const id=o.id||i;const c={...C[id],...o};return c.name?`${c.name}${c.power!==undefined?` ${c.power}/${c.toughness}`:''}${c.tapped?' (T)':''}${c.sick?' sick':''}${c.damage?` dmg${c.damage}`:''}${c.counters&&Object.keys(c.counters).length?JSON.stringify(c.counters):''}#${id.slice(-2)}`:String(id)};
 for(const w of ['foe','you']){const p=B[w]; log(`${w}: life ${p.life} hand ${p.hand_size} lib ${p.library} mana ${JSON.stringify(p.mana)} | CR ${p.creatures.map(n).join(', ')} | L ${p.lands.map(n).join(', ')} | O ${p.others.map(n).join(', ')} | GY ${p.graveyard.map(n).join(', ')} | EX ${p.exile.map(n).join(', ')}`)}
 log('hand: '+B.you.hand.map(n).join(', ')); log(`turn ${B.turn} ${B.active} ${B.step} whose=${b.turn} ask=${JSON.stringify(b.ask)} undo=${JSON.stringify(b.undo)} last=${b.last} over=${JSON.stringify(b.over)}`);
 if(B.stack?.length)log('stack '+JSON.stringify(B.stack).slice(0,500)); if(B.combat)log('combat '+JSON.stringify(B.combat).slice(0,900)); if(B.ask?.kind!=='main')log('bask '+JSON.stringify(B.ask).slice(0,900));
 log('moves: '+b.moves.filter(m=>m.kind!=='stop').map(m=>`${m.label}${m.why_not?' [NO: '+m.why_not+']':''}`).join(' ; '));
 log('btns: '+await s.btns());
 if(from===undefined)from=s.seen??-1; for(const x of b.steps.filter(x=>x.n>from)) log(` ${x.n} ${x.by} ${x.kind}: ${x.label} ${(x.beats||[]).map(q=>q.text||q.label||JSON.stringify(q)).join(' / ').slice(0,260)}`); s.seen=b.last; return b;};
s.id=(name)=>{const f=x=>typeof x==='object'?x.id:x;const a=[...s.B.you.hand,...s.B.you.creatures.map(f),...s.B.you.lands.map(f),...s.B.you.others.map(f),...s.B.foe.creatures.map(f),...s.B.foe.others.map(f)];return a.find(i=>i.endsWith(name)||s.C[i]?.name===name)};
s.drag=async(id,to,o={})=>{const p=Array.isArray(id)?id:await s.pos(id); if(!p){s.L('no pos '+id);return} const t=typeof to==='string'?await s.pos(to):to; await page.mouse.move(p[0],p[1]); await s.w(120); await page.mouse.down(); for(let i=1;i<=8;i++){await page.mouse.move(p[0]+(t[0]-p[0])*i/8,p[1]+(t[1]-p[1])*i/8);await s.w(25)} if(o.shot){await s.w(700);await shot(o.shot)} if(!o.hold)await page.mouse.up()};
s.play=async(name,to=[860,600],o)=>{await s.st0(); await s.drag(s.id(name),typeof to==='string'?s.id(to):to,o); await s.w(700)};
s.st0=async()=>{const L=s.L;s.L=()=>{};const k=s.seen;await s.st();s.seen=k;s.L=L};
// wait until it is mine and quiet
s.mine=async()=>{for(let i=0;i<200;i++){const a=await page.evaluate(()=>{const p=document.querySelector('.t-play');return p&&!p.hasAttribute('data-watching')}); const b=await page.evaluate(async()=>{const id=location.pathname.split('/').pop(); return await (await fetch(`/api/table/${id}?since=999999`)).json()}); if(b.over||(a&&b.turn==='you'))return; await s.w(200)} s.L('never mine')};
