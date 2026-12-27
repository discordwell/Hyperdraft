// node look.mjs <port> <id> <desk|phone> <name> [hover text]
import { open } from '~/tools/browse.mjs'
const [, , port, id, size, name, hover, press] = process.argv
const { page, shot, problems, close } = await open({ size, delay: 30 })
await page.goto(`http://127.0.0.1:${port}/draft`); await page.evaluate(() => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['draft','yugioh','hearthstone','minecraft','finance'])); localStorage.setItem('hyperdraft:table:pace', '"fast"') })
await page.goto(`http://127.0.0.1:${port}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 20000 }); await new Promise((r) => setTimeout(r, 2500))
await shot(`${name}-${size}`)
if (hover) { const b = page.locator('button', { hasText: hover }).first(); if (size === 'phone') { const r = await b.boundingBox(); await page.dispatchEvent(`text=${hover}`, 'pointerdown', { pointerType: 'touch' }) } else { await b.hover(); await page.mouse.move((await b.boundingBox()).x + 12, (await b.boundingBox()).y + 12) } await new Promise((r) => setTimeout(r, 1200)); await shot(`${name}-${size}-hover`) }
if (press) { await page.locator('button', { hasText: press }).first().click(); await new Promise((r) => setTimeout(r, 2500)); await shot(`${name}-${size}-after`) }
console.log(JSON.stringify(await problems()))
await close()
