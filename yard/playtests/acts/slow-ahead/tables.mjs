// What the rows of a build say, in tables: turn by turn for both players, who leads in acts, and what was open and taken.
const mean = (l) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : NaN)
/** Mean and half of its 95% interval. */
export const ci = (l) => { const m = mean(l), v = l.length > 1 ? l.reduce((a, x) => a + (x - m) ** 2, 0) / (l.length - 1) : NaN; return { n: l.length, m, e: 1.96 * Math.sqrt(v / l.length) } }
export const f1 = (x) => (Number.isFinite(x) ? x.toFixed(1) : '-'), pm = (l, d = 1) => { const { m, e } = ci(l); return Number.isFinite(m) ? `${m.toFixed(d)}${Number.isFinite(e) ? ` ±${e.toFixed(d)}` : ''}` : '-' }
/** A share and its interval (Wilson), of 100. */
export const share = (k, n) => { if (!n) return { p: NaN, lo: NaN, hi: NaN }; const z = 1.96, p = k / n, d = 1 + z * z / n, c = p + z * z / (2 * n), w = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)); return { p: 100 * p, lo: 100 * (c - w) / d, hi: 100 * (c + w) / d } }
export const pc = (k, n) => { const { p, lo, hi } = share(k, n); return n ? `${Math.round(p)} (${Math.round(lo)} to ${Math.round(hi)})` : '-' }
const add = (l, f) => l.reduce((n, x) => n + f(x), 0), group = (l, f) => { const m = new Map(); for (const x of l) { const k = f(x); if (!m.has(k)) m.set(k, []); m.get(k).push(x) } return m }
const denied = (o) => o.foes.denied.dead + o.foes.denied.held + o.foes.denied.other

/** The same runs with `denied` as what was likely denied. The ledger counts a dead or held ship as one act a turn, which is the most it can have been, for living ones lie still in many turns. Here it counts for as much as the living ones of its kind did in the turns they were out and free, for the same player on the same side (under `least` such turns: all of that side together). `most` keeps what the ledger had. */
export function rated(runs, least = 20) {
  const seen = new Map(), chairs = (r) => (r.him ? [[0, r], [1, r.him]] : [[0, r]]), all = (kind) => (kind.startsWith('foe:') ? 'small foes' : 'ships'), see = (k, [n, did]) => { const q = seen.get(k) ?? [0, 0]; seen.set(k, [q[0] + n, q[1] + did]) }
  for (const { player, stops } of runs) for (const { rows } of stops) for (const r of rows) for (const [c, { foes }] of chairs(r)) for (const [kind, q] of Object.entries(foes.out ?? {})) { see(`${player} ${c} ${kind}`, q); see(`${player} ${c} ${all(kind)}`, q) }
  const rate = (player, c, kind) => { const own = seen.get(`${player} ${c} ${kind}`), q = own?.[0] >= least ? own : seen.get(`${player} ${c} ${all(kind)}`); return q ? q[1] / q[0] : 1 }
  const off = (player, c, kinds = {}) => add(Object.entries(kinds), ([kind, n]) => n * (1 - rate(player, c, kind)))
  const turn = (player, c, o) => { const { foes: f } = o, dead = f.denied.dead - off(player, c, f.by?.dead), held = f.denied.held - off(player, c, f.by?.held), { other } = f.denied; return { ...o, foes: { ...f, most: f.denied, denied: { dead, held, other }, meant: f.did + dead + held + other } } }
  const thing = (player, c, q) => (q.denies ? { ...q, denies: q.denies - off(player, c, q.stopped) } : q)
  return Object.assign(runs.map((r) => ({ ...r, stops: r.stops.map((s) => ({ ...s, rows: s.rows.map((q) => ({ ...turn(r.player, 0, q), ...(q.him && { him: turn(r.player, 1, q.him) }) })), told: s.told.map((l, c) => Object.fromEntries(Object.entries(l).map(([id, q]) => [id, thing(r.player, c, q)]))) })) })), { rate: (player, c, kind = 'ships') => { const q = seen.get(`${player} ${c} ${kind}`); return q ? { n: q[0], did: q[1] } : { n: 0, did: 0 } } })
}

