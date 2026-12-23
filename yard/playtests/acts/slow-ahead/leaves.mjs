/** What a captain leaves, whichever way a build tells it, so that no one else has to know: his cards, his part and his crew as one choice ({ one: { cards, part, crew } }), his cards as a choice of their own beside the rest ({ offer, one: { part, crew } }), or that with more than one part held out ({ offer, one: { parts, crew } }).
 *  Gives { any: is there something of his, cards and parts: [{ id, key }], key: the order that takes it, crew, apart: are his cards a choice of their own, his(key): is this order an answer to what he leaves }. After a short fight only the cards are there. */
export function leaves({ offer = [], one } = {}) {
  const apart = !one?.cards, parts = one?.parts ? one.parts.map((id, i) => ({ id, key: `part:${i}` })) : one?.part ? [{ id: one.part, key: 'part' }] : []
  return { any: !!one, cards: (offer.length ? offer : one?.cards ?? []).map((id, i) => ({ id, key: `card:${i}` })), parts, crew: one?.crew ?? 0, apart, his: (key) => /^(part(:\d)?|crew|none)$/.test(key) || (!apart && /^card:\d$/.test(key)) }
}
