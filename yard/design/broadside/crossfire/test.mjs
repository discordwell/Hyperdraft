// node test.mjs: the promises the page makes, on hundreds of random turns of every fight with every deck.
import * as T from './rules.mjs'
const rng = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const J = JSON.stringify, bad = [], count = {}
const say = (what, more) => { (count[what] = (count[what] || 0) + 1) === 1 && bad.push(what + ': ' + more) }
const freeze = (o) => { if (o && typeof o === 'object') { Object.freeze(o); Object.values(o).forEach(freeze) } return o }
const decks = Object.keys(T.DECKS), fights = T.FIGHTS.map((f) => f.id), t0 = Date.now()
let turns = 0, steps = 0, used = new Set(), ends = { won: 0, lost: 0 }

// ---- random fights: every step on frozen input, so that a rule that writes on what it was given throws
for (const fight of fights) for (const deck of decks) for (let seed = 1; seed <= 40; seed++) {
  const r = rng(seed * 977 + fight.length * 31 + deck.length), at = `${fight}/${deck}/${seed}`
  let s = freeze(T.start({ seed, fight, deck: T.DECKS[deck] })), twin = T.start({ seed, fight, deck: T.DECKS[deck] }), n = 0
  if (J(s) !== J(twin)) say('one seed, two fights', at)
  if (J(JSON.parse(J(s))) !== J(s)) say('state is not plain JSON', at)
  while (!T.over(s)) {
    if (++n > 60) { say('a fight does not end in 60 turns', at); break }
    for (let k = Math.floor(r() * 7); k > 0 && !T.over(s); k--) {
      const l = T.legal(s, r() < 0.3)
      if (l.filter((a) => a.kind === 'end').length !== 1) { say('not exactly one end', at); break }
      if (new Set(l.map((a) => a.key)).size !== l.length) say('two actions with one key', at + ' ' + l.map((a) => a.key).filter((x, i, z) => z.indexOf(x) !== i)[0])
      for (const a of l) if (a.kind !== 'end' && !(Number.isFinite(a.at?.[0]) && Number.isFinite(a.at?.[1]))) say('an action without a place', at + ' ' + a.key)
      const acts = l.filter((a) => a.kind !== 'end'); if (!acts.length) break
      const cards = acts.filter((a) => a.card), a = cards.length && r() < 0.65 ? cards[Math.floor(r() * cards.length)] : acts[Math.floor(r() * acts.length)]
      if (a.card) used.add(a.card)
      let q; try { q = T.step(s, a).state } catch (e) { say('step throws', `${at} ${a.key} ${e.message}`); break }
      if (J(q) !== J(T.step(s, a).state)) say('one action, two results', at + ' ' + a.key)
      if (q.en < 0 || q.steps < 0) say('spent what was not there', at + ' ' + a.key)
      s = freeze(q); steps++
    }
    if (T.over(s)) break
    // the forecast against the fight: both sides, where they stand, what they have left
    let f, e; try { f = T.forecast(s); e = T.step(s, { kind: 'end', key: 'end' }) } catch (x) { say('the end of the turn throws', at + ' ' + x.message); break }
    const q = e.state, born = new Set(e.events.filter((v) => v.e === 'arrive').map((v) => v.who))
    if (f.health !== Math.max(0, q.you.hp)) say('health is not as forecast', `${at} turn ${s.turn}: ${f.health} and ${q.you.hp}`)
    if (f.you.c !== q.you.c || f.you.heading !== q.you.h) say('you end elsewhere', at)
    const was = new Map(f.foes.map((x) => [x.id, x]))
    for (const x of q.foes) { const w = was.get(x.i); if (!w) { if (!born.has(x.i)) say('a foe nobody forecast', at) } else if (w.health !== x.hp || w.c !== x.c || w.heading !== x.h) say('a foe is not as forecast', `${at} turn ${s.turn} ${x.k}`) }
    for (const id of was.keys()) if (!q.foes.some((x) => x.i === id)) say('a foe forecast to live is dead', at)
    // what the page draws is made of events: added up they must give the same health
    let hp = s.you.hp; for (const v of e.events) if (v.who === 'you') { if (v.e === 'hurt') hp -= v.n; if (v.e === 'mend') hp += v.n }
    if (hp !== q.you.hp) say('the events do not add up to your health', `${at} ${hp} ${q.you.hp}`)
    const left = new Map(s.foes.map((x) => [x.i, x.hp])); for (const v of e.events) if (typeof v.who === 'number' && left.has(v.who)) { if (v.e === 'hurt') left.set(v.who, left.get(v.who) - v.n); if (v.e === 'mend') left.set(v.who, left.get(v.who) + v.n) }
    for (const x of q.foes) if (left.has(x.i) && left.get(x.i) !== x.hp) say('the events do not add up to a foe', `${at} ${x.k}`)
    const cells = [q.you.c, ...q.foes.map((x) => x.c), ...q.wrecks, ...q.rocks]; if (new Set(cells).size !== cells.length || cells.some((c) => c < 0 || c >= T.N)) say('two things in one hex', at + ' turn ' + s.turn)
    const all = [...q.hand, ...q.draw, ...q.disc].length, had = (Array.isArray(T.DECKS[deck]) ? T.DECKS[deck] : T.DECKS[deck].cards).length; if (all > had) say('more cards than the deck has', at)
    s = freeze(q); turns++
  }
  ends[T.over(s)]++
}
for (const id of Object.keys(T.CARDS)) if (!used.has(id) && decks.some((d) => (T.DECKS[d].cards || T.DECKS[d]).includes(id))) say('a card in a deck was never played', id)

// ---- turn one: can this hand get out unhurt? A small search over the turn, any deck, any fight.
const worst = {}
for (const fight of fights) for (const deck of decks) for (let seed = 1; seed <= 100; seed++) {
  const s = T.start({ seed, fight, deck: T.DECKS[deck] })
  let front = [s], best = s.you.hp - T.forecast(s).health; const seen = new Set()
  for (let d = 0; d < 5 && best > 0 && front.length; d++) {
    const next = []
    for (const x of front) for (const a of T.legal(x, d === 0)) if (a.kind !== 'end') { const q = T.step(x, a).state, k = J([q.you, q.foes, q.en, q.steps, q.hand, q.wrecks]); if (seen.has(k)) continue; seen.add(k); const loss = s.you.hp - (T.over(q) ? q.you.hp : T.forecast(q).health); best = Math.min(best, loss); next.push([loss, q]) }
    front = next.sort((a, b) => a[0] - b[0]).slice(0, 14).map((x) => x[1])
  }
  const w = worst[fight] ??= { n: 0, hurt: 0, most: 0, where: '' }; w.n++; if (best > 0) w.hurt++; if (best > w.most) { w.most = best; w.where = `${deck}/${seed}` }
  if (best > 3) say('an opening hand that cannot avoid harm', `${fight}/${deck}/${seed} loses ${best}`)
}
console.log(`${turns} turns, ${steps} acts, ${used.size} of ${Object.keys(T.CARDS).length} cards, random players: ${J(ends)}`)
console.log('turn one, least harm:', Object.entries(worst).map(([k, w]) => `${k} ${w.n - w.hurt} of ${w.n} unhurt, worst ${w.most}${w.where && ' (' + w.where + ')'}`).join('; '))
for (const b of bad) console.log('BROKEN', b, `(${count[b.slice(0, b.indexOf(':'))]} times)`)
console.log(bad.length ? 'FAILED' : 'ok', Math.round((Date.now() - t0) / 1000) + ' s')
process.exit(bad.length ? 1 : 0)
