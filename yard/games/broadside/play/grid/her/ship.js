// ship.js: the two great ships, hers and his, as the table asks for them: begin, make, pose, play, bays, struck, drop, frame, pace. build.js, slabs.js and his.js are their shapes, steel.js what they are made of, sky.js where they are, voice.js what one hears.
// WHAT ONE SEES OF A SHIP IS WHAT IT CAN DO. A bay stands open and lit: something can be laid there. A ship lies in it, bow out: it leaves; bow in: it has come home. A torpedo, a mine: it leaves. Guns are rolled into it and run out: it fires. Its lid is over it: nothing goes in or out this turn. The lid has the other side's color: it is taken.
import * as T from 'three'
import { Light } from '../pieces/light.js'
import { boatOf, body } from '../pieces/hulls.js'
import { hullOf } from '../pieces/models.js'
import { after, fails, FIRST, STEP } from '../pieces/hurt.js'
import { INK } from '../pieces/palette.js'
import { clamp, ICE, lerp, LIGHTS, ownU, SHOTS, smooth, SUN, U } from './look.js'
import { voice } from './voice.js'
import { BAYS, HERS, MOUTH } from './line.js'
import { tears as opened } from './seam.js'
import { fresh, openFrom, placed, put as wounds, torn, sized } from './scars.js'
import { slabs } from './slabs.js'
import { his } from './his.js'
import { CAPTAINS } from './captains.js'
import { STARTERS } from './starters.js'
import { steel } from './steel.js'
import { makeSky } from './sky.js'
import { calm, late } from './weight.js'
import * as beside from './beside.js'
import * as ball from './ball.js'
import { burning, fitted } from './fit.js'
import { FOLDS, hinge, lies as rests } from './tube.js'
import { goes, hangs, HOLDS, ORDER, SLABS, SWINGS } from './bow.js'
import * as lives from './lives.js'
import { DIES, ends, lies, LONG, mends, ready, RUNS } from './wreck.js'

/** the great ships by what the table calls them: how each is built, and where the shaders have it (look.js) */
const GREATS = { her: { build: slabs, there: ['uHers', 'x'] }, his: { build: his, there: ['uHis', 'y'] }, ...Object.fromEntries(Object.entries(CAPTAINS).map(([id, build]) => [`his.${id}`, { build, there: ['uHis', 'y'] }])) } // his.: a small foe may have a captain's name. (23 December: every Boarder of a short fight was drawn as the great ship of the captain Boarder)
/** which great ship a captain has, by his id in ../shadow/captains.mjs. One of his own, or the plain one */
/** half: which half of him it is, when he has broken in two (../shadow/ends/halves.mjs) */
export const shipOf = (id, half = null) => { const k = half ? `${id}.${half}` : id; return Object.hasOwn(CAPTAINS, k ?? '') ? `his.${k}` : 'his' }
export const has = (kind) => Object.hasOwn(GREATS, kind)
/** The ship one has set out in: the hull of a captain in her colors (starters.js), or null for hers. From then on that is `her`. p: she herself, if she stands there: she stays who she is and has another hull. Whether that is news. */
export function sails(p, id = null) {
  const build = STARTERS[id] ?? slabs; if (GREATS.her.build === build && (!p || p.build === build)) return false
  GREATS.her.build = build; if (!p) return true
  const q = make('her', { side: p.side, square: p.square }), was = p.at0; ships.delete(q); fit(p, []); p.remove(p.sway); for (const m of [...Object.values(p.moves), ...p.arms]) m.geometry.dispose()
  p.add(q.sway); for (const k of ['sway', 'hull', 'bare', 'moves', 'arms', 'build', 'uni', 'loose', 'part', 'bow', 'tube', 'slabs', 'slots', 'bays', 'more', 'u']) p[k] = q[k]
  Object.assign(p, { under: null, rolls: null, holes: [], asked: new Map(), locked: new Set(), dark: [], has: '', whole: null }); p.scale.copy(q.scale); pose(p, was); return true
}
/** the great ships that are there, hers first */
export const there = () => [...ships].sort((a, b) => (a.kind === 'her' ? -1 : b.kind === 'her' ? 1 : 0))

/** a little over the ring: where a mark on it is drawn */
export const SEA = ICE + 0.5
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), S = 50, UP = V(0, 1, 0)
const slowly = (q) => { q = clamp(q); return q * q * q * (q * (6 * q - 15) + 10) }
let space, light, sky, clock = 0; const ships = new Set()

/** one sun, and what is behind everything: sky.js */
export function begin(s) {
  space = s; s.covered = true /* sky.js brings the stars */; s.dir.copy(SUN); s.sun.color.set('#ffd9b0'); s.sun.intensity = 3.6; s.scene.children.find((c) => c.isHemisphereLight).color.set('#7d8fc4')
  s.sun.shadow.autoUpdate = false; light = new Light({ glows: 900, streaks: 600, marks: 60, bits: 1 }); s.scene.add(sky = makeSky(), light, ready()); lives.begin(s)
}
/** The seconds of a side. rows: for each line of fire the bay it comes from. first: before anything of it leaves her; lands: when the shells of each line are there, counted from then, for one bay is one blow; span: when the last are; rest: the quiet after it.
 *  One bay is a short breath; all of them are the hush, the roll and the quiet. both: the other great ship fires as well. Then all the guns of both go off in one breath, before the first shell is there, and what they hit goes up after it: nothing fires out of a bay that is gone. (The lead, 2026-12-23.) */
export const pace = (rows, both = false) => {
  const n = rows.length, k = clamp((n - 3) / 4), span = Math.min(2.6, 0.42 + 0.22 * Math.max(0, n - 2.5)), of = rows.map((b, i) => rows.slice(0, i).filter((c, j) => c !== rows[j + 1]).length), lands = rows.map((b, i) => (both ? 0.46 + 0.24 * of[i] : (rows.lastIndexOf(b) + 1) / n * span))
  return { first: both ? 0.7 : lerp(0.5, 0.8, k), span: lands.at(-1) ?? span, rest: lerp(0.55, 0.95, k), len: -1, lands, both }
}

// ---------------------------------------------------------------- what of it is heard
/** where a place of hers lies in the picture, from the left (-1) to the right: her sounds come from there */
const aside = (p, x, z = 0) => { const a = -p.rotation.y; return clamp((x * Math.cos(a) - z * Math.sin(a)) * p.u / 420, -1, 1) }
/** what it is that strikes her, by its kind or its card: voice.js knows these four, and 'ram' and 'crush', whose blow has been heard already. A torpedo says how heavy it is too, and `into` when it goes into a bay */
const what = (by) => (/^(ram|crush)$/.test(by) ? by : by === 'side' || by === 'ball' ? 'crush' : by === 'rubble' ? 'ice' : /torpedo|mine/i.test(by) ? `torpedo${/slow/i.test(by) ? ' slow' : /small|spread/i.test(by) ? ' small' : ''}` : /fight|flight|drone|bomb/i.test(by) ? 'shots' : 'gun')
/** A swing is ordered and comes in so many turns, or none is */
export const swings = (p, turns) => { if (p?.kind === 'her') voice.loads(turns) }

// ---------------------------------------------------------------- its twelve parts: what it can lose
const DISTRICTS = [1, -1].flatMap((s) => [-129, -80, -28, 20, 68, 116].map((x) => ({ x, z: s * 24, y: 30 })))
/** how many still stand when so much of her hull is lost: the last one is out when all of it is */
const whole = (hurt) => clamp(Math.ceil(LIGHTS * (1 - hurt) - 1e-6), 0, LIGHTS)
/** n of them stand. The last to go come back first; without word of where she was struck they go from the bow, as her lamps do (lives.js) */
function burn(p, n) { p.at0.lights = n; while (p.dark.length > LIGHTS - n) p.dark.pop(); for (const i of [5, 11, 4, 10, 3, 9, 2, 8, 1, 7, 6, 0]) if (p.dark.length < LIGHTS - n && !p.dark.includes(i)) p.dark.push(i) }
/** Which part of her a blow burns out. One of the two about her engines is the last that lives, wherever she is struck */
const nearest = (p, x, z) => DISTRICTS.map((l, i) => [Math.hypot(l.x - x, l.z - z) + (i % 6 === 0 && p.dark.includes(6 - i) ? 1e3 : 0), i]).filter(([, i]) => !p.dark.includes(i)).sort((a, b) => a[0] - b[0])[0]?.[1]
const MET = {} // where the last blow fell on her and on him: a wreck that is put there at once lies as it was seen to break
/** Where a blow goes in, as it is to be seen: the middle of the bay it came to, or the place on her side. { pos: [x, z], h } */
export function hole(p, at, bay = -1) { const b = p.bays[bay], [x, z] = b ? [b.x, b.s * 46] : own(p, at); p.updateMatrixWorld(true); const w = p.sway.localToWorld(V(b ? x : Math.abs(x) > 130 ? Math.sign(x) * 188 /* at her end, off the word on her last bay */ : x, p.build.deck + 4, clamp(z, -50, 50))); return { pos: [w.x, w.z], h: w.y } }
/** A blow that takes hull leaves its torn place for the rest of the match, hot for as long as COOLS and then dark (the lead, 2026-12-23: scars.js). What nobody saw land, because a press cut it short, lies where it put her lamps out; what is mended closes, the last one first. */
const COOLS = 4
function tears(p, x, z, part, t0 = clock) { const k = p.holes.filter((h) => Math.hypot(h.x0 - x, h.z0 - z) < 14).length; p.holes.push({ ...torn(x, z, part * (p.whole || LIGHTS), k, p.build.line?.side ?? HERS.side), x0: x, z0: z, part, t0 }) }
function tore(p, had, dark) { const more = p.at0.hurt - had, at = p.dark.slice(dark); if (more > 1e-6) for (const i of at.length ? at : p.dark.slice(-1)) tears(p, DISTRICTS[i].x, DISTRICTS[i].z, more / (at.length || 1), clock - LONG); else for (let n = p.holes.reduce((s, h) => s + h.part, 0) - p.at0.hurt; n > 1e-6 && p.holes.length; ) { const h = p.holes.at(-1); if (h.part > n + 1e-6) { h.part -= n; h.r = sized(h.part * (p.whole || LIGHTS)); break } n -= h.part; p.holes.pop() } }
/** Something lands on her. It is told beside whatever she is doing, for she may be going or turning. over: it is what she runs over, and she does not notice. held: what lies in the bay has taken it.
 *  bay: which bay it came to, -1 for her bow and her stern. armor: she threw all of it off. lost: what lay in that bay is gone. holds: she stands with her last mark whatever strikes her. open: nothing goes in or out there until it is mended; it stays black and open.
 *  by: what struck, a kind or a card. Gives where it was, which districts it burns out one after another, and `burst`, the bay that goes up, for ../pieces/hurt.js. */
