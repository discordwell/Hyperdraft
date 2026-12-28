// The pages of a run (../../run/road.mjs) round the fights of this table: the map, the stops, and the way from one to the next. table.js has one hook for it, `makeRoad`, and plays the fights.
// The sheet lies over the whole table while she is not fighting. Above is the map, from the left to the end of the act on the right: space, the ways through it, the captains and she herself are chart.js, on the board's own stage, and the marks lie over it here.
// Below, where the cards of a fight lie, is what this stop has, and where End turn stands is the one button that goes on.
// Every number and every price is read from the rules. The page says names, rules, costs and what one gets, and nothing else (own.md: no line whose only work is to sound). What everything is called is in names.md, and nothing is at sea; the code still says chart, yard, quiet, watch and sail. Saved at every step, in the browser.
// table.host: who holds the run when this page stands in the shell (../../../client/play.tsx). Then it is asked for every step and no run is written down here.
import { road } from '../../run/road.mjs'
import { ACTS, CAPTAIN, END, FIGHT, QUIET, REGULAR, SIGNALS, STOPS, TAKEN, TURNED, WRECK, YARD } from '../../run/table.mjs'
import { backs, undone, undoNames } from '../../run/undo.mjs'
import { INK, tokens } from '../pieces/palette.js'
import { after, lays } from './after.js'
import { brief, cardFace, counted, hisOwn } from './card.js'
import { gains, minus, plus, share } from './gains.js'
import { foot } from './foot.js'
import { corner } from './corner.js'
import { icon, told as signed } from './icons.js'
import { bodyOf, hung, plate, plates, said, stand } from './hangs.js'
import { cards, page, tile, trims } from './list.js'
import { WELD } from './weld.js'
import { SWINGS } from './alongside.js'
import { TAKES } from './there.js'
import { chart as space, OPENS, RISES, STANDS } from './chart.js'
import { mark, berth, starter } from './marks.js'
import { named as plussed, takesBack } from './named.js'
import { take } from './take.js'
import { notches, ship as cutOpen } from './frame.js'
import { larger, sheet as put } from './letters.js'
import { owns } from './worst.js'
import CSS from './road.css?inline'

/** What a finger hits is larger than what one sees, where there is no room for more: 44 high. (The lead, 2026-12-23.) */
const HIT = '<i class="hit"></i>', esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const times = (list, one) => list.filter((q) => q === one).length
const HOLD = 500, SAILS = 1.5, INTO = 2, MEETS = 1.8, OUT = 1.2, calm = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches // milliseconds a finger is held on a part before it is seen on her; seconds she takes to the next stop, into a fight, where the eye comes down on her, and to somebody who comes before her then (entrance.js); seconds the eye draws back from her after one

