import { open } from '~/tools/browse.mjs'
const { page, shot, problems, close } = await open({ size: 'desk' })
await page.goto('http://127.0.0.1:8141/draft/pokemon'); await page.waitForTimeout(4000); await shot('door')
console.log(await page.evaluate(()=>document.body.innerText.slice(0,3000)))
await page.locator('.t-button', { hasText: 'Regular' }).first().click().catch(e=>console.log('noreg'));
await page.click('.t-start'); await page.waitForTimeout(4000); await shot('m1-0'); console.log(page.url())
console.log(await page.evaluate(()=>document.body.innerText.slice(0,4000)))
console.log(await page.evaluate(()=>{const s=document.querySelector('.t-table')||document.body;const f=(e,d)=>d>9?'':[...e.children].map(c=>' '.repeat(d)+c.tagName+'.'+(c.className.baseVal??c.className)+' '+[...c.attributes].filter(a=>a.name.startsWith('data')).map(a=>a.name+'='+a.value).join(' ')+'\n'+f(c,d+1)).join('');return f(s,0).slice(0,9000)}))
console.log(await problems()); await close()
