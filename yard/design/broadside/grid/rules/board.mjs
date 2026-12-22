// Where things are, on squares and on hexes alike. Plain numbers, no picture, no rule of a fight.
// A cell is [x, y], y down; on hexes axial, pointed top. A face is a number: 0 looks to the right, each step more turns clockwise.
// A piece is { id, shape, at: [x, y], face, ... }: `at` is the cell she turns about, `shape` a name in the board's shapes.
import { gridOf, step } from '../board/cells.js'

/** A hull: so many cells before and behind the cell she turns about, and so many to each side of it. long(3, 3, 1) is 3 by 7. */
export const long = (fore, aft, half = 0) => ({ fore, aft, half })
/** One cell. */
export const one = { fore: 0, aft: 0, half: 0 }
/** A body that lies the same whichever way it looks, given by its cells: [[0, 0], [1, 0], [0, 1], [1, 1]] is two by two. */
export const round = (cells) => ({ cells, round: true })

export function board({ kind, w, h, shapes }) {
  const g = gridOf(kind), T = g.turns, hex = kind === 'hex'
  const mod = (r) => ((r % T) + T) % T
  const add = (at, cells) => cells.map((c) => [at[0] + c[0], at[1] + c[1]])
  const eachWay = (f) => Array.from({ length: T }, (_, r) => f(r))
  const key = ([x, y]) => x * 1000 + y
  const less = (cells, ...others) => { const not = new Set(others.flat().map(key)); return cells.filter((c) => !not.has(key(c))) }

  /** The number of a cell, for tables; -1 when it is not on the board. */
  const num = (cell) => { const y = cell[1], c = hex ? cell[0] + (y >> 1) : cell[0]; return y < 0 || y >= h || c < 0 || c >= w ? -1 : y * w + c }
  /** Which ring of cells round b holds a. On squares a corner counts as one. */
  const ring = (a, b = [0, 0]) => { const x = a[0] - b[0], y = a[1] - b[1]; return Math.max(Math.abs(x), Math.abs(y), hex ? Math.abs(x + y) : 0) }

  const lies = ({ fore = 0, aft = 0, half = 0, cells }) => {
    if (cells) return cells
    const out = []
    for (let b = -half; b <= half; b++) for (let a = -aft; a <= fore; a++) if (!hex || (a + b >= -aft && a + b <= fore)) out.push([a, b])
    return out
  }

  /** A swing of one face about the cell `pivot` ahead of her middle: every cell between the old bow and the new, as far out as she is long there,
   *  and the same behind the pivot. Everything is measured from her middle as she lay. */
  function swing(s, body, face, by, pivot) {
    const p = step(g, [0, 0], face, pivot), to = step(g, p, face + by, -pivot), lay = body[face], lie = add(to, body[mod(face + by)])
    const fan = (arm, back) => {
      const out = []
      for (let i = 0; i <= arm; i++) for (let j = 0; j <= arm; j++) {
        const c = step(g, step(g, p, face + back, i), face + by + back, j)
        if (ring(c, p) <= arm) out.push(c)
      }
      return out
    }
    const [mx, my] = g.at(step(g, step(g, [0, 0], face), face + by)), before = (c) => { const [x, y] = g.at([c[0] - p[0], c[1] - p[1]]); return x * mx + y * my > 0 }
    const swept = less([...lie, ...less([...fan(s.fore - pivot, 0), ...fan(s.aft + pivot, T / 2)], lie)], lay)
    // What the bow meets is carried back along her new side, what the stern meets is carried forward: always along the line she lay in.
    return { to, swept, bow: swept.filter(before), stern: swept.filter((c) => !before(c)), between: less(swept, lie) }
  }

  const made = {}
  for (const [name, s] of Object.entries(shapes)) {
    const own = lies(s), body = eachWay((f) => (s.round ? own : own.map((c) => g.spin(c, f))))
    const arm = s.round ? 0 : Math.max(s.fore, s.aft)
    const room = new Uint8Array(w * h)
    for (const c of g.field(w, h)) {
      const need = s.round ? own : [...own, ...eachWay((f) => step(g, [0, 0], f, arm)), ...(hex ? [] : [[arm, arm], [-arm, arm], [arm, -arm], [-arm, -arm]])]
      room[num(c)] = add(c, need).every((q) => num(q) >= 0) ? 1 : 0
    }
    made[name] = {
      body, room, round: !!s.round, size: s, spots: eachWay(() => new Array(w * h).fill(null)),
      enter: body.map((cells) => eachWay((r) => less(add(g.dirs[r], cells), cells))),
      // the guns of each side, from her bow to her stern: the cells of her rim that look that way
      rim: body.map((cells, f) => eachWay((r) => { const has = new Set(cells.map(key)), [ax, ay] = g.at(g.dirs[f]); return cells.filter((c) => !has.has(key(step(g, c, r)))).sort((a, b) => { const [x, y] = g.at(a), [u, v] = g.at(b); return Math.round(1000 * ((u - x) * ax + (v - y) * ay)) }) })),
    }
  }

  // Everything about a piece in one cell, looking one way, is worked out once and kept: a fight asks for it thousands of times a second.
  // What is kept is shared, so it is frozen.
  const kept = (cells) => Object.freeze(cells.map(Object.freeze))
  function spot(shape, face, at) {
    const n = num(at), m = made[shape]
    if (n < 0) return null
    return (m.spots[face][n] ??= { at: Object.freeze([...at]), face, fits: m.room[n] === 1, cells: kept(add(at, m.body[face])), nums: add(at, m.body[face]).map(num), go: new Array(T).fill(null), swing: new Map(), lines: new Map() })
  }
  const fits = (shape, face, at) => spot(shape, face, at)?.fits ?? false
  const here = (p) => spot(p.shape, p.face, p.at)
  const go = (p, r) => {
    const s = here(p)
    return (s.go[r] ??= (() => { const at = step(g, p.at, r), enters = kept(add(p.at, made[p.shape].enter[p.face][r])); return { at: Object.freeze(at), face: p.face, fits: fits(p.shape, p.face, at), enters, nums: enters.map(num), push: [r, r] } })())
  }
  const swung = (p, by, pivot) => {
    const s = here(p), m = made[p.shape], k = by * 100 + pivot
    if (!s.swing.has(k)) {
      const t = m.round ? { to: [0, 0], swept: [], bow: [], stern: [], between: [] } : swing(m.size, m.body, p.face, by, pivot)
      const at = add(p.at, [t.to])[0], face = mod(p.face + by), enters = kept(add(p.at, t.swept))
      s.swing.set(k, { at: Object.freeze(at), face, fits: fits(p.shape, face, at), enters, nums: enters.map(num), bow: kept(add(p.at, t.bow)), stern: kept(add(p.at, t.stern)), between: kept(add(p.at, t.between)), push: [mod(p.face + T / 2), p.face] })
    }
    return s.swing.get(k)
  }

  return {
    g, kind, w, h, turns: T, mod, num, ring, far: g.far, dirs: g.dirs, all: g.field(w, h),
    on: (c) => num(c) >= 0,
    next: (c, face, n = 1) => step(g, c, mod(face), n),
    /** Every cell a piece takes, and the same as numbers. */
    cells: (p) => here(p)?.cells ?? add(p.at, made[p.shape].body[p.face]),
    nums: (p) => here(p).nums,
    /** A piece as `see` hands it to the page and the players. */
    body: (p) => ({ id: p.id, kind: p.kind, n: p.n, at: [...p.at], face: p.face, cells: here(p).cells.map((c) => [...c]), facing: [...g.dirs[p.face]], hull: Math.max(0, p.hull) }),
    /** A piece may be here when it lies on the board, and a long one only where it can also turn: so she is never wedged at an edge. */
    fits: (p) => fits(p.shape, p.face, p.at),
    /** One cell on, `way` faces clockwise from where it looks (0 ahead): { at, face, fits, enters: the cells it takes that it did not have }. */
    goes: (p, way = 0) => go(p, mod(p.face + way)),
    /** One face round, by 1 (clockwise) or -1, about the cell `pivot` ahead of her middle: { at, face, fits, enters: all she sweeps, bow and stern: which end
     *  sweeps it, between: what she sweeps and does not end on, push: [the way the bow pushes, the way the stern does] }. */
    turnsBy: (p, by, pivot = 0) => swung(p, by, pivot),
    /** The lines that leave one side of a piece, gun by gun from bow to stern: [{ from, cells }]. `way`: faces clockwise from her bow. */
    lines: (p, way, reach) => {
      const r = mod(p.face + way), k = r * 100 + reach, had = here(p).lines
      if (!had.has(k)) had.set(k, Object.freeze(add(p.at, made[p.shape].rim[p.face][r]).map((from) => { const cells = []; for (let i = 1; i <= reach; i++) { const c = step(g, from, r, i); if (num(c) < 0) break; cells.push(c) } return Object.freeze({ from: Object.freeze(from), cells: kept(cells) }) })))
      return had.get(k)
    },
    /** Which of her four sides a way belongs to. On hexes each long side looks two ways. */
    side: (way) => { const r = mod(way); return r === 0 ? 'bow' : r === T / 2 ? 'stern' : r < T / 2 ? 'starboard' : 'port' },
    /** Who lies in each cell, by its number. */
    fill: (pieces) => { const who = new Array(w * h).fill(null); for (const p of pieces) for (const n of here(p).nums) who[n] = p; return who },
    /** Could p lie at `to` ({ at, face }), with everybody else where they are? */
    free: (who, p, to) => { const s = spot(p.shape, to.face, to.at); return !!s && s.fits && s.nums.every((n) => who[n] === null || who[n].id === p.id) },
  }
}
