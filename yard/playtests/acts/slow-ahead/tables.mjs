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
  for (const r of runs) if (r.player === player) for (const s of r.stops) for (const row of s.rows) { const o = chair ? row.him : row; if (!o?.open) continue; const did = new Set(o.acts.flatMap((a) => { const [w, id, to] = a.split(':'); return w === 'card' || w === 'send' ? [`${w}:${id}`, ...(to === 'home' ? [`home:${id}`] : [])] : [w] })); for (const k of o.open) see(k, did.has(k) ? 1 : 0) }
  return m
}
export const always = (m, least = 30) => [...m].filter(([, q]) => q.n >= least && (q.k / q.n > 0.95 || q.k / q.n < 0.05)).map(([k, q]) => ({ k, ...q, taken: q.k / q.n > 0.5 }))
/** The choices between fights: how often each answer was open and how often it was given. */
export function stops(runs, player) {
  const m = new Map(), see = (k, took) => { const q = m.get(k) ?? { n: 0, k: 0 }; q.n++; q.k += took ? 1 : 0; m.set(k, q) }
  for (const r of runs) if (r.player === player) for (const c of r.choices) {
    const did = (w) => c.did.some((k) => k === w || k.startsWith(`${w}:`)); const at = c.kind === 'gap' ? 'end' : c.kind
    if (c.offer) { const none = c.did.includes('card:none') || !c.did.some((k) => k.startsWith('card:')); see(`${at}: a card and not none`, !none) }
    if (c.one) { const took = c.did.find((k) => /^(card:\d|part|crew|none)$/.test(k)) ?? 'none'; if (c.one.part) see(`${at}: his part`, took === 'part'); if (c.one.crew > 0) see(`${at}: his yard crew (mends)`, took === 'crew'); if (c.one.cards.length) see(`${at}: a card of his`, /^card/.test(took)); see(`${at}: nothing`, took === 'none') }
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
  for (const [thing, l] of of) { if (l.length < least) continue; const g = (k) => l.map((q) => q.n[k] ?? 0), four = l.map((q) => ['gives', 'saves', 'returns', 'denies'].reduce((a, k) => a + (q.n[k] ?? 0), 0)); rows.push({ thing, n: l.length, copies: mean(l.map((q) => q.copies)), laid: mean(g('laid')), orders: mean(g('orders')), sent: mean(g('sent')), did: mean(g('did')), gives: mean(g('gives')), saves: mean(g('saves')), returns: mean(g('returns')), denies: mean(g('denies')), lost: mean(g('lost')), four: ci(four), won: share(l.filter((q) => won(q.s)).length, l.length) }) }
  return rows.sort((a, b) => b.four.m / b.copies - a.four.m / a.copies)
}
export const thingLines = (rows) => [`${'thing'.padEnd(16)} fights copies  laid orders  sent   did | gives saves returns denies | all four, a copy | won of 100`, ...rows.map((r) => `${r.thing.padEnd(16)} ${String(r.n).padStart(5)} ${f1(r.copies).padStart(5)} ${f1(r.laid).padStart(6)} ${f1(r.orders).padStart(5)} ${f1(r.sent).padStart(6)} ${f1(r.did).padStart(5)} | ${f1(r.gives).padStart(5)} ${f1(r.saves).padStart(5)} ${f1(r.returns).padStart(6)} ${f1(r.denies).padStart(6)} | ${`${f1(r.four.m / r.copies)} ±${f1(r.four.e / r.copies)}`.padStart(12)}     | ${Math.round(r.won.p)}`)]
