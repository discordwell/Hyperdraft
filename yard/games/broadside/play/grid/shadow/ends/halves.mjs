// THE HALVES: at half health he breaks in two and both halves go on fighting. The front shoots, the back tries to ram you. (The owner's side, 24 December 2026, in these words.)
// The blow that takes him to half his hull ends there. When everybody has gone he breaks, each half has as much hull as he had left, and Bulkheads: a turn takes at most so much of the one and so much of the other. The front is he, with his cards and four of his bays, and it goes one space a turn, for his engines are in the back (on Hard it has one of its own and goes two).
// The back is a small foe, three by three (foes.mjs, `half`), that only this file moves. As a turn begins it has a way: when that turn ends it lies down before it, when the next one ends it runs along it, straight on, until it meets a great ship. So one knows two turns before where it comes.
// It rams whom it meets, his own front too, and on her bow it hurts itself. When the front is gone first, the back is he.
import { B, CARDS, D, H, IN, PARTS, RULES, W, breaks, cell, course, gripped, her, inMass, loses, lying, reach, say, sunk } from '../core.mjs'
import { budge, dodge, lose, partOf, rel, restand, sid, trail } from '../ships.mjs'
import { bodyOf, cellsOf, fid, foe, midOf, outline } from '../foes.mjs'
import { them } from '../duel.mjs'

/** hits: what its ram takes, past any armor. far: so many spaces it runs. shifts: so many it goes to lie down before its way. front: so many spaces his front goes a turn, by his form: 2 on Hard. */
export const RULE = { hits: 4, far: 14, shifts: 5, front: { 1: 1, 2: 2 } }
const AROUND = [-1, 0, 1], body = (x, y) => AROUND.flatMap((b) => AROUND.map((a) => [x + a, y + b])), n1 = ([x, y]) => y * W + x, set = (cells) => new Set(cells.map(n1))
/** The back, with her in the chair, whoever it is by now: { f: the small foe, or null when it is he; x, y: its middle; face }. null: there is none. */
export function backOf(s) {
  const f = s.foes.find((q) => q.kind === 'half'), h = s.him; if (f) { const [x, y] = midOf(f); return { f, x, y, face: f.face } }
  return h.bound?.half === 'back' ? { f: null, x: h.x, y: h.y, face: h.face } : null
}
const idOf = (b) => (b.f ? fid(b.f) : 'him')