/** table: what mountTable gives. toy, words: the toy's. begin(fight): the table plays it. */
export function makeRoad(table, toy, words) {
  const { host } = table
  const R = road(toy), T = toy.ROAD, KEY = `broadside.run.${words.title ?? ''}`, { root } = table, phone = root.classList.contains('phone')
  put(tokens().replace(':root', ':is(.road,.ends,.spreads)') + CSS)
  const hit = phone ? HIT : '', sheet = document.createElement('div'); sheet.className = 'road'; sheet.hidden = true; root.append(sheet)
  let s = null, on = false, begins = false, shut = false /* a saved run could not be opened */, over = null /* what the pointer is on: 'at.lane' */, view = null /* a page over the chart: 'deck' */, sailing = null, draws = false /* the act begins: the eye has still to draw back from her */, fought = false /* a fight is still on the stage, and the map comes out of it */, side = 'stop' /* on a phone: the stop, or the chart */

  // ------------------------------------------------ kept in the browser
  /** The ship of the run that was lost last: The Other One may have her deck and her parts in the next. (Hosted, the shell keeps it: ../../../client/engine.ts, profiles.) */
  const LOST = `${KEY}.lost`, wreck = () => { try { const q = JSON.parse(localStorage.getItem(LOST)); return Array.isArray(q?.deck) && Array.isArray(q.parts) ? q : null } catch { return null } }
  /** Whether two states say the same: what was read from the store has its fields in another order. (Played by hand, 2026-12-23: every order of the match was thrown away when the page was opened a second time.) */
  const alike = (...two) => { const [a, b] = two.map((q) => JSON.stringify(q, (_, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, v[k]])) : v))); return a === b }
  let past = [] /* alone: every choice at this stop that Undo can take back, { s, key, then }, the latest last. In the shell the shell has them */; const since = () => (past.at(-1)?.then === s ? past : [])
  /** The same out of the store: the keys stepped again from where they began, and none of them where that does not come to what stands there now. */
  const rebuilt = ({ base, keys } = {}) => { if (!base || !keys?.length) return []; try { let q = base; const all = keys.map((key) => ({ s: q, key, then: q = R.step(q, key).state })); if (!alike(q, s)) return []; all.at(-1).then = s; return all } catch { return [] } }
  const keep = () => { if (!host) try { const all = since(); localStorage.setItem(KEY, JSON.stringify({ s, on, ...(all.length && { past: { base: all[0].s, keys: all.map((q) => q.key) } }) })); if (s?.end === 'lost') localStorage.setItem(LOST, JSON.stringify({ deck: s.deck, parts: s.parts })) } catch {} }
  const held = () => { s = host.run(); on = true; draws = s.at === 0 && !Object.keys(s.want).length }; if (host) held()
  else try { const was = JSON.parse(localStorage.getItem(KEY)); if (was?.s) { s = R.migrate(was.s); shut = !s; on = !!s && !!was.on && !s.end; if (s) past = rebuilt(was.past) } } catch {}

  /** What each captain has cost her when they met last, in any run on this machine: { id: { cost, beaten } }. */
  const MET = `${KEY}.met`; let costs = null
  const met = () => { if (!costs) try { costs = JSON.parse(localStorage.getItem(MET)) ?? {} } catch { costs = {} } return { ...costs, ...Object.fromEntries((s?.log ?? []).filter((q) => q.id && q.kind !== 'fight').map((q) => [q.id, { cost: Math.max(0, q.before - q.left), beaten: !q.left }])) } }
  const trial = !!host?.trial?.() /* one boss opened by itself: what this browser remembers of the player's own runs stays as it is */, meets = () => { costs = met(); if (!trial) try { localStorage.setItem(MET, JSON.stringify(costs)) } catch {} }

  // ------------------------------------------------ words
  /** The words of a card. parts: of whoever has it, for with some a ship goes further. */
  const card = (id, { parts } = s ?? { parts: [] }) => { const w = words.tuned?.(words.cards?.[id], id, parts) ?? words.cards?.[id]; return w ? (w.far && R.isShip(id) ? { ...w, far: toy.goesOf({ parts }, id) } : w) : { name: id, text: '' } }, part = (id, bay = null) => (bay !== null && words.hung?.(id, bay)) || (words.parts?.[id] ?? words.cards?.[id] ?? { name: id, text: '' }), fight = (id) => { const l = R.lineup(id); return { name: l.name, about: (s?.hard === 'hard' && l.hard || l).about ?? '' } }
  const plainOf = Object.fromEntries(Object.entries(R.REFITTED).map(([a, b]) => [b, a]))
  const actOf = (n) => `Act ${n + 1}, ${ACTS[n].name}`
  const partFace = (id, bay) => cardFace(id, { tone: 'var(--bay)', lies: ['part'], ...part(id, bay) }, { cls: ' part' }) // bay: where it hangs, if that is known by now
  /** A captain as he is in this run: the last one has what she left lying, and more of it with every stop, or the ship she lost last. */
  const who = (id) => R.captain(id, s.left, s.lost), last = () => ({ kind: 'end', id: R.holds(s, ACTS.length - 1), last: 1 })
  /** What a stop of the map is, by the key it has there. */
  const stopOn = (key) => (key === 'last' ? last() : R.stopAt(s, ...key.split('.').map(Number)))
  /** Whoever holds the end of the act she is in. */
  const endName = (q) => who(q.chart.end).name
  const nameOf = (q) => ({ fight: () => `the fight, ${T.trades[q.trade].toLowerCase()}`, captain: () => who(q.id).name, signal: () => 'the signal', wreck: () => 'the wreck', quiet: () => 'cover', yard: () => 'the foundry' })[q.kind]().replaceAll(' ', '\u00a0').replace('\u00a0', ' ')

  let later = {} // of: a state of the run, as: what she is when she leaves this stop with what is chosen now. What lies ahead of her on the map is for her as she is then: a part that is taken here lies in no wreck there
  const hence = () => (later.of === s ? later.as : (later = { of: s, as: s.place === 'stop' ? R.see(s).then : s }).as)
  const G = gains({ card, part, kinds: words.kinds, of: (id) => T.cards[id], plain: (id) => plainOf[id], better: R.refitted, trades: T.trades })
  /** What it costs to turn her off her way: her swing stands before it, for the number alone was read as the price of what lies there (a fresh player, 2026-12-24: "I had read Wreck -2 as the card's whole price"). */
  const turned = (o, swings = true) => `<span class="turned">${swings ? icon('swing', null, o) : ''}${icon('hull', minus(TURNED.hull), { harm: true, ...o })}</span>`
  /** Where not all of her can be mended: how much of what she lacks. */
  const sparse = (at = s.at) => ((q) => (q < 1 ? icon('mend', `max\u00a0${share(q)}`, { name: 'At most', says: 'So near to him no more than half of the hull she lacks can be mended.' }) : ''))(R.mends(s, at))
  /** What a stop has and what is to be had there: who is there, with his sentence while he is pointed at; what he has; and behind the line what is to be had, where a slash stands between things of which she takes one, or none. All of it signs, numbers and pictures (gains.js). */
  function gives(q, at) {
    const hard = s.hard === 'hard', box = (cls, ...html) => `<div class="tp-${cls}">${html.filter(Boolean).join('')}</div>`, name = (t, signs = '', line = '') => box('who', `<h3>${t}</h3>`, signs && `<p>${signs}</p>`, line && `<p class="line">${esc(line)}</p>`), pair = (...html) => `<span class="pair">${html.join('')}</span>`, or = (...all) => pair(all.filter(Boolean).join('<u>/</u>')), foes = (id, large = false) => ((all) => { const own = large && (!phone || new Set(all?.map(String)).size < 6) /* more than two rows of them have no room on a phone */; return all?.length && box(own ? 'row large' : 'row', G.foes(all, own)) })(toy.FOES_OF?.[id])
    const three = (says) => icon('three', null, { says }), unseen = (n, says) => icon('unseen', n, { says }), steel = (...n) => icon('steel', n.join('\u2009/\u2009'))
    /** A captain before he is met: his hull, what he has cost her when they met last in whichever run on this machine, his parts, his deck, which a press opens, and what he leaves. What he will cost is not said: that was what a player of ours loses, and whoever plays loses more. (The lead, 2026-12-23: "it must not be said as if it were theirs".) */
    const him = (id, { steel: pays, crew, parts: holds, mends }, end = '') => {
      const c = who(id), was = met()[id], p = pays && R.partOf(hence(), id), helps = hard || !crew ? crew : REGULAR.crew, heals = hard || !mends ? mends : REGULAR.mends
      return name(esc(c.name), `${icon('captain', null, { his: true, ...(end && { name: 'Holds the way out', says: end }), more: c.heir ? 'He has the deck and the parts of the last ship you lost.' : c.carries ? 'He has what she left behind.' : '' })}${icon('hull', c.hull, { his: true })}${was ? was.beaten ? icon('breaks', null, { harm: true, name: 'Last time', says: 'He has broken her up.' }) : icon('hull', was.cost ? minus(was.cost) : 0, { harm: !!was.cost, name: 'Last time', says: 'What the last fight with him has cost her.' }) : ''}`, c.does ?? c.about)
        + box('has', c.parts.length && box('row', c.parts.map((p) => G.pic(p, { is: true, cls: 'part' })).join('')), foes(id), `<button class="tp-row" data-road="view:him.${esc(id)}" aria-label="His cards">${counted(c.deck).map(([id, n]) => G.pic(id, { n })).join('')}</button>`)
        + (pays ? box('gets', steel(plus(pays)), three('Three cards of his: uncommon, rare or refitted. She takes one, or none.'), or(p && G.pic(p, { is: true, cls: 'part', more: 'He leaves it when he is beaten.' }), holds > 1 && unseen(`\u00d7${p ? holds - 1 : holds}`, `Parts she does not have. She takes one of the ${holds}, or none.`), crew && icon('mend', share(helps), { says: `His yard crew mends ${helps < 1 ? 'half of what' : 'all that'} the fight with him took.` })), heals && (heals < 1 ? icon('mend', share(heals), { says: 'When he is beaten, half of the hull she lacks is mended.' }) : icon('mend', `${s.of}/${s.of}`, { says: 'When he is beaten, her hull is whole again.' }))) : '')
    }
    if (q.kind === 'fight') return `${name('Fight', G.family(q.trade))}${box('has', foes(q.id, true))}${box('gets', steel(plus(FIGHT.steel)), three(`Three cards, all ${T.trades[q.trade]}. She takes one, or none.`), !hard && icon('mend', plus(REGULAR.mended)))}`
    if (q.kind === 'captain') return him(q.id, CAPTAIN)
    if (q.kind === 'signal') return `${name(esc(SIGNALS[q.signal].name))}${Object.values(SIGNALS[q.signal].choices).map(([does, costs, brings]) => box('way', `<b>${esc(does)}</b>`, `<p>${G.costs(costs)}${G.gives(brings) || (Object.keys(costs).length ? '' : icon('nothing'))}</p>`)).join('')}`
    if (q.kind === 'wreck') { const { part: p, card: c, steel: lies } = R.lies(hence(), q), [first, ...further] = WRECK.looks, costs = (n) => icon('hull', minus(n), { harm: true }); return `${name('Wreck')}${box('gets', lies ? steel(plus(lies)) : pair(G.pic(p ?? c, { is: !!p, cls: 'large' }), costs(first)), ...further.map((n) => pair(unseen(null, 'One thing more. What it is one sees when it is paid for.'), costs(n))))}` }
    if (q.kind === 'quiet') return `${name('Cover', icon('hour', QUIET.watches))}${box('gets', icon('mend', plus(QUIET.mend.hull)), icon('refit', 1), icon('jammed', minus(1), { says: 'One Jammed card goes out of her deck.' }), pair(icon('strike', 1, { says: 'One of her ships is broken up, and its card goes out of her deck.' }), icon('mend', plus(QUIET.strip.hull))), sparse(at))}`
    if (q.kind === 'yard') { const said = (w) => `<small class="what">${w}</small>` /* five signs with prices, and no word of what is sold (a player by hand on a phone, 28 December 2026) */, dear = s.parts.some((p) => T.dearer?.includes(p)) ? YARD.dearer : 0, { price, cards: { price: each } } = YARD; return `${name('Foundry')}${box('gets', pair(icon('part') + said('Part'), steel(price.small + dear, price.great + dear)), pair(icon('card', null, { name: 'A card', says: 'One of each family, refitted.' }) + said('Card'), steel(...new Set(Object.values(each).map((n) => n + dear)))), pair(icon('mend', plus(YARD.plates.hull)) + said('Hull'), steel(YARD.plates.price + dear)), pair(icon('strike', 1) + said('Card off'), steel(YARD.strike + YARD.more * s.struck + dear)), pair(icon('build', 1) + said('Lost ship'), steel(YARD.rebuild + dear)), sparse(at))}` }
    return s.act + 1 < ACTS.length && !q.last ? him(q.id, END, `Behind him lies ${ACTS[s.act + 1].name}.`) : him(q.id, {}, 'When he is beaten, the run is won.')
  }

  const drawn = new Set(table.scene.cards?.ids?.() ?? []) // the pictures there are. Without one a part stands on the map by its name in the captain's tip alone
  const picOf = (q) => { const lies = q.kind === 'wreck' ? R.lies(hence(), q) : {}, p = q.kind === 'captain' ? R.partOf(hence(), q.id) : lies.part, pic = p ? part(p).pic ?? p : lies.card && (card(lies.card).pic ?? lies.card); return drawn.has(pic) ? pic : null }
  // ------------------------------------------------ the chart
  /** Where each captain was struck when he broke up, by his stop: so he lies there, also when the page is opened again. The rules do not know it, so it is kept beside the run and not in it, on this machine and of the last run only. (The lead, 2026-12-23: "the wreck on the map broken as it broke in the fight".) */
  const STRUCK = `${KEY}.struck`; let struck = {}; try { struck = JSON.parse(localStorage.getItem(STRUCK)) ?? {} } catch {}
  const lain = ({ act, at }, end) => { const run = `${s.seed}.`; struck = { ...Object.fromEntries(Object.entries(struck).filter(([k]) => k.startsWith(run))), [`${run}${act}.${at}`]: end }; if (!trial) try { localStorage.setItem(STRUCK, JSON.stringify(struck)) } catch {} }
  let W = null, of = null // the space of the map, while it has the stage, and whose it is
  let flat = null // the same map lies over a fight, drawn flat, for the stage is the fight's then: where a stop stands on it and how a way runs, as W tells it (atlas)
  const rows = () => R.rows(s), abreast = () => s.chart.rows[0].length, lanes = () => [...Array(abreast()).keys()]
  /** The part of the page the chart has: left, top, right, bottom. */
  const room = () => (phone ? [4, 47, innerWidth - 4, innerHeight - (abreast() > 3 ? 136 : 124) - 36 * larger() /* what stands under a stop is higher, and he who is last, far off at the top, still lies below the bar */] : [10, 98, innerWidth - 10, innerHeight - 24 - 300 * fit()])
  /** How large the lower page is: a window smaller than it was made for shows all of it smaller, and leaves the map the room. */
  const fit = () => (phone ? 1 : Math.min(1, Math.max(0.7, Math.min(innerWidth / 1728, innerHeight / 880))))
  /** The map has the stage. True when it has just come there. */
  function floats() { const own = `${s.seed}.${s.act}`; if (W && !W.gone && of === own) return false; of = own; table.scene.voice.world(s.act); table.scene.lend((stage) => (W = space(stage, { rows: rows(), abreast: abreast(), act: s.act, calm, phone, other: who(last().id).great, shows: () => sheet.classList.remove('unseen'), heard: () => table.scene.voice.far(0.6, 'plate') })), { anew: !s.act && !s.at }); W.fit(room()); return true }
  /** The picture that was there melts into the one that is there now. */
  function melts(shot, seconds = 0.4) { shot.style.pointerEvents = 'none'; root.querySelector('canvas').after(shot); shot.animate([{ opacity: 1 }, { opacity: 0 }], { duration: seconds * 1000, easing: 'ease-in-out', fill: 'forwards' }).finished.finally(() => shot.remove()) }
  /** How the fight that waits will show her, and him from her: there the eye comes down to (chart.js, sails). Where on the page a fight has her is not known before it stands, and the eye makes that up when it is there. */
  const waits = (fight, last) => { const v = toy.see(fight); return { ...(phone ? { x: innerWidth * 0.46, y: innerHeight * 0.28, far: 2000 } : { x: innerWidth * 0.46, y: innerHeight * 0.27, far: 2100 }), ...table.scene.lies(v.me, v.him), ...(v.him && table.scene.first(v.me, v.him, last)) } }
  /** The eye is as close to her as a fight has it. The fight begins, and the eye goes the last of the way there. */
  function into() { const from = W.near, shot = table.scene.shot(), q = R.stopAt(s), last = q.kind !== 'captain'; enter(); const comes = table.seen.him && table.enters(last); melts(shot, comes ? 0.15 : 0.4); if (!comes) table.scene.arrive(from, 0.9) }
  const laneOf = (at) => (at < 1 || at > rows() ? null : s.way[at - 1])
  /** Where a stop stands on the page, in pixels. */
  const spot = (at, lane = null) => (flat ?? W).px(at, at < 1 || at > rows() ? null : lane).map(Math.round)
  /** The lanes from a stop to the row after it. */
  const next = (at, l) => (at === 0 ? lanes() : at >= rows() ? [] : lanes().filter((n) => n === l || (n === l + 1 && s.chart.cross[at - 1][l] === 1) || (n === l - 1 && s.chart.cross[at - 1][l - 1] === -1)))
  /** Every stop she can still come to from these: 'at.lane'. */
  function reach(from) { const out = new Set(), go = (at, l) => { const k = `${at}.${l}`; if (out.has(k)) return; out.add(k); if (at < rows()) for (const n of next(at, l)) go(at + 1, n) }; for (const [at, l] of from) go(at, l); return out }
  /** The way between two stops on the page. It ends at the ring around a captain, who is longer than any other stop. */
  function way(a, b) {
    const own = ([at, l]) => at > rows() || (at > s.at && s.chart.rows[at - 1][l].kind === 'captain'), wide = (flat ?? W).him * 0.58 + 3, high = phone ? 28 : 42
    const outside = (stop) => { if (!own(stop)) return () => true; const [x, y] = (flat ?? W).px(...stop), w = stop[0] > rows() ? wide * 1.4 : wide; return ([a, b]) => ((a - x) / w) ** 2 + ((b - y) / high) ** 2 > 1 }
    return (flat ?? W).way(a, b, a[0] === s.at).filter(outside(a)).filter(outside(b)).map((p) => p.map((q) => q.toFixed(1)).join(' ')).join('L')
  }
  /** The freighters of this act, at every stop where somebody may sit fast, and at which she has been: [at, lane, how many]. Nothing of it is kept: it is read off her way. */
  const hauls = () => { const along = s.act ? [] : [[0, null, 3]] /* the three that lie behind her on the first page come after her through the first act (a stranger, 27 December 2026: there they are behind her, and on the map ahead) */; const all = s.chart.rows.flatMap((row, r) => row.map((q, l) => [r + 1, l, /^(yard|wreck)$/.test(q.kind) ? 0 : [1, 1, 2, r > 1 ? 0 : 1, 1][(s.seed + r * 7 + l * 3) % 5]])).filter((q) => q[2]), been = ([at, l]) => s.way[at - 1] === l && (at < s.at || (at === s.at && s.place === 'stop') || s.at > rows()); return { stuck: all.filter((q) => !been(q)), free: [...along, ...all.filter(been)] } }
  /** The freighters have their name once on a map, at some that still sit fast: in the upper lane, for over that one nothing else is written, and the farthest ahead, where Cover ends the lane and no ship lies that could be taken for one; where all of that lane is behind her, at some she has gone past. (A fresh reader, 2026-12-27: they are on every map and nobody says what they are.) */
  const freighters = () => {
    const { stuck } = hauls(), free = stuck.filter(([at]) => (at < s.at || at > s.at + 2) && (at < rows() || s.at < rows() - 1)) /* the next two stops have names and prices, and so has the end of the act (two players by hand, 28 December 2026: "Freighters, fro") */, some = free.findLast(([at, l]) => at > s.at && l === 0 && !/^(captain|fight)$/.test(s.chart.rows[at - 1][l].kind)) ?? free.findLast(([at, l]) => at < s.at && l === 0) ?? free.findLast(([at]) => at < s.at); if (!some) return ''
    const [x, y] = W.fast(...some).map(Math.round); return `<span class="freighters" style="left:${x}px;top:${phone ? Math.max(y, 50) /* clear of the bar */ : y}px">${some[2] > 1 ? 'Freighters' : 'Freighter'}, frozen in</span>` /* what they are to her: she breaks the ice, and they follow (a player by hand, 28 December 2026: "nothing says what they are or do") */
  }
  /** Whom she has broken lies at his stop, and at the beginning of an act he who held the end of the last one. */
  const fallen = (act, at) => s.log.some((q) => q.act === act && q.at === at && q.broke) && (struck[`${s.seed}.${act}.${at}`] ??= { x: [55, -70, -10][(act + at) % 3], z: at % 2 ? 30 : -30 })
  /** Every way of this act, and how plain it is. */
  const everyWay = (plain) => Array.from({ length: rows() + 1 }, (_, at) => (at ? lanes() : [null]).flatMap((l) => (at === rows() ? [null] : next(at, l)).map((m) => ({ from: [at, l], to: [at + 1, m], plain: plain(at, l, m) })))).flat()
  /** The map as the run stands. ways: as `everyWay` gives them; sees(at, lane): how plainly a captain is seen there; fell: how he broke up who held the end, if she has broken him. */
  function paints(ways, sees, fell) {
    const n = rows(), old = s.act && fallen(s.act - 1, R.rows({ ...s, act: s.act - 1 }) + 1)
    W.paint(ways, [[-8, null], ...Array.from({ length: s.at + 1 }, (_, at) => [at, laneOf(at)])], [...s.chart.rows.flatMap((row, r) => row.map((q, l) => q.kind === 'captain' && (!(r + 1 === s.at && s.way[r] === l) || fallen(s.act, r + 1)) && { at: r + 1, lane: l, ship: who(q.id).great, end: s.way[r] === l && fallen(s.act, r + 1) || undefined, plain: sees(r + 1, l) })).filter(Boolean), ...(old ? [{ at: 0, lane: null, ship: who(s.log.findLast((q) => q.act === s.act - 1 && q.kind === 'end').id).great, end: old, plain: 0.5 }] : []), { at: n + 1, lane: null, ship: who(s.chart.end).great, plain: fell ? 0.7 : 1, last: 1, end: fell }], { ...hauls(), laid: ACTS.slice(0, s.act).reduce((n, a) => n + a.rows, Math.min(s.at, rows())) }); W.lies(s.at, laneOf(s.at))
  }
  /** What she can do from where she is, as the map shows it. Over a fight nothing is ordered on it, and it shows the ways that will be open. */
  const looked = () => { const v = R.see(s); return flat ? { ...v, course: { ...v.course, nexts: s.at > rows() ? [] : next(s.at, laneOf(s.at)) } } : v }
  function chart(v) {
    const { course: c } = v, n = rows(), here = [s.at, laneOf(s.at)], line = (a, b, cls) => { const d = way(a, b); return `<path class="case" d="M${d}"/><path class="${cls}" d="M${d}"/>` }, wake = (a, b) => `<path class="wake" d="M${way(a, b)}"/>`
    const to = c.next === null ? null : [s.at + 1, c.next], then = c.after === null || !to ? null : [s.at + 2, c.after]
    const can = reach(flat ? c.nexts.map((l) => [s.at + 1, l]) : then ? [then] : to ? (s.at + 1 >= n ? [to] : c.afters.map((l) => [s.at + 2, l])) : c.nexts.map((l) => [s.at + 1, l]))
    let lines = ''; const courses = everyWay((at, l, m) => ((at > s.at ? can.has(`${at}.${l}`) : at === s.at && l === here[1]) && (at === n || can.has(`${at + 1}.${m}`) || at === s.at) ? 1 : 0.12))
    if (to) lines += wake(here, to) + (then ? wake(to, then) : '') + line(here, to, `way under${c.back ? ' back' : ''}`); else if (s.at < n) for (const l of c.nexts) lines += line(here, [s.at + 1, l], 'way may')
    if (s.at === n && (flat || s.place === 'stop')) lines += line(here, [n + 1, null], 'way under')
    if (to && s.at + 1 < n) for (const l of c.afters) lines += line(to, [s.at + 2, l], `way ${then?.[1] === l ? 'then' : 'may'}`)
    const stops = []
    s.chart.rows.forEach((row, r) => row.forEach((q, l) => {
      const at = r + 1, k = `${at}.${l}`, isNext = at === s.at + 1, isAfter = at === s.at + 2 && c.afters.includes(l) && c.next !== null, may = s.place === 'stop' && ((isNext && c.nexts.includes(l)) || isAfter), mine = to && isNext && c.next === l, dear = (may || (flat && c.nexts.includes(l))) && isNext && s.ordered !== null && l !== s.ordered, chosen = then && at === s.at + 2 && c.after === l
      const cls = [q.kind, (may || mine || chosen) && 'named' /* a name stands only where she can be sent, and under the pointer (tip): the others say by their picture what they are. (The lead, 2026-12-23.) */, at === s.at && s.way[r] === l && 'here', at < s.at && s.way[r] === l && 'been', at <= s.at && s.way[r] !== l && 'past', mine && 'next', chosen && 'after', may && !mine && !chosen && (dear ? 'alter' : 'may'), at > s.at && !can.has(k) && !mine && !(isNext && !to) && !isAfter && !may && 'far'].filter(Boolean).join(' '), [x, y] = spot(at, l)
      const him = q.kind === 'captain' && who(q.id), sunk = q.kind === 'wreck' && at > s.at && R.lies(hence(), q), on = { on: true } /* explained by the page below, which tells of this stop */, carries = q.kind === 'fight' ? icon(['craft', 'escort', 'ordnance'][q.trade], null, { ...on, cls: `t${q.trade}` }) : sunk ? (sunk.steel ? icon('steel', plus(sunk.steel), on) : icon('hull', minus(WRECK.looks[0]), { ...on, harm: true })) /* what it costs to get at it (the lead, letter 22: "a wreck on the map costs hull"); what lies there is its picture */ : him ? icon('hull', him.hull, { ...on, his: true }) : '', key = `${isNext ? 'next' : 'after'}:${l}`
      stops.push(`<button class="stop ${cls}" data-stop="${k}"${mine || (may && !dear && isNext) ? ' data-n="1"' : chosen || isAfter ? ' data-n="2"' : ''}${may && R.legal(s).some((q) => q.key === key) ? ` data-road="${key}"` : ''} style="left:${x}px;top:${y}px">${mark({ ...q, pic: at > s.at && picOf(q), plus: q.kind === 'wreck' && R.lies(hence(), q).card in plainOf })}<span>${him ? esc(him.name) : STOPS[q.kind]}${phone && (carries || dear && !mine) ? ` <i>${carries}${dear && !mine ? turned({ on: true, cls: 'dear' }, false) : ''}</i>` /* on a phone the price stands on that line too: under it, it lay on the stop of the next lane (a player by hand, 28 December 2026) */ : ''}</span>${(phone ? q.kind === 'fight' : true) && (carries || (dear && !mine)) ? `<em>${carries}${dear && !mine ? turned({ on: true, cls: 'dear' }, !phone) : ''}</em>` : ''}${hit}</button>`)
    }))
    const [x, y] = spot(n + 1); stops.push(`<button class="stop end${s.at > n ? ' here' : ''}" data-stop="${n + 1}.0" style="left:${x}px;top:${y}px">${mark({ kind: 'end', id: who(s.chart.end).great })}<span>${esc(who(s.chart.end).name)}${phone ? ` <i>${icon('hull', who(s.chart.end).hull, { on: true, his: true })}</i>` : ''}</span><em>${phone ? '' : icon('hull', who(s.chart.end).hull, { on: true, his: true })}</em>${hit}</button>`)
    if (s.act + 1 < ACTS.length) { const [x, y, long] = (flat ?? W).last; stops.push(`<button class="stop last" data-stop="last" style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px;--long:${long.toFixed(0)}px" aria-label="${esc(who(last().id).name)}">${flat ? mark({ kind: 'end', id: who(last().id).great }) : ''}<i class="afar" style="margin-left:${Math.min(0, Math.round(innerWidth - (phone ? 48 : 62) - x))}px">${esc(who(last().id).name)}</i></button>`) } // whoever is the last lies far off from the first map on, with his name (a stranger, 27 December 2026: "the ship beyond the wall has no name"): pointed at he is told as every captain is, with what she has left him so far (the owner, 2026-12-24)
    if (flat) return `<div class="chart"><svg>${courses.map((q) => `<path class="lane" style="opacity:${q.plain}" d="M${way(q.from, q.to)}"/>`).join('')}${Array.from({ length: Math.min(s.at, n + 1) }, (_, at) => `<path class="way been" d="M${way([at, laneOf(at)], [at + 1, laneOf(at + 1)])}"/>`).join('')}${lines}</svg>${stops.join('')}<i class="she" style="left:${spot(...here)[0]}px;top:${spot(...here)[1]}px">${mark({ kind: 'she' })}</i><div class="tip" hidden></div></div>`
    paints(courses, (at, l) => (at > s.at ? (can.has(`${at}.${l}`) || (at === s.at + 1 && c.nexts.includes(l)) ? 1 : 0.4) : s.way[at - 1] === l ? 0.5 : 0.22))
    return `<div class="chart" style="--him:${Math.round(W.him)}px"><svg>${lines}</svg>${freighters()}${stops.join('')}<div class="tip" hidden></div></div>`
  }

  // ------------------------------------------------ what she is, along the top
  /** Her hull cut open, as it lies over the fights: a room for each mark. */
  const hull = (is, wide = innerWidth < 1300 ? 'narrow' : '', over) => cutOpen(table.scene.solid('me'), s.of, { size: phone && !over ? 'phone' : wide, is, over })
  function head(v) {
    const t = v.then, then = (a, b) => (a === b ? '' : `<em class="${b > a ? 'up' : 'down'}">${b}</em>`), jammed = times(t.deck, 'jammed')
    return `<header class="rd-top"><div class="homes" title="Her hull">${hull((i) => (i < Math.min(s.hull, t.hull) ? 'on' : i < s.hull ? 'on dims' : i < t.hull ? 'heals' : ''))}<p>${icon('hull', `${s.hull}/${s.of}`)}${then(s.hull, t.hull)}</p></div><div class="coin">${icon('steel', s.steel)}${then(s.steel, t.steel)}</div><div class="act" ${signed('stop', { n: `${s.at}/${rows()}` })}>${notches(s.at, rows())}<p>${phone ? `Act ${s.act + 1}` : esc(actOf(s.act))} <em>${s.at}/${rows()}</em></p></div>${corner({ deck: { n: s.deck.length, then: t.deck.length, jammed, key: 'D', on: view === 'deck', does: `data-road="view:${view === 'deck' ? '' : 'deck'}"` }, map: { on: !near() || side === 'chart', does: near() ? `data-road="side:${side === 'chart' ? 'stop' : 'chart'}"` : 'aria-disabled="true"' /* the page is the map */ }, menu: 'Esc' })}</header>`
  }

  /** Her hull from above, and what sits at each of her six bays: her bow to the right as on the map, on a phone up. A part that is taken here hangs there until Go, and a press on another bay hangs it there; with all six full he says which one it comes for, and then both can be read, what comes and what goes. (The lead, 2026-12-23: "the six places drawn on her hull in the offer, full ones with their part".) */
  function berths({ seats: { come, places, sits, open } }) {
    return `<div class="berths${open ? ' asks' : ''}"><span class="hers"></span>${s.sits.map((was, b) => { const id = sits[b], isNew = places.includes(b); return `<button data-bay="${b}" ${come.length ? `data-road="place:${b}"` : 'aria-disabled="true"'} class="${[id ? 'full' : '', isNew && 'new', open && !isNew && 'may'].filter(Boolean).join(' ')}" data-shows="${id ? `part:${esc(id)}` : 'free'}" aria-label="${esc(`${T.bays?.[b] ?? ''}: ${id ? part(id).name : 'free'}`)}">${id ? `<b>${esc(part(id).name)}</b>` : ''}${isNew && was ? `<s>${esc(part(was).name)}</s>` : ''}</button>` }).join('')}${sits.some(Boolean) || come.length ? '' : `<small>${icon('part', `0/${s.sits.length}`, { name: 'Places for parts', says: 'One part can sit at each of her six bays.' })}</small>` /* until the first part sits there */}</div>`
  }

  const hulls = new Map() // her pictures, by what sits on her
  /** She herself on her page, with what sits at her bays, and every bay's name and press where the bay lies. */
  function herself(sits) {
    const has = sits.flatMap((id, bay) => (id ? [{ id, bay }] : [])); W?.wears(has, s.hull, s.of)
    const box = sheet.querySelector('.berths .hers'), w = box?.clientWidth, h = box?.clientHeight; if (!w) return
    const key = [w, h, R.see(s).then.ship, ...sits].join(), k = (box.currentCSSZoom ?? 1) * devicePixelRatio; const cv = hulls.get(key) ?? table.scene.cards.above(has, Math.round(w * k), Math.round(h * k), phone); if (hulls.size > 40) hulls.clear(); if (!cv.none) hulls.set(key, cv)
    const all = box.parentElement, apart = Math.abs(cv.bays[1][0] - cv.bays[0][0]) * w
    box.replaceChildren(cv); for (const e of all.querySelectorAll('[data-bay]')) { const [x, y] = cv.bays[e.dataset.bay]; e.style.left = `${box.offsetLeft + x * w}px`; e.style.top = `${box.offsetTop + y * h}px`; e.style.width = `${Math.min(all.clientWidth * 0.24, apart - 2)}px` } // no bay lies on the next one
    // where Go has much to say she is small, and the names of her parts lay over each other: then they are told at the bay that is pointed at, as everywhere (found in the film of a reward, 2026-12-23)
    all.classList.remove('tight'); const names = [...all.querySelectorAll('button b')].map((e) => e.getBoundingClientRect()); all.classList.toggle('tight', names.some((a, i) => names.slice(i + 1).some((b) => a.left < b.right + 3 && b.left < a.right + 3 && a.top < b.bottom && b.top < a.bottom)))
  }

  // ------------------------------------------------ what lies at this stop
  const own = () => [...new Set(s.deck)]
  /** For a list (list.js): a card with how many of it there are, and one that a refit makes better. Those of one color lie together, and a refitted one beside what it was. */
  const entry = (id, more = {}) => ({ id, w: card(id), kind: kindOf(id), ...more }), better = (id, more = {}) => ({ id, was: { ...card(id), ...card(R.refitted(id)).was }, w: card(R.refitted(id)), kind: kindOf(id), ...more })
  const kinds = [INK.craft, INK.escort, INK.ordnance, INK.order], rank = (id) => { const at = kinds.indexOf(card(id).tone); return at < 0 ? 9 : at }, order = (ids) => { const plain = ids.map((id) => plainOf[id] ?? id); return ids.toSorted((a, b) => rank(a) - rank(b) || plain.indexOf(plainOf[a] ?? a) - plain.indexOf(plainOf[b] ?? b) || (a in plainOf) - (b in plainOf)) }
  /** The card that has just been refitted is cut and welded: from the first picture its page is whole, and what is seen ends at the next press, wherever it falls. */
  function welds() {
    const e = sheet.querySelector('.cards .now'); if (!e) return
    const { voice } = table.scene, hush = voice.welds(WELD), over = () => { clearTimeout(ends); removeEventListener('pointerdown', stops, true); removeEventListener('keydown', stops, true); e.classList.replace('now', 'done') }, stops = () => { over(); hush() }, ends = setTimeout(over, WELD.done * 1000 + 10)
    addEventListener('pointerdown', stops, true); addEventListener('keydown', stops, true)
  }
  let welding = null // the card that is being refitted as the page is drawn: one sees it done
  /** Things side by side under a line of their own, as many such lots beside each other as there are. */

  /** What lies ahead in the act that opens here: how many stops, whoever holds the way out, and what lies about in its fights. */
  const onward = () => { const t = R.act(s.act).ground; return t ? icon('rock', null, { name: 'In every fight here', says: t }) : '' } // how many stops, and who holds the end, is seen on the map (gap.js) and said nowhere (the owner's decision of 2026-12-23: "9 stops, then The Carrier" goes, on every page where it stands)
  /** What a choice at a signal costs, and what it gives. */
  const price = ({ text: does, costs, gives }) => { const { card: c, part: p } = s.here, one = gives.card ? card(c) : gives.part ? part(p) : null; return `${G.costs(costs) ? `<p class="costs">${G.costs(costs)}</p>` : ''}${one ? `<p class="gives"><b>${plussed(one.name)}</b> ${esc(brief(one) || one.text)}</p><footer>${foot(one.lies ? one : { lies: [s.sits.some((id) => !id) ? 'part' : 'swap'] }, { kind: gives.card ? kindOf(c) : '' })}</footer>` : G.gives(gives) ? `<p class="gives">${G.gives(gives)}</p>` : G.costs(costs) ? '' : `<p class="gives">${icon('nothing')}</p>`}` }
  /** The cards of her deck, where what is chosen at a signal wants one of them named. */
  const which = () => {
    const gives = s.want.pick ? SIGNALS[s.here.signal].choices[s.want.pick][2] : {}
    if (gives.refit) return cards('refit', [{ all: order(R.see(s).refits).map((id) => better(id, { key: `refit:${id}`, n: times(s.deck, id), on: s.want.refit === id, now: s.want.refit === id && id === welding })) }], { takes: phone && ((q) => (q.on ? 'Refitted' : 'Refit')) })
    return gives.strike ? strikes(phone && ((q) => (q.on ? 'Struck off' : 'Strike off'))) : ''
  }
  /** Every card of her deck, and one of them goes. */
  const strikes = (takes) => cards('strike', [{ all: order(own()).map((id) => { const on = s.want.strike === id; return entry(id, { key: `strike:${id}`, may: R.legal(s).some((k) => k.key === `strike:${id}`), n: times(s.deck, id), on, tag: on && 'Struck off' }) }) }], { takes })
  /** Her hours at Cover: what each has gone to, and a press takes that back; the cards that can be refitted, where the second of two alike comes at the end, when the first is done; and what else an hour can be spent on. */
  function hours(v) {
    const does = s.want.does ?? [], t = v.then, { left } = v.watches, say = (d) => { const [w, id] = d.split(':'); return w === 'mend' ? icon('mend', plus(Math.min(QUIET.mend.hull, R.mends(s) < 1 ? v.roof - s.hull : Infinity))) : w === 'clear' ? icon('jammed', minus(1), { says: 'One Jammed card goes out of her deck.' }) : `${icon(w === 'strip' ? 'strike' : 'refit', null, { says: w === 'strip' ? 'This ship is broken up, and its card goes out of her deck.' : '' })}<b>${plussed(card(w === 'refit' ? R.refitted(id) : id).name)}</b>` }
    const done = (id) => does.flatMap((d, i) => (d === `refit:${id}` ? [`not:${i}`] : [])), of = (id) => [...done(id).map((key) => ({ key, on: true, n: 1 })), ...(t.deck.includes(id) ? [{ key: `refit:${id}`, n: times(t.deck, id), may: left > 0 }] : [])].map((q, nth) => better(id, { ...q, nth, now: q.on && id === welding && nth === done(id).length - 1 })), refits = order(v.refits).map(of)
    return {
      bar: `<div class="watches">${does.map((d, i) => `<button data-road="not:${i}" class="done" aria-label="Take it back">${say(d)}</button>`).join('')}${`<span>${icon('hour')}</span>`.repeat(left)}</div>`,
      refits: [...v.refits.length ? refits.map(([q], i) => q ?? entry(order(v.refits)[i], { gone: true })) : [], ...refits.flatMap((q) => q.slice(1))], // each keeps its place while she is here (a fresh player, 2026-12-23: they moved up, and the next press fell on another one)
      ships: order(own().filter(R.isShip)).map((id) => { const n = times(t.deck, id), i = does.indexOf(`strip:${id}`); return entry(id, n ? { key: `strip:${id}`, n, may: left > 0 } : i < 0 ? { gone: true } : { key: `not:${i}`, on: true, tag: 'Broken up' }) }),
      whole: t.hull >= t.of, jams: s.deck.includes('jammed'),
    }
  }
  const tale = () => { const [title, all] = won(); return `<h2>${title}</h2><p class="signs">${all}</p>` }
  /** On the page of the map: what is said of the stop she is at. What a fight has left to be taken hangs over the wreck, and what can be done at a signal stands at the place itself: along(). */
  const PAGES = {
    start: () => `<h2>${esc(ACTS[s.act].name)}</h2><p class="signs">${onward()}</p>`,
    gap: () => `${tale()}<h2>${esc(ACTS[s.act].name)}</h2><p class="signs">${onward()}</p>`,
  }

  /** The one button that goes on. On it stand what goes and what comes, as signs with their numbers, and where she goes then, by name; while something is still to be said it is dark, with the sign of what is asked for, and the words are in its box. */
  function go(v) {
    const w = s.want, { course: c } = v, does = [], t = v.then, does_ = (id, n, says, how = {}) => does.push(icon(id, n, { says: says ? `${says}.` : '', ...how }))
    if (w.further) return { key: 'look', big: 'Look further in', small: icon('hull', minus(v.further), { harm: true, says: 'Paid at once, for one thing more.' }) }
    const { parts: [his, second] = [], crew } = s.here.one ?? {}, also = second ? 'a part' : [his && 'his part', crew && 'his crew'].filter(Boolean).join(' or '), after = c.next === null ? null : s.chart.rows[s.at][c.next]
    const ask = v.asks && { card: ['three', 'Take a card, or none', also && w.one === undefined && `Then ${also}, or n${his && crew ? 'either' : 'one'}.`], one: ['part', `Take ${also}, or n${his && crew ? 'either' : 'one'}`], pick: ['', 'Choose one', 'Each plate is one thing she can do here.'], refit: ['refit', 'Which card?', 'The card that is made better.'], strike: ['strike', 'Which card?', 'The card that goes out of her deck.'], place: ['swap', 'What comes off?', v.seats.open && `All six bays are full. One part comes off for ${part(v.seats.open).name}.`], course: ['', c.next === null ? 'Choose the first stop' : `Choose the stop after ${nameOf(after)}` /* the lead, 2026-12-23: "And after the wreck?" was not understood */, `She turns late here too, so her course is always set two stops ahead. To turn her off it later costs ${TURNED.hull} hull.`] }[v.asks]
    if (ask) { const [id, name, says] = ask; return { key: null, big: 'Go', tells: signed('pic', { name, says: says || 'It hangs there.' }), small: v.asks === 'course' ? `<span class="nth">${c.next === null ? 1 : 2}</span><span class="what">${c.next === null ? 'Choose a stop' : 'And the one after it'}</span>` /* a player by hand, 27 December 2026: Go stayed grey, and no word said that a second stop was wanted */ : id && icon(id, null, { on: true }) } }
    const kinds = [...new Set([...s.deck, ...t.deck])], got = kinds.filter((id) => times(t.deck, id) > times(s.deck, id) && id !== 'jammed'), gone = kinds.filter((id) => times(t.deck, id) < times(s.deck, id)), jams = times(t.deck, 'jammed') - times(s.deck, 'jammed'), named = (ids) => ids.map((id) => card(id).name).join(', ')
    const refits = got.filter((id) => plainOf[id] && gone.includes(plainOf[id])), builds = got.filter((id) => !refits.includes(id) && t.wrecked.length < s.wrecked.length && s.wrecked.includes(id)), takes = got.filter((id) => !refits.includes(id) && !builds.includes(id)), goes = gone.filter((id) => id !== 'jammed' && !refits.some((g) => plainOf[g] === id)), bays = t.sits.flatMap((id, b) => (id && id !== s.sits[b] ? [part(id).name + (s.sits[b] ? ` for ${part(s.sits[b]).name}` : '')] : []))
    if (takes.length) does_('card', plus(takes.length), `Into her deck: ${named(takes)}`, { name: 'Takes' })
    if (bays.length) does_('part', plus(bays.length), `At her bays: ${bays.join(', ')}`, { name: 'Takes' })
    if (refits.length) does_('refit', refits.length, `Made better: ${named(refits)}`)
    if (builds.length) does_('build', builds.length, `Back in her deck: ${named(builds)}`)
    if (goes.length) does_('strike', goes.length, `Out of her deck: ${named(goes)}`)
    if (t.steel < s.steel) does_('steel', minus(s.steel - t.steel))
    if (t.hull < s.hull) does_('hull', minus(s.hull - t.hull), '', { harm: true })
    if (t.hull > s.hull) does_('mend', plus(t.hull - s.hull))
    if (jams) does_('jammed', jams > 0 ? plus(jams) : minus(-jams), jams < 0 && 'Out of her deck', { harm: jams > 0 })
    if (delves() && waiting().length) does_('left', waiting().length, `She has not taken it, and it stays in the wreck: ${waiting().map((f) => (f.card ? card(f.card) : part(f.part)).name).join(', ')}`, { name: 'Stays there' })
    if (v.watches?.left) does_('hour', v.watches.left, 'So many are not spent yet, and are lost when she goes', { harm: true })
    return { key: 'sail', big: 'Go', small: `${does.length ? `<span class="signs">${does.join('')}</span>` : ''}<i>${s.at >= rows() ? esc(endName(s)) : after ? `${after.kind === 'captain' ? esc(who(after.id).name) : STOPS[after.kind]}${after.kind === 'fight' ? G.family(after.trade) : ''}` : ''}</i>` } // first what she takes, then where she goes (the lead, 2026-12-23, after a fresh player on a phone: "to the fight, Escorts takes Slow Torpedo")
  }

  // ------------------------------------------------ the sheet
  /** All she has, or a captain: the parts first. */
  const listed = ({ parts, deck, wrecked: gone = [] }, his = false) => { const whose = his ? 'his' : 'her', all = { all: order([...new Set(deck)]).map((id) => entry(id, { n: times(deck, id), w: card(id, { parts }) })) }; return parts.length || gone.length ? [...(parts.length ? [{ title: `On ${whose} hull`, all: parts.map((id) => ({ id, w: { tone: 'var(--bay)', ...(his ? hisOwn(part(id)) : part(id, s.sits.indexOf(id))) } })) }] : []), { title: `In ${whose} deck`, ...all }, ...(gone.length ? [{ title: 'Lost for good', note: icon('build', gone.length, { says: `A foundry can build ${gone.length > 1 ? 'them' : 'it'} again.` }), all: counted(gone).map(([id, n]) => entry(id, { n })) }] : [])] : [all] }
  /** Her deck, or a captain's: every card with its words. */
  const deck = (v) => { const c = view.startsWith('him.') && who(view.slice(4)); return `<div class="over spreads">${c ? page(`${esc(c.name)}${icon('hull', c.hull, { his: true })}${icon('card', c.deck.length, { says: 'So many cards are in his deck.' })}`, 'data-road="view:"', view, listed({ parts: c.parts, deck: c.deck }, true)) : page(`Your deck${icon('card', v.then.deck.length)}`, 'data-road="view:"', 'deck', listed(v.then))}</div>` }
  /** The road lets go of the page, and what it had begun there is over with it: its end moves the eye and goes on with the run, and by then a lesson or a fight has both. */
  const hide = () => { W?.stops(); swings = dips = false; sailing = null; sheet.hidden = true; folds(); root.classList.remove('on-road') }
  /** The map over a fight, whole: where she is and has been, what she is ordered to and the ways that are still open, and at its foot what is told of a stop on the map. Nothing can be ordered on it, and the fight under it stands as it stood. (The lead's letter 49, 2026-12-24.) */
  function atlas() {
    const [side, top, foot] = phone ? [8, 44, 6] : [Math.round(Math.max(20, innerWidth * 0.03)), 72, 20], w = innerWidth - 2 * side, h = innerHeight - top - foot, low = h - (phone ? 116 + 30 * larger() /* what is told is as much higher (letters.css) */ : 300 * fit()), n = rows() + 1, X = (at) => w * (at + 0.45) / (n + 1.15), Y = (lane) => (phone ? 4 : 18) + (low - (phone ? 6 : 34)) * (lane === null ? 0.5 : (lane + 0.5) / abreast()), px = (at, lane = null) => [X(at), Y(at < 1 || at >= n ? null : lane)], clear = phone ? 20 : 34
    flat = { px, him: phone ? 50 : 72, last: phone ? [w - 36, 28, 46] : [w - 76, 52, 84] /* far off, over the end of this act, small and pale as in space */, way: (a, b) => { const [x, y] = px(...a), [u, v] = px(...b), all = Array.from({ length: 33 }, (_, i) => { const k = i / 32; return [x + (u - x) * k, y + (v - y) * k * k * (3 - 2 * k)] }); return all.filter(([p, q]) => (a[0] === 0 || Math.hypot(p - x, q - y) > clear) && Math.hypot(p - u, q - v) > clear) } }
    const v = looked(); sheet.style.setProperty('--fit', fit()); sheet.className = `road flat wide${abreast()}`; sheet.innerHTML = `<div class="atlas" style="inset:${top}px ${side}px ${foot}px">${chart(v)}</div>${view ? deck(v) : ''}`; sheet.hidden = false; root.classList.add('maps'); tip()
  }
  const folds = () => { if (!flat) return; flat = null; over = view = null; sheet.hidden = true; sheet.innerHTML = ''; root.classList.remove('maps') }
  function draw() {
    if (flat && on && s.place === 'fight') return atlas(); folds()
    if (!on || s.place === 'fight') return hide()
    const last = fought && { near: table.scene.seen(), shot: table.scene.shot() }, q = s.log.at(-1); if (fought === 'lesson') last.near.him = null; if (last && last.near.him) lain(q, last.near.him.end)
    const comes = floats(), v = R.see(s), { course: c } = v; sails1(v.then); table.scene.voice.plays(v.stop.kind === 'yard' ? 'yard' : 'map', 0, '', last ? 2.6 : 0) // what the fight ends with is heard first
    // That she swings one stop late no sentence says: the two next stops lie in her wake ahead with 1 and 2 on them, the one she can no longer change is solid, and the one that is being chosen blinks. (The lead, 2026-12-23.) What it costs to turn her off her way stands on Go.
    const place = [s.seed, s.act, s.at].join(), named = (e) => e.closest('.cards')?.dataset.list ?? e.className, was = sheet.dataset.place === place ? Object.fromEntries([...sheet.querySelectorAll('.tale,.has')].map((e) => [named(e), e.scrollTop])) : {} // a list stays where he has scrolled it
    const own = near(), ahead = ordered(), g = go(v), there = !own ? null : side === 'stop' && !open(v) ? 'chart' /* she goes on from the map */ : !g.key && v.asks && (v.asks === 'course') !== (side === 'chart') && (v.asks === 'course' ? 'chart' : 'stop'); if (there) { g.key = `side:${there}`; g.big = there === 'chart' ? 'The map' : lies(); if (hides() && open(v)) g.small = icon('hour', v.watches.left, { harm: true, says: 'Not spent, and gone when she goes.' }); if (delves() && open(v)) g.small = stays() } if (forge() && list && side === 'stop') { const w = s.want; g.key = 'list:'; g.big = 'Back'; const own = list === 'strike' ? (w.strike ? [w.strike] : []) : (w.builds ?? []).map((i) => s.wrecked[i]), named = own.map((id) => card(id).name).join(', '); g.tells = ''; g.small = own.length ? icon(list, own.length, { says: `${named}.` }) : '' } // one sees the stop or the map, and the button leads to the one where something is still to be said
    sheet.style.setProperty('--fit', fit()); sheet.className = `road at-${v.stop.kind} see-${side} wide${abreast()}${W.seen || last ? '' : ' unseen'}`; const drawn = chart(v), came = !!W.by /* the eye has come down to it on the way */, from = last ? last.near : comes && !(draws && !table.scene.flying) /* a run that begins out of the menu shows its map first, and the eye comes down from it */ ? null : 'map', hangs = along(v, from), fresh = hangs && sheet.dataset.seen !== place ? (last ? ' fresh won' : from === 'map' && !came ? ' fresh late' : ' fresh') : ''; sheet.dataset.seen = hangs ? place : ''
    sheet.classList.toggle('along', !!hangs); sheet.classList.toggle('lit', !!hangs && (swings || !!v.seats.open)); sheet.innerHTML = `${head(v)}${undoB()}${hangs ? hangs.replace('class="hangs', `class="hangs${fresh}`) : drawn + (ahead && !own ? brought() : '')}<section class="here">${hangs || phone || ahead ? '' : `<div class="tale">${PAGES[v.stop.kind](v)}</div><div class="has">${hooks() ? had() : ''}</div>`}<div class="on">${hangs || phone ? '' : berths(v)}<button class="sail${g.key && !((hides() || (delves() && !s.want.further)) && open(v)) /* it waits, for hours are left, or something hangs there */ ? '' : ' early'}" data-road="${g.key ?? 'early'}"${g.key ? '' : ' aria-disabled="true"'} ${g.tells ?? ''}><b>${g.big}</b><span>${g.small}</span></button></div></section>${fleet()}<div class="beside" hidden></div>${view ? deck(v) : ''}`; if (!W.whole && !hangs) sheet.classList.add('backs')
    table.faces?.now([...[...sheet.querySelectorAll('.has [data-pic]')].map((e) => e.dataset.pic), ...[s.here.part && part(s.here.part), s.here.card && card(s.here.card)].flatMap((q, i) => (q ? [q.pic ?? s.here[['part', 'card'][i]]] : [])) /* what a signal has, when it comes out */]) // no offer opens before the pictures of all its cards are there (the lead, 2026-12-23)
    would = null; sheet.hidden = false; root.classList.add('on-road'); if (hangs && hooks()) tightens(); under(); sheet.dataset.place = place; herself(hangs && swings ? s.sits : v.seats.sits); for (const e of sheet.querySelectorAll('.tale,.has')) if (was[named(e)]) e.scrollTop = was[named(e)]; more(); tip(); beside(); fought = false; if (last) melts(last.shot)
    const news = place !== stood; stood = place; if (hangs) draws = false; if (calm) return; if (news && !hangs) rises(); if (fresh && !calm && from) return goes(last ? OPENS + 0.35 : came ? STANDS : RISES, 'lands', {}, () => {}, () => sheet.querySelector('.hangs')?.classList.remove('fresh')) /* a press that was meant for the way there ends it, and takes nothing of what then lies under it (the lead, 2026-12-23) */; if (!comes || hangs) return
    if (last) { W.draws(s.at, laneOf(s.at), OUT, last.near, () => sheet.classList.remove('backs')); sheet.classList.add('backs') }
  }
  // ------------------------------------------------ his wreck, and what can be had of it
  /** After a won fight there is no page of reward: his wreck lies alongside her and what can be had hangs over it (alongside.js, hangs.js). Not where he got away, for then nothing of him is there. */
  const wrecked = () => s.place === 'stop' && !!s.here?.won && !!s.here.offer && !s.here.won.away
  /** She lies at a wreck that nobody has opened. */
  const delves = () => s.place === 'stop' && !!s.here?.finds
  /** She lies in a foundry. */
  const forge = () => s.place === 'stop' && !!s.here?.stock
  /** The run has not begun: she lies where she was built, and one card goes with her. */
  const berthed = () => s.place === 'stop' && !s.act && !s.at && !!s.here?.offer
  /** The ships of captains she has beaten: at the first stop one says in which of them one sets out. Each plate has the captain as one met him, and beside him the ship as it begins: small, with what it has yet to earn dashed. */
  const fleet = () => (!berthed() || !s.ships || side !== 'stop' ? '' : `<div class="ships" role="group" aria-label="The ship">${['hers', ...s.ships].map((id) => { const w = words.ships[id], on = (s.want.ship ?? 'hers') === id, { beaten } = R.starters[id] ?? {}; return `<button ${s.ships.length ? `data-road="ship:${id}" aria-pressed="${on}"` : 'tabindex="-1"' /* there is nothing to choose yet */} class="${on ? 'on' : ''}"><i>${beaten ? `${mark({ kind: 'end', id: R.captain(beaten).great })}<s></s>` : ''}${starter(id)}</i><b>${esc(w.name)}</b><small>${esc(w.line)}</small></button>` }).join('')}${Object.keys(R.starters).some((id) => !s.ships.includes(id)) ? `<span class="berth" aria-hidden="true">${berth()}</span>` /* somebody's ship can lie there: that one is to be had says the place, and no word (the owner, 27 December 2026: "if you beat the boss ... you get to start in the starter version") */ : ''}</div>`)
  /** Her hull is that of the ship she has set out in, on every page of the run. */
  const sails1 = (q) => table.scene.flagship?.(R.starters[q.ship]?.great ?? null, T.arms?.(q.ship, q.parts) ?? null)
  /** What can be had here hangs in cranes. */
  const hooks = () => wrecked() || delves() || forge() || berthed()
  /** She lies at a signal. */
  const calls = () => s.place === 'stop' && !!s.here?.signal
  /** She lies at a Cover. */
  const hides = () => s.place === 'stop' && !!s.here && R.stopAt(s).kind === 'quiet'
  /** The stop has the whole page, with the place itself in it, and the map is one press away. (The lead, 2026-12-23: "every stop is one page with the place in it, and each choice is a plate at the thing it is about".) */
  const near = () => hooks() || calls() || hides()
  /** Something there is still to be said, besides where she goes, or something hangs there that was neither taken nor left, or an hour or steel is left that could be spent here. */
  const open = (v = R.see(s)) => (!!v.asks && v.asks !== 'course') || (delves() && (!!s.want.further || waiting().length > 0)) || (forge() && R.legal(s).some(({ key }) => /^(buy|plates:more|build|strike)/.test(key) && !bought(key))) || (hides() && R.legal(s).some((k) => /^(mend|clear|strip|refit)\b/.test(k.key)))
  /** This is bought already, and the same press gives it back. */
  const bought = (key) => { const [what, id] = key.split(':'), { buys = [], builds = [], strike } = s.want; return what === 'buy' ? buys.includes(id) : what === 'build' ? builds.includes(+id) : what === 'strike' && strike === id }
  /** What hangs there of a wreck and is neither taken nor left. */
  const waiting = () => s.here.finds.slice(0, s.here.shown).filter((f, i) => !f.steel && s.want.keep?.[i] === undefined)
  const stays = () => icon('left', waiting().length, { says: `She has not taken it, and it stays in the wreck: ${waiting().map((f) => (f.card ? card(f.card) : part(f.part)).name).join(', ')}.` })
  const beaten = () => s.log.findLast((q) => q.id), small = () => beaten().kind === 'fight', lies = () => (hides() ? 'Cover' : delves() ? 'The wreck' : forge() ? 'The foundry' : calls() ? 'The signal' : berthed() ? 'The berth' : small() ? 'The wrecks' : 'His wreck')
  let lot = 0 /* which of the two one sees on a phone, where the beam is shorter than what hangs on it */, again = false /* and there he looks once more at what hangs, before he has said what comes off her for his part */, swings = false /* something is on its way aboard, or back */, dips = false /* and on a phone the eye goes down to her with a part, so one sees where it is set down */
  /** Where a card belongs on her: a ship to an open bay, what flies by itself to her tubes, an order to her bridge. */
  const aboard = (id) => (R.isShip(id) ? Math.max(0, s.sits.findIndex((q) => !q)) : T.cards[plainOf[id] ?? id]?.[0] === 2 ? 'tube' : 'bridge')
  /** Of which kind a card is, and how rare. */
  const kindOf = (id) => G.kind(id)
  /** In lots, each under a line of its own: [{ asks, title, all: [{ key, on, pic, to, said, slim, face }] }]. pic null: an empty claw, and nothing is taken with it. face: the same as a card, for the page of the map. */
  function lots() {
    if (delves()) return [finds()]; if (forge()) return goods(); const { offer, one: { parts = [], crew } = {} } = s.here, both = parts.length && crew, { come, places } = R.see(s).seats, more = parts.length > 1, free = s.sits.filter((id) => !id).length
    const no = (key, name, line, on) => ({ key, on, pic: null, to: 'bridge', slim: true, said: { name, line } })
    return [{ asks: 'card', title: icon('three', null, { name: 'One card, or none', says: HAND }), all: [...offer.map((id, i) => ({ key: `card:${i}`, on: s.want.card === i, pic: card(id).pic ?? plainOf[id] ?? id, to: aboard(id), said: said(card(id), kindOf(id)) })), no('card:none', 'None', icon('card', s.deck.length, { says: 'Her deck stays as it is.' }), s.want.card === null)] },
      ...(parts.length || crew ? [{ asks: 'one', title: `${parts.length ? icon('part', null, { name: more ? 'One part, or none' : both ? 'His part, or his crew, or neither' : 'His part, or none', says: free ? 'It is bolted on at a bay of hers.' : 'All six bays are full: one of hers comes off for it.' }) : ''}${both ? '<u>/</u>' : ''}${crew ? icon('mend', null, { name: both ? 'Or his crew' : 'His crew, or none', says: 'They mend her, and stay behind.' }) : ''}`, all: [
        ...parts.map((id, i) => ({ key: `part:${i}`, on: s.want.one === `part:${i}`, pic: part(id).pic ?? id, to: places[come.indexOf(id)] ?? null /* it stays in the claw until he has said which one comes off for it */, hides: true, said: said({ tone: 'var(--bay)', ...part(id, places[come.indexOf(id)]), lies: [free ? 'part' : 'swap'] }, more && R.captain(beaten().id).parts.includes(id) ? icon('captain', null, { his: true, name: 'Off his ship', says: 'It was his. The others lay in his hold.' }) : '') })),
        ...(crew ? [{ key: 'crew', on: s.want.one === 'crew', pic: 'hisCrew', to: 'bridge', said: { name: 'His crew', tone: 'var(--bay)', line: `${icon('mend', plus(crew))}${icon('hull', `${s.hull + crew}/${s.of}`, { says: 'So much she has then.' })}` } }] : []),
        no('none', both ? 'Neither' : 'None', icon('part', `${s.sits.length - free}/${s.sits.length}`, { name: 'Parts', says: 'Her parts stay as they are, so many of six.' }), s.want.one === 'none')] }] : [])]
  }
  /** What was found in a wreck so far, and that one can look further in. row: which claw has it (alongside.js): what lies deeper in has one too, and the last of them goes in for it. */
  function finds() {
    const { finds: all, shown } = s.here, { further, seats: { come, places } } = R.see(s), free = s.sits.some((id) => !id), looks = further && icon('hull', minus(further), { harm: true, says: 'Paid at once, for one thing more.' })
    return { asks: 'keep', title: icon('unseen', null, { name: 'Any of it, or nothing', says: 'She pays for each thing she takes.' }), all: [...all.slice(0, shown).map(({ card: c, part: p, steel, hull }, row) => {
      const on = s.want.keep?.[row] === true, key = `${on ? 'leave' : 'keep'}:${row}`, costs = hull ? icon('hull', minus(hull), { harm: true, says: 'What it costs to get at it.' }) : '', tag = costs
      if (steel) return { row, key: null, on: false, pic: 'steel', to: 'bridge', said: { name: 'Steel', line: icon('steel', plus(steel), { says: 'It is hers already.' }) } }
      if (c) return { row, key, on, tag, pic: card(c).pic ?? plainOf[c] ?? c, to: aboard(c), said: said(card(c), kindOf(c) + costs) }
      return { row, key, on, tag, pic: part(p).pic ?? p, to: places[come.indexOf(p)] ?? null, hides: true, said: said({ tone: 'var(--bay)', ...part(p, places[come.indexOf(p)]), lies: [free || on ? 'part' : 'swap'] }, costs) }
    }), ...(further ? [{ row: all.length, key: 'further', on: !!s.want.further, pic: null, to: 'bridge', slim: true, said: { name: 'Look further in', line: looks } }] : [])] }
  }
  /** A price in steel. short: so much of it she has not. */
  const priced = (price, short = 0) => icon('steel', price, { harm: short > 0, name: 'Price', more: short > 0 ? `She has ${short} too little.` : '' })
  /** What is for sale, parts and cards, each with its price; and what she cannot pay now says by how much. */
  function goods() {
    const { stock, goods: cards = [] } = s.here, { then, seats: { come, places } } = R.see(s), free = s.sits.some((id) => !id), of = ({ id, price }) => {
      const key = `buy:${id}`, on = bought(key), short = on ? 0 : price - then.steel, costs = priced(price, short)
      return R.PARTS[id] ? { key, on, pic: part(id).pic ?? id, to: places[come.indexOf(id)] ?? null, hides: true, said: said({ tone: 'var(--bay)', ...part(id, places[come.indexOf(id)]), lies: [free || on ? 'part' : 'swap'] }, costs) }
        : { key, on, pic: card(id).pic ?? plainOf[id] ?? id, to: aboard(id), said: said(card(id), kindOf(id) + costs) }
    }
    return [stock.length && { asks: 'buy', title: icon('part', stock.length, { name: 'Parts for sale', says: stock.length < YARD.parts ? 'She has the others.' : 'As many as she can pay for.' }), all: stock.map(of) }, cards.length && { asks: 'goods', title: icon('card', cards.length, { name: 'Cards for sale', says: `One of each family, refitted. ${HAND}` }), all: cards.map(of) }].filter(Boolean)
  }
  /** Her hull, cut open: a press on a room that is open welds everything up to it, a steel for each, and a press on the last one that was welded takes it back. */
  function whole() {
    const { plates: n = 0 } = s.want, { hull: each } = YARD.plates, to = s.hull + n * each, can = new Set(R.legal(s).map((k) => k.key)), step = (key, sign) => `<button data-road="plates:${key}" aria-label="${key}"${can.has(`plates:${key}`) ? '' : ' disabled'}>${sign}</button>`
    const lid = (i, place) => { const k = Math.ceil((i + 1 - s.hull) / each), key = `plates:${k === n ? k - 1 : k}`; return k < 1 ? '' : `<button data-road="${key}" style="${place}" aria-label="${i + 1} hull"${can.has(key) ? '' : ' disabled'}></button>` }
    return `<div class="steps">${step('less', '\u2212')}${hull((i) => (i < s.hull ? 'on' : i < to ? 'heals' : ''), phone ? 'broad' : innerWidth < 1300 ? 'narrow' : 'wide', lid)}${step('more', '+')}</div>`
  }
  /** And what is done there to her and to her deck: steel for her hull, a ship that was lost, a card that goes. Which one is said in a list of its own (decks), for nobody chooses a card by its name alone (the lead, 2026-12-23). */
  function wares(v, top) {
    const { rebuild, strike, plates } = s.here, { plates: n = 0, builds = [], strike: out } = s.want, can = (key) => R.legal(s).some((k) => k.key.startsWith(key)), short = (price) => Math.max(0, price - v.then.steel)
    const lists = (key, name, price, got) => `<button class="hang slim ware${got.length ? ' on' : ''}" data-road="list:${key}"${can(key) ? '' : ' disabled'}><header><span>${name}</span></header><p>${got.length ? `<b>${got.map((id) => plussed(card(id).name)).join(', ')}</b>${priced(price * got.length)}` : priced(price, short(price))}</p></button>`
    return `<div class="wares" style="top:${top}px">${s.hull < s.of ? `<div class="hang slim ware welds"><header><span>Mend</span></header><p>${icon('mend', plus(Math.min((n || 1) * YARD.plates.hull, v.roof - s.hull)))}${priced((n || 1) * plates, n ? 0 : short(plates))}${sparse()}</p>${whole()}</div>` : ''}${s.wrecked.length ? lists('build', 'Build a lost ship again', rebuild, builds.map((i) => s.wrecked[i])) : ''}${lists('strike', 'Strike one card off', strike, out ? [out] : [])}</div>`
  }
  let list = null // which of them has its list open; at Cover what the list below the plates is of
  /** The list hangs on the beam in place of what is for sale, which has run on along it. */
  function decks(v) {
    const box = hooked(lots()), m = W.moored, away = (x) => x - innerWidth * 1.3, build = list === 'build', price = s.here[build ? 'rebuild' : 'strike']; m.fit({ ...box, xs: box.xs.map(away), backs: box.backs.map(([x, ...q]) => [away(x), ...q]) }); m.shows()
    const takes = phone && ((q) => (q.on ? 'Take it back' : `${build ? 'Build' : 'Strike off'} ${icon('steel', price, { on: true })}`)), html = build ? cards('build', [{ all: s.wrecked.map((id, i) => entry(id, { nth: i, key: `build:${i}`, may: R.legal(s).some((k) => k.key === `build:${i}`), on: bought(`build:${i}`), tag: bought(`build:${i}`) && 'Built again' })) }], { takes }) : strikes(takes)
    return `<div class="hangs lists" style="--beam:${Math.round(box.beam)}px;--how:${phone ? 38 : Math.round(box.top)}px;--from:${Math.round(box.top)}px"><h3 class="title">${build ? 'Build a lost ship again' : 'Strike one card off'}${priced(price)}</h3>${html}</div>`
  }
  /** Whom she has met here, and that it is over. (The lead, 2026-12-23, after a stranger took "Closing In: broken" for a fault on her: "Say 'Closing In is beaten.'") */
  const beat = () => { const q = R.stopAt(s); return s.here.won.away ? `${who(q.id).name} got away` : q.kind === 'fight' ? `${T.trades[q.trade]}: all beaten` /* "Ordnance is beaten" read as if a card of hers had lost (a fresh player, 2026-12-24) */ : `${who(q.id).name} is beaten` }
  /** A ship of theirs by its name: a small foe, or one that a captain has sent out. */
  const called = (id) => (words.kinds?.[id] ?? card(id)).name
  /** Of every card that is taken or bought. */
  const HAND = 'It is in her first hand in the next fight.'
  /** What a fight has left: whom she has beaten, and then what came of it, as signs. */
  const won = () => {
    const { steel, mended, lost, jammed, away, his, prizes = [] } = s.here.won, end = beaten(), names = (ids) => ids.map((id) => card(id).name).join(', ')
    return [esc(end.kind === 'end' ? `${who(end.id).name} ${end.id === 'match.halves' ? 'are' : 'is'} beaten` : beat()), [icon('steel', plus(steel), { says: prizes.length ? `${TAKEN.steel * prizes.length} of it for ${prizes.map(called).join(', ')}, which she has taken.` : 'Cut out of the wrecks.' }), mended && icon('mend', plus(mended)), away && his?.[0] && icon('hull', `${his[0]}/${his[1]}`, { his: true, says: 'So much hull he has left.' }),
      lost.length && icon('lost', lost.length, { harm: true, name: 'Lost for good', says: `${names(lost)}. A foundry can build ${lost.length === 1 ? 'it' : 'them'} again.` }), jammed && icon('jammed', plus(jammed), { harm: true, more: 'That fight left her half her hull or less.' /* and not "she is down to half her hull" beside 12 of 12: the end of an act has mended her (act 1 by hand, 2026-12-23) */ })].filter(Boolean).join('')]
  }
  /** The same in one line under the strip. */
  const brought = () => {
    if (berthed()) return `<p class="how"><b>${esc(ACTS[s.act].name)}</b>${onward()}</p>`; if (!s.here.won) return '' /* the page's own button names it (the lead, 2026-12-23) */
    const [title, all] = won(); return `<p class="how"><b>${title}</b>${all}</p>`
  }
  /** One of her six places: what sits there as she is told in v, and what that would take the place of. */
  function seat({ seats: { sits, places, open } }, b, would = false) {
    const id = sits[b], was = s.sits[b], isNew = would ? id && id !== was : places.includes(b); return { is: [id ? 'full' : '', isNew && (would ? 'would' : 'new'), open && !isNew && 'may'].filter(Boolean).join(' '), shows: would && isNew ? (was ? `part:${esc(was)}` : 'free') : id ? `part:${esc(id)}` : 'free', name: id ? part(id).name : 'free', html: `${id ? `<b>${esc(part(id).name)}</b>` : icon('part', null, { on: true, cls: 'free' })}${isNew && was ? `<s>${esc(part(was).name)}</s>` : ''}` }
  }
  let dives = null // on a phone, for as long as a finger lies on a part: the eye goes down to her
  /** Each of her six places, on herself: what sits there, and what comes there now. m: whoever knows where on the page they are. */
  const bays = (v, m) => `<div class="bays${v.seats.open ? ' asks' : ''}">${s.sits.map((_, b) => { const q = seat(v, b), [x, y] = m.bay(b); return `<button data-bay="${b}" ${v.seats.come.length ? `data-road="place:${b}"` : 'aria-disabled="true"'} class="${q.is}" data-shows="${q.shows}" aria-label="${esc(`${T.bays?.[b] ?? ''}: ${q.name}`)}" style="left:${Math.round(x)}px;top:${Math.round(y)}px">${q.html}</button>` }).join('')}</div>`
  /** What this stop has lies beyond her and the eye is with it, or goes there, or goes up from it to the map. from: how the fight has shown both, 'map', or null. Gives the page that lies over it, or null where the map is up. */
  function along(v, from) {
    if (!near()) { W.moors(null); return null } if (side === 'chart') { if (W.by) W.rises(true, () => sheet.classList.remove('backs')); return null }
    const page = (hooks() ? wreckage : hides() ? cover : signals)(v, from); if (!W.by) W.rises(false); return page
  }
  /** The place of the stop she is at, or is on her way to, as the map wants it (chart.js, moors). */
  const stops = () => { const { signal, card: c, part: p } = s.here; if (hides()) { const ship = own().find(R.isShip); return { key: [s.seed, s.act, s.at].join(), place: 'cover', here: { pic: ship && picOfCard(ship), jammed: s.deck.includes('jammed') } } } return { key: [s.seed, s.act, s.at].join(), place: signal, here: { pic: c && (card(c).pic ?? c), part: p } } }
  const idle = (a) => ![a.costs, a.gives].some((q) => Object.keys(q).length) // it costs nothing and gives nothing
  /** Where all of it stands on the page. */
  const laid = (v) => stand(hides() ? ways().map(() => (phone ? 118 : 262)) : v.choices.map(idle), { W: innerWidth, H: innerHeight, k: fit(), phone, under: hides(), list: hides() || listing() || (phone && !!v.seats.open), side: hides() || listing() ? (phone ? 326 : 586 * fit()) : 0 })
  /** What an hour at Cover can go to, in the order of the plates. */
  const ways = () => ['mend', ...(s.deck.includes('jammed') ? ['clear'] : []), ...(R.see(s).refits.length ? ['refit'] : []), ...(own().some(R.isShip) ? ['strip'] : [])]
  /** What is chosen at a signal wants a card of her deck named. */
  const listing = () => { const gives = calls() && s.want.pick ? SIGNALS[s.here.signal].choices[s.want.pick][2] : {}; return !!(gives.refit || gives.strike) }
  /** From each plate a thin line up to what it is about. on: what is chosen. */
  const leads = (m, box, ids, on) => ids.map((id, i) => { const to = m.about(id), { x, w } = box.cols[i]; return to ? `<g class="${on.includes(id) ? 'on' : ''}"><path d="M${Math.round(x + w / 2)} ${Math.round(box.top)}L${Math.round(to[0])} ${Math.round(to[1])}"/><circle cx="${Math.round(to[0])}" cy="${Math.round(to[1])}" r="${phone ? 4 : 6}"/></g>` : '' }).join('')
  const picOfCard = (id) => card(id).pic ?? id
  /** The place she has come to (there.js), and under it a plate for each thing one can do there: what it costs and what it gives, and a line up to what it is about. A card that has to be named for it is named over her own deck. */
  function signals(v, from) {
    const { signal } = s.here, w = s.want.pick, cards = which(), strikes = w && SIGNALS[signal].choices[w][2].strike, there = stops(), m = W.moors(there.key, s.at, laneOf(s.at), there, from), all = v.choices.map((a) => ({ ...a, slim: idle(a) })), box = laid(v), px = (q) => `${Math.round(q)}px`; m.fit(box); m.shows()
    m.choose(!w || (strikes && !s.want.strike) ? [] : [w], s.want.strike && (card(s.want.strike).pic ?? s.want.strike))
    return `<div class="hangs stand${cards ? ' lists' : ''}${v.seats.open ? ' places' : ''}" style="--how:${px(box.how)}"><h2>${esc(SIGNALS[signal].name)}</h2><svg>${leads(m, box, all.map((a) => a.id), [w])}</svg><div class="rack" style="left:${px(box.cols[0].x)};${phone && !cards && !v.seats.open ? `bottom:100px;min-height:${px(box.H - box.top - 100)}` /* right above Go, however much either has to say, and up to where the lines end */ : `top:${px(box.top)}`};column-gap:${box.gap}px;grid-template-columns:${box.cols.map((q) => px(q.w)).join(' ')}">${all.map((a) => `<button class="hang${a.slim ? ' slim' : ''}${w === a.id ? ' on' : ''}" data-road="pick:${a.id}"${R.legal(s).some((k) => k.key === `pick:${a.id}`) ? '' : ' disabled'}><header><span>${esc(a.text)}</span></header>${price(a)}</button>`).join('')}</div>${s.here.part && (!phone || v.seats.open) ? bays(v, m) : ''}${cards}</div>`
  }
  /** Cover: the same, and all that her hours can go to is on this one page: a plate for each, and under them the cards of the one that wants a card named: which can be refitted, or, at a press on its plate, which ship is broken up. */
  function cover(v, from) {
    const { bar, refits, ships, whole } = hours(v), does = (s.want.does ?? []).map((d) => d.split(':')), there = stops(), m = W.moors(there.key, s.at, laneOf(s.at), there, from), box = laid(v), px = (q) => `${Math.round(q)}px`, hour = (q) => icon('hour', QUIET[q].watches), may = (key) => (R.legal(s).some((k) => k.key === key) ? '' : ' disabled'), all = ways(), of = all.includes(list) ? list : all.find((id) => id === 'refit' || id === 'strip')
    m.fit(box); m.shows(); m.choose(does.map(([w]) => w), does.filter(([w]) => w === 'strip').map(([, id]) => picOfCard(id)).at(-1), v.then.deck.filter(R.isShip).map(picOfCard)[0])
    const most = R.mends(s) < 1, gets = (n, had = v.then.hull) => (most ? Math.max(0, Math.min(n, v.roof - had)) : n), costs = (q, gives = '') => `<p class="gives">${hour(q)}${gives}</p>`, mended = does.findIndex(([w]) => w === 'mend') /* it is done once here, and a second press takes it back */, one = (id, key, name, html) => `<button class="hang slim${of === id ? ' hung' : ''}${key.startsWith('not:') ? ' on' : ''}" data-road="${key}"${key.startsWith('list') ? '' : may(key)}><header><span>${name}</span></header>${html}</button>`
    const plates = { mend: () => one('mend', mended < 0 ? 'mend' : `not:${mended}`, 'Mend', mended < 0 && (whole || !gets(1)) ? `<p>${icon('hull', `${v.then.hull}/${s.of}`, { more: whole ? 'She is whole.' : 'No more can be mended here.' })}</p>` : costs('mend', icon('mend', plus(gets(QUIET.mend.hull, mended < 0 ? undefined : s.hull)), { more: `Once at each Cover.${mended < 0 ? '' : ' A second press takes it back.'}` /* (by hand, 2026-12-24: nothing said so) */ }) + sparse())), clear: () => one('clear', 'clear', 'Clear a Jammed card', costs('clear', icon('jammed', minus(1), { says: 'One Jammed card goes out of her deck.' }))), refit: () => one('refit', 'list:refit', 'Refit a card', costs('refit', icon('refit', 1))), strip: () => one('strip', 'list:strip', 'Break up a ship', costs('strip', `${icon('strike', 1, { says: 'The card of the ship goes out of her deck.' })}${gets(1) ? icon('mend', plus(gets(QUIET.strip.hull))) : ''}`)) }
    const takes = phone && ((q) => (q.on ? 'Take it back' : `${of === 'strip' ? 'Break up' : 'Refit'} ${icon('hour', QUIET[of].watches, { on: true })}`))
    return `<div class="hangs stand lists" style="--how:${px(box.how)}"><div class="hours" style="right:${phone ? 326 : Math.round(586 * fit())}px"><h2>Cover</h2>${bar}</div>${phone ? '' : `<svg>${leads(m, box, all, does.map(([w]) => w))}</svg>`}<div class="rack" style="left:${px(box.cols[0].x)};top:${px(box.top)};column-gap:${box.gap}px;grid-template-columns:${box.cols.map((q) => px(q.w)).join(' ')}">${all.map((id) => plates[id]()).join('')}</div>${of ? cards(of, [{ all: of === 'strip' ? ships : refits }], { takes }) : ''}</div>`
  }
  /** The wreck she has come to, as the map wants it (chart.js, moors): one like her that was broken here long ago, with her blunt bow, for it has kept this way open before her (the lead, 2026-12-24), and what lies in it, seen or not. */
  const old = () => ({ key: [s.seed, s.act, s.at].join(), him: { kind: 'her', met: { x: [50, -64, -8][s.at % 3], z: s.at % 2 ? 30 : -30 } }, hangs: [...s.here.finds.map((f, i) => ({ deep: i >= s.here.shown, pic: f.steel ? 'steel' : f.card ? card(f.card).pic ?? plainOf[f.card] ?? f.card : part(f.part).pic ?? f.part })), { pic: null }], heard: (what, ...how) => table.scene.voice[what](...how) })
  /** The foundry, as the map wants it: its walls beyond her, and all that is for sale. */
  const works = () => ({ key: [s.seed, s.act, s.at].join(), foundry: true, hangs: lots().flatMap((l) => l.all), heard: (what, ...how) => table.scene.voice[what](...how) })
  /** Where all that hangs has its place. low: on a phone the eye has gone down to her. */
  const hooked = (all, low = false) => hung([...all.map((l) => l.all.map((q) => !!q.slim)), ...(phone && forge() ? [[]] : [])], { W: innerWidth, H: innerHeight, k: fit(), phone, at: phone ? lot : null, low, less: tight + (forge() && !phone ? 52 * fit() : 0) /* what is done to her stands under it */, prizes: s.here.won?.prizes?.length ?? 0 })
  /** In a wreck she has come to a claw is where its plate is; what nobody has seen yet hangs in the one that goes in for it. */
  const rowed = (box, all) => { if (!delves()) return box; const cols = all.flatMap((l) => l.all), of = [...s.here.finds, null].map((_, row) => { const i = cols.findIndex((q) => q.row === row); return i < 0 ? cols.length - 1 : i }); return { ...box, xs: of.map((i) => box.xs[i]), backs: of.map((i) => box.backs[i]) } }
  /** What hangs over the wreck, and who lies there. */
  function wreckage(v, from) {
    const all = lots(), yard = forge(); if (lot >= all.length + (yard ? 1 : 0)) lot = 0; const asks = all[lot]?.asks, end = s.here.won && beaten(), taken = s.here.won?.prizes ?? [], new_ = !W.moored, m = W.moors([s.seed, s.act, s.at].join(), s.at, laneOf(s.at), delves() ? old() : yard || berthed() ? works() : { him: small() ? null : { kind: table.scene.shipOf(who(end.id).great), met: struck[`${s.seed}.${end.act}.${end.at}`] ?? { x: -14, z: -30 } }, hulks: small() ? taken.reduce((all, id) => (all.includes(id) ? all.toSpliced(all.indexOf(id), 1) : all), (toy.FOES_OF?.[end.id] ?? []).map((q) => q[1])) : [], prizes: taken.map((id) => bodyOf(id, words)), hangs: all.flatMap((l) => l.all), heard: (what, ...how) => table.scene.voice[what](...how) }, from)
    if (yard && list) return decks(v)
    const what = all.flatMap((l) => l.all), down = phone && ['one', 'keep', 'buy'].includes(asks) && (dips || (!!v.seats.come.length && !!v.seats.open !== again)) /* a phone has no room for the plates and for all six of her places: the eye goes down to her when he has to say for which one it comes, and else when he presses the tab once more (2026-12-25: her starboard bays lay under the edge, and no finger hung a part there) */, over = (low) => hooked(all, low), box = over(down), fits = (low) => m.fit(rowed(over(low), all)); fits(down); m.shows(); if (delves()) for (let i = 0; i <= s.here.finds.length; i++) m.finds(i, what.some((q) => q.row === i), new_)
    for (const [i, q] of what.entries()) m.takes(q.row ?? i, q.on && !!q.pic && q.to !== null, { to: q.to, hides: q.hides, now: new_ })
    const px = (q) => `${Math.round(q)}px`, press = (q, more) => (q.key === null ? `<div class="hang" ${more}>${plate(q.said)}</div>` : `<button class="hang${q.slim ? ' slim' : ''}${q.on ? ' on' : ''}${q.pic && q.to === null ? ' yet' : ''}${q.said.weld ? ' welded' : ''}" data-road="${esc(q.key)}"${q.hides ? ' data-part' : ''} ${more}${R.legal(s).some((k) => k.key === q.key) ? '' : ' disabled'}>${plate(q.said)}</button>`)
    const prizes = box.won.map((q, i) => { const all = box.won.length < taken.length ? taken : [taken[i]]; return `<div class="hang slim prize" style="left:${px(q.x)};top:${px(box.top)};width:${px(q.w)};--head:${px(box.head)};--thing:${px(box.thing)}"><header><span>${all.length > 1 ? `${all.length} ships` : plussed(called(all[0]))}</span></header><i></i><p>${icon('steel', plus(TAKEN.steel * all.length), { says: `For what she has taken: ${all.map(called).join(', ')}.` })}</p></div>` }).join('')
    const titles = all.map((l, i) => { const [a, b] = box.spans[i], on = l.all.find((q) => q.on), text = `${l.title}${phone && on ? `<small>${plussed(on.said.name)}</small>` : ''}`; return phone ? `<button data-road="lot:${i}" class="title${i === lot ? ' on' : ''}">${text}</button>` : `<h3 class="title" style="left:${px((a + b) / 2)};top:${px(box.beam)}">${text}</h3>` }).join('') + (phone && yard ? `<button data-road="lot:${all.length}" class="title${lot === all.length ? ' on' : ''}">Her hull and deck</button>` : '')
    tightens = () => { const a = phone && sheet.querySelector('.rack:not(.seats *)')?.getBoundingClientRect(), b = sheet.querySelector('.sail').getBoundingClientRect(), by = a && a.right > b.left ? Math.ceil(a.bottom + 4 - b.top) : 0; if (by <= 0) return; tight = Math.min(40, tight + by); fits(down); sheet.querySelector('.rack').style.setProperty('--thing', `${over(down).thing}px`) }
    dives = () => { fits(true); for (const e of sheet.querySelectorAll('.bays button')) { const [x, y] = m.bay(+e.dataset.bay); e.style.left = px(x); e.style.top = px(y) } sheet.querySelector('.hangs').classList.add('seats') }
    return `<div class="hangs${phone ? ` lot-${lot}` : ''}${down ? ' seats' : ''}" style="--beam:${px(box.beam)};--how:${px(box.how)}">${brought()}${phone ? `<nav class="titles">${titles}</nav>` : titles}${prizes}${plates(box, what.map((q, i) => ({ ...q, tone: q.said.tone, i: q.row ?? i })), press)}${yard && (!phone || lot === all.length) ? wares(v, Math.round(box.top)) : ''}${(delves() ? s.here.finds.slice(0, s.here.shown).some((f) => f.part) : yard ? s.here.stock.length : s.here.one?.parts.length) && (!phone || ['one', 'keep', 'buy'].includes(asks)) ? bays(v, m) : ''}</div>`
  }
  /** On a phone no plate ends under the button: where the sentences are long, what hangs there is smaller, and not the words. */
  let tight = 0, tightens = null
  /** No name of a place on her lies on a plate: where the page is low and the sentences are long it stands just under them. */
  const under = () => {
    const w = sheet.querySelector('.wares'), rack = sheet.querySelector('.hangs .rack'), all = sheet.querySelector('.hangs .cards'), go = sheet.querySelector('.sail'), own = sheet.currentCSSZoom ?? 1; if (w && !phone && rack) w.style.top = `${rack.offsetTop + rack.offsetHeight + 14}px`
    const e = w ?? rack, low = e ? e.offsetTop + e.offsetHeight : 0; if (all) { const { style } = all.parentNode; if (rack) { style.setProperty('--low', `${low}px`); style.setProperty('--from', `${low + (phone ? 4 : 12)}px`) } style.setProperty('--go', `${Math.round((sheet.getBoundingClientRect().bottom - go.getBoundingClientRect().top) / own) + 10}px`); if (!phone) trims(all.querySelector('.large')) } // the list begins under the plates, and what it shows large ends over Go
    if (e) for (const b of sheet.querySelectorAll('.bays button')) b.style.top = `${Math.max(b.offsetTop, low + b.offsetHeight / 2 + 6)}px`
  }
  /** Something as it hangs on the beam, for where only its picture is: a plate as in every list (list.js). */
  const tiled = ({ name, cost, tone, weld, line }, pic, { key = null, on = false, tag = '' } = {}) => tile({ key, tag, may: key === 'side:stop' || R.legal(s).some((k) => k.key === key), cls: [on && 'on', weld && 'welded'].filter(Boolean).join(' '), tone, name, cost, pic, line })
  /** On the page of the map: what has been taken stays to be read, and a press leads back to where it hung. What is still open can be taken there as well. */
  function had() {
    const plate_ = (q, key) => tiled(q.said, q.pic, { ...q, key }), row = (title, all) => (all.length ? `<div><h3>${title}</h3><div class="rows">${all.join('')}</div></div>` : ''), back = (q) => plate_(q, 'side:stop'), is = (l) => l.all.filter((q) => q.on)
    return `<div class="cards had">${forge() ? row('Bought', lots().flatMap(is).map(back)) : lots().map((l) => (is(l).length && !delves() ? row(is(l)[0].pic ? 'Taken' : 'Nothing taken', is(l).map(back)) : row(l.title, l.all.map((q) => plate_(q, q.key))))).join('')}</div>`
  }
  /** Something of the wreck was taken or left: it swings aboard, and when nothing is open any more the eye goes up to the map by itself. Nobody waits for it: any press meanwhile counts as ever. */
  function swung(what, arg) {
    const v = R.see(s), next = !open(v) && what !== 'leave' && arg !== 'less' && !(forge() && !bought(`${what}:${arg}`) && what !== 'plates') /* who puts back is not done */, l = phone && wrecked() && ['one', 'place'].includes(v.asks) ? 1 : lot, over = () => { swings = dips = false; if (sheet.hidden || !near()) return; if (next) { side = 'chart'; asked = false } lot = l; if (next || phone) draw(); else herself(v.seats.sits) }
    if (calls() || hides()) { if (next) { if (calm) return void setTimeout(over); swings = true; W.plays(TAKES, null, over) } return } // it is seen being done
    if (arg === 'none') table.scene.voice.empties(what === 'card' ? 0 : 0.7); if (calm) return void setTimeout(over); swings = true; dips = phone && (what === 'part' || what === 'place' || (what === 'keep' && !!s.here.finds[arg].part) || (what === 'buy' && !!R.PARTS[arg])); W.plays(SWINGS, null, over)
  }
  /** What was cut out of the wrecks goes to her steel from where they lie, a splinter for each step of the number, and it runs up as they land. A press, and all of it is there. (The Mac's list, 2026-12-23: "20 runs to 30, clanking".) */
  function gathers(lie, n) {
    const coin = sheet.querySelector('.rd-top .coin'), num = coin?.querySelector('b')?.firstChild, mark = coin?.querySelector('.ic-pic'); if (!num || !mark || !lie.length || sheet.hidden) return
    const to = mark.getBoundingClientRect(), o = sheet.getBoundingClientRect(), k = sheet.currentCSSZoom ?? 1, many = Math.min(n, 10), r = (i, j) => (Math.sin(i * 127.1 + j * 311.7) * 43758.5453 % 1 + 1) % 1, all = []; let came = 0, is = (q) => { num.data = String(s.steel - n + Math.round(n * q / many)) }; is(0)
    for (let i = 0; i < many; i++) {
      const [x, y] = lie[i % lie.length], a = [x + (r(i, 1) - 0.5) * 70, y + (r(i, 2) - 0.5) * 50], b = [to.left + to.width / 2, to.top + to.height / 2], e = document.createElement('i'), turn = r(i, 3) * 360, at = (q, up) => `translate(${((a[0] + (b[0] - a[0]) * q - o.left) + up * (r(i, 4) - 0.5) * 160) / k}px,${((a[1] + (b[1] - a[1]) * q - o.top) - up * 50) / k}px) rotate(${turn + 300 * q * (r(i, 5) - 0.5)}deg)`; e.className = 'cut'; e.style.setProperty('--n', i % 3); sheet.append(e)
      const f = e.animate([{ transform: `${at(0, 0)} scale(.6)`, opacity: 0 }, { transform: `${at(0.03, 0.1)} scale(1.5)`, opacity: 1, backgroundColor: 'var(--foe)', offset: 0.14, easing: 'cubic-bezier(.5,0,.8,.5)' }, { transform: `${at(0.45, 1)} scale(1.15)`, backgroundColor: 'var(--foe-mark)', offset: 0.62, easing: 'linear' }, { transform: `${at(1, 0)} scale(.55)`, opacity: 1, backgroundColor: 'var(--her-edge)' }], { duration: 560 + 90 * r(i, 6), delay: 60 + 62 * i, fill: 'both' }); all.push(f)
      f.finished.then(() => { e.remove(); is(++came); if (came === many || came % 2) table.scene.sound('clank', null, 0, came / many); mark.animate([{ scale: '1.55', filter: 'brightness(1.8)' }, { scale: '1', filter: 'none' }], { duration: 180, easing: 'ease-out' }) }, () => {})
    }
    addEventListener('pointerdown', () => { for (const f of all) f.finish() }, { once: true, capture: true })
  }
  /** What is said of a new stop comes up. */
  function rises() { sheet.querySelector('section.here').animate(phone ? [{ opacity: 0 }, {}] : [{ opacity: 0, translate: '0 28px' }, {}], { duration: 380, easing: 'cubic-bezier(.2,.7,.3,1)' }) }
  let stood = null // the stop the page showed last
  /** A text that is longer than its place shows that it goes on. */
  const more = () => { for (const e of sheet.querySelectorAll('.tale,.has')) e.classList.toggle('more', e.scrollTop + e.clientHeight < e.scrollHeight - 2) }
  /** The stop she is ordered to. */
  const ordered = () => { const { course: c } = R.see(s); return s.place !== 'stop' && !flat ? null : c.next !== null ? `${s.at + 1}.${c.next}` : s.at === rows() ? `${s.at + 1}.0` : null }
  /** What the stop under the pointer is and gives, or the one that was tapped; and while there is none, the one she is ordered to, as if it were. (The lead, 2026-12-23.) */
  function tip() {
    const { course: c } = looked(), e = sheet.querySelector('.tip'), here = over ?? ordered(); if (!e || sailing) return; for (const q of sheet.querySelectorAll('.stop.told')) if (q.dataset.stop !== here) q.classList.remove('told'); if (!here) { e.hidden = true; if (phone) apart(); return } sheet.querySelector(`[data-stop="${here}"]`)?.classList.add('told'); if (phone) apart()
    const [at, l] = here.split('.').map(Number), q = stopOn(here), alter = at === s.at + 1 && s.ordered !== null && c.nexts.includes(l) && l !== s.ordered
    e.classList.toggle('points', here === over); e.innerHTML = gives(q, at); table.smalls?.now([...e.querySelectorAll('[data-small]')].map((i) => i.dataset.small)) /* a number without its picture says nothing (the lead, 2026-12-24) */; table.faces?.now([...e.querySelectorAll(here === over ? '.part>[data-pic]' : '[data-pic]')].map((i) => i.dataset.pic)) /* the page is new. Under the pointer only the few parts are waited for */; if (alter) (e.querySelector('.tp-who p') ?? e.querySelector('.tp-who')).insertAdjacentHTML('beforeend', turned({ name: 'Turned off her way', says: 'She is on her way to another stop. To turn her to this one costs so much hull.' })); e.hidden = false
  }

  /** On a phone a short fight says its kind behind "Fight". Where that would run into the name of the stop before or after it, the kind stands below as it does at the desk, and first at the one that has no price there. (The lead, 2026-12-23.) */
  function apart() {
    const all = [...sheet.querySelectorAll('.stop:is(.named,.told,.end):not(.last)')], place = (e) => e.querySelector(':scope>span:not(.port)').getBoundingClientRect(); for (const e of all) e.classList.remove('low')
    for (const e of all.filter((q) => q.matches('.fight')).sort((a, b) => a.matches('.alter') - b.matches('.alter'))) { const a = place(e); if (all.some((o) => { const b = place(o); return o !== e && a.left < b.right + 4 && b.left < a.right + 4 && a.top < b.bottom && b.top < a.bottom })) e.classList.add('low') }
    if (phone) for (const [i, e] of all.entries()) if (e.matches('.captain')) { const a = place(e); if (all.slice(0, i).some((o) => { const b = place(o); return !o.matches('.low') && a.left < b.right + 8 && b.left < a.right + 8 && a.top < b.bottom && b.top < a.bottom })) e.classList.add('low') } // "Long Fuse 9 Interceptor" read as one line (a player by hand, 28 December 2026)
  }

  let looks = null // the name or the bay the pointer is on, or that was tapped last: 'card:id', 'part:id' or 'free'
  /** What a name in a list or a bay of her hull stands for, whole, beside it. (The lead, 2026-12-23.) */
  function beside(e = looks && sheet.querySelector(`[data-shows="${looks}"]`)) {
    const on = sheet.querySelector('.beside'); looks = e?.dataset.shows ?? null; if (!on) return; on.hidden = !e || !!sailing; if (on.hidden) return
    const [what, id] = looks.split(':'), { come, open } = R.see(s).seats, hung = e.matches(':is(.berths,.bays) [data-road]:not(.new)') && (open ?? come.at(-1)); if (what !== 'free') table.faces?.now([(what === 'part' ? part(id) : card(id)).pic ?? id])
    on.classList.toggle('plain', id === 'jammed'); on.innerHTML = what === 'free' ? `<p>${hung ? `${esc(part(hung).name)} can hang here. The bay works as before.` : 'A free bay: a part can sit here.'}</p>` : `${what === 'part' ? partFace(id, e.dataset.bay) : cardFace(id, card(id))}${hung ? `<p>Comes off for ${esc(part(hung).name)}, and is gone</p>` : ''}` // what a place takes, said on the place: a free one nothing at all (a fresh player, 2026-12-23: "Side Plates costs me the port stern bay for good. I only understood that now")
    const a = e.getBoundingClientRect(), b = on.getBoundingClientRect(), over = e.closest('.berths,.strike')?.getBoundingClientRect().top ?? a.top, under = e.matches('.rd-top *'), rack = !phone && e.matches('.bays *') && sheet.querySelector('.rack') /* beside what stands pale at her seat, and under the plates */, side = 240 * fit(), left = phone ? (a.left > innerWidth / 2 ? a.left - b.width - 10 : a.right + 10) : rack ? (a.left + a.width / 2 + side + b.width < innerWidth - 260 ? a.left + a.width / 2 + side : a.left + a.width / 2 - side - b.width) : a.left + a.width / 2 - b.width / 2, top = under ? a.bottom + 10 : phone ? a.top + a.height / 2 - b.height / 2 : rack ? Math.max(rack.getBoundingClientRect().bottom + 14, a.top + a.height / 2 - b.height / 2) : over - b.height - 10 /* over her whole hull or the whole list: nothing one could press next lies under it */
    on.style.left = `${Math.max(8, Math.min(innerWidth - b.width - 8, left))}px`; on.style.top = `${Math.max(phone ? 44 : 8, Math.min(innerHeight - b.height - 8, top))}px`
  }

  let would = null // what the pointer is on, where a press on it would hang a part on her
  /** What the pointer is on hangs at her hull already, where it would go: a part that lies here at its bay with its name, and at a bay whatever would hang there. Nothing is taken by it. (The lead, 2026-12-23: "hangs at her hull where it would go when it is pointed at".) */
  function hangs(q) {
    const key = q && !q.matches('.on,.new,:disabled') && R.legal(s).some((k) => k.key === q.dataset.road) ? q.dataset.road : null; if (key === would || sailing) return; const was = would; would = key
    const now = R.see(s), v = key ? R.see(R.step(s, key).state) : now; if (W?.by) return seated(v, now, !!key); const box = sheet.querySelector('.berths'), bay = (k) => k?.startsWith('place:'); if (!now.seats || !box || (key && String(v.seats.sits) === String(now.seats.sits) && !was)) return
    if (!bay(key) || (was && !bay(was))) { box.outerHTML = berths(bay(key) ? now : v); } herself(v.seats.sits) // under the pointer no bay is made anew
  }

  /** The same over his wreck: a part that is pointed at stands pale on her own deck, at the seat it would have there, and its name says so, with the name of whatever comes off for it; where all six are taken, each of them may be the one. (The lead, 2026-12-23: "the one question this page can answer that a list never could".) */
  function seated(v, now, would) {
    const comes = would ? v.seats.sits.flatMap((id, bay) => (id && id !== now.seats.sits[bay] ? [{ id, bay }] : [])) : []; W.moored.shows(comes); herself(v.seats.sits.map((id, b) => (comes.some((q) => q.bay === b) ? null : id)))
    for (const e of sheet.querySelectorAll('.bays button')) { const q = seat(would ? v : now, +e.dataset.bay, comes.some((c) => c.bay === +e.dataset.bay)); e.className = q.is; e.dataset.shows = q.shows; if (e.innerHTML !== q.html) e.innerHTML = q.html } sheet.querySelector('.bays')?.classList.toggle('asks', !!(would ? v : now).seats.open); sheet.classList.toggle('lit', comes.length > 0 || !!(would ? v : now).seats.open); under()
  }

  // ------------------------------------------------ going on
  function enter() { over = null; view = null; ended(); if (s.place === 'fight') { hide(); begins = true; table.begin(s.fight) } else if (s.end) ends(); else { lot = tight = 0; again = false; list = null; if (swings) W.stops(); swings = dips = false; asked = false; side = near() && (open() || forge() || (delves() && R.see(s).further)) ? 'stop' : 'chart'; draw() } }
  /** A fight that is over has its page before anything else, wherever he comes from. */
  function ended() { if (s.place === 'fight' && toy.over(s.fight)) { s = host ? host.run() : R.stands(s, s.fight, true); keep(); meets(); const n = s.here?.won?.mended; if (n) table.scene.voice.mends(n) } }
  /** Go: what he has taken goes where it belongs (take.js), then she goes along her lane to the next stop. The run stands at the next stop from the press on, and any press shows the end of both. */
  function sails(then) {
    const was = s, maps = () => { if (phone && side !== 'chart') { const top = sheet.querySelector('.rd-top'); s = was; side = 'chart'; draw(); s = then; sheet.querySelector('.rd-top').replaceWith(top) } }, off = () => {
      maps()
      const place = !calm && near() && !wrecked() ? (delves() ? old() : forge() ? works() : stops()) : null, fights = !calm && then.place === 'fight', q = R.stopAt(then), meets = fights && q.kind !== 'fight', seconds = meets ? MEETS : fights ? INTO : SAILS
      W.sails([then.at - 1, laneOf(then.at - 1)], [then.at, laneOf(then.at)], seconds, fights ? waits(then.fight, q.kind !== 'captain') : null, place)?.fit(hooks() ? rowed(hooked(lots()), lots()) : laid(R.see(s))) /* she comes to a place, and the eye comes down to it while she goes */; if (!fights) table.scene.voice.plays('map') /* what was heard at the stop stays behind */; table.scene.voice.sails(seconds, meets ? 'meets' : fights ? 'into' : 'on'); if (fights) goes(seconds + 0.02 /* the last picture of it is drawn */, `sailing dives${meets ? ' meets' : ''}`, {}, into); else { const next = then.place === 'fight' ? enter : comes; goes(seconds, `sailing${place ? ' dives' : ''}`, {}, next, next) }
    }
    if (over) { over = null; tip() } const from = [s.at, laneOf(s.at)], took = calm ? null : takes(), later = phone && side !== 'chart' /* there the map comes up only now */, sent = () => (calm ? null : sends(then.left.slice(was.left.length), from)), flies = (all, next) => { const list = all.filter(Boolean); if (list.length) goes(Math.max(...list.map((q) => q.len)), 'taking', { at: (t) => list.forEach((q) => q.at(t)), end: () => list.forEach((q) => q.end()) }, next, then.place === 'fight' ? enter : () => { off(); W.now(); sailing.done() }); else next() }, first = [took, !later && sent()]; s = then; keep(); flies(first, later ? () => { maps(); flies([sent()], off) } : off)
  }
  /** He who held the end of an act is broken: the eye goes up from the two of them to the map of that act, and whoever has followed her goes by her and out through the gap. After the last one all go, and that gap is open. Then comes what comes after it; a press shows that at once. was: the run as it stood in the fight. (The lead, 2026-12-24.) */
  function through(was, near, then) {
    const now = s, shot = table.scene.shot(), last = now.end === 'won', q = now.log.at(-1); if (near.him?.end) lain(q, near.him.end)
    s = was; folds(); floats(); paints(everyWay(() => 0.12), () => 0.3, near.him?.end ?? { x: 0, z: 0 }); s = now
    sheet.className = 'road through'; sheet.innerHTML = ''; sheet.dataset.place = ''; sheet.hidden = false; root.classList.add('on-road'); melts(shot); W.fit([0, 0, innerWidth, innerHeight], [was.at - 3.6, was.at + 0.7]) /* nothing else is on the page, and what there is to see is at the end of the act */; W.draws(was.at, null, OUT, near)
    let gone = false; const after = () => { const shot = table.scene.shot(); sheet.classList.remove('through'); then(); melts(shot) }; goes(last ? 5.2 /* the picture that stays with whoever has done it: a breath longer (the lead, 2026-12-24) */ : 3, 'leaving', { at: (t) => { if (gone || t < OUT * 0.4) return; gone = true; W.leaves(last) } }, after, after)
  }
  /** She has come to a stop: one hears which it is, and its page is there. */
  function comes() { table.scene.voice.lands(R.stopAt(s).kind); enter() }
  /** What she leaves lying goes to him, for he has it from now on (../../run/road.mjs, holds): its small picture flies the whole way over the map to where he lies, while what she takes goes to her. No more than three, for more says no more. (The lead, 2026-12-24.) */
  function sends(ids, from) {
    if (!ids.length || trial) return null; const pics = ids.slice(0, 3).map((id) => (words.parts?.[id] ?? words.cards?.[id])?.pic ?? id), box = sheet.getBoundingClientRect(), [ax, ay] = W.px(...from), [bx, by] = W.last, EACH = 0.07, FLY = 0.52; table.faces?.now(pics)
    const all = pics.map((pic) => { const e = document.createElement('i'); e.className = 'sent'; e.dataset.pic = pic; sheet.append(e); return e }), at = (t) => all.forEach((e, i) => { const q = Math.max(0, Math.min(1, (t - i * EACH) / FLY)), k = q * q * (3 - 2 * q); e.style.opacity = Math.min(1, q * 8, (1 - q) * 8); e.style.transform = `translate(${ax + (bx - ax) * k - box.left}px, ${ay + (by - ay) * k - box.top - (phone ? 40 : 90) * Math.sin(Math.PI * k)}px) translate(-50%, -50%) scale(${1 - 0.6 * k})` }); at(0)
    return { len: FLY + EACH * (all.length - 1) + 0.06, at, end: () => all.forEach((e) => e.remove()) }
  }
  /** What there is to see of what was taken, or null. */
  function takes() {
    const all = (sel) => [...sheet.querySelectorAll(sel)], one = (sel) => sheet.querySelector(sel), w = s.want, h = s.here, { come, places } = R.see(s).seats, deck = one('[data-road="view:deck"]'), sits = [...s.sits], [hull, steel, cards] = [one('.homes b').firstChild, one('.coin b').firstChild, deck.querySelector('b').firstChild]
    const made = (html) => { const e = document.createElement('div'); e.className = 'cards had'; e.innerHTML = html; const g = W.by && W.moored?.gets; return { from: e, at: g ? { getBoundingClientRect: () => ({ left: g[0], top: g[1], width: 0, height: 0 }) } : one('.answer.on') } } /* out of the place, where it stands there (places.js) */
    const lifted = (e) => { const from = document.createElement('div'), all = document.createElement('div'), own = sheet.currentCSSZoom ?? 1; all.className = 'cards'; all.style.display = 'block'; all.style.zoom = (e.currentCSSZoom ?? 1) / own; from.style.width = `${e.getBoundingClientRect().width / own}px`; all.append(e.cloneNode(true)); from.append(all); e.style.visibility = 'hidden'; return { from, at: e } } // out of its list, which ends where the page does
    const is = R.see(s).then, goes = hooks() ? [] /* it has swung aboard already */ : [
      ...come.map((id, i) => { const to = one(`.berths [data-bay="${places[i]}"]`) ?? one('.homes .rooms') /* a phone has no room for her six places */; to.classList.add('waits'); return { ...made(tiled(said({ tone: 'var(--bay)', ...part(id) }), part(id).pic ?? id)), to, how: 'bay', lands: () => { to.classList.remove('waits'); sits[places[i]] = id; herself(sits) } } }),
      ...(w.pick && SIGNALS[h.signal].choices[w.pick][2].card ? [{ ...made(tiled(said(card(h.card)), picOfCard(h.card))), to: deck, how: 'deck', lands: () => { cards.nodeValue = String(s.deck.length + 1) } }] : []),
      ...(hides() ? all('.watches .done') : []).map((from) => (/^mend/.test(w.does[+from.dataset.road.slice(4)]) ? { from, to: one('.homes .rooms'), how: 'hull' } : { from, to: deck, how: 'deck' })),
      ...(calls() ? all('.cards .one.on') : []).map((e) => ({ ...lifted(e), to: deck, how: 'deck' })),
    ]
    let lights = s.hull; const up = is.hull > s.hull, marks = (up ? all('.homes i.heals') : all('.homes i.dims').reverse()).map((e) => ({ e, is: up ? 'on shuts' : '', n: () => { hull.nodeValue = String(lights += up ? 1 : -1) } }))
    if (!goes.length && !marks.length && is.steel === s.steel) return null
    herself(sits); all('.rd-top em').forEach((e) => e.remove()); return take(sheet, { goes, marks, counts: is.steel === s.steel ? [] : [{ e: steel, from: s.steel, to: is.steel }], heard: table.scene.sound })
  }
  /** Something is seen for so many seconds by the clock of the map; then, or at any press, the end of it stands there. how: 'taking' goes on to `next`, and a press leaves that out as well. */
  let pressed = null // the press that is being answered: the one that sends her on is not one that ends her way
  function goes(seconds, how, { at, end } = {}, next = enter, skip = enter) {
    const over = (then) => { sailing = null; W.stops(); end?.(); sheet.classList.remove(...cls); then() }, cls = how === 'taking' ? ['sailing', how] : how.split(' ')
    sheet.classList.add(...cls); for (const e of sheet.querySelectorAll(/^(sailing|taking)/.test(how) ? '.beside' : '.tip,.beside')) e.hidden = true /* what is said of the stop she goes to stays until the eye comes down there, and no place stands empty (the lead, 2026-12-24) */; sailing = { by: pressed, done: () => { table.scene.voice.cut(); over(() => { W.now(); skip() }) } }; W.plays(seconds, at, () => over(next === enter ? () => { W.now(); enter() } : next))
  }
  let asked = false // he has asked for the map himself, and Escape leads back from it
  function act(key) {
    const [what, arg] = key.split(':')
    if (what === 'view') { view = arg || null; return draw() }
    if (what === 'side') { if (swings) W.stops(); swings = dips = false; side = arg; asked = arg === 'chart'; return draw() }
    if (what === 'list') { list = arg || null; return draw() }
    if (what === 'lot') { again = lot === +arg && !again; lot = +arg; return draw() }
    if (key === 'early') return early(); if (key === 'undo') return undo()
    if (!R.legal(s).some((k) => k.key === key)) return; again = false
    const was = s, idle = backs(key) && alike(R.step(s, key).state.want, s.want) /* it is chosen already: the page goes on, and Undo has nothing more to take back */, then = idle ? s : host ? host.step(key) : R.step(s, key).state; if (!then) return; if (!idle && !host) past = backs(key) ? [...since(), { s: was, key, then }] : []; if (key === 'sail') return sails(then)
    if (then.hull > s.hull) table.scene.voice.mends(then.hull - s.hull)
    if (what === 'refit' && !calm) welding = arg
    const fewer = what === 'plates' && (then.want.plates ?? 0) < (s.want.plates ?? 0)
    s = then; keep(); const hangs = near() && side === 'stop' && ['card', 'part', 'crew', 'none', 'place', 'pick', 'refit', 'strike', 'mend', 'clear', 'strip', 'keep', 'leave', 'buy', 'build', 'plates'].includes(what); if (what === 'look') side = 'stop'; if (forge() && (what === 'strike' || (what === 'build' && !R.legal(s).some((k) => k.key.startsWith('build') && !bought(k.key))))) list = null /* and what is for sale comes back */; if (hangs) swung(what, what === 'none' ? 'none' : fewer ? 'less' : arg); draw(); if (welding) welds(); welding = null
  }
  // ------------------------------------------------ Undo
  // "I would like undo to be *much* more generous in regular mode, basically all the way up to the last act boss! It should also let you undo shopping decisions and choices when you haven't moved on yet" (the owner, 2026-12-24, for every game.) So every choice at a stop is taken back by one press, the latest first, until she sails, on Hard as on Regular; only Go and a further look into a wreck stand (../../run/undo.mjs). How much further it goes back on Regular is the shell's.
  const undoName = undoNames(R, words, T.bays)
  /** What Undo takes back now, by its name, or null. */
  const undoes = () => { if (!on || !s) return null; if (host) return host.takes(); const all = since(); if (!all.length) return null; const q = all[undone(all.map((q) => q.key)).named]; return undoName(q.s, q.key) }
  /** It stands at one place on every page of a stop and on the map, with what it takes back, as in a match. */
  const undoB = () => { const what = undoes(); return `<button class="undo" data-road="undo"${what === null ? ' disabled' : ''}><span>${what === null ? 'Undo' : takesBack(what === 'the turn' ? 'the last turn of the fight' /* it is over, and here stand the finds (a player by hand, 28 December 2026) */ : what, phone)}</span>${HIT}</button>` }
  function undo() {
    const was = s; do { if (host) { if (!host.undo()) break; s = host.run() } else { const all = since(); if (!all.length) break; const n = all.length - undone(all.map((q) => q.key)).steps; s = all[n].s; past = all.slice(0, n) } } while (alike(s, was) && undoes() !== null) /* a run of the slider that came back to where it began is no choice */
    if (s === was) return; keep(); table.scene.sound('taken'); shown(was)
  }
  /** What stands now was not come to by going on: it was taken back to. So it is there at once, with no way to it, no card that flies in and no steel that is counted, and at a stop the page is open where the choice was made that can now be made again. was: what stood there before. */
  function shown(was) {
    if (swings) W.stops(); swings = dips = again = asked = draws = fought = false; over = view = welding = null; if (flat) folds(); const panel = root.querySelector('.tb-panel'); if (table.scene.flying) table.scene.lands(); panel.hidden = true; if (panel.querySelector('.ends')) panel.innerHTML = ''; root.querySelectorAll('.tb-last').forEach((q) => q.remove()) /* they would go out over what stands there now */
    if (s.place === 'fight') { hide(); begins = true; return table.begin(s.fight, undefined, null, true) } if (s.end) return ends()
    const { act, at } = s, a = was?.want ?? {}, b = s.want, place = [s.seed, act, at].join(), here = was?.place === 'stop' && [was.seed, was.act, was.at].join() === place, other = here ? Object.keys({ ...a, ...b }).filter((k) => !alike([a[k]], [b[k]])) : [], is = (...all) => all.some((k) => other.includes(k)), way = is('next', 'after')
    side = near() && !way && (other.length || open() || forge()) ? 'stop' : 'chart'; stood = sheet.dataset.seen = place
    const spent = (a.does ?? []).find((d, i) => d !== b.does?.[i]) ?? (b.does ?? []).find((d, i) => d !== a.does?.[i]), hour = spent?.split(':')[0]; list = forge() ? (is('strike') ? 'strike' : is('builds') ? 'build' : null) : /^(refit|strip)$/.test(hour) ? hour : here ? list : null
    if (hooks()) { const all = lots(), turned = [...(a.buys ?? []), ...(b.buys ?? [])].find((id) => (a.buys ?? []).includes(id) !== (b.buys ?? []).includes(id)), asks = is('card') ? 'card' : is('one') ? 'one' : is('keep', 'further') ? 'keep' : turned ? (turned in R.PARTS ? 'buy' : 'goods') : is('places') ? (forge() ? 'buy' : delves() ? 'keep' : 'one') : null, i = is('plates', 'strike', 'builds') ? all.length : all.findIndex((l) => l.asks === asks); lot = i < 0 ? 0 : i } tight = 0
    draw(); W.now()
  }
  /** Go is pressed and something is still to be said: Go is heavy and stops (press.js), and what is asked for lights up once. (The lead, 2026-12-23: "let the thing that is asked for stir once when Go is pressed too early", and "Here nothing shakes".) */
  function early() {
    if (pressed?.type === 'keydown') table.balks(sheet.querySelector('.sail'))
    const at = wrecked() && phone && side === 'stop' ? { card: 0, one: 1, place: 1 }[R.see(s).asks] : lot; if (at !== undefined && (at !== lot || again)) { lot = at; again = false; draw() } // what is asked for hangs further along the beam
    const e = sheet.querySelector({ card: ':is(.had,.rack)', one: ':is(.had,.rack)', pick: ':is(.answers,.stand .rack)', refit: '.cards .all', strike: '.cards .all', place: '.berths,.bays', course: '.chart' }[R.see(s).asks]); if (!e) return
    e.classList.remove('stirs'); void e.offsetWidth; e.classList.add('stirs')
  }
  const taped = () => { const m = s?.log.at(-1)?.match; const all = m?.keys?.length ? R.replay(m) : null; return all && toy.over(all.at(-1).state) ? all : null } // of a match that an older build has kept from its middle on, or under other rules, nothing
  /** Every wound of the run (../shadow/wounds.mjs), the last one last, and at which stop. What an older build has not kept by whom is a wound somewhere on her, without a word. */
  const wounds = () => s.log.flatMap((q) => (q.hurt ?? (q.id && q.before > q.left ? [{ n: q.before - q.left, at: [((q.act * 5 + q.at * 3) % 7) - 3, q.at % 2 ? 1 : -1] }] : [])).map((h) => ({ ...h, stop: q })))
  /** Who did it, as he reads it at the hole: what it was, and of a captain's whose. */
  const did = ({ by, stop: q }) => { const it = { gun: 'guns', ram: 'ram', rubble: 'rubble' }[by] ?? words.kinds?.[by]?.name ?? by; return by === 'rubble' ? 'Rubble' : q.kind === 'fight' ? it : `${owns(who(q.id).name)} ${it}` }
  const stopOf = (q) => `Act ${q.act + 1}, ${q.kind === 'end' ? 'the end' : `stop ${q.at}`}`
  /** The one that killed her is the last of them, for that one burns: of the last turn the hardest of those that the line under the headline names. */
  function burning(all, { by: told }) {
    const q = s.log.at(-1), mine = all.filter((h) => h.stop === q), turn = Math.max(...mine.map((h) => h.turn)), side = (h) => (h.bay >= 0 ? (h.bay < 3 ? 'port' : 'starboard') : h.at[0] > 0 ? 'bow' : 'stern'), it = mine.filter((h) => h.turn === turn && told.some((t) => t.by.includes(h.by) && (t.side === side(h) || t.side.startsWith('falls')))).sort((a, b) => b.n - a.n)[0]; return it ? [...all.filter((h) => h !== it), it] : all
  }
  /** Which of them have a word: the last one, then the hardest, and nobody twice at one stop. */
  function named(all, lost) { const burns = lost ? all.length - 1 : -1, had = new Set(); return [burns, ...all.keys()].filter((i, k) => i >= 0 && (!k || i !== burns)).sort((a, b) => (b === burns) - (a === burns) || all[b].n - all[a].n || b - a).filter((i) => { const { by, stop: q } = all[i], key = `${by} ${q.act} ${q.at}`; return by && !had.has(key) && had.add(key) }).slice(0, phone ? 6 : 8) } // of a phone's six the three that have the best places (after.js, lays)
  let holes = null // where each hole is in the window, and where she is
  const lay = () => { const box = root.querySelector('.ends .holes'); if (box && holes) lays(box, ...holes, phone) }
  /** What the button on the last page does with this run (client/window.ts, `kept`): its word, and what stands under it. */
  const KEEPS = { keep: ['Keep this run', 'In this browser'], open: ['Look at this run', 'Kept'], full: ['Save this run', 'As a file: no room is left'], shut: ['Save this run', 'As a file: nothing is stored'] }, keepB = () => { const is = host?.kept?.(); return is ? `<button data-road="keep" data-is="${is}">${KEEPS[is][0]}<small>${KEEPS[is][1]}</small></button>` : '' }
  /** The run is over: she herself as it has left her, every wound at its place (after.js). How far she came, what killed her, and how to begin again. What she had with her is one press away. */
  function ends() {
    hide(); const past = toy.over(table.state) ? null : taped(); if (past) { begins = true; table.begin(past.at(-1).state) } // the page was opened again since: she lies as that match left her
    table.scene.voice.plays(s.end === 'won' ? 'title' : 'wreck')
    const him = toy.over(table.state) && table.seen.him, fights = s.log.filter((q) => q.id && q.left && !q.away).length, small = s.fighting && s.at <= rows() && !him ? `: ${esc(fight(s.fighting).name)}` : '', lost = s.end === 'lost', end = lost ? table.felled() : null, all = lost ? burning(wounds(), end) : wounds()
    table.ends(`<h2>${lost ? 'She is beaten.' : 'The way is open.' /* what stands behind her: the last gap, and the freighters going through ("She is through": a stranger asked through what, 27 December 2026) */}</h2>${lost ? `<p class="fell">${esc(end.line)}</p>` : ''}<p>${lost ? `${esc(where(s))}${small}.` : `${esc(who(last().id).name)} is beaten.`}</p><p class="counts">${him ? icon('hull', `${esc(him.name)} ${him.hull}/${him.hullMax}`, { his: true, name: him.name, says: 'What was left of his hull.' }) : lost ? '' : icon('hull', `${s.hull}/${s.of}`, { says: 'What is left of her hull.' })}${icon('won', `${fights} won`)}</p>
      <div class="holes" data-over="${phone ? 0.15 : 0.27}" data-under="${phone ? (lost ? 0.68 : 0.86) : 0.79}" data-most="${phone ? 3 : 8}"><svg></svg><em data-afar="freighters">Freighters</em>${lost ? `<em data-afar="him">${esc(who(last().id).name)}</em>` : ''}${named(all, lost).map((i) => `<p data-hole="${i}" class="${lost && i === all.length - 1 ? 'burns' : ''}"><small>${stopOf(all[i].stop)}</small><b>${esc(did(all[i]))}</b></p>`).join('')}</div>
      <div class="row last"><button data-road="new" class="go">New run<small>${s.hard === 'hard' ? 'Hard' : 'Regular'}</small></button>${host ? '' : '<button data-road="same">The same run again</button>'}${undoes() === null ? '' : `<button data-road="undo">Undo<small>${plussed(undoes())}</small></button>` /* only where whoever holds the run takes a lost turn back */}${table.review ? '<button data-do="review">Look back<small>The last fight</small></button>' : ''}<button data-road="had">What she had<small>${icon('card', s.deck.length)}${icon('part', s.parts.length)}</small></button>${keepB()}</div>`,
    { after: s.end, opens: lay, stage: (stage, leaves) => after(stage, { calm, other: who(last().id).great, heard: () => table.scene.voice.far(0.6, 'plate'), wounds: all, missing: s.of - s.hull, lost, leaves: () => { holes = null; leaves() }, tells: (...at) => { holes = at; lay() } }) })
  }
  const where = (q) => `${actOf(q.act)}, ${q.at > ACTS[q.act].rows ? endName(q) : q.at ? `stop ${q.at} of ${ACTS[q.act].rows}` : 'before the first stop'}`
  /** hard: as the menu has it. seed: null for a new one; the same run again has the same last captain, and so the ship it was begun with. */
  function start(hard, seed = null) { if (host) return host.again(); table.skip(); if (root.matches('.last')) table.passes(); s = R.start(seed ?? 1 + Math.floor(Math.random() * 1e6), hard, seed === null ? wreck() : s?.lost); shut = false; on = true; draws = true; keep(); root.querySelector('.tb-panel').hidden = true; if (W && !W.gone) table.scene.home(); enter() }

  // For as long as a finger lies on a part one sees where it would stand, and nothing is taken by that.
  let sinks = 0, spoke = false // this press has shown that, and is no other press besides
  sheet.addEventListener('pointerdown', (e) => { spoke = false; const part = e.pointerType !== 'mouse' && !sailing && !e.target.closest('.hang [data-icon]') /* a sign is told, and its plate stays */ && e.target.closest('.hang[data-part]:not(:disabled,.on)'); if (part) sinks = setTimeout(() => { spoke = true; dives?.(); hangs(part) }, HOLD) })
  // The same on the map: a finger that rests on a stop reads what it is, and chooses nothing; a tap chooses it. (A player by hand, 28 December 2026: resting on Fight to read about it had made it the next stop, for 2 hull.)
  sheet.addEventListener('pointerdown', (e) => { const at = phone && e.pointerType !== 'mouse' && !sailing && e.target.closest('[data-stop]')?.dataset.stop; if (at) sinks = setTimeout(() => { spoke = true; over = at; tip() }, HOLD) })
  for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => { if (!sinks) return; clearTimeout(sinks); sinks = 0; if (sheet.querySelector('.hangs.seats') && would) { would = null; draw() } })
  sheet.addEventListener('contextmenu', (e) => { if (sinks) e.preventDefault() })
  for (const k of ['click', 'keydown']) addEventListener(k, (e) => (pressed = e), true)
  let passes = false /* the finger came down while she was still on her way: what it lies on when it is lifted is not taken, even if she has arrived by then */; addEventListener('pointerdown', () => { passes = !!sailing }, true); addEventListener('keydown', () => { passes = false }, true)
  root.addEventListener('click', (e) => {
    if (sailing?.by === e) return
    if (spoke) { spoke = false; e.stopPropagation(); return }
    if (sailing) { e.stopPropagation(); e.preventDefault(); return sailing.done() } // any press shows the end, and does nothing else
    if (passes) { passes = false; e.stopPropagation(); return }
    if (flat && e.target === sheet) return folds() // a press beside it
    if (e.looked) return // a finger's first tap on a card of a list shows it (list.js)
    if (phone && !sheet.hidden) { const q = e.target.closest('[data-shows]'); beside(q); if (q?.matches('.rd-top *')) return } // the first tap on a name shows it, and Go decides
    const at = phone && e.target.closest('[data-stop]')?.dataset.stop; if (at) { over = at; tip() } // a tap says what it is, and orders it where it can be ordered
    const who = !phone && e.target.closest('.stop:is(.captain,.end,.last):not([data-road])')?.dataset.stop; if (who) { view = `him.${stopOn(who).id}`; return draw() }
    const b = e.target.closest('[data-road]'); if (!b || b.disabled) return
    const key = b.dataset.road
    if (key === 'keep') { if (host.kept() === b.dataset.is) host.keeps(); /* what was kept can be deleted on its own page: then the button says first what it does now */ const { width } = b.getBoundingClientRect(); b.outerHTML = keepB(); root.querySelector('[data-road=keep]').style.minWidth = `${width}px`; return }
    if (key === 'ends') return ends(); if (key === 'had') return table.open(page(`What she had${icon('card', s.deck.length)}`, 'data-road="ends"', 'deck', listed(s)), 'spreads'); if (key === 'new') return start(table.choice.hard); if (key === 'same') return start(s.hard, s.seed); if (key === 'on') { on = true; keep(); root.querySelector('.tb-panel').hidden = true; return enter() }
    if (key) act(key)
  })
  addEventListener('resize', () => { sailing?.done(); tight = 0; if (flat) return draw(); if (sheet.hidden || !W || W.gone) return; W.fit(room()); draw() })
  sheet.addEventListener('scroll', more, true)
  /** Where the pointer was last. What comes to lie under a pointer that rests is not pointed at before it moves: a card was picked, the map came, and the page told of an old fight that lay under the hand, beside "Go" (2026-12-24). */
  let mouseAt = null, slid = false; addEventListener('pointermove', (e) => { mouseAt = [e.clientX, e.clientY] }, true)
  sheet.addEventListener('pointerover', (e) => { slid = !!mouseAt && e.clientX === mouseAt[0] && e.clientY === mouseAt[1]; if (!slid) points(e) })
  const points = (e) => { if (phone || e.target === sheet) return /* a finger does not hover, and the pages were just drawn anew under a pointer that rests */; const k = e.target.closest('[data-stop]')?.dataset.stop ?? null; clearTimeout(settles); settles = 0; const offers = !!sheet.querySelector('.here .has [data-road^="card:"],.here .has [data-road^="buy:"]') /* what can be taken lies at the foot of the map, and what is said of a stop covers it: it goes as soon as the pointer leaves that stop, or a press on the way down to a card opened somebody's deck (a player by hand, 27 December 2026) */, down = toward(e) && !offers; if (k === over || e.pointerType === 'touch' || (over && !offers && e.target.closest('.tip'))) return; if (offers && !k) { over = null; return tip() } const goes = () => { settles = 0; over = k; tip() }; if (over && down) settles = setTimeout(settle = goes, rests = k ? 220 : 600); else goes() }
  /** On the way down to what is said of a stop the pointer comes past others and past nothing: that is said until it stands still there, for its signs are pointed at too. */
  let settles = 0, settle = null, rests = 0 /* so long the pointer lies still before it means what is under it */, prior = null; const drift = [0, 0]
  /** Whether the way it takes now ends on the page below. */
  function toward({ clientX: x, clientY: y }) {
    if (prior && (x !== prior[0] || y !== prior[1])) { drift[0] = drift[0] / 3 + x - prior[0]; drift[1] = drift[1] / 3 + y - prior[1] } prior = [x, y]
    const r = sheet.querySelector('.tip:not([hidden])')?.getBoundingClientRect(), at = x + drift[0] / drift[1] * ((r?.top ?? 0) - y); return !!r && drift[1] > 0 && at > r.left - 80 && at < r.right
  }
  sheet.addEventListener('pointermove', (e) => { if (slid && (e.movementX || e.movementY)) { slid = false; points(e) } const down = toward(e); if (settles && down) { clearTimeout(settles); settles = setTimeout(settle, rests) } })
  sheet.addEventListener('pointerover', (e) => { if (phone || e.pointerType === 'touch') return; const q = e.target.closest('[data-shows]'); if ((q?.dataset.shows ?? null) !== looks || q) beside(q) })
  sheet.addEventListener('pointerover', (e) => { if (!phone && e.pointerType !== 'touch' && s.place === 'stop') hangs(e.target.closest(':is(.has,.berths,.hangs) [data-road]')) })
  sheet.addEventListener('pointerover', (e) => { if (!phone && e.pointerType !== 'touch') W?.moored?.points(+(e.target.closest('.hang')?.dataset.i ?? -1)) })
  addEventListener('keydown', (e) => {
    if (/^(z|backspace)$/i.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey && root.querySelector('.tb-panel:not([hidden]) .ends [data-road=undo]')) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) undo(); return }
    if (sheet.hidden || !root.querySelector('.tb-panel').hidden || e.metaKey || e.ctrlKey || e.altKey) return
    e.stopImmediatePropagation()
    if (sailing) return e.repeat || sailing.by === e ? undefined : sailing.done()
    const k = e.key.toUpperCase(); if (e.repeat && /^[MD]$|^ESCAPE$/.test(k)) return
    if (k === 'M' && !view) return flat ? folds() : near() ? act(`side:${side === 'chart' ? 'stop' : 'chart'}`) : undefined
    if (k === 'Z' || k === 'BACKSPACE') { e.preventDefault(); const b = sheet.querySelector('.undo'); if (e.repeat || !b || view) return; if (b.disabled) table.balks(b); else { undo(); table.gives(b) } return }
    if (k === 'D') { view = view === 'deck' ? null : 'deck'; return draw() }
    if (k === 'ESCAPE') { if (view) { view = null; return draw() } if (flat) return folds(); if (asked && side === 'chart' && near()) return act('side:stop'); if (forge() && list) return act('list:'); return table.menu() }
    const told = over ?? ordered(); if (/^c$/i.test(e.key) && told && !view && sheet.querySelector('.tip')) { const q = stopOn(told); if (q.id && q.kind !== 'fight') { view = `him.${q.id}`; return draw() } }
    if (e.key === 'Enter') { e.preventDefault(); if (e.repeat) return /* a key held down goes on once */; const b = sheet.querySelector('.sail'); if (b && !b.disabled) act(b.dataset.road); return }
    const n = Number(e.key), all = [...sheet.querySelectorAll('.hang,.cards .one[data-road]')]; if (n >= 1 && all[n - 1] && !all[n - 1].disabled) act(all[n - 1].dataset.road)
  }, true)

  return {
    /** The line in the menu. */
    line: () => { const live = s && !s.end; return `<h3>The run</h3><div class="row">${live ? '<button data-road="on" class="go">Back to the run</button>' : ''}<button data-road="new"${live ? '' : ' class="go"'}>New run</button></div><p class="about">${shut ? 'The saved run is from an older version and does not open any more. ' : ''}${live ? `${esc(where(s))}, ${s.hull} of ${s.of} hull. A new run ends this one.` : 'Three acts, each with a map of its own and an end.'}</p>` },
    /** The table begins a fight: true if it is the run's. Any other one leaves the run as it stands. */
    begins: () => { const mine = begins; begins = false; if (!mine) { hide(); if (on) { on = false; keep() } } return mine },
    /** One order of a fight for who holds the run: false where it was refused, and then it is not played here either. */
    plays: (key) => !host || !on || s.place !== 'fight' || !!host.step(key),
    /** What whoever holds the run would take back now, by its name, or null. */
    takes: () => (host && on ? host.takes() : null),
    /** Undo in a fight: who holds the run takes it back first. to: where the table goes by itself, if it can. False where nothing is taken back, or where that is not what stands now: then it is shown from here, whatever it is. */
    undoes: (to) => { if (!host || !on || s.place !== 'fight') return !!to; if (!host.undo()) return false; const was = s; s = host.run(); if (to && s.place === 'fight' && alike(s.fight, to)) return true; table.scene.sound('taken'); shown(was); return false },
    /** Something outside the page has taken the run back. */
    shows: () => { const was = s; held(); shown(was) },
    /** The run as its holder has it now: another one was begun, or the lesson is over. was: the run had the table before the lesson. */
    /** learned: out of the lesson, so the eye goes up from her there. */
    back: (was = false, learned = false) => { if (root.matches('.last') && !table.scene.flying) table.passes(); if (host) held(); else if (was) { on = true; keep() } else return false; root.querySelector('.tb-panel').hidden = true; if (W && !W.gone && s.at === 0) table.scene.home(); if (learned && !calm && s.place !== 'fight') fought = 'lesson'; enter(); return true },
    /** After every order. Who holds the run is past a fight as soon as it is over; here its end has still to be seen (`landed`). */
    keep: (fight, events, keys) => { if (!on || s.place !== 'fight') return; if (!host) { s = R.stands(s, fight, false, events, keys) /* without its orders nothing of a match could be taken back or looked back over once the page was opened again (played by hand, 2026-12-23) */; return keep() } const is = host.run(); if (is.place === 'fight') s = is },
    /** The pictures that are wanted first, while the chart is up: what lies at this stop, then what the stops ahead carry. */
    pics: () => { const of = (q) => [...sheet.querySelectorAll(q)].map((e) => e.dataset.pic), his = [...sheet.querySelectorAll('.stop.captain:not(.past,.far)')].map((e) => who(stopOn(e.dataset.stop).id)); return sheet.hidden ? null : [...of('.tip [data-pic]'), ...of('.has [data-pic]'), ...of('.stop:not(.past) [data-pic]'), ...his.flatMap((c) => c.parts).map((id) => part(id).pic ?? id), ...[...his.slice(0, abreast()).flatMap((c) => c.deck), ...s.deck].map((id) => words.cards?.[id]?.pic ?? id)] }, // of whoever is ahead his parts and of the nearest his cards too, before he is pointed at; and her deck, before it is dealt
    title: () => (on && s.place === 'fight' ? `${s.at > rows() ? endName(s) : `Act ${s.act + 1}, stop ${s.at} of ${rows()}`}, turn` : null),
    /** The fight she is in, order by order, as far as the run has kept it: nothing where that does not come to what stands there now, for these rules may be other ones. */
    had: () => { const all = s.match?.keys?.length ? R.replay(s.match) : []; return all.length && alike(all.at(-1).state, s.fight) ? all : [] },
    /** The last match as the run has kept it, order by order: for looking back when the page was opened again since. */
    tape: taped,
    /** The match that is on the table was the last of the run. */
    ended: () => on && !!(host ? host.run() : s.place === 'fight' ? R.stands(s, table.state, true) : s).end,
    /** The end of a fight has been seen. */
    landed: () => { if (!on) return false; if (s.place !== 'fight') { if (s.end) ends(); return true } // the menu was closed at a stop, or after the last page
      const lie = calm ? [] : table.scene.wrecks(), was = s, seen = calm ? null : table.scene.seen(); s = host ? host.run() : R.stands(s, table.state, true); meets(); draws = s.at === 0; const opens = seen && was.at > R.rows(was) && (s.end === 'won' || s.act > was.act); fought = !calm && !s.end && !opens; keep()
      const then = () => { enter(); if (!s.end && s.here.won?.steel) gathers(opens ? [] : lie, s.here.won.steel) }; if (opens) through(was, seen, then); else then(); return true },
    /** The map over the fight she is in, or it goes again; nothing where the page is a page of the run itself. */
    maps: () => { if (!on || trial && !s.ships || s.place !== 'fight') return; if (flat) return folds(); over = view = null; atlas() },
    /** It lies there. */
    get atlas() { return !!flat },
    /** Her corner in a fight, or null where no run is played. */
    corner: () => (on ? corner({ deck: { n: s.deck.length, jammed: times(s.deck, 'jammed'), key: 'C', does: 'data-do="deck"' }, map: s.end || trial && !s.ships /* there is one fight and no way to it */ ? null : { does: 'data-do="map"', on: false } }) : null),
    /** Her whole deck and her parts, over a fight or the last page. */
    lists: () => { if (!on) return false; table.open(page(`Your deck${icon('card', s.deck.length)}`, 'data-do="close"', 'deck', listed(s)), 'spreads'); return true },
    /** Where he left off, when the page is opened again. */
    open: () => { if (on) enter() },
    /** She is on her way, or what was taken is. */
    get moves() { return !!sailing || sheet.matches('.backs') /* the map still comes up, and until then nothing on it is to be seen: on a machine that has much to do that takes longer than a hand waits for a page (2026-12-24: it was told "nowhere") */ },
    get state() { return s }, set state(q) { s = q; on = true; keep(); enter() }, get on() { return on }, /** The map, or null. */ get map() { return W && !W.gone ? W : null }, /** What this stop has beyond her, or null. */ get place() { return W && !W.gone ? W.moored : null }, act, rules: R,
  }
}
