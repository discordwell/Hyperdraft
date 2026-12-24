// What the turn after this one can take of her hull. Nobody knows what he will do; what he can do lies open: his ships that are out, his guns, what is on its way. (A fresh player, 2026-12-23: End turn said "next turn -1", and it was 7.)
// Only for a match, asked by see() in rules.mjs. The cards he has not laid are not in it, nor a part of his that moves his whole ship. Left out as well, for it takes two of his to do it: that he breaks a ship of hers that stands before his guns, and then fires.
import { B, CARDS, D, IN, PARTS, RULES, W, armorAt, canFire, canLoad, clone, course, fire, grid, reload, twice } from './core.mjs'
import { them } from './duel.mjs'
import { facing, partOf, rel, send, sid, ways } from './ships.mjs'

const SIDES = ['port', 'starboard', 'bow', 'stern'], sideOf = (at) => (typeof at === 'number' ? (at < 3 ? 'port' : 'starboard') : at), sideBy = (her, way) => ['stern', 'port', 'bow', 'starboard'][(way - her.face + 4) % 4], ROOM = { bow: 3, stern: 3 } // so many small ships find a place there
/** What lies in bay b takes a blow whole. With Bunkers it costs her as well. */
const takes = (her, b) => b >= 0 && !!her.bays[b] && !her.parts.includes('bunkers')
/** What one of his ships could do to her next turn, by the side it does it to: { id, to: { side: { n, m, open } }, past, more }. n: its blow. m: a second one, when it is told to work twice. open: it can get to a bay with nothing in it, or to her bow or stern. past: what goes past her armor, a mine under her keel. t: his ship is `me` in it. */
function reachOf(t, p, g, swept) {
  const K = CARDS[p.card], to = {}, all = p.held ? new Map() : ways(t, p, g), at = [[p.x, p.y], ...[...all.keys()].map((n) => [n % W, Math.floor(n / W)])], her = t.him, body = K.bursts ? B.cells({ shape: 'her', at: [her.x, her.y], face: her.face }) : []
  const near = new Set(), add = (side, n, m, open) => { const q = to[side] ??= { n: 0, m: 0, open: false }; q.n = Math.max(q.n, n); q.m = Math.max(q.m, m); q.open ||= open }
  const hits = K.hits && !(K.loads && p.load <= 0) ? K.hits : 0, again = hits && !(K.loads && p.load < 2) ? hits : 0
  const sends = K.sends && p.age % K.sends === 0 ? CARDS.torpedo.hits + (t.parts.includes('magazine') ? PARTS.magazine.hits : 0) : 0
  const flies = (x, y, way, left, turns, beside) => {
    const [dx, dy] = D[way], brings = (side) => add(side, sends + (beside ? hits : 0), sends + (beside ? again : 0), true)
    for (let i = 1; i <= left; i++) {
      if (turns) for (const q of [way + 1, way + 3]) flies(x + dx * (i - 1), y + dy * (i - 1), q % 4, left - i + 1, turns - 1, beside)
      const a = x + dx * i, b = y + dy * i, v = IN(a, b) ? g[b * W + a] : 5; if (v === 3) brings(sideBy(her, way)); if (v && v < 70) return
    }
    if (swept[(y + dy * left) * W + x + dx * left]) brings('bow') // it lies where she goes, and she runs over it
  }
  for (const [x, y] of at) {
    const part = partOf(her, x, y); if (part !== null) near.add(sideOf(part)); if (part !== null && hits) add(sideOf(part), hits, again, !takes(her, part))
    if (K.bursts && typeof part === 'number' && her.shut[part] !== 'taken' && !her.parts.includes('rail')) { const done = x === p.x && y === p.y && p.boards === `him${part}` ? p.boarded : 0; add(sideOf(part), done + 1 >= K.boards ? K.bursts : 0, done + 1 < K.boards && done + 2 >= K.boards ? K.bursts : 0, true) } // the bay it takes blows up
    if (K.bursts) for (const q of her.ships) if (Math.abs(q.x - x) + Math.abs(q.y - y) === 1) { // or the small ship it takes, and the nearest to that is hit
      const far = (a, b) => Math.abs(a - q.x) + Math.abs(b - q.y), [d, c] = body.map((c) => [far(...c), c]).sort((a, b) => a[0] - b[0])[0]; if (her.ships.some((o) => o !== q && far(o.x, o.y) < d)) continue
      const done = p.boards === sid(q) ? p.boarded : 0, side = sideBy(her, facing(c[0] - x, c[1] - y)); add(side, done + 1 >= K.boards ? K.bursts : 0, done + 1 < K.boards ? K.bursts : 0, true)
    }
    if (sends) flies(x, y, x === p.x && y === p.y ? p.face : facing(x - p.x, y - p.y), CARDS.torpedo.run, CARDS.torpedo.turns + (t.parts.includes('magazine') ? PARTS.magazine.turns : 0), part !== null) // straight ahead, the way it came, or with a turn on the way; a torpedo of hers that lies there is gone by then
  }
  const under = (cells) => cells.filter(([x, y]) => IN(x, y) && swept[y * W + x]).length, row = (dx, dy) => under(K.lays > 1 ? [[p.x, p.y], [p.x - dx, p.y - dy], [p.x + dx, p.y + dy]] : [[p.x, p.y]]), lays = K.lays && all.size ? CARDS.mine.hits * Math.max(row(1, 0), row(0, 1)) : 0 // where it lies now, once it goes
  return { id: sid(p), to, past: lays, near, leads: hits && K.leads }
}
/** The least that all of these together can be and still come past the armor: when every bay of a side is full, the blow that first comes through is swallowed whole. */
const swallowed = (list, armor) => { let sums = new Set([0]); for (const n of list) sums = new Set([...sums, ...[...sums].map((q) => q + n)]); return Math.min(...[...sums].filter((q) => q > armor)) }
/** The best of it: for every choice of sides whose armor he takes on, each ship goes to the one of them where it does most. hits: what comes as things stand and is no ship's: [{ side, n, bay, by }]. */
function best(her, ships, hits, orders, past) {
  let top = { n: past.reduce((a, q) => a + q.n, 0), by: past }
  const open = Object.fromEntries(SIDES.map((side) => [side, hits.some((h) => h.side === side && !takes(her, h.bay)) || ships.some((q) => q.to[side]?.open)]))
  const price = Object.fromEntries(SIDES.map((side) => { const armor = armorAt(her, side), full = hits.filter((h) => h.side === side && takes(her, h.bay)).reduce((a, h) => a + h.n, 0); return [side, open[side] ? Math.max(0, armor - full) : swallowed([...hits.filter((h) => h.side === side).map((h) => h.n), ...ships.flatMap((q) => (q.to[side] ? [q.to[side].n, ...(q.to[side].m ? [q.to[side].m] : [])] : []))], armor)] }))
  for (let T = 1; T < 16; T++) {
    const on = SIDES.filter((_, i) => T & (1 << i)); if (on.some((side) => price[side] === Infinity)) continue
    const there = hits.filter((h) => on.includes(h.side) && (!open[h.side] || !takes(her, h.bay))), base = there.reduce((a, h) => a + h.n, 0) - on.reduce((a, side) => a + price[side], 0) + past.reduce((a, q) => a + q.n, 0)
    let line = new Map([['0,0,0', { n: 0, by: [] }]]) // orders spent, ships at her bow, at her stern
    for (const q of ships) {
      const next = new Map(line), put = (k, v) => { if (!(next.get(k)?.n >= v.n)) next.set(k, v) }
      for (const [k, v] of line) { const [o, b, a] = k.split(',').map(Number); for (const side of on) { const w = q.to[side]; if (!w) continue; const b1 = b + (side === 'bow'), a1 = a + (side === 'stern'); if (b1 > ROOM.bow || a1 > ROOM.stern) continue
        for (const twice of [0, 1]) { const n = w.n + (twice ? w.m : 0), o1 = o + twice * RULES.twice; if (n && o1 <= orders) put(`${o1},${b1},${a1}`, { n: v.n + n, by: [...v.by, { id: q.id, n }] }) } } }
      line = next
    }
    for (const v of line.values()) if (base + v.n > top.n) top = { n: base + v.n, by: [...v.by, ...there.map((h) => ({ id: h.by, n: h.n })), ...past] }
  }
  return top
}
/** Which bay a gun meets hangs on who else stands in the way: where one of that side is empty, that one. */
const some = (her, side) => (side === 'port' ? [0, 1, 2] : side === 'starboard' ? [3, 4, 5] : []).some((b) => !takes(her, b))
/** s: this turn. each: the states in which the next one begins, one for every way of his sealed swing. ends: what End turn tells from there (rules.mjs, ahead). sure: what comes of itself. */
export function most(each, ends, sure) {
  let top = { n: sure, by: [] }
  for (const s of each) {
    const ships = new Set(s.him.ships.map(sid))
    const [, o] = them(s, () => rel(s, s.him.x, s.him.y)), q = o < 0 ? 0 : 3, empty = them(s, () => [0, 1, 2].map((i) => q + i).filter((b) => canLoad(s, b))) // the guns that have fired, on the side where she lies: an order each, and Fire
    const tugs = them(s, () => s.ships.filter((p) => CARDS[p.card].shoves && !p.held && !p.rests).flatMap((p) => [...new Set([p.y * W + p.x, ...ways(s, p).keys()].map((n) => partOf(s.him, n % W, Math.floor(n / W))).filter((at) => at !== null).map(sideOf))].flatMap((side) => [0, 1].map((more) => ({ p, side, more })))))
    // a ship of hers that keeps a torpedo of his from her, and that one of his ships could break first
    const lane = (t) => { const [dx, dy] = D[t.face]; return (p) => { for (let i = 1; i <= t.run; i++) if (p.x === t.x + dx * i && p.y === t.y + dy * i) return true; return false } }, comes = s.torps.filter((t) => !t.mine && t.kind === 'torpedo').map(lane), keeps = !comes.length ? [] : s.ships.filter((p) => comes.some((on) => on(p)) && them(s, () => s.ships.some((q) => CARDS[q.card].hits && !q.held && [q.y * W + q.x, ...ways(s, q).keys()].some((n) => Math.abs(n % W - p.x) + Math.abs(Math.floor(n / W) - p.y) === 1))))
    for (const cut of [null, ...keeps]) for (const tug of cut ? [null] : [null, ...tugs]) for (let fires = 0; fires <= Math.min(s.him.orders - (tug?.more ? RULES.twice : 0), 1 + empty.length); fires++) { // so many of his orders go to his guns
      const from = clone(s); if (cut) from.ships = from.ships.filter((p) => p.id !== cut.id); if (fires && !them(from, () => { for (const b of empty.slice(0, fires - 1)) reload(from, b); return canFire(from) && fire(from) })) continue
      if (tug && !them(from, () => (tug.side === 'port' ? [0, 1, 2] : tug.side === 'starboard' ? [3, 4, 5] : [tug.side]).some((at) => send(from, sid(tug.p), 'him', String(at))) && (!tug.more || twice(from, sid(tug.p))))) continue
      from.him.ships = from.him.ships.filter((p) => p.held || p.id === tug?.p.id) // nobody of his stands before his own guns: they are sent out of the way
      for (const p of from.ships) p.guard = 0 // it stops the first hit, and he chooses which one that is, or breaks it before
      const { events } = ends(from), hits = [], past = []
      for (const e of events) if (e.t === 'ram') { const n = e.to === 'me' || e.to === 'both' ? e.dmg : e.cost; if (n) past.push({ id: 'ram', n }) } else if (e.t === 'hit' && e.to === 'me' && !ships.has(e.by)) { if (e.side) hits.push({ side: e.side, n: e.n, bay: CARDS[e.by]?.gun && (CARDS[e.by].through || some(s, e.side)) ? -1 : e.bay, by: CARDS[e.by]?.gun ? 'guns' : e.by }); else if (e.dmg) past.push({ id: e.by, n: e.dmg }) }
      const all = them(from, () => { const g = grid(from), swept = course(from.him).swept, out = s.him.ships.map((p) => reachOf(from, p, g, swept)); for (const q of out) if (q.leads) for (const side in q.to) { const more = Math.min(2, out.filter((r) => r !== q && r.near.has(side)).length); q.to[side].n += more; if (q.to[side].m) q.to[side].m += more } return out.filter((_, i) => !s.him.ships[i].rests) }), laid = all.filter((q) => q.past).map((q) => ({ id: q.id, n: q.past }))
      const got = best(s, all, hits, s.him.orders - fires - (tug?.more ? RULES.twice : 0), [...past, ...laid, ...(tug ? [{ id: sid(tug.p), n: 0 }] : [])]); if (got.n > top.n) top = got
    }
  }
  const by = new Map(); for (const q of top.by) by.set(q.id, (by.get(q.id) ?? 0) + q.n); return { most: top.n, by: [...by].map(([id, n]) => ({ id, n })) }
}
