// The other answer: one choice of the strongest player turned round, everything else left as it is. By name, for the jobs.
//   between fights   stop(B)(W, s, keys, sails) -> other keys for this stop, or nothing
//   in a fight       TURNS, for her chair or for his: turn(B, 'she:nofire')
import { leaves } from './leaves.mjs'
import { sides, tired } from './play.mjs'

/** The keys of this stop with some of them put in before she sails, as far as the run allows them. */
const put = (W, s, keys, more) => { const out = []; let q = s; const last = keys.findIndex((k) => /^(next|after|sail)/.test(k)), at = last < 0 ? keys.length : last; for (const k of [...keys.slice(0, at), ...more, ...keys.slice(at)]) { if (!W.legal(q).some((l) => l.key === k)) { if (more.includes(k)) continue; return null } out.push(k); q = W.step(q, k).state } return out }
const kind = (W, s) => W.stopAt(s).kind, sails = /^(next|after|sail)/
/** Where one more part goes, as a key: the first place that is free and not given away by these keys, or that of the part which is worth least; no key where a part needs no place. */
const placed = ({ VALUES }, s, keys = []) => { if (!s.sits) return []; const free = s.sits.findIndex((p, b) => !p && !keys.includes(`place:${b}`)), worth = s.sits.map((p) => VALUES[p] ?? 0); return [`place:${free < 0 ? worth.indexOf(Math.min(...worth)) : free}`] }
/** That part of a captain's in place of whatever was taken from him. */
const hisPart = (B, s, keys, part) => { const { his } = leaves(s.here), out = keys.filter((k, i) => !his(k) && !(his(keys[i - 1] ?? '') && k.startsWith('place:'))), i = keys.findIndex(his), at = i < 0 ? out.findIndex((k) => sails.test(k)) : i; out.splice(at < 0 ? out.length : Math.min(at, out.length), 0, part.key, ...placed(B, s, out)); return out }
/** Is a part of his among these keys? */
const tookPart = (s, keys) => leaves(s.here).parts.some((p) => keys.includes(p.key))
export const STOPS = {
  /** Buys every part she can pay for and has a place for, the one that is worth most first, before anything else is bought. */
  buys: ({ VALUES }) => (W, s, keys) => {
    if (kind(W, s) !== 'yard') return false; const can = (q, k) => W.legal(q).some((l) => l.key === k), own = keys.filter((k) => /^(buy|place)/.test(k)), more = []; let q = own.reduce((q, k) => W.step(q, k).state, s); const go = (k) => { more.push(k); q = W.step(q, k).state }
    for (const { id } of [...s.here.stock].sort((a, b) => (VALUES[b.id] ?? 0) - (VALUES[a.id] ?? 0))) { const free = s.sits ? s.sits.findIndex((p, b) => !p && ![...own, ...more].includes(`place:${b}`)) : 0; if (free < 0 || keys.includes(`buy:${id}`) || !can(q, `buy:${id}`)) continue; go(`buy:${id}`); if (can(q, `place:${free}`)) go(`place:${free}`) }
    return more.length > 0 && put(W, s, [...own, ...more, ...keys.filter((k) => !/^(buy|place|plates|strike)/.test(k))], keys.filter((k) => /^(plates|strike)/.test(k)))
  },
  /** Weighs everything as it always does, with steel at a tenth of what it was worth to her (LIFTED.steel): the mend that would be made in the build. */
  steel: (B, lifted) => { const L = lifted, W2 = L.road(L.R), sails = L.sailor(W2, L.R, 'best'); return (W, s) => sails.keys(s) },
  /** Chooses like the strongest and counts a thick deck as a cost, where this build's own chooser knows how: it leaves cards lying and strikes some off. */
  lean: ({ R, road, sailor }) => { const W2 = road(R), sails = sailor(W2, R, 'lean'); return (W, s) => sails.keys(s) },
  /** Looks once further into a wreck, for hull, with half of it left. */
  further: () => (W, s, keys) => kind(W, s) === 'wreck' && s.here.shown === 1 && s.hull > s.of / 2 && [...keys.filter((k) => /^(keep|leave)/.test(k)), 'further', 'look'],
  /** Leaves what a captain leaves, his cards as well. */
  nothing: () => (W, s, keys) => { const { any, his } = leaves(s.here); return any && keys.filter((k) => !k.startsWith('place:')).map((k) => (his(k) ? 'none' : /^card:\d$/.test(k) ? 'card:none' : k)) },
  /** Takes no card after a short fight, and none at the start. */
  nocard: () => (W, s, keys) => s.here?.offer?.length && keys.map((k) => (/^card:\d$/.test(k) ? 'card:none' : k)),
  /** Always the part of a captain where he leaves one. */
  part: (B) => (W, s, keys) => { const [part] = leaves(s.here).parts; return part && !tookPart(s, keys) && hisPart(B, s, keys, part) },
  /** `take:guard`, `take:part:ram`: takes that card or part every time a fight, a captain or a foundry shows it. */
  take: (B, id) => (W, s, keys) => {
    const { cards, parts, his, apart } = leaves(s.here), part = id.startsWith('part:') && id.slice(5), held = parts.find((p) => p.id === part)
    if (held) return !keys.includes(held.key) && hisPart(B, s, keys, held)
    if (part) return s.here?.stock?.some((q) => q.id === part) && !keys.includes(`buy:${part}`) && put(W, s, keys, [`buy:${part}`, ...placed(B, s, keys)])
    const card = cards.find((c) => c.id === id); if (!card || keys.includes(card.key)) return false
    const same = apart ? (k) => /^card:/.test(k) : his, at = keys.findIndex(same), rest = keys.filter((k, i) => !same(k) && !(!apart && same(keys[i - 1] ?? '') && k.startsWith('place:')))
    rest.splice(at < 0 ? Math.max(0, rest.findIndex((k) => sails.test(k))) : Math.min(at, rest.length), 0, card.key); return rest
  },
  /** Sails round every wreck where another way lies open. */
  nowreck: () => (W, s, keys) => { let q = s, turned = false; const out = []; for (const k of keys) { const [w, lane] = k.split(':'), row = w === 'next' ? s.at : w === 'after' ? s.at + 1 : -1; let to = k; if (s.chart.rows[row]?.[+lane]?.kind === 'wreck') { const o = W.legal(q).map((l) => l.key).find((l) => l.startsWith(`${w}:`) && s.chart.rows[row][+l.split(':')[1]].kind !== 'wreck'); if (o) { to = o; turned = true } } if (to === k && w === 'after' && !W.legal(q).some((l) => l.key === k)) to = W.legal(q).map((l) => l.key).find((l) => l.startsWith('after:')); if (!to) continue; out.push(to); if (to !== 'sail') q = W.step(q, to).state } return turned && out },
}
/** That choice between fights, by its name: stop(B, 'nocard'), stop(B, 'take:guard'). */
export const stop = (B, name, lifted = null) => { const [what, ...id] = name.split(':'); return id.length ? STOPS[what](B, id.join(':')) : STOPS[what](B, lifted) }
/** In a fight, for either chair: `she:<name>` or `he:<name>`. Each is given the mind it changes (own state -> keys), and the build with that rule of the players lifted where it needs it. */
const lay = (R, own, id) => { const c = own.hand.find((q) => q.id === id); return c && R.legal(own).map((k) => k.key).find((k) => k.startsWith(`card:${c.uid}:`)) }
const can = (R, q, key) => R.legal(q).some((l) => l.key === key), HOME = /^send:s\d+:b\d/
/** Do the rules let these be given one after the other? */
const lets = (R, q, keys) => { for (const k of keys) { if (!can(R, q, k)) return false; q = R.step(q, k).state } return true }
/** That key first, and then whatever the mind makes of the rest of the turn. */
const first = (R, own, key, base) => (key ? [key, ...base(R.step(own, key).state)] : base(own))
/** The same orders without those that are struck out. What stood on one of them (a card that came to the hand with a ship sent home) cannot be done any more: from there on the mind thinks again, and is struck again. */
function without(R, own, base, struck) {
  const kept = (q) => base(q).filter((k) => !struck(k)), out = []; let q = own, l = kept(own), again = 0
  while (l.length) { const k = l.shift(); if (can(R, q, k)) { out.push(k); q = R.step(q, k).state } else if (again++ < 3) l = kept(q); else break }
  return out
}
export const TURNS = {
  /** Never gives Fire. */
  nofire: () => ({ R, base }) => (own) => without(R, own, base, (k) => k === 'fire'),
  /** Gives Fire every time it can be given. */
  fire: () => ({ R, base }) => (own) => first(R, own, R.legal(own).some((k) => k.key === 'fire') && 'fire', base),
  /** Leaves no order over: what is left goes to a torpedo out of a free bay on the side where the other lies, then to an empty gun, if this build has them, to Fire if a gun is loaded, and to a ship that can work twice. */
  fill: () => ({ R, CARDS, base }) => (own) => {
    const keys = base(own); let q = keys.reduce((s, k) => R.step(s, k).state, own); const [dx, dy] = [[0, 1], [-1, 0], [0, -1], [1, 0]][own.face], right = (own.him.x - own.x) * dx + (own.him.y - own.y) * dy > 0
    for (;;) { if (q.orders <= 0) return keys; const l = R.legal(q), key = l.map((k) => k.key).find((k) => { const [w, a, b] = k.split(':'), c = w === 'card' && q.hand.find((h) => h.uid === a); return c && CARDS[c.id].torp && +b > 2 === right }) ?? l.find((k) => k.kind === 'load' || k.key === 'fire' || k.kind === 'twice')?.key; if (!key) return keys; keys.push(key); q = R.step(q, key).state }
  },
  /** Her chair only: fires a full side every time she can have one this turn, some of the guns still in the hand or empty, and it would hurt him. */
  full: () => ({ R, CARDS, base }) => (own) => {
    for (const keys of sides(CARDS, own)) { if (!lets(R, own, keys)) continue; let s = own, big = false, hurt = false; for (const k of keys) s = R.step(s, k).state; for (const e of R.step(s, 'end').events) { if (e.t === 'gun') big = e.id === 'me' && e.full; if (big && e.t === 'hit' && e.to === 'him' && CARDS[e.by]?.gun && e.dmg > 0) hurt = true } if (hurt) return [...keys, ...base(s).filter((k) => k !== 'fire')] }
    return base(own)
  },
  /** Plays Again every time two ships of hers or more are at his side. */
  again: () => ({ R, CARDS, base }) => (own) => { const c = own.hand.find((q) => (CARDS[q.id].of ?? q.id) === 'again'), n = own.ships.filter((p) => p.bay == null && p.on === 'him' && CARDS[p.card].hits > 0).length; return first(R, own, c && n > 1 && lay(R, own, c.id), base) },
  /** May send any ship home, and weighs it. */
  home: () => ({ lifted, base }) => lifted ?? base,
  /** Sends home every ship that is hurt, has nothing left to drop or has fuel for this turn only, and then thinks of the rest. */
  homes: () => ({ R, CARDS, base }) => (own) => {
    const keys = []; let q = own; for (const p of own.ships) { if (!tired(CARDS, p).length) continue; const key = R.legal(q).map((k) => k.key).find((k) => k.startsWith(`send:s${p.id}:`) && HOME.test(k)); if (key) { keys.push(key); q = R.step(q, key).state } }
    return keys.length ? [...keys, ...base(q)] : base(own)
  },
  /** Never sends a ship home. */
  nohome: () => ({ R, base }) => (own) => without(R, own, base, (k) => HOME.test(k)),
  /** Loads an empty gun every time one can be loaded; never loads one. */
  load: () => ({ R, base }) => (own) => first(R, own, R.legal(own).find((k) => k.kind === 'load')?.key, base),
  noload: () => ({ base }) => (own) => base({ ...own, guns: own.guns?.map(() => null) }),
  /** Has a ship work twice every time one can; never has one. */
  twice: () => ({ R, base }) => (own) => first(R, own, R.legal(own).find((k) => k.kind === 'twice')?.key, base),
  notwice: () => ({ R, base }) => (own) => without(R, own, base, (k) => k.startsWith('twice:')),
  /** Plays that card every time it can be played. */
  lay: (id) => ({ R, base }) => (own) => first(R, own, lay(R, own, id), base),
  /** Never plays it. */
  hide: (id) => ({ base }) => (own) => base({ ...own, hand: own.hand.filter((c) => c.id !== id) }),
}
/** name: `she:home`, `he:lay:hold`. Gives { she, he } for fight(). lifted: the build with the rule lifted, for `home`. was: the keys of the fight as it was: as long as nothing has gone another way nobody thinks again about what was thought already. */
export function turn(B, name, who, minds, lifted, was = []) {
  const [chair, what, id] = name.split(':'), { R } = B, him = (X) => (own) => X.R.minds.captain(X.R.veiled(own), own.captain.temper), l = was.slice(); let same = l.length > 0, now = null
  /** What this chair gave in this turn of the fight as it was. */
  const next = (his) => { if (his) return l.shift().slice(4).split(';').filter(Boolean); const out = []; while (l.length) { const k = l.shift(); if (k === 'end') break; out.push(k) } return out }
  const seat = (his) => {
    const think = his ? him(B) : minds(B, who), base = (own) => (own === now?.own && now.keys ? now.keys.slice() : think(own)), mine = his === (chair === 'he'), to = mine ? TURNS[what](id)({ R, CARDS: B.CARDS, base, lifted: lifted && (his ? him(lifted) : minds(lifted, who)) }) : base
    return (s) => { const own = his ? R.turned(s) : s; now = { own, keys: same ? next(his) : null }; const { keys } = now, out = to(own); if (keys && out.join() !== keys.join()) same = false; return out }
  }
  return { she: seat(false), he: seat(true) }
}
