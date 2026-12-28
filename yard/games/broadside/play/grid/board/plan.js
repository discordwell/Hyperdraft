// plan.js: what is on its way beyond this End turn, and what each of hers does, in words, where one points at it. Where everybody will lie are the pale bodies (../pieces/pale.js), and what strikes whom is signs.js; both come from sight.js.
import { bodies } from './future.js'
import { robs } from './thief.js'
import { dated, little, span, when } from './signs.js'
import { DARK, HARM, HERS, HERWAY, THEIRS } from './tones.js'

const same = (a, b) => String(a) === String(b)

/** Does its way end there because of rubble or the dark mass, which moves on or lies still, or only because it has gone too far? */
const ends1 = (t, [x, y], [dx, dy]) => { const v = t.seen, way = v.drift ?? [0, 0], hard = new Set([...v.rubble ?? [], ...v.mass?.cells ?? []].map(String)); return [0, 1, 2, 3].some((n) => [[x, y], [x + dx, y + dy]].some(([a, b]) => hard.has(String([a - way[0] * n, b - way[1] * n])))) }
/** Which side of a great ship something comes to that goes this way, as she lies now. */
const sideFrom = ({ facing: [a, b] }, face, dirs) => { const [u, v] = dirs[face], ahead = -(u * a + v * b); return ahead > 0.5 ? 'bow' : ahead < -0.5 ? 'stern' : u * b - v * a > 0 ? 'starboard' : 'port' }
/** One torpedo's way after this End turn, broken, with a tick for each turn: { at: where it lies when this turn is over, face, mine, run: its legs, in from the first that is not over yet }. held: it is still in the hand, and where it goes is what one looks for.
 *  Red only where it ends at her or at something of hers, his and her own (act 2 by hand, 2026-12-24: her Torpedo went into her own Fighters). At its end a hollow plate of what it takes, or a bar: with +2 where the armor there takes all of it, and without a number at a rock.
 *  Gives { at, face, met, stops, n, over } for the glass and the plates. */
