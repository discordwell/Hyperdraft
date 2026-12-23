// A voyage: three fights in a row with one deck. Between them one of three cards, or none, and once one of three parts for the ship. Lights carry over, and a few come back.
// The first half is plain functions on plain JSON and runs in node too, so that whole voyages can be counted; the second half is the pages.
// `cards` is one pool, or a list of pools, one for each plan: then every offer holds one card of each, and a plan can be taken twice.
// A toy brings VOYAGE = { fights, cards, parts, mends } and a `start` that also takes { deck, parts, lights } instead of a deck's name: README.md.

/** Its own dice, so that the same voyage offers the same again whatever was done in the fights. */
function dice(seed, leg, what) { let a = (Math.imul(seed + 1, 2654435761) ^ Math.imul(leg * 7 + what + 1, 1597334677)) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
const draw = (list, n, die) => { const from = list.slice(), out = []; while (out.length < n && from.length) out.push(from.splice(Math.floor(die() * from.length), 1)[0]); return out }

/** Before the first fight. */
export const sail = (rules, seed, hard = 'hard') => ({ seed, hard, leg: 0, deck: [...(rules.VOYAGE.deck ?? Object.values(rules.DECKS)[0])], parts: [], lights: null, offer: null })
export const legs = (rules) => rules.VOYAGE.fights.length
/** Which fight stands on this leg: each leg names one or more line-ups. */
export const where = (rules, v) => { const at = [rules.VOYAGE.fights[v.leg]].flat(); return at[Math.floor(dice(v.seed, v.leg, 0)() * at.length)] }
export const fight = (rules, v) => rules.start(v.seed * 3 + v.leg, where(rules, v), v.hard, { deck: v.deck, parts: v.parts, lights: v.lights, taken: v.taken ?? [] })
/** The fight on this leg is won: what is left of her lights and what comes back, and what lies there to choose from. After the last fight there is nothing to choose. */
export function beaten(rules, v, state) {
  const { hull, hullMax } = rules.see(state).me, last = v.leg === legs(rules) - 1, { mends = 0, fresh } = rules.VOYAGE, lights = last ? hull : Math.min(hullMax, hull + (mends[v.hard] ?? mends)), die = dice(v.seed, v.leg, 1)
  if (last) return { ...v, lights, back: 0, of: hullMax, offer: null, done: true }
  const moves = rules.VOYAGE.parts.filter((p) => p.moves), rest = rules.VOYAGE.parts.filter((p) => !p.moves)
  const left = (pool) => (fresh ? pool.filter((c) => !v.had?.includes(c)) : pool)
  // the parts lie there before the last fight, and one of the three is always a new way to move (the owner, 2026-12-22: "Eventually you can gain more mobility options but you start ponderous")
  const parts = v.leg === legs(rules) - 2 ? draw([...draw(moves, 1, die), ...draw(rest, moves.length ? 2 : 3, die)], 3, die).map((p) => p.id) : null
  return { ...v, lights, back: lights - hull, of: hullMax, offer: { cards: Array.isArray(rules.VOYAGE.cards[0]) ? draw(rules.VOYAGE.cards.map((plan) => draw(left(plan), 1, die)[0]).filter(Boolean), 3, die) : draw(left(rules.VOYAGE.cards), 3, die), parts, copies: rules.VOYAGE.copies ?? 1 } }
}
/** How many come with a card. VOYAGE.copies: a number, or { any: 2, drill: 1 }. */
export const many = (copies, card) => (typeof copies === 'object' ? copies[card] ?? copies.any : copies) ?? 1
/** What comes into the deck with a card: it, as often as VOYAGE.copies says. */
const comes = (v, card) => (card ? Array(many(v.offer?.copies, card)).fill(card) : [])
/** Taken, and on to the next fight. card: null for none. `taken` is what is new in the deck: a toy may put it in the first hand. `had`: every card that has lain in an offer, taken or left, which VOYAGE.fresh does not offer again. */
export const take = (v, card, part) => ({ ...v, leg: v.leg + 1, offer: null, deck: [...v.deck, ...comes(v, card)], taken: comes(v, card), had: [...(v.had ?? []), ...(v.offer?.cards ?? [])], parts: part ? [...v.parts, part] : v.parts })

// ------------------------------------------------ the pages
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
export function pages(rules, words) {
  const cards = words.cards ?? {}, parts = words.parts ?? {}, lights = words.hull ?? 'hull', all = legs(rules)
  const COUNT = ['None', 'One', 'Two', 'Three']
  /** n: how many come, said on the card. Under it stands `when` one wants it, if the toy says so. */
  const face = (id, n = 0) => { const w = cards[id] ?? { name: id, text: '' }; return `<div class="card${w.text.length > 66 ? ' long' : ''}" data-pic="${esc(w.pic ?? id)}" style="--tone:${w.tone ?? '#7f8ea8'}"><header>${esc(w.name)}${w.cost != null ? `<b>${w.cost}</b>` : ''}</header><p>${esc(w.text)}</p><footer>${n ? `${COUNT[n] ?? n} of it` : esc(w.goes ?? '')}</footer></div>${n && w.when ? `<span class="when">${esc(w.when)}</span>` : ''}` }
  /** words.seat(id or null, the parts she has): a small drawing of her, with the place of that part and its guns lit. It stands in the last place, beside the three parts and None. */
  const seat = (id, v) => (words.seat ? words.seat(id, v.parts) : '')
  const part = (id) => `<div class="card part" data-pic="${esc(parts[id]?.pic ?? id)}"><header>${esc(parts[id]?.name ?? id)}</header><p>${esc(parts[id]?.text)}</p><footer>On her deck</footer></div>`
  const pick = (what, id, html, on) => `<button class="pick${on ? ' on' : ''}" data-pick="${what}:${id}">${html}</button>`
  /** The deck as it is, or as it will be with what is chosen: then what is new is marked. What a new card would do in it is for the player to see. */
  function deck(v, was = v) {
    const count = (list) => { const n = new Map(); for (const c of list) n.set(c, (n.get(c) ?? 0) + 1); return n }, n = count(v.deck), old = count(was.deck), by = (id, k) => { const d = k - (old.get(id) ?? 0); return d ? `<em>${d} new</em>` : '' }
    return `<h3>Your deck, ${v.deck.length} cards</h3><ul class="deck">${[...n].map(([id, k]) => `<li style="--tone:${cards[id]?.tone ?? '#7f8ea8'}"><b>${k}</b><span>${esc(cards[id]?.name ?? id)}</span><i>${by(id, k)}${esc(cards[id]?.text)}</i></li>`).join('')}${v.parts.map((id) => `<li class="part"><b></b><span>${esc(parts[id]?.name ?? id)}</span><i>${was.parts.includes(id) ? '' : '<em>new</em>'}${esc(parts[id]?.text)}</i></li>`).join('')}</ul>`
  }
  /** What the card and the part are for: the fight that comes next, by its name and what it asks. */
  const next = (v) => { const l = rules.LINEUPS.find((q) => q.id === where(rules, { ...v, leg: v.leg + 1 })); return `Next: <b>${esc(l.name)}</b>. ${esc((v.hard === 'hard' && l.hard || l).about)}` }
  return {
    /** Card and part on one page, a draft until he goes on. (The owner, by way of the lead, 2026-12-22: "An offer whose choices come one after another is shown at once.") chosen: { card, part }, each undefined, null for none, or an id. */
    choice(v, chosen) {
      const { card, part: bolt } = chosen, n = (id) => many(v.offer.copies, id), then = { ...v, deck: [...v.deck, ...comes(v, card)], parts: bolt ? [...v.parts, bolt] : v.parts }, both = !!v.offer.parts
      const took = card && `${n(card) > 1 ? `${n(card)} of ` : ''}${cards[card]?.name ?? card}`, bolted = bolt && (parts[bolt]?.name ?? bolt), ready = card !== undefined && (!both || bolt !== undefined)
      const go = !ready ? (both && bolt === undefined ? 'Take a part or none' : 'Take a card or none') : `Take ${!both ? took || 'none' : took && bolted ? `${bolted} and ${took}` : took ? `${took}, no part` : bolted ? `${bolted}, no card` : 'neither'}, on to fight ${v.leg + 2}`
      const row = (what, list, face, no, more = '') => `<div class="row picks" style="--n:4">${list.map((id) => pick(what, id, face(id), chosen[what] === id)).join('')}${pick(what, '', `<div class="card none"><header>None</header><p>${no}</p></div>`, chosen[what] === null)}${more}</div>`
      return `<h2>Fight ${v.leg + 1} of ${all} is won</h2><p>${v.back ? `${v.back} ${v.back === 1 ? words.hullOne ?? lights : lights} come${v.back === 1 ? 's' : ''} back: ` : ''}${v.lights} of ${v.of} ${esc(lights)}. ${next(v)}</p>`
        + (both ? `<h3>One part for the ship, or none</h3>${row('part', v.offer.parts, (id) => part(id) + seat(id, v), 'She stays as she is.', words.seat ? `<div class="card none seats">${seat(null, v)}</div>` : '')}` : '')
        + `<h3>${esc(words.offer ?? 'One card for your deck, or none')}</h3>${row('card', v.offer.cards, (id) => face(id, n(id)), 'The deck stays as it is.')}`
        + `${deck(then, v)}<div class="row last"><button data-do="took" class="go"${ready ? '' : ' disabled'}>${esc(go)}</button><button data-do="menu">Menu</button></div>`
    },
    /** why: the line that says what stopped her. late: what is said instead of that when the time was up. */
    end(v, won, why = '', late = 'She has stopped') {
      return `<h2>${won ? 'The voyage is done' : `${esc(late)} in fight ${v.leg + 1} of ${all}`}</h2><p>${won ? `Three fights, and ${v.lights} of ${v.of} ${esc(lights)} left.` : `${why ? `${esc(why)} ` : ''}The voyage ends here.`}</p>${deck(v)}<div class="row last"><button data-do="voyage">New voyage</button><button data-do="resail">The same voyage again</button><button data-do="menu">Menu</button></div>`
    },
    line: (v) => `<h3>Voyage</h3><div class="row"><button data-do="voyage" class="go">${v && !v.done ? 'New voyage' : 'Three fights, one deck'}</button></div><p class="about">${v && !v.done ? `You are in fight ${v.leg + 1} of ${all}. Any other fight ends the voyage.` : 'After a fight, one of three cards or none, and once one of three parts or none. Districts carry over.'}</p>`,
  }
}
