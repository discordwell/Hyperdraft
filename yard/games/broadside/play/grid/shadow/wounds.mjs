// What a fight took from her hull, blow by blow: how much, from whom, in which turn and where on her. A run keeps it with the fight (../../run/road.mjs, `log[].hurt`), and its last page shows her with every wound at its place (../board/after.js).
import { D } from './core.mjs'
import { CARDS } from './cards.mjs'

const clamp = (n, most) => Math.max(-most, Math.min(most, n))
/** before: the state in which the events began. Gives [{ by, n, turn, at: [cells ahead of her middle, cells to starboard], bay }]. by: a kind, 'gun' for a gun of his, 'ram', 'rubble', 'arm' or 'jettison'. bay: 0 to 5, none at her bow, at her stern and for what she ran over. What one of them does to one place in one turn is one wound. */
export function wounds(before, events) {
  const kind = new Map([...before.chains.map((c) => [`f${c.by}`, c.kind]), ...before.foes.map((f) => [`f${f.id}`, f.kind]), ...[...(before.him?.ships ?? []), ...before.torps, ...before.ships].map((p) => [`s${p.id}`, p.kind])]), all = new Map()
  let at = [before.x + before.ox, before.y + before.oy], { face } = before // where she is at that moment, for she goes and swings in the turn that strikes her
  const takes = (by, n, [ahead, beside], bay) => { const k = `${by} ${ahead} ${beside} ${bay}`, was = all.get(k); if (was) was.n += n; else all.set(k, { by: kind.get(by) ?? (CARDS[by]?.gun ? 'gun' : ['rubble', 'ram', 'arm', 'jettison'].includes(by) ? by : 'torpedo'), n, turn: before.turn, at: [ahead, beside], ...(bay >= 0 ? { bay } : {}) }) }
  for (const e of events) {
    if (e.t === 'new' && e.piece) kind.set(e.piece.id, e.piece.kind)
    if (e.id === 'me' && /^(go|turn|shove)$/.test(e.t) && e.at) { at = e.at; face = e.face ?? face }
    if (e.t === 'ram') { const n = e.to === 'him' ? e.cost : e.dmg, side = e.to === 'him' ? 'bow' : e.side; if (n > 0) takes('ram', n, { bow: [4, 0], stern: [-4, 0], port: [0, -1], starboard: [0, 1] }[side] ?? [4, 0]) }
    if (e.t !== 'hit' || e.to !== 'me' || !(e.dmg > 0)) continue
    const [dx, dy] = D[face], [x, y] = [e.cell[0] - at[0], e.cell[1] - at[1]]; takes(e.by, e.dmg, [clamp(x * dx + y * dy, 4), clamp(y * dx - x * dy, 1)], e.bay)
  }
  return [...all.values()]
}
