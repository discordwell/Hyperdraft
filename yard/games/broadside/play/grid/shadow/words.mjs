// The words of the game: ../names/shadow.json, with the color of each card. brief: one sentence, true by itself, for the face of the card; text: the whole rule. short: the name where there is little room.
import given from '../names/shadow.json' with { type: 'json' }
import { CARDS, PARTS, plain } from './cards.mjs'
import { RULES } from './core.mjs'
import { INK } from '../pieces/palette.js'
import { TAKEN } from '../../run/table.mjs'

const toneOf = (K) => (K.order ? INK.order : !K.ship ? INK.ordnance : K.fly ? INK.craft : INK.escort)
const foe = (id, more = {}) => { const { name, who, text, piece, falls, acts } = given.foes[id]; return { name, who, text, piece, falls, acts, ...more } }

export const NOTES = given.notes
/** Her six bays, by their number. */
export const BAYS = ['port bow', 'port middle', 'port stern', 'starboard bow', 'starboard middle', 'starboard stern']
/** { id: its upgrade } */
export const DRILLED = Object.fromEntries(Object.keys(CARDS).filter((id) => CARDS[id].of).map((id) => [CARDS[id].of, id]))
/** Where a card is laid, as the foot of it shows (../board/foot.js), and the number that goes with that. far: how many spaces it goes in a turn. */
const lies = (K) => (K.order ? { foe: ['foe', K.within], me: ['her'], wheel: ['swing'], gun: [K.side ? 'guns' : 'gun'], lanes: ['around', K.within] }[K.order] : K.mine ? ['lay', K.far] : K.torp ? ['bow'] : ['bay'])
const cards = Object.fromEntries(Object.entries(CARDS).map(([id, K]) => {
  if (id === 'jammed') return [id, { name: 'Jammed', text: 'Does nothing. At Cover you can take it out of the deck.', brief: 'Does nothing. At Cover you can take it out.', goes: 'It lies in your hand', tone: '#66708a', cost: 0 }]
  if (id === 'claw') return [id, { name: given.cards.grapple.name, text: 'From the turn after it closes, it holds the great ship it hangs on for two turns. Any hit breaks it.', brief: 'It holds the great ship it hangs on from the next turn.', goes: 'On a great ship', tone: toneOf(CARDS.grapple), pic: 'grapple', cost: 0 }] // no card: what a Grapple is while it hangs there
  if (id === 'cannon') return [id, { name: given.cards.loose.name, text: 'A gun of hers that is out as a ship. When you fire it goes off at the foe beside it, alone, and one order loads it again. A Close Gun goes off by itself and stays loaded. It is not counted among the ships that can be out. Goes 3. Hull 2.', brief: 'It goes off at the foe beside it when you fire.', goes: 'Out there', tone: INK.ordnance, pic: 'loose', cost: 0 }] // no card: what a gun is once it has gone out
  const { name, text: says, drilled, brief, beside = brief, drilledBrief, goes, short } = given.cards[plain(id)], text = says.replace('{taken}', TAKEN.steel)
  return [id, { name: K.of ? `${name}+` : name /* the owner, 2026-12-24, for every game: "cards should show if they have an upgrade or not. Little + next to the card title!" (../board/named.js) */, ...(K.of && { plain: name }), text: K.of ? drilled : text, brief: K.of ? drilledBrief : brief, goes, lies: lies(K), ...((K.ship || K.torp) && { far: K.go ?? K.run }), ...(K.order === 'gun' && { far: CARDS.cannon.go }), tone: toneOf(K), pic: plain(id), cost: K.cost, ...(short && { short: K.of ? `${short}+` : short }), ...(K.of && { was: { text, brief: beside, cost: CARDS[K.of].cost } /* what it said before it was refitted, with today's number where a number changes (the lead, 2026-12-23): ../board/weld.js */ }) }]
}))
export const WORDS = {
  title: given.title, when: ['This turn', 'Next turn', 'The turn after'], hull: 'hull', hullOne: 'hull', first: given.first, offer: given.offer, turn: given.turn, match: given.match.map((l) => l.replace('{ram}', RULES.ram).replaceAll('{cost}', RULES.ramCost)), // match: what is new against a captain
  decks: Object.fromEntries(given.decks.map((d) => [d.id, d.name])), about: Object.fromEntries(given.decks.map((d) => [d.id, d.text])),
  cards, parts: given.parts,
  /** The words of a card as her parts have it: with a Magazine a torpedo brings 2 more and turns once more, and the card says so wherever it is read. (A player by hand, 28 December 2026: with the Magazine aboard every Torpedo still said 4.) */
  tuned(w, id, parts = []) {
    const K = CARDS[id], { hits, turns } = PARTS.magazine; if (!w || !K?.torp || !parts.some((p) => (p?.id ?? p) === 'magazine')) return w
    const more = (t) => { if (!t) return t; const s = t.replace(/\b(\d+)(?= to the first thing)/, (n) => Number(n) + hits).replace(/(torpedoes of )(\d+)/, (_, a, n) => a + (Number(n) + hits)).replace(/\b([Tt])urns once\b/, (_, a) => `${a}urns twice`); return /urns twice/.test(s) || !turns || t.length > 90 ? s : `${s} Turns once toward a foe.` }
    return { ...w, text: more(w.text), brief: more(w.brief) }
  },
  /** A part where it hangs: what works on its own bay says which one that is. (The lead, 2026-12-23.) */
  hung(id, bay) { const w = this.parts[id], at = (t) => t?.replace('the bay it hangs at', `her ${BAYS[bay]} bay`); return w && { ...w, text: at(w.text), brief: at(w.brief) } },
  ships: given.ships, // the ships one can set out in, hers first: name, line (the plate on which one is chosen), text (its box in a fight)
  ground: given.ground, // ground: of each act, in a sentence
  /** How a match ends that nobody wins outright, said where it is seen: v is what `see` gives. of: the last turn. half: with so much hull left he is beaten. here: said at the wall in his hull behind which nothing need be taken, while one points at him (in the last three turns the sign on End turn says it unasked). gone: what End turn says on the last turn. alone: none of his ships is out, and he breaks at the wall (duel.mjs).
   *  soon: the sign that stands on End turn in the two before it, the turn as it would leave him, and in how many turns (../board/icons.js). A short fight has a last turn too, and no wall. One who stays has none of it: null. */
  half: (hull) => Math.floor(hull / 2), here: (turn) => (turn ? `At this line when turn ${turn} ends, he is beaten.` : 'At this line he breaks, for none of his ships is out.'), // (the lead's words, 2026-12-23, letter 42: "Down to here by turn 12 and he is beaten" was not true in turn 10)
  lasts(v) {
    if (v.left == null) return null
    const of = v.turn + v.left - 1, half = v.him ? this.half(v.him.hullMax) : 0, near = v.left > 1 && v.left <= 3, alone = !!v.him?.signs.some((q) => q.id === 'alone' && !q.turns)
    return { of, half, near: v.left <= 4, ...(v.him && { alone, here: this.here(alone ? 0 : of), beaten: `With ${half} hull or less by then he is beaten, and at once if none of his ships is out.`, when: `${v.chase == null ? '' : v.turn < v.chase ? `From turn ${v.chase} on he goes one space faster than she does. ` /* his speed is what is sure: "he comes for her" was said of one who ran for four turns more (a careful reader, 25 December 2026) */ : 'He goes one space faster than she does. '}He leaves after turn ${of}.` }), soon: (hull) => (!near ? null : !v.him ? { id: 'leaves', in: v.left, name: 'They leave', says: 'Whoever is left leaves when these turns are over, and she has won.' } : { id: hull <= half ? 'beaten' : 'leaves', in: v.left }) }
  },
  /** What the turn at the top of the page means in this fight. */
  turns(v) { const q = this.lasts(v); return !q ? `This is turn ${v.turn}.${v.him ? ' He stays until one of them is beaten.' : ''}` : v.him ? `${q.when} ${q.beaten}` : `After turn ${q.of} whoever is left leaves, and she has won.` },
  most: (n) => `One turn costs at most ${n} hull: as far as the yellow mark.`, // Bulkheads, his or hers
  gone: { won: 'He leaves, beaten', away: 'He gets away' }, // "breaks off" stood beside "breaks" and was read as the same, or as something to press (a fresh player, 2026-12-24): whoever goes leaves, whoever is destroyed breaks
  ran: (q) => (q.length === 1 ? `the ${q[0].name} leaves: you win` : 'they leave: you win'),
  rubble: given.rubble, mass: given.mass, arm: { name: 'Arm' }, reap: { name: 'Arm' } /* of a ship one has set out in */, theirMine: given.things.theirMine /* what a Minelayer leaves: a captain lays the card */, kinds: {
    her: { name: 'She', text: 'Three bays on each side, and a tube at her bow for torpedoes.' },
    ...Object.fromEntries(Object.keys(given.foes).map((id) => [id, foe(id)])),
    ...Object.fromEntries(Object.keys(CARDS).filter((id) => given.cards[id]?.piece).map((id) => [id, { name: given.cards[id].name, text: given.cards[id].text, piece: given.cards[id].piece }])),
    cannon: { name: cards.cannon.name, text: cards.cannon.text, piece: 'cannon' }, // no card, so it is not among those
    torpedo: { name: given.cards.torpedo.name, who: given.things.theirTorpedo.who, text: given.things.theirTorpedo.text, piece: 'torpedo' },
    jettison: { name: given.cards.jettison.name, text: given.cards.jettison.text }, // it strikes by itself, and no body that is out has thrown it
  },
}
