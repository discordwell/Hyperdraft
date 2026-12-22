// drag.mjs <game> <kind>: from a match of play.mjs's own (seed 7), reached by the server's list, drag a move of that kind to the middle and say what is seen
import { open } from '~/tools/browse.mjs'
const [, , game, kind, seed = '7'] = process.argv, wait = (ms) => new Promise((r) => setTimeout(r, ms)), base = `http://127.0.0.1:8101`
const { page, shot, close } = await open({ size: 'desk', delay: 30 })
await page.goto(base + '/draft'); const id = await page.evaluate(async ([game, kind, seed]) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([game])); localStorage.setItem('hyperdraft:table:pace', '"fast"')
  const post = async (p, b) => (await fetch('/api/table' + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
  let p = await post('', { game, level: 'regular', seed: Number(seed) })
  for (let i = 0; i < 200 && !p.over; i++) { if (p.turn !== 'you') { p = await (await fetch(`/api/table/${p.id}?since=${p.last}&wait=20`)).json(); continue }
    const ok = p.moves.filter((m) => !m.why_not); if (ok.some((m) => m.kind === kind)) return p.id
    const go = ok.find((m) => m.source && !/toss|mark|stop|back/.test(m.kind)) ?? ok.find((m) => /end|pass|done|keep/.test(m.kind)) ?? ok[0]; p = await post(`/${p.id}/move`, { move: go.id, at: p.last }) } return null }, [game, kind, seed])
console.log(game, id); if (!id) process.exit()
page.on('request', (r) => { if (r.method() === 'POST') console.log('  POST', r.url().replace(/.*table\/\w+/, ''), r.postData()) })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(4000)
const ms = await page.evaluate(async ([i, kind]) => (await (await fetch(`/api/table/${i}?since=9999`)).json()).moves.filter((m) => m.kind === kind && !m.why_not), [id, kind]); console.log(JSON.stringify(ms.slice(0, 2)))
const m = ms[0], s = await page.evaluate((id) => { const r = document.querySelector(`.t-play [data-thing="${id}"]`).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }, m.source)
const see = (w) => page.evaluate((w) => w + ' ' + JSON.stringify([document.querySelector('[data-held]')?.dataset.held, [...document.querySelectorAll('[data-aimed]')].map((e) => e.dataset.thing ?? e.dataset.place ?? String(e.className)), [...document.querySelectorAll('[data-can=spot]')].map((e) => e.dataset.thing ?? e.dataset.place), document.querySelector('.t-note')?.textContent, document.querySelector('.t-choice')?.textContent, document.querySelector('.t-end')?.textContent]), w)
for (const h of [{ x: 864, y: 505 }, { x: 864, y: 420 }, { x: 760, y: 505 }, { x: 600, y: 400 }]) { console.log('to', h); await page.mouse.move(s.x, s.y); await page.mouse.down(); for (let i = 1; i <= 8; i++) { await page.mouse.move(s.x + (h.x - s.x) * i / 8, s.y + (h.y - s.y) * i / 8); await wait(14) }
  await wait(500); console.log(await see('held')); console.log(JSON.stringify(s), await page.evaluate((h) => [document.elementsFromPoint(h.x, h.y).slice(0, 7).map((e) => `${e.tagName}.${String(e.getAttribute('class')).slice(0, 40)}#${e.dataset?.thing ?? ''}${e.dataset?.hand ?? '-'}`).join(' < '), JSON.stringify(document.querySelector('[data-held]').getBoundingClientRect()), JSON.stringify([...document.querySelectorAll('[data-hand]')].map((e) => [e.className, e.getBoundingClientRect().top]))], h)); await shot('drag-held'); await page.mouse.up(); await wait(900); console.log(await see('after')); await page.keyboard.press('Escape'); await wait(200) }
await close()
