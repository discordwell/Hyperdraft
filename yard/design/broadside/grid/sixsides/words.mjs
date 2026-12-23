// The words of Six Sides on the table. The texts are ../names/sixsides.json; what is added here is what only the page says.
import N from '../names/sixsides.json' with { type: 'json' }
const cards = (n) => `${n} ${n === 1 ? 'card' : 'cards'}`, TONE = { charge: '#a4632f', shutter: '#4f7f63', alarmBell: '#a8483c', volunteers: '#8a4f7d', duet: '#6a58a6', drill: '#2f7580', winch: '#7a6a3a', scattershot: '#b0472a', torpedo: '#a4492f', longSwing: '#35708f', safeSwing: '#6a58a6', returnFire: '#8a4f7d', spotter: '#3f6fa8', beacon: '#3f6fa8', fighters: '#3f6fa8', tug: '#3f6fa8' }
const SHORT = { shutter: 'Shutter', alarmBell: 'Bell', volunteers: 'Vol', duet: 'Duet', drill: 'Drill', longSwing: 'Long', safeSwing: 'Safe', scattershot: 'Scatter' }
export const WORDS = {
  title: N.title, hull: 'districts', hullOne: 'district', first: N.first, last: N.last, offer: N.offer, calm: 'Nobody fires on turn one.', turn: N.turn, about: { first: 'Charges, and three plain cards: Shutter, Scattershot, Safe Swing.', ...Object.fromEntries(['back', 'two', 'crowd'].map((id, i) => [id, N.decks[i].text])) },
  hard: { regular: 'She has 16 districts, and heavy ships come from anywhere.', hard: 'She has 12 districts. More heavy ships come, and you are told from where.' },
  clock: (n) => (n < 1 ? 'The watch is over' : n === 1 ? 'The last turn to win' : `${n} turns left to win`), // "Watch: 6 turns to go" never said what happens at none (a player, 2026-12-22)
  dread: ([turn, n]) => `Give no order, and turn ${turn} alone costs ${n} districts.`,
  gate: 'safe: it points at that side', guard: 'the Tug takes it', guards: (n) => `the Tug takes ${n}`, crash: 'She runs something over',
  /** On the card that a hit takes, before End turn (a player laid a Charge beside an old Shutter and lost it, 2026-12-22). */
  takes: (n, fires) => `${n > 1 ? `${n} ` : ''}${fires ? 'hit before firing' : 'hit first'}`,
  /** On a side that is shot at before it fires, and on End turn when it is told to: what it still shoots, and what it would have. (The lead, 2026-12-22: "what is knocked out before it fires, and what the side still shoots".) */
  still: (n, of) => `${n}<i>left of ${of}</i>`,
  robbed: (l, short) => (short ? `fires ${l.reduce((n, q) => n + q.n, 0)} of ${l.reduce((n, q) => n + q.of, 0)}` : l.map((q) => `${q.side[0].toUpperCase()}${q.side.slice(1)}: ${q.out} hit before firing, ${q.n} left of ${q.of}`).join('. ')),
  /** On a side with three cards of which one never fires. (Asked for in these words by the lead, 2026-12-22.) */
  part: 'three that fire make a full side',
  /** Time is up and she is not lost: who gets away, on End turn. (Asked for in these words by the lead, 2026-12-22: "the last turn: one Freighter gets away".) */
  away: (l, short) => (short ? `${l.length} ${l.length === 1 ? 'gets' : 'get'} away` : `the last turn: ${l.length === 1 ? `one ${l[0]} gets` : `${l.length} get`} away`),
  /** And on the last page: what was left, and how much was missing. l: [{ name, size, got }], got: what the last turn brought to it. */
  left: (l) => (l.length === 1 ? `One ${l[0].name} got away: ${l[0].got ? `the last turn hit it for ${l[0].got} of ${l[0].size}, and ${l[0].size - l[0].got} ${l[0].size - l[0].got === 1 ? 'was' : 'were'} missing` : `it takes ${l[0].size}, and nothing hit it on the last turn`}.` : `${l.length} got away: ${l.map((q) => `${q.name}${q.got ? ` (hit for ${q.got} of ${q.size})` : ''}`).join(', ')}.`),
  /** What stands over a hit, before it lands and when it does. */
  hit: (h) => (h.to === 'me' ? (h.guard ? 'the Tug takes it' : [h.dmg && `−${h.dmg}`, h.who && /^(bow|stern)$/.test(h.side) && '<i>double</i>', h.out ? `<i>${cards(h.out)} out</i>` : h.stopped && '<i>held</i>'].filter(Boolean).join(' ')) : h.dmg ? '' : h.gate ? '<i>safe: it points at that side</i>' : h.of ? `<i>${h.stopped} of ${h.of}</i>` : ''),
  ends: {
    won: ['They are wrecked', 'Their people are in the lifeboats, and you pick them up.'],
    dark: ['Her last district is lost', 'She stops, and the ships that fought her bring her home.'],
    late: ['The watch is over', 'Those that are left go home, and there is no reward.'],
  },
  decks: { first: 'First deck', ...Object.fromEntries(['back', 'two', 'crowd'].map((id, i) => [id, N.decks[i].name])) },
  cards: {
    ...Object.fromEntries(Object.entries(N.cards).map(([id, c]) => [id, { name: c.name, text: c.text, goes: c.goes, when: c.when, tone: TONE[id], short: SHORT[id] }])),
    petition: { name: 'Petition', text: 'Does nothing. Somebody aboard has written to you.', goes: 'On the wheel, like any card', tone: '#66708a' }, // it comes on the road: ../../run/README.md
  },
  parts: N.parts,
  kinds: {
    her: { name: 'She', text: 'Two spaces ahead every turn. Nothing slows her.' },
    ...Object.fromEntries(Object.entries({ ...N.foes, mine: N.things.mine, torpedo: N.things['their torpedo'] }).map(([id, k]) => [id, { name: k.name, who: k.who, text: k.text, piece: k.piece }])),
    hulk: { name: 'Hulk', who: N.things.hulk.who, text: 'An empty ship in the way. Size 3.', piece: 'hulk' },
    spotter: { name: N.cards.spotter.name, text: N.cards.spotter.text, piece: 'bomber' }, beacon: { name: N.cards.beacon.name, text: N.cards.beacon.text, piece: 'carrier' },
    tugs: { name: 'Tug', text: N.cards.tug.text, piece: 'tugs' },
  },
}