export function struck(p, at, { harm = true, part = 1 / LIGHTS, over = false, held = false, bay = -1, armor = false, lost = false, open = false, holds = false, by = 'gun' } = {}) {
  let [x, z] = own(p, at), burst = null; const gone = [], b = p.bays[bay]; if (b && armor) { b.held = clock; x = b.x; z = b.s * 62 }
  if (b && !armor && !over) { burst = { what: b.gun ? 'gun' : /(torpedo|mine|out|home)$/.exec(b.has)?.[0] ?? null, lost, x: b.x, s: b.s }; if (lost) { leaves(p, b.i); b.torn = b.gun > 0; b.gun = 0 } if (open) { b.dead = b.soot = 1; b.shut = b.lid = 0 } b.hot = 1; x = b.x; z = b.s * 46; p.slideV -= b.s * 14 }
  if (harm) { const had = lives.left(p); p.at0.hurt += part; if (had !== null) lives.struck(p, had, x); p.met = MET[p.side] = { x, z }; tears(p, x, b ? b.s * 27 : z, part) /* on the plates beside the bay: in it nobody would see it */; if (p.at0.hurt > 1 - 1e-6 && p.stall == null && !holds) { p.stall = clock; p.falls = Math.sign(z) || 1; voice.stalls(aside(p, x, z), p.kind !== 'her') } }
  for (let n = Math.min(p.at0.lights - whole(p.at0.hurt), p.at0.hurt > 1 - 1e-6 ? 2 : LIGHTS) /* the rest goes when all of it does: dies */; n > 0; n--) { const k = nearest(p, x, z); if (k == null) break; p.dark.push(k); gone.push(k); p.at0.lights-- }
  const n = gone.length, s = Math.sign(z), from = aside(p, x, z), w = what(over ? 'crush' : String(by)).replace(/^torpedo/, burst ? 'torpedo into' : 'torpedo')
  if (p.kind !== 'her') voice.his(from, burst ? 'held' : harm ? 'in' : 'stopped', w, !!burst && lost); else { if (harm) voice.out(from, Math.max(1, n), FIRST, STEP, w, p.at0.hurt > 0.75); if (burst || held) voice.held(from, harm ? null : w, lost); else if (!harm) voice.knock(from, w) }
  if (!over) p.heelV -= s * 0.013 * (n || 0.5) // all of her gives way to it, slowly
  p.blows.push({ gone, x, z, t0: clock, k: over ? 0 : burst ? Math.max(0.9, Math.sqrt(n)) : harm ? Math.sqrt(n || 0.5) : 0.4, held, roll: over ? 0 : harm ? Math.min(2.2, Math.sqrt(part * LIGHTS)) : 0.12, end: !b && Math.abs(x) > 140 && Math.abs(z) < 30 }); return { x, z, y: p.build.deck + 4, out: gone.map((i) => DISTRICTS[i]), burst, armor, between: between(p, { x, z }, by) }
}
/** struck at an end of her, and the other great ship lies right against it: what goes off there has only the two sides to go to */
export const between = (p, { x, z }, by) => { if (!/^torpedo/.test(what(String(by))) || Math.abs(x) < 140 || Math.abs(z) > 34) return false; const [a, c] = world(p, Math.sign(x) * 200, 0); return [...ships].some((q) => q !== p && [-1, 1].some((s) => { const [e, f] = world(q, s * 200, 0); return Math.hypot(a - e, c - f) < 110 })) }
/** Where something that comes to a bay goes in: the bay is wide, and it takes the side of it that is nearer to where it comes from. at: the space it was told to strike. Without a bay it is that space */
export const mouth = (p, at, bay = -1, wide = 24) => { const b = p.bays[bay]; if (!b) return at; const [x] = own(p, at), u = (b.x + clamp(x - b.x, -wide, wide)) * p.u, v = b.s * 50 * p.u, a = -p.rotation.y, c = Math.cos(a), n = Math.sin(a); return [p.position.x + u * c - v * n, p.position.z + u * n + v * c] }
/** somebody wanted to see the end: whatever has struck her is over */
export const stands = (p, anew = false) => { rolled(p, ROLLS); if (anew) { p.holes = []; p.asked = new Map() } for (const b of p.bays) { b.holds = 0; if (!p.asked.has(b.i)) b.aim = { from: LIES, to: LIES, t0: 0 } } p.blows = []; p.fired = []; p.ready = null; for (const q of p.slabs) q.t0 = null; if (p.end) p.end.t0 = Math.min(p.end.t0, clock - LONG) }
/** So far, in its own frame, the pieces of a hull that breaks up have to go aside so that none of them comes to lie in the other great ship: away from it, until all are clear. (A captain who had rammed her broke, and his bow lay on her deck: a player by hand, 28 December 2026.) */
function aloof(p, q) {
  const from = p.at0, to = q.at0, c = Math.cos(from.turn), n = Math.sin(from.turn), u = Math.cos(to.turn), w = Math.sin(to.turn), [aft, fore, wide] = reach(q.kind), [mine0, mine1, broad] = reach(p.kind), big = holds(p.kind) ? LAST.by : 1 /* whoever holds an end is drawn larger, and so are his pieces */, dx = from.x - to.x, dz = from.z - to.z, far = Math.hypot(dx, dz) || 1
  const pts = p.end.pieces.flatMap((g) => [0, 0.25, 0.5, 0.75, 1].flatMap((k) => [-1, 0, 1].map((s) => { const a = Math.max(mine0, Math.min(g.from1, g.to1) * big), b = Math.min(mine1, Math.max(g.from1, g.to1) * big), x = a + (b - a) * k + g.to.x * big, z = s * broad * 0.8 + g.to.z * big; return [from.x + x * c - z * n - to.x, from.z + x * n + z * c - to.z] })))
  let by = 0; while (by < 420 && pts.some(([x, z]) => { const X = x + dx / far * by, Z = z + dz / far * by, l = X * u + Z * w, o = Z * u - X * w; return l > aft - 6 && l < fore + 6 && Math.abs(o) < wide + 6 })) by += 6
  const x = dx / far * by, z = dz / far * by; return [(x * c + z * n) / big, (z * c - x * n) / big]
}
/** This was the last of it: wreck.js. Whoever shows it waits `dying` seconds. Gives what `struck` gives, for ../pieces/hurt.js: every part of it, from where it was struck outward, one every `step` seconds. half: only half of him goes and the other fights on, so nothing in it sounds like the end of the match (the lead, 2026-12-24) */
export function dies(p, half = false, beside = null) {
  const at = p.met ?? { x: -14, z: 24 }, [gx, gz, when] = p.went ?? [0, 0, -99], k = clock - when < 9 ? 0.5 : 0, c = Math.cos(p.at0.turn), n = Math.sin(p.at0.turn), order = DISTRICTS.map((d, i) => i).sort((a, b) => Math.abs(DISTRICTS[a].x - at.x) - Math.abs(DISTRICTS[b].x - at.x) || a - b)
  p.stall ??= clock; p.falls ??= Math.sign(at.z) || 1; mends(p); ends(p, at, clock, [(gx * c + gz * n) * k, (gz * c - gx * n) * k]); if (beside) { const [x, z] = aloof(p, beside); p.end.way[0] += x; p.end.way[1] += z; for (const g of p.end.pieces) { g.to.x += x; g.to.z += z } } for (const i of order) if (!p.dark.includes(i)) p.dark.push(i); p.at0.lights = 0; p.at0.hurt = 1; p.at0.sunk = true; p.blows.push({ gone: order, x: at.x, z: at.z, t0: clock, k: 1.6, step: RUNS }); voice[p.kind === 'her' ? 'lost' : half ? 'halved' : 'won'](aside(p, at.x, at.z), RUNS, p.end.breaks); if (!half) voice[p.end.own.says]?.(aside(p, at.x, at.z), p.end.breaks) // a captain at the end of an act has an end of his own (last.js), and may have a sound for it
  return { ...at, y: p.build.deck + 4, out: order.map((i) => DISTRICTS[i]), step: RUNS, breaks: { x: p.end.list, at: p.end.list.map((_, j) => p.end.tears(j)) } }
}
export const dying = (p) => p.build.last?.dies ?? DIES + (p.kind === 'her' ? 0.5 : 0) // hers is the longest

