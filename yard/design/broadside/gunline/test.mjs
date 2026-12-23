// node test.mjs : what the page promises is what happens, and no fight can stick.
import * as T from './rules.mjs'
let bad = 0, checks = 0
const ok = (c, what) => { checks++; if (!c) { bad++; if (bad < 25) console.log('NOT TRUE:', what) } }
const rng = (seed) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const J = JSON.stringify, t0 = Date.now(), decks = Object.keys(T.DECKS), fights = T.FIGHTS.map((f) => f.id)

// 1. The forecast, its events and the turn that follows agree, on both sides, on random turns of every fight and deck
let turns = 0, longest = 0, over12 = 0
for (const fight of fights) for (const deck of decks) for (let seed = 1; seed <= 12; seed++) {
  const r = rng(seed * 991 + fight.length), start = { seed, fight, deck: T.DECKS[deck] }
  let s = T.start(start), n = 0
  const log = []
  while (!T.over(s) && n++ < 1500) {
    const l = T.legal(s), ends = l.filter((a) => a.kind === 'end')
    ok(ends.length === 1, `${fight}/${deck}/${seed}: ${ends.length} ends`); ok(l.length <= 85, `${l.length} choices`)
    ok(new Set(l.map((a) => a.key)).size === l.length, `${fight}/${deck}: two choices share a key`)
    const a = r() < 0.22 ? ends[0] : l[Math.floor(r() * l.length)], was = J(s)
    const f = a.kind === 'end' ? T.forecast(s) : null, q = T.step(s, a)
    ok(J(s) === was, `${fight}/${deck}/${seed}: step changed its input on ${a.key}`)
    ok(J(T.step(JSON.parse(was), a).state) === J(q.state), `${fight}/${deck}/${seed}: a state read back from text plays differently`)
    if (f) {
      turns++
      ok(f.health === q.state.hp, 'forecast health')
      const hurt = q.events.filter((e) => e.t === 'hurt').reduce((x, e) => x + e.dmg, 0), hits = {}
      ok(Math.max(0, s.hp - hurt) === q.state.hp, `${fight}/${deck}/${seed} turn ${s.turn}: the blows shown (${hurt}) are not the health lost (${s.hp - q.state.hp})`)
      for (const e of q.events) if (e.t === 'hit') hits[e.to] = (hits[e.to] || 0) + e.dmg
      for (const g of s.foes) {
        const p = f.foes.find((o) => o.id === g.id), now = q.state.foes.find((o) => o.id === g.id)
        ok(p.health === (now ? now.hp : 0), `forecast of ${g.kind}`); ok(p.yields || p.health === Math.max(0, g.hp - (hits[g.id] || 0)), `${fight}/${deck}/${seed}: hits shown on ${g.kind} do not add up`)
        if (now) { const v = q.events.filter((e) => e.t === 'sail' && e.id === g.id).pop(), k = v ? v.path.length - 3 : 0; if (v) ok(v.path[k] === now.x && v.path[k + 1] === now.y, `${g.kind} is not where her course ends`) }
      }
      const v = q.events.find((e) => e.t === 'sail' && e.id === 'me'), k = v.path.length - 3
      ok(Math.abs(v.path[k] - q.state.me.x) < 0.002 && Math.abs(v.path[k + 1] - q.state.me.y) < 0.002, 'she is not where her course ends')
    }
    log.push(a.key); s = q.state
  }
  ok(T.over(s), `${fight}/${deck}/${seed}: the fight did not end`); longest = Math.max(longest, s.turn)
  let again = T.start(start); for (const key of log) again = T.step(again, T.legal(again).find((a) => a.key === key)).state
  ok(J(again) === J(s), `${fight}/${deck}/${seed}: the same seed and the same play gave another fight`)
}

// 2. Doing nothing, turn after turn, ends every fight too: foes hit harder from turn 12
for (const fight of fights) for (let seed = 1; seed <= 6; seed++) { let s = T.start({ seed, fight }); let n = 0; while (!T.over(s) && n++ < 80) s = T.step(s, { kind: 'end' }).state; ok(T.over(s), `${fight}/${seed}: drifting never ends`) }

// 3. She never stands still: every course is at least the shortest run, whatever is spent at the helm
for (const deck of decks) { let s = T.start({ seed: 3, fight: 'hard', deck: T.DECKS[deck] }); while (s.hand.length) s = T.step(s, { kind: 'helm', card: s.hand[0], i: 0 }).state; for (const l of [0, 1, 2, 50]) { const c = T.clamp(s, l, 0); ok(c.len >= T.K.SLOW, 'a run shorter than the shortest') } }

// 4. Every opening hand can bring turn one's damage to 2 or less
const best = (s) => { let b = 1e9; const r = T.reach(s); for (let l = r.lo; l <= r.hi && b > 0; l += 1) { const m = Math.min(270, T.most(s, l)); for (let t = -m; t <= m && b > 0; t += 10) b = Math.min(b, s.hp - T.forecast(T.step(s, { kind: 'move', len: l, turn: t }).state).health) } return b }
let worst = 0
for (const fight of fights) for (const deck of decks) for (let seed = 1; seed <= 25; seed++) {
  const s = T.start({ seed, fight, deck: T.DECKS[deck] }); let b = best(s)
  for (let i = 0; i < s.hand.length && b > 2; i++) { const q = T.step(s, { kind: 'helm', card: s.hand[i], i }).state; b = Math.min(b, best(q)); for (let j = 0; j < q.hand.length && b > 2; j++) b = Math.min(b, best(T.step(q, { kind: 'helm', card: q.hand[j], i: j }).state)) }
  worst = Math.max(worst, b); ok(b <= 2, `${fight}/${deck}/${seed}: turn one costs at least ${b}`)
}

// 5. What a foe's guns sweep belongs to her hull: pushed or turned, she hits her friends (found by hand: this is the joke of the game)
{ let s = T.start({ seed: 1, fight: 'first' }), n = 0; for (let seed = 1; seed < 40 && !n; seed++) { s = T.start({ seed, fight: 'hard' }); for (let i = 0; i < 5; i++) { const e = T.step(s, { kind: 'end' }); n += e.events.filter((v) => v.t === 'hit' && v.by !== 'me' && v.by !== 'fire').length; if (T.over(e.state)) break; s = e.state } } ok(n > 0, 'no foe ever hits a friend') }

// 6. Every card does something, wherever it may go
for (const c of Object.keys(T.CARDS)) {
  const d = T.CARDS[c]; ok(d.name && d.text && d.job && d.helm, c + ' lacks a word'); ok(Object.values(T.CARDS).filter((o) => o.text === d.text).length === 1, c + ' has a twin')
  for (const side of [...(d.sides || T.SIDES), 'helm']) { let s = T.start({ seed: 5, fight: 'hard', deck: Array(10).fill(c) }); const a = T.legal(s).find((q) => q.key === (side === 'helm' ? 'helm:' + c : `load:${c}:${side}`)); if (!a && d.cost > T.room(s, side)) continue; ok(a, `${c} cannot go to ${side}`); if (!a) continue; const q = T.step(s, a).state; ok(J(q) !== J(s), `${c} at ${side} changes nothing`); T.step(q, { kind: 'end' }) }
}
console.log(`${checks} checks on ${turns} turns in ${((Date.now() - t0) / 1000).toFixed(1)} s; longest random fight ${longest} turns; dearest opening ${worst}; ${bad ? bad + ' NOT TRUE' : 'all true'}`)
process.exit(bad ? 1 : 0)