export function track(t, { id, at: from, face, mine, run, held = false }, k = 1) {
  const sc = t.scene, { low, unit, S } = sc, flat = (c) => sc.flat(c), hers = (id) => id === 'me' || t.seen.ships?.some((p) => p.id === id && p.mine !== false), met = run.find((l) => l.meets) ?? null, harm = met && hers(met.meets), color = harm ? HARM : mine ? (held ? HERS : HERWAY) : THEIRS, w = Math.max(2.4, held ? 3.4 : 0) * unit
  let at = from; const legs = met ? run.slice(0, run.indexOf(met) + 1) : run
  for (const [i, leg] of legs.entries()) {
    const end = leg.cells.at(-1); if (!end) continue; const way = [flat(at), ...(leg.turns ?? []).map((b) => flat(b.at)), flat(end)], fade = met ? 1 : [0.8, 0.5, 0.28][i] ?? 0.28 /* it meets nobody: it goes out into the dark */; face = leg.turns?.at(-1).face ?? face
    low.line(way, w + 3 * unit, DARK, 0.4 * fade * k, { y: 0.8 }); low.line(way, w, color, fade * k, { y: 0.9, dash: 9 * unit }); const a = sc.face(face), [x, z] = flat(end), r = 7 * unit; if (leg !== legs.at(-1)) low.line([[x - Math.sin(a) * r, z + Math.cos(a) * r], [x + Math.sin(a) * r, z - Math.cos(a) * r]], 2.4 * unit, color, fade * k, { y: 0.9 }); at = end
  }
  const last = legs.at(-1), a1 = sc.face(face), great = met && (met.meets === 'me' ? t.seen.me : met.meets === 'him' ? t.seen.him : null), armor = great?.armor?.[sideFrom(great, face, sc.g.dirs)].armor ?? 0, rock = !met && !!last && ends1(t, at, [Math.cos(a1), Math.sin(a1)].map(Math.round))
  if (met) low.tip(flat(at), sc.face(face), 15, color, k, 1); const a = sc.face(face); return { id, at, held, side: great && sideFrom(great, face, sc.g.dirs), raw: met?.n ?? 0, armor, dir: [Math.cos(a), Math.sin(a)], S, met, great: !!great, mine, harm, rock, turns: last ? last.in : 0, n: met?.n ? Math.max(0, met.n - armor) : 0, more: met?.n && met.n <= armor ? armor - met.n + 1 : 0 }
}
/** The ends of those ways: what lies on the glass, and their plates. later: so many End turns after the next one. */
export function ends(t, all, dim = () => 1) {
  // What she has on its way to him stands on him once, all of it together, turn by turn, and each torpedo has its own number only while one points at it or holds it. ("Four green tags in a pile", none tied to its torpedo: a player by hand on a phone, 28 December 2026.)
  // He can still turn away from all that is not of the next turn, and so it says "up to".
  const own = (q) => q.held || t.focus === q.id, sent = all.filter((q) => q.mine && !q.harm && q.great && q.met && !q.rock && q.turns > 1), sums = new Map(); for (const q of sent.filter((q) => !own(q))) { const at = sums.get(q.turns) ?? new Map(), was = at.get(q.side) ?? { raw: 0, armor: q.armor }; was.raw += q.raw; at.set(q.side, was); sums.set(q.turns, at) }
  const him = t.seen.him, told = all.some(own) ? [] : [...sums].map(([turns, sides]) => [turns, [...sides.values()].reduce((n, { raw, armor }) => n + Math.max(0, raw - armor), 0)]).filter(([, n]) => n > 0).sort((a, b) => a[0] - b[0]).slice(0, 2), says = ([turns, n]) => span({ from: turns < 3 && (him.cone?.length ?? 1) < 2 && !him.sealed ? n : 0, to: n }, little)
  const one = new Set(); for (const q of sent.filter((q) => q.more && !own(q))) { const k = `${q.turns} ${q.side}`, s = sums.get(q.turns).get(q.side); if (s.raw > s.armor || one.has(k)) q.more = 0; else { one.add(k); q.more = s.armor - s.raw + 1 } } // what one side stops together is one bar
  const { px, flat, UP } = t.scene, plates = told.length ? [{ key: 'runs him', at: him.at, h: UP, html: told.map((q, i) => (i ? `<small class="ends">${when(q[0] - 1)} ${says(q)}</small>` : dated(q[0] - 1, says(q)))).join(''), cls: 'next hers', of: 'him', dim: dim('him') }] : [], glass = (pen) => all.flatMap((q) => { if (!q.rock && !q.more) return []; const h = q.great ? UP : 4, [x, z] = flat(q.at), a = px([x, z], h), b = px([x + q.dir[0] * 10, z + q.dir[1] * 10], h); return [{ key: `end ${q.id}`, html: pen.bar(a, [b[0] - a[0], b[1] - a[1]], q.more || null, { armor: !!q.more }), dim: dim(q.id), layer: 1 }] })
  for (const q of all) if (q.met && !q.rock && !q.more && q.n && q.turns > 1 && (!sent.includes(q) || own(q)) && (!(q.harm && q.great) || q.turns > 3 && t.focus === q.id) /* what she loses in the next turns stands on her already, all of it together (signs.js); and what comes later than those only where one points at it */) plates.push({ key: `run ${q.id}`, at: q.at, h: q.great ? UP : 4, html: dated(Math.max(1, q.turns - 1), `−${q.n}`), cls: `next ${q.harm ? '' : q.mine ? 'hers' : 'his'}`, of: q.id, dim: dim(q.id) })
  for (const q of all) if (q.rock && q.mine) plates.push({ key: `rock ${q.id}`, at: q.at, h: 4, html: 'hits rubble', cls: 'dates below', dim: dim(q.id) }) // a green line ran to a rock and ended in a white bar, with no word (a player by hand, 28 December 2026)
  return { glass, plates }
}

