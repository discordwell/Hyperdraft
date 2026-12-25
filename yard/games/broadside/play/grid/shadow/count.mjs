// Whole fights and whole runs of the game, played by the players of ../players/, over several threads. What it found: COUNTS.md, newest first.
//   node grid/shadow/count.mjs fights [who=looks,park] [fight=channel,old] [act=1] [deck=first] [seeds=8]     what each fight costs her of 12 with this deck, how long it lasts, and how whoever is gone went
//   node grid/shadow/count.mjs values [seeds=3000] [lean=1]     what every card and every part is worth to her in a match, in hull: decks by lot, all of them weighed at once
//   node grid/shadow/count.mjs weigh of=<out of values> [by=acts]     the same from what a count has written so far; by=acts: how much more she gets done a turn
//   node grid/shadow/count.mjs hulls decks=<out of runs> [fight=] [hull=-2,0,2] [seeds=]    every captain a little lighter and heavier (tuning.mjs), against decks that runs had when they met one: the same decks and seeds for each hull
//   node grid/shadow/count.mjs wear   '[{"strips":0},{"strips":1},{"strips":1,"how":{"temper":{"plate":0.8}},"his":{"plate":0.8}}]' decks=<out of runs> [fight=] [seeds=]    how the plates of both bows go in a match, by the rule for it or by what a player holds a plate to be worth: the same decks and seeds for each {}; act 1 with the first deck, and with doors=1 with those of the runs as well. {"who":"fells"}: another player. Also {"strike":2} and {"add":2}: the same deck without its two poorest cards, or with two more; {"more":4} hull for him; {"crew":4} orders a turn for him; {"set":{"CARDS.spread.hits":3}}: a rule with another number (under); {"plus":["spread","spread"],"bolts":["magazine"]}: cards and parts more for her; {"give":{"parts":1,"refit":2,"swap":2}}: he has more in his hands (given); {"give":{"by":{"belt":{"out":["grapple"],"in":["destroyer2"]}}}}: each his own
//   node grid/shadow/count.mjs wear   '[{"plan":"side"},{"plan":"side","set":{"RULES.reach":6}}]' act=3 [fight=] [seeds=]    the finished deck of a plan (FINISHED in ../players/plans.mjs), as the rules are and with other numbers: is the plan weak, or does a run not bring it together?
//   node grid/shadow/count.mjs runs   [who=looks] [plan=any,swarm,knows] [acts=3] [seeds=8] [on=regular]     whole runs, or their first acts: how many are won, what each kind of stop costs, where the others end
//     table='{"QUIET":{"mend":{"hull":2}},"CAPTAIN":{"crew":2}}': the same with these numbers of ../../run/table.mjs. mends: what mended her, by stop. give='{"twice":{"swap":2}}': captains with more in their hands (given)
//   node grid/shadow/count.mjs cards  [who=looks] [cards=tug,mine] [fight=...] [seeds=6] [copies=2]     each card: the same fights with it and without it, how often it is laid and how often it does something
//   node grid/shadow/count.mjs pairs  [act=1] [plain=charge] [fight=...] [seeds=1] [more=4] [top=12] [refits=1: every card in its upgrade] [decks=<out of runs> [acts=2,3]: against the captains those runs met, with the deck, parts and hull they had there]     every two cards or parts together, in the middle deck of an act: ../players/pairs.mjs
//   node grid/shadow/count.mjs match  [fight=...] [he=ram,hangar] [she=plain] [far=1|2|3] [parts=] [deck=his: she has what he has] [seeds=8]     matches against a captain, both chairs played by ../players/captain.mjs: who wins, what it costs both
//   node grid/shadow/count.mjs doors  decks=<out of runs> act=2 fight=fuse2,raid [who=looks,now] [seeds=40]     any fight, small or a captain, from the states real runs had in that act: deck, parts and the hull she came with. What it costs, how often it costs nothing, how many turns took six or more
//   node grid/shadow/count.mjs wide   [fight=...] [seeds=8] [by=1,2,4]     is the search wide enough? the same fights with every step of it so many times as wide
//   node grid/shadow/count.mjs hows   '[{"care":12},{"care":24}]' [fight=...] [seeds=8]     the same fights, each {} another way to look: what turn() takes. Short: one line each, against the first
// Also: from=1 (first seed), cores=4, time=55 (seconds after which it begins no new fight and tells what it has: whole rounds only, so that everybody has played the same), add=tug,tug and less=gun (to the deck), how={"care":20} (what turn() takes), out=file (a line of JSON for each fight or run, written as it ends)
import { appendFileSync, readFileSync } from 'node:fs'
import { isMainThread } from 'node:worker_threads'
import { fileURLToPath } from 'node:url'
import * as R from './rules.mjs'
import { RULES, platesOf } from './core.mjs'
import { road } from '../../run/road.mjs'
import { dice } from '../../run/dice.mjs'
import * as TABLE from '../../run/table.mjs'
import { sailor } from '../../run/sailor.mjs'
import { G } from '../players/game.mjs'
import { player } from '../players/who.mjs'
import { answers, pool } from '../players/pool.mjs'
import { HULL } from './tuning.mjs'
import { census } from '../players/pairs.mjs'
import { M } from '../players/chairs.mjs'
import { FINISHED, FOR, PLANS, VALUES, kin, partIn } from '../players/plans.mjs'
import { TEMPERS } from '../players/tempers.mjs'
import { answer, captain, looking } from '../players/captain.mjs'

