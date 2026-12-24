// What will happen, read from END played on copies. Everything the board shows of the future comes from here, so it cannot say one thing and do another.

/** A ship of hers or of his that is out, as a body on the board. It looks at the foe it is with, and otherwise where she looks. */
const bodyOf = (q, seen) => { const f = seen.foes.find((b) => b.id === q.on), dx = f && f.at[0] - q.cell[0], dy = f && f.at[1] - q.cell[1]; return { id: q.id, kind: q.kind, at: q.cell, face: q.face ?? (f ? (Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 0 : 2) : dy > 0 ? 1 : 3) : seen.me.face), cells: [q.cell], hull: q.hull, hullMax: q.of, mine: q.mine !== false, big: 1.4, ship: true } }
export const bodies = (seen) => { const small = (seen.small ?? []).map((b) => (b.ship ? { ...b, cells: [b.at] } : b)) /* the cells of a ship in `see` are where it can be sent */, ships = (seen.ships ?? []).filter((q) => q.cell && !small.some((b) => b.id === q.id)); return [{ ...seen.me, id: 'me', mine: true }, ...(seen.him ? [{ ...seen.him, id: 'him', mine: false }] : []), ...seen.foes, ...small, ...ships.map((q) => bodyOf(q, seen))] }

/** One END: where everybody goes, who fires in what order at which cells, who is hurt and who is gone. */
function read(events, before, after) {
  const at = new Map(bodies(before).map((b) => [b.id, b])), paths = new Map(), shots = [], bumps = [], hurt = new Map(), gone = []
  let shot = null
  // who only turns where it lies goes nowhere: a ship held fast was drawn with the arrow of a later turn (a fresh player, 2026-12-22)
  const go = (id, to, turns) => { const from = paths.get(id)?.at(-1) ?? at.get(id)?.at ?? to; if (turns && String(from) === String(to)) return; if (!paths.has(id)) paths.set(id, [from]); paths.get(id).push(to) }
  for (const e of events) {
    if (e.t === 'go' || e.t === 'shove' || e.t === 'turn') { go(e.id, e.at, e.t === 'turn'); shot = null }
    else if (e.t === 'work' || e.t === 'sweep') shot = null
    else if (e.t === 'gun') { if (shot?.guns && shot.by === e.id && shot.side === e.side) shot.lines.push({ from: e.from, cells: e.cells }); else shots.push(shot = { n: shots.length + 1, by: e.id, side: e.side, guns: true, lines: [{ from: e.from, cells: e.cells }], hits: [] }) }
    else if (e.t === 'shot') shots.push(shot = { n: shots.length + 1, by: e.id, lines: [{ cells: e.cells, at: e.at }], hits: [] })
    else if (e.t === 'hit') { const h = hurt.get(e.to) ?? { dmg: 0, stopped: 0 }; h.dmg += e.dmg; h.stopped += e.stopped ?? 0; hurt.set(e.to, h); (shot ? shot.hits : bumps).push(e) }
    else if (e.t === 'gone') gone.push(e)
  }
  const mine = new Set(bodies(before).filter((b) => b.mine).map((b) => b.id))
  for (const s of shots) s.mine = mine.has(s.by)
  return { before, after, events, paths, shots, bumps, hurt, gone }
}

/** The next ends from here: { state, seen, turns: [as above], cost: what the next END takes off her hull, over }. */
export function future(rules, state, ends = 2) {
  const seen = rules.see(state), turns = []
  for (let s = state, before = seen, over = rules.over(s); turns.length < ends && over === null;) {
    const { state: next, events } = rules.step(before.waits ? rules.step(s, 'his:').state : s, 'end'), after = rules.see(next) // in a match the other side would order first: nothing, as far as anybody can know
    over = rules.over(next); turns.push({ ...read(events, before, after), over, state: next }); s = next; before = after
  }
  return { state, seen, turns, cost: turns.length ? seen.me.hull - turns[0].after.me.hull : 0, over: turns.length ? turns[0].over : rules.over(state), why: turns[0]?.over === 'lost' ? rules.why?.(turns[0].state) : undefined }
}

/** Who leaves at this END without being wrecked: [{ kind, came: it was only on its way }]. */
export const leaves = (t) => t.gone.filter((e) => e.why === 'left').map((e) => { const came = t.events.find((q) => q.t === 'new' && q.piece.id === e.id)?.piece; return { kind: (came ?? bodies(t.before).find((q) => q.id === e.id))?.kind, came: !!came } }).filter((q) => q.kind && q.kind !== 'torpedo')

/** The futures the wheel can choose from, for the rows beside the board. Each says where all stand (V), what the END after it brings (F), how it ends (over), and what hit her on the way because she ran over it (crash).
 *  F goes on from `lived`, where the toy gives it: a turn that is the end of her does not make the turn after it look free. */
export const rowsOf = (rules, state) => rules.deals(state).map((d) => {
  const on = d.lived ?? d.state
  return { ...d, over: rules.over(d.state), V: rules.see(d.state), before: rules.before(d.state), shut: rules.shut?.(d.state), F: rules.over(on) ? null : future(rules, on, 1), crash: d.events.filter((e) => e.t === 'hit' && e.to === 'me' && e.who) }
})

/** This shot was the last thing that hit it before it was gone, and it did not leave by itself, or under her hull. (A player, 2026-12-23: "fire: wrecks Fire Boat" stood on a side of 1 against a 4. It was hit, stood, and turned away at END, when Bombers had taken the other one.) */
const wreckedBy = (t, shot, e) => !['spent', 'left', 'home', 'crushed'].includes(e.why) && shot.hits.includes(t.events.slice(0, t.events.indexOf(e)).filter((h) => h.t === 'hit' && h.to === e.id).at(-1))

/** What each side would take if it were told to fire now: { port: shot, starboard: shot }, for the sides that may. */
export function sides(rules, state) {
  const out = {}, seen = rules.see(state)
  for (const k of rules.legal(state)) if (k.to?.side && !k.card && k.kind === 'fire') {
    // a side fires at END, or at once when the toy says so: then its shots are among the events of the order itself
    const first = rules.step(state, k.key), r = rules.over(first.state) ? { state: first.state, events: [] } : rules.step(first.state, 'end'), t = read([...first.events, ...r.events], seen, rules.see(r.state))
    const shot = t.shots.find((q) => q.by === 'me' && q.side === k.to.side) ?? null
    if (shot) { shot.gone = t.gone.filter((e) => wreckedBy(t, shot, e)).map((e) => e.id); shot.sunk = shot.gone.length }
    out[k.to.side] = { key: k.key, shot }
  }
  return out
}
