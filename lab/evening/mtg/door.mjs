import { open } from '~/tools/browse.mjs'
const { page, shot, problems, close } = await open({ size: 'desk', delay: 60 })
await page.goto('http://127.0.0.1:8141/draft/mtg'); await page.waitForTimeout(5000); await shot('d0')
console.log(await problems())
console.log(await page.evaluate(()=>document.body.innerText.slice(0,3000)))
console.log(await page.evaluate(()=>[...document.querySelectorAll('button,a,[role=button],select,input')].map(b=>b.tagName+'.'+b.className+'|'+(b.getAttribute('aria-label')||'')+'|'+b.textContent.trim().slice(0,60)).join('\n')))
await close()
