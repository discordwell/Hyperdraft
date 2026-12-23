// The events of a turn as acts for the eye, one after another in the order they happened. Pure: it knows no picture and no second.
// Cells gone one after another by one ship are one long movement, guns that fire one after another are one side, and what a hit does belongs to the shot that made it.
//   Turned twice on one spot is one long turn.
//   move  { id, to, n, way, with }     turn { id, to, by, pivot, with }     side { id, side, lines, guns, some: how strong, when only some guns fire }     shot { id, cells, at, falls }     strike { id, at, on }
//   work  { id, to, n, how, shuts }: a ship of hers does its work, and the hit it makes is in `does`; shuts: the bay it takes; same: what the one that is lost by it does in the same moment       home { id, bay }: it goes aboard
//   ram   { id: who rams, to, by: 'both' when it is bow against bow, side, dmg, cost, with: whom it pushes }
//   drift { way, with }: the rubble moves a space, and whoever hides in it goes along
//   push  { with }                     held { id, by }                      new { piece }                      gone { id, why }     dies { id }: a great ship is lost     order { is, text, ... }
// `with`: [{ id, to, f, crash }] what is carried along; `does`: [{ f, ...hit or gone }]; f: how far through the act, 0 to 1.
export function acts(events, bodies) {
  const out = [], at = new Map(bodies.map((b) => [b.id, b.at])), push = (a) => { const act = { with: [], does: [], ...a }; out.push(act); return act }
  let now = null
  const going = new Map() // who is on the way, for as long as nothing but going happens: her small ships go space by space with her, and each is one movement
  for (let i = 0; i < events.length; i++) {
    const e = events[i], next = events[i + 1]; if (!['go', 'turn', 'shove', 'crash', 'gone', 'state'].includes(e.t)) going.clear()
    if (e.t === 'go') {
      if (now?.do !== 'move' || now.id !== e.id) { const had = going.get(e.id); now = had ?? push({ do: 'move', id: e.id, from: at.get(e.id), n: 0 }); going.set(e.id, now) }
      const was = at.get(e.id); now.to = e.at; now.n += Math.max(1, was ? Math.abs(e.at[0] - was[0]) + Math.abs(e.at[1] - was[1]) : 1); at.set(e.id, e.at)
    } else if (e.t === 'turn') { if (now?.do === 'turn' && now.id === e.id) { now.by += e.by; now.face = e.face } else now = push({ do: 'turn', id: e.id, from: at.get(e.id), to: e.at, by: e.by, face: e.face, pivot: e.pivot }); at.set(e.id, e.at) }
    else if (e.t === 'shove' || e.t === 'crash') {
      if (!['move', 'turn', 'push', 'ram', 'drift'].includes(now?.do)) now = push({ do: 'push' })
      const had = now.with.find((w) => w.id === e.id)
      if (e.t === 'crash') { if (had) had.crash = true; else now.with.push({ id: e.id, to: at.get(e.id), i: now.n ?? 0, crash: true }) }
      else { if (had) had.to = e.at; else now.with.push({ id: e.id, to: e.at, i: now.n ?? 0 }); at.set(e.id, e.at) }
    } else if (e.t === 'ram') { going.clear(); now = push({ ...e, do: 'ram', id: e.by === 'both' ? 'me' : e.by, to: e.by === 'both' ? 'him' : e.to, n: 1 })
    } else if (e.t === 'drift') { going.clear(); now = push({ do: 'drift', way: e.way })
    } else if (e.t === 'gun') {
      if (now?.do !== 'side' || now.id !== e.id || now.side !== e.side) now = push({ do: 'side', id: e.id, side: e.side, face: e.face, lines: [] })
      now.lines.push({ from: e.from, cells: e.cells, bay: e.bay }); if (e.shot) now.some = e.shot
    } else if (e.t === 'shot') now = push({ do: 'shot', id: e.id, cells: e.cells, at: e.at, ...(e.falls ? { falls: e.falls } : {}) })
    else if (e.t === 'held') now = next?.t === 'hit' && events.slice(i + 1, i + 8).some((g) => g.t === 'gone' && g.id === e.id) ? push({ do: 'strike', id: e.id, at: next.cell ?? at.get(e.by), on: e.by }) : push({ do: 'held', id: e.id, by: e.by })
    else if (e.t === 'hit') { if (!now) now = push({ do: 'push' }); now.does.push({ ...e, i: now.n ?? now.lines?.length ?? 0, cell: e.cell ?? at.get(e.to) }) }
    else if (e.t === 'gone' && (e.id === 'him' || e.id === 'me') && e.why === 'destroyed') { push({ do: 'dies', id: e.id }); now = null }
    else if (e.t === 'gone' && e.why === 'fuel') { push({ do: 'fuel', id: e.id, at: e.at }); now = null }
    else if (e.t === 'gone') { if (now && e.why !== 'left') now.does.push({ ...e, i: now.n ?? now.lines?.length ?? 0 }); else push({ do: 'gone', id: e.id, why: e.why }) }
    else if (e.t === 'work' && e.to === null) now = null // what a ship sends out comes next, as something new
    else if (e.t === 'work') { const to = e.how === 'guard' && at.has(e.by) ? e.by : e.to; now = push({ do: 'work', id: e.id, to, n: null, by: e.n, how: e.how, at: at.get(to) }) } // a Guard Flight fires at whoever strikes, and not at the one it is with
    else if (e.t === 'shut' && e.why === 'taken' && now?.do === 'work') now.shuts = e.bay
    else if (e.t === 'shut' && e.why === 'hit') { const d = now?.does.findLast((d) => d.t === 'hit' && d.bay === e.bay && d.to === (e.his ? 'him' : 'me')); if (d) d.open = true } // the hit tore that bay open: ../her/ship.js, struck
    else if (e.t === 'home') { push({ do: 'home', id: e.id, bay: e.bay }); now = null }
    else if (e.t === 'gone' && e.why === 'home') now = null // it is aboard
    else if (e.t === 'new') { at.set(e.piece.id, e.piece.at); now = push({ do: 'new', piece: e.piece, bay: e.bay, of: e.his ? 'him' : 'me' }) }
    else if (e.t === 'order') { push({ do: 'order', ...e }); now = null }
  }
  for (let i = 0; i < out.length; i++) { const a = out[i], j = a.do === 'work' ? out.findIndex((b, k) => k > i && b.do === 'work' && b.id === a.to && a.does.some((d) => d.t === 'gone' && d.id === b.id)) : -1; if (j > 0) a.same = out.splice(j, 1)[0] } // both shoot at once by the rules, so whoever is lost has shot in the same moment, and not after it
  for (const e of events) if (e.t === 'holds') for (const a of out) { if (a.do === 'ram') a.holds = e.id; for (const d of a.does) if (d.t === 'hit' && d.to === e.id) d.holds = true } // both fell, and this one stands with its last mark: nothing puts its engines out
  for (const a of out) if (a.do === 'side') for (const d of a.does) { const { bay } = a.lines[d.i - 1] ?? {}; while (bay != null && a.lines[d.i]?.bay === bay) d.i++ } // the lines of one bay are one blow, and what it hits is hit when all of it is there
  for (const a of out.flatMap((b) => (b.same ? [b, b.same] : b))) { const all = a.n ?? a.lines?.length ?? 0; for (const d of [...a.does, ...a.with]) { d.f = all ? d.i / all : a.do === 'shot' || a.do === 'strike' || a.do === 'work' ? 1 : 0.6; delete d.i } }
  return out
}
