G.things=()=>page.evaluate(()=>[...document.querySelectorAll('[data-thing]')].map(e=>{const r=e.getBoundingClientRect();return [e.dataset.thing,e.className.toString().replace(/t-thing/,'').trim().slice(0,30),Math.round(r.left)+','+Math.round(r.top)+' '+Math.round(r.width)+'x'+Math.round(r.height),(e.getAttribute('aria-label')||'')+' / '+(e.innerText||'').replace(/\n/g,'|').slice(0,80)].join('  ')}));
G.c=async id=>page.evaluate(i=>{const e=[...document.querySelectorAll('[data-thing]:not([data-ghost])')].find(x=>x.dataset.thing===i);if(!e)return null;const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]},id);
G.drag=async(a,x,y,o={})=>{const p=Array.isArray(a)?a:await G.c(a);if(!p)throw Error('no '+a);if(typeof x==='string'){const q=await G.c(x);[x,y]=q}await page.mouse.move(p[0],p[1]);await wait(80);await page.mouse.down();for(let i=1;i<=14;i++){await page.mouse.move(p[0]+(x-p[0])*i/14,p[1]+(y-p[1])*i/14);await wait(16)}await wait(o.hold??900);if(o.shot)await shot(o.shot);if(!o.keep)await page.mouse.up();await wait(o.after??700)};
G.txt=async()=>(await page.innerText('.t-play')).replace(/\n+/g,' | ').slice(0,1800);
G.id=()=>page.url().split('/').pop();
G.st=()=>page.evaluate(async i=>{const p=await(await fetch('/api/table/'+i+'?since=0')).json();return p},G.id());
G.log=async(n=12)=>{const s=await G.st();return Object.keys(s).join(' ')+'\n'+(s.steps||s.log||[]).slice(-n).map(x=>JSON.stringify(x).slice(0,300)).join('\n')};
return 'ok'
