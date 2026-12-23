// matches left standing in one state each: node park.mjs [name...]  ->  parked.json {name: id}
import fs from 'node:fs'
const S = 'http://127.0.0.1:8491', F = '~/lab/scp-8/parked.json', j = async (u, b) => (await fetch(S + u, b ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) } : undefined)).json(), wait = (ms) => new Promise((r) => setTimeout(r, ms))
const door = (b) => b.run && b.run.door !== null ? b.cards[b.run.door] : null, behind = (b) => { if (!b.run || b.run.office) return null; const c = b.cells.find((c) => c.place === b.run.place || c.place === `cell/${b.run.place}`) ?? b.cells[Number(String(b.run.place).split('/').pop()) - 1]; return c?.card ? b.cards[c.card] : null }
const T = [['graves', 'nightshift'], ['blackfiles', 'serpent'], ['graves', 'nightshift']]
const WANT = {
  nobody: ['t', (b, m) => door(b)?.shut && m.some((x) => x.kind === 'break' && /Nobody/.test(x.why_not ?? ''))],
  poor: ['t', (b, m) => door(b)?.shut && m.some((x) => x.kind === 'break' && x.why_not && !/Nobody/.test(x.why_not))],
  labyrinth: ['t', (b, m) => door(b)?.shut && /Labyrinth/.test(door(b).name)],
  shot: ['t', (b, m) => door(b)?.shut && door(b).door === 'shot' && m.some((x) => x.kind === 'break' && !x.why_not)],
  last: ['t', (b, m) => b.run && !b.run.office && b.run.door === null && b.active === 'you'],
  office: ['t', (b, m) => b.run && b.run.office && b.run.door === null && b.active === 'you'],
  knownlie: ['t', (b, m) => b.run && !b.run.office && behind(b)?.name && behind(b).kind !== 'monster'],
  house: ['t', (b, m) => !b.run && !b.question && m.filter((x) => x.kind === 'run' && !x.why_not).length >= 3 && b.you.hand_size >= 4 && b.you.hand.some((c) => /Press Conference|Leaked Photograph|Cold Trail/.test(b.cards[c]?.name))],
  close: ['g', (b, m) => b.run && m.some((x) => x.kind === 'close' && !x.why_not)],
  closepoor: ['g', (b, m) => b.run && m.some((x) => x.kind === 'close' && x.why_not)],
  heat: ['g', (b, m) => !b.run && !b.question && b.cells.filter((c) => c.card).length >= 2 && b.you.hand.length >= 4 && b.you.hand.some((c) => /Breach Drill|Emergency/.test(b.cards[c]?.name))],
}
Object.assign(WANT, {
  drop: ['g', (b, m) => m.some((x) => x.kind === 'drop')],
  press: ['g', (b, m) => b.question?.who === 'you' && b.question.kind === 'press'],
  crew: ['g', (b, m) => b.question?.who === 'you' && b.question.kind === 'crew'],
  find: ['t', (b, m) => b.question?.who === 'you' && b.question.kind === 'find'],
  back: ['t', (b, m) => b.question?.who === 'you' && b.question.kind === 'back'],
  dies: ['t', (b, m) => door(b)?.shut && door(b).door === 'shot' && b.you.hand_size < door(b).bite],
  crowd: ['g', (b, m) => !b.run && !b.question && b.foe.table.length >= 5],
})
const GUARD = [['nightshift', 'graves'], ['corridor', 'graves'], ['serpent', 'blackfiles']]
const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(WANT), out = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F)) : {}
const DECKS = process.env.DECKS ? [process.env.DECKS.split(' ')] : null
for (const name of names) { const [side, is] = WANT[name]; let found = null
  for (let seed = 1; seed <= 14 && !found; seed++) { const [deck, foe] = (DECKS ?? (side === 't' ? T : GUARD))[seed % (DECKS?.length ?? 3)], t = await j('/api/table', { game: 'scp', level: 'regular', seed, deck, foe_deck: foe }); const id = t.id; if (!id) { console.log(name, JSON.stringify(t).slice(0, 200)); break }
    for (let n = 0; n < 140; n++) { let p = await j(`/api/table/${id}`); for (let i = 0; i < 200 && !p.over && !(p.moves ?? []).some((m) => !m.why_not); i++) { await wait(60); p = await j(`/api/table/${id}`) } if (p.over) break
      const b = p.steps.at(-1).board, moves = p.moves.filter((m) => !m.why_not); if (is(b, p.moves)) { found = id; console.log(name, id, 'seed', seed, 'move', n, b.run ? door(b)?.name : ''); break }
      const r = name === 'drop' ? { draw: 0, end_turn: 5 } : side === 'g' ? { lock: 0, close: 1, play: 1.6, door: .7, lay: .9, heat: 2, gain: 3, draw: 3.2, leave: 1.1, end_turn: 9 } : { break: 0, way: 0, take: 2, open: 1, pick: 1, play: 1.5, run: 1.4, gain: 3.2, draw: 3.4, back: 8, end_turn: 9 }
      const m = [...moves].sort((x, y) => (r[x.kind] ?? 5) + ((n * 7 + x.id.length * 3 + seed) % 5) / 4 - (r[y.kind] ?? 5) - ((n * 7 + y.id.length * 3 + seed) % 5) / 4)[0]; const q = await j(`/api/table/${id}/move`, { move: m.id, at: p.last ?? p.steps.at(-1).n }); if (q.detail) { console.log(JSON.stringify(q).slice(0, 200)); break } } }
  if (found) { out[name] = found; fs.writeFileSync(F, JSON.stringify(out)) } else console.log(name, 'not found') }
