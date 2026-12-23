// The other answer: one choice of the strongest player turned round, everything else left as it is. By name, for the jobs.
//   between fights   stop(B)(W, s, keys, sails) -> other keys for this stop, or nothing
//   in a fight       she(B, base)(s) -> other keys for this turn
/** The keys of this stop with some of them put in before she sails, as far as the run allows them. */
const put = (W, s, keys, more) => { const out = []; let q = s; const last = keys.findIndex((k) => /^(next|after|sail)/.test(k)), at = last < 0 ? keys.length : last; for (const k of [...keys.slice(0, at), ...more, ...keys.slice(at)]) { if (!W.legal(q).some((l) => l.key === k)) { if (more.includes(k)) continue; return null } out.push(k); q = W.step(q, k).state } return out }
const kind = (W, s) => W.stopAt(s).kind
export const STOPS = {
  /** Buys every part she can pay for, the one that is worth most first, before anything else is bought. */
  buys: ({ VALUES }) => (W, s, keys) => kind(W, s) === 'yard' && put(W, s, keys.filter((k) => !/^(plates|strike)/.test(k)), [...s.here.stock].sort((a, b) => (VALUES[b.id] ?? 0) - (VALUES[a.id] ?? 0)).map((q) => `buy:${q.id}`).concat(keys.filter((k) => /^(plates|strike)/.test(k)))),
  /** Looks once further into a wreck, for hull, with half of it left. */
  further: () => (W, s, keys) => kind(W, s) === 'wreck' && s.here.shown === 1 && s.hull > s.of / 2 && [...keys.filter((k) => /^(keep|leave)/.test(k)), 'further', 'look'],
  /** Leaves what a captain leaves. */
  nothing: () => (W, s, keys) => s.here?.one && keys.map((k) => (/^(card:\d|part|crew)$/.test(k) ? 'none' : k)),
  /** Takes no card after a short fight, and none at the start. */
  nocard: () => (W, s, keys) => s.here?.offer?.length && keys.map((k) => (/^card:\d$/.test(k) ? 'card:none' : k)),
  /** Always the part of a captain where he leaves one. */
  part: () => (W, s, keys) => s.here?.one?.part && keys.map((k) => (/^(card:\d|none|crew)$/.test(k) ? 'part' : k)),
}
const hide = (ids) => (B, base) => (s) => base({ ...s, hand: s.hand.filter((c) => !ids(c.id, s)) })
export const TURNS = {
  /** Never gives Fire. */
  nofire: () => (B, base) => (s) => base(s).filter((k) => k !== 'fire'),
}
export { hide }