/** One fight in figures, she and he. */
export const figures = (s) => { const n = s.rows.length, of = (get) => ({ done: add(s.rows, (r) => get(r).done), self: add(s.rows, (r) => get(r).self), idle: add(s.rows, (r) => get(r).idle), orders: add(s.rows, (r) => get(r).orders), kept: add(s.rows, (r) => get(r).kept), did: add(s.rows, (r) => get(r).foes.did), denied: add(s.rows, (r) => denied(get(r))), dead: add(s.rows, (r) => get(r).foes.denied.dead), held: add(s.rows, (r) => get(r).foes.denied.held), other: add(s.rows, (r) => get(r).foes.denied.other) }); return { turns: n, she: of((r) => r), he: s.his ? of((r) => r.him) : null, cost: s.before - s.left, won: s.how === 'won', lost: s.how === 'lost' } }

/** Part 1: acts of the run by kind of fight, both players side by side. */
export function turns(runs) {
  const out = []; const fights = runs.flatMap((r) => r.stops.map((s) => ({ player: r.player, s, q: figures(s) })))
  out.push('act kind     player      fights  turns     acts a turn: done, by itself, left undone   acts a fight   theirs a fight   denied of 100   hull lost   beaten of 100')
  for (const act of [1, 2, 3, 0]) for (const tier of ['fight', 'captain', 'end']) for (const player of ['strongest', 'simple']) {
    const l = fights.filter((f) => f.player === player && f.s.tier === tier && (!act || f.s.act === act)); if (!l.length) continue
    out.push(`${act || 'all'} ${tier.padEnd(8)} ${player.padEnd(10)} ${String(l.length).padStart(5)}  ${pm(l.map((f) => f.q.turns)).padEnd(10)} ${pm(l.map((f) => f.q.she.done / f.q.turns)).padEnd(10)} ${pm(l.map((f) => f.q.she.self / f.q.turns)).padEnd(10)} ${pm(l.map((f) => f.q.she.idle / f.q.turns)).padEnd(10)}   ${pm(l.map((f) => f.q.she.done + f.q.she.self)).padEnd(11)}    ${pm(l.map((f) => f.q.she.did)).padEnd(11)}   ${pm(l.map((f) => 100 * f.q.she.denied / Math.max(1, f.q.she.did + f.q.she.denied)), 0).padEnd(8)}      ${pm(l.map((f) => f.q.cost)).padEnd(9)}   ${pc(l.filter((f) => f.q.won).length, l.length)}`)
  }
  return out
}
/** Who leads in acts, when, and whether whoever leads wins: every match of these runs. */
export function leads(runs, player) {
  const l = runs.filter((r) => r.player === player).flatMap((r) => r.stops).filter((s) => s.his), out = [`${player}: ${l.length} matches. A turn, she and he: acts done and by themselves`], acts = (o) => o.done + o.self
  const T = [[1, 2], [3, 4], [5, 6], [7, 8], [9, 12]]; for (const [a, b] of T) { const r = l.flatMap((s) => s.rows.filter((q) => q.turn >= a && q.turn <= b)); if (r.length) out.push(`  turns ${a} to ${b}: she ${pm(r.map(acts))} (done ${f1(mean(r.map((q) => q.done)))}), he ${pm(r.map((q) => acts(q.him)))} (done ${f1(mean(r.map((q) => q.him.done)))}); denied to him ${f1(mean(r.map((q) => denied(q))))}, to her ${f1(mean(r.map((q) => denied(q.him))))}; ${r.length} turns`) }
  for (const upto of [4, 6, 99]) { const g = l.filter((s) => s.rows.length >= Math.min(upto, 4)).map((s) => ({ s, d: add(s.rows.filter((q) => q.turn <= upto), (q) => acts(q) - acts(q.him)) })), on = g.filter((q) => q.d > 0), off = g.filter((q) => q.d < 0), won = (q) => q.s.how === 'won'
    out.push(`  acts so far at the end of ${upto === 99 ? 'the match' : `turn ${upto}`}: she leads in ${pc(on.length, g.length)} of 100; leading she beats him in ${pc(on.filter(won).length, on.length)} and is lost in ${pc(on.filter((q) => q.s.how === 'lost').length, on.length)}, trailing ${pc(off.filter(won).length, off.length)} and ${pc(off.filter((q) => q.s.how === 'lost').length, off.length)}`) }
  return out
}
/** By captain: his acts a turn beside hers. */
export function captains(runs, player) {
  const out = []; for (const [id, l] of [...group(runs.filter((r) => r.player === player).flatMap((r) => r.stops).filter((s) => s.his), (s) => `${s.act}.${s.case}`)].sort()) { const q = l.map(figures); out.push(`  ${id.replace('match.', '').padEnd(14)} ${String(l.length).padStart(3)}: she ${pm(q.map((x) => (x.she.done + x.she.self) / x.turns))}, he ${pm(q.map((x) => (x.he.done + x.he.self) / x.turns))} acts a turn; ${f1(mean(q.map((x) => x.turns)))} turns, costs ${pm(q.map((x) => x.cost))}, beaten ${pc(q.filter((x) => x.won).length, q.length)}`) } return out
}

