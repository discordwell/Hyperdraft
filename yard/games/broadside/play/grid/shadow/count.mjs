// Counts on whole fights, faster than ../players/table.mjs because it plays core.mjs directly. What it found stands in README.md.
//   node shadow/count.mjs fights [who=three,once+,shot+,park] [deck=first] [lineup=convoy,last] [seeds=80]
//   node shadow/count.mjs cards  [plan=side,under,boats,pass] [seeds=80]     the last fights with what a plan took at the first offer, and with each card of the second. A voyage has two offers: with five or six cards of a plan in the deck, as it was counted until 22 December, no card is worth anything. cards=cold,match: these instead of the voyage's
//   node shadow/count.mjs road   [who=three,park] [lineup=channel,old] [seeds=12]     what the fights of the road (road.mjs) cost her of 12, with nearly the first deck, and how whoever is gone went
//   node shadow/count.mjs sail   [who=three,twice,once+] [plan=0,1,2,any,none] [seeds=16]     whole roads to the first wall, the same ones for each plan: how many open it, what is left of her at each stop, and where the others end
//   node shadow/count.mjs drill  [cards=hook,tug] [lineup=ferries,depot] [seeds=12]     each drilled card against the same card plain, and how often it does what only the drilled one can
//   node shadow/count.mjs uses   [who=three] [seeds=80]     every card and part of the offers: how often it does what it says in the very next fight, what a voyage with it wins, and how long a decided fight goes on
//   node shadow/count.mjs parts  [who=three] [plan=side,under,boats,pass] [seeds=80] [part=none,breech]     whole voyages, the last fight with each part and with none
// Also: add=hook,hook less=fighters (for fights: cards more, and kinds left out), foe=laden.size.8,card.mine.lies.4 (other numbers for a foe or a card), from=100 (first seed), left=10 (her lights at the start; for cards 6, what she has left on average when she comes to the last fight), cores=4.
import { isMainThread, parentPort, Worker } from 'node:worker_threads'
import { fileURLToPath } from 'node:url'
import * as C from './core.mjs'
import * as R from './rules.mjs'
import * as V from '../board/voyage.js'
import { road } from '../../run/road.mjs'
import { sailor } from '../../run/sailor.mjs'
const { CARDS, FOES, PARTS, RULES, clone } = C, D = C.B.dirs
if (process.env.UPS) Object.assign(R.FOES_OF, JSON.parse(process.env.UPS)) // other line-ups, to try: UPS='{"depot":[[0,"depot",14,8,2]]}'
for (const id of process.env.OUT?.split(',') ?? []) delete R.ROAD.cards[id] // without these cards in the offers of the road
if (process.env.PLACE) for (const [id, more] of Object.entries(JSON.parse(process.env.PLACE))) Object.assign(R.PLACE_OF[`road.${id}`] ??= {}, more) // another place for a fight of the road, to try: PLACE='{"open":{"falls":{"on":3,"by":2}}}'

