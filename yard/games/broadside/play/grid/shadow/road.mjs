// What the road she sails takes from this toy: ../../run/README.md. Its fights stand here and not in LINEUPS, which are the menu's.
// Each is a place first. It is drawn as it lies before her on turn one, one sign for a space: she lies at @ and goes to the right, port is up.
//   # a ridge: ice pressed up. No foe crosses it and no shot goes through it. She breaks it, and a full side does
//   ~ water that lies open already, like her wake: whoever fires from there hits past any card
//   a letter, with ! when it is frozen in and never moves: the fore port corner of a foe that is there from the start. c Chaser, t Line Boat, f Freighter, w Laden Freighter, y Chain Ferry that runs along her way, Y across it, i Icebreaker, d Depot Ship
// comes: [the turn at whose end it comes, kind, ahead of her, to her starboard, face against hers], told from where she lies by then.
// The seed turns port and starboard about and moves the whole by a space. What each costs: README.md, "The road"; count it with `node shadow/count.mjs road`.
const KINDS = { c: ['chaser', 0], t: ['toll', 2], f: ['freighter', 2], w: ['laden', 2], y: ['ferry', 2], Y: ['ferry', 3], i: ['icebreaker', 2], d: ['depot', 2] }
function read(map) {
  const rows = map.split('\n').map((l) => l.trim().split(/\s+/)).filter((l) => l[0]), oo = rows.findIndex((l) => l.includes('@')), tt = rows[oo].indexOf('@'), out = { foes: [], place: { ridge: [], open: [] } }
  rows.forEach((l, i) => l.forEach((q, k) => { const at = [k - tt, i - oo]; if (q === '#') out.place.ridge.push(at); else if (q === '~') out.place.open.push(at); else if (KINDS[q[0]]) { out.foes.push([0, KINDS[q[0]][0], ...at, KINDS[q[0]][1], q[1] ? 1 : 0]); if (l[k + 1] === '~') out.place.open.push(at) } }))
  return out
}
// falls: { on, by, every }: loose ice that is told on turn one and comes down two turns on, what it costs her if she goes straight on and what if she swings, and after how many turns the next is told. No card stops it. `on` is the smaller number where the place wants her to swing, so that its answer costs something.
const at = (name, about, map, comes = [], falls) => { const { foes, place } = read(map); return { name, about, foes: [...foes, ...comes], place: { ...place, falls } } }

