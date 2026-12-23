import { match, W } from './lib.mjs'
// the other findings: node rest.mjs <size> artazon|reign|ability|flag|last
const [size, what] = process.argv.slice(2)
const big = (m) => m.page.locator('.pk-end .t-end:visible').allInnerTexts()
const seek = async (deck, foe, test, rank, seeds = 14, max = 600) => { for (let k = 0; k < seeds; k++) { const m = await match({ size, deck, foe, seed: 3 + k }), s = await m.until(test, rank, max); if (s) { console.log(size, what, 'seed', 3 + k, 'turn', s.board.turn); return [m, s] } await m.close() } console.log('never', what); process.exit() }
const last = async (m) => (await m.now()).last
if (what === 'reign') {
  const [m, s] = await seek('Charizard', 'Miraidon', (s) => s.board.ask?.source === 'Infernal Reign' && s.board.ask.lay.many === 3 && s.board.you.bench.length > 1, { evolve: -1 })
  await m.show(); const { board: b, last: n } = await m.now(); await m.shot(`${size}-reign1`)
  await m.tap(await m.thing(b.you.bench[0], .5, .4)); await W(120); await m.tap(await m.thing(b.you.active, .5, .15)); await W(120); await m.tap(await m.thing(b.you.active, .5, .15)); await W(300)
  await m.shot(`${size}-reign2`); console.log(await big(m), 'made', (await last(m)) - n)
  await m.tap(await m.mid(`.t-play [data-thing="${b.you.active}"] .pk-less`)); await W(300); console.log(await big(m)); await m.tap(await m.mid('.pk-end .t-end')); await W(2500)
  const a = await m.now(); await m.shot(`${size}-reign3`); console.log('asked', a.board.ask?.words, a.board.cards[b.you.active].energy.length - b.cards[b.you.active].energy.length, a.board.cards[b.you.bench[0]].energy.length - b.cards[b.you.bench[0]].energy.length, await m.problems()); await m.close()
}
if (what === 'ability') {
  const [m, s] = await seek('Dragapult', 'Miraidon', (s) => s.moves.some((x) => x.kind === 'ability' && /Recon/.test(x.label) && s.board.you.bench.includes(x.source)), { ability: 9.7, evolve: 0 })
  await m.show(); const mv = s.moves.find((x) => x.kind === 'ability' && s.board.you.bench.includes(x.source)), n = await last(m)
  await m.tap(await m.thing(mv.source)); await W(700); await m.shot(`${size}-ability1`); console.log('first press spends', (await last(m)) - n)
  await m.tap(await m.mid('.t-choice .t-choice-one')); await W(1200); await m.shot(`${size}-ability2`); console.log('second press', (await last(m)) - n, (await m.now()).board.ask?.words, await m.problems()); await m.close()
}
if (what === 'artazon') {
  const [m, s] = await seek('Chien-Pao', 'Miraidon', (s) => s.moves.some((x) => x.kind === 'stadium') && s.board.turn > 6 && !s.board.ask, { stadium: 9.8, play: 2 })
  // use it until the deck has no fitting Basic
  let t = s; for (let k = 0; k < 900 && t; k++) { if (t.moves.some((x) => x.kind === 'stadium') && t.board.you.prize_cards_known && k > 0) { const st = await m.page.evaluate(async ([i, at]) => (await (await fetch(`/api/table/${i}/preview`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ move: 'stadium', at }) })).json()), [m.id, t.last]); if (st.ok && !st.board.ask) break } const o = t.last; await m.make([...t.moves].sort((a, b) => ({ bench: 0, stadium: t.board.turn > 8 ? 1 : 1, pick: 0, part: 0, evolve: 0, play: 3, ability: 4, energy: 2, retreat: 10, stop: 7, attack: 9.5, end: 9 }[a.kind] - { bench: 0, stadium: 1, pick: 0, part: 0, evolve: 0, play: 3, ability: 4, energy: 2, retreat: 10, stop: 7, attack: 9.5, end: 9 }[b.kind]))[0].id, t.last); t = await m.until(() => true) }
  if (!t) { console.log('over'); process.exit() }
  await m.show(); console.log('turn', t.board.turn, 'deck', t.board.you.deck)
  await m.tap(await m.mid('.pk-sign')); await W(700); await m.shot(`${size}-art1`); await m.tap(await m.mid('.t-choice .t-choice-one')); await W(1000); await m.shot(`${size}-art2`); console.log(await m.page.locator('.pk-shown').allInnerTexts(), (await m.now()).board.ask?.words); await W(2000)
  const a = await m.page.evaluate(async (i) => (await (await fetch(`/api/table/${i}`)).json()).steps.at(-1), m.id); console.log(a.label, JSON.stringify(a.beats), await m.problems()); await m.close()
}
if (what === 'flag') {
  const [m, s] = await seek('Festival', 'Charizard', (s) => s.board.you.no_stadium_on_its_turn && s.board.whose_turn === 'you', { attack: 9.5, stadium: 9 }, 25)
  await m.show(); await m.shot(`${size}-flag`); console.log(await m.page.locator('.pk-once > span').evaluateAll((all) => all.map((e) => `${e.title}${e.dataset.used !== undefined ? ' OUT' : ''}`)), s.board.you.hand.map((c) => s.board.cards[c].name).join(), await m.problems()); await m.close()
}