const base = (id) => id.replace(/2$/, '')
/** What was open at the start of a turn and what was done, kind by kind, for one chair. */
export function opened(runs, player, chair) {
  const m = new Map(), see = (k, took) => { const q = m.get(k) ?? { n: 0, k: 0 }; q.n++; q.k += took; m.set(k, q) }
  for (const r of runs) if (r.player === player) for (const s of r.stops) for (const row of s.rows) { const o = chair ? row.him : row; if (!o?.open) continue; const did = new Set(o.acts.flatMap((a) => { const [w, id, to] = a.split(':'); return w === 'card' || w === 'send' || w === 'load' || w === 'twice' ? [`${w}:${id}`, ...(to === 'home' ? [`home:${id}`] : [])] : [w] })); if (did.has('fire')) did.add('fire!'); if (o.full) did.add('full!'); if (o.acts.some((a) => /^card:again/.test(a))) did.add('again!'); for (const p of o.open) if (/^(last|empty|hurt):/.test(p) && did.has(`home:${p.split(':')[1]}`)) did.add(p); for (const k of o.open) see(k, did.has(k) ? 1 : 0) }
  return m
}
export const always = (m, least = 30) => [...m].filter(([, q]) => q.n >= least && (q.k / q.n > 0.95 || q.k / q.n < 0.05)).map(([key, q]) => ({ key, ...q, taken: q.k / q.n > 0.5 }))
/** The choices between fights: how often each answer was open and how often it was given. */
export function stops(runs, player) {
  const m = new Map(), see = (k, took) => { const q = m.get(k) ?? { n: 0, k: 0 }; q.n++; q.k += took ? 1 : 0; m.set(k, q) }
  for (const r of runs) if (r.player === player) for (const c of r.choices) {
    const did = (w) => c.did.some((k) => k === w || k.startsWith(`${w}:`)); const at = c.kind === 'gap' ? 'end' : c.kind
    if (c.offer) { const none = c.did.includes('card:none') || !c.did.some((k) => k.startsWith('card:')); see(`${at}: a card and not none`, !none) }
    if (c.one) { const own = c.one.cards ?? [], took = c.did.find((k) => (c.one.cards ? /^(card:\d|part|crew|none)$/ : /^(part|crew|none)$/).test(k)) ?? 'none' /* where his cards are a choice of their own they stand in `offer` */; if (c.one.part) see(`${at}: his part`, took === 'part'); if (c.one.crew > 0) see(`${at}: his yard crew (mends)`, took === 'crew'); if (own.length) see(`${at}: a card of his`, /^card/.test(took)); see(`${at}: nothing`, took === 'none') }
    if (c.signal) for (const id of c.open) if (c.open.length > 1) see(`signal ${c.signal}: ${id}`, did(`pick:${id}`))
    if (c.finds) { for (const [i, f] of c.finds.entries()) if (!f.steel) see(`wreck: keep the ${f.part ? 'part' : 'card'}`, c.did.includes(`keep:${i}`)); if (c.keys.includes('further')) see('wreck: look further for hull', c.did.includes('further')) }
    if (c.kind === 'quiet') for (const w of ['mend', 'strip', 'clear', 'refit']) if (c.keys.includes(w)) see(`cover: ${w}`, did(w))
    if (c.kind === 'yard') { for (const q of c.stock) if (c.keys.includes('buy') && q.price <= c.steel) see('foundry: buy a part it can pay', c.did.includes(`buy:${q.id}`)); if (c.keys.includes('plates')) see('foundry: plates for hull', did('plates')); if (c.keys.includes('strike')) see('foundry: strike a card off', did('strike')); if (c.keys.includes('build')) see('foundry: build a ship again', did('build')) }
    if (c.way) for (const kind of new Set(c.way.open)) if (new Set(c.way.open).size > 1) see(`way: ${kind} where another lies open`, c.way.took === kind)
  }
  return m
}
export const list = (m, least = 1) => [...m].filter(([, q]) => q.n >= least).sort((a, b) => a[0].localeCompare(b[0])).map(([k, q]) => `  ${k.padEnd(40)} open ${String(q.n).padStart(5)}, taken ${pc(q.k, q.n)}`)
export { base, group, mean, add }