/** It meets a great ship, hers or his own front, as it goes along `way`: that one is hurt past any armor and pushed a space. Her bow is made for it: there she pays what any ram costs, and it takes one. */
function rams(s, b, way, hers) {
  const hit = (s) => { const side = ['stern', 'port', 'bow', 'starboard'][(way - s.face + 4) % 4], bow = hers && side === 'bow', strong = s.parts.includes('ram'), n = loses(s, !bow ? RULE.hits : strong ? 0 : RULES.ramCost); return { side, n, back: bow ? (strong ? PARTS.ram.hits : RULES.ram) : 0 } }
  const { side, n, back } = hers ? hit(s) : them(s, () => hit(s)), cost = back && !b.f ? them(s, () => loses(s, back)) : 0
  say({ t: 'ram', by: idOf(b), to: hers ? 'me' : 'him', side, dmg: n, cost, swings: [0] }); if (hers) budge(s, D[way], 'him'); else them(s, () => budge(s, D[way], idOf(b)))
  if (back && b.f) reach(s, b.f, back, 'ram')
}
/** One space for it along `way`. false: it goes no further. charge: it rams what it meets. */
function step(s, b, way, charge) {
  const [dx, dy] = D[way], to = body(b.x + dx, b.y + dy), on = set(to), meets = (q) => B.nums(her(q)).some((n) => on.has(n))
  if (to.some(([x, y]) => !IN(x, y) || inMass(s, x, y))) return false
  if (meets(s)) { if (charge) rams(s, b, way, true); return false }
  if (!b.f) { if (!them(s, () => budge(s, [dx, dy], 'way'))) return false; b.x += dx; b.y += dy; return s.him.lights > 0 /* a torpedo in its way may be the end of it */ }
  if (meets(s.him)) { if (charge) rams(s, b, way, false); return false }
  if (s.foes.some((q) => q !== b.f && cellsOf(q).some((c) => on.has(n1(c))))) return false
  const was = [b.f.x, b.f.y]; if (!sweeps(s, b.f, on)) return false
  b.x += dx; b.y += dy; b.f.x += dx; b.f.y += dy; say({ t: 'go', id: fid(b.f), at: midOf(b.f) }); trail(s, b.f, ...was); return true
}
/** What lies in these spaces when it comes there: torpedoes hit it, ships are crushed or go aside, rubble breaks. false: it is gone itself. */
function sweeps(s, f, on) {
  const dark = new Uint8Array(W * H); for (const n of on) dark[n] = 1
  for (const p of s.torps.slice()) if (on.has(p.y * W + p.x)) { sunk(s, p, p.mine ? 'spent' : 'left'); if (p.mine) reach(s, f, p.n ?? CARDS.torpedo.hits, p.kind, [p.x, p.y]); if (!s.foes.includes(f)) return false }
  for (const p of s.ships.slice()) if (on.has(p.y * W + p.x) && p.on !== f.id) { if (CARDS[p.card].fly) dodge(s, p, dark); else lose(s, p, 'crushed') }
  them(s, () => { for (const p of s.ships) if (on.has(p.y * W + p.x)) dodge(s, p, dark) }) // his own know its way
  breaks(s, (n) => on.has(n)); return true
}
function looks(s, b, face) {
  if (b.face === face) return
  const by = ((face - b.face + 5) % 4) - 1; b.face = (b.f ?? s.him).face = face; say({ t: 'turn', id: idOf(b), at: [b.x, b.y], face, by, ...(!b.f && { pivot: 0 }) })
}
/** The way it takes from here: { in: ends of turns until it runs, by: [dx, dy] to where it lies down before it, face, runs: whether there is a way that meets her as her wheel stands }. It comes at her side sooner than at her bow, and not through his front. */
function aims(s, b) {
  const [, { box: next }, then] = outline(s), his = b.f ? [lying(s.him).box, course(s.him).box] : []; let best = null, top = -Infinity
  for (let i = -RULE.shifts; i <= RULE.shifts; i++) for (let j = Math.abs(i) - RULE.shifts; j <= RULE.shifts - Math.abs(i); j++) {
    const x = b.x + i, y = b.y + j, off = Math.abs(i) + Math.abs(j); if (x < 1 || y < 1 || x > W - 2 || y > H - 2 || covers(x, y, next) || his.some((q) => covers(x, y, q))) continue
    const near = -Math.abs(x - then.x) - Math.abs(y - then.y) - 200; if (near > top) { top = near; best = { in: 2, by: [i, j], face: Math.abs(then.x - x) > Math.abs(then.y - y) ? (then.x > x ? 0 : 2) : then.y > y ? 1 : 3, runs: 0 } }
    for (let face = 0; face < 4; face++) {
      const [dx, dy] = D[face]; for (let k = 1; k <= RULE.far; k++) {
        const c = x + dx * k, r = y + dy * k; if (his.some((q) => covers(c, r, q))) break
        const wide = covers(c, r, then.box); if (!wide) continue
        const v = wide * 4 - k * 0.5 - off - ((face - then.face + 4) % 4 === 2 ? 14 : 0) - (k < 2 ? 6 : 0); if (v > top) { top = v; best = { in: 2, by: [i, j], face, runs: 1 } } break
      }
    }
  }
  return best
}
/** So many of its spaces, with its middle at x, y, lie in this box. */
const covers = (x, y, [x0, y0, x1, y1]) => Math.max(0, Math.min(x + 1, x1) - Math.max(x - 1, x0) + 1) * Math.max(0, Math.min(y + 1, y1) - Math.max(y - 1, y0) + 1)
/** The spaces it will run over from x, y, three wide. */
const lane = (x, y, face) => { const [dx, dy] = D[face], out = []; for (let k = 2; k <= RULE.far + 1; k++) for (const o of AROUND) { const c = [x + dx * k - dy * o, y + dy * k + dx * o]; if (IN(...c)) out.push(c) } return out }

