// What the road she sails takes from this toy: ../../run/README.md. Its fights stand here and not in LINEUPS, which are the menu's.
// Each is a place first. It is drawn as it lies before her on turn one, one sign for a space: she lies at @ and goes to the right, port is up.
//   # a ridge: ice pressed up. No foe crosses it and no shot goes through it. She breaks it, and a full side does
//   ~ water that lies open already, like her wake: whoever fires from there hits past any card
//   a letter, with ! when it lies fast in the ice and never moves: the fore port corner of a foe that is there from the start. c Chaser, t Line Boat, f Freighter, w Laden Freighter, y Chain Ferry that runs along her way, Y across it, i Icebreaker, d Depot Ship
// comes: [the turn at whose end it comes, kind, ahead of her, to her starboard, face against hers], told from where she lies by then.
// The seed turns port and starboard about and moves the whole by a space.
const KINDS = { c: ['chaser', 0], t: ['toll', 2], f: ['freighter', 2], w: ['laden', 2], y: ['ferry', 2], Y: ['ferry', 3], i: ['icebreaker', 2], d: ['depot', 2] }
function read(map) {
  const rows = map.split('\n').map((l) => l.trim().split(/\s+/)).filter((l) => l[0]), oo = rows.findIndex((l) => l.includes('@')), tt = rows[oo].indexOf('@'), out = { foes: [], place: { ridge: [], open: [] } }
  rows.forEach((l, i) => l.forEach((q, k) => { const at = [k - tt, i - oo]; if (q === '#') out.place.ridge.push(at); else if (q === '~') out.place.open.push(at); else if (KINDS[q[0]]) out.foes.push([0, KINDS[q[0]][0], ...at, KINDS[q[0]][1], q[1] ? 1 : 0]) }))
  return out
}
const at = (name, about, map, comes = []) => { const { foes, place } = read(map); return { name, about, foes: [...foes, ...comes], place } }

