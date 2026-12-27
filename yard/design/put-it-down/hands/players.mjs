// Who plays it by itself. A plan is the keys before 'end'. The lazy ones know one thing; the looker weighs plans one, two or three turns ahead.
//   node players.mjs [fights each] [fight,...] [deck,...] [turns looked at,...]     (1: this turn; 2: and the next; 3: and the one after)
import { start, legal, step, FIGHTS, DECKS, CARDS } from './rules.mjs'
import { pathToFileURL } from 'node:url'

const has = (s, k) => legal(s).find((l) => l.key === k || l.key.startsWith(k))
const playOf = (s, names) => { for (const n of names) { const m = legal(s).find((l) => l.kind === 'card' && CARDS[s.hand.find((h) => h.id === l.key.split(':')[1]).card] === CARDS[n]); if (m) return m.key } }
const WALKS = ['instep', 'heave', 'stride', 'three', 'wind']
const safeToHold = (s) => { const e = step(s, 'end'); return !e.events.some((x) => x.t === 'drop') }

// Lazy plans: state in, next key out.
export const lazy = {
  // Never puts it down of his own will.
  'always up'(s) { if (!s.up) return playOf(s, ['andup', 'three']) ?? (has(s, 'lift') ? 'lift' : has(s, 'push:')?.key ?? 'end'); const k = playOf(s, WALKS) ?? (has(s, 'walk') ? 'walk' : null); if (k) { const n = step(s, k).state; if (n.over || safeToHold(n)) return k } return 'end' },
  // Leaves it standing and talks to them until nobody is left or his nerve is.
  'always down'(s) { if (s.up) return 'down'; return playOf(s, ['tea', 'round', 'ask', 'no', 'lid', 'shoulder', 'hum', 'louder']) ?? has(s, 'clear:')?.key ?? has(s, 'push:')?.key ?? 'end' },
  // A turn up, a turn down, whoever is there.
  'by turns'(s) { if (s.turn % 2) return lazy['always up'](s); return lazy['always down'](s) },
  // Walks until the arms are nearly gone, then stands until they are full.
  'walk and rest'(s) {
    if (s.up) { const k = playOf(s, WALKS) ?? (has(s, 'walk') ? 'walk' : null); if (s.steps === 0 && !safeToHold(s)) return 'down'; if (k) { const n = step(s, k).state; if (n.over || safeToHold(n)) return k } return 'end' }
    if (s.arms.ida >= s.armsMax.ida - 1 && has(s, 'lift')) return 'lift'
    return playOf(s, ['spit', 'no', 'shoulder']) ?? has(s, 'clear:')?.key ?? 'end'
  },
}

export function value(s) {
  if (s.over === 'won') return 1000 + s.nerve * 3
  if (s.over === 'lost') return -1000 + s.pos
  let v = s.nerve * 3 + s.pos * 2.2 + (s.arms.ida + s.arms.bo) * 0.9 - s.things * 4 - s.seals * 9 - (s.sitting ? 6 : 0) - (s.up ? 0 : s.stood * 2)
  for (const p of s.people) v -= 7 + p.want * 1.3 - (p.kind === 'pupil' ? p.did * 5 : 0)
  v += s.stays.straps * 8 + s.stays.tea * 8 + s.stays.louder * 7 + s.stays.instep * 3 + (s.handsMax.ida - 2) * 8
  return v
}
const sig = (s) => s.up + '|' + s.pos + '|' + s.nerve + '|' + s.calm + '|' + s.arms.ida + ',' + s.arms.bo + '|' + s.hands.ida + ',' + s.hands.bo + '|' + s.off.ida + s.off.bo + '|' + s.things + s.seals + s.sitting + '|' + s.people.map((p) => p.id + p.x + ',' + p.want).join() + '|' + s.hand.map((h) => h.card).sort().join() + '|' + Object.values(s.stays)

