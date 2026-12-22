import { createRequire } from 'node:module';
const { chromium } = createRequire('~/tools/')('playwright');
const b=await chromium.launch({args:['--mute-audio','--disable-gpu']}); const c=await b.newContext({viewport:{width:1728,height:934}}); const p=await c.newPage(); p.on('worker',w=>console.log('worker',w.url()));
await p.addInitScript(()=>{const by=window.__by={}; const hit=(k,n=1)=>{by[k]=(by[k]||0)+n};
 const wrap=(o,m,k,f)=>{const q=o?.[m]; if(!q)return; o[m]=function(...a){hit(k);f&&f(a,this);return q.apply(this,a)}};
 wrap(document,'createElement','createElement'); const ce=document.createElement; document.createElement=function(t,...r){if(t==='canvas'){hit('canvas els');window.__st=window.__st||{};const s=new Error().stack.split('\n').slice(2,5).join(' < ').replace(/http:\/\/127.0.0.1:8411\/assets\//g,'');window.__st[s]=(window.__st[s]||0)+1} return ce.call(this,t,...r)};
 const D=CanvasRenderingContext2D.prototype; for(const m of ['drawImage','putImageData','fillRect','fill','stroke','createPattern'])wrap(D,m,m); wrap(D,'getImageData','getImageData',a=>hit('getImageData px',a[2]*a[3])); wrap(D,'createImageData','createImageData');
 if(window.OffscreenCanvas){const O=OffscreenCanvas;window.OffscreenCanvas=function(w,h){hit('Offscreen');hit('Offscreen px',w*h);return new O(w,h)};wrap(OffscreenCanvasRenderingContext2D.prototype,'drawImage','o.drawImage');wrap(OffscreenCanvasRenderingContext2D.prototype,'getImageData','o.getImageData');wrap(OffscreenCanvasRenderingContext2D.prototype,'putImageData','o.putImageData');wrap(OffscreenCanvasRenderingContext2D.prototype,'fillRect','o.fillRect')}
 wrap(HTMLCanvasElement.prototype,'toBlob','toBlob');wrap(HTMLCanvasElement.prototype,'toDataURL','toDataURL');wrap(window,'createImageBitmap','createImageBitmap');wrap(URL,'createObjectURL','createObjectURL');wrap(window,'setTimeout','setTimeout');wrap(window,'requestAnimationFrame','rAF');wrap(window,'fetch','fetch');wrap(window,'requestIdleCallback','rIC');
});
await p.goto(process.argv[2]); await p.waitForTimeout(3000); await p.keyboard.press('Escape');
let was={}; for(let i=0;i<8;i++){await p.waitForTimeout(5000); const n=await p.evaluate(()=>window.__by); console.log(i,Object.entries(n).filter(([k,v])=>v!==was[k]).map(([k,v])=>`${k}+${v-(was[k]||0)}`).join(' ')); was=n}
console.log(JSON.stringify(await p.evaluate(()=>window.__st),null,1)); await b.close();
