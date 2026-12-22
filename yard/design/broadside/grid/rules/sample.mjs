// How a toy is put on these modules, as small as it goes: she, foes that aim at cells, torpedoes, orders under way, a full side.
// It is no design and nobody should play it. It gives what ../players asks of a toy, on either grid: make('square'), make('hex').
import { board, long, one } from './board.mjs'
import { copy, play, roll } from './turn.mjs'
import { fireSide, struck } from './side.mjs'
import { due, give } from './orders.mjs'

const KIND = { hunter: { shape: 'one', w: 1, hull: 6, hit: 4, go: 2, reach: 4 }, barge: { shape: 'pair', w: 3, hull: 16, hit: 7, go: 1, reach: 6 } }

export function make(kind, { all = true } = {}) {
  const B = board({ kind, w: 16, h: 12, shapes: { her: long(3, 3, 1), pair: long(1, 0), one } })
  const right = 1, left = B.turns - 1, half = B.turns / 2
  const me = (s) => s.pieces.find((p) => p.id === 'me'), foes = (s) => s.pieces.filter((p) => p.kind in KIND)

  // Plans for the next turn: the only place with dice. A foe goes where most of its line lies on her, and aims at those cells whether she stays or not.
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

  function start(seed, lineup) {
    const s = { turn: 1, delay: 2, dice: Math.imul(seed, 2654435761) >>> 0, orders: [], ready: { port: 0, starboard: 0 }, crew: 2, torpedoes: 3, next: 1, pieces: [{ id: 'me', n: 5, shape: 'her', at: kind === 'hex' ? [3, 6] : [5, 6], face: 0, w: 9, hull: 40, vital: true }] }
    for (const k of lineup === 'hunters' ? ['hunter', 'hunter', 'hunter', 'hunter'] : ['barge', 'barge', 'hunter']) {
      const f = { id: `f${s.next}`, kind: k, n: 10 + s.next++, shape: KIND[k].shape, face: half, w: KIND[k].w, hull: KIND[k].hull }
      do f.at = B.all[Math.floor(roll(s) * B.all.length)]; while (!B.free(B.fill(s.pieces), f, f) || B.ring(f.at, me(s).at) < 5)
      s.pieces.push(f)
    }
    plan(s)
    return s
  }

  const over = (s) => (me(s).hull <= 0 ? 'lost' : foes(s).length === 0 ? 'won' : null)

  function legal(s) {
    const keys = [{ key: 'end', kind: 'end', text: 'End the turn' }]
    if (over(s) || s.crew === 0) return keys
    if (!s.orders.some((o) => o.what === 'wheel')) keys.push({ key: 'wheel:-1', kind: 'helm', text: 'Wheel to port' }, { key: 'wheel:1', kind: 'helm', text: 'Wheel to starboard' })
    if (!s.orders.some((o) => o.what === 'ahead')) keys.push({ key: 'ahead', kind: 'helm', text: 'Ahead' })
    for (const side of ['port', 'starboard']) if (s.ready[side] === 0) keys.push({ key: `fire:${side}`, kind: 'fire', text: `The ${side} side` })
    if (s.torpedoes) keys.push({ key: 'torpedo', kind: 'small', text: 'A torpedo from the bow' })
    return keys
  }

  const toy = {
    paces: (s, p) => (p.id === 'me' ? s.doing.flatMap((o) => (o.what === 'ahead' ? [{ go: 0 }, { go: 0 }] : o.what === 'wheel' ? [{ turn: o.by }] : [])) : p.kind === 'torpedo' ? [{ go: 0 }, { go: 0 }, { go: 0 }] : p.plan?.paces ?? []),
    fire(s, p, i, t) {
      if (p.id === 'me' && i === 0) for (const o of s.doing) if (o.what === 'fire') fireSide(t, p, o.side === 'port' ? left : right, { by: 'guns', reach: 6, all }, ({ piece, cell }) => { t.hit(piece, { by: 'guns', dmg: 5, cell }); t.shove(piece, p.face + (o.side === 'port' ? left : right), 1, 'guns', 9) })
      if (p.kind in KIND && i === toy.paces(s, p).length && p.plan) for (const c of p.plan.aim) { const q = t.who(c); if (!q || q === p) continue; t.say({ t: 'shot', id: p.id, cells: p.plan.aim, at: c, side: q.id === 'me' ? struck(B, q, p.plan.face) : null }); t.hit(q, { by: p.id, dmg: KIND[p.kind].hit, cell: c }); break }
    },
    touch(s, p, q, t) {
      if (p.kind === 'torpedo') { t.hit(q, { by: 'torpedo', dmg: 9, cell: q.at }); t.gone(p, 'spent') }
      else if (p.id === 'me' && !t.stopped) t.hit(q, { by: 'her bow', dmg: 4, cell: q.at })
    },
    crash: (q, against, left, t) => { t.hit(q, { by: 'guns', dmg: 3 * left, cell: q.at }); if (against) t.hit(against, { by: 'guns', dmg: 3 * left, cell: against.at }) },
  }

  function step(from, key) {
    const s = copy(from), out = [], [what, arg] = key.split(':')
    if (what !== 'end') {
      s.crew--
      if (what === 'wheel') give(s, { what, by: Number(arg) }, 2, out)
      if (what === 'ahead') give(s, { what }, 1, out)
      if (what === 'fire') { give(s, { what, side: arg }, 1, out); s.ready[arg] = 3; out.push({ t: 'use', id: 'guns' }) }
      if (what === 'torpedo') {
        const p = me(s), t = { id: `t${s.next}`, kind: 'torpedo', n: 1, shape: 'one', at: B.next(p.at, p.face, 4), face: p.face, w: 0, hull: 1 }
        s.torpedoes--; out.push({ t: 'use', id: 'torpedo' })
        if (B.free(B.fill(s.pieces), t, t)) { s.next++; s.pieces.push(t); out.push({ t: 'new', piece: copy(t) }) }
      }
      return { state: s, events: out }
    }
    s.doing = due(s, out)
    play(B, s, out, toy)
    delete s.doing
    s.pieces = s.pieces.filter((p) => { const gone = p.kind === 'torpedo' && !B.on(B.next(p.at, p.face)); if (gone) out.push({ t: 'gone', id: p.id, at: p.at, why: 'left' }); return !gone })
    if (over(s) === null) plan(s)
    s.turn++; s.crew = 2
    for (const k of Object.keys(s.ready)) if (s.ready[k]) s.ready[k]--
    return { state: s, events: out }
  }

  const see = (s) => {
    const body = (p) => ({ id: p.id, kind: p.kind, cells: B.cells(p), facing: B.dirs[p.face], hull: p.hull, hullMax: p.kind in KIND ? KIND[p.kind].hull : 40 })
    return {
      turn: s.turn, size: [B.w, B.h],
      me: { ...body(me(s)), shields: { bow: 0, port: 0, starboard: 0, stern: 0 }, ready: { port: s.ready.port === 0, starboard: s.ready.starboard === 0 }, orders: s.orders.map((o) => ({ text: o.what, in: o.in })) },
      foes: foes(s).map(body), small: s.pieces.filter((p) => p.kind === 'torpedo').map((p) => ({ ...body(p), mine: true })),
    }
  }
  return {
    B, GRID: kind, LINEUPS: [{ id: 'hunters', name: 'Four small ones' }, { id: 'barges', name: 'Two that hit hard' }], NAMES: { guns: 'A full side', torpedo: 'Torpedo' },
    start, legal, step, over, see, guess: (s, seed) => ({ ...copy(s), dice: Math.imul(seed, 2654435761) >>> 0 }), now: (s) => ({ ...copy(s), delay: 1 }),
  }
}
export const { GRID, LINEUPS, NAMES, start, legal, step, over, see, guess, now } = make('square')
