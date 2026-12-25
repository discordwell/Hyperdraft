const o=[]; 
for(let k=0;k<3;k++){ await page.goto(BASE+'/draft/clankers'); await wait(3500);
await page.evaluate(()=>{const z=()=>Math.round(performance.now()-window.__t0);window.__m=[];addEventListener('pointerdown',()=>{window.__t0=performance.now()},{once:true,capture:true});
let was='';const f=()=>{if(window.__t0){const s=[...document.querySelectorAll('[data-arriving]')].map(e=>e.className.toString().slice(0,20)+'='+e.dataset.arriving).join('&')+'|'+[...document.images].filter(i=>!i.complete).length+' img open';if(s!==was){was=s;window.__m.push(z()+' '+s)}}if(!window.__t0||z()<5000)setTimeout(f,15)};f();
const d=HTMLImageElement.prototype.decode;HTMLImageElement.prototype.decode=function(){const a=z();const p=d.call(this);p.then(()=>{const t=z()-a;if(t>150)window.__m.push('decode '+(this.src||'').split('/').pop().slice(0,24)+' '+a+'+'+t)});return p}});
await button('^ ?Hard$'); await wait(6500); o.push((await page.evaluate(()=>window.__m)).join('\n   '))}
return o.join('\n--\n')