// ---------------------------------------------------------------- the plates of her bow
const adrift = new Set(), ends1 = (q) => { adrift.delete(q); q.m.removeFromParent(); q.m.geometry.dispose(); q.m.dispose() }
/** So many of its plates stand of those it began with (of), as the rules say it of a bow: at once, as when a page is opened or a turn is taken back. Which ones, nobody asks: those that are gone already stay gone */
export function plates(p, { of = SLABS, plates: left = of } = {}) {
  p.slots = of < SLABS ? [0, 3] : [0, 1, 2, 3]; const on = () => p.slots.filter((i) => p.slabs[i].on), way = ORDER.filter((i) => p.slots.includes(i)); left = Math.min(left, p.slots.length)
  if (on().length < left) for (const q of [...adrift]) if (q.p === p) ends1(q)
  while (on().length > left) p.slabs[way.find((i) => p.slabs[i].on)].on = false
  while (on().length < left) Object.assign(p.slabs[way.findLast((i) => !p.slabs[i].on)], { on: true, t0: null })
}
/** The blow at this place costs its bow a plate: the nearest one holds it, tears at one corner, swings out and is gone for good */
export function strip(p, at) {
  const [x, z] = own(p, at), far = (v) => Math.hypot(v.x - x, v.z - z), i = p.slots.filter((k) => p.slabs[k].on).sort((a, b) => far(p.bow[a].mid) - far(p.bow[b].mid))[0]; if (i == null) return
  const { ends, mid } = p.bow[i]; Object.assign(p.slabs[i], { on: false, t0: clock, to: far(ends[1]) < far(ends[0]) ? 1 : 0 }); return { x: mid.x, z: mid.z, y: mid.y + 6 }
}
const FREE = new T.Matrix4(), NIL = new T.Matrix4().makeScale(0, 0, 0), HERE = new T.Matrix4()
function plating(p) {
  p.slabs.forEach((q, i) => {
    const m = p.moves[`slab${i}`], t = q.t0 == null ? 99 : clock - q.t0; m.now.setXYZW(0, 0, -1, 0, 1); m.setMatrixAt(0, q.on && p.slots.includes(i) ? HERE.identity() : t < HOLDS + SWINGS ? hangs(p.bow[i], q.to, t) : NIL); if (q.t0 == null || t < HOLDS + SWINGS) return
    q.t0 = null; const f = new T.InstancedMesh(m.geometry.clone(), p.part, 1); f.geometry.setAttribute('now', new T.InstancedBufferAttribute(new Float32Array([0, -1, 0, 1]), 4)); f.castShadow = f.receiveShadow = true; f.frustumCulled = false; space.scene.add(f)
    adrift.add({ p, p0: p.position.clone(), m: f, slab: p.bow[i], seed: i + p.position.x + p.position.z, t0: clock, from: hangs(p.bow[i], q.to, HOLDS + SWINGS).premultiply(FREE.copy(p.sway.matrixWorld)) })
  })
  for (const k of [0, 1]) { const m = p.moves[`bare${k}`]; m.now.setXYZW(0, 0, -1, 0, 1); m.setMatrixAt(0, p.slots.includes(k ? 0 : 1) ? HERE.identity() : NIL) }
}
const drifts = () => { for (const q of [...adrift]) { const m = goes(q.slab, q.from, q.seed, clock - q.t0, calm); if (!m) { ends1(q); continue } m.premultiply(FREE.makeTranslation(q.p.position.x - q.p0.x, 0, q.p.position.z - q.p0.z)); /* it keeps the way she had on, or she would run into it */ q.m.setMatrixAt(0, m); q.m.instanceMatrix.needsUpdate = true } }

// ---------------------------------------------------------------- the bays
/** How the bays of a ship stand. list: up to six { bay, holds, card, shut }, as `see(state).me.bays` and `.him.bays` have them (../shadow/README.md): holds: null, 'gun', 'torpedo', 'mine', 'out' or 'home'; card: what lies there; shut: null or why. quiet: at once. tried: a card is only held over a bay, and lies in it already; it is heard when it is let go */
export function bays(p, list, { quiet = false, tried = false } = {}) {
  if (p.rolls) { p.rolls.bays = list; list = list.map((q, i) => ({ bay: i, ...q })).filter((q) => p.rolls.seen.has(q.bay)) } else p.holds = list // while she rolls each bay has what it held until it looks down
  let nth = 0; const heard = !quiet && !tried && p.kind === 'her'
  list.forEach((q, i) => {
    const b = p.bays[q?.bay ?? i]; if (!b) return; const holds = (q?.holds === undefined ? q?.id && 'gun' : q.holds) || null, name = holds && holds !== 'gun' ? hullOf(String(q.kind ?? q.card ?? q.id ?? 'corvette').match(/^[a-zA-Z]+/)?.[0], p.side) ?? (p.side === 'you' ? { torpedo: 'torpedoOurs', mine: 'mineOurs' } : { torpedo: 'theirTorpedo', mine: 'theirMine' })[holds] ?? 'corvette' : null
    const { gun: was, empty: bare, shut: lid, dead, has: had } = b.had ?? b; b.had = tried ? { gun: was, empty: bare, shut: lid, dead, has: had } : null; b.dead = q?.shut === 'hit' ? 1 : 0; b.shut = q?.shut && !b.dead ? 1 : 0; b.theirs = q?.shut === 'taken' ? 1 : 0; b.gun = holds === 'gun' ? 1 : 0; b.empty = !b.gun && q?.empty ? 1 : 0; const at = aside(p, b.x, b.s * 50); if (heard) { if (b.gun > was) voice.lies(bare ? 'again' : 'gun', at); if (b.shut !== lid) voice.lid(b.shut, at, nth++); if (dead && !b.dead) voice.mends(1) } if (holds && `${name} ${holds}` !== had && !quiet) { b.lit = 1; if (heard && name && holds !== 'home' && !q.waits) voice.lies(holds === 'out' ? name : holds, at) } b.rails = /torpedo|mine/.test(holds) ? 1 : 0
    if (`${name} ${holds}` !== b.has) { b.what?.removeFromParent(); b.what = name ? load(p, b, name, holds) : null; b.has = `${name} ${holds}`; b.came = quiet ? -9 : clock - (tried ? 0.3 : 0) }
  }); if (quiet) for (const b of p.bays) { b.lid = b.shut; b.rise = b.gun || b.empty; b.bars = b.rails; b.lit = 0; b.out = b.gun * (b.dead ? 0.3 : 1); b.soot = b.dead; b.hot = 0; b.held = -9; b.torn = false }
}
/** WHERE HER GUNS LOOK. Until she is told to fire they lie toward her bow, and what stands in a bay does not look out of it. list: [{ bay, at }], those that will fire and the place on the board each will hit, or null for straight out: one after the other, from the bow, they come round to it, run out, and stay so. Whoever is not in the list lies as before, and [] takes all of it back. ordered: Fire is pressed and not only pointed at, and each of them is locked once, when it stands: that is what one hears of the order.
 *  Whatever fires has come round by itself, and lies down again when it is over, unless it was asked for. (A stranger, 2026-12-23: "The first press on Fire does nothing to be seen"; the lead: "each loaded gun of hers that will fire turns outboard toward the one it hits".) */