/** Every fight a thing was in, for one chair: [{ thing, copies, n: its counts, s: the fight }]. What stands in a deck or among the parts counts, laid or not. */
export function having(runs, player, chair, captainOf) {
  const out = []; for (const r of runs) if (r.player === player) for (const s of r.stops) {
    if (chair && !s.his) continue; const C = chair ? captainOf[s.case] : s.match.has, copies = new Map(); for (const id of C.deck) copies.set(id, (copies.get(id) ?? 0) + 1); for (const p of C.parts) copies.set(`part:${p}`, 1)
    const told = s.told[chair]; for (const [thing, k] of copies) out.push({ thing, copies: k, n: told[thing] ?? {}, s, run: r })
  }
  return out
}
/** Part 2 (a): for each thing what the rules' own events say, a fight it was in. */
export function things(runs, player, chair, captainOf, least = 8) {
  const all = having(runs, player, chair, captainOf), of = group(all, (q) => q.thing), won = (s) => (chair ? s.how !== 'won' : s.how === 'won'), rows = []
  for (const [thing, l] of of) { if (l.length < least) continue; const g = (k) => l.map((q) => q.n[k] ?? 0), four = l.map((q) => ['gives', 'saves', 'returns', 'denies'].reduce((a, k) => a + (q.n[k] ?? 0), 0)); rows.push({ thing, n: l.length, copies: mean(l.map((q) => q.copies)), laid: mean(g('laid')), orders: mean(g('orders')), sent: mean(g('sent')), did: mean(g('did')), free: mean(g('free')), gives: mean(g('gives')), saves: mean(g('saves')), returns: mean(g('returns')), denies: mean(g('denies')), lost: mean(g('lost')), four: ci(four), won: share(l.filter((q) => won(q.s)).length, l.length) }) }
  return rows.sort((a, b) => b.four.m / b.copies - a.four.m / a.copies)
}
export const thingLines = (rows) => [`${'thing'.padEnd(16)} fights copies  laid orders  sent   did  free | gives saves returns denies | all four, a copy | won of 100`, ...rows.map((r) => `${r.thing.padEnd(16)} ${String(r.n).padStart(5)} ${f1(r.copies).padStart(5)} ${f1(r.laid).padStart(6)} ${f1(r.orders).padStart(5)} ${f1(r.sent).padStart(6)} ${f1(r.did).padStart(5)} ${f1(r.free).padStart(5)} | ${f1(r.gives).padStart(5)} ${f1(r.saves).padStart(5)} ${f1(r.returns).padStart(6)} ${f1(r.denies).padStart(6)} | ${`${f1(r.four.m / r.copies)} ±${f1(r.four.e / r.copies)}`.padStart(12)}     | ${Math.round(r.won.p)}`)]
/** Does any other way keep up with the best? Every match from act 2 on by the trade that most of the cards belong to which she has taken since the start (the game's own trades): who wins, what it costs, and by how much she leads in acts. */
export function ways(B, runs, player) {
  const { trades, cards } = B.R.ROAD, first = B.road(B.R).start(1, 'hard').deck, out = [], of = group(runs.filter((r) => r.player === player).flatMap((r) => r.stops).filter((s) => s.his && s.act > 1), (s) => {
    const left = first.slice(), n = trades.map(() => 0); for (const id of s.match.has.deck) { const i = left.indexOf(id); if (i >= 0) left.splice(i, 1); else if (cards[base(id)]) n[cards[base(id)][0]]++ } const top = Math.max(...n); return n.filter((x) => x === top).length > 1 ? 'two alike' : trades[n.indexOf(top)] })
  for (const [way, l] of [...of].sort((a, b) => b[1].length - a[1].length)) { const q = l.map(figures); out.push(`  ${way.padEnd(12)} ${String(l.length).padStart(3)} matches: beaten ${pc(q.filter((x) => x.won).length, q.length)}, costs ${pm(q.map((x) => x.cost))} hull in ${pm(q.map((x) => x.turns))} turns, leads by ${pm(q.map((x) => (x.she.done + x.she.self - x.he.done - x.he.self) / x.turns))} acts a turn`) } return out
}

