import { open } from '~/tools/browse.mjs'
const { page, shot, problems, close } = await open({ size: 'desk', delay: 0, dir: '~/lab/look49/shots' })
await page.goto('http://127.0.0.1:9790/draft/yugioh'); await page.waitForTimeout(2500); await shot('ygo-door')
await page.locator('.t-start').first().click(); await page.waitForTimeout(3500); await shot('ygo-1')
for (let i = 0; i < 6; i++) { const skip = page.getByRole('button', { name: /next|begin|start|skip|play/i }).last(); if (await page.locator('.t-lesson').count()) break; if (await skip.count()) await skip.click().catch(() => {}); await page.waitForTimeout(1200) }
await page.waitForTimeout(3500); await shot('ygo-2'); console.log(await page.locator('.t-lesson').innerText().catch(() => 'no slip'), await problems()); await close()