const LIES = [0.85, 0.3], COMES = 0.4, NEXT = 0.17, tight = (g, a) => { const most = Math.atan((MOUTH - 1 - Math.max(...g.at) - g.r) / (58 - rooted(g))); return clamp(a, -most, most) } /* those that stand in a bay have its walls beside them */
const looks1 = (b) => { const { from, to, t0 } = b.aim, k = calm ? +(clock >= t0) : slowly(clamp((clock - t0) / COMES)); return from.map((v, i) => lerp(v, to[i], k)) }
const toward = (b, at) => [at ? clamp(Math.atan2(at[0] - b.x, Math.max(20, Math.abs(at[1]) - 40)), -0.5, 0.5) : 0, 1]
function trains(p, b, to, n = 0) { if (b.aim.to.every((v, i) => Math.abs(v - to[i]) < 0.01)) return false; b.aim = { from: looks1(b), to, t0: clock + n * NEXT }; return b.gun > 0 }
export function aims(p, list = [], ordered = false) {
  p.asked = new Map(list.map(({ bay, at }) => [bay, at ?? null])); const free = p.bays.filter((b) => !b.holds), moved = [], locks = [], back = p.locked.size > 0 && !ordered; if (back) p.locked.clear()
  for (const b of [...free].sort((a, c) => c.x - a.x || a.i - c.i)) {
    const at = aside(p, b.x, b.s * 60), out = p.asked.has(b.i); if (trains(p, b, out ? toward(b, p.asked.get(b.i) && own(p, p.asked.get(b.i))) : LIES, moved.length)) moved.push(at)
    if (ordered && out && !p.locked.has(b.i)) { p.locked.add(b.i); locks.push([at, b.aim.t0 + 0.9 * COMES - clock]) }
  }
  if (p.kind === 'her') { voice.trains(moved, COMES, NEXT, locks.length ? 'fires' : back ? 'back' : 'points'); voice.locks(locks) }
}
/** the card that is held lies over the bay at this place, or over none: the light in it goes up before the card is let go */
/** Whose guns strike her with this End turn, by their bays; whether his bow does, and his arms: they are red (steel.js). Each comes and goes in a tenth of a second (frame) */
export const heat = (p, { bays = [], bow = false, arms = [] } = {}) => { p.heat = { bays: new Set(bays), bow, arms } }
function warms(p, dt) { const k = calm ? 1 : 1 - Math.exp(-dt * 20), to = (now, is) => (Math.abs(is - now) < 0.01 ? +is : now + (is - now) * k), h = p.heat; if (!h) return; const hot = p.uni.uHot.value; for (let i = 0; i < 6; i++) hot[i] = to(hot[i], h.bays.has(i)); p.uni.uRam.value = to(p.uni.uRam.value, h.bow); p.arms.forEach((m, i) => { m.heat.value = to(m.heat.value, !!h.arms[i]) }) }
/** Where the barrels of bay i lie, run out and looking at this place on the board as they would from a ship that lies at `turn` with its middle at [x, z]: for the guns of a body that is not there yet (../pieces/pale.js) */
export function barrels(p, i, at, { x, z, turn }, M1) { const b = p.bays[i], { great: g } = p.build, c = Math.cos(turn), n = Math.sin(turn), dx = at[0] - x, dz = at[1] - z, [look, run] = toward(b, [(dx * c + dz * n) / p.u, (dz * c - dx * n) / p.u]), a = tight(g, look), root = rooted(g), muzzle = g.in + run * g.out; M1.compose(AT.set(b.x, g.y, b.s * muzzle), b.s > 0 ? AHEAD : PORT, ONE.set(1, 1, 1)); return a ? M1.premultiply(ROUND.set(1, 0, b.s * Math.sin(a), -Math.sin(a) * root, 0, 1, 0, 0, 0, 0, Math.cos(a), b.s * root * (1 - Math.cos(a)), 0, 0, 0, 1)) : M1 }
export const over = (p, at) => { const q = at && own(p, at); p.over = q && Math.abs(q[1]) > 10 /* else it goes to the whole of her */ ? p.bays.filter((b) => b.s === Math.sign(q[1])).sort((a, b) => Math.abs(a.x - q[0]) - Math.abs(b.x - q[0]))[0].i : null }
/** The light in bay i goes up, and down again by itself: he shows what he has while he goes by (../board/entrance.js) */
export const lights = (p, i) => { if (p.bays[i]) p.bays[i].lit = 1 }
/** how long until one sees what was laid in bay i, in seconds: whoever writes its name waits for that. While the card is held over it no name stands there: the card has it */
export const until = (p, i) => Math.max(0, p?.rolls ? ROLLS - p.rolls.t : 0, 0.5 - (clock - (p?.bays[i]?.came ?? -9)))
/** What lay in bay i has left it: from now on it is a ship like any other. kind: what it is; none when it was lost in there */
export function leaves(p, i, kind = '') { const b = p?.bays?.[i]; if (b && kind && p.kind === 'her') voice.leaves(/torpedo/i.test(kind) ? 'torpedo' : /fight|flight|drone|bomb/i.test(kind) ? 'flight' : 'ship', aside(p, b.x, b.s * 50)); if (b?.what) { b.what.removeFromParent(); b.what = null; b.has = 'null null' } }
/** what lies in a bay, as it is outside: a swarm stands in rows */
function load(p, b, name, holds) {
  const it = boatOf(name, p.side), w = it.swarm, g = new T.Group(), k = holds === 'torpedo' ? 1.9 : Math.min(1.4, 32 / it.long, 38 / it.wide), hull = body(name, it); if (w) hull.fly?.(0, 0, 1); hull.scale.setScalar(k); g.add(hull)
  g.position.set(b.x, p.build.floor + (holds === 'torpedo' ? 3 : 1.4 * k), b.s * Math.max(p.build.back + 3 + it.long * k / 2, 44)); g.way = [holds === 'home' ? b.s * 78 : b.s * 2, g.position.z]; g.rotation.y = -b.s * Math.PI / 2 * (holds === 'home' ? -1 : 1); p.sway.add(g); return g
}
// ---------------------------------------------------------------- the whole of it rolls
/** So many seconds. She has been all the way round then, and what lay to port lies to starboard: each side changes what it holds while it looks straight down, and what hangs on her back while her keel is up, so nobody sees it change. (Barrel Roll) */
const ROLLS = 3.2, OVER = [[0.25, [0, 1, 2]], [0.5, null], [0.75, [3, 4, 5]]]
export function rolls(p) {
  if (!p) return; if (p.rolls) rolled(p, ROLLS); const has = p.holds ?? []
  p.rolls = { t: 0, quick: 1, seen: new Set(), next: OVER, bays: has.map((q, i) => ({ ...q, bay: ((q.bay ?? i) + 3) % 6 })), fit: null }; if (calm) return rolled(p, ROLLS)
  if (!p.under && p.build.under) { p.under = new T.Mesh(p.build.under(), p.hull.material); p.under.rotation.x = Math.PI; p.under.position.y = -26; p.under.castShadow = p.under.receiveShadow = true; p.under.frustumCulled = false; p.sway.add(p.under) } if (p.under) p.under.visible = true
  if (p.kind === 'her') voice.groan(ROLLS, 0.35, -0.35)
}
/** What comes now cannot wait until she has come round by herself: she is there in half a second. */
export const hastens = (p) => { if (p?.rolls) p.rolls.quick = Math.max(1, (ROLLS - p.rolls.t) / 0.5) }
const round = (r) => slowly(r.t / ROLLS)
function rolled(p, dt) {
  const r = p.rolls; if (!r) return; r.t += dt * r.quick
  while (r.next.length && round(r) >= r.next[0][0]) { const [, side] = r.next[0]; r.next = r.next.slice(1); if (!side) { p.rolls = null; if (r.fit) fit(p, r.fit); p.rolls = r; continue } for (const b of side) r.seen.add(b); bays(p, r.bays, { quiet: true }) }
  if (r.t >= ROLLS) { p.rolls = null; p.holds = r.bays; if (p.under) p.under.visible = false; return } p.sway.rotation.x -= (Math.PI * 2) * round(r)
}
// ---------------------------------------------------------------- the mouth in its bow (tube.js)
/** What lies in it, as see(state) says it of a bay: { holds, id }, or null: a Torpedo, a Slow one, or the three of a Spread side by side. The leaves fold out, it comes up from below, and its nose looks out until it leaves. quiet: at once. tried: as for a bay */
export function tubed(p, q, { quiet = false, tried = false } = {}) {
  if (ball.hung(p, q, quiet || tried)) q = null
  const t = p.tube, name = q?.holds ? hullOf(String(q.kind ?? q.card ?? q.id ?? 'torpedo').match(/^[a-zA-Z]+/)?.[0], p.side) ?? (p.side === 'you' ? 'torpedoOurs' : 'theirTorpedo') : null; const had = t.had ?? t; t.had = tried ? { has: had.has } : null; if (name && name !== had.has && !quiet && !tried) voice.lies('torpedo', aside(p, t.x, 0)); if (quiet) t.left = -9; if (name === t.has) { if (quiet) t.open = name ? 1 : 0; return }
  t.what?.removeFromParent(); t.what = null; t.has = name; t.came = quiet ? -9 : clock - (tried ? 0.3 : 0); if (quiet) t.open = name ? 1 : 0; if (!name) return
  const it = boatOf(name, p.side), n = /small/i.test(name) ? 3 : 1, k = Math.min(1.9, 2 * t.wide / it.wide / n), g = t.what = new T.Group(); for (let i = 0; i < n; i++) { const m = body(name, it); m.scale.setScalar(k); m.position.set(n > 1 && i !== 1 ? -5 : 0, 0, (i - (n - 1) / 2) * 2 * t.wide / n); g.add(m) } g.long = it.long * k; p.sway.add(g)
}
/** It leaves: a thrust that fills the tube, and then the leaves close. Gives where its nose was, in the world: from there on it is a ship like any other */
export function fires(p) { const t = p.tube, at = world(p, t.x, 0); if (clock - t.left < 0.4) return at /* the second and third of a Spread */; t.what?.removeFromParent(); t.what = null; t.has = null; t.left = clock; voice.leaves('torpedo', aside(p, t.x, 0)); return at }
const FOLD = new T.Quaternion(), ALONG = V(1, 0, 0)
function tubes(p, dt) {
  const t = p.tube, by = dt * (t.has ? 3.4 : 1.8), to = t.has || clock - t.left < 0.5 ? 1 : 0; t.open = Math.abs(to - t.open) <= by ? to : t.open + Math.sign(to - t.open) * by
  for (const [i, s] of [1, -1].entries()) { const m = p.moves[`leaf${i}`]; m.now.setXYZW(0, 0, -1, 0, 1); m.setMatrixAt(0, M.compose(AT.set(...hinge(t, s)), FOLD.setFromAxisAngle(ALONG, FOLDS * slowly(t.open)).premultiply(s > 0 ? AHEAD : PORT), ONE.set(1, 1, 1))) }
  if (t.what) { const k = clamp((clock - t.came - 0.14) / 0.42), [x, y] = rests(t, t.what.long, 1 - (1 - k) ** 3); t.what.position.set(x, y, 0) }
  const age = clock - t.left; if (age < 0.5) { const k = 1 - smooth(0.12, 0.5, age), at = (x) => p.sway.localToWorld(V(x, t.y + 6, 0)), tone = p.side === 'you' ? INK.hersShot : INK.foeShot; light.streak(at(t.x + 34 * k), at(t.x - 46), 30 * k, tone, 1, 0.05); light.streak(at(t.x + 12 * k), at(t.x - 44), 17 * k, INK.fire, 1, 0.05) }
}
// ---------------------------------------------------------------- the ship itself
/** Whoever holds the end of an act is larger than she is and than every other captain, and higher still, for the eye looks down on him: on the board, on the map and where he comes. The rules give him the same cells. (A fresh player at The Carrier, 2026-12-23: "looked no bigger than any captain".) */
const LAST = { by: 1.15, high: 1.5 }, holds = (kind) => !!GREATS[kind].build.last // whoever has a way of his own to end holds an end; an act may have several of them, and one is drawn for each run (the owner, 2026-12-23)
/** Her shape, or that of another one, made before anybody stands there: it is the longest part of `make`. */
export const shapes = (kind) => void GREATS[kind].build.shapes()
/** How far he reaches from where he stands, on the board: to the end of the fire behind him, to his bow, and to either side. */
/** how high he stands over the board, with what is on his deck */
export const tall = (kind) => { reach(kind); return GREATS[kind].build.shapes().hull.boundingBox.max.y * (holds(kind) ? LAST.high : 1) }
export function reach(kind) { const { hull } = GREATS[kind].build.shapes(), k = holds(kind) ? LAST.by : 1; if (!hull.boundingBox) hull.computeBoundingBox(); const { min, max } = hull.boundingBox; return [min.x - 72, max.x, max.z].map((v) => v * k) }
/** the hull of a ship as it stands in the picture: whoever draws its outline reads it off this (../board/frame.js) */
export const solid = (kind) => GREATS[kind].build.shapes().hull
export function make(kind, { side: whose = 'you', square = S } = {}) {
  if (kind !== 'his') for (const k in GREATS) if (k.startsWith(`${kind}.`)) setTimeout(() => shapes(k), 1500) // what he will be when he has broken: made before it is wanted
  const p = new T.Group(), { build } = GREATS[kind], { at: bow, mouth: tube, loose, ...g } = build.shapes(), uni = ownU(), part = steel(uni, build, 'PART', whose)
  const set = (geo) => { const m = new T.InstancedMesh(geo.clone(), part, 6); m.now = new T.InstancedBufferAttribute(new Float32Array(24), 4); m.geometry.setAttribute('now', m.now); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m }
  uni.uCold.value = build.cold ? 1 : 0
  p.sway = new T.Group(); p.sway.name = kind; p.add(p.sway); p.rotation.order = 'YXZ'; const hull = new T.Mesh(g.hull, steel(uni, build)); hull.castShadow = hull.receiveShadow = true; hull.frustumCulled = false; p.hull = hull; p.bare = g.hull; p.more = burning([])
  p.moves = Object.fromEntries(Object.entries(g).filter(([k]) => k !== 'hull').map(([k, geo]) => [k, set(geo)])); p.sway.add(hull, ...Object.values(p.moves)); for (const k in p.moves) if (/slab|bare|leaf/.test(k)) for (let i = 0; i < 6; i++) p.moves[k].setMatrixAt(i, NIL) // there is one of each
  p.arms = (build.arms?.() ?? []).map((geo) => { const heat = { value: 0 }, m = new T.Mesh(geo, steel({ ...uni, uArm: heat }, build)); m.heat = heat; m.over = true; m.castShadow = true; m.frustumCulled = false; m.off = null; p.sway.add(m); return m })
  Object.assign(p, { kind, build, uni, loose, part, bow, tube: { ...tube, open: 0, has: null, what: null, came: -9, left: -9 }, slabs: bow.map(() => ({ on: true, t0: null, to: 0 })), slots: [0, 1, 2, 3], side: whose, square, u: square / S * (holds(kind) ? LAST.by : 1), bays: BAYS.map(({ x, s }, i) => ({ i, x, s, lid: 0, shut: 0, theirs: 0, out: 0, gun: 0, back: 0, draw: 0, dead: 0, soot: 0, hot: 0, held: -9, torn: false, aim: { from: LIES, to: LIES, t0: 0 }, holds: 0, rise: 0, rails: 0, bars: 0, lit: 0, shot: -99, has: 'null null', what: null, came: -9 })), queue: Promise.resolve(), blows: [], holes: [], asked: new Map(), locked: new Set(), fired: [], heel: 0, heelV: 0, back: 0, backV: 0, slide: 0, slideV: 0, spin: 0, runs: 0, was: null, lit: new Float32Array(LIGHTS).fill(1), dark: [], slot: 0, at0: { x: 0, z: 0, turn: 0, hurt: 0, sunk: false, lights: LIGHTS } })
  p.scale.set(p.u, p.u * (holds(kind) ? LAST.high : 1), p.u); ships.add(p); return p
}
export function pose(p, o = {}) { const had = p.at0.hurt, dark = p.dark.length; Object.assign(p.at0, o); if (o.hurt != null) { burn(p, whole(o.hurt)); tore(p, had, dark) } if (o.sunk === false) mends(p); else if (o.sunk && !p.end) { const at = p.met ?? MET[p.side] ?? { x: -14, z: 24 }; if (p.at0.hurt > 1 - 1e-6) { p.stall ??= clock - LONG; p.falls ??= Math.sign(at.z) || 1 } /* he lies where he had drifted to */ ends(p, at, clock - LONG, o.way) } return put(p) }
/** So many marks of her hull are left, and at once: for whoever shows her while nothing strikes her (../board/chart.js). Whether that is news */
export function marks(p, hull, of) { const hurt = 1 - hull / of; if (p.whole === of && Math.abs(p.at0.hurt - hurt) < 1e-6) return false; p.whole = of; p.lean = p.shown = null; pose(p, { hurt }); return true }
/** Every wound of a run, at its place (scars.js): list as ../shadow/wounds.mjs gives it; missing: so much of her hull is not mended; burns: the last of them does. Gives where each is, in her own frame. None of them, and she is as she was */
export function scars(p, list, { missing = 0, burns = false } = {}) { p.holes = []; p.torn = false; const all = placed(list, p.build.line?.side ?? HERS.side); wounds(p.uni, all, { open: openFrom(list, missing), burns: burns ? list.length - 1 : -1 }, p.at0.turn); return all }
/** where such a place is in the world, on whichever piece of her it is when she is broken */
export function spot(p, { x, z }, y = p.build.deck + 6) { p.updateMatrixWorld(true); const g = p.end?.all.visible && p.end.pieces.find((q) => x > q.from1 && x <= q.to1); return (g ? g.children[0] : p.sway).localToWorld(V(x, y, z)) }
/** the parts that are bolted to her: [{ id, bay: 0 to 5 }], fit.js. Whether that is news */
export function fit(p, list) { if (p.rolls?.next.some(([, side]) => !side)) { p.rolls.fit = list; return false } const key = list.map((q) => `${q.id}${q.bay}`).join(); if (key === (p.has ?? '')) return false; p.has = key; const old = p.hull.geometry; p.hull.geometry = list.length ? fitted(p.bare, list) : p.bare; if (old !== p.bare) old.dispose(); p.more = burning(list); return true }
/** the arms that he still has, port and starboard (../shadow/ends/rake.mjs). One that broke off since the last time tips outward and goes down beside him; still: it is gone already. */
export function arms(p, list, still = false) { p.arms.forEach((m, i) => { if (list[i]) { m.off = null; m.visible = !p.end; m.position.set(0, 0, 0); m.rotation.set(0, 0, 0) } else if (m.off === null) { m.off = still || calm ? clock - DROPS : clock } }) }
/** An arm is swung out over what lies at its side: forward, astern and back, about its shoulder. In `SWUNG / 2` seconds it has been everywhere. */
export const SWUNG = 1.1
export function swingsOut(p) { p.swung = clock }
const swinging = (p) => { if (p.swung === undefined) return; const t = (clock - p.swung) / SWUNG, done = t >= 1 || calm; p.arms.forEach((m, i) => { if (m.off !== null) return; const s = i ? 1 : -1, a = done ? 0 : Math.sin(t * 2 * Math.PI) * 1.15 * s, [x, z] = [S * 0.9, s * 58]; m.rotation.y = a; m.position.set(x - (x * Math.cos(a) + z * Math.sin(a)), 0, z - (z * Math.cos(a) - x * Math.sin(a))) }); if (done) p.swung = undefined }
const DROPS = 2.6, dropping = (p) => p.arms.forEach((m, i) => { if (m.off === null) return; const t = clock - m.off, s = i ? 1 : -1; if (t >= DROPS) { m.visible = false; return } m.position.set(-60 * (t / DROPS) ** 2, -150 * (t / DROPS) ** 2, s * 46 * (1 - Math.exp(-t * 1.6))); m.rotation.set(s * 0.55 * (1 - Math.exp(-t * 1.2)), -s * 0.35 * (t / DROPS), 0) })
/** where a part sits at bay i, in cells from her middle: ahead, and to starboard */
export const seat = (i) => [BAYS[i].x / S, BAYS[i].s * 22 / S]
/** Whose sky it is: 0 to 2, the act of a run (sky.js). */
export const heavens = (act) => { voice.world(act); return sky.world(act) }
/** What belongs to the great ships and is not in their groups: what burns and shines. Whoever shows them alone on another stage keeps it (../board/title.js, chart.js) */
export const stays = () => [light, ...lives.stays()], walled = lives.walled
/** p breaks in two: q is the half that has its bays and what lies in them, r the other one. Both give way to the blow, away from each other, and there is one flash across the seam. */
export function parts(p, q, r) {
  for (const b of q.bays) { const { what, ...had } = p.bays[b.i]; Object.assign(b, had); if (what && (!q.build.only || q.build.only.includes(b.i))) { b.what = what; q.sway.add(what) } else b.has = 'null null' }
  q.slabs.forEach((s, i) => { s.on = p.slabs[i].on }); q.parted = { t0: clock, x: q.build.seam, way: 1 }; r.parted = { t0: clock, x: r.build.seam, way: -1 }; voice.ram(false)
}
/** SNAPS: so many seconds each half still swings after it */
const SNAPS = 2.4, snaps = (p) => { if (!p.parted) return; const { t0, x, way } = p.parted, t = clock - t0; if (t > SNAPS) { p.parted = null; return } if (!calm) { p.sway.position.x += way * 26 * Math.exp(-t * 1.9) * Math.sin(Math.min(Math.PI, t * 2.6)); p.sway.rotation.x += way * 0.10 * Math.exp(-t * 2) * Math.sin(t * 5) } if (way < 0) return; const f = t < 0.09 ? 1 : 1 - smooth(0.09, 0.42, t); if (f <= 0) return; const at = (z) => p.sway.localToWorld(V(x, p.build.deck + 6, z)); for (const s of [1, -1]) light.streak(at(s * (80 + 90 * smooth(0, 0.14, t))), at(0), 40 * f, INK.fire, 1, 0.02); light.glow(at(0), 110 * f, INK.fire, f) }
export function drop(p) { mends(p); fit(p, []); for (const q of [...adrift]) if (q.p === p) ends1(q); ships.delete(p); p.removeFromParent(); for (const m of Object.values(p.moves)) { m.geometry.dispose(); m.dispose() } for (const m of p.arms) m.geometry.dispose() }
function put(p, o = {}) { const a = p.at0; p.position.set(o.x ?? a.x, 0, o.z ?? a.z); p.rotation.y = -(o.turn ?? a.turn); p.sway.position.set(0, 0, 0); p.sway.rotation.set(o.roll ?? 0, 0, 0); p.hush = o.hush ?? 0; return p }
const world = (p, x, z) => { const c = Math.cos(p.at0.turn), n = Math.sin(p.at0.turn); return [p.at0.x + (x * c - z * n) * p.u, p.at0.z + (x * n + z * c) * p.u] }
/** a place on the board in her own frame, where she is seen at this moment: at0 is where her last going began, until it has ended */
const own = (p, [X, Z]) => { const a = -p.rotation.y, c = Math.cos(a), n = Math.sin(a), x = X - p.position.x, z = Z - p.position.z; return [(x * c + z * n) / p.u, (-x * n + z * c) / p.u] }

