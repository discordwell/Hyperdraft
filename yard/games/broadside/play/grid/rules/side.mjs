// A full side: every gun along one side of a ship, from her bow to her stern, straight out along its own line.

/** The cells a side takes and whom it finds there, gun by gun, as the board stands: [{ gun, from, cells, finds: [{ piece, cell, deep }] }].
 *  all: false, each line ends at the first ship in it. all: true, it takes everything in the line. deep: how many cells of that ship the line runs through.
 *  skip(piece): what the shots pass over, such as her own small ships. */
export function aim(t, p, way, { reach, all = false, skip = () => false }) {
  return t.B.lines(p, way, reach).map((line, gun) => sight(t, p, line, gun, all, skip))
}
function sight(t, p, { from, cells }, gun, all, skip) {
  const finds = [], lit = []
  for (const cell of cells) {
    const q = t.who(cell)
    if (q && q !== p && !skip(q)) {
      const had = finds.find((f) => f.piece === q)
      if (had) had.deep++
      else if (finds.length && !all) break
      else finds.push({ piece: q, cell, deep: 1 })
    } else if (finds.length && !all) break
    lit.push(cell)
  }
  return { gun, from, cells: lit, finds }
}

/** Fires it. Each gun looks when its turn comes, so what the first one breaks no longer covers what lies behind it. `hit(find, gun)` does the harm.
 *  way: faces clockwise from her bow. Returns the ships it found. */
export function fireSide(t, p, way, { by = p.id, ...how }, hit) {
  const found = new Set(), side = t.B.side(way), face = t.B.mod(p.face + way)
  t.B.lines(p, way, how.reach).forEach((line, gun) => {
    t.tick()
    const g = sight(t, p, line, gun, how.all, how.skip ?? (() => false))
    t.say({ t: 'gun', id: p.id, side, gun, from: g.from, cells: g.cells, face })
    for (const f of g.finds) { found.add(f.piece.id); hit(f, gun) }
  })
  t.say({ t: 'side', id: p.id, by, side, hits: found.size })
  return [...found]
}

/** The side of p on which a shot that flies along `face` lands: bow, starboard, stern or port. */
export const struck = (B, p, face) => B.side(face + B.turns / 2 - p.face)
