// The words of Full Side: ../names/fullside.json as the lead gave them (2026-12-22), and here only where a rule of ours says something else.
// A foe's timer stands beside it as `in 2`, `in 1`, `now`, because its size is the only bare number it has: so the texts say now and not 0.
import given from '../names/fullside.json' with { type: 'json' }
import { SEAT } from './core.mjs'
import { seat } from './seat.mjs'

const RED = '#a4492f', GREEN = '#4f7f63', BLUE = '#3f6fa8', GOLD = '#9a7424', VIOLET = '#6a58a6'
const card = (id, tone, more = {}) => { const { name, text, goes } = given.cards[id]; return { name, text, goes, tone, pic: id, ...more } }
const foe = (id, more = {}) => { const { name, who, text, piece } = given.foes[id]; return { name, who, text, piece, ...more } }
const { turn } = given

/** A drilled card has the same name, and its text differs in as few words as it can: the road marks what is new. (The lead, 2026-12-22.) */
const drill = (cards, texts) => ({ ...cards, ...Object.fromEntries(Object.entries(texts).map(([id, [from, to]]) => { if (!cards[id].text.includes(from)) throw Error(`${id}: ${from}`); return [`${id}*`, { ...cards[id], text: cards[id].text.replace(from, to), drilled: true }] })) })
/** Asked for on 2026-12-22: a part names the guns it is for. ("I chose half blind": the page did not say which guns are beside it, or across the passage.) */
const guns = (id) => `port gun ${SEAT[id].row + 1} and starboard gun ${SEAT[id].row + 1}`
const SITS = {
  battery: `At the bow. ${guns('battery').replace('p', 'P')} fire out ahead of her when nobody is beside them. A hit on one of them costs 1 district more.`,
  ironbow: 'At the end of a turn it wrecks the nearest foe ahead, up to size 5. A shot from ahead costs 1 district more.',
  doors: 'Nothing of a hit gets through a loaded gun beside a loaded gun, and whoever hits it is hit for 5. A hit on an open gun costs 1 more.',
  mast: 'Each side counts 3 more while a small ship is out, and 1 less while none is.',
  gallery: 'A side of three ready guns or more counts 4 more. A side of fewer does not fire.',
  bench: 'When you win a fight, one district is back at work for every two cards knocked out in it. You draw four cards on the first turn.',
  boatyard: `Every fight begins with a Tug made fast at ${guns('boatyard')}. The wheel costs two orders.`,
  passage: `Joins ${guns('passage')}. When one side fires, the gun across fires with it, if it is ready, and stands open too.`,
  deck: 'Every fifth turn from the third, Fighters stand on it in the place of a card. Small ships come home to your hand.',
  magazine: `Between ${guns('magazine')}. Cards there are ready at once and count 1 more, and stop nothing of a hit.`,
  anchor: 'The wheel costs no order, and she swings at the end of this turn. Then it is hauled in, and for two turns the wheel does not answer.',
  fires: 'Once a turn, an order: she draws ahead at once, and all beside her fall back two guns. Behind her they cannot shoot.',
}