// ---------------------------------------------------------------- the motions: each gives { len, f(t), end }
/** the seconds a shell is on its way, by how far it goes: one sees it cross; and from one pair of guns of a bay to the next */
const FLY = (far) => 0.26 + far / 1300, RIPPLE = 0.06
/** how far the barrels are drawn in, q of the wind-up being over: in, they slam out, and for a breath nothing moves */
const winds = (q) => (calm ? 0 : lerp(0.34 * smooth(0, 0.34, q), 0, clamp((q - 0.44) / 0.14) ** 2) - 0.05 * smooth(0.56, 0.60, q) * (1 - smooth(0.60, 0.80, q)))
/** The wind-up of what fires as soon as she is there falls into the end of her way there, and `fire` goes on from it. (The lead, 2026-12-23: "the guns' coming round falls into the time in which she already goes".) list: [{ bay, by: how far off, in the world, that ends which it fires at }]; first: the seconds of the wind-up */
export function readies(p, list, first) {
  const all = [...new Map(list.filter((l) => p.bays[l.bay]).map((l) => [l.bay, l])).values()]; p.ready = { t0: clock, first, bays: all.map(({ bay }) => p.bays[bay]) }
  comes(p, all.map(({ bay, by: [x, z] }) => { const b = p.bays[bay], [dx, dz] = own(p, [p.at0.x + x, p.at0.z + z]); return [b, [b.x + dx, b.s * S + dz]] }), first, clock + first + 1)()
}
/** Those that fire come round one after the other, each toward its place, and stand so until then. Gives what is heard of it, for whoever has not heard it yet */
function comes(p, list, first, until) {
  const by = Math.min(1, first * 0.2 / NEXT / list.length), ps = list.map(([b]) => aside(p, b.x, b.s * 60)), round = list.map(([b, at], i) => { b.holds = until; return trains(p, b, toward(b, at), i * by) })
  return () => (p.kind === 'her' ? voice.aims(ps, first, ps.filter((_, i) => round[i]), COMES, NEXT * by) : voice.far(ps[0] ?? 0, 'turns'))
}
const DO = {
  /** lines: [[from, to, side, on, bay, onto]] in the world, from the bow: a gun's own cell, the last one it takes, whether somebody lies there, the bay it stands in, and where the small ship lies that it hits. Without them every loaded bay of `side` fires `cells` far, straight out.
   *  THE WIND-UP: the barrels are drawn in, slam out, and for a breath nothing moves. THE BLOW: one bay goes off, all of it, and she gives way; then the next. What it hits is told when the last line of a bay has its turn: her shells are there by then. */
  fire(p, { side: name = 'starboard', cells = 3, lines, first = 0.8, lands = null, both = false } = {}) {
    const sign = (w) => (/^(left|port)/.test(w ?? name) ? -1 : 1), full = (l) => { const r = l.filter((b) => b.gun); return r.length ? r : l }
    lines ??= full(p.bays.filter((b) => b.s === sign())).map((b) => [world(p, b.x, b.s * S), world(p, b.x, b.s * S * (1 + cells)), name])
    lands ??= pace(lines.map((_, i) => i)).lands; const n = lines.length, all = clamp(n / 5), rows = []; if (!p.fired.some((e) => e && clock - e.t0 < 14)) p.slot = 0
    lines.forEach(([from, to, w, on = false, bay = null, onto = null], i) => {
      const [x, z] = own(p, from), s = Math.abs(z) > 30 ? Math.sign(z) : sign(w), b = p.bays[bay] ?? full(p.bays.filter((b) => b.s === s)).sort((a, c) => Math.abs(a.x - x) - Math.abs(c.x - x))[0]
      if (Math.hypot(to[0] - from[0], to[1] - from[1]) < 1) to = world(p, x, z + s * 30); if (rows.at(-1)?.b !== b) rows.push({ b, s, guns: [], fly: 0 })
      const row = rows.at(-1), fly = FLY(Math.hypot(to[0] - from[0], to[1] - from[1]) / p.u); row.guns.push({ b, s, x, on, onto, fly, l: [...from, ...to], k: (p.slot + i) % SHOTS }); row.fly = Math.max(row.fly, fly); row.t = first + lands[i]
    }); p.slot = (p.slot + n) % SHOTS
    for (const [i, row] of rows.entries()) { const there = row.t; row.t = both ? first + i * Math.min(0.1, 0.24 / rows.length) : Math.max(first * 0.8, there - row.fly); if (both) for (const e of row.guns) e.fly = there - row.t; row.guns.forEach((e, j) => { e.mine = p.build.muzzles.filter((_, i) => row.guns.length === 1 || (p.build.besides ? (i < 2 ? 0 : row.guns.length === 2 ? 1 : 1 + (i - 2 >> 1)) : i % row.guns.length) === j); e.t = row.t + j * RIPPLE; if (e.onto && !both) e.fly = Math.max(0.10, there - e.t) /* it is there when its number is */ }) }
    const had = p.ready ? Math.min(first, clock - p.ready.t0) : 0, said = !!p.ready; p.ready = null
    const last = rows.at(-1)?.t ?? 0, len = first + (lands.at(-1) ?? 0) + 1.2; let come = false
    return { len: len - had, f(t) { t += had
      if (!come) { come = true; const round = comes(p, rows.map(({ b, guns: [{ l }] }) => [b, own(p, l.slice(2))]), first, clock + len + 0.3); if (!said) round() } // they have come round before they are drawn in
      for (const { b } of rows) b.draw = winds(t / first)
      rows.forEach(({ guns, b, s }) => guns.forEach((e, j) => { if (e.gone || t < e.t) return; e.gone = true; e.t0 = clock - (t - e.t); if (!j) { p.backV -= s * 0.085; p.slideV -= s * 24; b.shot = e.t0; b.back = 1 } p.uni.uGun.value[e.k].set(e.x, s * 62); p.fired[e.k] = e; if (p.kind === 'her') { const side = rows.filter((q) => q.s === s); voice.gun(aside(p, b.x, s * 60), side.findIndex((q) => q.b === b), side.length, j > 0) } else if (!j) voice.far(aside(p, b.x, s * 60), 'gun') }))
      put(p, { hush: t < last + 1.15 ? all : 0 }) } }
  },
  /** Slow to begin, the whole length of her. The engines on her flanks burn before anything of her moves, and near the end the others burn against it: so much steel does not stop by itself, and it goes a little too far (weight.js) */
  turn(p, { turn = p.at0.turn + Math.PI / 2 } = {}) { const a = p.at0.turn, d = wrap(turn - a), T1 = 3.4, way = Math.sign(d); if (p.kind === 'her') voice.groan(T1, aside(p, 124, -48 * way), aside(p, -150, 59 * way)); return { len: T1, end: { turn: wrap(turn), thrust: 0 }, f: (t) => { const q = t / T1, e = slowly(q); p.at0.thrust = way * (smooth(0, 0.07, q) * (1 - smooth(0.50, 0.62, q)) - 0.75 * smooth(0.66, 0.74, q) * (1 - smooth(0.92, 1, q))); put(p, { turn: a + d * e }) } } },
  move(p, { to = world(p, S, 0), push = null } = {}) { const a = { ...p.at0 }, dx = to[0] - a.x, dz = to[1] - a.z, T1 = 1.3 + 0.8 * Math.hypot(dx, dz) / p.square; const [u, v] = push?.d ?? [0, 0]; return { len: T1, end: { x: to[0] + u, z: to[1] + v }, f: (t) => { const q = t / T1, e = slowly(q), k = push ? beside.taken(push.from, e) : 0; p.went = [Math.sign(Math.round(dx)) * p.square, Math.sign(Math.round(dz)) * p.square, clock]; put(p, { x: a.x + dx * e + u * k, z: a.z + dz * e + v * k }) } } },
  /** to the side and not ahead, way: 1 to starboard, -1 to port (beside.js) */
  aside(p, { to, way }) { const { len, end, f } = DO.move(p, { to }); if (p.kind === 'her') voice.groan(len, aside(p, 90, 50 * way), aside(p, -90, 50 * way)); return { len, end: { ...end, beside: 0 }, f(t) { const q = t / len; f(t); p.at0.beside = way * beside.burnt(q); if (!calm) p.sway.rotation.x += way * beside.leans(q) } } },
}
export function play(p, motion, o = {}) {
  if (motion === 'hit') return Promise.resolve(struck(p, o.at ?? o.from ?? [p.at0.x, p.at0.z], { harm: false })); if (!DO[motion]) return Promise.resolve()
  for (const b of p.bays) b.draw = 0; return p.queue = p.queue.then(() => new Promise((done) => { p.act = { ...DO[motion](p, o), t0: null, done } }))
}

