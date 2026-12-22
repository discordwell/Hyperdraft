import { open } from '~/tools/browse.mjs';
const [id,x1,y1,x2,y2,name]=process.argv.slice(2);
const { page, shot, close } = await open({ size:'phone' });
await page.goto('http://127.0.0.1:8141/play/'+id); await page.waitForTimeout(3000);
await page.getByText('Next',{exact:true}).tap({timeout:4000}).then(()=>page.getByRole('button',{name:'Play',exact:true}).last().tap()).catch(()=>{}); await page.waitForTimeout(800);
const c=await page.context().newCDPSession(page); const T=(t,x,y)=>c.send('Input.dispatchTouchEvent',{type:t,touchPoints:t==='touchEnd'?[]:[{x:+x,y:+y}]});
await T('touchStart',x1,y1); for(let i=1;i<=12;i++){await T('touchMove',+x1+(x2-x1)*i/12,+y1+(y2-y1)*i/12);await page.waitForTimeout(25);} await page.waitForTimeout(900); await shot(name);
await T('touchMove',10,60); await page.waitForTimeout(300); await T('touchEnd'); await page.waitForTimeout(600); await shot(name+'b'); await close();