// All the ways to spend one turn, narrowed: a beam over the states inside the turn; gives [{keys, after}] with 'end' played.
export function plans(s, wide, keep) {
  let front = [{ s, keys: [] }]; const seen = new Set([sig(s)]), ends = []
  for (let depth = 0; depth < 12 && front.length; depth++) {
    const next = []
    for (const f of front) for (const l of legal(f.s)) {
      const n = step(f.s, l.key).state, keys = [...f.keys, l.key]
      if (l.key === 'end' || n.over) { ends.push({ keys, after: n, v: value(n) }); continue }
      const g = sig(n); if (seen.has(g)) continue; seen.add(g)
      next.push({ s: n, keys, v: value(n) + (n.up !== s.up ? 3 : 0) })
    }
    // Both states keep a place in the beam: otherwise the looker forgets that it can be set down.
    next.sort((a, b) => b.v - a.v); const ups = next.filter((n) => n.s.up).slice(0, wide), downs = next.filter((n) => !n.s.up).slice(0, wide)
    front = [...ups, ...downs]
  }
  ends.sort((a, b) => b.v - a.v)
  const u = ends.filter((e) => e.after.up).slice(0, keep), d = ends.filter((e) => !e.after.up).slice(0, keep)
  return [...u, ...d].sort((a, b) => b.v - a.v)
}
// The looker does not know the next hand: it looks at another shuffle than the true one.
const blind = (s, salt) => { if (s.over) return s; const c = { ...s, rng: s.rng ^ salt }, pool = [...s.hand, ...s.draw], n = s.hand.length; let r = salt; for (let i = pool.length - 1; i > 0; i--) { r = Math.imul(r ^ r >>> 13, 0x5bd1e995) + i | 0; const j = (r >>> 0) % (i + 1); [pool[i], pool[j]] = [pool[j], pool[i]] } c.hand = pool.slice(0, n); c.draw = pool.slice(n); return c }
export function lookTurn(s, ahead, wide = 14, keep = 5) {
  const mine = plans(s, wide, keep); if (ahead <= 1) return mine[0]
  let best = null
  for (const m of mine) {
    if (m.after.over) { const v = m.v; if (!best || v > best.v2) best = { ...m, v2: v }; continue }
    let v2 = 0; const tries = ahead === 2 ? 2 : 1
    for (let t = 0; t < tries; t++) { const l = lookTurn(blind(m.after, 977 * (t + 1) + s.turn), ahead - 1, 6, 3); v2 += (l.v2 ?? l.v) / tries }
    if (!best || v2 > best.v2) best = { ...m, v2 }
  }
  return best
}

export function game(who, opt, ahead) {
  let s = start(opt), guard = 0
  while (!s.over && s.turn < 30 && guard++ < 600) {
    if (who === 'looker') for (const k of lookTurn(s, ahead).keys) { s = step(s, k).state; if (s.over) break }
    else s = step(s, lazy[who](s)).state
  }
  return s
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const n = +(process.argv[2] ?? 60), fights = (process.argv[3] ?? 'first,hard,boss').split(','), decks = (process.argv[4] ?? 'plain,keepup,leaveit,updown').split(',')
  const looks = (process.argv[5] ?? '1,2').split(',').map(Number)
  for (const fight of fights) for (const deck of decks) {
    const row = []
    const run = (name, who, ahead, k) => { let won = 0, turns = 0, nerve = 0, stair = 0; for (let i = 1; i <= k; i++) { const s = game(who, { seed: i, fight, deck }, ahead); if (s.over === 'won') { won++; turns += s.turn; nerve += s.nerve; stair += s.pos >= s.len } } row.push(`${name} ${Math.round(100 * won / k)}%${won ? ` (${(turns / won).toFixed(1)}t ${Math.round(nerve / won)}n ${Math.round(100 * stair / won)}s)` : ''}`) }
    for (const w of Object.keys(lazy)) run(w, w, 0, n * 2)
    for (const a of looks) run('look' + a, 'looker', a, a > 1 ? Math.min(n, 24) : n)
    console.log(fight.padEnd(6), deck.padEnd(8), row.join(' | '))
  }
}
