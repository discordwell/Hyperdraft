// Plays the page with a real pointer and times it: node drive.mjs
import { open } from '~/tools/browse.mjs'
import { pathToFileURL } from 'node:url'
const { page, problems, close } = await open({ size: 'desk', delay: 0, dir: '/tmp/mc-look' })
page.on('console', (m) => /stall/.test(m.text()) || console.log(m.text().slice(0, 300)))
const snap = (n) => page.screenshot({ path: `/tmp/mc-look/${n}.png` })
await page.goto(pathToFileURL('../index.html').href); await page.waitForTimeout(500)
console.log(await page.evaluate(() => { const t = performance.now(); draw(); const a = performance.now(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); return `draw ${Math.round(a - t)} + ${Math.round(performance.now() - a)} ms, soft ${SOFT}` }))
await page.mouse.move(520, 470); await page.waitForTimeout(700); await snap('d-tip')
await page.mouse.down(); await page.mouse.move(600, 400, { steps: 6 }); await page.mouse.move(1110, 270, { steps: 14 }); await page.waitForTimeout(900); await snap('d-over')
await page.mouse.up(); await page.waitForTimeout(160); await snap('d-hit'); await page.waitForTimeout(900); await page.mouse.move(960, 860); await page.mouse.down(); await page.mouse.move(900, 700, { steps: 4 }); await page.mouse.move(690, 640, { steps: 4 }); await page.waitForTimeout(900); await snap('d-wolf'); await page.keyboard.press('Escape'); await page.mouse.up(); await page.waitForTimeout(400)
console.log(await page.evaluate(() => JSON.stringify([V.s.seats[1].hp, V.s.seats[0].acted, past.length])))
await page.mouse.move(840, 860); await page.waitForTimeout(500); await snap('d-card')
await page.mouse.down(); await page.mouse.move(800, 600, { steps: 8 }); await page.mouse.move(740, 470, { steps: 8 }); await page.waitForTimeout(700); await snap('d-golem'); await page.mouse.up(); await page.waitForTimeout(1200); await snap('d-after')
await page.keyboard.press('u'); await page.waitForTimeout(500); console.log(await page.evaluate(() => JSON.stringify([V.s.seats[0].hand, past.length])))
await page.click('#end'); await page.waitForTimeout(9000); await snap('d-next'); console.log(await page.evaluate(() => JSON.stringify([V.s.turn, V.s.me, V.s.seats.map((x) => x.hp)])))
console.log((await problems()).join('\n')); await close()