const LONG = 40 // turns after which a fight has stalled
/** What she has in the middle of an act, out of runs that were won (23 December): the decks in which pairs are tried. */
const MIDDLE = {
  2: { deck: ['corvette2', 'corvette2', 'destroyer', 'fighters2', 'fighters2', 'frigate', 'gun', 'gun', 'gun', 'lead', 'lead', 'torpedo', 'torpedo', 'torpedo'], parts: ['catapult'] },
  3: { deck: ['corvette2', 'corvette2', 'destroyer2', 'destroyer2', 'fighters2', 'fighters2', 'frigate', 'gun', 'gun', 'gun', 'lead', 'lead', 'slow', 'seal2', 'torpedo', 'torpedo', 'torpedo'], parts: ['catapult', 'rail', 'patrol'] },
}
const { CARDS, FOES, PARTS } = G, base = (id) => CARDS[id]?.of ?? id
/** Which of the ways to win a hit was: by its card or by what flew. */
const WAY = (by, ships) => (ships.has(by) ? 'ships' : by === 'torpedo' || by === 'mine' ? 'torpedoes' : CARDS[by]?.gun ? 'guns' : by === 'ram' ? 'crushed' : 'theirs')
/** A turn in words: which cards, on which side or at what, where each kind of ship was sent, the wheel, fire. Two turns with the same words did the same thing. */
function doing(s, keys) {
  const ship = new Map((s.ships ?? []).map((p) => [`s${p.id}`, p.card])), what = (id) => (id[0] === 'f' ? s.foes.find((f) => G.fid(f) === id)?.kind : id[0] === 'c' ? 'place' : id[0] === 'b' ? 'home' : 'torpedo') ?? id
  return keys.filter((k) => k !== 'end').map((k) => { const [w, a, b] = k.split(':'); return w === 'card' ? `${s.hand.find((c) => c.uid === a)?.id}${/^\d$/.test(b) ? '' : `>${what(b)}`}` : w === 'send' ? `${ship.get(a) ?? 'new'}>${what(b)}` : k }).sort().join(' ')
}
/** Of all that two turns did, the share that both did. */
const alike = (a, b) => { const x = a.split(' ').filter(Boolean), y = b.split(' ').filter(Boolean), n = x.length + y.length; let both = 0; for (const q of x) { const i = y.indexOf(q); if (i >= 0) { y.splice(i, 1); both++ } } return n ? both / (n - both) : 0 }
/** The share of turns that did what the turn before did, two thirds of it or more. (Until 23 December all of it: in acts 2 and 3 a turn has four to nine orders, and in 524 matches no turn was ever the same.) */
export const again = (l) => { let n = 0, same = 0; for (const { acts } of l) for (let i = 1; i < acts.length; i++) { n++; if (alike(acts[i], acts[i - 1]) >= 2 / 3) same++ } return n ? same / n : 0 }
/** One fight to its end: { won, left, turns, went: { crushed, ships, torpedoes, guns, ... } in the sizes of the foes that are gone, laid: { card: times }, did: { card: times }, lost: { card: times }, acts: what each turn did, in words that are the same when the turn is }. */
export function fight(s, who, how, tell = null) {
  const before = s.lights, went = {}, laid = {}, did = {}, lost = {}, acts = [], idle = new Map(), take = (o, k, n = 1) => { o[k] = (o[k] ?? 0) + n }, play = player(who, how); let ms = 0, still = 0, longest = 0, most = 0, turns = 0, first = 0, broke = null
  const econ = [] // a match, turn by turn: [her orders spent, her ships that did something, her torpedoes and mines that ran or struck, and the same three of his]: what each side got done, and most of it without an order
  const wear = { off: [0, 0], bare: [null, null], stood: [0, 0], by: [{}, {}] } // by: for hers and his, by the plates it had: [turns, turns in which it lay toward the other, what small ships brought to the bow, to a long side, to the stern]; the plates gone from her bow and from his, the turn from which it had none, and in how many turns it was hit
  const fell = [] // what each turn cost her
  const rams = [] // [turn, by whom, what it cost the other]
  const alone = [] // the last turns of a match, those that began with none of his ships out: [what each cost her, his orders in it]
  let beaten = false // he broke off after the twelfth turn with half his hull gone or more. white: so much hull he had over that half at the end
  const empty = [] // the turns in which nobody was hit, by nothing, on either side: ship, torpedo or great ship
  while (!s.over && turns < LONG) {
    const none = !!s.him && !s.him.ships.some((p) => p.card !== 'claw'); if (s.waits) s = R.step(s, 'his').state // a captain orders first
    const t = performance.now(), keys = [...play(s), 'end'], d = performance.now() - t; ms += d; longest = Math.max(longest, d); turns++; most = Math.max(most, s.ships?.length ?? 0); acts.push(doing(s, keys)); const stirred = new Set(), stood = s; let met = false; const mine = new Set((s.ships ?? []).map((p) => `s${p.id}`)), did2 = [new Set(), new Set()], ran = [new Set(), new Set()]; let spent = 0; const struck = [[], []]
    tell?.push(`${s.turn}. she has ${s.lights}; ${s.foes.map((f) => `${f.kind} ${G.sizeOf(f)}${f.aims ? '!' : ''}`).join(', ')}; ${(s.ships ?? []).map((p) => p.kind).join(', ') || 'nothing out'}\n   ${acts.at(-1) || 'nothing'}`)
    for (const key of keys) {
      const [what, a] = key.split(':'), card = what === 'card' && s.hand.find((c) => c.uid === a)?.id; if (card) take(laid, card)
      const fleet = new Set([...(s.ships ?? []), ...(s.him?.ships ?? [])].map((p) => `s${p.id}`)), kinds = new Map((s.ships ?? []).map((p) => [`s${p.id}`, p.card ?? p.kind])), size = new Map(s.foes.map((f) => [G.fid(f), FOES[f.kind].size])), hits = {}, { state, events } = R.step(s, key)
      if (s.him) { for (const p of state.ships) mine.add(`s${p.id}`); if (key !== 'end') spent = s.crew - state.orders; for (const e of events) { const by = e.t === 'work' ? e.id : e.t === 'hit' && /^s\d/.test(e.by ?? '') ? e.by : null; if (by) did2[mine.has(by) ? 0 : 1].add(by) } if (key === 'end') for (const t of s.torps) if (t.kind === 'torpedo' || !state.torps.some((q) => q.id === t.id)) ran[t.mine ? 0 : 1].add(t.id) }
      for (const p of state.ships ?? []) kinds.set(`s${p.id}`, p.card ?? p.kind)
      if (events.some((e) => e.t === 'away' && e.beaten)) beaten = true
      for (const e of events) if (e.t === 'ram') rams.push([turns, e.by, e.dmg])
      if (s.him) for (const e of events) if (e.t === 'hit' && e.side && fleet.has(e.by)) struck[e.to === 'me' ? 0 : 1].push([{ bow: 2, port: 3, starboard: 3, stern: 4 }[e.side], e.n])
      for (const e of events) {
        if (['hit', 'ram', 'work', 'taken', 'crash'].includes(e.t) || (e.t === 'gone' && e.why === 'destroyed')) met = true
        if (['go', 'shot'].includes(e.t)) stirred.add(e.id); if (tell && (e.t === 'gone' || (e.t === 'hit' && (e.dmg || e.to === 'me')))) tell.push(`     ${e.t === 'gone' ? `${size.has(e.id) ? s.foes.find((f) => G.fid(f) === e.id).kind : kinds.get(e.id) ?? 'a torpedo'}: ${e.why}` : `${e.to === 'me' ? 'she' : 'a foe'} is hit by ${e.by}: ${e.n ?? e.dmg}`}`)
        if (e.t === 'work' && kinds.has(e.id)) take(did, kinds.get(e.id))
        if (e.t === 'hit' && e.to !== 'me' && e.n) { const w = WAY(e.by, kinds); ((hits[e.to] ??= {})[w] = (hits[e.to][w] ?? 0) + e.n); if (CARDS[e.by]) take(did, e.by); else if (e.by === 'torpedo') take(did, 'torpedo') }
        if (e.t === 'gone' && size.has(e.id)) { if (e.why === 'destroyed') { const h = hits[e.id] ?? { other: 1 }, all = Object.values(h).reduce((x, y) => x + y, 0); for (const w in h) take(went, w, (size.get(e.id) * h[w]) / all); if (Object.keys(h).length > 1) take(went, 'together', 0.0001) } else take(went, e.why === 'taken' ? 'ships' : e.why, size.get(e.id)) }
        if (e.t === 'gone' && kinds.has(e.id) && ['destroyed', 'fuel'].includes(e.why)) take(lost, kinds.get(e.id))
      }
      s = state; if (s.over) break
    }
    for (const f of stood.foes) if (FOES[f.kind].go) { const k = stirred.has(G.fid(f)) ? 0 : (idle.get(f.id) ?? 0) + 1; idle.set(f.id, k); still = Math.max(still, k) }
    if (stood.him && s.him) { const lies = (q) => `${q.him.x + q.ox},${q.him.y + q.oy},${q.him.face}`, gave = stood.him.crew - stood.him.orders + did2[1].size + ran[1].size; for (const [k, held] of [['lies', lies(s) === lies(stood)], ['idle', !gave]]) { const n = held ? (idle.get(k) ?? 0) + 1 : 0; idle.set(k, n); still = Math.max(still, n) } } // the other great ship: turns running in which it stayed where it was, or in which nothing of its was done
    if (stood.him) econ.push([spent, did2[0].size, ran[0].size, stood.him.crew - stood.him.orders, did2[1].size, ran[1].size])
    if (stood.him) for (const [i, q] of [stood, stood.him].entries()) { const o = i ? stood : stood.him, [t2, o2] = M.rel(q, o.x, o.y), k = platesOf(q, 'bow'), at = (wear.by[i][k] ??= [0, 0, 0, 0, 0]); at[0]++; if (t2 > Math.abs(o2)) at[1]++; for (const [w, n] of struck[i]) at[w] += n }
    if (s.him) for (const [i, q] of [s, s.him].entries()) { const off = (q.worn ?? 0) + (s.over ? q.took?.plates ?? 0 : 0); if (off > wear.off[i]) wear.stood[i]++; wear.off[i] = off; if (wear.bare[i] === null && platesOf({ ...q, worn: off }, 'bow') === 0) wear.bare[i] = turns + 1 }
    if (s.him) { if (broke === null && s.him.lights < s.him.lightsMax) broke = turns; if (none) alone.push([stood.lights - Math.max(0, s.lights), stood.him.crew - stood.him.orders]); else alone.length = 0 }
    fell.push(stood.lights - Math.max(0, s.lights)); if (turns === 1) first = before - s.lights; if (!met) empty.push(turns)
  }
  const stands = s.over === 'won' || s.over === 'away'; if (s.him) went[s.over === 'away' ? 'away' : 'match'] = 1
  return { won: stands, away: s.over === 'away', beaten, fell, rams, white: s.him && s.him.lights - Math.floor(s.him.lightsMax / 2), empty, econ, wear: s.him && wear, his: s.him && Math.max(0, s.him.lights), stalled: !s.over, before, left: stands ? s.lights : 0, turns, went, laid, did, lost, acts, still, ms, longest, most, first, broke, alone, state: s }
}
const slim = ({ state, ...r }) => r
/** A captain with more in his hands: `parts` more, the best he lacks; his `refit` poorest cards refitted; his `swap` poorest taken out for the ships of `for`, in turn. */
const AS_HE_IS = {}, worthOf = (id) => VALUES[id] ?? VALUES[base(id)] ?? 0
function given(him, { parts = 0, refit = 0, swap = 0, for: ships = ['destroyer2', 'corvette2', 'frigate2', 'bombers2'], out: gone = [], in: come = [], has = [] }) {
  // or by name: `out` are taken from his deck, `in` come into it, `has` are parts he gets
  if (gone.length || come.length || has.length) { const deck = [...him.deck]; for (const id of gone) { const i = deck.indexOf(id); if (i < 0) throw new Error(`${him.name} has no ${id}`); deck.splice(i, 1) } return { ...him, parts: [...him.parts, ...has], deck: [...deck, ...come] } }
  const poor = [...him.deck].sort((a, b) => worthOf(a) - worthOf(b)), out = poor.slice(0, swap), rest = poor.slice(swap); let n = refit
  const lacks = Object.keys(R.ROAD.parts).filter((p) => !him.parts.includes(p)).sort((a, b) => partIn(b, him.deck) - partIn(a, him.deck)).slice(0, parts)
  return { ...him, parts: [...him.parts, ...lacks], deck: [...rest.map((id) => (n > 0 && CARDS[`${id}2`] ? (n--, `${id}2`) : id)), ...out.map((_, i) => ships[i % ships.length])] }
}