/** What hers do in words, where one points at the ship, or holds it: { how it pushes, boards, guards }, and that a ship can work twice. late: the match is over before she has it. What a blow takes stands at whoever it takes it from. (The lead, 2026-12-23, letter 42.) */
export function deeds(t, f, q, dim) {
  const sc = t.scene, { low } = sc, v = f.seen, turn = f.turns[0]; if (!turn) return []; const at = (c) => sc.flat(c), body = new Map(bodies(v).map((b) => [b.id, b])), glass = [], looks = (id) => id != null && [t.focus, t.held, t.near].includes(id)
  const short = (a, b, cut) => { const dx = b[0] - a[0], dz = b[1] - a[1], d = Math.hypot(dx, dz) || 1, k = Math.min(cut, d * 0.35); return [[a[0] + dx / d * k, a[1] + dz / d * k], [b[0] - dx / d * k, b[1] - dz / d * k]] }
  const finger = t.root.classList.contains('phone') || !!globalThis.matchMedia?.('(hover: none)').matches
  const late = (w) => w.how === 'board' && t.seen.left != null && w.of - w.n > t.seen.left - 1
  for (const s of v.ships ?? []) {
    const works = []; for (const w of [s.work ?? []].flat()) { const was = works.find((o) => o.to === w.to && o.how === w.how); if (!was) works.push({ ...w }); else was.n = w.n }
    const mine = s.mine !== false, own = t.seen.ships?.find((p) => p.id === s.id)
    if (s.cell) for (const w of works) {
      const foe = body.get(w.to); if (!foe || w.how === 'hit' || w.how === 'clear') continue // a blow is drawn as one (signs.js)
      if (w.how === 'rob') { robs(t, s, w, at(foe.at), ([x, z], e, c) => { const d = Math.atan2(e[1] - z, e[0] - x); low.line([[x, z], e], 3 * sc.unit, c, dim(s.id, w.to), { y: 1.1 }); low.tip(e, d, 16, c, dim(s.id, w.to), 1.2) }); continue }
      const near = foe.cells.map(at).sort((a, b) => Math.hypot(a[0] - at(s.cell)[0], a[1] - at(s.cell)[1]) - Math.hypot(b[0] - at(s.cell)[0], b[1] - at(s.cell)[1]))[0], big = ['me', 'him'].includes(w.to), [a, b] = short(at(s.cell), near, 10), up = big ? sc.UP : 4
      if (w.how === 'guard') { if (!q.blows.some((o) => o.stops?.who === s.id)) continue; glass.push({ key: `guards ${s.id}`, html: (pen) => pen.line(sc.px(at(s.cell), 4), sc.px(b, up), mine ? HERS : THEIRS, pen.W(2, 1.4)).replaceAll('<path', '<path stroke-dasharray="5 5"'), dim: dim(s.id, w.to) }); if (looks(s.id)) t.tag(b, up, `stops ${w.n}`, 'work over stops'); continue } // the bar lies where the blow would land (signs.js), and a dotted line says whose it is
      const d = Math.atan2(b[1] - a[1], b[0] - a[0]), c = !mine && w.to === 'me' && w.how !== 'board' ? THEIRS : mine ? HERS : THEIRS; low.line([a, b], 3 * sc.unit, c, dim(s.id, w.to), { y: 1.1 }); low.tip(b, d, 16, c, dim(s.id, w.to), 1.2)
      if (looks(s.id) || t.focus === w.to && !big) t.tag([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], 4, ['shove', 'pull'].includes(w.how) ? (w.n ? `${w.how === 'pull' ? 'pulls' : 'pushes'} ${w.n} ${w.n === 1 ? 'space' : 'spaces'}` /* spaces, and no damage (the phone player, 2026-12-23) */ : 'no room to push') : w.how === 'board' ? (late(w) ? 'too late' : `boards ${w.n} of ${w.of}`) : w.n, `work${mine ? '' : ' theirs'}${late(w) ? ' none' : ''}`)
    }
    if (mine && own?.canTwice && (finger || looks(s.id) || t.over === `twice:${s.id}`) && t.held !== s.id && s.cell) t.tag(at(s.cell), 4, `<button data-key="twice:${s.id}">Twice<i></i></button>`, 'work twice') // only while one looks at that ship or at the button itself, with what it costs: one order. A finger looks at nothing before it presses, and for it the button stands there
    if (looks(s.id) && s.cell) { const told = [/^decoy/.test(s.card) && `<b>${s.name}</b>` /* a hollow ship was taken for a real one (a player, 2026-12-23) */, s.rests && !s.ends && '<em class="rests">rests</em>', s.hull < s.of && !s.ends && `<b>hull ${s.hull} of ${s.of}</b>`, s.fuel != null && !s.ends && `<q class="${s.fuel < 2 ? 'low' : ''}">${'<s></s>'.repeat(Math.max(0, s.fuel))}</q>`].filter(Boolean).join(''); if (told) t.tag(at(s.cell), 0, told, `own${mine ? '' : ' his'}`) }
  }
  for (const b of v.foes) { const to = turn.events.filter((e) => e.t === 'shove' && e.id === b.id).at(-1)?.at; if (to && !same(to, b.at) && looks(b.id)) { const [p, e] = short(at(b.at), at(to), 8); low.line([p, e], 3 * sc.unit, HERS, 0.8, { y: 1 }); low.tip(e, Math.atan2(e[1] - p[1], e[0] - p[0]), 15, HERS, 0.8, 1.1) } }
  return glass
}
/** What falls toward him when the turn ends (../shadow/ends/fall.mjs): everybody's pale body lies where the fall leaves it, and at her own the way she falls. */
export function fall(t, f) {
  const turn = f.turns[0], { low, flat, unit } = t.scene, fell = turn?.events.filter((e) => e.t === 'shove' && e.id === 'me' && e.by === 'fall') ?? []; if (!fell.length) return
  const lies = turn.events.slice(0, turn.events.indexOf(fell[0])).filter((e) => e.id === 'me' && ['go', 'turn', 'shove'].includes(e.t)).at(-1)?.at ?? f.seen.me.at, d = fell.at(-1).at.map((n, i) => n - lies[i]), a = Math.atan2(d[1], d[0])
  for (const c of turn.after.me.cells.filter((c) => !turn.after.me.cells.some((o) => same(o, c.map((n, i) => n + Math.sign(d[i])))))) { const [p, e] = [c.map((n, i) => n - d[i]), c].map(flat); low.line([p, e], 2.4 * unit, HERWAY, 0.8, { y: 1 }); low.tip(e, a, 13, HERWAY, 0.8, 1.1) }
}
