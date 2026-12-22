import { open } from '~/tools/browse.mjs'
const [,, level, mine, foe, tag] = process.argv
const { page, shot, problems, close } = await open({ size: 'desk' })
await page.goto('http://127.0.0.1:8141/draft/minecraft'); await page.waitForTimeout(2500)
if (mine!=='-') await page.locator('.t-seat-deck',{hasText:mine}).nth(0).click()
if (foe!=='-') await page.locator('.t-seat-deck',{hasText:foe}).nth(1).click()
await page.locator('button',{hasText:level}).click(); await page.locator('.t-start').click()
await page.waitForURL(/play\//,{timeout:30000}); console.log(page.url())
await page.waitForTimeout(1500); await shot(tag+'-0'); await page.waitForTimeout(5000); await shot(tag+'-1')
console.log((await page.evaluate(()=>document.body.innerText)).slice(0,3000))
console.log(await page.evaluate(()=>[...document.querySelectorAll('.t-table *')].filter(b=>b.tagName==='BUTTON'||b.getAttribute('role')==='button'||b.draggable||[...b.attributes].some(a=>a.name.startsWith('data-'))).map(b=>{const r=b.getBoundingClientRect();return [b.tagName,b.className,[...b.attributes].filter(a=>/data-|aria-label/.test(a.name)).map(a=>a.name+'='+a.value).join(' '),b.textContent.trim().slice(0,40),[r.x,r.y,r.width,r.height].map(Math.round)].join(' | ')}).join('\n')))
console.log(await problems()); await close()
