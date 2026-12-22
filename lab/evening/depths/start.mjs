import { open } from '~/tools/browse.mjs'
const [,,size,level,me,foe,name]=process.argv
const { page, shot, problems, close } = await open({ size })
await page.goto('http://127.0.0.1:8141/draft/depths'); await page.waitForTimeout(2500)
if(me) await page.locator('button.t-seat-deck').nth(+me).click()
if(foe) await page.locator('button.t-seat-deck').nth(4+ +foe).click()
await page.getByText(level,{exact:true}).click()
await page.waitForTimeout(500); await shot(name+'-door')
await page.locator('.t-start').click(); await page.waitForTimeout(5000)
console.log(page.url()); await shot(name+'-0')
console.log(await page.evaluate(()=>document.body.innerText))
console.log(await page.evaluate(()=>document.querySelector('.t-table')?.outerHTML.replace(/<svg.*?<\/svg>/gs,'<svg/>').slice(0,14000)))
console.log(await problems()); await close()
