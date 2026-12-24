// What a Hauler could take along, and where to: a short list with a reason each, as sends.mjs has it for a ship that goes alone. All of it are forty places for each thing beside it.
// G: the rules as game.mjs or chairs.mjs gives them. A captain thinks of torpedoes and mines only, or he would have too many keys to look at.

const near = (a, b, x, y) => Math.abs(a - x) + Math.abs(b - y)
/** In a match: what this place is worth to a thing of hers that lies there when the turn ends, or 0. at: he after this turn and after the next two. */
function at1(G, s, t, x, y, way, at) {
  const { q } = t; if (q.kind === 'mine') return way[y * G.W + x] ? 9 : G.on(at[1], x, y) ? 3 : 0 // he comes over it now, for his orders are given; or in the next turn, if he does not swing
  const face = q.mine ? q.face : (q.face + 2) % 4, p = { ...q, x, y, face, mine: 1 }; for (const [a, b, turn, f] of G.flies(s, p)) if (G.on(at[turn - 1], a, b)) return Math.max(0.2, (p.n ?? 4) - G.armor(at[turn - 1], (f - at[turn - 1].face + 4) % 4)) / turn
  return 0
}
/** [{ key, why }] for Hauler p, `key` as the rest of `send:<ship>:`. */
export function haulings(G, s, p, see) {
  const out = [], { W } = G, all = G.things(s, p).filter((t) => !t.why), add = (n, t, why) => out.push({ key: `${t.id}:c${n % W + s.ox},${Math.floor(n / W) + s.oy}`, why })
  const him = s.him, way = him && G.course(him).swept, a = him && G.next(him, s), b = him && G.next(a, s), at = him && [a, b, G.next(b, s)]
  for (const t of all) {
    const ship = s.ships.includes(t.q), K = ship ? G.shipOf(t.q.card) : null; if ((s.chair || !him) && !t.q || s.chair && ship || ship && !K.works && !K.takes) continue
    const best = []; for (const n of G.tracks(s, p, t).keys()) {
      const x = n % W, y = (n - x) / W; let v = 0
      if (!him) v = ship ? 0 : s.foes.some((f) => f.to && !G.FOES[f.kind].flight && f.to.x === x && f.to.y === y && (f.to.x !== f.x || f.to.y !== f.y)) ? 5 : 0
      else if (ship) { const part = K.go < 4 && G.partOf(him, t.x, t.y) === null ? G.partOf(him, x, y) : null; v = part === null || K.takes && typeof part !== 'number' ? 0 : part === 'stern' ? 9 : typeof part === 'number' ? him.bays[part] ? 4 : 5 : 2 }
      else if (t.q) v = at1(G, s, t, x, y, way, at)
      else v = see.torps.some((q) => { const [dx, dy] = G.D[q.face]; return [1, 2].some((i) => q.x + dx * i === x && q.y + dy * i === y) }) ? 4 : 0 // a block of rubble right before a torpedo of his
      if (v) best.push([v - 0.01 * near(x, y, t.x, t.y), n])
    }
    for (const [, n] of best.sort((q, r) => r[0] - q[0]).slice(0, 3)) add(n, t, t.q ? 'takes it to him' : 'puts it in its way')
  }
  return out
}
/** What a Hauler would go nearer to, to take it along in the turn after: the places. */
export const loads = (G, s) => [...s.torps.filter((q) => q.mine && (q.kind === 'mine' || q.run < 3)), ...s.ships.filter((q) => { const K = G.shipOf(q.card); return K.go < 4 && (K.works || K.takes) && s.him && G.partOf(s.him, q.x, q.y) === null })].map((q) => [q.x, q.y])