const plain = {
  // ------------------------------------------------ the first stop
  channel: at('Between Two Ridges', 'Whoever comes beside her here has no room to step aside. When do you put the wheel over?', `
    . # # # # # # # # # # # # # # # # # # # # # #
    . . . . . . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . f . . . . .
    . . . . . . . @ . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . . . . . . .
    c . . . . . . . . . . . . . . t . . . . . . .
    . . . . . . . . . . . . . . . . . . . . . . .
    . # # # # # # # # # # # # # # # # # # # # # #`, [[1, 'freighter', 9, 2, 2], [3, 'freighter', 8, -3, 2]]),
  old: at('An Old Lane', 'The water on one side lies open. Whoever fires from it hits past any card, and a Freighter comes to the emptier side. Which side do you load?', `
    . . . . . . . . . . . . . . f . . .
    . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . @ . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . .
    ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
    ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
    ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
    . . . . . . . . . . . t . . . . . .`, [[1, 'freighter', 9, 4, 2], [3, 'freighter', 8, -4, 2]]),
  tail: at('A Chaser', 'It lies astern, where no card takes a hit. A swing leaves it at her side. When?', `
    c . . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . . . .
    . . . . . . . @ . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . f . .
    . . . . . . . . . . . . . . . . . . . .`, [[2, 'toll', 6, 4, 2], [3, 'freighter', 8, -4, 2]]),
  // ------------------------------------------------ a full side
  row: at('One Behind the Other', 'Two Freighters in a crack that is one ship wide. A full side goes through both, and she passes it once.', `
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
    . . . . . . . . . . t . . . . . . .`, [[1, 'freighter', 9, 4, 2], [2, 'chaser', -7, 3, 0], [3, 'freighter', 8, 4, 2]]),
  behind: at('Behind a Ridge', 'They lie behind a ridge, and no shot goes through it but a full side. Load it first, or let them come?', `
    . . . . . . . . f . . . f . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . . # # # # # # # # # # # # . .
    . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . @ . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . t . . . . . . .`, [[1, 'freighter', 9, 4, 2], [1, 'chaser', -7, 3, 0], [3, 'freighter', 9, 4, 2]]),
  breaker: at('An Icebreaker', 'She cannot crush it, and it is size 6. Which side is full when it comes?', `
    . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . i . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . @ . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . t . . . . . . .`, [[2, 'toll', 6, -4, 2], [3, 'freighter', 8, 4, 2]]),
  // ------------------------------------------------ small ships
  open: at('Open Water', 'The ice is open on both sides. No card holds here, only a Tug does. In steam any card can be one.', `
    ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
    ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ f ~ ~ ~ ~ ~ ~
    ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
    . . . . . . . . . . . . . . . . . . . .
    . . . @ . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . . . .
    ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~
    ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ f ~ ~ ~ ~ ~ ~ ~ ~ ~
    ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~`, [[2, 'toll', 6, 5, 2], [3, 'freighter', 8, -4, 2]]),
  boats: at('Five Line Boats', 'They go for a small ship before they go for her. What do you send, and which way?', `
    . . . . . . . . . . t . . . . . . . . .
    . . . . . . . t . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . . . .
    . . . @ . . . . . . . . . . . . f . . .
    . . . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . . . .
    . . . . . . . . t . . . . . . . . . . .
    . . . . . . . . . . . t . . . . . . . .`, [[2, 'toll', 6, -5, 2]]),
  line: at('Along a Chain', 'A Chain Ferry runs beside her on its line. Its hit knocks out a whole side, and a Tug takes it alone. Which bay is it for?', `
    . # # # # # # # # # # # # # # # # # # # # #
    . . . . . . . . . . . . . . . y . . . . . .
    . . . . . . . . . . . . . . . . . . . . . .
    . # # # . . # # # . . # # # . . # # # . . #
    . . . . . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . . . . . .
    . . . . . . . @ . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . t . . . . . . .`, [[2, 'freighter', 8, 4, 2]]),
  // ------------------------------------------------ under her
  pocket: at('A Dead End', 'Ridges on three sides. Whoever is in there when she comes stays in there.', `
    . . . . . . . # # # # # # # # # . . .
    . . . . . . . . . . . . . . . # . . .
    . . . . . . . . . . . . f . . # . . .
    . . . . . . . . . . . . . . . # . . .
    . . . @ . . . . . . . . . . . # . . .
    . . . . . . . . . . . . f . . # . . .
    . . . . . . . . . . . . . . . # . . .
    . . . . . . . . . . . . . . . # . . .
    . . . . . . . # # # # # # # # # . . .`, [[1, 'chaser', -7, 2, 0], [2, 'freighter', -7, -4, 0], [3, 'freighter', -7, 3, 0]]),
  ferry: at('A Ferry Line', 'A Chain Ferry runs on its line and never leaves it, and the line ends at a ridge. Where is it when she comes across?', `
    . . . . . . . . . . . # . . . . . .
    . . . . . . . . . . . Y . . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . @ . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . # # . . . . .`, [[1, 'chaser', -7, -2, 0], [2, 'freighter', 8, 4, 2], [3, 'freighter', 8, -4, 2]]),
  frozen: at('Fast in the Ice', 'A Laden Freighter lies fast in the ice. She need only come down on it, and the wheel answers one turn late. When do you put it over?', `
    . . . . . . . . . . . . . . . . . . . .
    . . . @ . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . . . . . . . . . .
    . . . . . . . . . . . # # # . . . . . .
    . . . . . . . . . . . w! . # . . . . . .
    . . . . . . . . . . . . . # . . . . . .`, [[1, 'freighter', 8, -4, 2], [2, 'freighter', 8, 4, 2], [3, 'chaser', -7, -2, 0]]),
}
export const FIGHTS = Object.entries(plain).map(([id, f]) => ({ id: `road.${id}`, ...f }))
export const FIRST = ['channel', 'old', 'tail'], TRADES = [['row', 'behind', 'breaker'], ['open', 'boats', 'line'], ['pocket', 'ferry', 'frozen']]
