import { open } from '~/tools/browse.mjs'
const [, , port, id, size = 'phone'] = process.argv
const { page, close } = await open({ size, delay: 20, dir: '~/lab/block/shots' })
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
await page.addInitScript(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['draft'])))
await page.goto(`http://127.0.0.1:${port}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 40000 }); await wait(4500)
const state = () => page.evaluate(async (i) => await (await fetch(`/api/table/${i}?since=-1`)).json(), id)
const lanes = () => page.evaluate(() => [...document.querySelectorAll('.mx-lanes .mx-lane')].map((l) => { const r = l.getBoundingClientRect(); return `${[...l.querySelectorAll('[data-thing]')].map((t) => t.dataset.thing + (t.dataset.ghost !== undefined ? '*' : '')).join('/')}@${Math.round(r.left + r.width / 2)},${Math.round(r.top)}` }).join('  '))
const s = await state(); console.log('server', s.steps.at(-1).board.combat?.lanes?.map((l) => `${l.attacker}/${l.blockers}`).join('  ') ?? JSON.stringify(s.steps.at(-1).board).match(/"lanes":.{0,300}/)?.[0])
console.log('still  ', await lanes())
const m = s.moves.filter((x) => x.kind === 'guard' && !x.why_not).at(1), b = await page.evaluate((i) => { const r = [...document.querySelectorAll('.t-board [data-thing]')].find((x) => x.dataset.thing === i).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }, m.source)
await page.touchscreen.tap(...b); for (const t of [60, 300, 900]) { await wait(t); console.log('lifted ', m.label, await lanes()) }
const c = await page.evaluate((i) => { const r = [...document.querySelectorAll('.t-board [data-thing]')].find((x) => x.dataset.thing === i).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }, m.targets[0])
await page.touchscreen.tap(...c); for (const t of [60, 300, 900]) { await wait(t); console.log('aimed  ', m.targets[0], c.map(Math.round), await lanes()) }
await close()
