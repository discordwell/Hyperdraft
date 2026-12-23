import { open } from '~/tools/browse.mjs'
const [, , port, id, want] = process.argv
const { page, shot, close } = await open({ size: 'desk', delay: 0, dir: '~/lab/over/shots' })
await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['cats','clankers','depths','draft','finance','hearthstone','kindling','minecraft','mtg','pokemon','scp','yugioh'])); localStorage.setItem('hyperdraft:table:pace', '"fast"') } catch {} })
await page.goto(`http://127.0.0.1:${port}/play/${id}`); await page.waitForSelector('.t-play'); const wait = (ms) => new Promise((r) => setTimeout(r, ms)); await wait(5000)
await page.evaluate(() => { window.L = []; for (const t of ['pointerover', 'pointerleave', 'pointermove']) addEventListener(t, (e) => L.push([t, Math.round(performance.now()), e.target.closest?.('[data-thing]')?.dataset.thing ?? e.target.className, e.clientX | 0, e.clientY | 0]), true); new MutationObserver(() => { const r = document.querySelector('.t-read'); L.push(['dom', Math.round(performance.now()), r?.getAttribute('aria-label') ?? null]) }).observe(document.body, { childList: true, subtree: true }) })
const at = (id) => page.evaluate((id) => { const e = [...document.querySelectorAll('.t-board [data-thing]')].find((x) => x.dataset.thing === id), r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height] }, id)
const r = await at(want), x = r[0] + r[2] * .5, y = r[1] + r[3] * .5
await page.mouse.move(x + 30, 60); await wait(200); await page.mouse.move(x, y - 3); await page.mouse.move(x, y); await wait(400)
console.log(JSON.stringify(r), (await page.evaluate(() => L.map((x) => x.join(' ')))).join('\n')); await shot('dbg'); await close()
