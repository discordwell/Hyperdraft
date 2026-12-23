// The words of Her Shadow: ../names/shadow.json, with the color of each card and the short name its chip carries on her deck.
import given from '../names/shadow.json' with { type: 'json' }

const RED = '#a4492f', GREEN = '#4f7f63', BLUE = '#3f6fa8', GOLD = '#9a7424', VIOLET = '#6a58a6'
const card = (id, tone, more = {}) => { const { name, text, goes } = given.cards[id]; return { name, text, goes, tone, pic: id, ...more } }
const foe = (id, more = {}) => { const { name, who, text, piece, falls } = given.foes[id]; return { name, who, text, piece, falls, ...more } }

export const LESSONS = given.lessons
export const WHERE = given.where.paragraphs
export const FIGHTS = Object.fromEntries(given.lineups.map((l) => [l.id, l]))
export const NOTES = given.notes
export const WORDS = {
  title: given.title, when: ['This turn', 'Next turn', 'The turn after'], hull: 'districts', hullOne: 'district', first: given.first, offer: given.offer, turn: given.turn,
  decks: Object.fromEntries(given.decks.map((d) => [d.id, d.name])), about: Object.fromEntries(given.decks.map((d) => [d.id, d.text])),
  cards: {
    charge: card('charge', RED), double: card('doubleCharge', RED, { short: 'Double' }), breath: card('heldBreath', RED, { short: 'Breath' }), hands: card('allHands', GOLD, { short: 'Hands' }),
    roll: card('longRoll', RED, { short: 'Roll' }), escort: card('escort', BLUE),
    echo: card('echo', GOLD), gust: card('gust', VIOLET), hook: card('hook', VIOLET), shutter: card('shutter', GREEN), deep: card('deepNote', VIOLET, { short: 'Deep' }),
    anchor: card('anchor', GOLD), winch: card('winch', VIOLET),
    tug: card('tug', BLUE), fighters: card('fighters', BLUE), bombers: card('bombers', BLUE), torpedo: card('torpedo', BLUE),
    // Nine for the road (23 December). Each shows a picture that is there already, until it has one of its own.
    cold: card('coldWater', RED, { short: 'Cold', pic: 'charge' }), lids: card('closedLids', RED, { short: 'Lids', pic: 'drill' }), watches: card('bothWatches', GOLD, { short: 'Watches', pic: 'volunteers' }),
    mine: card('mine', BLUE), powder: card('powderTug', BLUE, { short: 'Powder', pic: 'tug' }), every: card('everyBoat', BLUE, { short: 'Every', pic: 'rollCall' }),
    water: card('waterline', VIOLET, { short: 'Water', pic: 'scattershot' }), swing: card('hardOver', VIOLET, { short: 'Over' }), frost: card('hardFrost', VIOLET, { short: 'Frost', pic: 'stand' }),
    petition: { name: 'Petition', text: 'Does nothing. Somebody aboard has written to you.', goes: 'It lies in your hand', tone: '#66708a' }, // it comes on the road: ../../run/README.md
  },
  parts: given.parts,
  bare: 'As things stand', // over the number of the turn after, once the wheel is over: with "No gun saves" nobody knew what to do (my own road on a phone, 2026-12-23)
  ran: (q) => (q.length === 1 ? `the ${q[0].name} breaks off: you win` : 'they break off: you win'),
  kinds: {
    her: { name: 'She', text: 'Three bays a side. None at her ends.' },
    toll: foe('tollBoat', { piece: 'layer' }) /* five fighters cannot be seen at this height */, chaser: foe('chaser'), freighter: foe('freighter'), laden: foe('laden'), icebreaker: foe('icebreaker'), ferry: foe('chainFerry', { piece: 'corvette' }), depot: foe('depotShip'),
    torpedo: { name: given.cards.torpedo.name, who: given.things.theirTorpedo.who, text: given.things.theirTorpedo.text, piece: 'torpedo' },
    ice: given.things.looseIce,
    mine: { name: given.cards.mine.name, text: given.cards.mine.text, piece: 'mines' },
    tug: { name: given.cards.tug.name, text: given.cards.tug.text, piece: 'tugs' }, bombers: { name: given.cards.bombers.name, text: given.cards.bombers.text, piece: 'bomber' },
  },
}
// The drilled cards: the same name and picture, another text. The road marks by itself which words are new (../../run/README.md).
const TEXTS = { charge: 'charge', double: 'doubleCharge', breath: 'heldBreath', hands: 'allHands', roll: 'longRoll', escort: 'escort', echo: 'echo', gust: 'gust', hook: 'hook', shutter: 'shutter', deep: 'deepNote', winch: 'winch', tug: 'tug', fighters: 'fighters', bombers: 'bombers', torpedo: 'torpedo',
  cold: 'coldWater', lids: 'closedLids', watches: 'bothWatches', mine: 'mine', powder: 'powderTug', every: 'everyBoat', water: 'waterline', swing: 'hardOver', frost: 'hardFrost' }
for (const [id, long] of Object.entries(TEXTS)) WORDS.cards[`${id}2`] = { ...WORDS.cards[id], text: given.cards[long].drilled, drilled: true }
/** { id: its drilled id } */
export const DRILLED = Object.fromEntries(Object.keys(TEXTS).map((id) => [id, `${id}2`]))
