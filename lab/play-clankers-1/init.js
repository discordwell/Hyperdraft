v.drag=async(x,y,X,Y,hold=500,name)=>{await page.mouse.move(x,y,{steps:4});await sleep(100);await page.mouse.down();await page.mouse.move((x+X)/2,(y+Y)/2,{steps:8});await page.mouse.move(X,Y,{steps:8});await sleep(hold);if(name)await shot(name);await page.mouse.up()}
v.hand=()=>page.evaluate(()=>[...document.querySelectorAll('.t-hand-card')].map(b=>{const r=b.getBoundingClientRect();return [b.getAttribute('aria-label'),Math.round(r.x+r.width/2),Math.round(r.y+r.height/2)].join('|')}))
v.all=()=>page.evaluate(()=>[...document.querySelectorAll('.t-thing')].map(b=>{const r=b.getBoundingClientRect();return [b.getAttribute('aria-label'),b.className.toString().replace(/t-thing|clk-/g,'').trim().slice(0,30),Math.round(r.x+r.width/2),Math.round(r.y+r.height/2),b.innerText.replace(/\s+/g,' ')].join('|')}))
v.t=()=>page.innerText('body')
v.read=async(x,y)=>{await page.mouse.move(x,y,{steps:4}); await sleep(1000); return page.evaluate(()=>[...document.querySelectorAll('.t-inspect,[role=tooltip]')].map(e=>e.innerText).join('\n'))}
v.r=async(x,y)=>{await page.mouse.move(864,350);await sleep(200);return (await v.read(x,y)).replace(/\n+/g,' / ')}
v.pos=(n)=>page.evaluate(n=>[...document.querySelectorAll('.t-thing')].filter(b=>(b.getAttribute('aria-label')||'').startsWith(n)).map(b=>{const r=b.getBoundingClientRect();return [Math.round(r.x+r.width/2),Math.round(r.y+r.height/2)]}),n)
v.play=async(a,b,name,ia=0,ib=0,hold=900)=>{const p=(await v.pos(a))[ia],q=typeof b==='string'?(await v.pos(b))[ib]:b; if(!p||!q)return 'missing '+a+' '+b; await v.drag(p[0],p[1],q[0],q[1],hold,name);await sleep(1700);return (await v.t()).split('\n').slice(2).join(' ')}
v.log=async()=>{await page.click('[aria-label="What happened"]',{timeout:3000}); await sleep(500); const a=(await v.t()).split('What happened')[1]; await page.keyboard.press('Escape'); await sleep(300); return a}
v.last=async(k=8)=>(await v.log()).split('\n').slice(-k)
v.over=async()=>/Again on|Other decks/.test(await v.t())
v.end=async(n,max=25000)=>{const out=[];await page.click('.t-end');let t0=Date.now(),last='',i=0;await sleep(150);while(Date.now()-t0<max){const T=await v.t();const s=T.split('\n').slice(0,3).join(' / ');if(s!==last){last=s;out.push([Date.now()-t0,s,i].join(' | '));await shot(n+'_'+i);i++}
 if(/Again on|Other decks/.test(T)){out.push('OVER');break}
 if((/Your turn/.test(s)||/block|in the way|through/i.test(await page.locator('.t-end').innerText().catch(()=>'')))&&Date.now()-t0>1200){await sleep(900);break} await sleep(120)} await shot(n+'_z'); return out}
v.go=async(n,k=14,d=220)=>{await page.click('.t-end'); const o=[];let l='';for(let i=0;i<k;i++){await sleep(d);await shot(n+'_'+i); const s=(await v.t()).split('\n').slice(0,3).join('/'); if(s!==l){o.push(i+' '+s);l=s}} await sleep(1000); await shot(n+'z');return o}
v.attack=async(n,name,i=0)=>{const p=(await v.pos(n))[i]; await v.drag(p[0],p[1],450,420,700,name);await sleep(900)}
return 'ok'
