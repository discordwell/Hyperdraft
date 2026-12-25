// The player who knows the genre and has never seen the game (BRIEF 5.171, 2026-12-25), at the stops of a run of the battleship: (await genre(B))(W) -> { keys(s), whole(deck) } for one run, the keys as sailor() of the build gives them.
// What goes on in that head is packages/sim/src/genre.ts, for every game: which cards belong together it reads off their words. Here is what it is shown (a card's and a part's words, how rare it is, the end of the act as the map tells it) and how it goes about a stop: everything that can be pointed at is tried, and the whole way ahead is looked at before a step.
// No number of the game is in it. What a stop costs and brings are the genre's guesses: a captain is a hard fight and pays, and nobody goes there hurt.
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { Mind, Reading } from '../../../packages/sim/src/genre.ts'

const RARE = { plain: 1, seldom: 1.3, old: 1.7 }, STARTER = 0.35, BETTER = 0.5, PART = { small: 1.2, great: 1.8 }, FITS = 0.8
/** An ordinary card, a hull more and a steel more against each other, all in ordinary cards. Under half of her hull each section counts twice. */
const HULL = 0.8, STEEL = 0.06
/** What a stop takes of a hull of twelve and what it brings, as somebody guesses who has not been there. */
const STOP = { fight: [1, 1], captain: [2.5, 2], signal: [0, 0.5], yard: [0, 1], quiet: [-3, 0.4], wreck: [1, 0.8] }
/** With less than this share of her hull nobody who can go elsewhere goes to a captain. */
const WELL = 0.6

/** What the page prints as a number and a sign on a ship says nothing of what goes together. */
const SIGNS = /\b(?:Go|Fuel|Hull) \d+\./g

export async function genre(B) {
  const { ways } = await import(pathToFileURL(join(B.at, 'run/chart.mjs')).href), { WORDS } = await import(pathToFileURL(join(B.at, 'grid/shadow/words.mjs')).href), { R } = B, T = R.ROAD, { plain, PARTS } = B.road(R), faces = new Map(), parts = new Map()
  const starters = new Set((R.VOYAGE?.deck ?? Object.values(R.DECKS)[0]).map(plain))
  const face = (id) => { let f = faces.get(id); if (!f) { const own = plain(id), [, how] = T.cards[own] ?? []; faces.set(id, (f = { id: own, words: (WORDS.cards[id]?.text ?? '').replace(SIGNS, ''), looks: id === 'jammed' ? -1 : (how ? RARE[how] : STARTER) + (own !== id ? BETTER : 0), ...(how === undefined || starters.has(own) ? { starter: true } : {}) })) } return f }
  const part = (id) => { let f = parts.get(id); if (!f) parts.set(id, (f = { id, words: WORDS.parts[id]?.text ?? '', looks: PART[PARTS[id]] ?? 1 })); return f }
  const reading = new Reading([...Object.keys(T.cards).map(face), ...Object.keys(PARTS).map(part)])
  return Object.assign((W) => sails(W, new Mind(reading)), { reading, face, part })
  function sails(W, mind) {
  const less = (a, b) => { const left = b.slice(); return a.filter((x) => { const i = left.indexOf(x); if (i < 0) return true; left.splice(i, 1); return false }) }
  /** What she has gained since `was`: cards that came, cards that went, parts, hull and steel. */
  const gained = (t, was) => {
    const came = less(t.deck, was.deck), went = less(was.deck, t.deck), stays = less(was.deck, went).map(face), hull = (n) => n - Math.max(0, t.of / 2 - n)
    return came.reduce((n, id) => n + mind.worth(face(id), stays), 0) - went.reduce((n, id) => n + mind.worth(face(id), stays), 0) + less(t.parts, was.parts).reduce((n, id) => n + part(id).looks + (mind.belongs(part(id)) ? FITS : 0), 0) - less(was.parts, t.parts).reduce((n, id) => n + part(id).looks, 0) + HULL * (hull(t.hull) - hull(was.hull)) + STEEL * (t.steel - was.steel) - 1.5 * (t.next.length - was.next.length)
  }
  /** The best way on from here, looked at to the act's end. */
  const way = (s, t) => {
    let best = null, high = -Infinity
    for (const w of ways(s.chart)) {
      if (s.way.some((l, r) => w[r] !== l) || (s.ordered !== null && w[s.at] !== s.ordered)) continue
      let hull = t.hull, v = 0
      for (let r = s.at; r < w.length; r++) { const { kind } = s.chart.rows[r][w[r]], [takes, brings] = STOP[kind]; if (takes > 0 && hull < WELL * t.of) v -= takes; v += brings; hull = Math.min(t.of, hull - takes); if (hull < 1) v -= 4 }
      v += HULL * hull; if (v > high) { high = v; best = w }
    }
    return best
  }
  const points = (q) => { const all = W.legal(q).filter((k) => k.kind === 'want' && !/^(next|after|further|place|plates)/.test(k.key)).map((k) => k.key), most = W.legal(q).reduce((n, { key }) => Math.max(n, +(/^plates:(\d+)$/.exec(key)?.[1] ?? 0)), 0); return [...all, ...[most, most >> 1].filter((n) => n > (q.want.plates ?? 0)).map((n) => `plates:${n}`)] }
  let boss = null
  const keys = (s) => {
    const ends = W.holds(s, s.act), its = T.lineups.find((l) => l.id === ends); if (ends !== boss) { boss = ends; mind.faces([its?.about ?? '', ...new Set(its?.captain?.deck ?? [])].map((x, i) => (i ? WORDS.cards[x]?.brief ?? '' : x)).join(' '), 1) }
    if (s.here?.offer?.length) mind.saw(s.here.offer.map(face)); mind.think(s.deck.map(face))
    let front = [s], best = null, high = -Infinity; const seen = new Set(), by = new Map([[s, []]]), was = W.see(s).then
    const on = (q, key) => { let to = W.step(q, key).state, did = [...by.get(q), key]; while (W.see(to).asks === 'place') { const { key: k } = W.legal(to).find((x) => x.key.startsWith('place:') && !W.see(to).seats.places.includes(+x.key.slice(6))); to = W.step(to, k).state; did = [...did, k] } by.set(to, did); return to }
    for (let deep = 0; deep < 5 && front.length; deep++) {
      const ranked = front.map((q) => { const v = W.see(q); return { q, v: gained(v.then, was), asks: v.asks } }); for (const { q, v, asks } of ranked) if ((!asks || asks === 'course') && v > high) { high = v; best = q }
      front = ranked.sort((a, b) => b.v - a.v).slice(0, 8).flatMap(({ q }) => points(q).map((key) => on(q, key))).filter((q) => { const k = JSON.stringify(q.want); return !seen.has(k) && seen.add(k) })
    }
    let q = best; const w = s.at < s.chart.rows.length ? way(s, W.see(q).then) : []
    for (const key of [s.ordered === null ? `next:${w[s.at]}` : null, `after:${w[s.at + 1]}`]) if (key && W.legal(q).some((k) => k.key === key)) q = on(q, key)
    return [...by.get(q), 'sail']
  }
  return { keys, whole: (deck) => mind.whole(deck.map(face)) }
  }
}