/** The rules with other numbers while f runs: {"CARDS.spread.hits":3,"PARTS.magazine.hits":2,"RULES.ram":7}. What is made for it alone (a card nobody has) is a whole {}. */
const TOLD = { CARDS, PARTS, RULES }
function under(set, f) {
  const was = []; for (const [path, v] of Object.entries(set ?? {})) { const k = path.split('.'), last = k.pop(), o = k.reduce((q, w) => q[w], TOLD); was.unshift([o, last, o[last]]); o[last] = v }
  try { return f() } finally { for (const [o, last, v] of was) if (v === undefined) delete o[last]; else o[last] = v }
}
const JOBS = {
  fight: ({ who, how, lineup, deck, parts = [], lights, of, at, act, seed }) => slim(fight(R.start(seed, lineup, 'hard', { deck, parts, lights, of, at, act }), who, how)),
  pair({ tell, ...j }) { const out = tell ? [`${tell}:`] : null, r = fight(R.start(j.seed, j.lineup, 'hard', { deck: j.deck, parts: j.parts, taken: j.taken, act: j.act, at: j.at, ...(j.had && { of: 12, lights: j.had }) }), j.who, j.how, out); return { won: r.won, cost: r.before - r.left, turns: r.turns, still: r.still, same: again([r]), acts: r.acts, tell: out?.join('\n') } },
  /** A match: she in her chair, he in his, each with a deck, a temper and so far to look. What each turn did is kept, and what he did that nobody should do. */
  match({ lineup, seed, deck, parts = [], she, he, far }) {
    let s = R.start(seed, lineup, 'hard', { deck, parts }); const acts = [], fool = {}, ms = [], had = s.lights
    while (!R.over(s) && s.turn < LONG) {
      const seat = R.veiled(R.turned(s)), t0 = performance.now(), his = captain(seat, he ?? R.see(s).him.temper, far ? looking(+far) : undefined); ms.push(performance.now() - t0); s = R.step(s, `his:${his.join(';')}`).state
      const hers = answer(R.veiled(s), she); acts.push([doing(seat, his), doing(s, hers)]); for (const k of [...hers, 'end']) if (!R.over(s)) s = R.step(s, k).state
    }
    const v = R.see(s); return { end: R.over(s) ?? 'stalled', turns: s.turn - 1, cost: had - Math.max(0, v.me.hull), his: v.him.hullMax - Math.max(0, v.him.hull), acts, fool, ms: mean(ms), longest: Math.max(...ms) }
  },
  /** One captain with this much hull against a deck a run had there, her hull whole. */
  hull({ lineup, seed, deck, parts, at, act, hull, who = 'looks', how, strips = RULES.strips, his, crew, more = 0, give, near = 1 }) { RULES.strips = strips; const was = R.CAPTAIN_OF[lineup]; if (give) R.CAPTAIN_OF[lineup] = given(was, give.by ? give.by[lineup.split('.').at(-1)] ?? {} : give); if (near !== 1) { const c = R.CAPTAIN_OF[lineup], [x, y, f] = c.at; R.CAPTAIN_OF[lineup] = { ...c, at: [Math.round(x * near), Math.round(y * near), f] } } const s = R.start(seed, lineup, 'hard', { deck, parts, of: 12, lights: 12, at, act }); R.CAPTAIN_OF[lineup] = was; s.him.lights = s.him.lightsMax = hull + more; if (crew) s.him.orders = s.him.crew = crew; if (his) s.captain = { ...s.captain, temper: { ...(TEMPERS[s.captain.temper] ?? s.captain.temper), ...his } }; return slim(fight(s, who, how)) },
  run({ who, how, plan, seed, acts = 3, lighter = 0, on = 'hard', table, give }) {
    if (give) for (const [id, g] of Object.entries(give)) { const k = `match.${id}`; R.CAPTAIN_OF[k] = given(AS_HE_IS[k] ??= R.CAPTAIN_OF[k], g) }
    if (table) for (const [k, v] of Object.entries(table)) for (const [q, n] of Object.entries(v)) if (typeof n === 'object') Object.assign(TABLE[k][q], n); else TABLE[k][q] = n // every job of a count has the same
    const mends = {}
    const W = road(R), sails = sailor(W, R, plan), stops = []; let s = W.start(seed, on)
    while (!s.end && s.act < acts) { if (s.place !== 'fight') { const { kind } = W.stopAt(s), had = s.hull, keys = sails.keys(s), to = keys.reduce((q, key) => W.step(q, key).state, s), n = to.hull - had, by = kind === 'quiet' && keys.some((k) => k.startsWith('strip:')) ? 'broken up' : { quiet: 'cover', yard: 'foundry', captain: 'crew' }[kind] ?? kind; if (n > 0) mends[by] = (mends[by] ?? 0) + n; s = to; continue } const { at, fighting, hull } = s, act = s.act + 1, { kind } = W.stopAt(s); if (lighter && s.fight.him) s.fight.him.lights = s.fight.him.lightsMax = Math.max(1, s.fight.him.lights - lighter); const f = fight(s.fight, who, how); stops.push({ act, at, kind, id: fighting, had: hull, deck: [...s.deck], parts: [...s.parts], ...slim(f) }); if (f.stalled) { return { seed, plan, end: 'stalled', stops } } s = W.stands(s, f.state, true) }
    return { seed, plan, mends, end: s.end ?? 'won', act: s.act + 1, left: s.hull, deck: s.deck, parts: s.parts, stops }
  },
}
export const pair = JOBS.pair
answers((j) => under(j.set, () => JOBS[j.job](j)))