// ------------------------------------------------ one turn as a plan: { cards: [[uid, bay, mark]], w, h }. w: 1 the wheel, 2 the Bow Tugs, 3 the telegraph, the sign says which way, 4 lights out, 5 lights out and the wheel; h: fire
const steer = (c, w) => !w || [0, C.wheel, C.pull, C.ring, C.hide, (q, by) => C.hide(q) && C.wheel(q, by)][Math.abs(w)](c, Math.sign(w))
export function go(s, p) {
  const c = clone(s), first = p.cards.findIndex(([uid]) => is(s, uid, 'watches')), cards = first < 0 ? p.cards : p.cards.filter((_, i) => i !== first)
  if (first >= 0) { const i = c.hand.findIndex((q) => q.uid === p.cards[first][0]); if (!C.lay(c, i, ...p.cards[first].slice(1))) return null } // it comes before everything it makes free
  if (!steer(c, p.w)) return null
  for (const [uid, b, at] of cards) { const i = c.hand.findIndex((q) => q.uid === uid); if (i < 0 || !C.lay(c, i, b, at)) return null }
  if (p.h && !C.fire(c)) return null
  C.end(c); c.dealt = afloat(s) - afloat(c); c.taken = (s.lights - c.lights) * 2; return c
}
const is = (s, uid, id) => C.plain(C.asNow(s, s.hand.find((c) => c.uid === uid).id)) === id
const afloat = (s) => [...s.foes, ...s.late].reduce((a, f) => a + FOES[f.kind].worth, 0), won = (c) => (c.over === 'won' ? 1 : c.over ? -1 : 0)
/** What a card is worth where it stands, when it does its work without firing. */
const STANDS = { deep: 8 }
/** What a position is worth to the players that look for a win. CARE: what a district is worth to whoever plays now. */
let CARE = 6
function value(s) {
  if (won(s) > 0) return 1000 + s.lights * 10 - s.turn * 3
  if (won(s) < 0) return -1000 + s.turn
  let v = s.lights * CARE + (s.steam ? -6 : 0) + (s.boats.length + s.tugs.filter(Boolean).length) * 4
  for (const f of [...s.foes, ...s.late]) v -= FOES[f.kind].worth * 1.6 + 8 + FOES[f.kind].hits * 2
  for (const q of [0, 3]) { let k = 0; for (let b = q; b < q + 3; b++) if (s.bays[b]) { v += 3; if (CARDS[s.bays[b].card].count) k++ } v += k * k * 2 + (C.fullSide(s, q) ? 12 : 0) }
  for (const c of s.bays) if (c) v += STANDS[C.plain(c.card)] ?? 0
  for (const f of s.foes) v -= 0.25 * Math.max(0, Math.abs(f.x - s.x) + Math.abs(f.y - s.y) - 6)
  for (const p of s.torps) v += p.mine ? 2 : -4
  return v
}
const helms = (s) => [0, ...(s.helm ? [] : [-1, 1]), ...(C.canPull(s) ? [-2, 2] : []), ...[-1, 1].filter((by) => C.canRing(s, by)).map((by) => by * 3), ...(C.canHide(s) ? [4, ...(s.helm || s.orders < 2 ? [] : [-5, 5])] : [])]
function places(s, id) {
  const now = C.plain(C.asNow(s, id)), at = C.marksOf(s, id); if (at.length || CARDS[now].now || now === 'fighters') return at.map((q) => [0, q])
  const g = C.grid(s); return [0, 1, 2, 3, 4, 5].filter((b) => C.canLay(s, id, b, g)).map((b) => [b])
}
/** The plans of a turn, best first by `score`: `width` go on to the next card, `keep` of each length are kept. */
function plans(s, score, width, keep, ways = helms(s)) {
  const out = []
  const all = s.easy || s.hand.some((c) => CARDS[C.asNow(s, c.id)].easy) // what becomes free by a card he lays now is tried, and `go` says whether it was
  for (const w of ways) for (const h of [0, 1]) {
    const left = all ? s.hand.length : s.orders - (Math.abs(w) === 5 ? 2 : Math.abs(w) === 1 ? C.helmCosts(s) : w ? 1 : 0) - (h ? C.fireCosts(s) : 0); if (left < 0) continue
    const run = (cards) => { const p = { cards, w, h }, c = go(s, p); return c && { ...p, s: c, v: score(c) } }
    let front = [run([])]; if (front[0]) out.push(front[0]); else front = [{ cards: [], w, h, v: -1e9 }]
    for (let k = 0; k < left + s.hand.filter((c) => !C.costs(s, c.id)).length; k++) {
      const next = [], seen = new Set()
      for (const p of front) {
        const used = new Set(p.cards.map((c) => c[0])), kinds = new Set()
        for (const c of s.hand) {
          const id = C.asNow(s, c.id); if (used.has(c.uid) || kinds.has(id)) continue; kinds.add(id)
          for (const [b, at] of places(s, c.id)) {
            const cards = [...p.cards, [c.uid, b, at]], key = cards.map((q) => `${C.asNow(s, s.hand.find((r) => r.uid === q[0]).id)}${q[1]}${q[2] ?? ''}`).sort().join()
            if (seen.has(key)) continue; seen.add(key); const q = run(cards); if (q) next.push(q)
          }
        }
      }
      if (!next.length) break
      front = next.sort((a, b) => b.v - a.v).slice(0, width); out.push(...front.slice(0, keep))
    }
  }
  return out.sort((a, b) => b.v - a.v)
}
/** The turns after this one, played quickly: the hand laid in this order wherever there is room. */
const RANK = ['breath', 'roll', 'hands', 'lids', 'double', 'bombers', 'powder', 'mine', 'swing', 'water', 'charge', 'cold', 'escort', 'gust', 'hook', 'echo', 'torpedo', 'fighters', 'deep', 'tug', 'shutter', 'anchor', 'winch']
function ahead(s, k) {
  if (s.over || !k) return value(s)
  const hand = s.hand.slice().sort((a, b) => RANK.indexOf(C.plain(a.id)) - RANK.indexOf(C.plain(b.id))); let best = -1e9
  for (const w of helms(s)) {
    let top = null, high = -1e9
    for (const h of [0, 1]) for (const order of [[0, 1, 2], [3, 4, 5], [1, 4, 0, 3]]) {
      const c = clone(s); steer(c, w); let left = c.orders - (h ? C.fireCosts(c) : 0)
      for (const q of hand) {
        const as = C.asNow(c, q.id), now = C.plain(as), costs = C.costs(c, q.id); if (left < costs) continue; const i = c.hand.findIndex((r) => r.uid === q.uid)
        if (now === 'fighters') { const f = c.foes.find((r) => r.took + C.flown(as, r) >= C.sizeOf(r)), p = f ? C.fid(f) : C.marksOf(c, q.id).find((r) => r[0] === 's'); if (p && C.lay(c, i, 0, p)) left--; continue }
        for (const b of order) if (!((now === 'tug' || now === 'powder') && c.bays[b]) && C.canLay(c, q.id, b) && C.lay(c, i, b)) { left -= costs; break }
      }
      if (h && !C.fire(c)) continue
      C.end(c, k === 1); const v = value(c); if (v > high) { high = v; top = c }
    }
    if (top) best = Math.max(best, k === 1 ? high : ahead(top, k - 1))
  }
  return best
}
/** Nobody knows the draw pile. */
const blind = (s) => { const c = clone(s); c.seed = (c.seed ^ (0x2a5f31 * 8)) >>> 0; c.deck = C.shuffle(c, c.deck.sort()); return c }
/** Every plan is followed one turn, and the best twelve of those one turn more. With only the first few plans of each kind by how the board stands at once, whoever looks three turns ahead never looked at 9 plans of 10: a Hook laid with the wheel over stands there like a Charge (22 December). */
const looks = (k) => (s, ways) => {
  const b = blind(s), wide = k ? 20 : 4; let list = plans(b, value, wide, wide, ways); if (won(list[0].s) > 0) return list[0]
  for (let far = 1; far <= k; far++) list = list.slice(0, far > 1 ? 12 : undefined).map((p) => ({ ...p, v: 0.25 * (p.at ?? p.v) + 0.75 * ahead(p.s, far), at: p.at ?? p.v })).sort((x, y) => y.v - x.v)
  return list[0]
}
const idle = (c) => { const q = { ...clone(c), hand: [] }, r = go(q, { cards: [], w: 0, h: 1 }) ?? go(q, { cards: [], w: 0, h: 0 }); return won(r) < 0 ? -100 : r.dealt - r.taken }
const by = (score) => (s, ways) => plans(s, (c) => (c.over ? won(c) * 500 : score(c, s)), 3, 1, ways)[0]
/** How far the nearest foe is from lying beside her, when she is at `at`: 0 when a bay can reach it. */
const off = (s, at) => { const [dx, dy] = D[at.face]; return Math.min(99, ...s.foes.map((f) => { const z = (FOES[f.kind].wide - 1) / 2, mx = f.x + z - at.x, my = f.y + z - at.y; return Math.max(0, Math.abs(mx * dx + my * dy) - 3.5) + Math.max(0, Math.abs(my * dx - mx * dy) - 1.5 - RULES.reach) })) }
/** The habit anybody has (the lead, 2026-12-22): nobody is beside me, so I turn, to where the nearest one will be beside me. Without it a player of this turn only sails straight on until the time is up. */
const turns = (look) => (s) => { if (s.helm || !s.foes.length || !off(s, s)) return look(s); const [a, b] = [-1, 1].map((w) => off(s, C.course(s, w))); return look(s, [a < b ? -1 : 1]) }
/** Loads, fires, and never touches the wheel. Until 22 December it put the wheel over whenever its bays were full, for no reason, and came down on ships by luck. */
const LOADS = by((c) => (c.dealt - c.taken * 2) * 0.5 + c.bays.reduce((a, b) => a + (b ? 3 + b.takes : 0), 0) + (c.boats.length + c.tugs.filter(Boolean).length) * 3)
/** three, twice, once: they look for a win three turns ahead, two, or this turn only. shot: this turn and the next shot. The others are dull on purpose. */
export const PLAYERS = {
  four: looks(3), three: looks(2), twice: looks(1), once: looks(0),
  shot: by((c) => c.dealt - c.taken + c.bays.filter(Boolean).length * 2 + idle(c)),
  park: (s) => LOADS(s, [0]),
  tail: by((c) => { const a = C.course(c); return (c.dealt - c.taken) * 0.5 - 3 * Math.min(...c.foes.map((f) => { const [dx, dy] = D[f.face]; return Math.abs(a.x - f.x + dx * 5) + Math.abs(a.y - f.y + dy * 5) + (a.face === f.face ? 0 : 3) }), 99) }),
  run: by((c) => { const a = C.course(c); return (c.dealt - c.taken) * 0.7 + 2 * Math.min(...c.foes.map((f) => Math.abs(a.x - f.x) + Math.abs(a.y - f.y)), 99) }),
}