/** What ../board/scene.js still asks for from the days when there was a field under her. There is nothing there now that could change */
export const travels = () => {}, cast = () => {}

// ---------------------------------------------------------------- one picture
let looks = null // from where
export function frame(camera, seconds) {
  looks = camera.position; const dt = clamp(seconds - clock, 0, 0.1), m = camera.matrixWorld.elements, { sun, scene } = space; clock = seconds; U.uT.value = seconds
  U.uSun.value.copy(sun.position).sub(sun.target.position).normalize(); U.uEye.value.set(sun.target.position.x, sun.target.position.z, Math.atan2(m[2], m[0]), sun.shadow.camera.right); [[0.42, 0.45, 0.79], [0.42, 0.50, 0.76]].forEach((v, i) => U.uRim.value[i].set(...v).applyAxisAngle(UP, -U.uEye.value.z).normalize()); light.begin()
  for (const q of scene.children) {
    if (!q.kind || ships.has(q) || !q.at0) continue; if (!q.bare) { q.bare = true; q.traverse((c) => { c.castShadow = false }) }
  }
  let hush = 0; U.uThere.value.set(0, 0); drifts(); const seen = [...ships].filter((p) => p.visible || (step(p), false)) // what burns and shines on one is drawn with all the others, and not with the ship: of one that another page has put away nothing may be there either (his flames hung on the map beside her when a saved run was opened from the first page)
  for (const p of seen) { live(p, dt); const [m, on] = GREATS[p.kind].there; U[m].value.copy(p.matrixWorld).invert(); U.uThere.value[on] = 1; hush = Math.max(hush, p.hush) }
  U.uHush.value += (hush - U.uHush.value) * (1 - Math.exp(-dt * (hush ? 5 : 1.4))); lives.frame(seen, clock, light); if (ships.size) shadows(); light.end(seconds)
}
/** shadows are painted again when a great ship, the light, a lid or a gun has moved */
function shadows() { const { sun } = space, q = sun.position, t = sun.target.position; space.shades([q.x, q.y, q.z, t.x, t.z, ...[...ships].flatMap((p) => [p.hull.geometry.id * 9, p.position.x * 4, p.position.z * 4, p.rotation.y * 400, p.sway.rotation.x * 140, p.sway.position.z * 4, p.lay ?? 0, p.sway.children.length, ...p.bays.flatMap((b) => [b.lid * 40, (b.out - b.back) * 40, b.rise * 20, b.what ? b.what.position.z : 0]), p.tube.open * 40, p.tube.what ? p.tube.what.position.x * 4 : 0, ...p.slabs.map((q) => (q.on ? -1 : q.t0 == null ? 0 : clock * 9))]), adrift.size ? clock * 9 : 0], clock, 5) }
function step(p) { const a = p.act; if (!a) { for (const b of p.bays) b.draw = 0; return put(p) } a.t0 ??= clock; const t = clock - a.t0; if (t < a.len) return a.f(t); p.act = null; Object.assign(p.at0, a.end); put(p); a.done() }
function live(p, dt) {
  swinging(p); dropping(p); step(p); if (p.ready) { const q = (clock - p.ready.t0) / p.ready.first; if (q > 3) p.ready = null; else for (const b of p.ready.bays) b.draw = winds(q) } sway(p, late(p, dt), dt)
  rolled(p, dt); snaps(p); p.sway.rotation.x += lives.hangs(p, dt, clock, calm); let roll = 0; p.blows = p.blows.filter((b) => { const t = clock - b.t0, s = Math.sign(b.z); if (!calm && b.roll != null) { const f = b.roll * gives(t); if (b.end) p.sway.position.x -= Math.sign(b.x) * 6 * f; else { roll -= s * ROLL * f; p.sway.position.z -= s * 5 * f } } else if (!calm) { p.sway.rotation.x -= Math.sign(b.z) * 0.009 * b.k * Math.exp(-t * 3) * Math.sin(t * 13); p.sway.position.z -= Math.sign(b.z) * 1.5 * b.k * b.k * smooth(0, 0.25, t) * (1 - smooth(0.4, 3, t)) } return t <= 3 }); p.sway.rotation.x += clamp(roll, -0.09, 0.09); drift(p); p.updateMatrixWorld(true);
  for (let i = 0; i < LIGHTS; i++) { const off = p.dark.includes(i), blow = off && p.blows.find((q) => q.gone.includes(i)); p.lit[i] = blow ? Math.min(p.lit[i], fails(clock - blow.t0 - after(blow.gone.indexOf(i), blow.step))) : off ? Math.max(0, p.lit[i] - dt * 2) : Math.min(1, p.lit[i] + dt * 1.5) } p.uni.uLives.value.set(p.lit); p.uni.uDark.value = p.dark.length ? 1 : 0
  for (const b of p.bays) { b.soot = b.dead ? 1 : Math.max(0, b.soot - dt * 0.9); b.hot = Math.max(0, b.hot - dt / (b.hot > 0.4 ? 1.2 : 7)); p.uni.uBay.value[b.i].set(b.soot, b.dead ? Math.max(0.10, b.hot) : b.hot * b.soot, clock - b.held < 0.16 ? 1 : 0, b.lit = p.over === b.i ? Math.min(1, b.lit + dt * 8) : Math.max(0, b.lit - dt * 2.4)) }
  if (p.near) p.close = Math.min(1, (p.close ?? 0) + dt / 0.8); else p.close = 0
  if (p.holes.length || p.open || p.torn) { p.torn = !!(p.holes.length || p.open); fresh(p.uni, [...p.holes.map((h) => ({ ...h, hot: clamp(1 - (clock - h.t0) / COOLS) })), ...opened(p, clock)], p.at0.turn, p.close) } plating(p); doors(p, dt); warms(p, dt); shine(p); burns(p, dt); p.lay = p.end ? lies(p, clock, light, calm, looks) : 0; if (p.kind === 'her') voice.is(p.runs * runs(p), Math.min(1, Math.abs(p.spin)), p.at0.hurt)
}
/** What a blow does to all of her: she gives way to it, 2 degrees for two of her marks, and comes back once, heavily. t: seconds since. 1 at its most, a quarter of a second in. (The Mac's list, 2026-12-23: "she rolls 2° and back") */
const ROLL = 0.035, gives = (t) => 2.2 * Math.exp(-2.6 * t) * Math.sin(4.2 * t)
/** Her last mark is gone: her engines catch twice and are out, and nothing on her drives her any more. 1: they run */
const runs = (p) => { if (p.stall != null && p.at0.hurt < 1 - 1e-6) p.stall = p.falls = null; if (p.stall == null) return 1; const t = clock - p.stall; return t < 0.08 ? 1 : t < 0.18 ? 0.1 : t < 0.32 ? 0.85 : t < 0.42 ? 0.05 : t < 0.52 ? 0.45 : 0 }
/** So she goes on by herself, slower and slower, and hangs over (lives.js). What breaks then breaks where she has come to */
const drift = (p) => { runs(p); if (p.stall == null || calm) return; const u = clock - p.stall, far = 1 - Math.exp(-u / 2.6), s = p.falls; p.sway.position.x += 34 * far; p.sway.position.z -= s * 8 * far; p.sway.rotation.y += s * 0.035 * far }
const ROUND = new T.Matrix4(), rooted = (g) => g.in + g.out - g.tail, M = new T.Matrix4(), ONE = V(1, 1, 1), AT = V(), PORT = new T.Quaternion().setFromAxisAngle(UP, Math.PI), AHEAD = new T.Quaternion()
/** The lids, the gates and the guns. A gun comes when the way is open, and a lid closes when the gun is in. What has fired is thrown back and stands in its bay, run in, until it is loaded: then it goes out again */
function doors(p, dt) {
  const { lid, gate, besides, great, rail } = p.moves, { build: B } = p, go = (a, to, by) => (Math.abs(to - a) <= by * dt ? to : a + Math.sign(to - a) * by * dt)
  for (const b of p.bays) {
    const target = p.build.cold && b.shut ? b.shut : b.out > 0.3 ? 0 : b.shut
    b.lid = go(b.lid, target, 0.75); b.rise = b.torn ? 0 : go(b.rise, (b.gun || b.empty) && b.lid < 0.3 ? 1 : b.out > 0.02 ? b.rise : 0, 3.2); b.bars = go(b.bars, b.rails && b.lid < 0.5 ? 1 : 0, 4); b.out = go(b.out, b.lid < 0.3 && (b.rise > 0.99 || b.torn) ? b.gun * (b.dead ? 0.3 : 1) : 0, b.torn ? 2.4 : 1.7); if (b.out <= 0.001) b.torn = false; b.back = go(b.back, 0, 0.5); const e = slowly(b.lid) - (clock - (b.grasp ?? -9) < 0.2 && !calm ? 0.10 * Math.max(0, Math.sin(clock * 1.9 + b.i)) ** 16 * (0.6 + 0.4 * Math.sin(clock * 38)) : 0) /* somebody holds it shut (../pieces/boats.js, grips): every few seconds it tries */, out = slowly(b.out), kick = b.back * b.back * 0.62 + b.draw, [look, run] = looks1(b), z = (d) => b.s * d, turn = b.s > 0 ? AHEAD : PORT
    if (b.holds && clock > b.holds) { b.holds = 0; aims(p, [...p.asked].map(([bay, at]) => ({ bay, at })), p.locked.size > 0) }
    /* a: how far it looks to the bow; root: where it turns. Two or four in one shape turn each about its own place */ const set = (m, x, y, d, size = 1, long = 1, a = 0, root = 0) => { if (B.only && !B.only.includes(b.i)) return m.setMatrixAt(b.i, NIL); M.compose(AT.set(b.x + x, y, z(d)), turn, ONE.set(size, size, size * long)); m.setMatrixAt(b.i, a ? M.premultiply(ROUND.set(1, 0, b.s * Math.sin(a), -Math.sin(a) * root, 0, 1, 0, 0, 0, 0, Math.cos(a), b.s * root * (1 - Math.cos(a)), 0, 0, 0, 1)) : M); m.now.setXYZW(b.i, b.theirs, clock - b.shot < 8 ? clock - b.shot : -1, b.i, 0) }
    set(lid, 0, B.lid.y - (B.lid.sinks ?? 0) * (1 - e), lerp(B.lid.in, B.lid.shut, e)); set(gate, 0, lerp(B.gate.down, B.gate.up, e), B.gate.z); if (besides) set(besides, 0, B.besides.y - 20 * (1 - slowly(b.rise)), B.besides.in + (out * run - kick) * B.besides.out, b.rise <= 0.01 || b.torn ? 0 : 1 /* only beside a gun that lies there: no barrel that never fires */, 1, look, B.besides.in + B.besides.out - B.besides.long - 6); const muzzle = B.great.in + (out * run - kick) * B.great.out; set(great, 0, B.great.y - 26 * (1 - slowly(b.rise)), muzzle, b.rise <= 0.01 || b.torn ? 0 : 1, clamp((muzzle - 8) / B.great.tail, 0.3, 1), tight(B.great, look), rooted(B.great)); /* run in, a gun is shorter: it never reaches into the bay across */ set(rail, 0, B.floor + 0.2, lerp(22, 57, slowly(b.bars)), b.bars > 0.01 ? 1 : 0)
    if (b.what) { b.what.visible = b.lid < 0.98; const t = clamp((clock - b.came - (b.rails ? 0.12 : 0)) / 0.45), [from, to] = b.what.way; b.what.position.z = lerp(from, to, 1 - (1 - t) ** 3) }
    if (p.build.cold) p.uni.uBay.value[b.i].w = b.lid
  }
  tubes(p, dt); ball.frame(p, clock)
  for (const m of Object.values(p.moves)) { m.instanceMatrix.needsUpdate = true; m.now.needsUpdate = true }
}
/** What is heavy goes on by itself: she leans out of a swing and comes back when it is long over. A side of hers is slower still: she lies furthest over when the last gun is long quiet, and takes seven seconds to come up again */
function sway(p, rate, dt) {
  p.spin += (rate - p.spin) * (1 - Math.exp(-dt * 3)); const n = Math.max(1, Math.ceil(dt / 0.016)), h = dt / n, to = clamp(-p.spin * 0.14, -0.12, 0.12)
  for (let i = 0; i < n; i++) { p.heelV += (-3.2 * (p.heel - to) - 1.5 * p.heelV) * h; p.heel += p.heelV * h; p.backV += (-0.72 * p.back - 0.92 * p.backV) * h; p.back += p.backV * h; p.slideV += (-6 * p.slide - 4 * p.slideV) * h; p.slide += p.slideV * h }
  if (!calm) { p.sway.rotation.x += p.heel + p.back; p.sway.position.z += p.slide; if (p.strain) p.sway.position.x += p.strain; if (p.heave) { const t = clock - p.heave.t0; p.sway.position.x += p.heave.k * Math.sin(Math.min(9, t) * 7) * Math.exp(-t * 3.4); if (t > 2) p.heave = null } /* a cable that comes tight (../pieces/claw.js) */ }
}
/** What is brighter than a surface can be: the mouths of the guns, one hard flash each and gone, and the shells that leave them: a body with a point at both ends, and the line it leaves behind it */
function shine(p) {
  const at = (x, y, z) => p.sway.localToWorld(V(x, y, z)), tone = p.side === 'you' ? INK.hersShot : INK.foeShot; let used = 0
  for (let k = 0; k < SHOTS; k++) { const e = p.fired[k], age = e ? clock - e.t0 : -1, on = age >= 0 && age < 14; p.uni.uShot.value[k] = on ? age : -1; if (on) used = k + 1; if (!on || age > e.fly + 0.4) continue
    const a = V(e.l[0], 0, e.l[1]), b = V(e.l[2], 0, e.l[3]), d = b.clone().sub(a).normalize(), side = V(-d.z, 0, d.x), f = age < 0.07 ? 1 : 1 - smooth(0.07, 0.24, age), q = age / e.fly
    for (const [x, z, y, big] of e.mine) {
      const great = big === p.build.muzzles[0][3], [look] = looks1(e.b), a1 = great ? tight(p.build.great, look) : look, root = great ? rooted(p.build.great) : z - (p.build.besides?.long ?? 0) - 6, m = at(e.b.x + x + Math.sin(a1) * (z - root), y, e.s * (root + Math.cos(a1) * (z - root))), off = m.clone().sub(a); off.addScaledVector(d, -off.dot(d))
      if (f > 0) { const long = 60 + 70 * smooth(0, 0.08, age); const h = big < 1 && p.build.besides ? 0.6 : big, r = h * f; light.streak(m.clone().addScaledVector(d, long * 1.15 * h), m, 30 * r, tone, 1, 0.02); light.streak(m.clone().addScaledVector(d, long * h), m, 18 * r, INK.fire, 1, 0.02); if (h === big) for (const s of [1, -1]) light.streak(m.clone().addScaledVector(d, 26 * big).addScaledVector(side, s * 34 * big), m, 11 * big * f, INK.fire, 1, 0.02); light.glow(m, 28 * r, INK.fire, 1) }
      const past = e.on ? 1 : 1.35, far = e.onto ? V(e.onto[0], 6, e.onto[1]).addScaledVector(off, 0.14) /* they end on whom they hit, and not beside it */ : b.clone().add(off).addScaledVector(d, e.on ? -8 : 20), w = 11 * big * (q > 1 ? 1 - (q - 1) / (past - 1) : 1); if (q >= past) continue
      const head = (s) => m.clone().lerp(far, 1).sub(m).multiplyScalar(Math.max(0, s)).add(m), n = far.distanceTo(m), tip = head(q), neck = head(q - 9 / n), tail = head(q - 48 * big / n); light.streak(head(q - 0.45), neck, 2.2 * big, tone, 1, 0.1); light.streak(tail, neck, w, tone, 1, 0.02); light.streak(tip, neck, w, tone, 1, 0.02); light.streak(head(q - 30 * big / n), neck, w * 0.5, INK.fire, 1, 0.02)
    } }
  p.uni.uShots.value = used
}
/** The engines. Those behind burn while it goes ahead, those on its flanks while it comes round: at the bow on the one side, at the stern on the other */
function burns(p, dt) {
  const { x, z } = p.position, a = -p.rotation.y, was = p.was ?? { x, z }, ahead = dt > 0 ? ((x - was.x) * Math.cos(a) + (z - was.z) * Math.sin(a)) / dt / p.u : 0; p.was = { x, z }
  p.runs += ((p.at0.burn ?? clamp(Math.abs(ahead) > 400 ? 0 : ahead / 26)) - p.runs) * (1 - Math.exp(-dt * 4)); const still = runs(p), rests = calm || p.end ? 0 : (1 - clamp(p.runs * 6)) * still, run = p.runs * still, [warm, hot] = p.build.burns, at = (x, y, z) => p.sway.localToWorld(V(x, y, z)), flick = (i) => 0.92 + 0.08 * Math.sin(clock * 31 + i * 2.4)
  const lasts = p.build.engines.map((_, i) => lives.engine(p, i, clock)), of = (i) => lasts[i] ?? 1; p.uni.uEng.value.forEach((v, i) => v.set(p.build.engines[i]?.[2] ?? 1e5, of(i)))
  /** two long points, one in the other: pale, and what is hottest in it */
  const flame = (from, to, r, k) => { light.streak(to, from, r * 1.5, warm, 1, 0.02); light.streak(from.clone().lerp(to, 0.55), from, r * 0.95, hot, 1, 0.05) }
  if (run > 0.02) [...p.build.engines, ...p.more.engines].forEach(([x, y, z, r], i) => { const k = run * flick(i) * of(i); if (k > 0.03) flame(at(x + 1, y, z), at(x - r * (2 + 7 * k), y, z), r, k) })
  // While she waits her engines breathe: a short flame in each, that comes and goes in five seconds, one a little after the other.
  p.uni.uRun.value = Math.max(run, rests * (0.30 + 0.12 * Math.sin(clock * 1.25))); if (rests > 0) [...p.build.engines, ...p.more.engines].forEach(([x, y, z, r], i) => { if (of(i) < 0.05) return; const k = rests * of(i) * (0.62 + 0.38 * Math.sin(clock * 1.25 - i * 0.8)); const deep = at(x + r * 0.9, y, z); light.streak(at(x - r * (0.3 + 1.6 * k), y, z), deep, r * 1.05, warm, 1, 0.08); light.streak(at(x + r * (0.2 - 0.8 * k), y, z), deep, r * 0.6, hot, 1, 0.08); light.glow(deep, Math.min(15.9, r * 1.6), hot, rests * of(i)) })
  const push = p.act ? p.at0.thrust ?? 0 : 0, turn = Math.abs(push), s = Math.sign(push); if (turn > 0.03) p.build.jets.forEach(([x, y, z], i) => { const side = (x > 0 ? -1 : 1) * s, k = turn * flick(i); for (const d of [-11, 0, 11]) flame(at(x + d, y, side * z), at(x + d, y - 2, side * (z + 14 + 62 * k)), 5.4, k) })
  if (p.act && p.at0.beside) beside.engines(p.at0.beside, at, flame, flick)
  if (p.rolls) { const q = p.rolls.t / ROLLS, k = smooth(0, 0.05, q) * (1 - smooth(0.36, 0.46, q)) - smooth(0.58, 0.66, q) * (1 - smooth(0.92, 1, q)); if (Math.abs(k) > 0.03) p.build.jets.forEach(([x, , z], i) => { for (const side of [1, -1]) for (const d of [-11, 11]) { const up = -side * Math.sign(k), f = Math.abs(k) * flick(i + side + 1); flame(at(x + d, up * 8, side * (z - 6)), at(x + d, up * (22 + 66 * f), side * (z + 4)), 6, f) } }) } // the same engines, blowing up on the one side and down on the other, and then against it
  if (turn > 0.03) p.more.jets.forEach(([x, y, z, r], i) => { if (Math.sign(z) !== (x > 0 ? -1 : 1) * s) return; const k = turn * flick(i + 5); flame(at(x, y, z), at(x, y, z + Math.sign(z) * (14 + 70 * k)), r, k) })
}