// ------------------------------------------------ what is printed
const mean = (l) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0), pc = (a, b) => Math.round((100 * a) / (b || 1)), f1 = (n) => n.toFixed(1), cost = (r) => r.before - r.left
/** The inverse of a square of numbers, by elimination. */
const inverse = (M) => { const n = M.length, a = M.map((r, i) => [...r, ...Array.from({ length: n }, (_, k) => (i === k ? 1 : 0))]); for (let c = 0; c < n; c++) { let p = c; for (let r = c; r < n; r++) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r; [a[c], a[p]] = [a[p], a[c]]; const d = a[c][c]; for (let k = 0; k < 2 * n; k++) a[c][k] /= d; for (let r = 0; r < n; r++) if (r !== c && a[r][c]) { const q = a[r][c]; for (let k = c; k < 2 * n; k++) a[r][k] -= q * a[c][k] } } return a.map((r) => r.slice(n)) }
/** What goes together, beside what each thing is worth alone: a pair of cards of one plan (`+swarm`: how much more each is worth for every other one of them), and a part with every card it is for (`magazine+`). */
const TOGETHER = [...Object.keys(PLANS).map((p) => ({ k: `+${p}`, n: ({ deck }) => { const n = kin([p], deck); return (n * (n - 1)) / 2 } })), ...Object.keys(FOR).map((id) => ({ k: `${id}+`, n: ({ deck, parts }) => (parts.includes(id) ? kin(FOR[id], deck) : 0) }))]
/** What is left of her after a match (4 less when she is lost), laid out over the captain, every part and every card in her deck at once. A card and its refitted self share one worth, and what refitting adds is a second one, held nearer to nothing: so each learns from the other. */
const PARTIDS = [...new Set([...Object.keys(R.ROAD.parts), ...(R.ROAD.ways ?? []).filter((id) => PARTS[id])])]
function weigh(rows, all0, by) {
  const parts = all0.filter((p) => rows.some((j) => j.parts.includes(p))) // one that no match had is not told
  const of = by === 'acts' ? (j) => mean(j.econ.slice(0, 8).map((e) => e[0] + e[1] + e[2])) : (j) => j.left - (j.won ? 0 : 4)
  const cards = [...new Set(rows.flatMap((j) => j.deck.map(base)))], names = [...new Set(rows.map((j) => j.lineup)), ...parts, ...cards, ...cards.map((c) => `${c}2`), ...TOGETHER.map(({ k }) => k)], at = new Map(names.map((k, i) => [k, i])), n = names.length
  const hold = (k) => (k.includes('.') ? 0.01 : k.includes('+') ? 200 /* counted in cards and in pairs of cards, so held harder */ : at.get(k) >= n - TOGETHER.length - cards.length ? 20 : 8), A = names.map((k, i) => names.map((_, q) => (i === q ? hold(k) : 0))), y = names.map(() => 0)
  const xs = rows.map((j) => { const x = new Map([[at.get(j.lineup), 1]]), add = (k) => x.set(at.get(k), (x.get(at.get(k)) ?? 0) + 1); for (const p of j.parts) add(p); for (const c of j.deck) { add(base(c)); if (base(c) !== c) add(`${base(c)}2`) } for (const { k, n } of TOGETHER) { const q = n(j); if (q) x.set(at.get(k), q) } return { x: [...x], v: of(j) } })
  for (const { x, v } of xs) for (const [i, a] of x) { y[i] += a * v; for (const [k, b] of x) A[i][k] += a * b }
  const inv = inverse(A), beta = inv.map((q) => q.reduce((s, a, i) => s + a * y[i], 0)), left = xs.reduce((s, { x, v }) => s + (v - x.reduce((q, [i, a]) => q + a * beta[i], 0)) ** 2, 0) / rows.length
  const two = (n) => (by === 'acts' ? n.toFixed(2) : f1(n)), all = [...parts.map((k) => [k, beta[at.get(k)], k]), ...cards.map((k) => [k, beta[at.get(k)], k]), ...cards.filter((c) => CARDS[`${c}2`]).map((k) => [`${k}2`, beta[at.get(k)] + beta[at.get(`${k}2`)], k])].sort((a, b) => b[1] - a[1]), off = (k) => Math.sqrt(left * inv[at.get(k)][at.get(k)])
  console.log(`${rows.length} matches, ${pc(rows.filter((j) => j.won).length, rows.length)} of 100 won or left. What one more was worth, in ${by === 'acts' ? 'acts a turn' : 'hull a match'}, and how far off that may be:`); for (const [name, l] of [['parts', all.filter(([k]) => parts.includes(k))], ['cards', all.filter(([k]) => !parts.includes(k))]]) console.log(`${name}: ${l.map(([k, v, q]) => `${k} ${two(v)} (${two(off(q))})`).join(', ')}`)
  console.log(`together, for every other card of the plan and for every card a part is for: ${TOGETHER.map(({ k }) => `${k} ${beta[at.get(k)].toFixed(3)} (${off(k).toFixed(3)})`).join(', ')}`)
  console.log(`captains, with the mean deck: ${names.filter((k) => k.includes('.')).map((id) => { const l = rows.filter((j) => j.lineup === id); return `${id.replace('match.', '')} costs ${f1(mean(l.map(cost)))}, lost ${pc(l.filter((j) => !j.won).length, l.length)}` }).join('; ')}`)
  console.log(JSON.stringify(Object.fromEntries([...all.map(([k, v]) => [k, +v.toFixed(2)]), ...TOGETHER.map(({ k }) => [k, +beta[at.get(k)].toFixed(3)])])))
}
const added = (l, k) => { const o = {}; for (const r of l) for (const q in r[k]) o[q] = (o[q] ?? 0) + r[k][q]; return o }
/** By which way most of what is gone went, in every won fight: the way a fight was won. */
const ways = (l) => { const o = {}; for (const r of l) if (r.won) { const w = Object.entries(r.went).filter(([k]) => k !== 'together').sort((a, b) => b[1] - a[1])[0]; if (w) o[w[0]] = (o[w[0]] ?? 0) + 1 } const n = Object.values(o).reduce((a, b) => a + b, 0); return Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${pc(v, n)}`).join(', ') }
const row = (l) => `costs ${f1(mean(l.map(cost))).padStart(4)}, lost ${String(pc(l.filter((r) => !r.won).length, l.length)).padStart(3)}, ${f1(mean(l.map((r) => r.turns)))} turns, first turn ${f1(mean(l.map((r) => r.first)))}${l.some((r) => r.stalled) ? `, ${l.filter((r) => r.stalled).length} never end` : ''}; won by ${ways(l)}; ${pc(again(l), 1)} of 100 turns like the one before`

if (isMainThread && process.argv[1] === fileURLToPath(import.meta.url)) {
  const [what, ...words] = process.argv.slice(2), hows = words.filter((q) => q[0] === '[').map((q) => JSON.parse(q))[0], rest = words.filter((q) => q[0] !== '['), o = { who: 'looks', seeds: what === 'cards' ? 6 : 8, time: 55, from: 1, cores: 4, copies: 2, plan: 'any', by: '1,2,4', ...Object.fromEntries(rest.map((q) => [q.slice(0, q.indexOf('=')), q.slice(q.indexOf('=') + 1)])) }, list = (q) => (q ?? '').split(',').filter(Boolean), how = o.how ? JSON.parse(o.how) : {}
  const all = R.ROAD.lineups.map((l) => l.id), wants = list(o.fight), of = (act) => Object.values(R.ROAD.acts[Math.min(act, R.ROAD.acts.length) - 1])
  const fights = wants.length ? all.filter((id) => wants.some((w) => (w.includes('.') ? id === w : id.endsWith(`.${w}`)))) : [...new Set(of(+(o.act ?? 1)).flat(9).map((q) => q.id ?? q))]
  if (!fights.length && what !== 'match') { console.log(`no fight ${wants.join(', ')}: ${all.map((id) => id.replace('road.', '')).join(', ')}`); process.exit(1) }
  let first = [...(R.DECKS[o.deck ?? 'first'] ?? Object.values(R.DECKS)[0])]; for (const id of list(o.less)) first.splice(first.indexOf(id), 1); first.push(...list(o.add))
  const seeds = Array.from({ length: +o.seeds }, (_, i) => +o.from + i), t0 = Date.now()
  /** Plays them, `round` jobs at a time belonging together: what is not whole when the time is up is left out of jobs and answers alike. */
  const go = async (jobs, round) => {
    const out = await pool(fileURLToPath(import.meta.url), jobs, +o.cores, (r, j) => { if (o.out) appendFileSync(o.out, `${JSON.stringify({ ...j, ...r })}\n`) }, t0 + 1000 * o.time), all = jobs.length, i = [...jobs.keys()].find((k) => !out[k]) ?? all, whole = i - (i % round)
    jobs.length = out.length = whole; const each = out.flatMap((r) => r.stops ?? [r]); console.log(`(${whole} of ${all} in ${Math.round((Date.now() - t0) / 1000)} s; a turn ${Math.round(mean(each.map((r) => r.ms / r.turns)))} ms, the longest ${Math.round(Math.max(0, ...each.map((r) => r.longest)))})`); return out
  }
  if (what === 'fights' || what === 'wide') {
    const whos = what === 'wide' ? list(o.by).map((w) => ({ who: o.who, how: { ...how, wide: +w }, name: `${w} wide` })) : list(o.who).map((who) => ({ who, how, name: who })), jobs = seeds.flatMap((seed) => fights.flatMap((lineup) => whos.map(({ who, how }, w) => ({ job: 'fight', who, how, lineup, deck: first, seed, w })))), out = await go(jobs, whos.length * fights.length)
    const pick = (f) => out.filter((_, i) => f(jobs[i])); console.log(`${first.length} cards: ${first.join(' ')}`)
    for (const id of fights.length > 1 ? [...fights, null] : fights) for (const [w, { name }] of whos.entries()) console.log(`${(id ?? 'ALL').replace('road.', '').padEnd(12)} ${name.padEnd(8)} ${row(pick((j) => j.w === w && (!id || j.lineup === id)))}`)
    for (const [w, { name }] of whos.entries()) { const l = pick((j) => j.w === w), say = (k) => Object.entries(added(l, k)).sort((a, b) => b[1] - a[1]).map(([c, n]) => `${c} ${f1(n / l.length)}`).join(', '); console.log(`${name}: laid a fight: ${say('laid')}\n  did something: ${say('did')}\n  ships lost: ${say('lost')}`) }
  } else if (what === 'hows') {
    const jobs = seeds.flatMap((seed) => fights.flatMap((lineup) => hows.map((h, w) => ({ job: 'fight', who: o.who, how: h, lineup, deck: first, seed, w })))), out = await go(jobs, hows.length), of = (w) => out.filter((_, i) => jobs[i].w === w), base = of(0)
    for (const [w, h] of hows.entries()) { const l = of(w), d = l.map((r, i) => cost(base[i]) - cost(r)), m = mean(d); console.log(`${JSON.stringify(h).padEnd(30)} ${w ? `saves ${f1(m).padStart(4)} (${f1(Math.sqrt(mean(d.map((x) => (x - m) ** 2)) / d.length))} either way)` : `${l.length} fights`.padEnd(28)}, ${row(l)}, ${Math.round(mean(l.map((r) => r.ms / r.turns)))} ms a turn`) }
  } else if (what === 'runs') {
    const plans = list(o.plan).map((p) => (/^\d$/.test(p) ? +p : p)), jobs = seeds.flatMap((seed) => list(o.who).flatMap((who) => plans.map((plan) => ({ job: 'run', who, how, plan, seed, acts: +(o.acts ?? 3), lighter: +(o.lighter ?? 0), on: o.on, table: o.table && JSON.parse(o.table), give: o.give && JSON.parse(o.give), set: o.set && JSON.parse(o.set) })))), out = await go(jobs, list(o.who).length * plans.length)
    for (const who of list(o.who)) {
      const mine = out.filter((_, i) => jobs[i].who === who), stops = mine.flatMap((r) => r.stops), kinds = [...new Set(stops.map((q) => q.kind))]
      console.log(`${who}: ${pc(mine.filter((r) => r.end === 'won').length, mine.length)} of 100 won, ${mine.length} runs; by plan ${plans.map((p) => { const l = mine.filter((r) => r.plan === p); return `${p} ${pc(l.filter((r) => r.end === 'won').length, l.length)}` }).join(', ')}`)
      for (const k of kinds) console.log(`  ${k.padEnd(6)} ${f1(stops.filter((q) => q.kind === k).length / mine.length)} a run, ${row(stops.filter((q) => q.kind === k))}`)
      const at = [...new Set(stops.map((q) => q.act * 100 + q.at))].sort((a, b) => a - b); console.log(`  when a fight begins she has: ${at.map((a) => `${Math.floor(a / 100)}.${a % 100}: ${f1(mean(stops.filter((q) => q.act * 100 + q.at === a).map((q) => q.had)))}`).join('  ')}\n  lost there, of 100 runs: ${at.map((a) => `${Math.floor(a / 100)}.${a % 100}: ${pc(stops.filter((q) => q.act * 100 + q.at === a && !q.won).length, mine.length)}`).join('  ')}`)
      for (const id of [...new Set(stops.map((q) => q.id))].sort()) { const l = stops.filter((q) => q.id === id); console.log(`    ${id.replace('road.', '').padEnd(12)} ${String(l.length).padStart(3)} times, ${row(l)}`) }
    }
  } else if (what === 'cards') {
    const cards = list(o.cards).length ? list(o.cards) : Object.keys(R.ROAD.cards), jobs = seeds.flatMap((seed) => fights.flatMap((lineup) => [null, ...cards].map((c) => ({ job: 'fight', who: o.who, how, lineup, deck: c ? [...first, ...Array(+o.copies).fill(c)] : first, c, seed })))), out = await go(jobs, cards.length + 1), of = (c) => out.filter((_, i) => jobs[i].c === c), none = of(null)
    console.log(`Without any: ${row(none)}`)
    for (const { c, d, e, l } of cards.map((c) => { const l = of(c), d = l.map((r, i) => cost(none[i]) - cost(r)), m = mean(d); return { c, l, d: m, e: Math.sqrt(mean(d.map((x) => (x - m) ** 2)) / d.length) } }).sort((a, b) => b.d - a.d)) console.log(`${c.padEnd(11)} saves ${f1(d).padStart(5)} of 12 (${f1(e)} either way), laid ${f1(mean(l.map((r) => r.laid[c] ?? 0)))} times, did something ${f1(mean(l.map((r) => r.did[c] ?? 0)))} times, never in ${pc(l.filter((r) => !r.laid[c]).length, l.length)} of 100 fights`)
  } else if (what === 'values') {
    // Every match with another deck by lot, so that each one tells something of every card and part in it: what is left of her (4 less when she is lost), laid out over all of them at once.
    const ids = Object.keys(R.ROAD.cards), parts = PARTIDS, start = ['gun', 'gun', 'gun', 'torpedo', 'torpedo', 'torpedo', 'corvette', 'corvette', 'fighters', 'fighters', 'tug', 'boat']
    const captains = R.ROAD.acts.flatMap((a, act) => [...a.captains, ...a.end].map((id) => ({ id, act }))), jobs = seeds.map((seed) => {
      const die = dice(seed, 'values'), { id, act } = die.of(captains), part = (n) => { const at = ids[Math.floor(die() * ids.length)]; return die() < n ? (R.ROAD.refitted ?? R.ROAD.drilled)[at] ?? at : at }
      const plans = Object.keys(PLANS), plan = o.lean && die() < 0.85 ? die.of(plans) : null, near = plan && Object.keys(PLANS[plan].cards).filter((c) => ids.includes(c)), much = 0.3 + 0.7 * die(), one = () => { const c = part(0.5); if (!plan || die() >= much) return c; const q = near[Math.floor(die() * near.length)]; return die() < 0.5 ? (R.ROAD.refitted ?? R.ROAD.drilled)[q] ?? q : q } // lean=1: most decks go some way toward one plan, so that it is seen what goes together
      return { job: 'hull', lineup: id, act, at: 5, seed, hull: HULL[id.split('.').at(-1)], deck: [...start.filter(() => die() < 0.6), ...Array.from({ length: o.lean ? 6 + Math.floor(die() * 9) : 10 }, o.lean ? one : () => part(0.5))], parts: parts.filter(() => die() < (o.lean ? 0.3 /* four or five, as a run gives */ : 0.5)) }
    }), out = await go(jobs, 1)
    weigh(jobs.map((j, i) => ({ ...j, ...out[i] })), parts)
  } else if (what === 'weigh') { weigh(readFileSync(o.of, 'utf8').trim().split('\n').map((l) => JSON.parse(l)), PARTIDS, o.by)
  } else if (what === 'doors') {
    const act = +(o.act ?? 2), stood = readFileSync(o.decks, 'utf8').trim().split('\n').flatMap((l) => JSON.parse(l).stops).filter((q) => q.act === act), ends = R.ROAD.acts[act - 1].end, near = (id) => { const l = stood.filter((q) => (q.kind === 'end') === ends.includes(id)); return l.length ? l : stood }
    const whos = list(o.who), jobs = seeds.flatMap((seed) => fights.flatMap((lineup) => { const l = near(lineup), q = l[(seed * 7919) % l.length]; return whos.map((who) => ({ job: 'fight', who, how, lineup, seed, deck: q.deck, parts: q.parts, at: q.at, act: act - 1, of: 12, lights: q.had })) })), out = await go(jobs, whos.length * fights.length); console.log(`act ${act}, from ${stood.length} states of real runs`)
    for (const id of fights) for (const who of whos) { const l = out.filter((_, i) => jobs[i].lineup === id && jobs[i].who === who), c = l.map(cost), m = mean(c), turns = l.flatMap((r) => r.fell); console.log(`${id.replace(/^(road|match)\./, '').padEnd(13)} ${who.padEnd(6)} ${String(l.length).padStart(3)} times, costs ${f1(m).padStart(4)} (${f1((1.96 * Math.sqrt(mean(c.map((x) => (x - m) ** 2)))) / Math.sqrt(l.length))}), nothing in ${String(pc(c.filter((x) => x <= 0).length, l.length)).padStart(3)}, lost ${String(pc(l.filter((r) => !r.won).length, l.length)).padStart(3)} of 100, ${f1(mean(l.map((r) => r.turns)))} turns, first turn ${f1(mean(l.map((r) => r.first)))}; turns of 6 or more ${turns.filter((x) => x >= 6).length}, of 8 or more ${turns.filter((x) => x >= 8).length}; won by ${ways(l)}`) }
  } else if (what === 'hulls') {
    const stood = readFileSync(o.decks, 'utf8').trim().split('\n').flatMap((l) => JSON.parse(l).stops).filter((q) => q.kind !== 'fight' && Array.isArray(q.deck)), by = list(o.hull ?? '-2,0,2'), jobs = []
    for (const [a, F] of R.ROAD.acts.entries()) for (const lineup of [...F.captains, ...F.end].filter((id) => !wants.length || wants.some((w) => id.endsWith(`.${w}`)))) { const end = F.end.includes(lineup), l = stood.filter((q) => q.act === a + 1 && (q.kind === 'end') === end), all = l.length ? l : stood.filter((q) => q.act === a + 1); for (const seed of seeds) { const q = all[(seed * 7919) % all.length]; if (q) for (const h of by) jobs.push({ job: 'hull', lineup, seed, deck: q.deck, parts: q.parts, at: q.at, act: a, hull: Math.max(1, HULL[lineup.split('.').at(-1)] + +h) }) } }
    jobs.sort((a, b) => a.seed - b.seed); const out = await go(jobs, by.length)
    for (const id of new Set(jobs.map((j) => j.lineup))) console.log(`${id.replace('match.', '').padEnd(12)}${by.map((_, k) => { const at = [...new Set(jobs.filter((j) => j.lineup === id).map((j) => j.hull))][k], l = out.filter((_, i) => jobs[i].lineup === id && jobs[i].hull === at); return ` | hull ${String(at).padStart(2)}: costs ${f1(mean(l.map(cost))).padStart(4)}, lost ${String(pc(l.filter((r) => !r.won).length, l.length)).padStart(3)}, away ${String(pc(l.filter((r) => r.away).length, l.length)).padStart(3)}, ${f1(mean(l.map((r) => r.turns)))} turns` }).join('')} (${out.filter((_, i) => jobs[i].lineup === id).length / by.length} each)`)
  } else if (what === 'wear') {
    const stood = o.decks ? readFileSync(o.decks, 'utf8').trim().split('\n').flatMap((l) => JSON.parse(l).stops).filter((q) => q.kind !== 'fight' && Array.isArray(q.deck)) : [], jobs = []
    const all = o.give && { by: JSON.parse(o.give) }
    /** The same deck with so many of its poorest cards struck off, or with so many more in it, each the best of three by lot, as a stop offers them. */
    const v = (id) => VALUES[id] ?? VALUES[base(id)] ?? 0, other = (deck, { strike = 0, add = 0 }, seed) => { const l = [...deck].sort((x, y) => v(y) - v(x)).slice(0, deck.length - strike), die = dice(seed, 'offer'), ids = Object.keys(R.ROAD.cards); for (let i = 0; i < add; i++) l.push([0, 1, 2].map(() => die.of(ids)).sort((x, y) => v(y) - v(x))[0]); return l }
    for (const [a, F] of R.ROAD.acts.entries()) for (const lineup of [...F.captains, ...F.end].filter((id) => (wants.length ? wants.some((w) => id.endsWith(`.${w}`)) : a === +(o.act ?? 1) - 1))) for (const seed of seeds) { const l = stood.filter((q) => q.act === a + 1 && (q.kind === 'end') === F.end.includes(lineup)), q = !o.decks && hows.every((h) => h.plan) ? { deck: [], parts: [], at: 5 } : a || o.doors ? l[(seed * 7919) % l.length] : { deck: first, parts: [], at: 3 }; if (q) for (const [w, h] of hows.entries()) jobs.push({ job: 'hull', lineup, seed, deck: [...other(q.deck, h, seed), ...(h.plus ?? [])], parts: [...new Set([...q.parts, ...(h.bolts ?? [])])], at: q.at, act: a, hull: HULL[lineup.split('.').at(-1)], w, give: all, ...FINISHED[h.plan], ...h }) }
    jobs.sort((a, b) => a.seed - b.seed); const out = await go(jobs, hows.length), of = (w, id) => out.filter((_, i) => jobs[i].w === w && (!id || jobs[i].lineup === id)), bare = (l, i) => { const t = l.map((r) => r.wear.bare[i]).filter((n) => n !== null); return `${pc(t.length, l.length)}${t.length ? ` (turn ${f1(mean(t))})` : ''}` }
    const say = (l, base) => { const d = l.map((r, i) => cost(r) - cost(base[i])), m = mean(d); return `costs ${f1(mean(l.map(cost))).padStart(4)}${l === base ? '' : ` (${m < 0 ? '' : '+'}${f1(m)}, ${f1(Math.sqrt(mean(d.map((x) => (x - m) ** 2)) / d.length))} either way)`}, lost ${pc(l.filter((r) => !r.won).length, l.length)}, away ${pc(l.filter((r) => r.away).length, l.length)}, ${f1(mean(l.map((r) => r.turns)))} turns, his hull left ${f1(mean(l.map((r) => r.his)))}; his hull falls first in turn ${f1(mean(l.map((r) => r.broke ?? r.turns)))}, later than six in ${pc(l.filter((r) => (r.broke ?? 99) > 6).length, l.length)}, alone for the last ${f1(mean(l.map((r) => r.alone.length)))}${((a) => a.length ? ` (in ${pc(l.filter((r) => r.alone.length).length, l.length)} of 100 matches; of these turns she lost hull in ${pc(a.filter(([n]) => n > 0).length, a.length)}, he gave no order in ${pc(a.filter(([, n]) => !n).length, a.length)})` : '')(l.flatMap((r) => r.alone))}; plates off hers ${f1(mean(l.map((r) => r.wear.off[0])))}, his ${f1(mean(l.map((r) => r.wear.off[1])))}; bare hers ${bare(l, 0)}, his ${bare(l, 1)}` }
    for (const id of [null, ...new Set(jobs.map((j) => j.lineup))]) for (const [w, h] of hows.entries()) { const l = of(w, id); console.log(`${(id ?? `ALL ${l.length}`).replace('match.', '').padEnd(12)} ${JSON.stringify(h)} ${say(l, w ? of(0, id) : l)}`) }
  } else if (what === 'match') {
    const matches = Object.keys(R.CAPTAIN_OF), fights = wants.length ? matches.filter((id) => wants.some((w) => id === w || id.endsWith(`.${w}`))) : matches.slice(0, 1), tempers = list(o.he).length ? list(o.he) : [undefined], jobs = seeds.flatMap((seed) => fights.flatMap((lineup) => tempers.map((he, k) => ({ job: 'match', lineup, seed, deck: o.deck === 'his' ? R.CAPTAIN_OF[lineup].deck : first, parts: o.deck === 'his' ? R.CAPTAIN_OF[lineup].parts : list(o.parts), she: o.she, he, far: o.far, k })))), out = await pool(fileURLToPath(import.meta.url), jobs, +o.cores, null, t0 + 1000 * o.time), done = jobs.map((j, i) => ({ j, r: out[i] })).filter((q) => q.r)
    const say = (name, l) => { const n = l.length, of = (e) => pc(l.filter(({ r }) => r.end === e).length, n); console.log(`${name.padEnd(22)} ${String(n).padStart(3)} matches: she wins ${String(of('won')).padStart(3)}, he ${String(of('lost')).padStart(3)}, away ${String(of('away')).padStart(3)}${of('stalled') ? `, never ends ${of('stalled')}` : ''}; costs her ${f1(mean(l.map(({ r }) => r.cost)))} and him ${f1(mean(l.map(({ r }) => r.his)))}; ${f1(mean(l.map(({ r }) => r.turns)))} turns; he thinks ${Math.round(mean(l.map(({ r }) => r.ms)))} ms, at most ${Math.round(Math.max(0, ...l.map(({ r }) => r.longest)))}`) }
    for (const id of fights) for (const [k, he] of tempers.entries()) say(`${id.replace('match.', '')} ${he ?? ''}`, done.filter(({ j }) => j.lineup === id && j.k === k)); if (fights.length * tempers.length > 1) say('ALL', done)
  } else if (what === 'pairs') {
    const act = +(o.act ?? 1), middle = MIDDLE[act]?.deck ?? first, has = MIDDLE[act]?.parts ?? [], plain = o.plain ?? first[0], things = [...Object.keys(R.ROAD.cards).map((id) => ({ id: o.refits && CARDS[`${id}2`] ? `${id}2` : id, what: 'card' })), ...Object.keys(R.ROAD.parts).map((id) => ({ id, what: 'part' }))].filter((q) => !o.cards || list(o.cards).includes(q.id)), part = (id) => things.find((q) => q.id === id)?.what === 'part'
    const runs = o.decks ? readFileSync(o.decks, 'utf8').trim().split('\n').flatMap((l) => JSON.parse(l).stops).filter((q) => q.kind !== 'fight' && Array.isArray(q.deck) && R.CAPTAIN_OF[q.id]) : null // with decks= the fights are acts, and a seed says which match of that act out of a run it is: his captain, her deck, parts and hull as they were there
    const job = (a, b, lineup, seed) => { const two = [a ?? plain, b ?? plain], taken = two.map((id) => (part(id) ? plain : id)), l = runs?.filter((q) => q.act === +lineup), q = l ? l[(seed * 7919) % l.length] : { id: lineup, deck: middle, parts: has }; return { job: 'pair', who: o.who, how, lineup: q.id, act, deck: [...q.deck, ...taken], taken, parts: [...new Set([...q.parts, ...two.filter(part)])], had: q.had, seed } }
    await census({ things, job, play: (jobs) => pool(fileURLToPath(import.meta.url), jobs, +o.cores) }, { fights: runs ? list(o.acts ?? '2,3') : wants.length ? fights : fights.slice(0, 4), seeds: +(rest.some((q) => q.startsWith('seeds')) ? o.seeds : 1), more: +(o.more ?? 4), top: +(o.top ?? 12) }); console.log(`(${Math.round((Date.now() - t0) / 1000)} s)`)
  } else console.log('fights, runs, cards, pairs or wide: see the first lines of this file')
}