/** Looks four turns ahead, and a district is worth more to it than a ship out of the way: a fresh player lost 4 of 12 on a whole road and was hardly ever afraid, where `three` pays 15 (23 December). */
PLAYERS.good = (s, ways) => { CARE = +(process.env.CARE ?? 24); try { return PLAYERS[process.env.QUICK ? 'three' : 'four'](s, ways) } finally { CARE = 6 } }
for (const who of ['once', 'shot', 'twice', 'three']) PLAYERS[`${who}+`] = turns(PLAYERS[who])

// ------------------------------------------------ jobs: { who, seeds: [first, how many], and a fight { lineup, deck, parts, left } or a voyage { own } }
const FREE = !!process.env.FREE // count at every turn of a road fight whether some order costs nothing
const play = (who, s, seen = null, each = null) => { while (!s.over && s.turn <= 40) { each?.(s); const p = PLAYERS[who](s); C.listen(seen); s = go(s, p); C.listen(null); seen?.push({ t: 'tick', big: [...s.foes, ...s.late].filter((f) => FOES[f.kind].worth > 12).length, all: s.foes.length + s.late.length }) } return s }
/** A card or a part did what its own words say, and not only what any card does. n: what the bay brought, before a full side doubled it. */
const DOES = {
  roll: (e) => e.t === 'gun' && e.full, breath: (e, n) => n > 1, hands: (e, n) => n > 1, echo: (e, n) => n > 1, escort: (e, n) => n > 2,
  hook: (e, n, next) => e.t === 'gun' && next.some((q) => q.is === 'held'), gust: (e, n, next) => e.t === 'gun' && next.some((q) => q.by === 'gust' || q.t === 'crash'),
  winch: (e) => e.t === 'use' && e.id === 'winch', deep: (e) => e.t === 'gone' && e.held?.length, torpedo: (e) => e.t === 'hit' && e.by === 'torpedo' && e.to !== 'me', tug: (e) => e.t === 'hit' && e.of === 'tug',
  telegraph: (e) => e.t === 'order' && e.what === 'speed', bowTugs: (e) => e.t === 'order' && e.tugs, breech: (e) => e.t === 'gun' && e.bay % 3 === 1 && e.full, grapnels: (e) => e.t === 'state' && e.is === 'quiet',
}
const till = (list) => { const i = list.findIndex((q) => q.t === 'gun'); return i < 0 ? list : list.slice(0, i) }
const does = (what, seen, parts) => { const mine = CARDS[what]?.count ? (e) => e.t === 'gun' && e.card === what : () => true; return seen.filter((e, i) => mine(e) && DOES[what](e, e.t === 'gun' ? (e.shot - (e.bay % 3 === 1 && e.full && parts.includes('breech') ? PARTS.breech.full : 0)) / (e.full ? 2 : 1) : 0, till(seen.slice(i + 1, i + 9)))).length }
/** Is there an order this turn that costs nothing at all, at this END and at the next one as the page foretells it with nothing more done? shown: no district. whole: and no card shot out of its bay. now: no district at this END. */
function free(s) {
  const out = { shown: 0, whole: 0, now: 0 }, b = blind(s)
  const end = (from, p) => { const heard = []; C.listen(heard); const c = go(from, p); C.listen(null); if (!c) return null; return { c, n: c.over === 'lost' ? 99 : Math.max(0, from.lights - c.lights), cards: heard.filter((e) => e.t === 'hit' && e.to === 'me' && e.lost && e.card && e.card !== 'tug').length } }
  for (const p of plans(b, (c) => { if (c.over) return won(c) * 99; const q = go({ ...clone(c), hand: [] }, { cards: [], w: 0, h: 0 }); return -(s.lights - c.lights) - (q.over === 'lost' ? 99 : c.lights - q.lights) }, 12, 12)) {
    const a = end(b, p); if (!a.n) out.now = 1; if (a.n || (out.whole && out.shown)) continue
    const z = a.c.over ? { n: 0, cards: 0 } : end({ ...clone(a.c), hand: [] }, { cards: [], w: 0, h: 0 }); if (!z.n) { out.shown = 1; if (!a.cards && !z.cards) out.whole = 1 }
  }
  return out
}
/** Turns from the end of the last big ship to the end of the fight. */
const tail = (seen) => { const turns = seen.filter((e) => e.t === 'tick'), i = turns.findIndex((e) => !e.big); return i < 0 ? 0 : turns.length - 1 - i }
const JOBS = {
  fight({ who, lineup, deck, parts, left, taken, seeds: [from, n] }) {
    const t = { n, won: 0, lights: 0, turns: 0, late: 0, crushed: 0, two: 0 }
    for (let i = from; i < from + n; i++) { const seen = [], s = play(who, C.newFight(i, R.FOES_OF[lineup], { deck, parts, left, taken }), seen), under = seen.filter((e) => e.t === 'gone' && e.why === 'crushed').length; t.crushed += under; t.two += under > 1; t.turns += s.turn; if (s.over === 'won') { t.won++; t.lights += s.lights } if (!s.over) t.late++ }
    return t
  },
  /** A fight of the road: what it costs her, how long it lasts, and how whoever is gone went. */
  road({ who, lineup, deck, parts = [], next = [], seeds: [from, n] }) {
    const t = { n, cost: 0, none: 0, five: 0, lost: 0, ends: 0, shown: 0, now: 0, whole: 0, turns: 0, under: 0, guns: 0, small: 0, wheel: 0, late: 0, news: 0, quiet: 0 }
    for (let i = from; i < from + n; i++) {
      const seen = [], s = play(who, R.start(i, lineup, 'hard', { deck, parts, next }), seen, FREE ? (q) => { const f = free(q); t.ends++; t.shown += f.shown; t.now += f.now; t.whole += f.whole } : undefined), cost = s.over === 'won' ? s.lightsMax - s.lights : s.lightsMax; t.cost += cost; t.none += !cost; t.five += cost >= 5; t.lost += s.over === 'lost'; t.late += !s.over; t.turns += s.turn - 1; const news = seen.filter((e) => e.t === 'drilled').length; t.news += news; t.quiet += !news; t.wheel += seen.filter((e) => e.t === 'order' && e.what === 'wheel' && e.is === 'given').length
      seen.forEach((e, k) => { if (e.t !== 'gone' || e.id[0] !== 'f' || e.why === 'left') return; const h = seen[k - 1]; t[e.why === 'crushed' ? 'under' : ['torpedo', 'bombers', 'fighters'].includes(h.by) ? 'small' : 'guns']++ })
    }
    return t
  },
  /** A run through three acts. */
  sail({ who, plan, seeds: [from, n] }) {
    const W = road(R), t = { n, open: 0 }, add = (k, v = 1) => { t[k] = (t[k] ?? 0) + v }
    for (let i = from; i < from + n; i++) {
      const sails = sailor(W, R, plan); let s = W.start(i)
      while (!s.end) {
        if (s.place !== 'fight') { s = sails(s); continue }
        const { fighting, hull } = s, at = (s.act + 1) * 100 + s.at, { kind } = W.stopAt(s); add(`at ${at}`, hull); add(`came ${at}`); add(`kind ${kind}`); add(`met ${fighting}`); if (kind === 'end') { add('cards', s.deck.length); add('jammed', s.deck.filter((c) => c === 'jammed').length); add('parts', s.parts.length); add('drilled', s.deck.filter((c) => C.plain(c) !== c).length) }
        const f = play(who, s.fight, null, FREE ? (q) => { const o = free(q); add(`turns ${kind}`); add(`shown ${kind}`, o.shown); add(`whole ${kind}`, o.whole); add(`turns ${fighting}`); add(`shown ${fighting}`, o.shown) } : null); if (!f.over) { add('late'); add(`lost ${fighting}`); break } // a fight that never ends
        const left = f.over === 'won' ? f.lights : 0; add(`paid ${fighting}`, hull - left); add(`pays ${kind}`, hull - left); if (!left) add(`lost ${fighting}`); if (!left) add(`ends ${at}`); s = W.stands(s, f, true)
      }
      if (s.end === 'won') { add('open'); add('left', s.hull) }
    }
    return t
  },
  /** The first fight once a seed; then for each card the second fight with it and the last one, and for each part the last one after a second fight without a card. */
  uses({ who, cards, parts, seeds: [from, n] }) {
    const t = {}, add = (k, v = 1) => { t[k] = (t[k] ?? 0) + v }
    const fight = (v, what) => { const seen = [], s = play(who, V.fight(R, v), seen); add('fights'); if (s.over === 'won') { add('ends'); add('tail', tail(seen)); add('long', tail(seen) > 2) } if (what) { const k = does(what, seen, v.parts) / (v.deck.filter((c) => c === what).length || 1); add(`${what} next`); add(`${what} uses`, k); add(`${what} none`, !k) } return s }
    for (let i = from; i < from + n; i++) {
      const v = V.sail(R, i), s = fight(v); if (s.over !== 'won') continue; const w = V.beaten(R, v, s)
      for (const c of [null, ...cards]) {
        const v2 = V.take(w, c, null), s2 = fight(v2, c), last = s2.over === 'won' && V.beaten(R, v2, s2); add(`${c} sailed`)
        if (!last) continue; if (fight(V.take(last, null, null)).over === 'won') add(`${c} won`)
        if (!c) for (const p of parts) { add(`${p} sailed`); if (fight(V.take(last, null, p), p).over === 'won') add(`${p} won`) }
        if (!c) add('came')
      }
    }
    return t
  },
  /** The first two fights once a seed, taking what is in `own` or nothing; then the last one with each part. */
  voyage({ who, own, parts, seeds: [from, n] }) {
    const t = { n, came: 0, late: 0, ...Object.fromEntries(parts.map((p) => [p, 0])) }
    for (let i = from; i < from + n; i++) {
      let v = V.sail(R, i), card = null
      for (let leg = 0; v && leg < 2; leg++) { if (leg) v = V.take(v, card, null); const s = play(who, V.fight(R, v)); v = s.over === 'won' && V.beaten(R, v, s); card = v && (own.find((c) => v.offer.cards.includes(c)) ?? null) }
      if (!v) continue; t.came++
      for (const p of parts) { const { over } = play(who, V.fight(R, V.take(v, card, p === 'none' ? null : p))); if (over === 'won') t[p]++; if (!over) t.late++ }
    }
    return t
  },
}
/** All jobs, cut in tens of seeds and spread over the cores; the answers come back added up, one for each job. */
async function count(jobs, cores, set) {
  const cut = jobs.flatMap((j, id) => Array.from({ length: Math.ceil(j.seeds[1] / 10) }, (_, k) => ({ ...j, set, id, seeds: [j.seeds[0] + k * 10, Math.min(10, j.seeds[1] - k * 10)] }))), out = jobs.map(() => ({}))
  await Promise.all(Array.from({ length: Math.min(cores, cut.length) }, () => new Promise((done, fail) => {
    const w = new Worker(fileURLToPath(import.meta.url)), next = () => { const j = cut.shift(); if (j) w.postMessage(j); else w.terminate().then(done) }
    w.on('error', fail); w.on('message', ({ id, t }) => { for (const k in t) out[id][k] = (out[id][k] ?? 0) + t[k]; next() }); next()
  })))
  return out
}

