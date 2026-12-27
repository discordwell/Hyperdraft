import { open } from '~/tools/browse.mjs'
const [, , size, id, sel] = process.argv, base = process.env.BASE
const { page, close } = await open({ size, delay: 0 })
await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['cats'])); localStorage.setItem('hyperdraft:table:lesson', JSON.stringify({ cats: null })) } catch { /* */ } })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 60000 }); await page.waitForTimeout(5000)
console.log(await page.evaluate((sel) => [...document.querySelectorAll(sel)].map((e) => { const r = e.getBoundingClientRect(); return `${e.className} ${e.getAttribute('aria-label')} x ${Math.round(r.left)}..${Math.round(r.right)} y ${Math.round(r.top)}..${Math.round(r.bottom)}` }).join('\n'), sel)); await close()
