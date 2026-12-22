// The words of Full Side: ../names/fullside.json as the lead gave them (2026-12-22), and here only where a rule of ours says something else.
import given from '../names/fullside.json' with { type: 'json' }

const RED = '#a4492f', GREEN = '#4f7f63', BLUE = '#3f6fa8', GOLD = '#9a7424', VIOLET = '#6a58a6'
const card = (id, tone, more = {}) => { const { name, text, goes } = given.cards[id]; return { name, text, goes, tone, ...more } }
const foe = (id, more = {}) => { const { name, text, piece } = given.foes[id]; return { name, text, piece, ...more } }
const { turn } = given

export const PEOPLE = given.said
export const WHERE = given.where
export const LESSONS = given.lessons
export const WORDS = {
  title: given.title, hull: 'lights', first: given.first,
  // the timer stands beside a foe as `in 2`, `in 1`, `now`: its size is the only bare number it has
  turn: turn.map((l) => l.replace('Each foe has a timer, and at 0 it fires along its row.', 'Beside each foe stands its timer: in 2, in 1, now. At now it fires along its row.')),
  decks: Object.fromEntries(['first', 'great', 'boats', 'anvil'].map((id, i) => [id, given.decks[i].name])),
  about: Object.fromEntries(['first', 'great', 'boats', 'anvil'].map((id, i) => [id, given.decks[i].text])),
  cards: {
    shell: card('charge', RED), shutter: card('shutter', GREEN), barge: card('tug', BLUE),
    double: card('doubleCharge', RED, { short: 'Double' }), breath: card('heldBreath', RED, { short: 'Breath' }), lamp: card('signalLamp', GOLD, { short: 'Lamp' }),
    grudge: card('secondWind', RED, { short: 'Wind' }), trap: card('trapdoor', VIOLET, { short: 'Trap' }),
    fighters: card('fighters', BLUE), bombers: card('bombers', BLUE), tow: card('towLine', VIOLET, { goes: 'Beside a foe' }),
    torpedo: card('torpedo', VIOLET, { text: 'Runs 3 spaces a turn. Counts 5 against whatever it meets first.' }),
  },
  parts: Object.fromEntries(Object.entries({ battery: 'endGuns', passage: 'crossPassage', deck: 'flightDeck', magazine: 'bellows', anchor: 'anchor', fires: 'secondEngine' }).map(([id, was]) => [id, { name: given.parts[was].name, text: given.parts[was].text }])),
  kinds: {
    her: { name: 'She', text: 'Five guns a side. None at her ends.' },
    toll: foe('tollBoat', { piece: 'layer' }) /* five fighters cannot be seen at this height */, fireboat: foe('fireBoat'), pilot: foe('lineBoat'), torpedoer: foe('torpedoBoat'),
    breaker: foe('dredger', { text: given.foes.dredger.text.replace('2 spaces a turn', '1 space a turn') }),
    torpedo: { name: 'Torpedo', text: 'Reaches her at the next End turn, three guns wide. Hits whatever it meets first, their own ships too. Any shot stops it.', piece: 'torpedo' },
    barge: { name: given.cards.tug.name, text: given.cards.tug.text, piece: 'tugs' },
  },
}
