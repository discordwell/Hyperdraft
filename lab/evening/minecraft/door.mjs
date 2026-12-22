import { open } from '~/tools/browse.mjs'
const { page, shot, problems, close } = await open({ size: 'desk' })
await page.goto('http://127.0.0.1:8141/draft/minecraft'); await page.waitForTimeout(4000); await shot('door')
console.log(page.url()); console.log((await page.evaluate(()=>document.body.innerText)).slice(0,4000))
console.log(await page.evaluate(()=>[...document.querySelectorAll('button,a,[role=button]')].map(b=>b.className+' | '+(b.getAttribute('aria-label')||'')+' | '+b.textContent.trim().slice(0,50)).join('\n')))
console.log(await problems()); await close()
