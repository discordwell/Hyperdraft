import { open } from '~/tools/browse.mjs'
const [, , port, id] = process.argv
const { page, shot, close } = await open({ size: 'desk' })
page.on('response', async (r) => { if (r.request().method() === 'POST') console.log('  POST', r.url().split(id)[1], r.request().postData(), '->', r.status(), r.status() === 200 ? '' : (await r.text()).slice(0, 200)) })
page.on('pageerror', (e) => console.log('ERR', e.message))
const now = () => page.evaluate(async (i) => (await fetch(`/api/table/${i}?since=0`)).json(), id)
const at = (t) => page.evaluate((t) => { const e = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].find((x) => x.dataset.thing === t); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: Math.min(r.top + r.height * 0.4, innerHeight - 25), top: r.top } }, t)
const under = (p) => page.evaluate((p) => { const e = document.elementFromPoint(p.x, p.y); return [e?.className?.baseVal ?? e?.className, e?.closest('[data-thing]')?.dataset.thing, e?.closest('[data-can]')?.dataset.can].join(' | ') }, p)
await page.addInitScript(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['mtg'])))
await page.goto(`http://127.0.0.1:${port}/play/${id}`); await page.waitForSelector('.t-play'); await page.waitForTimeout(5000)
let s = await now(); const first = s.last; console.log(s.last, s.ask?.kind)
for (const [n, wait] of [[0, 0], [1, 900]]) {
  const c = s.moves.find((m) => m.kind === 'cast' && m.targets.length === 1); if (!c) break
  let p = await at(c.source); const q = await at(c.targets[0]); console.log(c.label, JSON.stringify(p), await under(p))
  await page.mouse.move(p.x, p.y); await page.waitForTimeout(wait); console.log('  now', JSON.stringify(await at(c.source)), await under(p)); await page.mouse.down()
  for (let i = 1; i <= 15; i++) { await page.mouse.move(p.x + (q.x - p.x) * i / 15, p.y + (q.y - p.y) * i / 15); await page.waitForTimeout(30) }
  await page.waitForTimeout(700); await shot('c-' + n); await page.mouse.up(); await page.waitForTimeout(2000); s = await now(); console.log('  after', s.last, s.turn, s.ask?.kind, JSON.stringify(s.steps.slice(-3).map((x) => x.label ?? x.kind))); if (s.last !== 78 && s.last !== first) break
}
for (const t of [1, 4]) { await page.waitForTimeout(t * 1000); await shot('c-end' + t); const p = await now(), b = p.board ?? p.steps[p.steps.length - 1].board; console.log(t, 'attackers in the board:', JSON.stringify(b.fight ?? b.combat), 'their creatures', JSON.stringify(b.foe.creatures), 'moves', JSON.stringify(p.moves.filter((m) => m.kind === 'guard').map((m) => m.label)), 'drawn', await page.evaluate(() => JSON.stringify([...document.querySelectorAll('.t-board [data-thing]')].map((e) => e.dataset.thing + (e.dataset.ghost !== undefined ? ' ghost' : ''))))) } await close()
