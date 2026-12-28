// sight.js: ONE TABLE OF THE TURN. The board, End turn, both hulls and every box are drawn from it, and nothing of what will happen is read anywhere else. No picture and no word: it runs in node (sight.test.mjs).
// It works nothing out: `f` is END played on copies (future.js), `later` is what the rules have found that he can do in the turn after (../shadow/later.mjs), `ahead` what the next three ENDs take as things stand (`losses` of the rules).
// (24 December 2026, after the owner: "I find the battleship game a bit confusing; visually it can be kinda hard to see what's coming up." Until then four files read the events, each for itself, and each forgot something else.)
import { bodies } from './future.js'

const FACES = [[1, 0], [0, 1], [-1, 0], [0, -1]], same = (a, b) => String(a) === String(b)
/** How something ends that is gone for good. */
export const GONE = new Set(['destroyed', 'crushed', 'cut', 'fuel', 'lost', 'under' /* her own torpedo or mine that she comes over */])
const from = (g, a, o) => { const [u, v] = g.facing; return [g.at[0] + a * u - o * v, g.at[1] + a * v + o * u] }, END = { bow: [2.7, 0], stern: [-2.8, 0], port: [0, -0.8], starboard: [0, 0.8] }, ends = (g) => (g.long ? { ...END, bow: [g.long[1] - 0.3, 0], stern: [g.long[0] + 0.2, 0] } : END) /* half of a great ship: ../shadow/ends/halves.mjs */
const pose = (g) => g && { at: g.at, facing: g.facing }
export const turned = (a, b) => !!a && !!b && String(a.facing) !== String(b.facing)

/** What a blow brought, and who stopped how much of it: the armor of that side, what lay in that bay, or her bulkheads. The box of a number adds up to it. (2026-12-23: "−8 · Bombers ×2: 8 · Armor stops 2" was read as 6; three of them brought 12, the armor took 2 and the Gun that lay there 2.) */
const counts = (m, e) => { const all = e.n ?? (e.card ? e.stopped : e.dmg), kept = all - (e.armor ?? 0) - e.dmg; m.brought.set(e.by, [...(m.brought.get(e.by) ?? []), all]) /* blow by blow: two Guns are "Gun ×2: 6", for the card says 3 (act 2 by hand, 2026-12-24) */; for (const [who, n] of [['armor', e.armor], [e.card ?? 'bulkheads', kept]]) if (n > 0) m.stops.set(who, (m.stops.get(who) ?? 0) + n) }

const walked = new WeakMap()
/** One turn, walked through once and kept: { marks, crosses, blows, gone, dry }.
 *  marks: [{ to, place, at, n, by, of, all, brought, stops, armor, lost, then }], what goes from each part of her, from each side of him and from everybody small. Those on her add up to what End turn costs. all: what comes to a side of him, n of it goes through. lost: the cards that go with it. then: she has turned before it lands.
 *  crosses: [{ to, cells, bay, mine }], who and what is gone.
 *  blows: [{ by, id, bay, how, to, part, n, dmg, his, hurts, kills, stops, from, at, turned, pose }], every blow there is, hers and his. by: a key: an id, 'him:4' for his bay 4, 'him:bow' for his bow, 'him:port' and 'him:starboard' for his arms, 'rubble', 'cable'. from, at: the spaces it leaves and lands on. turned: whoever fires has come round before. pose: where the two great ships lie at that moment. stops: null, or { why: 'armor' | 'guard' | 'tough', who, more }. */
