// ten.mjs <place|choose|kevin|hold> <desk|phone> [deck] [foe] [arg]   one moment of Cats on the served worktree, in pictures (./shots/<what>-<size>-*.png)
import { open } from '~/tools/browse.mjs'
import { film, listenIn } from '~/tools/film.mjs'
import { execFileSync } from 'node:child_process'
const [, , what, size, deck = 'Couch Empire', foe = "Greg's Diary", arg = ''] = process.argv, base = process.env.BASE ?? 'http://127.0.0.1:8631', wait = (ms) => new Promise((r) => setTimeout(r, ms)), phone = size === 'phone'
const j = async (path, body) => (await fetch(base + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {})).json()
const deal = (seed) => j('/api/table', { game: 'cats', level: 'regular', seed, deck, foe_deck: foe })
const mine = async (id) => { for (;;) { const p = await j(`/api/table/${id}?since=-1`); if (p.over || (p.turn === 'you' && p.moves.length)) return p; await wait(40) } }
const best = (p, re) => { const b = p.steps.at(-1).board, can = p.moves.filter((m) => !m.why_not), wins = (m) => (b.marks[m.source]?.wins ? 2 : 0), big = (m) => (b.marks[m.source]?.[m.placement] ?? 0) / 40; return [...can].sort((x, y) => (re.test(y.label) - re.test(x.label)) + wins(y) - wins(x) + big(y) - big(x))[0] }
const re = { place: /Whiskers/, choose: /Burglar|Duchess|Shadowloaf|Earl|Whispertoes/, kevin: /Kevin/, hold: /xx/ }[what]
let id = null, last = null, seed = Number(process.env.SEED ?? 1)
const from = seed
hunt: for (; seed < from + 60; seed++) {
  const made = []; let m = await deal(seed), p = await mine(m.id), seen = p.last
  while (!p.over) {
    const b = p.steps.at(-1).board
    if ((what === 'place' || what === 'choose') && b.phase === what && (what === 'place' || p.moves.filter((x) => x.kind === 'choose' && !x.placement).length > 2)) { id = m.id; break hunt }
    if (what === 'hold' && b.phase === 'lead' && b.turn >= Number(arg || 6)) { id = m.id; break hunt }
    const mv = best(p, re); await j(`/api/table/${m.id}/move`, { move: mv.id, at: p.last }); made.push(mv)
    p = await mine(m.id); const steps = (await j(`/api/table/${m.id}?since=${seen}`)).steps
    if (what === 'kevin') { const ran = steps.flatMap((s) => s.beats ?? []).filter((x) => x.sent_by && x.does === (arg || 'drives')); if (ran.length >= (arg ? 1 : 2) && ran.every((x) => x.side === ran[0].side)) {
      const again = await deal(seed); let q = await mine(again.id); for (const o of made.slice(0, -1)) { await j(`/api/table/${again.id}/move`, { move: o.id, at: q.last }); q = await mine(again.id) }
      if (q.moves.some((x) => x.id === made.at(-1).id)) { id = again.id; last = made.at(-1); break hunt } } }
    seen = p.last
  }
}
if (!id) { console.log('none found'); process.exit(1) }
console.log(what, size, id, 'seed', seed, last?.label ?? '')
const { page, shot, problems, close } = await open({ size, delay: 0 })
await page.addInitScript(() => { try { localStorage.setItem('hyperdraft:table:intro', JSON.stringify(['cats'])); localStorage.setItem('hyperdraft:table:lesson', JSON.stringify({ cats: null })) } catch { /* */ } })
await listenIn(page); await page.goto(`${base}/play/${id}`); await page.waitForSelector('.t-play', { timeout: 30000 }); await wait(5000)
const name = `${what}-${size}`, snap = (n) => shot(`${name}-${n}`), mid = async (sel) => { const b = await page.locator(sel).first().boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2] }
const press = async (sel) => { const [x, y] = await mid(sel); await (phone ? page.touchscreen.tap(x, y) : (await page.mouse.move(x, y, { steps: 5 }), await wait(200), page.mouse.click(x, y))); await wait(600) }
const button = async () => console.log('button:', (await page.locator('.t-end').first().innerText()).replace(/\n/g, ' '), JSON.stringify(await page.locator('.t-end').first().boundingBox()))
if (what === 'place') { await snap('asked'); await press('[data-place=bowl]'); await snap('picked'); await button(); await press('.t-end'); await wait(300); await snap('gone'); console.log('phase after:', (await mine(id)).steps.at(-1).board.phase) }
if (what === 'choose') { const p = await mine(id), one = p.moves.find((m) => m.kind === 'choose' && !m.placement); await snap('asked'); await button(); await press(`[data-thing="${one.source}"]`); await snap('picked'); console.log(one.label); await button() }
if (what === 'hold') { const p = await mine(id), b = p.steps.at(-1).board, to = await mid('[data-place=sunbeam]')
  for (const c of b.you.hand) { const [x, y] = await mid(`[data-thing="${c}"]`); await page.mouse.move(x, y); await wait(150); await page.mouse.down(); await page.mouse.move(...to, { steps: 8 }); await wait(700); const told = await page.locator('.cats-rivals > b').first(); console.log(b.cards[c].name, await told.getAttribute('aria-label'), '|', await told.getAttribute('data-say'), '|', await told.locator('.cats-mark').getAttribute('data-mark'), '| tickets', (await page.locator('.cats-ticket svg').evaluateAll((all) => all.map((e) => e.getAttribute('aria-label')))).join(' ')); await snap(b.cards[c].key); await page.mouse.move(x, y, { steps: 4 }); await page.mouse.up(); await wait(300) } }
if (what === 'kevin') {
  const f = await film(page, `./shots/${name}`, { width: phone ? 390 : 1100 }); f.mark('goes'); const a = await mid(`[data-thing="${last.source}"]`)
  await page.mouse.move(...a); await wait(100); await page.mouse.down(); await page.mouse.move(...(last.placement ? await mid(`[data-place=${last.placement}]`) : phone ? [190, 430] : [760, 600]), { steps: 8 }); await wait(200); await page.mouse.up()
  for (const at of [2400, 2400, 2400]) { await wait(at); f.mark('then') }
  const until = Date.now() + 14000; let n = 0, was = ''
  while (Date.now() < until) { const on = await page.evaluate(() => document.querySelector('.t-play')?.dataset.watching !== undefined); if (!on && n > 20) break; n++; await wait(100) }
  await wait(400); console.log(JSON.stringify(await f.end())); await page.locator('[aria-label="What happened"], .t-strip button').first().click(); await wait(700); await snap('log'); console.log((await page.locator('.t-log li li').allInnerTexts()).slice(-9).join('\n'))
  execFileSync(`${process.env.HOME}/venv/bin/python`, [`${process.env.HOME}/tools/sheet.py`, `./shots/${name}`])
}
console.log((await problems()).join('\n')); await close()
