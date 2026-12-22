// node s.mjs url step step...   steps: shot=name wait=ms click=css|css>>nth at=x,y drag=x1,y1,x2,y2 hover=x,y text=label dump=css dom key=K eval=js size=
import { open } from '~/tools/browse.mjs';
const [url, ...steps] = process.argv.slice(2);
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
const { context, page, shot, problems, close } = await open({ size: 'desk', delay: 60 });
if(existsSync('ls.json')) await context.addInitScript(o=>{try{if(!sessionStorage.getItem('seeded')){for(const k in o)localStorage.setItem(k,o[k]);sessionStorage.setItem('seeded','1');}}catch{}},JSON.parse(readFileSync('ls.json')));
await page.goto(url.startsWith('http')?url:'http://127.0.0.1:8141'+url); await page.waitForTimeout(3500);
for (const s of steps) { const i=s.indexOf('='); const k=i<0?s:s.slice(0,i), v=i<0?'':s.slice(i+1);
 try {
 if(k==='shot') await shot(v);
 else if(k==='wait') await page.waitForTimeout(+v);
 else if(k==='click') await page.locator(v).first().click({timeout:4000});
 else if(k==='text') await page.getByText(v,{exact:false}).first().click({timeout:4000});
 else if(k==='btn') await page.getByRole('button',{name:v}).first().click({timeout:4000});
 else if(k==='at'){const [x,y]=v.split(',').map(Number); await page.mouse.move(x,y); await page.waitForTimeout(150); await page.mouse.click(x,y);}
 else if(k==='hover'){const [x,y]=v.split(',').map(Number); await page.mouse.move(x,y,{steps:5}); await page.waitForTimeout(700);}
 else if(k==='drag'||k==='hold'){const [a,b,c,d]=v.split(',').map(Number); await page.mouse.move(a,b); await page.mouse.down(); await page.mouse.move((a+c)/2,(b+d)/2,{steps:8}); await page.mouse.move(c,d,{steps:8}); await page.waitForTimeout(500); if(k==='drag') await page.mouse.up();}
 else if(k==='up') await page.mouse.up();
 else if(k==='key') await page.keyboard.press(v);
 else if(k==='eval') console.log(JSON.stringify(await page.evaluate(v),null,0));
 else if(k==='tip') console.log('TIP',v,await page.evaluate(()=>[...document.querySelectorAll('[class*=tip],[class*=zoom],[class*=peek],[class*=big],[class*=detail]')].filter(e=>e.getBoundingClientRect().width).map(e=>e.innerText.replace(/\s+/g,' ')).filter((x,i,a)=>x&&a.indexOf(x)===i).join(' | ')));
 else if(k==='body') console.log(await page.evaluate(()=>document.body.innerText));
 else if(k==='dump') console.log((await page.evaluate((c)=>[...document.querySelectorAll(c)].filter(e=>e.getBoundingClientRect().width).map(e=>{const r=e.getBoundingClientRect();return `${e.tagName}.${String(e.className).slice(0,60)} [${Math.round(r.x+r.width/2)},${Math.round(r.y+r.height/2)} ${Math.round(r.width)}x${Math.round(r.height)}] ${(e.getAttribute('aria-label')||e.innerText||'').replace(/\s+/g,' ').slice(0,140)}`}),v||'button,[role=button]')).join('\n'));
 } catch(e){console.log('FAIL',s,String(e).slice(0,200));}
}
writeFileSync('ls.json',JSON.stringify(await page.evaluate(()=>({...localStorage}))));
console.log('URL',page.url()); console.log('PROBLEMS',await problems()); await close();