function walk(turn) {
  if (!turn) return { marks: [], crosses: [], blows: [], gone: [], dry: [] }
  if (walked.has(turn)) return walked.get(turn)
  const seen = turn.before, marks = new Map(), crosses = [], blows = [], gone = [], body = new Map(bodies(seen).map((b) => [b.id, b])), at = new Map([...body].map(([id, b]) => [id, b.at])), great = { me: seen.me, him: seen.him }, now = { me: pose(seen.me), him: pose(seen.him) }, first = seen.ships?.some((p) => p.done) ? 'hitrun' : 'seam' /* by whom a small foe is open already */
  const cell = (id) => at.get(id) ?? null, mine = (id) => id === 'me' || !!body.get(id)?.mine
  /** Which end of her was hit there, or which side, where no bay was: a number for her stern stood at her bow. (Act 2 by hand, 2026-12-24.) */
  const endAt = (c, g = now.me) => { if (!c) return 'bow'; const [dx, dy] = g.facing, [x, y] = [c[0] - g.at[0], c[1] - g.at[1]], a = x * dx + y * dy, o = y * dx - x * dy; return Math.abs(a) < 3 && o ? (o < 0 ? 'port' : 'starboard') : a < 0 ? 'stern' : 'bow' }
  const add = (to, place, spot, n, by) => { const k = `${to} ${place}`, m = marks.get(k) ?? { to, place, at: spot, n: 0, by: new Map(), brought: new Map(), stops: new Map(), lost: [], then: false }; marks.set(k, m); m.n += n; if (n) m.by.set(by, (m.by.get(by) ?? 0) + n); return m }
  const into = (place, along, n, all, by) => { if (!(all > 0) || !great.him) return null; const k = `him ${place}`, m = marks.get(k) ?? { to: 'him', place, n: 0, all: 0, u: 0, by: new Map(), brought: new Map(), stops: new Map(), lost: [], then: false }; marks.set(k, m); m.n += n; m.all += all; m.u += along * all; m.by.set(by, (m.by.get(by) ?? 0) + all); return m }
  const end = (to, side, n, by, on, e = { n, dmg: n, by }) => { if (!(n > 0 && great[to])) return null; const g = great[to], [a, o] = ends(g)[side] ?? ends(g).bow, along = on && !a ? Math.max(-2.7, Math.min(2.7, (on.at[0] + on.facing[0] * 3 - g.at[0]) * g.facing[0] + (on.at[1] + on.facing[1] * 3 - g.at[1]) * g.facing[1])) : a, m = to === 'him' ? into(END[side] ? side : 'bow', along, n, n, by) : add(to, side, from(g, along, o), n, by); counts(m, e); return m } // on: whose bow goes into that side, and where
  const poses = () => ({ me: now.me, him: now.him }), blow = (b) => { const was = blows.find((q) => q.by === b.by && q.to === b.to && q.part === b.part && b.how !== 'ram'); if (was) { was.n += b.n; was.dmg += b.dmg; was.kills ||= b.kills; was.times++; return was } const q = { kills: false, stops: null, times: 1, ...b, pose: poses() }; blows.push(q); return q }
  let gun = null, last = null, shot = null, met = null, thrown = null // the gun that goes off now, the last blow that landed, the shot of a small foe, the two torpedoes that run into each other, and the piece that she or he throws out (Jettison)
  /** A torpedo or a mine of hers is told by its card alone: which of them it was, the one whose way ends there now, and each has one blow. */
  const ran = (e) => { const all = e.t !== 'gone' && typeof e.by === 'string' ? [...body.values()].filter((b) => b.mine && (b.kind === 'torpedo' || b.kind === 'mine') && [b.card, b.kind].includes(e.by) && !blows.some((q) => q.id === b.id && q.to === e.to)) : [], near = (b) => (e.cell && b.at ? Math.hypot(b.at[0] - e.cell[0], b.at[1] - e.cell[1]) : 99); return all.find((b) => b.run?.some((r) => r.in === 1 && r.meets === e.to)) ?? all.sort((a, b) => near(a) - near(b))[0] }
  /** Who does this: a gun by its bay, everybody else by the own id. */
  const doer = (e) => {
    if (gun && (e.by === gun.card || e.t === 'gone')) return { by: `${gun.id}:${gun.bay}`, id: gun.id, bay: gun.bay, how: 'gun', from: gun.from, turned: turned(now[gun.id], great[gun.id]), his: gun.id !== 'me' }
    if (thrown && (e.by === 'jettison' || e.t === 'gone')) return { by: `${thrown.id}:scrap${thrown.face}`, id: thrown.id, how: 'scrap', from: thrown.from, his: thrown.id !== 'me' }
    const q = body.get(e.by) ?? ran(e); if (q) return { by: q.id, id: q.id, how: q.kind === 'torpedo' ? 'torpedo' : q.kind === 'mine' ? 'mine' : e.past === 'falls' ? 'falls' : q.id[0] === 'f' ? 'shot' : 'work', from: cell(q.id), start: q.at, his: !q.mine }
    if (e.by === 'rail' || e.by === 'reap') { const id = mine(e.to) ? 'him' : 'me', to = e.cell ?? cell(e.to), at = great[id] && to && great[id].cells.map((c, i) => [c, Math.hypot(c[0] - to[0], c[1] - to[1])]).sort((a, b) => a[1] - b[1])[0][0]; return { by: `${id}:${e.by}`, id, how: e.by, from: at || null, his: id === 'him' } } // the Deck Guard: from the side of whoever has it, right beside
    const arm = e.by === 'arm' && now.him && ((c, g) => ((c[1] - g.at[1]) * g.facing[0] - (c[0] - g.at[0]) * g.facing[1] < 0 ? 'port' : 'starboard'))(e.cell ?? cell(e.to) ?? now.him.at, now.him)
    return { by: arm ? `him:${arm}` : String(e.by), id: arm ? 'him' : e.by, how: e.by, from: null, his: e.by === 'arm' || e.to === 'me' || mine(e.to) }
  }
  for (const [i, e] of (turn.events ?? []).entries()) {
    if (/^(go|turn|shove)$/.test(e.t) && e.id != null) { if (e.at) at.set(e.id, e.at); if (now[e.id] && e.at) now[e.id] = { at: e.at, facing: FACES[e.face] ?? now[e.id].facing } }
    if (e.t === 'new' && e.piece) { body.set(e.piece.id, e.piece); at.set(e.piece.id, e.piece.at) }
    if (e.t === 'haul' && e.piece) at.set(e.piece.id, e.at) // a Hauler has set it down there
    if (e.t === 'scrap') thrown = { id: mine(e.id) ? 'me' : 'him', from: e.from, face: e.face }; else if (e.t !== 'hit' && e.t !== 'gone') thrown = null
    if (e.t === 'shot') { shot = e; last = null } else if (e.t === 'held') met = e; else if (!['hit', 'gone', 'shut'].includes(e.t)) shot = met = null
    if (e.t === 'gun') { const next = turn.events[i + 1], hits = next && (next.t === 'hit' && next.by === e.card || next.t === 'gone' && next.why === 'destroyed'); gun = gun?.id === e.id && gun.bay === e.bay ? { ...gun, ...(hits && { from: e.from, cells: e.cells }) } : { id: e.id, bay: e.bay, card: e.card, from: e.from, cells: e.cells }; last = null; continue }
    if (gun && !(e.t === 'hit' && e.by === gun.card) && !(e.t === 'gone') && !(e.t === 'work' && e.how === 'guard')) gun = null
    if (e.t === 'ram') {
      const hurts = [[e.by === 'both' ? 'me' : e.to, e.by === 'both' ? 'bow' : e.side ?? 'bow', e.dmg, e.by === 'both' ? null : e.by], [e.by === 'both' ? 'him' : e.by, 'bow', e.cost, null]]
      for (const [to, side, n, on] of hurts) { const m = end(to, side, n, 'ram', on && turn.after[on]); if (m && to === 'me' && turned(now.me, great.me)) m.then = true }
      const g = now[e.by === 'both' ? 'me' : e.by] ?? null; if (g) { const [x, y] = [g.at[0] + g.facing[0] * 3.6, g.at[1] + g.facing[1] * 3.6]; for (const [to, side, n] of hurts) if (great[to]) blow({ by: to === 'me' ? 'him:bow' : 'me:bow', id: to === 'me' ? 'him' : 'me', how: 'ram', to, part: side, n, dmg: n, his: to === 'me', from: null, at: [x, y] }) }
      continue
    }
    if (e.t === 'work' && e.how === 'guard') { const g = gun && e.by === gun.id ? doer({ t: 'gone' }) : doer({ by: e.by, to: e.to }); last = blow({ ...g, to: e.to, part: '', n: e.n, dmg: 0, at: cell(e.to), stops: { why: 'guard', who: e.id } }); continue }
    if (e.t === 'gone') {
      const lies = body.get(e.id), why = e.why; if (GONE.has(why) && (lies || great[e.id])) {
        const spot = e.at ?? cell(e.id), start = seen.me && bodies(seen).find((b) => b.id === e.id); gone.push({ id: e.id, mine: mine(e.id), why, at: spot, moved: !!start && !same(start.at, spot) && !great[e.id] })
        if (last?.to === e.id) last.kills = true
        else if (great[e.id]) { const b = blows.findLast((q) => q.to === e.id); if (b) b.kills = true } // bow to bow, and that was all she had left
        else if (why === 'destroyed' && gun) last = blow({ ...doer(e), to: e.id, part: '', n: 1, dmg: 1, at: spot, kills: true })
        else if (why === 'destroyed' && thrown) last = blow({ ...doer({ t: 'gone' }), to: e.id, part: '', n: 1, dmg: 1, at: spot, kills: true })
        else if (why === 'destroyed' && (shot || met?.by === e.id)) last = blow({ ...doer({ by: shot ? shot.id : met.id, to: e.id }), to: e.id, part: '', n: 1, dmg: 1, at: spot, kills: true })
        else if (why === 'destroyed') { const w = turn.events.slice(0, i).findLast((q) => q.t === 'work' && q.to === e.id && q.how !== 'guard' || q.t === 'hit' && q.to === e.id); if (w?.t === 'work') last = blow({ ...doer({ by: w.id }), to: e.id, part: '', n: 1, dmg: 1, at: spot, kills: true }); else { const b = w && blows.findLast((q) => q.to === e.id); if (b) b.kills = true } }
      }
      continue
    }
    if (e.t === 'work' && e.how === 'rob' && e.to === 'me' && great.me?.bays[e.bay]) { // his Burglar takes what lies in that bay of hers: she loses a card, like by any blow
      const c = great.me.bays[e.bay], m = add('me', e.bay, c.at, 0, e.id); m.lost.push(e.card); crosses.push({ to: 'me', bay: e.bay, cells: c.cells, mine: true }); last = blow({ ...doer({ by: e.id, to: 'me' }), how: 'rob', to: 'me', part: e.bay, side: c.side, n: 0, dmg: 0, lost: true, at: c.at }); continue
    }
    if (e.t !== 'hit') { if (e.t === 'work') last = null; continue }
    const g = great[e.to], src = doer(e)
    if (e.to === 'him' && g) { const c = g.bays[e.bay], place = e.side ?? c?.side ?? (e.cell && /^(ball|side)$/.test(e.by) ? endAt(e.cell, now.him) : 'bow'), m = into(place, c ? (c.at[0] - g.at[0]) * g.facing[0] + (c.at[1] - g.at[1]) * g.facing[1] : ends(g)[place][0], e.dmg, e.side ? e.n ?? e.dmg : e.dmg, e.by); if (m) counts(m, e); if (e.lost && c) { crosses.push({ to: 'him', bay: e.bay, cells: c.cells }); m?.lost.push(e.card) } last = blow({ ...src, to: 'him', part: e.bay >= 0 ? e.bay : place, side: place, n: e.n ?? e.dmg, dmg: e.dmg, lost: !!e.lost, at: e.cell }) }
    else if (g) {
      const c = g.bays[e.bay], o = c && (c.side === 'port' ? 1 : -1), place = c ? e.bay : e.side ?? endAt(e.cell), m = c ? add('me', e.bay, [c.at[0] - o * g.facing[1] * 0.75, c.at[1] + o * g.facing[0] * 0.75], e.dmg, e.by) : end('me', place, e.dmg, e.by, null, e); if (c) counts(m, e)
      if (e.lost && c) { crosses.push({ to: e.to, bay: e.bay, cells: c.cells, mine: true }); m.lost.push(e.card) } if (m && turned(now.me, great.me)) m.then = true
      last = blow({ ...src, to: 'me', part: place, side: c?.side ?? place, n: e.n ?? e.dmg + (e.stopped ?? 0), dmg: e.dmg, lost: !!e.lost, armor: e.armor ?? 0, at: e.cell })
    } else if (body.has(e.to)) {
      const n = e.dmg || e.n || 0; if (e.dmg > 0 || e.took > 0) { const spot = bodies(seen).find((b) => b.id === e.to)?.at ?? cell(e.to), had = (e.took ?? 0) - n; if (had > 0 && !marks.has(`${e.to} `)) counts(add(e.to, '', spot, had, first), { n: had, dmg: had, by: first }) /* what has stayed open there counts first (No Time to Weld, Hit and Run) */; const m = add(e.to, '', spot, n, e.by); counts(m, { n, dmg: n, by: e.by }); if (!e.dmg) { m.of = e.size; m.took = e.took } } // of: a foe that takes less than its size in a turn loses nothing by it
      last = blow({ ...src, to: e.to, part: '', n, dmg: e.dmg, at: cell(e.to) })
    }
  }
  for (const e of turn.gone ?? []) if (GONE.has(e.why) && body.has(e.id) && bodies(seen).some((b) => b.id === e.id)) crosses.push({ to: e.id, cells: body.get(e.id).cells, mine: e.id === 'me' || !!body.get(e.id).mine })
  for (const m of marks.values()) if (m.all) m.armor = great.him.armor?.[m.place]?.armor ?? 0, m.at = from(great.him, m.u / m.all, crosses.some((c) => c.to === 'him' && great.him.bays[c.bay]?.side === m.place) ? 0 /* a bay there has its cross: the number stands behind it, along the middle of him */ : END[m.place][1])
  // whether a blow comes to anything, and who stops it: by what its part loses this turn, by all of them together. With armor 4 both guns of 4 hurt, and not only the second
  const part = (b) => marks.get(`${b.to} ${b.to === 'him' ? b.side ?? b.part : b.part}`), dead = new Set(gone.map((q) => q.id))
  for (const b of blows) {
    const m = part(b), all = great[b.to] ? (m?.n ?? 0) > 0 || (m?.lost.length ?? 0) > 0 || b.lost : dead.has(b.to) || b.dmg > 0 && !m?.of
    b.hurts = !b.stops && all && (b.to === 'me' || mine(b.to)) /* her own Torpedo into her own ship is a loss like any other (act 2 by hand, 2026-12-24) */; if (b.stops || all) continue
    if (b.to === 'me') b.stops = { why: 'armor', who: 'me' }; else if (b.to === 'him') b.stops = { why: 'armor', who: 'him', more: (great.him.armor?.[b.side]?.armor ?? 0) - (m?.all ?? b.n) + 1 }
    else if (m?.of) b.stops = { why: 'tough', who: b.to, more: Math.max(1, m.of - (m.took ?? m.n)) }
  }
  const lost = new Set(crosses.filter((c) => c.bay === undefined).map((c) => c.to)), out = {
    marks: [...marks.values()].filter((m) => great[m.to] ? m.n || m.all || m.lost.length : !lost.has(m.to)), crosses: crosses.filter((c, i) => crosses.findIndex((o) => o.to === c.to && o.bay === c.bay) === i), blows, gone, dry: gone.filter((q) => q.why === 'fuel' && q.mine).map((q) => q.id) }
  walked.set(turn, out); return out
}
/** Of the turn as it goes with End turn: { marks, crosses }, as walk() has them. The marks on her add up to what End turn says that it costs, for both are read of the same events. */
export const taken = ({ turns: [turn] }) => walk(turn)

