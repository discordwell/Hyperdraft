// The words of Six Sides on the table. The texts are ../names/sixsides.json; what is added here is what only the page says.
import N from '../names/sixsides.json' with { type: 'json' }
const cards = (n) => `${n} ${n === 1 ? 'card' : 'cards'}`, TONE = { charge: '#a4632f', shutter: '#4f7f63', alarmBell: '#a8483c', volunteers: '#8a4f7d', duet: '#6a58a6', winch: '#7a6a3a', scattershot: '#b0472a', torpedo: '#a4492f', safeSwing: '#6a58a6', spotter: '#3f6fa8', beacon: '#3f6fa8', fighters: '#3f6fa8', tug: '#3f6fa8' }
export const WORDS = {
  title: N.title, hull: 'lights', hullOne: 'light', first: N.first, calm: 'Nobody fires on turn one.', turn: N.turn, about: {},
  clock: (n) => (n === 1 ? 'Watch: 1 turn to go' : `Watch: ${n} turns to go`),
  gate: 'cannot hurt it here', guard: 'the Tug takes it', lost: 'She stops', crash: 'She runs something over',
  /** What stands over a hit, before it lands and when it does. */
  hit: (h) => (h.to === 'me' ? (h.guard ? 'the Tug takes it' : [h.dmg && `−${h.dmg}`, h.stopped && `<i>${cards(h.stopped)} out</i>`].filter(Boolean).join(' ')) : h.dmg ? '' : h.gate ? '<i>cannot hurt it here</i>' : h.of ? `<i>${h.stopped} of ${h.of}</i>` : ''),
  ends: {
    won: ['They are wrecked', 'Their people are in the lifeboats, and you pick them up.'],
    dark: ['Her lights are out', 'She stops, and the ships that fought her bring her home.'],
    late: ['The watch is over', 'Those that are left go home, and there is no reward.'],
  },
  decks: { plain: 'Charges only' },
  cards: Object.fromEntries(Object.entries(N.cards).map(([id, c]) => [id, { name: c.name, text: c.text, goes: c.goes, tone: TONE[id] }])),
  kinds: {
    her: { name: 'She', text: 'Two spaces ahead every turn. Nothing slows her.' },
    ...Object.fromEntries(Object.entries({ ...N.foes, mine: N.things.mine, torpedo: N.things['their torpedo'] }).map(([id, k]) => [id, { name: k.name, text: k.text, piece: k.piece }])),
    hulk: { name: 'Hulk', text: 'An empty ship in the way. Size 3.', piece: 'hulk' },
    tugs: { name: 'Tug', text: N.cards.tug.text, piece: 'tugs' },
  },
}
