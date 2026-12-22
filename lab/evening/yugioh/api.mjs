import { open } from '~/tools/browse.mjs'
const { page, close } = await open({ size: 'desk' })
page.on('response', async (r) => { if (/\/api\//.test(r.url()) && !/pic/.test(r.url())) { const t = await r.text().catch(()=>''); console.log(r.url(), t.length); const i=t.indexOf('Metamorphosis'); } })
await page.goto('http://127.0.0.1:8141/play/56a1b106d082477d'); await page.waitForTimeout(3500)
await page.locator('[aria-label="What happened"]').first().click(); await page.waitForTimeout(900)
console.log((await page.evaluate(()=>document.body.innerText)).replace(/\n+/g,' / ').slice(0,6000)); await page.screenshot({path:'shots/hist.png'}); await close()
