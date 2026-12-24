// The players that count Six Sides, on its own rules. Each takes a state and gives the keys of one turn, END not among them.
// They see what a person sees: what is aimed at her, where everybody will stand, and not which cards will be drawn.
import * as R from '../rules.mjs'

const K = R.KINDS, ALL = [0, 1, 2, 3, 4, 5], SIDE = Object.fromEntries(R.SIDES.map((n, i) => [n, i])), WHEEL = ['longSwing', 'safeSwing', 'returnFire']
const far = (q, r) => (Math.abs(q) + Math.abs(r) + Math.abs(q + r)) / 2, step = (s, k) => R.step(s, k).state, end = (s) => step(s, 'end'), live = (s) => s.foes.filter((f) => !K[f.kind].still)
const before = (s) => Object.fromEntries(Object.entries(R.before(s)).map(([id, on]) => [id, on.map((n) => SIDE[n])])), sideOf = (s, f) => ((f.h + 3 - s.h) % 6 + 6) % 6, double = (i) => (i % 3 ? 1 : 2), card = (k) => k.split(':')[1].split('#')[0]
/** What is about to hit each of her sides. */
const threat = (s) => { const t = [0, 0, 0, 0, 0, 0]; for (const f of s.foes) if (f.aim) { const i = sideOf(s, f); t[i] += K[f.kind].hit * double(i) } return t }

/** What a board is worth: her lights, the foes that are left, whether the hits to come are stopped, and what each foe has before it. */
export function worth(s) {
  const e = R.over(s); if (e === 'lost') return -1000 - (live(s).length + s.due.length) * 8; if (e === 'won') return 500 + s.hull * 6 - s.turn * 4
  let v = s.hull * 6 - s.turn * 2 - (live(s).length + s.due.length) * 9; const t = threat(s), b = before(s)
  if (s.reply & 4) for (const f of s.foes) if (f.aim) v += K[f.kind].hit * double(sideOf(s, f)) >= K[f.kind].size ? 8 : 3
  if (s.reply & 3) v += 3
  for (const i of ALL) { const n = s.side[i].reduce((a, c) => a + (c.left ?? 1), 0); v += Math.min(n, 4) * 1.2 - Math.max(0, t[i] - n) * 3 }
  for (const f of live(s)) { const z = K[f.kind].size, n = R.force(s, f), on = b[f.id].length; v += n >= z ? z * 3 : on ? n * 0.8 : 0; if (!on) v -= 0.5 * (far(f.q - s.q, f.r - s.r) - 4) }
  return v + (s.guard >= 0 ? 5 : 0) + (s.fighter ? 3 : 0) + s.hand.filter((c) => c !== 'charge').length * 0.6
}

/** The turns worth a thought: which sides fire, the Tug, two orders, the Fighters. */
function plans(s) {
  const L = R.legal(s), b = before(s), t = threat(s), out = [], fire = [[]], next = before(end(s))
  for (const i of ALL) if (L.some((k) => k.key === `fire:${i}`) && live(s).some((f) => b[f.id].includes(i))) for (const m of fire.slice()) fire.push([...m, i])
  const use = new Set(ALL.filter((i) => t[i] || Object.values(next).some((on) => on.includes(i)))); if (!use.size) for (const i of [1, 2, 4, 5]) use.add(i)
  const tug = s.guard < 0 ? undefined : t.map((n, i) => [n, i]).filter(([n, i]) => n && i !== s.guard).sort((x, y) => y[0] - x[0])[0]?.[1]
  const orders = (q, fired) => {
    const seen = new Set(), keys = R.legal(q).filter((k) => k.card && k.card !== 'guard' && k.card !== 'fighter'), plain = [...new Set(keys.filter((k) => k.key.startsWith('wheel')).map((k) => card(k.key)))].sort((x, y) => (x !== 'charge') - (y !== 'charge'))[0]
    return keys.map((k) => k.key).filter((k) => {
      const [what, uid, x] = k.split(':'), id = card(k), same = `${what}${id}${k.slice(what.length + uid.length + 1)}`
      if (what === 'lay' && !use.has(+x) && !fired.includes(+x) || what === 'wheel' && id !== plain && !WHEEL.includes(id) || seen.has(same)) return false
      return seen.add(same)
    })
  }
  for (const m of fire) {
    const q = m.reduce((a, i) => step(a, `fire:${i}`), s)
    if (m.length) { const after = end(q); if (live(s).every((f) => after.foes.some((o) => o.id === f.id))) continue } // a side fired for nothing is a side thrown away
    for (const to of tug === undefined ? [null] : [null, tug]) {
      const q1 = to === null ? q : step(q, `guard:${to}`), first = [...m.map((i) => `fire:${i}`), ...(to === null ? [] : [`guard:${to}`])], did = new Set(), one = orders(q1, m)
      if (!one.length) out.push({ keys: first, s: q1 })
      for (const a of one) {
        const q2 = step(q1, a), two = q2.left ? orders(q2, m) : []; if (!two.length) { out.push({ keys: [...first, a], s: q2 }); continue }
        for (const c of two) { const q3 = step(q2, c), h = JSON.stringify([q3.side, q3.wheel, q3.wheelBy, q3.reply, q3.foes.map((f) => [f.q, f.r]), q3.lure, q3.torps, q3.spot, [...q3.hand].sort()]); if (!did.has(h)) { did.add(h); out.push({ keys: [...first, a, c], s: q3 }) } }
      }
    }
  }
  const send = L.find((k) => k.kind === 'send')?.key; if (send) for (const p of out.slice(0, 400)) out.push({ keys: [...p.keys, send], s: step(p.s, send) })
  for (const { key } of L) if (key.startsWith('over')) for (const m of fire) out.push({ keys: [...m.map((i) => `fire:${i}`), key], s: step(m.reduce((a, i) => step(a, `fire:${i}`), s), key) })
  return out
}

/** Looks `deep` turns ahead and keeps the `wide` best boards of each, a fourth of them at most with the same wheel and the same sides that fire: without that, 20 of 48 voyages came home and not 33.
 *  How wide: of the same voyages THREE brought 49 of 100 home with 12 boards, 57 with 24, 68 with 48; and of 48 of them 33 with 48 boards and 34 with 192 (2026-12-22). So 48, for NEXT too: what is between the two players is how far they look.
 *  What will be drawn is not known: another deal each time. */
export function think(s, deep, wide = 48) {
  let beam = [{ s, first: null, v: 0 }]
  for (let d = 0; d < deep; d++) {
    const all = [], same = new Map(); for (const b of beam) { if (R.over(b.s)) { all.push(b); continue } for (const p of plans(b.s)) { const a = end(d ? R.guess(p.s, d * 7 + 3) : p.s); all.push({ s: a, first: b.first ?? p, v: worth(a) }) } }
    beam = []; for (const n of all.sort((x, y) => y.v - x.v)) { const k = `${n.first.s.wheel}|${n.first.s.fires}`, had = same.get(k) ?? 0; if (had >= wide / 4) continue; same.set(k, had + 1); if (beam.push(n) >= wide) break }
  }
  return beam[0].first.keys
}
/** NOW looks at this turn only, NEXT at one more, THREE at three: the three players of ../README.md's bar. */
export const PLAYERS = { NOW: (s) => think(s, 1, 1), NEXT: (s) => think(s, 2), THREE: (s) => think(s, 3) }
