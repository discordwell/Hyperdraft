import { open } from '~/tools/browse.mjs'
const { page, shot, problems, close } = await open({ size: 'desk' })
await page.goto('http://127.0.0.1:8141/draft/scp'); await page.waitForTimeout(2500);
await page.click('.t-start'); await page.waitForTimeout(3000); await shot('m1-0')
console.log(page.url())
await page.waitForTimeout(4000); await shot('m1-1'); 
console.log(await page.evaluate(()=>document.body.innerText.slice(0,4000)))
console.log(await page.evaluate(()=>{const s=document.querySelector('.t-table')||document.body;const f=(e,d)=>d>7?'':[...e.children].map(c=>' '.repeat(d)+c.tagName+'.'+(c.className.baseVal??c.className)+' '+[...c.attributes].filter(a=>a.name.startsWith('data')).map(a=>a.name+'='+a.value).join(' ')+'\n'+f(c,d+1)).join('');return f(s,0).slice(0,9000)}))
console.log(await problems()); await close()