// ---- the same fight or the same run once more
const diff = (l, f) => { const d = l.map(({ was, now }) => f(now) - f(was)).filter(Number.isFinite); return { ...ci(d), moved: d.filter((x) => Math.abs(x) > 1e-9).length } }
/** With fewer than eight that moved the interval is not to be trusted, and how many moved is said beside it. */
const sign = ({ m, e, n, moved = 99 }, d = 1) => (Number.isFinite(m) ? `${m > 0 ? '+' : ''}${m.toFixed(d)} ±${Number.isFinite(e) ? e.toFixed(d) : '?'}${moved < 8 ? ` (${moved} of ${n} moved)` : ''}` : '-')
/** The difference between two shares of the same fights, of 100: those that went over one way and those that went the other, each with an interval of its own (Wilson), put together. When nothing went over it does not fall to nought: 39 fights that all end as before leave room for 9 of 100. */
export const swung = (l, f) => { const n = l.length, went = (a, b) => share(l.filter(({ was, now }) => f(was) === a && f(now) === b).length, n), up = went(false, true), down = went(true, false), m = up.p - down.p; return { n, m, e: Math.max(Math.hypot(up.p - up.lo, down.hi - down.p), Math.hypot(up.hi - up.p, down.p - down.lo)) } }
/** The mean of what one thing changed over many pairs, with an interval that knows that pairs out of one run are not strangers: grouped by run. */
export const pooled = (l, f, by = (q) => q.r.seed) => { const x = l.map((q) => ({ g: by(q), d: f(q.now) - f(q.was) })).filter((q) => Number.isFinite(q.d)), m = mean(x.map((q) => q.d)), of = [...group(x, (q) => q.g).values()].map((q) => add(q, ({ d }) => d - m)), G = of.length; return { n: x.length, groups: G, m, e: 1.96 * Math.sqrt((G / (G - 1)) * add(of, (d) => d * d)) / x.length } }
const lead = (q) => (q.acts - q.foes) / q.turns
/** Pairs of a fight as it was and as it went with one thing changed: [{ was, now, told }] in figures: now less was. lead: acts of lead a turn (ours less theirs) that are gone without it, over as many turns as the fight had: the same measure as what the events tell. */
export const pairs = (l) => ({ n: l.length, changed: l.filter(({ was, now }) => was.turns !== now.turns || was.cost !== now.cost || was.acts !== now.acts || was.how !== now.how).length, turns: diff(l, (q) => q.turns), foes: diff(l, (q) => q.foes), cost: diff(l, (q) => q.cost), took: diff(l, (q) => q.took ?? NaN), won: swung(l, (q) => q.how === 'won'), lead: ci(l.map(({ was, now }) => was.turns * (lead(was) - lead(now)))), told: ci(l.map((q) => q.told).filter((x) => x !== undefined)) })
/** Runs with one choice turned round beside the same runs as they were. */
export const forks = (l) => { const beaten = (r) => r.stops.filter((s) => s.tier !== 'fight' && s.how === 'won').length, far = (r) => (r.end === 'won' ? 3 : r.act - 1) * 100 + (r.end === 'won' ? 0 : r.day ?? 0); return { n: l.length, turned: l.filter(({ now }) => now.turnedAt !== null).length, was: l.filter((q) => q.was.end === 'won').length, now: l.filter((q) => q.now.end === 'won').length, won: swung(l, (r) => r.end === 'won'), beaten: diff(l, beaten), better: l.filter((q) => far(q.now) > far(q.was)).length, worse: l.filter((q) => far(q.now) < far(q.was)).length } }
export { sign }