/** What a shot costs, said where the foe that fires it is told. (The lead, 2026-12-22, when somebody had read that a loaded gun costs 1 on Hard and a Chaser's shot cost none: "say it as it is, where the shot stands".) */
const COSTS = 'An open gun costs 2 districts, on Hard a loaded one 1.'
const LEE = 'Hides behind a Freighter on its side, and does not shoot from there.'
export const PEOPLE = given.said
export const WHERE = given.where.paragraphs.map(({ title, text }) => ({ title, text: text.replace('timer is 0', 'timer says now') }))
/** (A player, 2026-12-23: the first page says "no loss" on a loaded gun, and Hard lets some of it through. So it says for which of the two it holds.) */
export const LESSONS = given.lessons.map((l, i) => (i ? l : { ...l, answer: `${l.answer} On Regular it stops the whole hit, on Hard 1 of it.` }))
/** The road's more cards: names and texts are mine (2026-12-22) until the lead gives others; pic is its picture in ../pieces/cards.js. */
const more = (name, tone, pic, text, goes = 'In an open gun', rest = {}) => ({ name, text, goes, tone, pic, ...rest })
const MORE = {
  allfive: more('All Five', RED, 'allFive', 'Counts 1, or 3 while all five guns of its side are loaded.'),
  follow: more('Follow On', RED, 'followOn', 'Counts 1. Costs no order on a side with three loaded guns.', undefined, { short: 'Follow' }),
  runon: more('Straight Through', RED, 'through', 'Counts 1. Its shot loses nothing in what it wrecks.', undefined, { short: 'Through' }),
  reload: more('Quick Hands', RED, 'quickHands', 'Counts 1. When its side fires, those guns can be loaded again at once.', undefined, { short: 'Quick' }),
  weight: more('Her Whole Weight', GOLD, 'wholeWeight', 'Counts as much as the rest of its side. Once a fight.', undefined, { short: 'Weight' }),
  castoff: more('Boats Away', BLUE, 'boatsAway', 'Costs no order. Draw a card for each small ship out. Small ships cost no order this turn.', 'On her'),
  convoy: more('Convoy', RED, 'escort', 'Counts 1, and 1 more for each small ship out.'),
  spotter: more('Spotter', BLUE, 'spotter', 'Costs no order. Sits on a foe: for each small ship out, 1 less wrecks it. Comes home.', 'On a foe'),
  empty: more('Empty Boat', BLUE, 'emptyBoat', 'Nobody is aboard. Hits a foe for 1 at once, and 2 more for each small ship out. It is lost.', 'On a foe'),
  allboats: more('All Boats', GOLD, 'allTogether', 'Every small ship out hits one foe for 3, all together. Once a fight.', 'On a foe'),
  plate: more('Old Plate', GREEN, 'oldPlate', 'Takes three hits. Counts 1, and 2 more for each hit it has taken.', undefined, { short: 'Plate' }),
  putback: more('Back in Place', VIOLET, 'volunteers', 'Costs no order. The last card knocked out comes back to your hand.', 'On her'),
  gap: more('Fill the Gap', RED, 'fillsTheGap', 'Counts 1, or 3 in a gun where a card was knocked out.', undefined, { short: 'Gap' }),
  word: more('Last Word', RED, 'lastWord', 'Counts 1. When it is knocked out, it fires for the number of its side.', undefined, { short: 'Word' }),
  reckon: more('Reckoning', RED, 'reckoning', 'Counts 1, this turn too, and 3 more for each card knocked out last turn.'),
  pays: more('Everybody Pays', VIOLET, 'everybodyPays', 'This turn, whoever hits you is hit for 5. Once a fight.', 'On her'),
}
export const WORDS = {
  title: given.title, hull: 'districts', hullOne: 'district', size: true, first: given.first, offer: 'Two of one card, or none. You hold both when the next fight begins.', // the lead's words for Six Sides, 2026-12-22
 
  // the timer stands beside a foe as `in 2`, `in 1`, `now`: its size is the only bare number it has
  turn: turn.map((l) => l.replace('Every foe has a timer, and shows a pale place where it goes next. When you end the turn, those at 0 fire', 'Beside every foe stands its timer: in 2, in 1, now. A pale place shows where it goes next. When you end the turn, those at now fire').replace('A hit on an open gun costs 2 districts.', 'A hit on an open gun costs 2 districts. On Hard a hit on a loaded gun costs 1 as well. The Chaser hits for 1: an open gun costs 1 district, a loaded one none.').replace('She has 12 districts.', 'She has 12 districts on Hard, 18 on Regular.').replace('Wreck them all to win.', 'Wreck them to win. When only one is left, it turns away, unless it is astern of her or one hit of it could sink her.')),
  hard: { regular: 'She has 18 districts, and a loaded gun stops a hit whole.', hard: 'She has 12 districts, more and heavier foes come, and a loaded gun stops 1 of a hit, not all of it.' },
  decks: Object.fromEntries(['first', 'great', 'boats', 'anvil'].map((id, i) => [id, given.decks[i].name])),
  about: Object.fromEntries(['first', 'great', 'boats', 'anvil'].map((id, i) => [id, given.decks[i].text])),
  held: '<i>no loss</i><b>0</b>', // on a gun that stops a hit whole; the short one is for a phone. (The lead, 2026-12-22: "say it as it is, where the shot stands")
  // on END, when the last one leaves. came: it was only on its way. (A player, 2026-12-23: "The last ones run", though a Line Boat was said to come next turn.)
  ran: ([q]) => q && `the ${q.name}${q.came ? ', on its way here, turns back' : ' turns away'}: you win`,
  last: { astern: 'turn a side to it', sinks: 'could sink her' }, // on the last one alone: why it has not turned away
  // in a Freighter's box, before it is too late to turn. (The lead, 2026-12-22: "A hit astern costs 2 more than her two end guns suggest"; and why it shows no timer.)
  astern: '2 of them at her stern, where she has no gun', inWay: (name) => `The ${name} is in its way. When that is gone, it comes on.`,
  // the first line of a fight on Hard, true for her parts. (A player, 2026-12-23: "The wheel answers one turn late" stood there while they had the Anchor.)
  through: (n, cost, anchor) => `The Gun Barge ahead fires in ${n}: ${cost} districts, and no gun stops it. ${anchor ? 'With your Anchor the wheel answers this turn' : 'The wheel answers one turn late'}.`,
  // the first line, beside the Gun Barge's: one for each of those who lie where no gun reaches them
  lobs: { powder: (n, side, guns) => `The Powder Boat fires ${n} at ${side} guns ${guns}. No gun reaches it there.`, water: (n, side, guns) => `The Water Boat shuts ${side} guns ${guns} with ice ${n}, for two turns. No gun reaches it there.`, inspect: (n) => `The Inspection Boat comes aboard ${n}: one order fewer the turn after. No gun reaches it there.` },
  does: { inspect: 'takes an order', water: 'ice' }, fewer: 'then one order fewer', shut: 'then 2 guns are shut', iced: (n) => (n > 1 ? `ice, ${n} turns` : 'ice, 1 turn'), icy: (n) => `Shut with ice, ${n > 1 ? `${n} turns` : '1 turn'}`,
  hauls: (n) => `hauling in, ${n === 1 ? '1 turn' : `${n} turns`}`, // on the wheel after an Anchor's swing (the lead's words, 2026-12-23)
  /** Where one lies to her when her swing is done: f to her bow, l to starboard. */
  lies: (f, l, short) => { const side = l < 0 ? 'port' : 'starboard', at = Math.abs(f) <= 2 && Math.abs(l) >= 2 ? (short ? `${side} ${3 - f}` : `at ${side} gun ${3 - f}`) : Math.abs(l) <= 1 ? (f > 0 ? (short ? 'ahead' : 'ahead of her') : short ? 'astern' : 'astern of her') : `off her ${f > 0 ? 'bow' : 'stern'}`; return short ? `then ${at}` : `next turn, ${at}` },
  chained: (n, cost) => `The chain ahead: in ${n} she comes up against it, for ${cost} districts. Break it, and she is through.`, tied: 'A line holds her. The wheel waits',
  held: 'the line holds her', calls: (names) => `calls the ${names} home first`, // both the lead's words, 2026-12-23

  // why a small ship or the Winch cannot go to a foe. It: { torpedo, rams: comes on and does not shoot, has: one is there already, beside: her }
  not: {
    bombers: (it) => (it.torpedo ? 'Not at a torpedo' : it.has ? 'Bombers are on their way there' : 'A gun of hers faces it'),
    spotter: (it) => (it.torpedo ? 'Not at a torpedo' : it.has ? 'A Spotter is there already' : 'Any shot wrecks it as it is'),
    empty: () => 'Not at a torpedo', allboats: (it) => (it.torpedo ? 'Not at a torpedo' : 'No small ship is out'),
    fighters: (it) => (it.rams ? 'It does not shoot' : 'Fighters are there already'),
    tow: (it) => (it.beside ? 'No room to pull it to' : 'Only a foe beside you'),
  },
  free: 'Free this turn', freeGun: 'Free, in an open gun', // on a small ship that a Roll Call has brought home
  cards: drill({
    shell: card('charge', RED), shutter: card('shutter', GREEN, { text: 'Takes two hits. Does not fire, but counts 1 when another gun of its side does.' }), // the lead, 2026-12-22: "alone on a side the number is 0: say when it counts"
    barge: card('tug', BLUE, { text: 'Costs no order. Takes two hits for one gun, or a Freighter\'s whole blow. That gun cannot fire.' }),
    // the rules of these six changed on 2026-12-22, so that a card can be passed: README.md
    double: card('hardOver', RED, { short: 'Over', text: 'Counts 1, after a swing 2, or 4 with a Held Breath on its side. Free while the wheel is over.' }), // the lead named it, 2026-12-22: what a helmsman says when the wheel is as far as it goes
    breath: card('heldBreath', RED, { short: 'Breath', text: 'Counts 1, then 2 more a turn, up to 7, if a Hard Over is on its side or Fighters fly. Stops no hit.' /* (A player, 2026-12-23: "Grows by 2 a turn" was read as 3 at its first shot, and it is 1.) */ }),
    lamp: card('rollCall', GOLD, { short: 'Calls', text: 'Counts 2 for each small ship out. Calls all back free, lost or not. Once a fight. Free if one is away.' }), // the lead's card, 2026-12-22: "every small ship that is out or was lost this fight comes back to your hand"
    grudge: card('grit', RED, { text: 'Counts 1 for each card knocked out this fight, up to 5, and 2 more for each Trapdoor.' }), trap: card('trapdoor', VIOLET, { short: 'Trap', text: 'Counts 0. Whoever knocks it out is hit for 5. Costs no order in a gun a foe stands before.' }),
    fighters: card('fighters', BLUE, { text: "Take a foe's next shot, or a torpedo of theirs. After a loss, the next cost 2 orders." }), bombers: card('bombers', BLUE, { goes: 'On one no gun faces', text: 'Next turn, hit a foe no gun faces for 4, and 2 more for each other small ship out. Come home.' }), tow: card('winch', VIOLET, { goes: 'Along her side', text: 'Costs no order. Pull a foe beside you one or two guns along, either way.' }),
    torpedo: card('torpedo', VIOLET, { text: 'Runs 3 spaces a turn. Hits what it meets for 1 more than the number of the side it left.', goes: 'From a ready side' }),
    ...MORE,
    petition: { name: 'Petition', text: 'Does nothing. Somebody aboard has written to you.', goes: 'It lies in your hand', tone: '#66708a' }, // it comes on the road: ../../run/README.md
  }, {
    // Drilled: what multiplies is another, never only a number. core.mjs, DRILLED
    shell: ['Counts 1.', 'Counts 1, and 1 more for each Charge beside it.'],
    shutter: ['Takes two hits.', 'Takes two whole shots.'],
    double: ['with a Held Breath on its side.', 'with a Held Breath on its side, until it fires.'],
    breath: ['Counts 1, then', 'Counts 1 when laid, then'],
    lamp: [' Once a fight.', ' As often as it is laid.'],
    grudge: ['knocked out this fight, up to 5,', 'knocked out and each district lost,'],
    trap: ['is hit for 5.', 'is hit for 5, and the foe nearest them.'],
    allfive: ['all five guns', 'four guns'], follow: ['Counts 1.', 'Counts 1, this turn too.'], runon: ['Its shot loses nothing', 'No shot of its side loses anything'],
    reload: ['those guns can be loaded again at once.', 'you have one more order and can load those guns again at once.'], weight: ['Once a fight.', 'As often as it is laid.'],
    castoff: ['this turn.', 'this turn or the next.'], convoy: ['small ship out.', 'small ship out or lost.'], spotter: ['Comes home.', 'Goes on to the next.'], empty: ['It is lost.', 'It comes home.'], allboats: ['Once a fight.', 'As often as it is played.'],
    plate: ['it has taken.', 'its side has taken.'], putback: ['The last card knocked out comes back', 'The last two cards knocked out come back'], gap: ['in a gun where', 'in or beside a gun where'],
    word: ['it fires for the number', 'all its side fires for the number'], reckon: ['last turn.', 'in the last two turns.'], pays: ['whoever hits you is hit for 5.', 'whoever hits you is hit for 5 first.'],
    barge: ['That gun cannot fire.', 'That gun fires past it.'],
    fighters: ['a torpedo of theirs. After a loss, the next cost 2 orders.', 'a torpedo of theirs, and come home.'],
    bombers: ['Next turn,', 'This turn,'],
    torpedo: ['the side it left.', 'the side it left, and runs on through a wreck.'],
    tow: ['a foe beside you one or two guns along, either way.', 'a foe beside you one or two guns along, either way, or one ahead or astern round to a side.'],
  }),
  parts: Object.fromEntries(Object.entries({ battery: 'endGuns', passage: 'crossPassage', deck: 'flightDeck', magazine: 'bellows', anchor: 'anchor', fires: 'secondEngine' }).map(([id, was]) => [id, { name: given.parts[was].name, pic: was, text: SITS[id] ?? given.parts[was].text }]).concat(Object.entries({ ironbow: ['Iron Bow', 'ironBow'], doors: ['Blast Doors', 'returnFire'], mast: ['Signal Mast', 'signalMast'], gallery: ['Long Gallery', 'longRoll'], bench: ['Workshop', 'workshop'], boatyard: ['Boat Yard', 'slipway'] }).map(([id, [name, pic]]) => [id, { name, pic, text: SITS[id] }]))), // the last six are mine (2026-12-23) until the lead gives others
  seat,
  kinds: {
    her: { name: 'She', text: 'Five guns a side. None at her ends.' },
    toll: foe('tollBoat', { piece: 'layer', text: `${given.foes.tollBoat.text} ${COSTS} ${LEE}` }) /* five fighters cannot be seen at this height */, fireboat: foe('fireBoat', { text: `${given.foes.fireBoat.text} ${COSTS}` }), pilot: foe('chaser', { text: given.foes.chaser.text.replace('An open one costs 1 district.', 'An open gun costs 1 district, a loaded one none.') }), torpedoer: foe('torpedoBoat', { text: `${given.foes.torpedoBoat.text} ${LEE}` }),
    breaker: foe('freighter', { text: given.foes.freighter.text.replace('2 spaces a turn', '1 space a turn').replace('three middle guns.', `three middle guns. ${COSTS} Astern, it hits both guns 5 and her stern.`) }),
    // The two that have to be answered two turns early, on Hard only. (Asked for by the lead on 2026-12-22; the names and texts are mine until the lead gives others.)
    laden: foe('freighter', { name: 'Laden Freighter', who: 'Hauls cut ice for the harbor. If she goes, that work goes.', text: 'A Freighter with its holds full: it hits each gun for 3, on Hard a loaded one for 2. If it meets your bow, it glances off, 1 smaller, and comes again.' }),
    gunbarge: { name: 'Gun Barge', who: 'The harbor\'s one ice gun, on a barge.', text: 'Keeps ahead of her, where she has no gun. From there its shot costs 5 districts, and no gun stops it. After a swing it lies beside her for one turn.', piece: 'depot' },
    powder: { name: 'Powder Boat', who: 'Opens ice with charges, a hundred yards at a time. Knows to the yard how far one carries.', text: `Its first charge comes from off her bow or her stern, where no gun reaches it, and hits the two guns nearest to it. Then it comes beside her. ${COSTS}`, piece: 'minelayer' },
    inspect: { name: 'Inspection Boat', who: 'Comes aboard with forty questions, and each of them is fair.', text: 'Its people come aboard from off her bow or her stern, where no gun reaches them: next turn you have one order fewer. Then it comes beside her and sends them again. It has no gun.', piece: 'ferry' },
    water: { name: 'Water Boat', who: 'Brings the districts on the ice their water. What it pumps is ice before it can run off.', text: 'Its first jet comes from off her bow or her stern, where no gun reaches it, and shuts the two guns nearest to it with ice for two turns: no card goes in, and the one that is in does not fire. Then it comes beside her. It has no gun.', piece: 'icebreaker' },
    tug: { name: 'Harbor Tug', who: 'Has brought her in for thirty winters. Today it holds her.', text: 'Makes a line fast to her on the side you load less. While the line holds, the wheel does not answer. It has no gun.', piece: 'tug' },
    chain: { name: 'The Chain', who: 'Closes the mouth at night. The Harbormaster had it drawn at noon.', text: 'Lies across the mouth ahead of her. Coming up against it costs 3 districts, and then it is 2 smaller. After a swing it lies beside her for one turn. When it breaks she is through, and the others let her go.', piece: 'depot' },
    torpedo: { name: given.things['their torpedo'].name, who: given.things['their torpedo'].who, text: given.things['their torpedo'].text.replace('Runs 2 spaces a turn and hits', 'Reaches her at the end of next turn and hits').replace('Any shot stops it.', `Any shot stops it. ${COSTS}`), piece: 'torpedo' },
    barge: { name: given.cards.tug.name, text: given.cards.tug.text, piece: 'tugs' },
  },
}