if (!isMainThread) parentPort.on('message', (j) => { for (const [kind, k, v] of j.set) (kind === 'rules' ? RULES : kind === 'voyage' ? R.VOYAGE : kind.startsWith('card.') ? CARDS[kind.slice(5)] : PARTS[kind] ?? FOES[kind])[k] = v; parentPort.postMessage({ id: j.id, t: JOBS[j.sail ? 'sail' : j.road ? 'road' : j.cards ? 'uses' : j.own ? 'voyage' : 'fight'](j) }) })
else if (process.argv[1] === fileURLToPath(import.meta.url)) {
  /** The first deck and what was chosen for one plan. `own`: what that plan takes on a voyage, best first. */
  const PLANS = {
    side: { add: ['roll', 'roll', 'breath', 'breath', 'hands'], own: ['roll', 'hands', 'breath', 'echo'] },
    under: { add: ['hook', 'hook', 'winch', 'winch', 'deep', 'gust'], own: ['winch', 'deep'] },
    pass: { add: [], own: [] }, // never a card
    boats: { add: ['escort', 'escort', 'escort', 'tug', 'tug', 'tug'], own: ['escort', 'tug'] },
  }
  const [what, ...rest] = process.argv.slice(2), o = { who: what === 'fights' ? 'three,once+,shot+,park' : 'three', deck: 'first', lineup: 'convoy,last', plan: 'side,under,boats', seeds: ['road', 'drill'].includes(what) ? 12 : what === 'sail' ? 16 : 80, from: 100, left: what === 'cards' ? 6 : 10, cores: 4, ...Object.fromEntries(rest.map((q) => q.split('='))) }
  const set = (o.foe ?? '').split(',').filter(Boolean).map((q) => { const l = q.split('.'), v = +l.pop(), k = l.pop(); return [l.join('.'), k, v] }), seeds = [+o.from, +o.seeds], ups = o.lineup.split(','), cores = +o.cores, pc = (a, b) => Math.round((100 * a) / (b || 1))
  if (what === 'fights') {
    const less = (o.less ?? '').split(','), deck = [...R.DECKS[o.deck].filter((c) => !less.includes(c)), ...(o.add ?? '').split(',').filter(Boolean)]
    const jobs = o.who.split(',').flatMap((who) => ups.map((lineup) => ({ who, lineup, deck, left: +o.left || undefined, seeds }))), out = await count(jobs, cores, set)
    jobs.forEach((j, i) => { const t = out[i]; console.log(`${j.who.padEnd(6)} ${j.lineup.padEnd(8)} wins ${pc(t.won, t.n)} of 100, ${(t.lights / (t.won || 1)).toFixed(1)} lights left, ${(t.turns / t.n).toFixed(1)} turns, ${(t.crushed / t.n).toFixed(1)} crushed, two or more in ${pc(t.two, t.n)} of 100${t.late ? `, ${t.late} of ${t.n} never end` : ''}`) })
  } else if (what === 'road') {
    const ids = o.lineup === 'convoy,last' ? R.ROAD.lineups.map((l) => l.id) : ups.map((u) => (R.FOES_OF[u] ? u : `road.${u}`)), DECKS = [['hands', 'breath'], ['escort', 'tug'], ['winch', 'deep']].map((q) => [...R.DECKS.first, ...q]) // the first deck and one card of each of two offers
    const jobs = ids.flatMap((lineup) => o.who.split(',').flatMap((who) => DECKS.map((deck, d) => ({ road: 1, who, lineup, deck, d, parts: (o.part ?? '').split(',').filter(Boolean), next: (o.next ?? '').split(',').filter(Boolean), seeds })))), out = await count(jobs, cores, set)
    console.log('fight          player costs   by deck: side, small, under   nothing  5 or more  lost   turns   wheel   crushed, by her guns, by small ships')
    for (const id of ids) for (const who of o.who.split(',')) { const mine = jobs.map((j, i) => [j, out[i]]).filter(([j]) => j.lineup === id && j.who === who).map(([, t]) => t), sum = (k) => mine.reduce((a, t) => a + t[k], 0), n = sum('n'), per = (k) => (sum(k) / n).toFixed(1).padStart(4), of = (k) => `${pc(sum(k), n)}`.padStart(3); console.log(`${id.replace('road.', '').padEnd(14)} ${who.padEnd(6)} ${per('cost')}            ${mine.map((t) => (t.cost / t.n).toFixed(1).padStart(4)).join(' ')}              ${of('none')}      ${of('five')}      ${of('lost')}    ${per('turns')}    ${per('wheel')}    ${per('under')}     ${per('guns')}          ${per('small')}${sum('late') ? `   ${sum('late')} never end` : ''}${FREE ? `   turns with a free order ${pc(sum('shown'), sum('ends'))}, that costs no card either ${pc(sum('whole'), sum('ends'))}, at this END ${pc(sum('now'), sum('ends'))}` : ''}`) }
  } else if (what === 'sail') {
    const plan = o.plan === 'side,under,boats' ? [0, 1, 2] : o.plan.split(',').map((p) => (/\d/.test(p) ? +p : p)), jobs = o.who.split(',').flatMap((who) => plan.map((plan) => ({ sail: 1, who, plan, seeds }))), out = await count(jobs, cores, set), KINDS = ['fight', 'hard', 'end']
    for (const who of o.who.split(',')) {
      const mine = out.filter((_, i) => jobs[i].who === who), t = {}; for (const q of mine) for (const k in q) t[k] = (t[k] ?? 0) + q[k]
      const keys = (w) => Object.keys(t).filter((k) => k.startsWith(`${w} `)).map((k) => k.slice(w.length + 1)), per = (a, b) => ((t[a] ?? 0) / (t[b] || 1)).toFixed(1), rows = keys('came').sort((a, b) => a - b)
      console.log(`${who}: ${pc(t.open, t.n)} of 100 won all three acts, ${t.n} runs; by plan ${mine.map((q, i) => `${R.ROAD.trades[plan[i]] ?? plan[i]} ${pc(q.open, q.n)}`).join(', ')}. ${per('left', 'open')} hull left there.${t.late ? ` ${t.late} never end.` : ''}`)
      console.log(`  ${((t['kind end'] ?? 0) / t.n).toFixed(1)} ends of an act a run, come to with ${per('cards', 'kind end')} cards, ${per('drilled', 'kind end')} refitted, ${per('jammed', 'kind end')} jammed, ${per('parts', 'kind end')} parts. She pays ${KINDS.map((k) => `${per(`pays ${k}`, `kind ${k}`)} in ${{ fight: 'a fight', hard: 'a hard one', end: 'the end of an act' }[k]} (${((t[`kind ${k}`] ?? 0) / t.n).toFixed(1)} a run)`).join(', ')}`)
      if (FREE) console.log(`  turns with an order that costs nothing at this END and the next, of 100: ${KINDS.map((k) => `${{ fight: 'a fight', hard: 'a hard one', end: 'the end of an act' }[k]} ${pc(t[`shown ${k}`] ?? 0, t[`turns ${k}`])} (no card either ${pc(t[`whole ${k}`] ?? 0, t[`turns ${k}`])})`).join(', ')}`)
      console.log(`  hull when a fight begins, by act and stop: ${rows.map((r) => `${r}: ${per(`at ${r}`, `came ${r}`)}`).join('  ')}\n  lost there, of 100 runs: ${rows.map((r) => `${r}: ${pc(t[`ends ${r}`] ?? 0, t.n)}`).join('  ')}`)
      console.log(`  each fight, what she pays, of 100 lost, times met${FREE ? ', of 100 turns with an order that costs nothing' : ''}: ${keys('met').sort((a, b) => t[`paid ${b}`] / t[`met ${b}`] - t[`paid ${a}`] / t[`met ${a}`]).map((k) => `${k.replace('road.', '')} ${per(`paid ${k}`, `met ${k}`)}/${pc(t[`lost ${k}`] ?? 0, t[`met ${k}`])}/${t[`met ${k}`]}${FREE ? `/${pc(t[`shown ${k}`] ?? 0, t[`turns ${k}`])}` : ''}`).join(', ')}`)
    }
  } else if (what === 'drill') {
    // the first deck, with one card more where it has none of that kind, against the same deck with that one card drilled
    const all = (o.cards ?? Object.keys(R.ROAD.drilled).join()).split(','), ids = o.lineup === 'convoy,last' ? ['ferries', 'depot', 'road.behind'] : ups, first = R.DECKS.first, swap = (d, id) => { const l = d.slice(); l[l.indexOf(id)] = R.ROAD.drilled[id]; return l }
    const decks = { '': first }; for (const id of all) { if (!first.includes(id)) decks[id] = [...first, id]; decks[`${id}2`] = swap(decks[id] ?? first, id) }
    const jobs = Object.entries(decks).flatMap(([d, deck]) => ids.map((lineup) => ({ road: 1, who: o.who, lineup, deck, d, seeds }))), out = await count(jobs, cores, set), of = (d) => { const l = out.filter((_, i) => jobs[i].d === d), sum = (k) => l.reduce((a, t) => a + t[k], 0); return { cost: sum('cost') / sum('n'), lost: pc(sum('lost'), sum('n')), news: sum('news') / sum('n'), quiet: pc(sum('quiet'), sum('n')), n: sum('n') } }
    console.log(`The first deck pays ${of('').cost.toFixed(1)} of 12 and loses ${of('').lost} of 100, ${of('').n} fights each: ${ids.join(', ')}\ncard       plain: pays, loses, does its own thing so often a fight     drilled: pays, loses, does the new thing so often, and never in so many of 100`)
    for (const id of all) { const a = of(decks[id] ? id : ''), b = of(`${id}2`); console.log(`${id.padEnd(10)} ${a.cost.toFixed(1).padStart(5)} ${String(a.lost).padStart(5)} ${a.news.toFixed(1).padStart(5)}      ${b.cost.toFixed(1).padStart(8)} ${String(b.lost).padStart(5)}      ${b.news.toFixed(1).padStart(12)} ${String(b.quiet).padStart(8)}`) }
  } else if (what === 'cards') {
    const copies = o.copies ?? R.VOYAGE.copies ?? 1, pool = o.cards?.split(',') ?? R.VOYAGE.cards.flat(), plan = o.plan.split(','), had = (p) => Array(+copies).fill(PLANS[p].own[0] ?? []).flat(), jobs = plan.flatMap((p) => [null, ...pool].flatMap((c) => ups.map((lineup) => ({ who: o.who, lineup, deck: [...R.DECKS.first, ...had(p), ...(c ? Array(+copies).fill(c) : [])], taken: c ? Array(+copies).fill(c) : [], left: +o.left, seeds, p, c })))), out = await count(jobs, cores, set)
    // The bare deck and every card on the same fights. The bare deck once had four times as many: then the luck of the few fights the cards shared moved all of them together (22 December).
    const rate = (p, c) => { let a = 0, n = 0; jobs.forEach((j, i) => { if (j.p === p && j.c === c) { a += out[i].won; n += out[i].n } }); return { r: a / n, n } }
    for (const p of plan) {
      const none = rate(p, null), by = pool.map((c) => { const q = rate(p, c); return { c, d: 100 * (q.r - none.r), e: 100 * Math.sqrt((q.r * (1 - q.r)) / q.n + (none.r * (1 - none.r)) / none.n) } }).sort((a, b) => b.d - a.d), sure = (way) => by.filter((q) => way * q.d > 2 * q.e).map((q) => q.c), offers = by.flatMap((a, i) => by.slice(i + 1).flatMap((b, k) => by.slice(i + k + 2).map((c) => [a, b, c])))
      console.log(`${p}${had(p).length ? `, with ${had(p).join(' and ')}` : ''}: wins ${(100 * none.r).toFixed(0)} of 100, ${none.n} fights each. ${+copies > 1 ? `${copies} more, in the first hand` : 'One more'}: ${by.map((q) => `${q.c} ${q.d > 0 ? '+' : ''}${q.d.toFixed(0)}`).join(', ')} (each ${by[0].e.toFixed(0)} either way)\n  surely better: ${sure(1).join(', ') || 'none'}. surely worse: ${sure(-1).join(', ') || 'none'}. Offers of three without a card that is surely better: ${pc(offers.filter((o) => !o.some((q) => q.d > 2 * q.e)).length, offers.length)} of 100`)
    }
  } else if (what === 'plans') {
    const plan = (o.plan === 'side,under,boats' ? 'pass,side,under,boats' : o.plan).split(','), jobs = plan.flatMap((p) => ups.map((lineup) => ({ who: o.who, lineup, deck: [...R.DECKS.first, ...PLANS[p].add], left: +o.left, seeds, p }))), out = await count(jobs, cores, set)
    console.log(plan.map((p) => `${p} ${ups.map((u) => { const t = out[jobs.findIndex((j) => j.p === p && j.lineup === u)]; return `${pc(t.won, t.n)}${t.late ? ` (${t.late} of ${t.n} never end)` : ''}` }).join('/')}`).join(', '))
  } else if (what === 'parts') {
    const parts = o.part ? o.part.split(',') : ['none', ...R.VOYAGE.parts.map((p) => p.id)], jobs = o.who.split(',').flatMap((who) => o.plan.split(',').map((p) => ({ who, own: PLANS[p].own, parts, seeds, p }))), out = await count(jobs, cores, set)
    jobs.forEach((j, i) => { const t = out[i]; console.log(`${j.who} ${j.p}: ${t.came} of ${t.n} voyages came to the last fight. Won with ${parts.map((p) => `${p} ${t[p]}`).join(', ')}${t.late ? `; ${t.late} of ${t.came * parts.length} last fights never end` : ''}`) })
  } else if (what === 'uses') {
    const [t] = await count([{ who: o.who, cards: R.VOYAGE.cards.flat(), parts: R.VOYAGE.parts.map((p) => p.id), seeds }], cores, set), line = (c) => `${c.padEnd(9)} ${(t[`${c} uses`] / t[`${c} next`]).toFixed(1)} times a fight (each copy), never in ${pc(t[`${c} none`], t[`${c} next`])} of 100; ${pc(t[`${c} won`] ?? 0, t[`${c} sailed`])} of 100 won`
    console.log(`After the first fight, a card (without one ${pc(t['null won'], t['null sailed'])} of 100 won, ${t['null sailed']} each):\n${R.VOYAGE.cards.flat().map(line).join('\n')}\nBefore the last fight, a part (without one ${pc(t['null won'], t.came)} of 100 won, ${t.came} each):\n${R.VOYAGE.parts.map((p) => line(p.id)).join('\n')}\nFrom the last big ship to the end: ${(t.tail / t.ends).toFixed(1)} turns, more than two in ${pc(t.long, t.ends)} of 100 fights`)
  } else console.log('fights, cards, uses or parts: see the first lines of this file')
}
