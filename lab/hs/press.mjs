// taps the power twice on a phone and says what lies under the second
import { open } from '~/tools/browse.mjs'
const [, , port, seed = '12', gap = '90'] = process.argv, base = `http://127.0.0.1:${port}`
const { page, shot, close } = await open({ size: 'phone', delay: 60 }), wait = (ms) => new Promise((r) => setTimeout(r, ms))
await page.goto(`${base}/draft/hearthstone`); await page.waitForSelector('.t-start, .t-door-ready', { timeout: 60000 })
const id = await page.evaluate(async (m) => { localStorage.setItem('hyperdraft:table:intro', JSON.stringify([m.game])); localStorage.setItem('hyperdraft:table:pace', '"fast"'); return (await (await fetch('/api/table', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) })).json()).id }, { game: 'hearthstone', level: 'regular', seed: Number(seed), deck: 'Paladin', foe_deck: 'Warrior' })
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(3000)
const state = () => page.evaluate(async (i) => await (await fetch(`/api/table/${i}?since=-1`)).json(), id)
for (let k = 0; k < 30; k++) { const s = await state(); if (s.turn !== 'you') { await wait(400); continue } if (s.steps.at(-1).board.phase === 'mulligan') { await page.locator('.t-controls .t-end').click(); await wait(800); continue } if (s.moves.some((m) => m.kind === 'power' && !m.why_not)) break; await page.locator('.t-controls .t-end').click(); await wait(1500); const b = page.locator('.t-controls .t-end'); if ((await state()).turn === 'you') await b.click().catch(() => {}) }
await wait(1500)
const s = await state(), p = s.steps.at(-1).board.you.power, before = s.last
const r = await page.evaluate((i) => { const e = [...document.querySelectorAll('.t-board [data-thing]')].find((x) => x.dataset.thing === i).getBoundingClientRect(); return { x: e.left + e.width / 2, y: e.top + e.height / 2 } }, p)
for (let n = 0; n < 2; n++) { await page.touchscreen.tap(r.x, r.y); await wait(Number(gap)); console.log(n, JSON.stringify(await page.evaluate(({ x, y }) => ({ under: document.elementsFromPoint(x, y).slice(0, 4).map((e) => e.className + '|' + (e.textContent ?? '').slice(0, 30)), held: document.querySelector('[data-held]')?.getAttribute('data-held') }), r))); await shot(`press-${n}`) }
await wait(1200); const e = await state(); console.log(before, e.last, e.steps.slice(before + 1).map((x) => x.label)); await close()
