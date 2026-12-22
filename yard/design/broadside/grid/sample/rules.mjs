// A small fight that shows how a toy is put on ../rules and ../board: her helm, a full side, five cards that go to five kinds of places, foes that aim at cells.
// It is no design. Copy it, then throw its fight away. make('square') and make('hex') give the same fight on either grid.
import { board, long, one } from '../rules/board.mjs'
import { copy, play, roll } from '../rules/turn.mjs'
import { fireSide, struck } from '../rules/side.mjs'
import { due, give } from '../rules/orders.mjs'

const KIND = { hunter: { w: 1, hull: 6, hit: 6, go: 2, reach: 4 }, barge: { w: 3, hull: 20, hit: 11, go: 1, reach: 6 } }
export const NAMES = { guns: 'A full side', torpedo: 'Torpedo', corvette: 'Corvette', plate: 'Plate', reload: 'Reload', over: 'Hard over' }
export const LINEUPS = [{ id: 'hunters', name: 'Four hunters' }, { id: 'barges', name: 'Two barges and a hunter' }]
export const DECKS = {
  plain: ['torpedo', 'torpedo', 'plate', 'plate', 'plate', 'reload', 'reload', 'corvette', 'corvette', 'over'],
  guns: ['reload', 'reload', 'reload', 'reload', 'over', 'over', 'plate', 'corvette'],
  flight: ['torpedo', 'torpedo', 'torpedo', 'torpedo', 'corvette', 'corvette', 'corvette', 'plate'],
}
const HULL = 40, CREW = 3, HAND = 4

