// Which fights and runs are played once more, and what of them is compared. Everything comes out of the rows of the runs, so a run of the tool can go on where it was.
import { short } from './again.mjs'
import { plans, ruled } from './build.mjs'
import * as T from './tables.mjs'

const id = (r, i) => `${r.seed}.${i}`, even = (l, n) => (l.length <= n ? l : Array.from({ length: n }, (_, i) => l[Math.floor(((i + 0.5) * l.length) / n)]))
/** One of each heap in turn, so that whatever time leaves out is missing from all of them alike. */
const mixed = (heaps) => { const out = []; for (let i = 0; heaps.some((h) => i < h.length); i++) for (const h of heaps) if (i < h.length) out.push(h[i]); return out }
/** Every thing that was in at least `least` fights of the strongest player, with up to `most` of them, spread over all: { chair, thing, at: [{ r, s, i, q }] }. */
export function held(runs, B, least = 8, most = 16) {
  const heaps = []; for (const chair of [0, 1]) {
    const l = runs.filter((r) => r.player === 'strongest').flatMap((r) => T.having([r], 'strongest', chair, B.R.CAPTAIN_OF).map((h) => ({ ...h, r, i: r.stops.indexOf(h.s) }))).filter((h) => h.thing !== 'jammed')
    for (const [thing, of] of T.group(l, (h) => h.thing)) if (of.length >= least) heaps.push({ chair, thing, at: even(of, most) })
  } return heaps
}
/** The answer that is hardly ever given, and what plays it: from what was open and taken. open: the kinds that must lie open in a fight for it to be played there. */
export function others(runs, B, least = 30) {
  const out = []; for (const chair of [0, 1]) {
    const c = chair ? 'he' : 'she', m = T.opened(runs, 'strongest', chair), names = new Set([`${c}:fill`, `${c}:fire`, `${c}:nofire`, `${c}:homes`, ruled(B, 'home') ? `${c}:home` : `${c}:nohome`, ...([...m.keys()].some((k) => k.startsWith('load:')) ? [`${c}:load`, `${c}:noload`] : []), ...([...m.keys()].some((k) => k.startsWith('twice:')) ? [`${c}:twice`, `${c}:notwice`] : [])])
    for (const { key, taken } of T.always(m, least)) { const [w, card] = key.split(':'); if (w === 'card') names.add(`${c}:${taken ? 'hide' : 'lay'}:${card}`) }
    if (!chair) { names.add('she:full'); names.add('she:again') } for (const name of names) { const [, w, card] = name.split(':'), open = card ? [`card:${card}`] : w === 'homes' ? ['last:', 'empty:', 'hurt:'] : [/home$/.test(w) ? 'home:' : /load$/.test(w) ? 'load:' : /twice$/.test(w) ? 'twice:' : w === 'fill' ? 'card:torpedo' : w === 'full' ? 'full!' : w === 'again' ? 'again!' : 'fire']; out.push({ name, chair, open }) }
  } return out
}
/** What the strongest is shown and hardly ever takes, as stops that take it: the `n` that are shown most. What it hardly ever refuses is turned round by `nocard` and `nothing`. */
export const refused = (runs, n) => T.settled(T.shown(runs, 'strongest')).filter((q) => q.took / q.shown < 0.5).slice(0, n).map((q) => `take:${q.id}`)
/** All jobs after the runs. stops: names of others.mjs, and `refused:3` for the three things that are refused most. */
export function jobs(runs, B, { pairs = 16, turns = 32, forks = 30, stops = [], first = null, only = null, answers = null } = {}) {
  const best = runs.filter((r) => r.player === 'strongest'), at = best.flatMap((r) => r.stops.map((s, i) => ({ r, s, i }))), row = (s, chair) => s.rows.map((q) => (chair ? q.him : q))
  const things = held(runs, B, 8, pairs).filter((h) => !only || only.includes(`${h.chair ? 'his:' : ''}${h.thing}`)).map(({ chair, thing, at }) => at.map(({ r, s, i }) => ({ key: `${chair ? 'his' : 'hers'} ${thing} ${id(r, i)}`, do: 'again', match: s.match, [chair ? 'his' : 'without']: thing })))
  const turned = others(runs, B).filter((q) => !answers || answers.includes(q.name)).map(({ name, chair, open }) => even(at.filter(({ s }) => s.his && row(s, chair).some((q) => q?.open?.some((k) => open.some((o) => k.startsWith(o))))), turns).map(({ r, s, i }) => ({ key: `turn ${name} ${id(r, i)}`, do: 'again', match: s.match, turn: name, was: s.keys })))
  const simple = even(at.filter(({ s }) => s.his), turns).map(({ r, s, i }) => ({ key: `who simple ${id(r, i)}`, do: 'again', match: s.match, who: 'simple' })) // the simple player in the strongest one's fights: the same deck, hull and shuffles
  const runsOf = stops.flatMap((q) => (q.startsWith('refused') ? refused(runs, +(q.split(':')[1] ?? 3)) : [q])).filter((q) => (q === 'steel' ? ruled(B, q) : q !== 'lean' || plans(B, q))).map((stop) => best.slice(0, forks).map((r) => ({ key: `stop ${stop} ${r.seed}`, do: 'run', player: 'strongest', stop, seed: r.seed, book: false, was: { choices: r.choices.map(({ did }) => ({ did })), stops: r.stops.map(({ keys }) => ({ keys })) } })))
  if (first === 'hers') { const n = held(runs, B, 8, pairs).filter((h) => !h.chair).length; return [...mixed([simple, ...turned, ...runsOf]), ...mixed(things.slice(0, n)), ...mixed(things.slice(n))] }
  return first === 'turns' ? [...mixed([simple, ...turned, ...runsOf]), ...mixed(things)] : mixed([simple, ...things, ...turned, ...runsOf])
}
/** What came of them, beside what was: { wrong: name -> the errors of what broke off and is in no comparison, things: [{ chair, thing, copies, l }], turns: [{ name, l }], stops: [{ stop, l }], who: the simple player in the same fights }. */
export function came(runs, rows, B) {
  const best = new Map(runs.filter((r) => r.player === 'strongest').map((r) => [r.seed, r])), out = { things: new Map(), turns: new Map(), stops: new Map(), who: new Map(), wrong: new Map() }, push = (m, k, x) => { if (!m.has(k)) m.set(k, []); m.get(k).push(x) }
  for (const q of rows) { const [what, name, of] = q.key.split(' '); if (q.error) { push(out.wrong, `${what} ${name}`, q.error.split('\n')[0]); continue } const [seed, i] = of.split('.').map(Number), r = best.get(seed); if (!r) continue
    if (what === 'stop') { push(out.stops, name, { was: r, now: q }); continue } const s = r.stops[i]; if (!s) continue; const was = short(s)
    if (what === 'who') { push(out.who, name, { was, now: q, s }); continue } if (what === 'turn') { push(out.turns, name, { was, now: q, s }); continue } const chair = what === 'his' ? 1 : 0, n = s.told[chair][name] ?? {}, C = chair ? B.R.CAPTAIN_OF[s.case] : s.match.has
    // From his chair the acts of the two change places.
    const his = (x) => ({ ...x, acts: x.foes, foes: x.acts }); push(out.things, `${chair} ${name}`, { was: chair ? his(was) : was, now: chair ? his(q) : q, s, r, i, copies: name.startsWith('part:') ? 1 : C.deck.filter((x) => x === name).length, told: ['gives', 'saves', 'returns', 'denies'].reduce((a, k) => a + (n[k] ?? 0), 0) })
  } return out
}