/** Orders left with something to spend them on: share of turns, and how many a turn. */
export const unspent = (runs, player, chair) => { const l = runs.filter((r) => r.player === player).flatMap((r) => r.stops).filter((s) => s.his).flatMap((s) => s.rows).map((q) => (chair ? q.him : q)).filter((q) => q && q.unspent !== undefined); return `in ${pc(l.filter((q) => q.unspent > 0).length, l.length)} of 100 turns, ${f1(mean(l.map((q) => q.unspent)))} a turn` }
/** Part 3: for each thing how often it was taken where a run showed it, and once it was held in how many of the turns it was open in it was played: { id, shown, took, open, sent }. */
export function shown(runs, player) {
  const seen = new Map(), at = (id) => { if (!seen.has(id)) seen.set(id, { shown: 0, took: 0 }); return seen.get(id) }
  for (const r of runs) if (r.player === player) for (const c of r.choices) {
    if (c.offer) c.offer.forEach((id, i) => { const q = at(id); q.shown++; if (c.did.includes(`card:${i}`)) q.took++ })
    if (c.one) { (c.one.cards ?? []).forEach((id, i) => { const q = at(id); q.shown++; if (c.did.includes(`card:${i}`)) q.took++ }); if (c.one.part) { const q = at(`part:${c.one.part}`); q.shown++; if (c.did.includes('part')) q.took++ } }
    if (c.finds) c.finds.forEach((f, i) => { const id = f.part ? `part:${f.part}` : f.card; if (!id) return; const q = at(id); q.shown++; if (c.did.includes(`keep:${i}`)) q.took++ })
    if (c.stock) for (const p of c.stock) { const q = at(`part:${p.id}`); if (p.price <= c.steel) { q.shown++; if (c.did.includes(`buy:${p.id}`)) q.took++ } }
  }
  const open = opened(runs, player, 0); for (const [k] of open) if (k.startsWith('card:')) at(k.slice(5))
  return [...seen].sort((a, b) => a[0].localeCompare(b[0])).map(([id, q]) => ({ id, ...q, open: open.get(`card:${id}`), sent: open.get(`send:${id}`) }))
}
export const shownLines = (l) => l.map(({ id, open: o, sent: s, ...q }) => `  ${id.padEnd(16)} shown ${String(q.shown).padStart(4)}, taken ${pc(q.took, q.shown).padEnd(15)}${o ? ` in the hand and open ${String(o.n).padStart(5)} turns, laid in ${pc(o.k, o.n).padEnd(14)}` : ''}${s ? ` out and free ${String(s.n).padStart(5)}, sent in ${pc(s.k, s.n)}` : ''}`)
/** What is shown between fights and always gets the same answer: [{ id, shown, took }], the most shown first. */
export const settled = (l, least = 30) => l.filter((q) => q.shown >= least && (q.took / q.shown > 0.95 || q.took / q.shown < 0.05)).sort((a, b) => b.shown - a.shown)
/** Is a card weighed, or does a fixed list choose it? Of all offers: in how many the card that was taken stands highest in the build's own list (VALUES), and in how many of those where none was taken every card stands below nought in it. */
export function ruledCards({ VALUES }, runs, player) {
  const worth = (id) => (id === 'jammed' ? -0.3 : VALUES[id] ?? VALUES[base(id)] ?? 0), l = runs.filter((r) => r.player === player).flatMap((r) => r.choices).filter((c) => c.offer?.length).map((c) => { const k = c.did.find((k) => /^card:\d$/.test(k)), top = Math.max(...c.offer.map(worth)); return { took: k !== undefined, by: k !== undefined ? worth(c.offer[+k.slice(5)]) >= top : top <= 0 } })
  const took = l.filter((q) => q.took), none = l.filter((q) => !q.took); return { offers: l.length, took: took.length, highest: took.filter((q) => q.by).length, none: none.length, below: none.filter((q) => q.by).length, worth }
}

