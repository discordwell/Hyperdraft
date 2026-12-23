// node no.mjs <port> <id> <name> <k>: a click on a hand card that cannot be used, by picture
import { open } from '~/tools/browse.mjs'
const [, , port, id, name, k] = process.argv
const { page, shot, close } = await open({ size: 'desk', delay: 0, dir: '~/lab/over/shots' })
await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['cats','clankers','depths','draft','finance','hearthstone','kindling','minecraft','mtg','pokemon','scp','yugioh'])); localStorage.setItem('hyperdraft:table:pace', '"fast"') } catch {} })
await page.goto(`http://127.0.0.1:${port}/play/${id}`); await page.waitForSelector('.t-play'); const wait = (ms) => new Promise((r) => setTimeout(r, ms)); await wait(6000)
const p = await page.evaluate((k) => { const r = document.querySelectorAll('.t-hand-card:not([data-ghost])')[k].getBoundingClientRect(); return { x: r.left + 20, y: r.top + r.height * .5 } }, Number(k))
await page.mouse.move(p.x, p.y - 2); await page.mouse.move(p.x, p.y); await wait(400); await page.mouse.down(); await wait(40); await page.mouse.up(); await wait(120); await shot(`${name}-no1`); await wait(500); await shot(`${name}-no2`)
console.log(await page.evaluate(() => JSON.stringify([document.querySelector('.t-note')?.textContent, document.querySelector('.t-read-why')?.textContent, document.querySelector('.t-read-why')?.dataset.again])))
await close()