const sum = (l, f = (q) => q) => l.reduce((n, q) => n + f(q), 0)
/** The whole of it.
 *   now     [{ part, n, lost, by, then }]: with this End turn. part: her bay 0 to 5, 'bow', 'stern', 'port', 'starboard'. by: keys, as in `blows`
 *   next    [{ part, from, to, by, card, does }]: the turn after. from: on its way already; to: the most he can take; card: the most needs a card that he may hold; does: the keys of whoever would do it, as in `heat`, so that each number can be tied to them
 *   after   [{ part, n, does }]: the End turn after that, as things stand
 *   stays   the ids of all that lie when this turn is over where they lie now, and the same way round; leaves: of those that go away for good, as nobody's work
 *   spent   [{ to, side }]: at which bow a plate is gone when this turn is over, though it cost no hull
 *   doomed  [{ id, bay, mine, does }]: who is crushed under her, and what is lost in a bay of hers, not with this turn but with the one after
 *   top     { from, to, card, lost }: all of `next` together, as it stands on End turn. lost: it is all that she would have left
 *   left, worst   her hull after this turn, and after the next at the worst
 *   heat    Map(key -> 'now' | 'later'): 'now' strikes with this End turn, 'later' can in the turn after. Whoever is not in it can do neither
 *   pale    [{ id, kind, card, mine, big, at, face, from, comes, dead }]: everybody who will lie elsewhere, or the other way round, or is new. from: { at, face } where it lies now, or { of, bay } it leaves, or null: it comes from outside (`comes`), or out of a small foe beside it. dead: it goes there and is gone there
 *   steps   [{ id, part, n }]: his ships that can go on and strike in the turn after, and at which part of her; the largest first
 *   guns    his bays whose guns can strike her in the turn after if he goes straight on
 *   swings  [{ by, n }]: where he may turn in the turn after, and the most that it takes
 *   blows, gone, dry   as walk() has them
 *   his     [{ part, n, armor, all }], small [{ id, n, of, took, mine }]: what goes from each side of him, and from everybody small
 *   sure    whether `later` was there: until it is, `next` is only what is on its way */