/** How much of the gap between the two players in matches goes with acts. At each lead in acts after turn 6 (ours less theirs) both are given the same share of wins, the mean of the two; what is left of the gap is what acts say of it (the rest: what each makes of the same lead, and what it brought along). */
export function gap(runs, upto = 6) {
  const of = (player) => runs.filter((r) => r.player === player).flatMap((r) => r.stops).filter((s) => s.his).map((s) => ({ won: s.how === 'won' ? 1 : 0, b: Math.max(-2, Math.min(3, Math.floor(add(s.rows.filter((q) => q.turn <= upto), (q) => q.done + q.self - q.him.done - q.him.self) / 3))) })), A = of('strongest'), Z = of('simple'); if (!A.length || !Z.length) return null
  let acts = 0; for (let b = -2; b <= 3; b++) { const a = A.filter((q) => q.b === b), z = Z.filter((q) => q.b === b), rate = [a, z].filter((l) => l.length).map((l) => mean(l.map((q) => q.won))); if (rate.length) acts += (a.length / A.length - z.length / Z.length) * mean(rate) }
  const all = mean(A.map((q) => q.won)) - mean(Z.map((q) => q.won)); return { strongest: 100 * mean(A.map((q) => q.won)), simple: 100 * mean(Z.map((q) => q.won)), all: 100 * all, acts: 100 * acts, n: [A.length, Z.length] }
}
/** The simple player in the strongest one's matches: who wins, what it costs, and the acts of both. */
export const same = (l) => { const side = (k) => { const q = l.map((x) => x[k]); return `beats him in ${pc(q.filter((x) => x.how === 'won').length, q.length)} of 100, ${pm(q.map((x) => x.turns))} turns, loses ${pm(q.map((x) => x.cost))} hull, ${pm(q.map((x) => x.acts / x.turns))} acts a turn against his ${pm(q.map((x) => x.foes / x.turns))}, denies him ${pm(q.map((x) => (100 * x.denied) / Math.max(1, x.denied + x.foes)), 0)} of 100 at the most` }; return [`the same ${l.length} matches (deck, hull and shuffles of the strongest one's runs)`, `  strongest: ${side('was')}`, `  simple:    ${side('now')}`] }
/** Part 3: the turns in which several turns of work come as one, and what they take off the other ship: of every match, for one chair. */
export function lines(runs, player, chair) {
  const of = [['a full side fires', (o) => o.full], ['Fire, less than a full side', (o) => o.acts.includes('fire')], ['Again', (o) => o.acts.some((a) => /^card:again/.test(a))], ['none of these', () => true]], m = new Map(of.map(([k]) => [k, []]))
  for (const s of runs.filter((r) => r.player === player).flatMap((r) => r.stops).filter((s) => s.his)) for (const r of s.rows) { const [o, it] = chair ? [r.him, r.hull] : [r, r.him.hull]; m.get(of.find(([, is]) => is(o))[0]).push({ took: it[0] - it[1], acts: o.done, self: o.self }) }
  const all = add([...m.values()].flat(), (q) => q.took); return [...m].map(([k, l]) => `  ${k.padEnd(28)} ${String(l.length).padStart(4)} turns, ${pm(l.map((q) => q.acts))} orders carried out, ${pm(l.map((q) => q.self))} by themselves; the other loses ${pm(l.map((q) => q.took))} hull a turn, ${Math.round((100 * add(l, (q) => q.took)) / all)} of 100 of all that is lost`)
}

/** Part 1: orders given and left over in matches, turn by turn, and what those left could have gone to. */
export function left(runs, player, chair, tiers = ['captain', 'end']) {
  const rows = runs.filter((r) => r.player === player).flatMap((r) => r.stops).filter((s) => tiers.includes(s.tier)).flatMap((s) => s.rows).map((q) => ({ turn: q.turn, o: chair ? q.him : q })).filter((q) => q.o?.spare), out = [`${player}, ${chair ? 'he' : 'she'}: orders given, left over; of 100 turns with one left: a card or Fire was open / all that was in the hand found no free bay / the hand was empty / something else`]
  for (const [a, b] of [[1, 1], [2, 2], [3, 3], [4, 4], [5, 6], [7, 8], [9, 12], [1, 99]]) {
    const l = rows.filter((q) => q.turn >= a && q.turn <= b), s = l.filter((q) => q.o.spare.left > 0), of = (f) => `${Math.round((100 * s.filter(f).length) / s.length)}`.padStart(3), open = (q) => q.o.spare.n > 0, full = (q) => !open(q) && q.o.spare.hand > 0 && q.o.spare.free === 0, none = (q) => !open(q) && q.o.spare.hand === 0; if (!l.length) continue
    out.push(`  ${(b === 99 ? 'all turns' : a === b ? `turn ${a}` : `turns ${a} to ${b}`).padEnd(14)} ${String(l.length).padStart(4)}: ${pm(l.map((q) => q.o.orders), 2)} given, ${pm(l.map((q) => q.o.spare.left), 2)} left; ${String(Math.round((100 * s.length) / l.length)).padStart(3)} of 100 turns with one left: ${of(open)} / ${of(full)} / ${of(none)} / ${of((q) => !open(q) && !full(q) && !none(q))}`)
  }
  const m = new Map(), s = rows.filter((q) => q.o.spare.n > 0); for (const q of s) for (const k of q.o.spare.for) m.set(base(k), (m.get(base(k)) ?? 0) + 1); out.push(`  what lay open in those ${s.length} turns, of 100: ${[...m].filter(([k]) => k !== 'wheel').sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, n]) => `${k.replace('card:', '')} ${Math.round((100 * n) / s.length)}`).join(', ')}`); return out
}
