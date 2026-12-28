// The events of a turn as acts for the eye, one after another in the order they happened. Pure: it knows no picture and no second.
// Cells gone one after another by one ship are one long movement, guns that fire one after another are one side, and what a hit does belongs to the shot that made it.
//   Turned twice on one spot is one long turn.
//   move  { id, to, n, way, with, aside: a great ship goes to the side and not ahead, 1 to starboard, -1 to port; pushed: { by, i, d }, whoever goes there takes this one along by d, from its ith space on }     turn { id, to, by, pivot, with }     side { id, side, lines, guns, some: how strong, when only some guns fire }     shot { id, cells, at, falls }     strike { id, at, on }
//   work  { id, to, n, how, shuts }: a ship of hers does its work, and the hit it makes is in `does`; shuts: the bay it takes; same: what the one that is lost by it does in the same moment       home { id, bay }: it goes aboard
//   ram   { id: who rams, to, by: 'both' when it is bow against bow, side, dmg, cost, with: whom it pushes }
//   drift { way, with }: the rubble moves a space, and whoever hides in it goes along
//   parts { id, piece }: he breaks in two, and `piece` is his back (../shadow/ends/halves.mjs)
//   plates { at }: he has pushed ice onto these cells (../shadow/ends/shuts.mjs)
//   roll  { id }: a great ship rolls about her own length, and her bays have changed sides
//   scrap { id, i, from, at, face, stopped }: a great ship throws the ith piece overboard, and what it hits is in `does`; stopped: a gun shoots it down there
//   haul  { id, to, thing, from, at }: a Hauler goes to a thing, by its id or null for a block of rubble, takes it from one space to another and lies at `to` then; id null: it goes back by itself
//   sweep { id, by, cells }: the Wrecking Ball of a great ship comes round over these cells, by: the way she has swung; whom it hits is in `does`
//   push  { with }                     held { id, by }                      new { piece }                      gone { id, why }     dies { id, then, half }: a great ship is lost; then: the half of him that is he from here on; half: it was only that, and he fights on     order { is, text, ... }
// `with`: [{ id, to, f, crash }] what is carried along; `does`: [{ f, ...hit or gone }]; f: how far through the act, 0 to 1.
export function acts(events, bodies) {
  const out = [], greats = new Set(['me', 'him', ...bodies.filter((b) => b.great).map((b) => b.id)]), at = new Map(bodies.map((b) => [b.id, b.at])), push = (a) => { const act = { with: [], does: [], ...a }; out.push(act); return act }
  let now = null
  const going = new Map() // who is on the way, for as long as nothing but going happens: her small ships go space by space with her, and each is one movement
  for (let i = 0; i < events.length; i++) {
    const e = events[i], next = events[i + 1]; if (!['go', 'turn', 'shove', 'crash', 'gone', 'state'].includes(e.t) && e.by !== 'side') going.clear()
    if (e.t === 'go') {
      if (now?.do !== 'move' || now.id !== e.id) { const had = going.get(e.id); now = had ?? push({ do: 'move', id: e.id, from: at.get(e.id), n: 0 }); going.set(e.id, now) }
      const was = at.get(e.id); now.to = e.at; now.n += Math.max(1, was ? Math.abs(e.at[0] - was[0]) + Math.abs(e.at[1] - was[1]) : 1); at.set(e.id, e.at); if (e.aside) now.aside = e.aside
    } else if (e.t === 'turn') { if (now?.do === 'turn' && now.id === e.id) { now.by += e.by; now.face = e.face } else now = push({ do: 'turn', id: e.id, from: at.get(e.id), to: e.at, by: e.by, face: e.face, pivot: e.pivot }); at.set(e.id, e.at) }
    else if (e.t === 'shove' || e.t === 'crash') {
      const she = [...going.values()].find((a) => a.aside), his = going.get(e.id); if (she) now = she
      if (she && his && his !== she && e.t === 'shove') { const was = at.get(e.id), d = his.pushed?.d ?? [0, 0]; his.pushed = { i: she.n, ...his.pushed, by: she, d: [d[0] + e.at[0] - was[0], d[1] + e.at[1] - was[1]] }; his.to = e.at; at.set(e.id, e.at); continue } // he goes his own way and is taken along to the side in the same moment
      if (!['move', 'turn', 'push', 'ram', 'drift'].includes(now?.do)) now = push({ do: 'push' })
      const had = now.with.find((w) => w.id === e.id)
      if (e.t === 'crash') { if (had) had.crash = true; else now.with.push({ id: e.id, to: at.get(e.id), i: now.n ?? 0, crash: true }) }
      else { if (had) had.to = e.at; else now.with.push({ id: e.id, to: e.at, i: now.n ?? 0 }); at.set(e.id, e.at) }
    } else if (e.t === 'ram') { going.clear(); now = push({ ...e, do: 'ram', id: e.by === 'both' ? 'me' : e.by, to: e.by === 'both' ? 'him' : e.to, n: 1 })
    } else if (e.t === 'drift') { going.clear(); now = push({ do: 'drift', way: e.way })
    } else if (e.t === 'plates') { push({ do: 'plates', at: e.at }); now = null
    } else if (e.t === 'gun') {
      if (now?.do !== 'side' || now.id !== e.id || now.side !== e.side) now = push({ do: 'side', id: e.id, side: e.side, face: e.face, lines: [] })
      now.lines.push({ from: e.from, cells: e.cells, bay: e.bay }); if (e.shot) now.some = e.shot
    } else if (e.t === 'shot') now = push({ do: 'shot', id: e.id, cells: e.cells, at: e.at, ...(e.falls ? { falls: e.falls } : {}) })
    else if (e.t === 'held') now = next?.t === 'hit' && events.slice(i + 1, i + 8).some((g) => g.t === 'gone' && g.id === e.id) ? push({ do: 'strike', id: e.id, at: next.cell ?? at.get(e.by), on: e.by }) : push({ do: 'held', id: e.id, by: e.by })
    else if (e.t === 'hit') { if (!now) now = push({ do: 'push' }); now.does.push({ ...e, i: now.n ?? now.lines?.length ?? 0, cell: e.cell ?? at.get(e.to) }) }
    else if (e.t === 'parts') { greats.add(e.piece.id); at.set(e.piece.id, e.piece.at); push({ do: 'parts', id: e.id, piece: e.piece }); now = null }
    else if (e.t === 'gone' && greats.has(e.id) && ['destroyed', 'half'].includes(e.why)) { push({ do: 'dies', id: e.id, ...(e.why === 'half' ? { then: e.then } : e.id === 'him' || e.id === 'me' ? {} : { half: true }) }); now = null }
    else if (e.t === 'gone' && e.why === 'fuel') { push({ do: 'fuel', id: e.id, at: e.at }); now = null }
    else if (e.t === 'gone') { if (now && !['left', 'under'].includes(e.why)) now.does.push({ ...e, i: now.n ?? now.lines?.length ?? 0 }); else push({ do: 'gone', id: e.id, why: e.why }) }
    else if (e.t === 'work' && e.to === null) now = null // what a ship sends out comes next, as something new
    else if (e.t === 'work') { const to = e.how === 'guard' && at.has(e.by) ? e.by : e.to; now = push({ do: 'work', id: e.id, to, n: null, by: e.n, how: e.how, at: at.get(to), ...(e.how === 'rob' && { card: e.card, bay: e.bay }) }) } // a Guard Flight fires at whoever strikes, and not at the one it is with
    else if (e.t === 'shut' && e.why === 'taken' && now?.do === 'work') now.shuts = e.bay
    else if (e.t === 'shut' && e.why === 'hit') { const d = now?.does.findLast((d) => d.t === 'hit' && d.bay === e.bay && d.to === (e.his ? 'him' : 'me')); if (d) d.open = true } // the hit tore that bay open: ../her/ship.js, struck
    else if (e.t === 'home') { push({ do: 'home', id: e.id, bay: e.bay }); now = null }
    else if (e.t === 'gone' && e.why === 'home') now = null // it is aboard
    else if (e.t === 'new') { at.set(e.piece.id, e.piece.at); now = push({ do: 'new', piece: e.piece, bay: e.bay, of: e.his ? 'him' : 'me' }) }
    else if (e.t === 'sweep') now = push({ do: 'sweep', id: e.id, by: e.by, cells: e.cells })
    else if (e.t === 'arm') now = push({ do: 'arm', id: e.id }) // an arm is swung out over what lies at its side; whom it hits is in `does`
    else if (e.t === 'haul') { const own = !e.back && out.findLast((a) => a.do === 'move' && a.id === e.id), what = { do: 'haul', thing: e.piece?.id ?? null, from: e.from, at: e.at }; if (own) Object.assign(own, what); else push({ ...what, id: e.back ? null : e.id, to: at.get(e.id) }); if (e.piece) at.set(e.piece.id, e.at); now = null }
    else if (e.t === 'roll') { push({ do: 'roll', id: e.id }); now = null }
    else if (e.t === 'scrap') now = push({ do: 'scrap', id: e.id, i: e.i, from: e.from, at: e.at, face: e.face, ...(e.stopped && { stopped: true }) })
    else if (e.t === 'order') { push({ do: 'order', ...e }); now = null }
  }
  for (let i = 0; i < out.length; i++) { const a = out[i], j = a.do === 'work' ? out.findIndex((b, k) => k > i && b.do === 'work' && b.id === a.to && a.does.some((d) => d.t === 'gone' && d.id === b.id)) : -1; if (j > 0) a.same = out.splice(j, 1)[0] } // both shoot at once by the rules, so whoever is lost has shot in the same moment, and not after it
  for (const e of events) if (e.t === 'holds') for (const a of out) { if (a.do === 'ram') a.holds = e.id; for (const d of a.does) if (d.t === 'hit' && d.to === e.id) d.holds = true } // both fell, and this one stands with its last mark: nothing puts its engines out
  for (const a of out) if (a.do === 'side') for (const d of a.does) { const { bay } = a.lines[d.i - 1] ?? {}; while (bay != null && a.lines[d.i]?.bay === bay) d.i++ } // the lines of one bay are one blow, and what it hits is hit when all of it is there
  for (const a of out.flatMap((b) => (b.same ? [b, b.same] : b))) { const all = a.n ?? a.lines?.length ?? 0; for (const d of [...a.does, ...a.with]) { d.f = all ? d.i / all : a.do === 'shot' || a.do === 'strike' || a.do === 'work' || a.do === 'scrap' ? 1 : 0.6; delete d.i } }
  return out
}

