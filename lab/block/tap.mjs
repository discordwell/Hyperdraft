import { open } from '~/tools/browse.mjs'
const [, , port, id, mode] = process.argv
const { page, shot, problems, close } = await open({ size: 'phone', delay: 20, dir: '~/lab/block/shots' })
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
await page.addInitScript(() => localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['draft'])))
await page.goto(`http://127.0.0.1:${port}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 40000 }); await wait(4500)
const state = () => page.evaluate(async (i) => await (await fetch(`/api/table/${i}?since=-1`)).json(), id)
const s = await state(), guards = s.moves.filter((m) => m.kind === 'guard')
console.log('moves', s.moves.length, guards.slice(0, 14).map((m) => `${m.label} [${m.source}>${m.targets}] ${m.why_not ?? ''}`).join('\n  '))
const at = (t) => page.evaluate((id) => { const e = [...document.querySelectorAll('.t-board [data-thing]:not([data-ghost])')].filter((x) => x.dataset.thing === id); return e.map((x) => { const r = x.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width } }) }, t)
const under = (p) => page.evaluate((p) => document.elementsFromPoint(p.x, p.y).slice(0, 7).map((e) => `${String(e.className.baseVal ?? e.className).slice(0, 40)}${e.dataset?.thing ? '#' + e.dataset.thing : ''}${e.dataset?.place ? '@' + e.dataset.place : ''}`).join(' < '), p)
const names = [...new Set(guards.map((m) => m.source))]
for (const src of names) for (const m of guards.filter((g) => g.source === src && !g.why_not)) {
  const last = (await state()).last
  const a = (await at(src))[0]; await page.touchscreen.tap(a.x, a.y); await wait(500)
  const all = await at(m.targets[0]), b = all[0]; const u = await under(b)
  await page.touchscreen.tap(b.x, b.y); await wait(500); await shot(`aim-${m.source}-${m.targets[0]}`)
  const pic = await page.evaluate(() => document.querySelector('.t-note, [class*=note]')?.textContent ?? '')
  if ((await state()).last === last) { await page.touchscreen.tap(b.x, b.y); await wait(700) }
  const done = (await state()).last !== last
  console.log(done ? 'made ' : 'STUCK', m.label, m.targets[0], JSON.stringify(b), all.length, u, '| note:', pic)
  if (!done) { await page.keyboard.press('Escape'); await wait(300) }
}
console.log(await problems()); await close()
