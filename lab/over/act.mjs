// node act.mjs <port> <id> <name> <k>: a hand card taken up from the reader: a short pull, two quick clicks high on it, a click; nothing may be spent. With pictures.
import { open } from '~/tools/browse.mjs'
const [, , port, id, name, ks] = process.argv, dir = '~/lab/over/shots'
const { page, shot, close, problems } = await open({ size: 'desk', delay: 0, dir })
await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['cats','clankers','depths','draft','finance','hearthstone','kindling','minecraft','mtg','pokemon','scp','yugioh'])); localStorage.setItem('hyperdraft:table:pace', '"fast"') } catch {} })
let posts = 0; page.on('request', (r) => { if (r.method() === 'POST' && /move|act|answer/.test(r.url())) { posts++; console.log('  sent', r.postData()?.slice(0, 160)) } })
await page.goto(`http://127.0.0.1:${port}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 60000 })
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
await page.waitForFunction(() => !document.querySelector('.t-covered') && !document.querySelector('.t-play')?.hasAttribute('data-watching'), null, { timeout: 90000 }).catch(() => console.log('still being told')); await wait(2500)
const state = () => page.evaluate(() => ({ hand: document.querySelectorAll('.t-hand-card:not([data-ghost])').length, held: !document.querySelector('.t-held')?.hidden, raised: [...document.querySelectorAll('.t-hand-card[data-raised]')].map((e) => e.dataset.thing).join(), read: document.querySelector('.t-read')?.getAttribute('aria-label') ?? null, note: [...document.querySelectorAll('.t-note, .t-says, [role=status]')].map((e) => e.textContent).join('|').slice(0, 80) }))
const S = async (t) => console.log(t.padEnd(26), JSON.stringify(await state()))
for (const k of (ks ?? '0').split(',').map(Number)) {
  const read = async () => { await page.mouse.move(700, 60); await wait(300); const p = await page.evaluate((k) => { const r = document.querySelectorAll('.t-hand-card:not([data-ghost])')[k].getBoundingClientRect(); return { x: r.left + 20, y: r.top + r.height * .5 } }, k); await page.mouse.move(p.x, p.y - 2); await page.mouse.move(p.x, p.y); await wait(300); const r = await page.evaluate(() => { const r = document.querySelector('.t-read')?.getBoundingClientRect(); return r && { x: r.left + r.width / 2, y: r.top + r.height * .25 } }); return r }
  let r = await read(); if (!r) { console.log('none', k); continue }
  await page.mouse.move(r.x, r.y, { steps: 8 }); await wait(100); await S(`card ${k} read, high on it`)
  await page.mouse.down(); await wait(60); await S('pressed'); await page.mouse.move(r.x + 14, r.y - 10, { steps: 3 }); await wait(20); await shot(`${name}-${k}-pull`); await page.mouse.move(r.x + 50, r.y - 30, { steps: 4 }); await wait(200); await S('pulled 58 px'); await shot(`${name}-${k}-pulled`); await page.mouse.up(); await wait(700); await S('let go')
  await page.keyboard.press('Escape'); await wait(300)
  r = await read(); await page.mouse.move(r.x, r.y, { steps: 8 }); await page.mouse.down(); await page.mouse.up(); await wait(90); await page.mouse.down(); await page.mouse.up(); await wait(700); await S('two quick clicks')
  await page.keyboard.press('Escape'); await wait(300)
  r = await read(); await page.mouse.move(r.x, r.y, { steps: 8 }); await page.mouse.down(); await page.mouse.up(); await wait(60); await shot(`${name}-${k}-click1`); await wait(500); await S('one click'); await shot(`${name}-${k}-click2`)
  await page.keyboard.press('Escape'); await wait(400); await S('escape')
}
console.log('posts', posts)
for (const p of await problems()) console.log('!', p)
await close()
