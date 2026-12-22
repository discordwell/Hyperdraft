import { match, wait } from './lib.mjs'
const g = await match({ size: 'desk', seed: 9, turns: 2 }); const { page, box } = g
const hand = await page.evaluate(() => [...document.querySelectorAll('.t-hand [data-thing]')].map((e) => e.dataset.thing))
await page.evaluate(() => { window.L = []; const t0 = performance.now(); for (const k of ['pointerover', 'pointerleave', 'pointermove']) document.querySelector('.t-play').addEventListener(k, (e) => L.push([Math.round(performance.now() - t0), k, e.clientX, e.clientY, e.target.className?.baseVal ?? e.target.className].join(' ')), true) })
for (const i of [0, 1, 2]) { const c = await box(hand[i]); await page.mouse.move(c.x, c.y - 60, { steps: 5 }); await page.mouse.move(c.x, c.y - 20, { steps: 3 }); await wait(1100); console.log(i, await page.locator('.t-inspect').count(), await page.evaluate(() => { const l = window.L; window.L = []; return l }));  await g.shot('hov' + i) }
await g.close()
