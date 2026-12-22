import { open } from '~/tools/browse.mjs'
const { page, shot, problems, close, context } = await open({ size:'phone', delay:0, dir:'/tmp/byobu/play' })
await page.goto('file://$LEAD/looks/pokemon/opus/index.html?m=1');await page.waitForTimeout(900)
const cdp=await context.newCDPSession(page);const T=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
const go=async(a,b,n)=>{await T('touchStart',...a);for(let i=1;i<=12;i++){await T('touchMove',a[0]+(b[0]-a[0])*i/12,a[1]+(b[1]-a[1])*i/12);await page.waitForTimeout(18)}await page.waitForTimeout(350);await shot(n);await T('touchEnd');await page.waitForTimeout(900)}
const st=()=>page.evaluate(()=>JSON.stringify([S.ox.b.length,S.ox.hp,S.crab.hp,S.fed]))
await go([30,720],[120,470],'p-feed');console.log(await st());await go([338,612],[250,200],'p-hit');console.log(await st());console.log(await problems());await close()