// 23 December: a fresh player won the road on Hard for 4 districts and was "hardly ever afraid". The forecast stays exact, so what frightens has to be that she cannot do everything and knows it two turns before. So most places have loose ice now, and Open Water and Five Line Boats a foe that fires out of open water. The measure is how often some order costs nothing at all: FREE=1 in front of `count.mjs road` or `sail`.
const plain = {
  // ------------------------------------------------ the first stop
  channel: at('Between Two Ridges', 'Whoever comes beside her here has no room to step aside. When do you swing?', `
    . # # # # # # # # # # # # # # # # # # # # # #
    . . . . . . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . f . . . . . . .
    . . . . . . . . . . . . . . . . . . . . . . .
    . . . . . . . @ . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . t . . . f . . . . .
    . . . . . . . . . . . . . . . . . . . . . . .
    . # # # # # # # # # # # # # # # # # # # # # #`, [[1, 'chaser', -7, 2, 0], [2, 'freighter', 9, -3, 2], [3, 'freighter', 9, 2, 2]]),
  old: at('An Old Lane', 'The water on one side lies open, and shots from there pass any card. Which side do you load?', `
    . . . . . . . . . . . . . . f . . .
    . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . @ . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . .
    ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
    ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
    ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
    . . . . . . . . . . . t . . . . . .`, [[2, 'freighter', 9, 4, 2], [2, 'toll', 6, -4, 2], [3, 'freighter', 8, -4, 2]]),
  tail: at('A Chaser', 'It lies astern, where no card takes a hit. A swing leaves it at her side. When?', `
    c . . . . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . @ . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . . . . t .
    . . . . . . . . . . . . . . . . . . . . . .`, [[1, 'freighter', 9, -4, 2], [3, 'freighter', 8, 4, 2]]),
  // ------------------------------------------------ a full side
  row: at('One Behind the Other', 'Two Freighters in a crack one ship wide. A full side goes through both, and she passes it once.', `
    . . . . . . . . # f . # . . . . . .
    . . . . . . . . # . . # . . . . . .
    . . . . . . . . # f . # . . . . . .
    . . . . . . . . # . . # . . . . . .
    # # # # # # # # # . . # # # # # # #
    . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . @ . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . t . . . . . . .`, [[1, 'freighter', 9, 4, 2], [1, 'toll', 6, 4, 2], [2, 'chaser', -7, 3, 0], [3, 'freighter', 8, 4, 2]], { on: 2, by: 1, every: 4 }),
  behind: at('Behind a Ridge', 'They lie behind a ridge, and only a full side goes through it. Fire, or let them come?', `
    . . . . . . . . f . . . f . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . . # # # # # # # # # # # # . .
    . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . @ . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . t . . . . . . .`, [[0, 'freighter', 9, 3, 2], [1, 'chaser', -7, 3, 0], [2, 'toll', 6, -4, 2], [3, 'freighter', 9, 4, 2]], { on: 2, by: 1, every: 4 }),
  breaker: at('An Icebreaker', 'She cannot crush it, and it is size 6. Which side is full when it comes?', `
    . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . i . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . @ . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . t . . . . . . .`, [[2, 'toll', 6, -4, 2], [2, 'freighter', 8, 4, 2], [4, 'freighter', 8, -4, 2]], { on: 2, by: 1, every: 4 }),
  // ------------------------------------------------ small ships
  open: at('Open Water', 'Open water on both sides: no card holds here, only a Tug. In steam any card can be one.', `
    ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
    ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ f ~ ~ ~ ~ ~ ~
    ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
    . . . . . . . . . . . . . . . . . . . .
    . . . @ . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . . . .
    ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
    ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ t ~ ~ ~ ~ ~ ~ ~ ~ ~
    ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~`, [[0, 'chaser', -7, 2, 0], [2, 'freighter', 8, 4, 2], [3, 'toll', 6, -4, 2]]),
  boats: at('Five Line Boats', 'They go for a small ship before they go for her. What do you send, and which way?', `
    ~ ~ ~ ~ ~ ~ ~ ~ ~ t ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
    ~ ~ ~ ~ ~ t ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
    . . . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . . . .
    . . . @ . . . . . . . . . . . f . . . .
    . . . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . . . .
    ~ ~ ~ ~ ~ ~ ~ t ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
    ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ t ~ ~ ~ ~ ~ ~ ~ ~`, [[1, 'toll', 6, -3, 2], [2, 'chaser', -7, -2, 0]]),
  reach: at('Out of Reach', 'A Freighter is frozen in, and lies out of reach of her guns. The Line Boats stay as long as it does. What gets there?', `
    . . . . . . . . . . . f! . . . .
    . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . .
    . . . . . . . . . . . t . . . .
    . . . . . . . . . . . . . . . .
    . . . . . . t . . . . . . . . .
    . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . .
    . . . @ . . . . . . . . . . . .
    . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . .
    . . . . . . . t . . . . . . . .
    . . . . . . . . . . t . . . . .
    . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . .`, [[2, 'chaser', -7, 2, 0]], { on: 1, by: 2, every: 3 }),
  // ------------------------------------------------ under her
  pocket: at('A Dead End', 'Ridges on three sides. Whoever is in there when she comes cannot leave. Do you follow them in?', `
    . . . . . . . # # # # # # # # # . . .
    . . . . . . . . . . . . . . . # . . .
    . . . . . . . . . . . . f . . # . . .
    . . . . . . . . . . . . . . . # . . .
    . . . @ . . . . . . . . . . . # . . .
    . . . . . . . . . . . . f . . # . . .
    . . . . . . . . . . . . . . . # . . .
    . . . . . . . . . . . . . . . # . . .
    . . . . . . . # # # # # # # # # . . .`, [[1, 'chaser', -7, 2, 0], [2, 'freighter', -7, -4, 0]], { on: 2, by: 1, every: 4 }),
  ferry: at('A Ferry Line', 'It runs on its line, and the line ends at two ridges. She lies across it soon. Which way does she swing then?', `
    . . . . . . . . . # # . . . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . @ . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . . . . . . . Y . . . . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . . . . . . . # # . . . . . . .`, [[1, 'freighter', 8, 4, 2], [3, 'freighter', 8, -4, 2]], { on: 1, by: 2, every: 4 }),
  frozen: at('Frozen In', 'A Laden Freighter is frozen in, and never moves. She need only come down on it. When do you put the wheel over?', `
    . . . . . . . . . . . . . . . . . . . .
    . . . @ . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . # # # . . . . . .
    . . . . . . . . . . . w! . # . . . . . .
    . . . . . . . . . . . . . # . . . . . .`, [[1, 'chaser', -7, -2, 0], [1, 'freighter', 8, -4, 2], [2, 'freighter', 8, 4, 2], [2, 'toll', 6, -4, 2]], { on: 1, by: 2, every: 4 }),
  // ------------------------------------------------ the hard ones, each with a part on its deck
  laden: at('Two Laden Freighters', 'Their ice passes every card, and each shot leaves them 2 less. A full side of 10 now, or a smaller one later?', `
    . . . . . . . . # w . # . . . . . .
    . . . . . . . . # . . # . . . . . .
    . . . . . . . . # w . # . . . . . .
    . . . . . . . . # . . # . . . . . .
    # # # # # # # # # . . # # # # # # #
    . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . @ . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . .`, [[1, 'freighter', 9, 4, 2], [2, 'toll', 6, 4, 2], [3, 'freighter', 8, 3, 2]], { on: 2, by: 1, every: 3 }),
  berth: at('A Depot in Its Berth', 'It throws its ice to where she will be, over the ridge around it. One side is open. Who goes in there?', `
    . . . . . . . . . . . . . . . . . .
    . . . . . . . . . # # # # # . . . .
    . . . . . . . . . # . . . # . . . .
    . . . . . . . . . # d . . # . . . .
    . . . . . . . . . # . . . # . . . .
    . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . @ . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . t . . . . . .`, [[2, 'laden', 8, 4, 2]], { on: 2, by: 1, every: 4 }),
  lines: at('Two Ferry Lines', 'Two Chain Ferries cross her way, one line behind the other. A swing along a line crushes whoever runs on it. Which one first?', `
    . . . . . . . . # # . . . . . . . . . .
    . . . . . . . . . . . . . # # . . . . .
    . . . . . . . . . . . . . Y . . . . . .
    . . . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . . . .
    . . . @ . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . . . .
    . . . . . . . . Y . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . . . .
    . . . . . . . . # # . . . # # . . . . .`, [[1, 'chaser', -7, -2, 0], [3, 'freighter', 8, 4, 2]], { on: 1, by: 2, every: 4 }),
  // ------------------------------------------------ before the wall, where the road ends: ice that has come down from it lies about in ridges
  // A Chaser and a small ship come to each: Fighters, drilled, take out a Chaser, and there was none here, so the last offer before the wall could be of no use in it (a fresh player of another toy, 2026-12-23)
  wall: at('Before the Wall', 'Ice has come down from the wall and lies in ridges. She cannot crush the Icebreaker. Whom can she pin?', `
    . . . . . . . . . . . . . . . . . . . . .
    . . . . . . . # # # . . . . . # # . . . .
    . . . . . . . . . . . . . . . . # # . . .
    . . . . . . . . . . . i . . . . . . . . .
    . . . . . . . . . . . . . . . . . . . . .
    . . . @ . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . f . . . . . . . . .
    . . . . . . . . . . . . . . . . # . . . .
    . . . . . # # . . . # # # # # # # . . . .
    . . . . . . # . . . . . . . . . . . . . .`, [[2, 'toll', 7, 3, 2], [3, 'laden', 9, -4, 2], [5, 'chaser', -7, 3, 0]], { on: 2, by: 1, every: 2 }),
  works: at('The Depot Before the Wall', 'A Depot Ship lies moored in the ice that has come down from the wall. Reach it, or let it empty itself?', `
    . . . . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . # # # # # # . . . . .
    . . . . . . . . . . . . d . # . . . . . .
    . . . . . . . . . . . . . . # . . . . . .
    . . . . . . . . . . . . . . . . . . . . .
    . . . @ . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . f . . . . . . . . . .
    . . . . . # # # . . . . . . # # # . . . .`, [[2, 'freighter', 8, 4, 2], [3, 'chaser', -7, 3, 0], [4, 'toll', 6, 4, 2]], { on: 2, by: 1, every: 2 }),
}
export const FIGHTS = Object.entries(plain).map(([id, f]) => ({ id: `road.${id}`, ...f }))
export const FIRST = ['channel', 'old', 'tail'], TRADES = [['row', 'behind', 'breaker'], ['open', 'boats', 'reach'], ['pocket', 'ferry', 'frozen']]
export const HARD = ['laden', 'berth', 'lines']
export const LAST = ['wall', 'works']

/** The matches: a captain in the other chair, by the same rules (../../../duel.md). Names, decks and tempers are the foes' hand's; this first one is here so that a match can be played. at: ahead of her, to her starboard, face against hers. */
const d = (o) => Object.entries(o).flatMap(([id, n]) => Array(n).fill(id))
export const MATCHES = [
  { id: 'match.first', name: 'The First Match', about: 'A captain with the same ship and the same cards.', captain: { name: '', hull: 12, deck: d({ fighters: 2, corvette: 3, bombers: 1, torpedo: 3, gun: 3 }), parts: [], temper: 'plain', at: [17, 5, 2] }, foes: [] },
  { id: 'match.crossing', name: 'Across the Bow', about: 'A captain crosses her way, and a Chaser is behind her.', captain: { name: '', hull: 12, deck: d({ fighters: 2, corvette: 2, frigate: 1, bombers: 2, boat: 1, tug: 1, torpedo: 2, gun: 2 }), parts: ['magazine'], temper: 'plain', at: [15, -8, 1] }, foes: [[2, 'chaser', -7, 4, 0]] },
]
