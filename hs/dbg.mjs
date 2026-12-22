import { open } from '~/tools/browse.mjs'
const { page, shot, problems, close } = await open({ size:'desk', delay: 0 })
await page.goto(`http://127.0.0.1:8211/draft/hearthstone/wiki`); await new Promise(r=>setTimeout(r,5000))
console.log(await page.evaluate(()=>document.body.innerHTML.slice(0,1500)))
console.log(await problems()); await shot('dbg'); await close()
