import { open } from './browse.mjs'
const [, , port, size, id, text] = process.argv
const { page, shot, problems, close } = await open({ size, delay: 0 })
await page.goto(`http://127.0.0.1:${port}/draft`)
await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['clankers'])) })
await page.goto(`http://127.0.0.1:${port}/play/${id}`); await page.waitForSelector('.t-play .clk', { timeout: 20000 }); await page.waitForTimeout(1500)
await page.locator('button', { hasText: text }).first().click()
let k = 0; const t0 = Date.now()
for (let i = 0; i < 40; i++) { await page.waitForTimeout(150); const down = await page.evaluate(() => !!document.querySelector('.clk-core[data-worn="4"]')), over = await page.locator('.t-over').count(); if (down && k < 3) { k++; await shot(`end-${size}-${id}-${k}`); console.log('down', Date.now() - t0) } if (over) { await page.waitForTimeout(900); await shot(`end-${size}-${id}-over`); console.log('over', Date.now() - t0, (await page.locator('.t-over').innerText()).replace(/\n+/g, ' | ').slice(0, 300)); break } }
console.log(await problems()); await close()
