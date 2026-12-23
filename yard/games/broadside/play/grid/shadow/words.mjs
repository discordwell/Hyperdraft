// The words of Slow Ahead: ../names/shadow.json, with the color of each card and the short name its chip carries on her deck.
import given from '../names/shadow.json' with { type: 'json' }
import { CARDS, plain } from './cards.mjs'

const TONE = { craft: '#3f6fa8', escort: '#4f7f63', ordnance: '#a4492f', order: '#9a7424' }
const toneOf = (K) => (K.order ? TONE.order : !K.ship ? TONE.ordnance : K.fly ? TONE.craft : TONE.escort)
const foe = (id, more = {}) => { const { name, who, text, piece, falls, acts } = given.foes[id]; return { name, who, text, piece, falls, acts, ...more } }

export const LESSONS = given.lessons
export const WHERE = given.where.paragraphs
export const FIGHTS = Object.fromEntries(given.lineups.map((l) => [l.id, l]))
export const NOTES = given.notes
/** { id: its upgrade } */
export const DRILLED = Object.fromEntries(Object.keys(CARDS).filter((id) => CARDS[id].of).map((id) => [CARDS[id].of, id]))
const cards = Object.fromEntries(Object.entries(CARDS).map(([id, K]) => {
  if (id === 'petition') return [id, { name: 'Petition', text: 'Does nothing. Somebody aboard has written to you.', goes: 'It lies in your hand', tone: '#66708a', cost: 0 }]
  const { name, text, drilled, goes, short } = given.cards[plain(id)]
  return [id, { name, text: K.of ? drilled : text, goes, tone: toneOf(K), pic: plain(id), cost: K.cost, ...(short && { short }), ...(K.of && { drilled: true }) }]
}))
export const WORDS = {
  title: given.title, when: ['This turn', 'Next turn', 'The turn after'], hull: 'hull', hullOne: 'hull', first: given.first, offer: given.offer, turn: given.turn,
  decks: Object.fromEntries(given.decks.map((d) => [d.id, d.name])), about: Object.fromEntries(given.decks.map((d) => [d.id, d.text])),
  cards, parts: given.parts,
  ran: (q) => (q.length === 1 ? `the ${q[0].name} breaks off: you win` : 'they break off: you win'),
  kinds: {
    her: { name: 'She', text: 'Three bays a side. None at her ends.' },
    ...Object.fromEntries(['flight', 'torpedoBoat', 'gunboat', 'monitor', 'minelayer', 'screen', 'carrier'].map((id) => [id, foe(id)])),
    toll: foe('tollBoat', { piece: 'layer' }), chaser: foe('chaser'), freighter: foe('freighter'), laden: foe('laden'), icebreaker: foe('icebreaker'), ferry: foe('chainFerry', { piece: 'corvette' }), depot: foe('depotShip'),
    ice: given.things.looseIce,
    ...Object.fromEntries(Object.keys(CARDS).filter((id) => given.cards[id]?.piece).map((id) => [id, { name: given.cards[id].name, text: given.cards[id].text, piece: given.cards[id].piece }])),
    torpedo: { name: given.cards.torpedo.name, who: given.things.theirTorpedo.who, text: given.things.theirTorpedo.text, piece: 'torpedo' },
  },
}
