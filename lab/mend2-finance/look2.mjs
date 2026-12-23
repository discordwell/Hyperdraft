// look2.mjs <game> <desk|phone> <port> <source name> <target name> ...
import { open } from '~/tools/browse.mjs'
const [, , game, size, port, source, ...targets] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const post = async (u, b) => { const r = await fetch(base + u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }); return r.json() }
const { page, shot, problems, close } = await open({ size, delay: 60 })
await page.goto(base + '/draft'); await page.evaluate((g) => localStorage.setItem('hyperdraft:table:intro', JSON.stringify([g])), game)
for (const target of targets) {
  const made = await post('/api/table', { game, level: 'regular', seed: 2 }); const id = made.id; if (!id) { console.log(JSON.stringify(made)); break }
  await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play'); await wait(3500)
  const p = await (await fetch(`${base}/api/table/${id}?since=-1`)).json(), board = p.steps.at(-1).board
  const src = Object.keys(board.cards).find((i) => board.cards[i].name === source && !i.startsWith('their')), m = p.moves.find((x) => x.source === src && x.targets.length && x.label.includes(target) && !x.why_not)
  if (!m) { console.log('no move', p.moves.map((x) => x.label).slice(0, 12)); continue }
  const box = async (i) => page.evaluate((i) => { const r = [...document.querySelectorAll('[data-thing]:not([data-ghost])')].find((e) => e.dataset.thing === i).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 } }, i)
  const a = await box(src), b = await box(m.targets[0]), T = `${game}-${size}-${target.replace(/\W+/g, '_')}`
  await page.mouse.move(a.x, a.y); await page.mouse.down(); await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2, { steps: 6 }); await page.mouse.move(b.x, b.y, { steps: 6 }); await wait(1400)
  console.log(target, m.label, 'fates', await page.evaluate(() => [...document.querySelectorAll('[data-fate]')].map((e) => [e.getAttribute('aria-label'), e.dataset.fate])))
  await shot(`${T}-held`); await page.mouse.up(); await wait(3500)
  const said = page.locator('[aria-label="What happened"], [title="What happened"]').first(); if (await said.count()) { await said.click(); await wait(700) }
  await shot(`${T}-log`); console.log('log:', (await page.evaluate(() => [...document.querySelectorAll('.t-log li, .t-log')].map((e) => e.innerText)))[0]?.slice(-300))
}
console.log(await problems()); await close()