/** He breaks at the wall behind his second bays: the front lies where he lay, and the back a space behind where it was in him. Where that space is not free, the front goes one ahead instead. Whoever of hers was at his stern is at the back from now on. */
function parts(s) {
  const h = s.him, each = h.lights, back = D[(h.face + 2) % 4], own = set(B.cells(her(h))), hers = set(B.cells(her(s))), room = (l) => l.every(([x, y]) => own.has(y * W + x) || (IN(x, y) && !inMass(s, x, y) && !hers.has(y * W + x) && !s.foes.some((q) => cellsOf(q).some((c) => n1(c) === y * W + x))))
  h.lights = h.lightsMax = each; h.bound = { half: 'front', go: RULE.front[s.captain.form], way: null }; h.parts = [...h.parts.filter((id) => id !== 'bulkheads'), 'bulkheads']; h.took.hull = 0
  for (const b of [2, 5]) { if (h.bays[b] && !h.bays[b].part) h.pile.push(h.bays[b].card); if (h.guns[b]) h.pile.push(h.guns[b]); h.bays[b] = h.guns[b] = null; h.shut[b] = h.shuts[b] = 'taken' }
  const clear = room(body(...cell(h, -3, 0))) || !them(s, () => budge(s, D[h.face], 'way')), [x, y] = cell(h, -3, 0), f = Object.assign(foe(s, 'half', x - 1, y - 1, h.face), { count: 0, hull: each, whole: each })
  if (clear && body(x, y).some((c) => hers.has(n1(c)))) budge(s, back, 'him') // neither has room: she gives way
  s.foes.push(f); say({ t: 'parts', id: 'him', piece: bodyOf(f) }); sweeps(s, f, set(body(x, y)))
  for (const p of s.ships) if (p.on === 'him') { const at = partOf(h, p.x, p.y); if (at === null) { p.on = f.id; p.at = null; p.keep = null } else p.at = at }
}
export const halves = {
  begins(s) { s.him.bound = { floor: Math.floor(s.him.lights / 2) } },
  turns(s) { const b = backOf(s), h = s.him; if (!b) { if (h.bound.way) h.bound = { ...h.bound, way: null }; return } const { way } = h.bound; h.bound = { ...h.bound, way: b.f?.held ? null /* it lies still this turn, and no sign counts down */ : way?.in > 1 ? { ...way, in: way.in - 1 } : aims(s, b) } },
  moved(s) {
    const h = s.him, b = backOf(s); if (h.bound.floor) { if (h.lights <= h.bound.floor) parts(s); return }
    const { way } = h.bound; if (!b || !way) return
    if (b.f ? b.f.stood === s.turn /* a Grapple laid this turn holds from the next one on */ : gripped(h) || h.still) { h.bound = { ...h.bound, way: null }; return } // held: it has to look for its way anew
    if (way.in > 1) { const [dx, dy] = way.by; for (const [d, n] of [[dx < 0 ? 2 : 0, Math.abs(dx)], [dy < 0 ? 3 : 1, Math.abs(dy)]]) for (let i = 0; i < n && step(s, b, d, false); i++); looks(s, b, way.face); if (!way.runs) h.bound = { ...h.bound, way: null }; return }
    for (let i = 0; i < RULE.far && step(s, b, way.face, true); i++); h.bound = { ...h.bound, way: null }
  },
  falls(s) {
    const h = s.him, b = backOf(s); if (!b?.f || s.over) return
    const { f } = b; say({ t: 'gone', id: 'him', at: [h.x, h.y], why: 'half', then: fid(f) /* who is he from here on */ }); for (const p of s.ships.slice()) if (p.card === 'claw') lose(s, p, 'spent')
    Object.assign(h, { x: b.x, y: b.y, face: b.face, lights: f.hull, lightsMax: f.whole, took: { hull: f.took } /* what the front has lost of its armor this turn is not lost here */, parts: ['bulkheads'], helm: null, grip: 0, still: 0, crew: 0, orders: 0, bays: Array(6).fill(null), guns: Array(6).fill(null), tube: null, shut: Array(6).fill('taken'), shuts: Array(6).fill('taken'), hand: [], deck: [], pile: [], bound: { half: 'back', go: 0, by: [], way: h.bound.way } })
    s.foes = s.foes.filter((q) => q !== f); for (const p of s.ships) { if (p.on === 'him') p.on = null; if (p.on === f.id) { p.on = 'him'; p.at = partOf(h, p.x, p.y) } restand(s, p) } them(s, () => { for (const p of s.ships) if (p.on === null) p.keep = rel(s, p.x, p.y) })
  },
  /** breaks: the hull at which he does, while he is whole. back: whose picture it is now ('him' or the id of a foe), in: ends of turns until it runs, 0: it looks for a way. sweeps: the spaces it runs over then, from where it lies down before it. */
  tells(s, a) {
    if (s.him.bound.floor) return { breaks: s.him.bound.floor, signs: [{ id: 'halves', n: s.him.bound.floor }] }
    const b = backOf(s); if (!b) return { back: null, signs: [] }
    const { way } = s.him.bound, then = way?.in === 2 && way.runs && !a?.after.over ? backOf(a.after) : null, from = way?.in === 1 ? b : then && a.after.him.bound.way ? { x: then.x + a.dx, y: then.y + a.dy } : null, n = way?.runs ? way.in : 0
    return { back: idOf(b), in: n, sweeps: from ? lane(from.x, from.y, way.face) : [], face: way?.face ?? b.face, signs: [...(b.f ? [{ id: 'half', n: b.f.hull }] : []), ...(n ? [{ id: 'charge', turns: n }] : [])] }
  },
}
