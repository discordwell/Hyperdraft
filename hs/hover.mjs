// hover.mjs <port> <name>: points at one of every kind of thing and says what words come up
import { open } from '~/tools/browse.mjs'
const [, , port, name, seed = '5', deck = 'Hunter', foe = 'Paladin', plies = '14'] = process.argv, base = `http://127.0.0.1:${port}`, wait = (ms) => new Promise((r) => setTimeout(r, ms))
const { page, shot, close } = await open({ size: 'desk', delay: 0 })
await page.goto(`${base}/draft/hearthstone`); await page.waitForSelector('.t-start', { timeout: 60000 })
const id = await page.evaluate(async ([seed, deck, foe, plies]) => {
  localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['hearthstone']))
  const post = async (p, b) => (await fetch(p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })).json()
  const m = await post('/api/table', { game: 'hearthstone', level: 'regular', seed: +seed, deck, foe_deck: foe })
  for (let i = 0; i < +plies; i++) {
    const p = await (await fetch(`/api/table/${m.id}?since=999999`)).json(); if (p.over) break
    if (p.turn !== 'you') { await new Promise((r) => setTimeout(r, 150)); i--; continue }
    const rank = (x) => ({ play: 0, burn: 2, power: 3, pick: 0, done: 5, end: 6, attack: 8, take: 9, toss: 9 }[x.kind] ?? 4)
    const mv = p.moves.filter((x) => !x.why_not).sort((a, b) => rank(a) - rank(b))[0]; await post(`/api/table/${m.id}/move`, { move: mv.id, at: p.last })
  }
  return m.id
}, [seed, deck, foe, plies])
await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 60000 }); await wait(4000)
const kinds = { hand: '.t-hand-card', 'my minion': '.hs-minion[data-who=you]', 'their minion': '.hs-minion[data-who=foe]', 'my stone': '.hs-stone[data-thing]', 'their stone': '.hs-trough[data-who=foe] .hs-stone', 'my hero': '.hs-hero[data-who=you]', 'their hero': '.hs-hero[data-who=foe]', power: '.hs-power', weapon: '.hs-weapon', deck: '.hs-deck', grave: '.hs-grave', kiln: '.hs-kiln', mana: '.hs-mana[data-who=you]', theirMana: '.hs-mana[data-who=foe]', mark: '.hs-minion .hs-sign', disc: '.hs-disc' }
const words = () => page.evaluate(() => [...document.querySelectorAll('.t-inspect, .t-note')].map((e) => e.innerText.replace(/\s+/g, ' ').slice(0, 160)).join(' || '))
for (const [k, sel] of Object.entries(kinds)) {
  const e = page.locator(sel).first(); if (!(await e.count())) { console.log(k, '-- none on the board'); continue }
  const b = await e.boundingBox(); if (!b) { console.log(k, '-- no box'); continue }
  await page.mouse.move(b.x + b.width * .4, b.y + b.height * .4, { steps: 4 }); await wait(1100)
  const title = await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('[title]')?.getAttribute('title') ?? null, [b.x + b.width * .4, b.y + b.height * .4])
  console.log(k, '::', await words() || '(nothing)', title ? `title=${title}` : ''); await shot(`${name}-${k.replace(' ', '_')}`)
  await page.mouse.move(864, 20); await wait(300)
}
await page.locator('.t-bar button, header button').first().click().catch((e) => console.log(String(e).slice(0, 100))); await wait(700); await shot(`${name}-log`)
console.log('LOG', await page.evaluate(() => document.querySelector('.t-sheet, .t-log, [role=dialog]')?.innerText))
await close()
