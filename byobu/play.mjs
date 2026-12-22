import { open } from '~/tools/browse.mjs'
const U='file://$LEAD/looks/pokemon/opus/index.html'
const { page, shot, problems, close } = await open({ size:'desk', delay:0, dir:'/tmp/byobu/play' })
await page.goto(U+'?m=1');await page.waitForTimeout(900)
const c=async s=>{const b=await page.locator(s).first().boundingBox();return[b.x+b.width/2,b.y+b.height/2]}
const st=async()=>page.evaluate(()=>JSON.stringify({m:moment,ox:S.ox,crab:S.crab.hp,hand:S.hand,bench:S.bench.map(b=>[b.k,b.b.length]),fed:S.fed,turn:S.turn,past:past.length,wet:S.wet}))
const drag=async(a,b,n,up=true)=>{await page.mouse.move(...a);await page.waitForTimeout(150);await page.mouse.down();for(let i=1;i<=14;i++){await page.mouse.move(a[0]+(b[0]-a[0])*i/14,a[1]+(b[1]-a[1])*i/14);await page.waitForTimeout(16)}await page.waitForTimeout(350);if(n)await shot(n);if(up){await page.mouse.up();await page.waitForTimeout(500)}}
await page.mouse.move(...await c('[data-card="4"]'));await page.waitForTimeout(400);await shot('hover')
await drag(await c('[data-card="0"]'),[520,420],'feed');console.log('feed',await st())
await drag(await c('[data-card="2"]'),[130,610],'place');console.log('place',await st())
await drag(await c('[data-card="0"]'),[900,820]);console.log('miss',await st())
await drag(await c('.seal[data-seal="1"]'),[1240,430],'hit',false);await page.mouse.up();await page.waitForTimeout(260);await shot('lunge');await page.waitForTimeout(700);console.log('blow',await st())
await page.click('#undo');await page.waitForTimeout(200);console.log('undo',await st())
await drag(await c('[data-card="0"]'),[520,420],'grow');await page.waitForTimeout(2600);await shot('grown');console.log('grow',await st())
await page.click('#end');await page.waitForTimeout(1300);await shot('foe');await page.waitForTimeout(2800);await shot('back');console.log('turn',await st())
console.log('fps',await page.evaluate(()=>new Promise(ok=>{let n=0,t=performance.now();const f=()=>{n++;performance.now()-t<1500?requestAnimationFrame(f):ok(Math.round(n/1.5))};f()})))
console.log(await problems());await close()