export function sight(f, later = null, ahead = []) {
  const [turn, second] = f.turns, { blows, gone, dry, marks } = walk(turn), seen = f.seen, heat = new Map(), bay = (n) => (typeof n === 'number' ? n : null)
  const now = marks.filter((m) => m.to === 'me' && (m.n > 0 || m.lost.length)).map((m) => ({ part: m.place, n: m.n, lost: m.lost, then: m.then, by: blows.filter((b) => b.to === 'me' && b.part === m.place && b.hurts).map((b) => b.by) })), left = turn ? Math.max(0, turn.after.me.hull) : seen.me.hull
  /** What an END takes as things stand, by its parts: a bay where only that one is hit on its side. */
  const parted = (q) => (q?.sides ?? []).filter((s) => s.n > 0).map((s) => { const part = s.side.startsWith('falls') ? 'bow' : s.bays?.length === 1 ? s.bays[0] : s.side; return { part, side: s.side.startsWith('falls') ? 'bow' : s.side, n: s.n } }), coming = parted(ahead[1])
  const top = later && later.laid?.n > later.most ? { n: later.laid.n, who: later.laid.who, card: true } : later ? { n: later.most, who: later.by, card: false } : null, most = new Map()
  for (const w of top?.who ?? []) if (w.hull > 0) { const k = w.side ?? 'bow', q = most.get(k) ?? { part: k, to: 0, by: [] }; q.to += w.hull; q.by.push(w.id); most.set(k, q) }
  /** Whose blows of that END come to this part of her. */
  const strikes = (t, part) => [...new Set(walk(t).blows.filter((b) => b.to === 'me' && b.hurts && (b.part === part || b.side === part)).map((b) => b.by))]
  const over = !turn || turn.over != null, next = over ? [] : top && sum([...most.values()], (q) => q.to) >= sum(coming, (q) => q.n)
    ? [...most.values()].map((q) => { const mine = coming.filter((c) => c.side === q.part), n = sum(mine, (c) => c.n); return { part: mine.length === 1 && n >= q.to ? mine[0].part : q.part, from: Math.min(q.to, n), to: q.to, by: q.by, card: top.card } })
    : coming.map((q) => ({ part: q.part, from: q.n, to: q.n, by: [], card: false }))
  const third = f.turns[2], keysOf = (id, bays) => (id === 'guns' ? (bays ?? []).map((b) => `him:${b}`) : id === 'ram' ? ['him:bow'] : id === 'arm' ? ['port', 'starboard'].filter((k, i) => seen.him?.end?.arms?.[i]).map((k) => `him:${k}`) : [id])
  for (const m of next) m.does = [...new Set([...(second && m.from ? strikes(second, m.part) : []), ...(top?.who ?? []).filter((w) => w.hull > 0 && (w.side ?? 'bow') === m.part).flatMap((w) => keysOf(w.id, w.bays))])]
  const all = { from: Math.min(sum(next, (q) => q.from), sum(next, (q) => q.to)), to: sum(next, (q) => q.to), card: next.some((q) => q.card) }; all.lost = all.to > 0 && all.to >= left && !over
  if (!over) {
    const warm = (id, bays) => { for (const k of keysOf(id, bays)) if (!heat.has(k)) heat.set(k, 'later') }
    for (const w of later?.ways ?? []) if (!w.needs?.length) for (const q of w.who ?? []) if (sum(w.who.filter((o) => o.side === q.side), (o) => o.hull) > 0) warm(q.id, q.bays)
    for (const q of top?.who ?? []) if (q.hull > 0) warm(q.id, q.bays) // whoever is counted in the number is red, also when he needs a card or his Throttle for it: his guns stood in "up to −8" and had no rim (24 December 2026)
    if (second) for (const b of walk(second).blows) if (b.hurts) warm(b.id === 'him' && b.bay != null ? 'guns' : b.how === 'ram' ? 'ram' : b.how === 'arm' ? 'arm' : b.id, [b.bay]) // (an arm: which of the two is not known before he has gone)
    if (f.turns[2]) for (const b of walk(f.turns[2]).blows) if (b.hurts && b.to === 'me' && bay(b.bay) === null && b.id !== 'him') warm(b.id)
  }
  const was = new Map(bodies(seen).map((b) => [b.id, b])), born = new Map((turn?.events ?? []).filter((e) => e.t === 'new' && e.piece).map((e) => [e.piece.id, e]))
  for (const b of blows) if (b.hurts) {
    heat.set(b.by, 'now'); const sent = !was.has(b.id) && born.get(b.id)?.piece; if (!sent || sent.mine || born.get(b.id).bay != null) continue
    const from = [...was.values()].filter((q) => !q.mine && q.id !== 'him' && !/^(torpedo|mine)$/.test(q.kind)).map((q) => [q.id, Math.hypot(q.at[0] - sent.at[0], q.at[1] - sent.at[1])]).sort((m, n) => m[1] - n[1])[0]; if (from?.[1] < 2) heat.set(from[0], 'now') // whoever does everything twice (Wait for It) sends a torpedo that strikes in the same turn: it is its ship that one sees
  }
  const dead = new Map(gone.map((q) => [q.id, q])), pale = []
  if (turn) for (const b of bodies(turn.after)) {
    if (dead.has(b.id) || b.hull <= 0) continue; const q = was.get(b.id), e = born.get(b.id); if (q && same(q.at, b.at) && q.face === b.face) continue
    pale.push({ id: b.id, kind: b.kind, card: b.card, great: b.great, half: b.half, hull: b.hull, hullMax: b.hullMax, big: b.big, cells: b.cells, mine: b.id === 'me' || !!b.mine, at: b.at, face: b.face, from: q ? { at: q.at, face: q.face } : e?.bay != null ? { of: e.his ? 'him' : 'me', bay: e.bay } : null, comes: !!e?.due, dead: false })
  }
  for (const q of gone) { const b = was.get(q.id); if (q.moved && b && q.why !== 'fuel') pale.push({ id: q.id, kind: b.kind, card: b.card, great: b.great, hull: 1, big: b.big, cells: [q.at], mine: !!b.mine, at: q.at, face: b.face, from: { at: b.at, face: b.face }, comes: false, dead: true }) }
  const lie = new Map(turn ? bodies(turn.after).map((b) => [b.id, b]) : []), stays = [...was.values()].filter((b) => { const q = lie.get(b.id); return q && !dead.has(b.id) && same(q.at, b.at) && q.face === b.face }).map((b) => b.id), leaves = (turn?.gone ?? []).filter((e) => e.why === 'left' && was.has(e.id) && !was.get(e.id).mine && !/^(torpedo|mine)$/.test(was.get(e.id).kind)).map((e) => e.id)
  const spent = [...new Set((turn?.events ?? []).filter((e) => e.t === 'hit' && e.plate !== undefined).map((e) => e.to))].map((to) => ({ to, side: 'bow' }))
  const doomed = over || !second ? [] : [...walk(second).gone.filter((q) => q.why === 'crushed' && lie.has(q.id)).map((q) => ({ id: q.id, bay: null, mine: q.mine })), ...walk(second).blows.filter((b) => b.lost && b.to === 'me' && typeof b.part === 'number').map((b) => ({ id: 'me', bay: b.part, mine: true, does: strikes(second, b.part) }))].filter((q, i, l) => l.findIndex((o) => o.id === q.id && o.bay === q.bay) === i)
  const there = new Set((turn?.after?.ships ?? []).filter((q) => q.mine === false).map((q) => q.id)), steps = new Map(), swings = []
  if (!over) for (const w of later?.ways ?? []) if (!w.needs?.length) { for (const q of w.who ?? []) if (there.has(q.id) && q.hull > 0 && !(steps.get(q.id)?.n >= q.hull)) steps.set(q.id, { id: q.id, part: q.side ?? 'bow', n: q.hull, at: q.at ?? null }); if (w.by && w.most > 0 && seen.him?.sealed) swings.push({ by: w.by, n: w.most }) }
  const guns = [...new Set((later?.ways ?? []).filter((w) => !w.by && !w.needs?.length && !over).flatMap((w) => (w.who ?? []).filter((q) => q.id === 'guns' && q.hull > 0).flatMap((q) => q.bays ?? [])))]
  return {
    now, next, guns, after: over ? [] : parted(ahead[2]).map(({ part, n }) => ({ part, n, does: third ? strikes(third, part) : [] })), stays, leaves, spent, doomed, top: all, left, worst: Math.max(0, left - all.to), heat, pale, steps: [...steps.values()].sort((a, b) => b.n - a.n), swings, blows, gone, dry, sure: !seen.him || !!later || over,
    his: marks.filter((m) => m.to === 'him').map((m) => ({ part: m.place, n: m.n, all: m.all, armor: m.armor })), small: marks.filter((m) => m.to !== 'me' && m.to !== 'him').map((m) => ({ id: m.to, n: m.n, of: m.of ?? null, took: m.took ?? null, mine: !!was.get(m.to)?.mine })),
  }
}
