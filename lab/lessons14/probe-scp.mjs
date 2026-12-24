// probe-scp.mjs [port]: SCP's tutorial on the desk to "Break in again", played with the mouse; there what a match does when it is pulled
import { open } from '~/tools/browse.mjs'
const base = `http://127.0.0.1:${process.argv[2] ?? 8361}`, { page, close } = await open({ size: 'desk' }), wait = (ms) => new Promise((r) => setTimeout(r, ms))
await page.goto(`${base}/draft/scp`); await page.waitForSelector('.t-learn', { timeout: 90000 }); await wait(1000); await page.locator('.t-learn').first().click(); await page.waitForSelector('.t-lesson', { timeout: 60000 })
const id = page.url().match(/play\/([^/?#]+)/)[1]
const moves = process.argv[3] === 'api'
const line = () => page.evaluate(() => document.querySelector('.t-lesson p')?.textContent)
const state = () => page.evaluate(() => { const t = [...document.querySelectorAll('.scp-token')].map((e) => { const r = e.getBoundingClientRect(); return `${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}x${Math.round(r.height)}${e.hasAttribute('data-spent') ? ' spent' : ''}` }), b = document.querySelector('.scp-tokens'); const r = [...document.querySelectorAll('.scp-token:not([data-spent])')].at(-1)?.getBoundingClientRect(), u = r && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return JSON.stringify({ t, free: b?.hasAttribute('data-free'), under: u && (u.closest('[class]')?.outerHTML.slice(0, 120)), kept: [...document.querySelectorAll('[data-held], [data-carried], .t-held, .t-needle')].map((e) => e.className.baseVal ?? e.className) }) })
if (moves) {
  await page.evaluate(async (id) => {
    const get = async (p, b) => (await fetch(`/api/table/${id}${p}`, b ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) } : {})).json()
    const log = []
    for (const want of [/^play:49/, /^run:1/, /^break/, /^open/, /^end/]) {
      let p = await get('?since=0'); for (let i = 0; i < 30 && (p.turn !== 'you' || !p.moves.some((m) => want.test(m.id) || want.test(m.kind))); i++) p = await get(`?since=${p.last}&wait=2`)
      const m = p.moves.find((m) => want.test(m.id) || want.test(m.kind)); if (!m) throw new Error('no ' + want + ' in ' + p.moves.map((m) => m.id)); await get('/move', { move: m.id, at: p.last })
    }
  }, id)
}
for (let i = 0; i < 60 && !/^Break in again/.test(await line() ?? ''); i++) await wait(1000)
console.log(await line()); 
for (const t of [0, 1500, 3000, 6000]) {
  await wait(t); console.log(t, await state())
  const m = await page.evaluate(() => { const r = [...document.querySelectorAll('.scp-token:not([data-spent])')].at(-1)?.getBoundingClientRect(); return r && { x: r.left + r.width / 2, y: r.top + r.height / 2 } })
  const c = await page.evaluate(() => { const r = document.querySelector('[data-place="cell/1"]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } })
  await page.mouse.move(m.x, m.y); await page.mouse.down(); await wait(60)
  for (let k = 1; k <= 14; k++) { await page.mouse.move(m.x + (c.x - m.x) * k / 14, m.y + (c.y - m.y) * k / 14); await wait(25); if (k === 7) { await page.screenshot({ path: `~/lab/lessons14/probe/scp-${t}-half.png` }); console.log('half', await state()) } }
  await wait(350); await page.screenshot({ path: `~/lab/lessons14/probe/scp-${t}-over.png` }); await page.mouse.up(); await wait(1500); await page.screenshot({ path: `~/lab/lessons14/probe/scp-${t}-after.png` })
  console.log('after', await line(), await page.evaluate(() => document.querySelector('.t-end')?.textContent))
  if (!/^Break in again/.test(await line() ?? '')) break
}
await close()
