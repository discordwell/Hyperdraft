// probe.mjs [port]: Clankers' tutorial on a phone at "You can still pay for Buzzsaw Arm": what a finger on each part of the bench raises
import { open } from '~/tools/browse.mjs'
const base = `http://127.0.0.1:${process.argv[2] ?? 8361}`, { page, close, context } = await open({ size: 'phone' }), cdp = await context.newCDPSession(page), wait = (ms) => new Promise((r) => setTimeout(r, ms))
await page.goto(`${base}/draft/clankers`); await page.waitForSelector('.t-learn', { timeout: 90000 }); await wait(1000); await page.locator('.t-learn').first().click(); await page.waitForSelector('.t-lesson', { timeout: 60000 })
const id = page.url().match(/play\/([^/?#]+)/)[1]
await page.evaluate(async (id) => {
  const get = async (p, b) => (await fetch(`/api/table/${id}${p}`, b ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) } : {})).json()
  for (const want of ['build c48', /^end/, 'weld c61 c48', 'weld c73 c48']) {
    let p = await get('?since=0'); for (let i = 0; i < 20 && p.turn !== 'you'; i++) p = await get(`?since=${p.last}&wait=3`)
    const m = p.moves.find((m) => (typeof want === 'string' ? m.id === want : want.test(m.kind))); if (!m) throw new Error('no ' + want + ' in ' + p.moves.map((m) => m.id)); await get('/move', { move: m.id, at: p.last })
  }
}, id)
await page.reload(); await page.waitForSelector('.t-lesson'); await wait(3500)
const hand = () => page.evaluate(() => [...document.querySelectorAll('.t-hand-card')].map((e) => { const r = e.getBoundingClientRect(), t = e.closest('[data-thing]') ?? e.querySelector('[data-thing]') ?? e; return `${t.dataset.thing} ${Math.round(r.left)}..${Math.round(r.right)} ${Math.round(r.top)}..${Math.round(r.bottom)}${e.hasAttribute('data-raised') || t.hasAttribute('data-raised') ? ' RAISED' : ''}` }))
console.log(await page.locator('.t-lesson p').textContent()); console.log((await hand()).join('\n')); await page.screenshot({ path: '~/lab/lessons14/probe/0.png' })
for (let x = 20; x < 390; x += 24) {
  const y = 722, under = await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('[data-thing]')?.dataset.thing ?? document.elementFromPoint(x, y)?.className, [x, y])
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await wait(150)
  const now = await page.evaluate(() => [...document.querySelectorAll('[data-raised]')].map((e) => e.dataset.thing ?? e.className).join())
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await wait(500)
  const after = await page.evaluate(() => [...document.querySelectorAll('[data-raised]')].map((e) => e.dataset.thing ?? e.className).join() + ' | ' + [...document.querySelectorAll('.t-note, .t-notes')].map((e) => e.textContent).join())
  console.log(`x ${x}: under ${under}, down raises ${now}, up leaves ${after}`)
  await page.screenshot({ path: `~/lab/lessons14/probe/x${x}.png` })
  await page.keyboard.press('Escape'); await wait(500)
}
await close()
