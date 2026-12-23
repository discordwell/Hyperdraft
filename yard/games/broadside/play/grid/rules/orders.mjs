// Orders under way. The state carries `delay`, the most ENDs an order takes to happen, and `orders`: [{ what, in, begun?, ...yours }].
// in: 1 happens at the next END, 2 at the one after. A toy's now(state) is { ...state, delay: 1 }.

/** Gives an order. `takes`: how many ENDs this kind needs when nothing hurries it. */
export function give(s, order, takes, out) {
  const o = { ...order, in: Math.max(1, Math.min(takes, s.delay)) }
  s.orders.push(o)
  out.push({ t: 'order', is: 'given', ...o })
}

/** Counts every order down by one END, at the start of a turn before anything moves. Returns those that happen in this turn, oldest first. */
export function due(s, out) {
  const now = []
  s.orders = s.orders.filter((o) => {
    o.in--
    if (o.in > 0) { out.push({ t: 'order', is: o.begun ? 'goes on' : 'begins', ...o }); o.begun = true; return true }
    now.push(o)
    out.push({ t: 'order', is: 'done', ...o })
    return false
  })
  return now
}

/**
 * What is shown for the next turn and the one after: END played on copies, nothing else. [{ state, events, sure }]
 * sure: the ids that end up in the same cells and as whole whatever the hidden things are; the rest is drawn as a guess.
 * The first turn is always sure, because nothing is thrown between END and its last event.
 */
export function coming(rules, state, ends = 2, guesses = 3) {
  const lies = (s) => { const v = rules.see(s); return new Map([['me', v.me], ...[...v.foes, ...(v.small ?? [])].map((b) => [b.id, b])].map(([id, b]) => [id, `${b.cells}|${b.facing}|${b.hull}`])) }
  const run = (s) => { const out = []; for (let i = 0; i < ends && rules.over(s) === null; i++) { const r = rules.step(rules.see(s).waits ? rules.step(s, 'his:').state : s, 'end'); out.push(r); s = r.state } return out } // in a match the other side would order first: nothing, as far as anybody can know
  const real = run(state), others = Array.from({ length: guesses }, (_, i) => run(rules.guess(state, 101 + i)).map((r) => lies(r.state)))
  return real.map((r, i) => ({ ...r, sure: [...lies(r.state)].filter(([id, at]) => others.every((o) => o[i]?.get(id) === at)).map(([id]) => id) }))
}
