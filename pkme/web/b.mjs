import { match, W } from './lib.mjs'
const size = process.argv[2], only = (process.argv[3] ?? '').split(',').filter(Boolean)
const go = async (name, f) => { if (only.length && !only.includes(name)) return; try { await f() } catch (e) { console.log(size, name, 'FAILED', String(e).slice(0, 400)) } }
const front = '.pk-front[data-who=you] .pk-mon', theirs = '.pk-front[data-who=foe] .pk-mon'
const ready = (s) => { const a = s.board.you.active && s.board.cards[s.board.you.active]; return a?.name === 'Miraidon ex' && s.moves.some((m) => m.kind === 'ability' && m.source.endsWith(':ability')) && s.moves.some((m) => m.kind === 'attack') && s.moves.some((m) => m.kind === 'retreat') }
const seek = async () => { for (const seed of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) { const m = await match({ size, deck: 'Miraidon', foe: 'Gardevoir', seed }), s = await m.until(ready, keep, 260); if (s) { console.log(size, 'seed', seed, 'turn', s.board.turn); return [m, s] } await m.close() } return [] }
const keep = { pick: (m) => /Start with Miraidon/.test(m.label) ? -1 : 0, stadium: 2, play: (m) => /Switch|Prime|Research/.test(m.label) ? 9.8 : 3, ability: (m) => m.source.endsWith(':ability') ? 9.7 : 2, attack: 9.6, energy: (m, s) => m.targets[0] === s.board.you.active ? 0.2 : 1 }
await go('ability', async () => {
  const [m, s] = await seek(); if (!s) return console.log('no position'); await m.show()
  const box = () => m.mid('.pk-front[data-who=you] .pk-power', .5, .6), last = async () => (await m.now()).last
  const n = await last(); await m.shot(size + '-0')
  await m.tap(await box()); await W(900); await m.shot(size + '-1pressed'); console.log(size, 'one press spends', (await last()) - n, '| big:', await m.page.locator('.pk-end .t-end:visible').allInnerTexts())
  await m.tap(await m.mid(theirs, .5, .2)); await W(500); console.log(size, 'pressed elsewhere, big:', await m.page.locator('.pk-end .t-end:visible').allInnerTexts(), 'spent', (await last()) - n)
  await m.drag(await box(), await m.mid(theirs), { hold: 700, on: () => m.shot(size + '-2pull-theirs') }); await W(1200)
  const after = await m.page.evaluate(async (i) => (await (await fetch(`/api/table/${i}`)).json()).steps.slice(-8).map((x) => `${x.by} ${x.kind}`), m.id); console.log(size, 'pulled at theirs:', after.join(', ')); console.log(await m.problems()); await m.close() })
await go('retreat', async () => {
  const [m, s] = await seek(); if (!s) return console.log('no position'); await m.show()
  const box = await m.mid('.pk-front[data-who=you] .pk-power', .5, .6), n = (await m.now()).last
  await m.drag(box, await m.thing(s.board.you.bench[0]), { hold: 700, on: () => m.shot(size + '-3pull-bench') }); await W(900); await m.shot(size + '-3after')
  const t = await m.now(); console.log(size, 'pulled to the Bench: moves', t.last - n, 'active was', s.board.you.active, 'is', t.board.you.active, 'dialog', await m.page.locator('.t-choice').count())
  const c = m.page.locator('.t-choice .t-choice-one'); if (await c.count()) { await m.page.keyboard.press('Escape') }
  if (t.last === n) { await m.tap(await m.mid('.pk-front[data-who=you] .pk-power', .5, .6)); await W(700); await m.tap(await m.mid('.pk-end .pk-use')); await W(900); const u = await m.now(); console.log(size, 'big button uses it:', u.last - n, u.board.ask?.words); await m.shot(size + '-4used') }
  console.log(await m.problems()); await m.close() })
await go('wall', async () => {
  for (const seed of [4, 5, 6, 8, 9, 11, 12]) { const m = await match({ size, deck: 'Miraidon', foe: 'Gardevoir', seed })
    const s = await m.until((s) => { const a = s.board.you.active && s.board.cards[s.board.you.active]; return s.moves.some((x) => x.kind === 'end') && a?.attacks?.some((x) => x.nothing && x.paid) }, keep, 700); if (!s) { await m.close(); continue }
    await m.show(); await m.shot(size + '-5wall'); console.log(size, 'wall seed', seed, JSON.stringify(s.board.cards[s.board.you.active].attacks.map((a) => [a.name, a.now, a.nothing])), await m.page.locator('.t-reminder').allInnerTexts(), await m.problems()); await m.close(); return } console.log('no wall') })
await go('fallen', async () => {
  for (const seed of [4, 5, 6]) { const m = await match({ size, deck: 'Miraidon', foe: 'Charizard', seed })
    const s = await m.until((s) => s.board.ask && !s.board.you.active && s.board.turn > 0 && s.board.you.bench.length > 1); if (!s) { await m.close(); continue }
    await m.show(); await m.shot(size + '-6fallen'); const who = s.board.you.bench[1]; await m.drag(await m.thing(who), await m.mid('.pk-front[data-who=you]'), { hold: 500, on: () => m.shot(size + '-6drag') }); await W(1200)
    console.log(size, 'dragged to the front:', (await m.now()).board.you.active === who, await m.problems()); await m.shot(size + '-6after'); await m.close(); return } console.log('no fall') })
await go('gen', async () => {
  for (const seed of [4, 5, 6, 7, 8, 9]) { const m = await match({ size, deck: 'Miraidon', foe: 'Charizard', seed })
    const s = await m.until((s) => s.moves.some((x) => x.kind === 'play' && /Generator/.test(x.label)), {}, 400); if (!s) { await m.close(); continue }
    await m.show(); const g = s.moves.find((x) => /Generator/.test(x.label)); await m.drag(await m.thing(g.source), await m.mid('.pk-field', .5, .45)); const t0 = Date.now(); let first = 0, end = 0, shot = false
    while (Date.now() - t0 < 6000) { const n = await m.page.locator('.pk-shown[data-kind=look]').count(); if (n && !first) first = Date.now() - t0; if (n && !shot && Date.now() - t0 > first + 700) { shot = true; await m.shot(size + '-7gen') } if (!n && first) { end = Date.now() - t0; break } await W(30) }
    const u = await m.now(); if (!first) { console.log(size, 'seed', seed, 'hit or nothing:', u.board.ask?.words); await m.close(); continue }
    console.log(size, 'a miss shows its cards from', first, 'to', end, 'ms', await m.problems()); await m.close(); return } console.log('no miss') })