// ---------------------------------------------------------------- the same acts in the order the eye has them (the lead, 2026-12-23, letter 39: "Everything small sails at once; then the strikes in one row by whom they strike, the biggest last")
/** Whom an act has to do with, great ships left out: two acts with nobody in common can change places. */
const with1 = (a, great) => new Set([a.id, a.piece?.id, a.on, a.do === 'work' ? a.to : null, ...a.with.map((w) => w.id), ...a.does.map((d) => (d.t === 'gone' ? d.id : d.to)), ...(a.same ? with1(a.same, great) : [])].filter((id) => id != null && !great(id)))
export const isSail = (a, great) => ['move', 'turn'].includes(a.do) && !great(a.id), isBlow = (a, great) => ['work', 'strike'].includes(a.do) && !great(a.id)
const hits = (a, great) => a.does.filter((d) => d.t === 'hit' && great(d.to))
/** Must the one be seen before the other? Where they have somebody in common; where both hit the same great ship, whose armor takes the first of it; and where the one takes away what lay in the way of the other. */
export function first(a, b, great) {
  const mine = with1(a, great); for (const id of with1(b, great)) if (mine.has(id)) return true
  if (hits(a, great).some((d) => hits(b, great).some((e) => e.to === d.to))) return true
  const at = a.at, gone = at && isBlow(a, great) && a.does.some((d) => d.t === 'gone'), in1 = (i) => at[i] >= Math.min(b.from[i], b.to[i]) - 0.6 && at[i] <= Math.max(b.from[i], b.to[i]) + 0.6; return !!gone && isSail(b, great) && !!b.from && in1(0) && in1(1)
}
/** great(id): is that a great ship? What sails before a blow sails first, all of it together; then the blows, by whom they strike: what is small first, and last the great ship that loses the most. Only blows and what sails between them change places, and only where nothing comes of it. */
export function rows(list, great) {
  const out = [], free = (a) => isSail(a, great) || isBlow(a, great)
  for (let i = 0; i < list.length;) {
    if (!free(list[i])) { out.push(list[i++]); continue }
    let rest = []; while (i < list.length && free(list[i])) rest.push(list[i++])
    const loses = new Map(); for (const d of rest.flatMap((a) => hits(a, great))) loses.set(d.to, (loses.get(d.to) ?? 0.5) + (d.dmg ?? 0)); const rank = (a) => Math.max(0, ...hits(a, great).map((d) => loses.get(d.to)))
    let row = false
    while (rest.length) {
      const last = rest.findLastIndex((a) => isBlow(a, great)), open = rest.filter((a, k) => rest.slice(0, k).every((b) => !first(b, a, great))), next = open.filter((a) => isBlow(a, great)).sort((a, b) => rank(a) - rank(b))[0], goes = open.find((a) => isSail(a, great) && rest.indexOf(a) < last)
      const a = last < 0 ? rest[0] : row ? next ?? goes : goes ?? next; row = last >= 0 && isBlow(a, great); out.push(a); rest = rest.filter((b) => b !== a)
    }
  }
  return out
}
/** What can be seen side by side, one way for each: who comes out of a bay, who is out of fuel, the rubble that drifts, and who sails before or after that. From i on; null where there is only one. A sail that is followed by the going of a great ship goes with that. apart: nobody of them has to do with what goes next, so it need not wait until they are there. */
const ENDS = ['new', 'fuel', 'drift', 'plates', 'push', 'gone', 'order', 'home']
export function ways(list, i, great) {
  const ends = (a) => ENDS.includes(a.do) && !great(a.id) && !a.with.some((w) => great(w.id)); if (!ends(list[i]) && !isSail(list[i], great)) return null
  let k = i; while (k < list.length && (ends(list[k]) || isSail(list[k], great))) k++
  const born = new Set(list.slice(i, k).map((a) => a.piece?.id)); if (list[k] && !isBlow(list[k], great)) while (k > i && isSail(list[k - 1], great) && !born.has(list[k - 1].id)) k--
  if (!list.slice(i, k).some(ends)) return null
  let all = []; for (const a of list.slice(i, k)) { const ices = (b) => b.do === 'drift' || b.do === 'plates' || b.does.some((d) => d.why === 'spent'), old = all.filter((way) => way.some((b) => first(b, a, great) || ices(b) && ices(a))); all = [...all.filter((way) => !old.includes(way)), [...old.flat(), a]] }
  const after = list.slice(k), goes = after.findIndex((a) => !['move', 'turn'].includes(a.do)), apart = !!after[0] && !isBlow(after[0], great) && list.slice(i, k).every((a) => (goes < 0 ? after : after.slice(0, goes)).every((b) => !first(a, b, great)))
  return all.length < 2 ? null : { n: k - i, apart, all: all.sort((a, b) => (a[0].do === 'new') - (b[0].do === 'new')) } // who comes out of a bay last: each of them is heard
}