export function make(kind, { all = true, barge = 'one' } = {}) {
  const B = board({ kind, w: 14, h: 10, shapes: { her: long(3, 3, 1), pair: long(1, 0), one } })
  const right = 1, left = B.turns - 1, half = B.turns / 2, WAY = { port: left, starboard: right }
  const me = (s) => s.pieces.find((p) => p.id === 'me'), foes = (s) => s.pieces.filter((p) => p.kind in KIND)
  const shuffle = (s, a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(roll(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }

  // Plans for the next turn, and the next hand: the only places with dice. A foe goes where most of its line lies on her, and aims at those cells whether she stays or not.
  function plan(s) {
    const who = B.fill(s.pieces), her = me(s)
    for (const f of foes(s)) {
      const K = KIND[f.kind]
      let best = null, most = -Infinity
      for (const turn of [0, 1, -1]) for (let n = 0; n <= K.go; n++) {
        let q = { shape: f.shape, at: f.at, face: B.mod(f.face + turn) }
        for (let i = 0; i < n && B.on(q.at); i++) q = { ...q, at: B.next(q.at, q.face) }
        if ((n || turn) && !B.free(who, f, q)) continue
        const cells = B.lines(q, 0, K.reach)[0].cells, v = 10 * cells.filter((c) => who[B.num(c)] === her).length - B.ring(q.at, her.at) + roll(s)
        if (v > most) { most = v; best = { paces: [...(turn ? [{ turn }] : []), ...Array.from({ length: n }, () => ({ go: 0 }))], aim: cells, face: q.face } }
      }
      f.plan = best
    }
  }
  function deal(s) {
    s.spent.push(...s.hand); s.hand = []
    while (s.hand.length < HAND) { if (!s.draw.length) { if (!s.spent.length) break; s.draw = shuffle(s, s.spent); s.spent = [] } s.hand.push(s.draw.pop()) }
  }

  function start(seed, lineup, difficulty = 'hard', deck = 'plain') {
    const s = {
      turn: 1, delay: 2, hits: difficulty === 'hard' ? 1 : 0.6, dice: Math.imul(seed, 2654435761) >>> 0, orders: [], ready: { port: 0, starboard: 0 }, crew: CREW, next: 1, plates: [], hand: [], draw: [], spent: DECKS[deck].map((id, i) => ({ uid: `c${i}`, id })),
      pieces: [{ id: 'me', kind: 'her', n: 5, shape: 'her', at: kind === 'hex' ? [3, 5] : [4, 5], face: 0, w: 9, hull: HULL, vital: true }],
    }
    for (const k of lineup === 'hunters' ? ['hunter', 'hunter', 'hunter', 'hunter'] : ['barge', 'barge', 'hunter']) {
      const f = { id: `f${s.next}`, kind: k, n: 10 + s.next++, shape: k === 'barge' ? barge : 'one', face: half, w: KIND[k].w, hull: KIND[k].hull }
      do f.at = B.all[Math.floor(roll(s) * B.all.length)]; while (!B.free(B.fill(s.pieces), f, f) || B.ring(f.at, me(s).at) < 5)
      s.pieces.push(f)
    }
    plan(s); deal(s)
    return s
  }

  const over = (s) => (me(s).hull <= 0 ? 'lost' : foes(s).length === 0 ? 'won' : null)

  /** Where each card goes: a cell, one of her cells, a side, the wheel. */
  const GOES = {
    torpedo: (s) => { const p = me(s), who = B.fill(s.pieces); return B.lines(p, 0, 1).flatMap((l) => l.cells).filter((c) => !who[B.num(c)]).map((cell) => ({ cell })) },
    corvette: (s) => { const p = me(s), who = B.fill(s.pieces); return [left, right].flatMap((w) => B.lines(p, w, 1).flatMap((l) => l.cells)).filter((c, i, a) => !who[B.num(c)] && a.findIndex((d) => `${d}` === `${c}`) === i).map((cell) => ({ cell })) },
    plate: (s) => B.cells(me(s)).filter((c) => B.lines(me(s), left, 1).concat(B.lines(me(s), right, 1), B.lines(me(s), 0, 1), B.lines(me(s), half, 1)).some((l) => `${l.from}` === `${c}`)).map((c) => ({ own: [...c] })).filter(({ own }) => !s.plates.some((q) => `${cellOf(s, q)}` === `${own}`)),
    reload: (s) => Object.keys(s.ready).filter((k) => s.ready[k] > 0).map((side) => ({ side })),
    over: (s) => (s.orders.some((o) => o.what === 'wheel') ? [] : [{ wheel: -1 }, { wheel: 1 }]),
  }
  // A plate is bolted to a place of her own (ahead, across), so it turns with her.
  const inHer = (s, c) => { const p = me(s), [x, y] = B.g.spin([c[0] - p.at[0], c[1] - p.at[1]], -p.face); return [x, y] }
  const cellOf = (s, q) => { const p = me(s), [x, y] = B.g.spin(q.on, p.face); return [p.at[0] + x, p.at[1] + y] }

  function legal(s) {
    const keys = [{ key: 'end', kind: 'end', text: 'End turn' }]
    if (over(s) || s.crew === 0) return keys
    const wheel = s.orders.some((o) => o.what === 'wheel')
    if (!wheel) keys.push({ key: 'wheel:-1', kind: 'helm', text: 'Wheel to port', to: { wheel: -1 } }, { key: 'wheel:1', kind: 'helm', text: 'Wheel to starboard', to: { wheel: 1 } })
    if (!s.orders.some((o) => o.what === 'ahead')) keys.push({ key: 'ahead', kind: 'helm', text: 'Two ahead' })
    for (const side of ['port', 'starboard']) if (s.ready[side] === 0 && !s.orders.some((o) => o.side === side)) keys.push({ key: `fire:${side}`, kind: 'fire', text: `Fire ${side} side`, to: { side } })
    for (const c of s.hand) for (const to of GOES[c.id](s)) keys.push({ key: `card:${c.uid}:${Object.values(to).flat().join(',')}`, kind: 'card', text: c.id, card: c.uid, to })
    return keys
  }

  const hurt = (s, t, q, by, dmg, cell) => {
    const i = q.id === 'me' ? s.plates.findIndex((l) => `${cellOf(s, l)}` === `${cell}`) : -1, stopped = i < 0 ? 0 : Math.min(s.plates[i].left, dmg)
    if (i >= 0 && (s.plates[i].left -= stopped) <= 0) s.plates.splice(i, 1)
    t.hit(q, { by, dmg: dmg - stopped, stopped, cell })
  }
  const toy = {
    paces: (s, p) => (p.id === 'me' ? s.doing.flatMap((o) => (o.what === 'ahead' ? [{ go: 0 }, { go: 0 }] : o.what === 'wheel' ? [{ turn: o.by }] : [])) : p.kind === 'torpedo' ? [{ go: 0 }, { go: 0 }, { go: 0 }] : p.plan?.paces ?? []),
    fire(s, p, i, t) {
      if (p.id === 'me' && i === 0) for (const o of s.doing) if (o.what === 'fire') fireSide(t, p, WAY[o.side], { by: 'guns', reach: 6, all, skip: (q) => q.mine }, ({ piece, cell }) => { t.hit(piece, { by: 'guns', dmg: 5, cell }); t.shove(piece, p.face + WAY[o.side], 1, 'guns', 9) })
      if (p.plan && i === p.plan.paces.length) {
        const at = p.plan.aim.find((c) => { const q = t.who(c); return q && q !== p }), q = at && t.who(at)
        t.say({ t: 'shot', id: p.id, cells: p.plan.aim, at: at ?? null, side: q?.id === 'me' ? struck(B, q, p.plan.face) : null })
        if (q) hurt(s, t, q, p.id, Math.round(KIND[p.kind].hit * s.hits), at)
      }
    },
    touch(s, p, q, t) {
      if (p.kind === 'torpedo') { t.hit(q, { by: 'torpedo', dmg: 9, cell: q.at }); t.gone(p, 'spent') }
      else if (p.id === 'me' && !t.stopped) t.hit(q, { by: 'her bow', dmg: 4, cell: q.at })
    },
    crash: (q, against, left, t) => { t.hit(q, { by: 'guns', dmg: 3 * left, cell: q.at }); if (against) t.hit(against, { by: 'guns', dmg: 3 * left, cell: against.at }) },
  }

  function step(from, key) {
    const s = copy(from), out = [], [what, arg, place] = key.split(':')
    if (what !== 'end') {
      s.crew--
      if (what === 'wheel') give(s, { what, by: Number(arg), text: `wheel to ${arg < 0 ? 'port' : 'starboard'}` }, 2, out)
      if (what === 'ahead') give(s, { what, text: 'two ahead' }, 1, out)
      if (what === 'fire') { give(s, { what, side: arg, text: `the ${arg} side` }, 1, out); s.ready[arg] = 3; out.push({ t: 'use', id: 'guns' }) }
      if (what === 'card') {
        const i = s.hand.findIndex((c) => c.uid === arg), [card] = s.hand.splice(i, 1), cell = place.split(',').map(Number), p = me(s)
        s.spent.push(card); out.push({ t: 'use', id: card.id })
        const launch = (q) => { s.pieces.push({ id: `s${s.next++}`, kind: card.id, mine: true, shape: 'one', at: cell, face: p.face, ...q }); out.push({ t: 'new', piece: copy(s.pieces.at(-1)) }) }
        if (card.id === 'torpedo') launch({ n: 1, w: 0, hull: 1 })
        if (card.id === 'corvette') launch({ n: 2, w: 1, hull: 8 })
        if (card.id === 'plate') s.plates.push({ on: inHer(s, cell), left: 8 })
        if (card.id === 'reload') s.ready[place] = 0
        if (card.id === 'over') give(s, { what: 'wheel', by: Number(place), text: `hard over to ${place < 0 ? 'port' : 'starboard'}` }, 1, out)
      }
      return { state: s, events: out }
    }
    s.doing = due(s, out)
    const { beat } = play(B, s, out, toy)
    delete s.doing
    s.pieces = s.pieces.filter((p) => { const gone = p.kind === 'torpedo' && !B.on(B.next(p.at, p.face)); if (gone) out.push({ t: 'gone', id: p.id, at: p.at, why: 'left', beat }); return !gone })
    s.turn++; s.crew = CREW
    if (over(s) === null) { plan(s); deal(s) }
    for (const k of Object.keys(s.ready)) if (s.ready[k]) s.ready[k]--
    return { state: s, events: out }
  }

  const see = (s) => ({
    turn: s.turn, size: [B.w, B.h], crew: [s.crew, CREW], hand: s.hand, piles: { draw: s.draw.length, spent: s.spent.length },
    me: { ...B.body(me(s)), hullMax: HULL, shields: { bow: 0, port: 0, starboard: 0, stern: 0 }, ready: { port: s.ready.port === 0, starboard: s.ready.starboard === 0 }, orders: s.orders.map((o) => ({ text: o.text, in: o.in })), on: s.plates.map((q) => ({ cell: cellOf(s, q), id: 'plate', n: q.left })) },
    foes: foes(s).map((p) => ({ ...B.body(p), hullMax: KIND[p.kind].hull })),
    small: s.pieces.filter((p) => p.mine).map((p) => ({ ...B.body(p), mine: true })),
  })
  const guess = (from, seed) => { const s = { ...copy(from), dice: Math.imul(seed, 2654435761) >>> 0 }; s.draw = shuffle(s, s.draw); return s }
  return { B, GRID: kind, LINEUPS, NAMES, DECKS, start, legal, step, over, see, guess, now: (s) => ({ ...copy(s), delay: 1 }) }
}
export const { GRID, start, legal, step, over, see, guess, now } = make('square')

