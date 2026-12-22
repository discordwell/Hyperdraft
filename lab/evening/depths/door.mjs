import { open } from '~/tools/browse.mjs'
const { page, shot, problems, close } = await open({ size: process.argv[2]||'desk' })
await page.goto('http://127.0.0.1:8141/draft/depths'); await page.waitForTimeout(3500); await shot('door-'+(process.argv[2]||'desk'))
console.log(await page.evaluate(()=>document.body.innerText)); 
console.log(await page.evaluate(()=>[...document.querySelectorAll('button,a,[role=button],[role=radio]')].map(b=>b.tagName+'|'+b.className+'|'+(b.ariaLabel||'')+'|'+b.innerText.replace(/\n/g,' / ').slice(0,60)).join('\n')))
console.log(await problems()); await close()
