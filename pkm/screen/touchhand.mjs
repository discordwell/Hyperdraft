import { open } from '~/tools/browse.mjs'
const { page, shot, close } = await open({ size:'phone', delay: 20, dir:'/tmp/pkm/screen/shots' }), W=(ms)=>new Promise(r=>setTimeout(r,ms))
await page.goto('http://127.0.0.1:8282/draft'); const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['pokemon'])); return (await (await fetch('/api/table',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(m)})).json()).id }, { game:'pokemon', level:'hard', seed:61, deck:'Dragapult', foe_deck:'Gardevoir' })
await page.goto('http://127.0.0.1:8282/play/'+id); await page.waitForSelector('.pk-hand .t-hand-card'); await W(3000)
const r=await page.locator('.pk-hand .t-hand-card').last().boundingBox(); await page.touchscreen.tap(r.x+r.width/2,r.y+r.height/2); await W(700); await shot('th1')
const r2=await page.locator('.pk-hand .t-hand-card').first().boundingBox(); await page.touchscreen.tap(r2.x+r2.width/2,r2.y+r2.height/2); await W(700); await shot('th2'); await close()
