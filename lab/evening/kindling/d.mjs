import { open } from '~/tools/browse.mjs';
const { page, shot, close } = await open({ size: 'desk' });
await page.goto('http://127.0.0.1:8141/draft/kindling'); await page.waitForTimeout(2500);
await page.getByText('Regular',{exact:true}).click(); await page.locator('.t-start').click(); await page.waitForTimeout(4500); console.log(page.url());
await page.getByText('Next',{exact:true}).click({timeout:4000}).then(()=>page.getByRole('button',{name:'Play',exact:true}).last().click()).catch(()=>{}); await page.waitForTimeout(600);
const drag=async(a,b,c,d)=>{await page.mouse.move(a,b);await page.mouse.down();await page.mouse.move(c,d,{steps:12});await page.waitForTimeout(400);await page.mouse.up();await page.waitForTimeout(2500);};
const txt=async(l)=>console.log(l,(await page.evaluate(()=>document.body.innerText.replace(/\n+/g,' / '))).slice(0,900));
const spots=async()=>page.evaluate(()=>[...document.querySelectorAll('[aria-label*=", missing"],[aria-label*="Your hand"] [aria-label]')].map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.x+r.width/2),Math.round(r.y+r.height/2),e.getAttribute('aria-label')]}));
for(const x of [600,730,860,990,1120]){ await drag(x,834,622,640); if(!(await page.getByText('Who begins in front?').count()))break; }
await page.waitForTimeout(2500); console.log(JSON.stringify(await spots())); await shot('D0');
await page.mouse.move(752,330); await page.waitForTimeout(1200); await shot('D1'); await txt('hover shadow of front');
await page.mouse.click(752,330,{button:'right'}); await page.waitForTimeout(1000); await shot('D2'); await txt('right click shadow of front'); await page.keyboard.press('Escape');
for(const x of [600,730,860,990,1120]){ await drag(x,834,75,690); if(await page.locator('[aria-label]').evaluateAll(es=>es.some(e=>{const r=e.getBoundingClientRect();return Math.abs(r.x+r.width/2-75)<12&&Math.abs(r.y+r.height/2-635)<14}))) break; }
await page.mouse.move(75,640); await page.waitForTimeout(900); await page.mouse.click(75,640); await page.waitForTimeout(700); await shot('D3');
await page.mouse.move(752,330,{steps:8}); await page.waitForTimeout(1200); await shot('D4'); await txt('hover shadow of chosen bench');
await page.mouse.click(752,330,{button:'right'}); await page.waitForTimeout(1000); await shot('D5'); await txt('right click shadow of chosen bench'); await close();
