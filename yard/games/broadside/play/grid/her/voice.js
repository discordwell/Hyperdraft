// voice.js: what she hears. It is space: nothing reaches her but what touches her, through her own steel. Her guns, her engines, her bays, what strikes her, what she runs over are near and heavy; what happens anywhere else is light,
// and `far` is what comes of it: small, dry, with nothing of her steel behind it. Nothing that is seen to happen is silent, and nothing far is loud. Between two turns there is only the bed. How each thing sounds by itself is metal.js; here is what is heard when, how loud, and from where in her.
// Silent, and not even begun, until hear(true).
import { BANK, IN, RATE, TAIL, tail } from './metal.js'
import { ROUND, singer } from './sings.js'

let A = null, told = null, on = false, made = {}, last = {} // told: the second it is, where the clock of the context does not say so (play/_bench/sound.mjs)
let master, sets, bed, page, lifts, over, stage, acts, act = 0, set = [1, 1] // sets: before everything else, how loud whoever plays has made all that is heard but the bed, and the bed: `set`, 1 is as it was made. acts: two of them, so that what is cut off dies in the one while the next begins in the other
const now = () => told ?? A?.currentTime ?? 0, r = Math.random, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const gain = (k, to) => { const g = A.createGain(); g.gain.value = k; if (to) g.connect(to); return g }

// ---------------------------------------------------------------- the steel, and the one level of everything
const LOUD = 0.9 // the master level
/** How loud each thing is as a whole, in dB: the one place to make one of them louder or softer. In this order: bed < page < launch < gun < full side < torpedo in the hull < ram < the end; play/_bench/sound.mjs measures it */
const LEVEL = {
  sings: -2, bed: 6.7, loads: 11.1, groan: -1,
  'sails on': 9.8, 'sails into': -1.4, 'sails meets': -2, 'sails first': -3, 'lands yard': -2.6, 'lands wreck': 0.6, 'lands quiet': -4, 'lands signal': 14.6, steel: 14.6, clank: 5.5, raps: 10, 'refit cut': 2, 'refit falls': 8, 'refit seam': 12, 'refit cools': 9, enters: -7,
  laid: 14.6, taken: 16.2, dead: 10.5, turn: 2.5, pressed: 17, tick: 9, lifted: 17.6, drawn: 13.1, spent: 8.6,
  'far goes': 12.3, 'far turns': 15.1, 'far shot': 10.8, 'far gun': 11.8, 'far hit': 12.6, 'far stopped': 16.8, 'far held': 16.9, 'far in': 15.7, 'far lost': 15.3, 'far breaks': 14.8, 'far taken': 7, 'far bursts': -4, counts: 5.4, 'far dries': 11.5, 'far sweeps': 15, 'far blunt': 16, 'far blown': 9.3, runs: 11.6, 'stops his': 2.8, 'stops hers': 13.3,
  'lies gun': 8.4, 'lies again': 7.2, 'lies torpedo': 13.4, 'lies ship': 14.7, lid: 5.9, 'leaves flight': 6.6, 'leaves ship': 5.2, 'leaves torpedo': 1.2, home: 9.5, mends: 5.3,
  aims: 6.7, trains: -2, locks: -2, 'gun 1': 3.6, 'gun 2': 1, 'gun 3': -4.1,
  'knock shots': 10.6, 'knock gun': 18.2, 'knock torpedo': 6.3, 'knock torpedo into': -9.3, 'knock ice': -4.1, 'held ice': -0.5, 'held blow': 3.2, 'out shots': 1.6, 'out gun': -1.9, 'out torpedo': -4.6, 'out torpedo into': -8.6, 'out ice': -4.1, 'out ram': -6,
  'strip hers': 4.1, 'strip his': 14.4, ice: 4.2, crush: -0.5, comes: -3.4, board: 8.6, holds: -2.1, ram: -6.3, won: -1.8, slides: 4, goesOff: 4, fails: 4, lost: -6.5, 'bulkhead hers': 0, 'bulkhead his': -8, 'stalls hers': 0, 'stalls his': 0,
  'thrown hers': 5, 'thrown his': -1, 'bites hers': 3.4, 'bites his': -0.5, 'taut hers': 1.2, 'taut his': -6, 'parted hers': 3, 'parted his': 1, 'drawnIn hers': 0, 'drawnIn his': 0, beam: -2.5, fetches: 0, setsDown: 0, creaks: -11, 'overboard hers': 3, 'overboard his': 8, empties: 0, rises: 6, sinks: 4.5, clears: 4,
}
const whose = (mine) => (mine ? 'hers' : 'his')
/** what else decides which row it is */
const ROW = { lies: (what) => (/^(gun|again)$/.test(what) ? what : /torpedo|mine/i.test(what) ? 'torpedo' : 'ship'), far: (p, kind = 'shot') => kind, leaves: (what) => what, sails: (sec, how = 'on') => how, lands: (kind) => kind, refit: (what) => what, gun: (p, nth, of = 1) => Math.min(3, of), strip: (left, his) => (his ? 'his' : 'hers'), bulkhead: (k, of, his) => (his ? 'his' : 'hers'), stalls: (p, his) => (his ? 'his' : 'hers'), thrown: (p, mine) => whose(mine), overboard: (p, mine) => whose(mine), bites: (p, mine) => whose(mine), taut: (p, k, mine) => whose(mine), parted: (p, mine) => whose(mine), drawnIn: (p, mine) => whose(mine), held: (p, by) => (by === 'ice' ? 'ice' : 'blow'), knock: (p, by = 'gun') => by.replace(/ (slow|small)$/, ''), out: (p, n, first, step, by = 'gun') => by.replace(/ (slow|small)$/, ''), stops: (p, his = true) => (his ? 'his' : 'hers') }
const times = (dB) => 10 ** (dB / 20), near = (v, by = 0.15) => v * (1 + by * (2 * r() - 1))
let level = 1, lies = false // of what is being said; lies: it goes on under everything else, and gives way to the greatest blows
/** A browser opens no worker whose file lies at another address than the page (yardkit, 2026-12-24: the game's files will). Then it is one of the page's own that fetches it from there */
const opens = (file) => { const { origin, href } = new URL(file, document.baseURI); return origin === globalThis.origin ? href : URL.createObjectURL(new Blob([`importScripts(${JSON.stringify(href)})`], { type: 'text/javascript' })) }
/** on: a context, one without a loudspeaker too. at: then the second it is. work: how its pieces of work are done. steel: the address of steel.worker.js, where all of it is made beside the page; without one, or where that does not go, it is made here by `work` */
export function build(ctx, { at = null, work = slowly, steel = null } = {}) {
  A = ctx; told = at; made = {}; last = {}; act = 0; far = {}; tore = {}; broke = hush = summed = -9; rows = {}; quiet = -99; stood = false
  // One limiter for everything, and behind it a wall: whatever still comes over 0.7 is bent, and nothing leaves above 0.84, which leaves room for what lies between two samples
  const press = A.createDynamicsCompressor(), wall = A.createWaveShaper(), N = 2049; press.threshold.value = -5; press.knee.value = 3; press.ratio.value = 20; press.attack.value = 0.002; press.release.value = 0.16
  wall.curve = Float32Array.from({ length: N }, (_, i) => { const v = (i / (N - 1) * 2 - 1) * 2, a = Math.abs(v); return Math.sign(v) * (a < 0.7 ? a : 0.7 + 0.14 * Math.tanh((a - 0.7) / 0.14)) }); const deep = A.createBiquadFilter(); deep.type = 'highpass'; deep.frequency.value = 36; deep.Q.value = 0.7; deep.connect(press); master = gain(0, deep); press.connect(gain(0.5 * UNDO, wall)); wall.connect(A.destination)
  sets = set.map((v) => gain(v, master)); stage = gain(1, sets[0]); acts = [0, 1].map(() => { const out = gain(1, stage), room = A.createConvolver(), steel = A.createBiquadFilter(); steel.type = 'highpass'; steel.frequency.value = 95; steel.Q.value = 0.5; steel.connect(room); room.normalize = false; room.connect(gain(0.42, out)); const act = { out, into: gain(1, out), steel, room, live: new Set() }, both = [gain(1, act.into), gain(1, steel)]; act.low = { into: both[0], steel: both[1], both, live: act.live }; return act })
  bed = gain(1, sets[1]); page = beside(true); lifts = beside(true); over = beside(); if (told !== null) { on = true; master.gain.value = LOUD }
  song = singer({ A, made, out: gain(times(LEVEL.sings), bed), lowest: TONE * (1 + 0.06 * (r() - 0.5)), now: () => due(), ahead: told === null ? 4 : ROUND }); if (told === null) setInterval(song.fill, 1000)
  const has = (name, x) => { const b = A.createBuffer(1, x.length, RATE); b.copyToChannel(x, 0); (made[name] ??= []).push(b); if (LAYERS[name]) begins(name, b) }
  const rings = (out) => { const b = A.createBuffer(2, Math.round(TAIL * A.sampleRate), A.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c), x = out[c], k = RATE / A.sampleRate; for (let i = 0; i < d.length; i++) { const u = i * k, j = Math.floor(u); d[i] = ((x[j] ?? 0) * (1 - u + j) + (x[j + 1] ?? 0) * (u - j)) * Math.sqrt(k) } } for (const a of acts) a.room.buffer = b }
  const here = () => { const t = tail(), jobs = BANK.map(({ name, make }) => { const all = make(), step = () => { const { done, value: x } = all.next(); if (done) has(name, x); else jobs.unshift(step) }; return step }); jobs.splice(20, 0, ...t.jobs, () => rings(t.out)); work(jobs) }
  song.world(place); if (sung) voice.plays(...sung)
  if (steel) try { const w = new Worker(opens(steel)); w.onmessage = ({ data: { name, x, tail } }) => (tail ? rings(tail) : has(name, x)); w.onerror = () => { w.terminate(); here() } } catch { here() } else here()
  return master
}
export const tell = (t) => { told = t }
/** what the browsers' limiter adds of its own accord is taken off again */
const UNDO = 10 ** (-4.75 * 0.6 / 20)
/** a few milliseconds at a time, so that no picture waits for it */
function slowly(jobs) { const stop = performance.now() + 5; while (jobs.length && performance.now() < stop) jobs.shift()(); if (jobs.length) setTimeout(slowly, 12, jobs) }
const C = globalThis.AudioContext ?? globalThis.webkitAudioContext
/** All of it is made, and nothing is heard yet: so the first press is heard already. A browser keeps it silent until then in any case */
export function ready() { if (A || !C) return; build(new C(), { steel: globalThis.host?.steel /* the shell this page stands in has it lying there: ../../../client/page.ts */ }); document.addEventListener('visibilitychange', wake) }
/** How loud she is, and how loud the bed: 0 to 1 each, as a slider goes */
export function loud(she, room) { set = [she, room].map((v) => clamp(v) ** 2); if (A) for (const [i, g] of sets.entries()) g.gain.setTargetAtTime(set[i], now(), 0.03) }
/** Switched on again she swells, so that nothing jumps at whoever pressed; at the first press of all she is there at once. */
let cut = false
export function hear(yes) {
  const back = cut; cut = !yes; on = !!yes && !!C; if (on) ready(); if (!A) return
  master.gain.setTargetAtTime(on ? LOUD : 0, now(), on && back ? 0.2 : 0.03); wake()
}
/** A page nobody looks at is silent, and one that is switched off costs nothing */
const wake = () => { if (on && !document.hidden) void A.resume?.(); else if (document.hidden) void A.suspend?.(); else setTimeout(() => { if (!on) void A.suspend?.() }, 200) }

/** Her lowest tone, in hertz. It is a little another one each time the page is opened, as everything of hers is */
const TONE = 52
let song = null, sung = null // what is asked for before there is anything to play it with is kept
/** How a captain's engines strike when he comes for her: how many strokes, how far apart, how deep. It is his own, and the same every time one meets him */
const stroked = (who) => { const h = [...who].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7); return { n: 2 + h % 3, gap: 0.40 + 0.07 * ((h >>> 4) % 4), rate: 0.74 + 0.08 * ((h >>> 7) % 5) } }

/** What goes beside the stage. light: it is of the page, and so it is heard whatever is hushed, and differs more from one time to the next */
const beside = (light = false) => ({ light, into: gain(1, sets[0]), live: new Set(), get steel() { return acts[act].steel } })

/** One thing is heard. at: in so many seconds; k: how loud; rate: larger or smaller than it was made; p: from the left (-1) to the right of the picture; wet: how much of it goes into the steel; low, high: only what is below or above; bright: how much brighter or duller than it was made it may be, in dB. Never one of the last two, and never quite as it was: a little larger or smaller, a little brighter or duller, and what is heard every turn differs more than what is rare. */
function play(name, { at = 0, k = 1, rate = 1, p = 0, wet = 0.5, low = 0, high = 0, exact = false, bright = null, onto = lies ? acts?.[act].low : acts?.[act] } = {}) {
  const all = made[name]; const t = due(Math.max(0, at), onto?.light ? 1 : pace) + 0.004; if (!on || !all || (!onto.light && (mute || t < hush))) return null
  const had = (last[name] ??= []), often = onto.light || !wet, by = exact ? 0.006 : often ? 0.09 : 0.05; let i; do i = Math.floor(r() * all.length); while (had.includes(i)); had.push(i); if (had.length > Math.min(2, all.length - 1)) had.shift()
  const g = gain(k * level * (0.9 + 0.2 * r())), quick = rate * (1 + by * (2 * r() - 1)), tilt = A.createBiquadFilter(); tilt.type = 'highshelf'; tilt.frequency.value = 350 * 3.5 ** r(); tilt.gain.value = (bright ?? (often ? 5 : 2.5)) * (2 * r() - 1); let n = tilt
  for (const [type, f] of [['lowpass', low], ['highpass', high]]) if (f) { const q = A.createBiquadFilter(); q.type = type; q.frequency.value = f; q.Q.value = 0.5; n = n.connect(q) }
  n.connect(g); if (wet) g.connect(gain(wet, onto.steel)); if (p) { const q = A.createStereoPanner(); q.pan.value = clamp(p, -1, 1) * 0.6; g.connect(q); q.connect(onto.into) } else g.connect(onto.into)
  const s = begun(all[i], quick, tilt, t, onto.live); s.moves = !onto.light && !lies; return s
}
/** It begins at t. What is set ahead can be begun anew at another time, as long as it has not begun (drags) */
function begun(buffer, rate, to, t, live) { const s = A.createBufferSource(); s.buffer = buffer; s.playbackRate.value = rate; s.connect(to); live.add(s); s.onended = () => live.delete(s); s.start(t); return Object.assign(s, { t, to }) }
/** One of the greatest blows is near, or falls: her swing and the ice at her bow give way to it for so long, so that it does not drown in them */
function yields(sec = 0.55) { if (!on || mute) return; const t = due(); for (const g of acts[act].low.both) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0.14, t, 0.05); g.gain.setTargetAtTime(1, due(sec), 0.3) } }
/** Everything falls away, her engines too, and they come back only in so many seconds */
function falls(sec) { if (mute) return; const t = due(); bed.gain.cancelScheduledValues(t); bed.gain.setTargetAtTime(0.03, t, 0.08); bed.gain.setTargetAtTime(1, due(sec), 0.8) }
let quiet = -99, stood = false // when what is left of his end is over; she is to be heard after it
/** She has held */
function stays() { frees(due(), 0.15); const was = level, at = 2.95; level = times(LEVEL.holds); play('groan', { k: 0.10, rate: 0.62, wet: 0.7 }); play('bears', { at: 0.3, k: 0.5, rate: 0.9, wet: 0.35 }); play('shut', { at, k: 0.42, rate: 0.5, low: 1600, wet: 1.1 }); play('buckles', { at: at + 0.03, k: 0.2, rate: 0.55, wet: 0.9 }); play('bolt', { at: at + 0.02, k: 0.42, rate: 0.5, wet: 0.8 }); play('groan', { at: at + 0.05, k: 0.12, rate: 0.56, low: 900, wet: 0.8 }); play('creak', { at: at + 0.5, k: 0.12, rate: 0.8, p: 0.3, wet: 0.9 }); play('creak', { at: at + 1.15, k: 0.06, rate: 0.6, p: -0.3, wet: 0.9 }); level = was }
/** What must be heard through a blow does not grow louder than it: what the turn plays steps back for it, to k, from now on and for so long, unless something else strikes her before that (blow). It is played `onto: over`, beside all that */
function dips(k, sec, soon = 0.025) { if (on) lowers(Math.max(now(), due() - 0.05), due(sec), k, soon) }
function lowers(t, to, k, soon) { if (mute) return; dip = [t, to, k, soon]; stage.gain.cancelScheduledValues(t); stage.gain.setTargetAtTime(k, t, soon); stage.gain.setTargetAtTime(1, to, 0.25) }
function frees(t = due(), sec = 0.01) { if (!on || t < dip[0] || t > dip[1] + 1) return; dip = [-9, -9]; stage.gain.cancelScheduledValues(t); stage.gain.setTargetAtTime(1, t, sec) }
let dip = [-9, -9], stalled = -9, ended = -9 // ended: when The Other One began to go
/** So many seconds after the break of the last of them all there is nothing for a second, not even her; what was left of him does not come back with her */
function stills(breaks) { soon(breaks + 1.8, () => { falls(1.1); dips(0, 3.2, 0.06) }) }
let strings = [] // the cables that ring
let hush = -9 // until then nothing begins but what the page says
let mute = false // and the same for as long as a turn is only shown before it is ended (../board/table.js, rehearse)
/** Heard again within so many seconds, a thing is softer each time, down to `least`: a row of them is one thing with an end */
function again(name, within, by, least) { const t = due(), q = rows[name], n = q && t - q.t < within ? q.n + 1 : 0; rows[name] = { t, n }; return Math.max(least, by ** n) }
let rows = {}
/** f is heard in so many seconds, whatever it plays */
export function wait(sec, f) { const was = shift; shift = sec; f(); shift = was }
let shift = 0
/** All that is set ahead stands in the seconds of the picture, and here they become seconds. pace: how much quicker a turn plays where one has asked for it (../board/table.js, QUICK). Only the page goes by the clock on the wall */
let pace = 1
const due = (at = 0, by = pace) => now() + shift + at / by
/** f is heard so many seconds of the picture after what is being said */
const soon = (at, f) => wait(shift + at / pace, f)
/** and when what is seen so many seconds after it is seen */
export const shown = (at, f) => soon(seen(at), f)
/** After a great blow the clock of the picture drags (../board/scene.js, jolt): until `dragged` it goes at DRAG of its pace. What belongs to something that is seen `at` seconds after now is heard when it is seen, and not before it: his break came 0.23 s before its picture (a film of 2026-12-23) */
const DRAG = 0.3
let dragged = -9
function seen(at) { const left = A ? (dragged - due()) * pace : 0; return left <= 0 ? at : at < DRAG * left ? at / DRAG : at + (1 - DRAG) * left }
const later = (n, f) => { for (let i = 0; i < n; i++) f(i) }

// ---------------------------------------------------------------- the bed: her engines, always
/** rounds that never stop, each with a level of its own and a ceiling over it */
const LAYERS = { low: 900, hum: 900, limp: 1400, strains: 2200, loads: 240, dust: 5200, sand: 5200, pull: 1500 }, layers = {}
/** Where she is, by acts, and only the bed says it: how much of her low and of her hum is left there, how fast she runs, and what there is besides. In the Outer Ring there is nothing but her; in the Dense Ring small things run along her skin; at the Inner Edge she works against what pulls at her */
const PLACES = [{ low: 1, hum: 1, rate: 1, dust: 0, pull: 0 }, { low: 0.9, hum: 0.9, rate: 1.04, dust: 0.2, pull: 0 }, { low: 0.75, hum: 0.45, rate: 0.84, dust: 0, pull: 0.38 }]
const STRAINS = 0.3 // how loud the high of a waiting swing is beside the low of it
let she = { run: 0, swing: 0, q: 0, dead: false }, place = 0, loads = 0, creaks = null
function begins(name, b) { const s = A.createBufferSource(), f = A.createBiquadFilter(), g = gain(0, bed); s.buffer = b; s.loop = true; f.type = 'lowpass'; f.frequency.value = LAYERS[name]; f.Q.value = 0.4; s.connect(f); f.connect(g); s.start(now(), r() * b.duration); layers[name] = { s, f, g }; stands(1.2); if (name === 'loads') { const turns = loads; loads = 0; voice.loads(turns) } }
/** by the quarters of hull she has lost: how much is left of the low of her, how thin she is, how rough, how fast she runs */
const LOST = [[1, 1, 0, 1], [0.8, 1.05, 0.28, 0.985], [0.58, 1.1, 0.6, 0.965], [0.36, 1.2, 1.1, 0.94]]
function stands(sec = 0.12) {
  if (she.dead && now() < stalled) return; const t = now(), [low, hum, limp, rate] = LOST[she.q], { run, swing, dead } = she, here = PLACES[place], to = (name, k, rate, s = sec) => { const l = layers[name]; if (!l) return; l.k = dead ? 0 : k * times(LEVEL.bed); l.g.gain.setTargetAtTime(l.k, t, dead ? 0.9 : s); l.s.playbackRate.setTargetAtTime(dead ? 0.3 : rate, t, dead ? 1.3 : 0.5) }
  to('low', 0.20 * low * here.low * (1 + 0.8 * run + 0.5 * swing), here.rate * rate * (1 + 0.05 * run - 0.07 * swing)); to('hum', 0.10 * hum * here.hum * (1 + 1.1 * run + 1.3 * swing), here.rate * rate * (1 + 0.04 * run - 0.05 * swing)); to('limp', 0.10 * limp * (0.6 + 0.6 * run + swing), rate); to('dust', here.dust * (1 + 0.8 * run), 1); to('sand', here.dust * (1 + 0.8 * run), 1); to('pull', here.pull, 1)
}

// ---------------------------------------------------------------- what the ship and the table say
export const voice = {
  /** A turn is shown before it is ended: nothing of it is heard but what the page says of it. false: from now on all of it is */
  mutes(is) { mute = is },
  /** How she is, at every picture. run: how fast she goes ahead, swing: how fast she comes round, 0 to 1; hurt: how much of her hull is gone. */
  is(run, swing, hurt) { if (!on || mute) return; const q = hurt >= 0.999 ? 3 : clamp(Math.floor(hurt * 4 + 1e-6), 0, 3), dead = hurt >= 0.999; if (Math.abs(run - she.run) < 0.04 && Math.abs(swing - she.swing) < 0.04 && q === she.q && dead === she.dead) return; const s = q !== she.q || dead !== she.dead ? 0.7 : 0.12; she = { run, swing, q, dead }; stands(s) },
  /** A swing is ordered, and comes in so many turns; 0: none is. What will turn her begins to load far down in her, and stays until it does. Taken back, it lets go. */
  loads(turns = 0) {
    if (!on || mute || turns === loads || !A) return; const was = loads, t = now(), l = layers.loads, up = turns === 1 ? 1 : 0.62, w = layers.strains; loads = turns; if (!l) return; w?.g.gain.cancelScheduledValues(t); w?.g.gain.setTargetAtTime(turns ? STRAINS * up * level : 0, t, turns ? 0.5 : 0.12); if (turns) w?.g.gain.setTargetAtTime(STRAINS * 0.55 * up * level, t + 7, 5); l.g.gain.cancelScheduledValues(t); l.f.frequency.cancelScheduledValues(t); l.s.playbackRate.cancelScheduledValues(t)
    if (turns) { if (!was) play('shut', { k: 0.09, rate: 0.62, low: 420, wet: 0.7, onto: page }); l.g.gain.setTargetAtTime(0.30 * up * level, t + (was ? 0 : 0.12), was ? 0.8 : 1.1); l.f.frequency.setTargetAtTime(200 + 260 * up, t, 1.4); l.s.playbackRate.setTargetAtTime(0.84 + 0.18 * up, t, 1.8) } else { l.g.gain.setTargetAtTime(0, t, 0.22); l.f.frequency.setTargetAtTime(120, t, 0.3); l.s.playbackRate.setTargetAtTime(0.6, t, 0.35) }
    for (const s of creaks ?? []) s?.stop(t + 0.05); creaks = null
    if (turns) { let at = 1.6 + r(); creaks = Array.from({ length: 14 }, () => { const s = play('creak', { at, k: 0.032 * (0.5 + 0.7 * r()), rate: 0.7 + 0.3 * r(), p: r() * 1.6 - 0.8, low: 1100, wet: 1, onto: page }); at += 2.6 + 4.5 * r() + at * 0.06; return s }) } else if (was) play('creak', { k: 0.028, rate: 0.6, low: 700, wet: 0.6 })
  },
  /** Which act it is, 0 to 2 */
  world(act) { if (place === act || !PLACES[act]) return; place = act; song?.world(act); if (A) stands(1.4) },
  /** What she sings, by where she is: a score of sings.js, 'won' or 'lost' for how it ends, null for nothing. It fades over, and a place goes on where it was when one was there last. near: how near he is, 0 to 1; who: his name, which are his strokes; later: in so many seconds; tight: 0 she has room, 1 it costs her dear or it ends soon */
  plays(what, near = 0, who = '', later = 0, tight = 0.5) { sung = [what, near, who, 0, tight]; wait(later, () => song?.plays(what, near, who ? stroked(who) : null, tight)) },
  /** She goes from one place to another and the eye goes with her, in so many seconds: one stroke of her engines, there from the first moment and over when she has come, and never two. how: a row of WAYS */
  sails(sec, how = 'on') { const { k, high, top, gives, meets = 0 } = WAYS[how]; under(sec, k, high, top); if (meets) { const at = sec * 0.93; play('shut', { at, k: 0.9 * meets, rate: 0.6, low: 1300, wet: 0.7 }); play('inside', { at: at + 0.02, k: 0.6 * meets, rate: 0.7, low: 700, wet: 0.8 }); if (how === 'meets') { play('slam', { at: at + 0.03, k: 0.13, rate: 0.7, low: 900, wet: 0.7 }); play('groan', { at: at + 0.25, k: 0.12, rate: 0.7, low: 1200, wet: 0.9 }) } } if (gives) play(how === 'first' ? 'moan' : 'groan', { at: sec * (top - 0.42), k: gives, rate: how === 'first' ? 0.72 : 0.8, wet: 0.9, low: 1800 }) },
  /** She has come to a stop, and what is there touches her. kind: as the map names it; in a fight it is the fight that does */
  lands(kind) {
    if (kind === 'yard') { play('shut', { k: 0.30, rate: 0.8, p: -0.6, wet: 0.7 }); play('shut', { at: 0.19 + 0.06 * r(), k: 0.24, rate: 0.88, p: 0.6, wet: 0.7 }); play('bolt', { at: 0.03, k: 0.15, rate: 0.72, p: -0.6, wet: 0.5 }); play('bolt', { at: 0.42 + 0.05 * r(), k: 0.18, rate: 0.7, p: 0.6, wet: 0.5 }) } // two clamps, and she is held
    else if (kind === 'wreck') { play('torn', { k: 0.15, rate: 0.58, low: 2400, high: 90, p: -0.4, wet: 0.8 }); play('loose', { at: 0.3, k: 0.09, rate: 0.8, low: 2600, p: 0.2, wet: 0.6 }) } // something of it runs along her side
    else if (kind === 'quiet') { let at = 0; later(3, (i) => { play('creak', { at, k: 0.17 / (1 + 0.5 * i), rate: 0.95 - 0.08 * i, high: 120, p: r() * 1.2 - 0.6, wet: 0.9 }); at += 0.34 + 0.2 * i + 0.12 * r() }) } // nothing burns any more, and she settles
    else if (kind === 'signal') { let at = 0; later(3 + Math.floor(3 * r()), (i) => { play('rap', { at, k: 0.15 - 0.02 * i, rate: 0.8 + 0.5 * r(), p: 0.5, wet: 0.3 }); at += 0.09 + 0.2 * r() }) } // something small, off her side
  },
  /** Steel goes from hand to hand, in so many seconds */
  steel(sec = 0.5) { later(4, (i) => play('laid', { at: sec * i / 4 + 0.05 * r(), k: 0.07 - 0.01 * i, rate: 0.62 + 0.09 * i + 0.1 * r(), wet: 0.3, onto: page })) },
  /** One piece of steel comes to the others. k: how much of it is there by now, up to 1: each lies a little higher on the heap than the one before, and the last one shuts it */
  clank(k = 0.5) { const last = k > 0.99; play('clank', { k: 0.13 + 0.07 * k, rate: 0.8 + 0.42 * k, wet: 0.2, onto: page }); if (last) { play('shut', { at: 0.02, k: 0.16, rate: 1.1, wet: 0.35, onto: page }); play('clank', { at: 0.07, k: 0.10, rate: 0.86, wet: 0.3, onto: page }) } },
  /** A splinter of what broke has come across and raps on her plates. x: where; k: how heavy: a light one is a tick, behind a heavy one there is some of her */
  raps(x = 0, k = 0.5) { const own = 0.75 + 0.5 * r(); play('rap', { k: (0.07 + 0.10 * k) * own, rate: (1.5 - 0.75 * k) * (0.88 + 0.24 * r()), p: clamp(x + 0.3 * (r() - 0.5), -1, 1), wet: 0.25 + 0.25 * r() }); if (k > 0.55) play('stopped', { at: 0.004, k: 0.10 * (k - 0.35) * own, rate: 1.25 - 0.35 * k, p: x, wet: 0.35 }) },
  /** A card is cut and welded, all of it within 0.7 s. what: the torch runs round the old words ('cut', in so many seconds), the piece 'falls', the arc draws the new 'seam', and the plate 'cools' and ticks */
  refit(what, sec = 0.24) {
    if (what === 'cut') play('cutting', { k: 0.20, rate: 0.24 / sec, wet: 0.08, onto: page })
    else if (what === 'falls') { play('clank', { k: 0.14, rate: 0.72, wet: 0.2, onto: page }); play('laid', { at: 0.05, k: 0.07, rate: 0.9, wet: 0.2, onto: page }) }
    else if (what === 'seam') play('seam', { k: 0.17, rate: 0.24 / sec, wet: 0.06, onto: page })
    else if (what === 'cools') { let at = 0; later(3, (i) => { play('grain', { at, k: 0.13 / (1 + 0.6 * i), rate: 1.3 - 0.12 * i, wet: 0.1, onto: page }); at += 0.05 + 0.045 * i + 0.02 * r() }) }
  },
  /** The whole refit of a card, by the seconds the picture has (board/weld.js). It gives back what hushes it, for whoever presses on. */
  welds({ cut, falls, arc, done }) {
    if (!A) return () => {}; const was = new Set(page.live)
    for (const [at, what, sec] of [[cut, 'cut', falls - cut], [falls, 'falls'], [arc, 'seam', done - arc], [done, 'cools']]) wait(at, () => voice.refit(what, sec))
    const its = [...page.live].filter((q) => !was.has(q)); return () => { for (const q of its) q.stop(now() + 0.04) }
  },
  /** A captain comes in and crosses before her, in so many seconds: his engines, which are not hers, grow and pass, his own strokes in them. who: his name */
  enters(who = '', sec = 1.5) { const { n, rate } = stroked(who); play('drives', { k: 0.55, rate: rate * 1.9 / sec, p: -0.6, wet: 0.5 }); later(n, (i) => play('stroke', { at: sec * (0.12 + 0.62 * i / n), k: 0.34 + 0.12 * i, rate, p: -0.7 + 1.2 * i / n, wet: 0.5 })); play('groan', { at: sec * 0.7, k: 0.12, rate: 0.75, low: 1300, p: 0.4, wet: 0.9 }) },
  /** She comes round, in so many seconds: the engines at one end of a flank, then those at the other end of the other, then her whole length, and near the end what burns against it; then it settles. a, b: where her bow and her stern lie in the picture */
  groan(sec, a = 0, b = 0) {
    if (!on || mute) return; song.gives(sec); loads = 0; for (const s of creaks ?? []) s?.stop(now() + 0.3); creaks = null
    const t = now(), l = layers.loads; if (l) { l.g.gain.cancelScheduledValues(t); l.g.gain.setTargetAtTime(0.42 * level, t, 0.12); l.g.gain.setTargetAtTime(0, due(sec * 0.30), sec * 0.14 / pace); l.f.frequency.setTargetAtTime(620, t, 0.3); l.s.playbackRate.setTargetAtTime(1.12, t, 0.6) }
    const w = layers.strains; if (w) { w.g.gain.cancelScheduledValues(t); w.g.gain.setTargetAtTime(STRAINS * 1.6 * level, t, 0.1); w.g.gain.setTargetAtTime(0, due(sec * 0.25), sec * 0.1 / pace) }
    play('shut', { k: 0.26, rate: 0.6, p: a, wet: 1 }); burn(0.02, sec * 0.56, 0.30, a); burn(0.24, sec * 0.52, 0.24, b); burn(sec * 0.66, sec * 0.30, 0.20, -a)
    const n = Math.max(3, Math.round(sec * 1.15)); later(n, (i) => { const u = i / (n - 1), mid = 1 - Math.abs(u - 0.5) * 0.9; play(i % 2 ? 'moan' : 'groan', { at: sec * (0.07 + 0.50 * u) + 0.12 * r(), k: 0.34 * mid, rate: (i % 2 ? 0.86 : 0.92) - 0.10 * u, p: a + (b - a) * u, wet: 0.7 }) })
    play('shut', { at: sec * 0.97, k: 0.24, rate: 0.5, low: 600, wet: 1.2 }); let at = sec * 1.02; later(3, (i) => { play('creak', { at, k: 0.13 / (1 + i), rate: 0.8 - 0.08 * i, p: r() * 1.4 - 0.7, wet: 0.9 }); at += 0.24 + 0.22 * i + 0.15 * r() })
  },
  /** The barrels are drawn in and slam out, and then there is a breath in which nothing is heard. ps: where each pair stands, sec: until the first of them goes off. The picture has them out at 0.58 of that (ship.js). round: those of them that still have to come round, in `turns` seconds, one every `step`: that is heard as they do when Fire is ordered (trains), but the slam is their stop */
  aims(ps, sec, round = [], turns = 0.4, step = 0.1) { round.forEach((p, i) => play('slews', { at: step * i, k: 0.1 / Math.sqrt(Math.min(3, round.length)), rate: 0.42 / turns, high: 120, p, wet: 0.3 })); const rate = clamp(0.62 / (sec * 0.5), 0.8, 2); ps.forEach((p, i) => { const k = 1 / (1 + 0.5 * i); play('slide', { at: 0.02 * i, k: 0.12 * k, rate, p, wet: 0.2 }); play('shut', { at: sec * 0.57 + 0.022 * i, k: 0.22 * k, rate: 1 - 0.07 * i, p, wet: 0.2 }); play('bolt', { at: sec * 0.57 + 0.022 * i, k: 0.10 * k, rate: 0.8, p, wet: 0.2 }) }) },
  /** One gun of hers. nth of `of` bays that go off together, from the first; again: another barrel of the same bay. One gun is one blow. A side is all of her going off bay after bay, heavier each time, and she gives way to it */
  gun(p, nth = 0, of = 1, again = false) {
    if (!on) return; const deep = of > 1 ? nth / (of - 1) : 0.5; if (again) return void play('gun', { k: 0.20, rate: 0.80 - 0.08 * deep, p, low: 700, wet: 0.6 })
    play('gun', { k: 0.50 + 0.10 * (of - 1) * (0.4 + 0.6 * deep), rate: 1.07 - 0.11 * deep, p, wet: 0.55 + 0.2 * (of - 1) }); if (of > 2 && nth === of - 1) { play('shove', { at: 0.05, k: 0.15, p: p * 0.5, wet: 0.6, high: 60 }); play('crushed', { at: 0.02, k: 0.42, rate: 0.95, high: 170, wet: 0.9 }); play('groan', { at: 0.42, k: 0.17, rate: 0.84, wet: 0.8 }); play('loose', { at: 0.5, k: 0.12, low: 2000 }) }
  },
  /** Something is laid into a bay. what: 'gun', 'torpedo', 'mine' or a small ship by its kind; 'again': a gun that has fired and stood empty, and what is behind its shell goes shut, short and heavy. The gun rises and runs out in 0.9 s, a torpedo goes onto its rail, a small ship stands in the door after 0.45 s (ship.js) */
  lies(what, p) {
    if (what === 'again') { play('bolt', { at: 0.05, k: 0.07, p, rate: 0.7, wet: 0.2 }); play('shut', { at: 0.16, k: 0.34, p, rate: 0.72, wet: 0.3 }); play('bolt', { at: 0.19, k: 0.12, p, rate: 0.62, wet: 0.3 }) }
    else if (what === 'gun') { play('bolt', { k: 0.12, p, wet: 0.3 }); play('slide', { at: 0.07, k: 0.12, p, rate: 0.76, wet: 0.35 }); play('shut', { at: 0.82, k: 0.24, p, wet: 0.5 }); play('bolt', { at: 0.92, k: 0.09, p, rate: 0.85, wet: 0.3 }) }
    else if (/torpedo|mine/i.test(what)) { play('slide', { k: 0.10, p, rate: 1.25, wet: 0.3 }); play('bolt', { at: 0.47, k: 0.14, p, rate: 0.75, wet: 0.35 }) }
    else { play('slide', { k: 0.05, p, rate: 1.5, wet: 0.3 }); play('shut', { at: 0.40, k: 0.15, p, rate: 1.25, wet: 0.35 }); play('bolt', { at: 0.49, k: 0.08, p, rate: 1.1, wet: 0.3 }) }
  },
  /** The lid of a bay goes over it, or off it. nth: of several that go at once */
  lid(shuts, p, nth = 0) { const at = 0.11 * nth + 0.05 * r(), k = 1 / (1 + nth * 0.5); if (shuts) { play('slide', { at, k: 0.09 * k, p, rate: 0.52, wet: 0.4 }); play('shut', { at: at + 1.16, k: 0.22 * k, p, rate: 0.86, wet: 0.6 }) } else { play('bolt', { at, k: 0.10 * k, p, wet: 0.35 }); play('slide', { at: at + 0.06, k: 0.09 * k, p, rate: 0.56, wet: 0.4 }) } },
  /** Her loaded guns come round one after the other, from the bow, `sec` seconds each and one every `step`. how: it 'fires', which is ordered; they go 'back'; or one only 'points' at it, and that is next to nothing, and less each time one comes by again. at: where they stand */
  trains(at, sec = 0.4, step = 0.17, how = 'fires') {
    if (!at.length) return; const k = { fires: 0.24, back: 0.18, points: 0.09 }[how] / Math.sqrt(Math.min(3, at.length)) * (how === 'points' ? again('points', 4, 0.5, 0.1) : 1)
    for (const [i, p] of at.entries()) { play('slews', { at: step * i, k, rate: 0.42 / sec * (how === 'fires' ? 1 : 0.9), high: 120, p, wet: 0.3 }); if (how === 'back') play('shut', { at: step * i + 0.9 * sec, k: 1.2 * k, rate: 1.05, low: 1100, high: 230, p, wet: 0.2 }) }
  },
  /** Fire is ordered, and each of them stops hard where it stands: [[where, in how many seconds]], and those that stood there before right after the press, one after the other. The last stop is the heaviest, and it is locked: they are ready. No shot, and it is heard nearly every turn, so it lies under a press */
  locks(list) {
    const k = 1 / Math.sqrt(Math.min(3, list.length)); for (const [i, [p, stands]] of list.entries()) {
      const at = Math.max(stands, 0.08 + 0.07 * i); if (i < list.length - 1) { play('shut', { at, k: 0.34 * k, rate: 1.05, high: 230, p, wet: 0.2 }); play('bolt', { at, k: 0.3 * k, rate: 0.9, high: 150, p, wet: 0.15 }); continue }
      play('seat', { at, k: 0.2, rate: 0.95, high: 90, p, wet: 0.4 }); play('shut', { at, k: 0.4, rate: 0.82, high: 230, p, wet: 0.4 }); for (const [on, k] of [[0, 0.32], [0.1, 0.22]]) play('bolt', { at: at + on, k, rate: 0.72 - on, high: 150, p, wet: 0.25 })
    }
  },
  /** Something leaves its bay: 'flight', 'torpedo' or a ship. Several that leave together are one leaving after another, each softer, and never one loud blow */
  leaves(what, p) {
    if (!A) return; level *= again('leaves', 0.4, 0.5, 0.2)
    if (what === 'flight') later(3, (i) => play('rail', { at: 0.10 * i + 0.03 * r(), k: 0.24 - 0.03 * i, rate: 1.05 + 0.08 * i, p, wet: 0.35 }))
    else if (what === 'torpedo') { play('bolt', { k: 0.14, p }); play('pushed', { at: 0.03, k: 0.36, p, wet: 0.5 }) }
    else { play('bolt', { k: 0.16, p, rate: 0.8 }); play('shut', { at: 0.05, k: 0.26, rate: 0.8, p, wet: 0.6 }); play('slide', { at: 0.10, k: 0.14, rate: 0.75, p, wet: 0.5 }) }
  },
  /** One of hers is back: it touches, and is held */
  home(p) { play('shut', { k: 0.22, rate: 1.05, p, wet: 0.5 }); play('bolt', { at: 0.15, k: 0.14, p, wet: 0.3 }); play('bolt', { at: 0.23, k: 0.11, rate: 0.9, p, wet: 0.3 }) },
  /** Her armor stops it: hard and short. by: 'shots' of a flight, a 'gun', a 'torpedo', or 'ice' she swings into */
  knock(p, by = 'gun') { blow(p, by, false) },
  /** A bay goes up, or what lies in it takes the blow. by: null when the blow has been heard already; lost: what lay there is gone, and comes out in pieces */
  held(p, by = 'gun', lost = false) { if (by) voice.knock(p, by); play('inside', { at: 0.05, k: lost ? 0.46 : 0.22, p, rate: 1.1, wet: 0.5 }); if (lost) { play('torn', { at: 0.10, k: 0.26, p, wet: 0.5 }); play('loose', { at: 0.4, k: 0.14, p, low: 1800 }) } },
  /** The armor has stopped it, and that has cost a plate of the bow: it tears off right after the blow, in the seconds of the slab (bow.js), and nothing sounds on behind it. left: how many are left; the fewer, the thinner the bow sounds, and behind the last one it is open: one hears into her. his: it is his, and over there. A turn takes one plate of a bow, so whoever says it twice is heard once */
  strip(left, his = false, p = his ? 0.3 : 0) {
    const t = A && due(), who = his ? 'his' : 'hers', thin = 4 - clamp(left, 0, 4); if (!A || t - (tore[who] ?? -9) < 1) return; tore[who] = t
    if (his) return void play('strip', { at: seen(0.16), k: 0.12, rate: 0.86 + 0.05 * thin, p, wet: 0, low: 1900, high: 130 + 40 * thin })
    play('strip', { at: seen(0.16), k: 0.6, rate: 0.76 + 0.05 * thin, p, wet: 0.06, high: 40 + 35 * thin }); if (!left) play('inside', { at: seen(0.90), k: 0.16, rate: 0.7, p, wet: 1.6, high: 90 })
  },
  /** It goes through, and goes on inside: n parts of her burst, one every `step` seconds, each deeper in. under: she has less than a quarter left, and one hears it */
  out(p, n = 1, first = 0.1, step = 0.21, by = 'gun', under = false) {
    blow(p, by, Math.max(1, n)); later(n, (i) => play('inside', { at: seen(first + step * i) + 0.05 * r(), k: 0.50 - 0.04 * i, rate: 1.04 - 0.07 * i, p: p * (1 - 0.3 * i), wet: 0.6 + 0.08 * i, low: Math.max(420, 1300 - 220 * i) }))
    const after = seen(first + step * n); if (n > 1) play('loose', { at: after, k: 0.05 + 0.025 * n, p, low: 1500, wet: 0.7 }); if (under) { play('groan', { at: after + 0.1, k: by === 'ram' ? 0.13 /* a ram has one of its own, and after it nothing rises again */ : 0.30, rate: 0.8, wet: 0.9 }); play('torn', { at: after + 0.5, k: 0.12, rate: 0.7, low: 900, wet: 0.8 }) }
  },
  /** A blow has left her three marks or fewer, and her bulkheads shut one after the other, from the bow (k is 0) to the stern (of - 1), each a little deeper and nearer to whoever stands there. The last one is locked, and that is the end of it. his: they are his, deeper, and far off */
  bulkhead(k = 0, of = 6, his = false) {
    const u = of > 1 ? k / (of - 1) : 1, last = u === 1, rate = (1.2 - 0.32 * u) * (his ? 0.62 : 1), low = his ? 1100 : 0, p = (his ? 0.3 : 0) + 0.35 * (0.5 - u); if (!k) dips(his ? 0.6 : 0.36, 0.11 * of + 0.12)
    wait(Math.max(0, shift - IN / rate), () => play('door', { k: 0.3 + 0.12 * u, rate, low, p, wet: 0.25 + 0.3 * u, onto: over })); if (!last) return
    play('shut', { k: 0.5, rate: his ? 0.5 : 0.7, low, p, wet: 0.7, onto: over }); play('bolt', { at: 0.13, k: 0.22, rate: his ? 0.45 : 0.62, low, p, wet: 0.7, onto: over }); play('bolt', { at: 0.21, k: 0.3, rate: his ? 0.4 : 0.54, low, p, wet: 0.9, onto: over })
  },
  /** Her last mark is gone, and her engines go out: they stop, catch, stop, catch once more, weaker, and then there is nothing, in the seconds in which one sees it (runs, ship.js). his: they are his, and all that comes over from them is the two strokes */
  stalls(p = 0, his = false) {
    if (!on) return; if (his) { play('stroke', { at: seen(0.18), k: 0.34, rate: 0.8, low: 900, p, wet: 0.4 }); play('stroke', { at: seen(0.42), k: 0.17, rate: 0.62, low: 600, p, wet: 0.4 }); return }
    const t = due(), was = ['low', 'hum', 'limp'].map((n) => layers[n]).filter(Boolean).map(({ g, s, k }) => [g.gain, k, s.playbackRate]); stalled = t + 1
    for (const [g, v, rate] of was) { for (const [at, k, sec] of [[0.08, 0.06, 0.015], [0.18, 1, 0.02], [0.32, 0.03, 0.02], [0.42, 0.5, 0.02], [0.52, 0, 0.05]]) g.setTargetAtTime(v * k, due(at), sec); rate.setTargetAtTime(0.4, due(0.3), 0.3) }
    play('catches', { at: 0.18, k: 0.6, p: p * 0.4, wet: 0.5, onto: over }); play('catches', { at: 0.42, k: 0.34, rate: 0.76, p: p * 0.4, wet: 0.6, onto: over }); soon(0.6, () => { falls(2.6); dips(0.05, 4, 0.22); song?.plays(null) }) // what the blow left dies away sooner than it would, and there is no music, until the page says `lost`
  },
  // The claw that holds a great ship (../pieces/claw.js). mine: it is hers, and near, and bright; his is deeper, duller and farther off, and what of it goes into her she feels all the same
  /** It goes over, and its cable runs out behind it */
  thrown(p = 0, mine = true) { play('cable', { k: 0.2, rate: mine ? 1 : 0.8, low: mine ? 0 : 900, p, wet: mine ? 0.2 : 0.6 }) },
  /** It bites, and both of them feel it: the heaviest of all that is small */
  bites(p = 0, mine = true) { play('bite', { k: 0.42, rate: mine ? 1.04 : 0.8, low: mine ? 0 : 1100, p, wet: mine ? 0.35 : 0.7 }); if (!mine) play('inside', { at: 0.03, k: 0.14, rate: 0.9, low: 700, p, wet: 0.7 }) },
  /** The cable comes tight. k: how hard; under 1 it is the one who is held that heaves against it, and one hears his engines in it */
  taut(p = 0, k = 1, mine = true) {
    strings = strings.filter((s) => s.over > now()); const s = play('string', { k: 0.18 + 0.3 * k * k, rate: (mine ? 1.12 : 0.78) * (0.86 + 0.14 * k), low: (mine ? 1500 : 480) * (0.5 + 0.5 * k), p, wet: mine ? 0.3 : 0.6 }); if (s) strings.push({ s, over: due() + 4.5 })
    play('stopped', { k: 0.09 * k, rate: mine ? 0.6 : 0.45, low: mine ? 0 : 600, p, wet: 0.4 }); if (k < 0.99) burn(shift, 0.3, mine ? 0.12 : 0.16, p)
  },
  /** It parts: a crack, and the tone of it is gone at once */
  parted(p = 0, mine = true) { if (!on) return; const t = due(); for (const { s } of strings) s.stop(t + 0.012); strings = []; play('crack', { k: 0.5, rate: mine ? 1 : 0.72, low: mine ? 0 : 2200, p, wet: 0.25 }); play('bolt', { at: 0.004, k: 0.12, rate: mine ? 0.8 : 0.6, low: mine ? 0 : 900, p, wet: 0.4 }) },
  /** It lets go and is wound in. Nothing happens with that */
  drawnIn(p = 0, mine = true) { play('winch', { k: 0.08, rate: mine ? 1 : 0.8, low: mine ? 0 : 800, p, wet: 0.25 }) },
  // What can be had after a fight hangs in claws on a beam between her and his wreck
  /** The beam runs in for so many seconds and stands, and the n things on it swing out and hang still */
  beam(n = 4, sec = 1.15) { play('beam', { k: 0.3, rate: 1.15 / sec, wet: 0.35 }); play('seat', { at: sec * 0.97, k: 0.2, rate: 0.9, low: 1200, wet: 0.6 }); later(Math.min(n, 8), (i) => { const p = n > 1 ? 1.6 * i / (n - 1) - 0.8 : 0; for (const [at, k] of [[0.05, 1], [near(0.42), 0.5], [near(0.86), 0.22]]) play(k < 1 ? 'creak' : 'clank', { at: sec + at + 0.05 * i, k: 0.05 * k, rate: (k < 1 ? 1.5 : 0.62) * near(1), p, wet: 0.3 }) }) },
  /** A claw goes in for what lies deeper in his wreck, and has it out in so many seconds: it bites in there, what held it gives and is torn, it is dragged out to her, and hangs. She has paid for it with her hull, so it is heavy work */
  fetches(p = 0, sec = 0.8) {
    play('bite', { k: 0.16, rate: 1.15, low: 1200, p, wet: 0.5 }); play('torn', { at: 0.14 * sec, k: 0.26, rate: 1.05 / sec, low: 1800, p, wet: 0.6 }); play('winch', { at: 0.1 * sec, k: 0.13, rate: 1.02 / sec, p, wet: 0.25 })
    play('stopped', { at: sec * 0.85, k: 0.2, rate: 0.62, p, wet: 0.35 }); play('clank', { at: sec * 0.87, k: 0.07, rate: 0.6, p, wet: 0.3 }); play('creak', { at: sec, k: 0.03, rate: 1.4, p, wet: 0.3 })
  },
  /** A claw lets go of one of them over her deck: it is set down and locked, and now it is a part of her */
  setsDown(p = 0) { play('bolt', { k: 0.09, rate: 1.3, p, wet: 0.2 }); play('seat', { at: 0.26, k: 0.42, p, wet: 0.45 }); play('bolt', { at: 0.47, k: 0.2, rate: 0.7, p, wet: 0.4 }); play('bolt', { at: 0.58, k: 0.26, rate: 0.6, p, wet: 0.5 }) },
  /** His wreck gives, far off. k: how much */
  creaks(p = 0, k = 0.5) { play('old', { k: 0.12 + 0.12 * k, rate: 0.75 + 0.45 * r(), low: 800, p, wet: 0.8 }) },
  /** Nothing was taken: the claw shuts on nothing and goes home */
  empties(p = 0) { play('clank', { k: 0.05, rate: 1.1, p, wet: 0.2 }); play('winch', { at: 0.1, k: 0.08, rate: 1.2, p, wet: 0.3 }); play('bolt', { at: 0.92, k: 0.05, rate: 0.9, p, wet: 0.3 }) },
  // Her cards lie on lifts in the edge of her deck. Heard every turn, a hundred times: light, and never the same twice
  /** The k-th of so many comes up. All that come up in a row are one thing: each a little higher than the one before, and the last one closes it */
  rises(k = 0, of = 1, p = 0) { const u = of > 1 ? k / (of - 1) : 1; play('lift', { k: 0.10 + 0.03 * u, rate: 0.9 + 0.2 * u, p, wet: 0.08, onto: lifts }); if (u === 1) play('hatch', { at: 0.15, k: 0.10, rate: 1.25, p, wet: 0.2, onto: lifts }) },
  /** One goes down, for what lay on it is played, and its hatch shuts */
  sinks(p = 0) { play('lower', { k: 0.12, p, wet: 0.1, onto: lifts }); play('hatch', { at: 0.23, k: 0.2, p, wet: 0.25, onto: lifts }) },
  /** The turn ends, and the n that are left go down together, and there is one hatch at the end of it */
  clears(n = 1) { const m = Math.min(n, 6); if (!n) return; later(m, (i) => play('lower', { at: 0.04 * i, k: 0.09 * 0.86 ** i, rate: 1.05 - 0.04 * i, p: 0.5 * (m > 1 ? 2 * i / (m - 1) - 1 : 0), wet: 0.1, onto: lifts })); play('hatch', { at: 0.2 + 0.04 * n, k: 0.2, rate: 0.8, wet: 0.3, onto: lifts }) },
  /** A press brings every lift to where it goes, at once: what is still heard of them ends with it, and what has not begun does not begin */
  rests() { if (!lifts?.live.size) return; const t = now(), { into, live } = lifts; lifts = beside(true); into.gain.setTargetAtTime(0, t, 0.012); for (const s of live) s.stop(t + 0.05) },
  /** The clock of the picture drags for so many seconds, from now on (seen). What was set ahead before this and has not begun yet is seen later too, so it is heard later: two guns slammed out 0.27 s before one saw it, because a torpedo had struck meanwhile (a turn of 2026-12-23) */
  drags(sec) {
    if (!A) return; const t = due(), had = (dragged - t) * pace, was = (at) => (had <= 0 ? at : at < had ? at * DRAG : at - (1 - DRAG) * had), moved = (then) => t + seen(was((then - t) * pace)) / pace
    dragged = due(sec); if (moved(t + 1) < t + 1.004) return
    for (const { live } of [...acts, over]) for (const s of [...live]) if (s.moves && s.t > t + 0.02) { live.delete(s); s.onended = null; s.stop(); s.disconnect(); begun(s.buffer, s.playbackRate.value, s.to, moved(s.t), live).moves = true }
    if (dip[0] > t + 0.02) { const [from, to, k, soon] = dip; stage.gain.cancelScheduledValues(from); lowers(moved(from), moved(to), k, soon) }
  },
  /** How much quicker than by the clock on the wall the picture of a turn goes, from now on (due) */
  paces(k = 1) { pace = k },
  /** Two bows touch in so many seconds: what still sounds of the turn is over, her engines are gone, and nothing begins any more. Then `ram`, and what it leaves in the steel is all one hears */
  nears(sec) { if (!on || mute) return; const t = due(), a = acts[act], b = acts[act = 1 - act]; a.out.gain.setTargetAtTime(0, t, 0.06); for (const s of a.live) s.stop(t + 0.6); a.live.clear(); b.out.gain.cancelScheduledValues(t); b.out.gain.setValueAtTime(1, t); falls(sec + 1.4); hush = due(sec) + 0.25 / pace },
  /** A bow goes into a side, or into a bow. mine: hers is the one that goes in; p: where it meets her */
  ram(mine, p) {
    if (!on) return; hush = -9; falls(1.4); play('split', { k: 0.72, p: p * 0.6, rate: mine ? 0.9 : 0.8, wet: 0.5 }); play('buckles', { at: 0.09, k: 0.52, p, rate: mine ? 0.92 : 0.8, wet: 0.7 })
    play('slam', { k: 0.86, p: p * 0.4, wet: 0.7 }); play('crushed', { at: 0.02, k: 0.92, high: 110, rate: mine ? 0.86 : 0.76, p, wet: 0.6 }); play('torn', { at: 0.10, k: 0.64, rate: 0.95, p, wet: 0.6 }); play('torn', { at: 0.46, k: 0.22, rate: 0.66, p: -p, wet: 0.7 })
    play('slam', { at: 0.42, k: 0.34, rate: 1.2, p, wet: 0.7 }); play('groan', { at: 0.5, k: 0.28, rate: 0.74, wet: 0.9 }); play('loose', { at: 0.8, k: 0.14, p, wet: 0.6 })
  },
  /** She goes over it. k: how large it is, 0 to 1 */
  crush(p, k = 0.5) { play('crushed', { k: 0.24 + 0.34 * k, rate: 1.25 - 0.45 * k, p, wet: 0.5 }); if (k > 0.3) { play('slam', { k: 0.42 * k, rate: 1.15, p, wet: 0.6 }); play('torn', { at: 0.12, k: 0.26 * k, rate: 0.9, p, wet: 0.5 }) } },
  /** Ice breaks at her bow */
  ice(p) { if (!A || due() - broke < 0.11) return; broke = due(); play('ice', { k: 0.26, rate: 0.75 + 0.2 * r(), p, wet: 0.35, low: 2400 }) },
  /** n marks of her hull are whole again: a plate is set for each of them and locked. While he still goes under it is not heard */
  mends(n = 1, each = 0.13) { if (due() < quiet) return; later(Math.min(n, 12), (i) => { play('laid', { at: each * i + 0.02 * r(), k: 0.2, rate: 0.72 + 0.02 * i, wet: 0.35, onto: page }); play('bolt', { at: each * i + 0.05 + 0.02 * r(), k: 0.06, wet: 0.3, onto: page }) }) },
  /** A piece of her that weighs as much as a ship slides over the sill of her stern and is out (Jettison). mine: it is hers, and otherwise it is over there */
  overboard(p = 0, mine = true) { if (!mine) return void play('snapped', { k: 0.1, rate: near(0.62), low: 1100, p, wet: 0 }); play('slide', { k: 0.2, rate: near(0.62), p, wet: 0.35 }); play('shut', { at: 0.07, k: 0.24, rate: near(0.5, 0.2), p, wet: 0.5 }); play('loose', { at: 0.12, k: 0.08, rate: near(0.7), low: 1500, p, wet: 0.4 }) },
  /** Somebody holds on to her and burns through a wall */
  board(p) { play('shut', { k: 0.34, p, rate: 0.9, wet: 0.5 }); play('bolt', { at: 0.12, k: 0.18, p }); play('torn', { at: 0.26, k: 0.26, rate: 1.1, p, wet: 0.4 }); play('inside', { at: 0.86, k: 0.30, p, wet: 0.5 }) },
  /** His end. First it is only light: his bays go out one after another, one every `step` seconds, and one hears that as far as one hears anything of him. In so many seconds he breaks, and the blow of it (0.42 below) falls with the flash; then what is left of him is there: it leans on all of her at once, and pieces of him are on her plates for a while */
  won(p = 0, step = 0.1, breaks = 1.35) {
    const bays = Math.floor(breaks / step) - 2, late = seen(breaks) - breaks; breaks += late; yields(); if (A) { quiet = due(breaks + 2.2); if (stood) { stood = false; tore.stays = now(); wait(quiet - now(), stays) } }
    later(bays, (i) => { if (r() < 0.75) play('inside', { at: seen(step * i) + 0.04 * r(), k: 0.022 + 0.004 * i, rate: 1.15 - 0.03 * i, low: 1100, high: 150, p: p + 0.3 * (r() - 0.5), wet: 0 }) }); const was = shift; shift += (breaks - 0.36) / pace; play('shove', { at: 0.32, k: 0.5, rate: 0.9, wet: 0.6, high: 45 }); play('slam', { at: 0.42, k: 1.2, rate: 0.82, wet: 0.8 }); play('split', { at: 0.42, k: 1.25, rate: 0.72, wet: 0.7 }); play('buckles', { at: 0.52, k: 0.72, rate: 0.72, p, wet: 0.8 }); play('crushed', { at: 0.44, k: 1.25, rate: 0.95, wet: 0.7, high: 160 }); play('torn', { at: 0.5, k: 0.5, rate: 0.75, wet: 0.7 }); play('groan', { at: 0.8, k: 0.15, rate: 0.9, wet: 0.7 }); later(26, (i) => { const u = i / 26; play(r() < 0.2 ? 'stopped' : 'rap', { at: 0.62 + 1.5 * u ** 1.4 + 0.1 * r(), k: 0.24 * (1 - u) ** 1.2 * (0.3 + r()) + 0.02, p: r() * 2 - 1, wet: 0.4 }) }); shift = was; soon(breaks + 0.32, () => dips(0.09, 3.4, 0.36)); if (A && due() - ended < 1) stills(breaks)
  },
  /** One half of him goes and the other fights on: his bays go out as at his end, he breaks as a ship does that is rammed, and all else goes on as it was */
  halved(p = 0, step = 0.1, breaks = 0.9) {
    if (!on) return; const at = seen(breaks); later(Math.floor(breaks / step) - 2, (i) => play('inside', { at: seen(step * i) + 0.04 * r(), k: 0.022 + 0.004 * i, rate: 1.15 - 0.03 * i, low: 1100, high: 150, p, wet: 0 }))
    play('split', { at, k: 0.6, rate: 0.84, p: p * 0.6, wet: 0.5 }); play('slam', { at, k: 0.5, p: p * 0.6, wet: 0.6 }); play('buckles', { at: at + 0.09, k: 0.45, rate: 0.82, p, wet: 0.7 }); play('torn', { at: at + 0.08, k: 0.45, rate: 0.9, p, wet: 0.6 }); play('groan', { at: at + 0.5, k: 0.2, rate: 0.8, p, wet: 0.8 }); play('loose', { at: at + 0.8, k: 0.12, p, wet: 0.6 })
  },
  // The three captains who hold the end of an act have an end of their own. `won` is the break in each of them, said with it and for the same second; what is before it climbs, what is after it falls, and 3 s after the last blow it is quiet. p: where he is; breaks: in so many seconds. The seconds are those of the picture (the look hand, 2026-12-23)
  /** The Carrier heels over, and flight after flight slides over his edge. After the break one of his flights comes home and dives through the gap, the next strikes the edge, and the engines of the last two cough and are out */
  slides(p = 0, breaks = 1.6) {
    if (!on) return; const long = breaks, far = { p, wet: 0.12 }; breaks = seen(breaks); play('groan', { at: 0.05, k: 0.20, rate: 1.05, low: 1100, ...far }); play('moan', { at: seen(long * 0.42), k: 0.22, rate: 1.1, low: 1300, ...far })
    later(7, (i) => { const u = i / 6; play('slips', { at: seen(0.08 + (long - 0.62) * u ** 0.8) + 0.03 * r(), k: 0.06 + 0.10 * u, rate: 0.85 + 0.35 * r(), p: p + 0.35 * u, wet: 0 }) })
    play('pushed', { at: breaks + 0.24, k: 0.18, rate: 1.7, high: 260, p: p + 0.5, wet: 0, onto: over }); play('snapped', { at: breaks + 0.4, k: 0.36, rate: 1.25, p: p + 0.1, wet: 0.05, onto: over })
    for (const [at, side, rate] of [[0.8, 0.5, 0.8], [0.98, 0.75, 0.68]]) later(3, (i) => play('rap', { at: breaks + at + (0.11 + 0.03 * i) * i, k: 0.19 * 0.66 ** i, rate: rate * 0.88 ** i, high: 180, p: p + side, wet: 0, onto: over }))
  },
  /** The torpedoes of The Salvo go off in him, cell by cell, away from the blow, and one in five flies off wild. After the break a few that are left go off in the wreck */
  goesOff(p = 0, breaks = 1.5) {
    if (!on) return; const long = breaks; breaks = seen(breaks); const goes = (at, k, rate, x, onto) => { play('torpedo', { at, k, rate, low: 1500, high: 60, p: x, wet: 0.15, onto }); play('snapped', { at, k: k * 0.55, rate: rate * 1.1, high: 300, p: x, wet: 0, onto }) }
    later(9, (i) => { const u = i / 8, at = seen(0.1 + (long - 0.3) * u ** 0.75) + 0.03 * r(), x = p + 0.4 * (u - 0.5); goes(at, 0.05 + 0.13 * u ** 1.3, 1.45 - 0.35 * u, x); if (i % 5 === 3) play('motor', { at: at + 0.04, k: 0.12, rate: 1.55, p: x + (i % 2 ? 0.7 : -0.7), wet: 0 }) })
    for (const [i, at] of [0.32, 0.55, 0.84, 1.18].entries()) goes(breaks + at, 0.25 * 0.64 ** i, 0.95 - 0.1 * i, p + 0.6 * (r() - 0.5), over)
  },
  /** The four engines of The Other One stutter and go out, one after the other, and he comes apart from the stern: at the break it lets go, then the next two walls, and the bow goes on alone. He is the last of them all, and then for a second there is nothing, not even her */
  fails(p = 0, breaks = 1.2) {
    if (!on) return; breaks = seen(breaks); for (const [i, when] of [0.1, 0.3, 0.6, 0.8].entries()) { const at = seen(when); later(3, (j) => play('stroke', { at: at + 0.075 * j, k: (0.13 + 0.035 * i) * 0.6 ** j, rate: (1.5 - 0.16 * i) * 0.86 ** j, low: 1300, p: p + 0.2 * (1.5 - i), wet: 0.2 })); play('catches', { at, k: 0.09 + 0.02 * i, rate: 0.9 - 0.08 * i, high: 240, p: p + 0.2 * (1.5 - i), wet: 0.1 }) }
    for (const [i, at] of [0.3, 0.65].entries()) { const k = 0.6 ** i; play('slam', { at: breaks + at, k: 0.44 * k, rate: 0.95 - 0.1 * i, low: 1600, p, wet: 0.2, onto: over }); play('torn', { at: breaks + at + 0.02, k: 0.40 * k, rate: 0.85 - 0.1 * i, p, wet: 0.1, onto: over }) }
    play('moan', { at: breaks + 1, k: 0.16, rate: 0.62, low: 900, p: p - 0.3, wet: 0.5 }); ended = due(); stills(breaks)
  },
  /** Both have had the last of it in one turn, and she stands with one mark of her hull. Said at any time from that turn on, it is heard in the quiet after his end (`won`): she creaks, louder and faster, does not give, and settles. That takes 4 s, from 2.2 s after he has broken */
  holds() { if (!on || now() - (tore.stays ?? -99) < 20) return; const left = quiet - now() - shift; if (left < -20) return void (stood = true); tore.stays = now(); wait(Math.max(0, left) + shift, stays) },
  /** Hers: it runs through her from where she was struck, faster and faster, she gives, and the engines go out. After that there is nothing */
  lost(p, step = 0.1, breaks = 1.35) { frees(); yields(); const n = Math.floor(breaks / step) - 2, at = seen(breaks); later(n, (i) => play('inside', { at: seen(step * i) + 0.05 * r(), k: (0.06 + 0.018 * i) * (0.6 + 0.8 * r()), rate: 1.05 - 0.035 * i, p: p + (-2 * p * i) / n, wet: 0.6 })); play('slam', { at, k: 1.25, rate: 0.85, wet: 1 }); play('split', { at, k: 1, rate: 0.76, p, wet: 0.8 }); play('buckles', { at: at + 0.1, k: 0.75, rate: 0.68, wet: 0.9 }); play('torn', { at: at + 0.05, k: 0.6, rate: 0.8, wet: 0.6 }); play('crushed', { at: at + 0.03, k: 0.9, rate: 0.85, wet: 0.7, high: 90 }); play('shove', { at: at + 0.1, k: 0.3, rate: 0.9, wet: 0.5, high: 45 }); play('moan', { at: at + 0.4, k: 0.12, rate: 0.95, wet: 0.7 }); play('loose', { at: at + 0.5, k: 0.2, wet: 0.6, rate: 1 }) },
  /** Anywhere but at her: next to nothing, and only so that the eye finds it. kind: a row of FAR */
  far(p = 0, kind = 'shot') { if (A && kind === 'breaks' && due() - summed < 0.8) return voice.far(p, 'bursts'); const t = A && due(); if (!A || t < Math.max(far[kind] ?? -9, kind === 'sweeps' ? -9 : far.none ?? -9)) return; far[kind] = t + (kind === 'goes' || kind === 'turns' ? 0.35 + 0.3 * r() : 0.09); level *= again(kind, 1.5, 0.8, 0.4); for (const [name, o] of FAR[kind]) play(name, { ...o, p, wet: 0 }) },
  /** A torpedo runs. near: how near to her, 0 to 1; his: it is meant for her; slow: the heavy one; last: it runs in now. It is the one small thing out there she listens for, so of all that is far it is the one that is heard */
  runs(p, near = 0, his = true, slow = false, last = false) {
    const t = A && due(), who = his ? 'runs' : 'ours'; if (!A || !last && t < (far[who] ?? -9)) return; far[who] = t + 0.22; if (his) song.gives(0.8)
    play('motor', { k: 0.10 * (his ? 0.6 + 0.8 * near : 0.45) * again(who, 0.5, 0.75, 0.4), rate: (slow ? 0.66 : 1) * (last ? 1.28 : 1), p, wet: 0, low: his ? 0 : 1500 })
  },
  /** It is stopped, before it was there. his: that is what she waited for, and for a moment nothing else out there is heard; hers: it is only gone */
  stops(p, his = true, slow = false) { if (!A) return; far.none = due() + 0.6; play('snapped', his ? { k: 0.42, rate: slow ? 0.76 : 1, p, wet: 0.10 } : { k: 0.12, rate: 0.86, p, wet: 0, low: 1100 }) },
  /** He has turned and comes for her. Until now he was light; from now on what his engines throw lands on her plates: a few heavy strokes, each nearer, then they run together, and it is over. Once in a match. who: his name (stroked) */
  comes(who = '', p = 0) {
    song?.gives(2.6); const { n, gap, rate } = stroked(who); let at = 0.5 /* her cards have come by then */
    later(n, (i) => { play('stroke', { at, k: 0.34 + 0.13 * i, rate, p: p * (1 - 0.2 * i), wet: 0.45 }); at += gap * (1 - 0.08 * i) }); play('drives', { at: at - gap * 0.35, k: 0.62, rate, p: p * 0.3, wet: 0.5 })
  },
  /** Another blow lands on the same small ship in this turn. k: the how manyth, and each lies a tone higher than the one before and is a little louder. What breaks right after it breaks with all of them behind it (far, breaks) */
  counts(k = 1, x = 0) { const n = Math.min(k, 9) - 1; summed = due(); play('counted', { k: 0.16 * times(0.9 * n), rate: 1.122 ** n, p: x, wet: 0.12, exact: true }) },
  /** What comes to him of a blow. how: his armor 'stopped' it, what lay in a bay 'held' it, or it is 'in'; lost: what lay there is gone */
  his(p, how, by, lost = false) { if (/^torpedo/.test(by)) voice.far(p, how === 'stopped' ? 'blunt' : 'blown'); else if (!/^(ram|crush)$/.test(by)) voice.far(p, lost ? 'lost' : how) },
  /** The page, of the same steel. laid: an order or a card; taken: it is taken back; turn: the turn ends; dead: it does not go */
  laid() { said = performance.now(); if (A) play('laid', { k: 0.17 * again('laid', 8, 0.88, 0.6), wet: 0.16, onto: page }) },
  taken() { said = performance.now(); voice.cut(); play('taken', { k: 0.13, wet: 0.12, onto: page }) },
  turn() { said = performance.now(); song?.ends(); play('thrown', { k: 0.30, wet: 0.5, onto: page }); play('bolt', { at: 0.12, k: 0.16, rate: 0.85, wet: 0.4, onto: page }) },
  dead() { said = performance.now(); play('dead', { k: 0.15, wet: 0, onto: page }) },
  /** Any other press. since: when it was made; whoever has answered it already has answered it */
  pressed(since = Infinity) { if (said < since) play('pressed', { k: 0.12, wet: 0.08, onto: page }) },
  /** Something is pointed at. It is the softest thing there is, and softer still when the pointer runs over a row of them */
  tick() { play('pressed', { k: 0.05 * again('tick', 0.6, 0.8, 0.35), rate: 1.75, high: 480, bright: 1.5 /* of what is left above 480 it would be the loudness, and one tick was 8 dB over another */, wet: 0, onto: page }) },
  /** A card is taken up; one is put with her others; one goes to the other pile */
  lifted() { said = performance.now(); if (A) play('taken', { k: 0.10 * again('lifted', 8, 0.88, 0.6), rate: 1.2, wet: 0.08, onto: page }) },
  drawn() { play('drawn', { k: 0.12 * again('drawn', 0.5, 0.78, 0.35), rate: 0.96, wet: 0.1, onto: page }) },
  spent() { play('drawn', { k: 0.10, rate: 0.72, low: 1400, wet: 0.1, onto: page }) },
  /** Somebody wants to see the end: what still sounds of the turn is gone with it. The bed and the page stay */
  cut() { if (!on) return; hush = -9; const t = now(); for (const s of over.live) s.stop(t + 0.05); over.live.clear(); stage.gain.cancelScheduledValues(t); stage.gain.setTargetAtTime(1, t, 0.015); const a = acts[act], b = acts[act = 1 - act]; a.out.gain.setTargetAtTime(0, t, 0.015); for (const s of a.live) s.stop(t + 0.1); a.live.clear(); b.out.gain.cancelScheduledValues(t); b.out.gain.setValueAtTime(1, t); bed.gain.cancelScheduledValues(t); bed.gain.setTargetAtTime(1, t, 0.2); if (!loads) for (const l of [layers.loads, layers.strains]) { l?.g.gain.cancelScheduledValues(t); l?.g.gain.setTargetAtTime(0, t, 0.05) } },
}
/** what a hand does: whoever does one of these is there */
const STIRS = new Set(['laid', 'taken', 'pressed', 'lifted', 'dead', 'lies', 'loads'])
for (const [name, say] of Object.entries(voice)) voice[name] = (...what) => { const was = level, under = lies, row = ROW[name] ? `${name} ${ROW[name](...what)}` : name; level = times(LEVEL[row] ?? 0); lies = name === 'groan' || name === 'ice'; if (STIRS.has(name)) song?.stirs(); const gives = say(...what); level = was; lies = under; return gives }
Object.defineProperty(voice, 'later', { get: () => shift }) // in how many seconds what is said now is heard: for whoever writes it down
let summed = -9, far = {}, tore = {}, broke = -9, said = 0 // when the last of these was heard: many at once are one. said: when the page last answered a press
/** What is seen somewhere else, by kind: what of it is played, dry. A swarm that sets off asks for each of its ships: one hears a few of them */
const FAR = {
  goes: [['pushed', { k: 0.05, rate: 1.7, low: 900, high: 220 }]], turns: [['bolt', { k: 0.03, rate: 1.3, high: 400 }]], shot: [['grain', { k: 0.08 }]], gun: [['rap', { k: 0.10, rate: 0.55, low: 1200, high: 160 }]], hit: [['rap', { k: 0.08, rate: 1.35, high: 400 }]],
  stopped: [['stopped', { k: 0.08, rate: 1.2, high: 500 }]], held: [['stopped', { k: 0.05, rate: 0.9, high: 300 }], ['inside', { at: 0.05, k: 0.06, rate: 1.2, low: 1200, high: 150 }]], in: [['inside', { k: 0.12, rate: 1.1, low: 1400, high: 110 }], ['loose', { at: 0.12, k: 0.03, high: 500 }]],
  // a flight runs dry, in the seconds of the picture (../pieces/ridges.js, OUT and TOGETHER): its engines cough and are out, one after another, each lower, and then its craft drift together and touch
  dries: [...[0, 1, 2, 3, 4].map((i) => ['rap', { at: 0.18 + 0.24 * i, k: 0.075 - 0.008 * i, rate: 0.72 - 0.07 * i, high: 180 }]), ['laid', { at: 1.75, k: 0.05, rate: 0.7, high: 200 }], ['laid', { at: 2.2, k: 0.06, rate: 0.6, high: 160 }]],
  // on the map the other ship pushes one plate more into the last gap, far away, and it locks there (../board/gap.js): 24 times in a run, so it is low and soft
  plate: [['shut', { k: 0.11, rate: 0.55, low: 700, high: 60 }], ['inside', { at: 0.05, k: 0.07, rate: 0.6, low: 600 }]],
  // four quick shots of a flight that goes through where a torpedo was, in the seconds of the picture (../pieces/boats.js, pass)
  sweeps: [0, 1, 2, 3].map((i) => ['rap', { at: 0.12 + 0.07 * i, k: 0.035 + 0.012 * i, rate: 1.45 + 0.08 * i, high: 500 }]),
  // a torpedo of hers: armor throws it off, or it is in him. His strikes her as hard
  blunt: [['stopped', { k: 0.12, rate: 0.7, high: 200 }], ['torpedo', { at: 0.03, k: 0.06, low: 700, high: 110 }]], blown: [['torpedo', { k: 0.26, rate: 0.9, low: 1500, high: 60 }], ['torn', { at: 0.12, k: 0.09, rate: 0.9, high: 250 }], ['loose', { at: 0.4, k: 0.05, high: 400 }]],
  lost: [['inside', { k: 0.12, rate: 1.05, low: 1600, high: 110 }], ['torn', { at: 0.06, k: 0.06, rate: 1.3, high: 350 }], ['loose', { at: 0.25, k: 0.04, high: 500 }]], breaks: [['torn', { k: 0.05, rate: 1.7, high: 400 }], ['loose', { at: 0.05, k: 0.03, rate: 1.4, high: 600 }]],
  // a ship of his that is hers now, in the seconds of the picture (../pieces/boats.js, home): a lock closes on it, its engines catch, and it goes
  taken: [['shut', { at: 0.12, k: 0.09, rate: 1.3, high: 240 }], ['bolt', { at: 0.5, k: 0.15, rate: 1.05, high: 240 }], ['bolt', { at: 0.59, k: 0.2, rate: 0.88, high: 200 }], ['catches', { at: 0.62, k: 0.11, rate: 1.45, high: 130 }], ['catches', { at: 0.76, k: 0.15, rate: 1.65, high: 130 }], ['pushed', { at: 0.86, k: 0.09, rate: 1.5, low: 1200, high: 180 }]],
  bursts: [['split', { k: 0.34, rate: 1.25, low: 3200 }], ['inside', { at: 0.01, k: 0.34, rate: 1.15 }], ['torn', { at: 0.06, k: 0.22, rate: 1.45, high: 250 }], ['loose', { at: 0.22, k: 0.13, rate: 1.25, high: 400 }]],
}
/** something lands on her. through: how many marks go with it, 0 if it is stopped */
function blow(p, by, through) {
  frees()
  if (by === 'shots') { later(5, (i) => play('rap', { at: 0.055 * i + 0.03 * r(), k: (through ? 0.34 : 0.28) * (1 - 0.1 * i), rate: through ? 0.8 : 1, p, wet: 0.25 })); if (through) play('split', { k: 0.4, rate: 1.1, high: 300, p, wet: 0.3 }) }
  else if (by.startsWith('torpedo')) {
    const [size, rate] = by.endsWith('slow') ? [1.2, 0.84] : by.endsWith('small') ? [0.74 + 0.1 * Math.min(2, Math.max(0, through - 1)), 1.18] /* what it takes with it is heard, however small it was */ : [1, 1], k = (o) => ({ ...o, k: o.k * size, rate: (o.rate ?? 1) * rate, p }); if (through) yields()
    if (by.includes('into')) { play('split', k({ k: 1.7, rate: 0.82, high: 260, wet: 0.35 })); play('torpedo', k({ at: 0.05, k: 0.9, rate: 0.86, low: 1300, wet: 0.9 })); play('inside', k({ at: 0.07, k: through ? 0.6 : 0.8, rate: 0.72, wet: 0.8 })); play('torn', k({ at: 0.13, k: 0.62, rate: 0.78, high: 200, wet: 0.6 })); if (through) play('crushed', k({ at: 0.09, k: 0.6, rate: 0.85, high: 200, wet: 0.7 })) }
    else if (through) { play('split', k({ k: 1.1, rate: 0.78, high: 220, wet: 0.4 })); play('torpedo', k({ k: 0.92, wet: 0.65 })); play('crushed', k({ at: 0.02, k: 0.7, rate: 0.95, high: 200, wet: 0.7 })) } else { play('stopped', k({ k: 0.62, rate: 0.62, wet: 0.4 })); play('torpedo', k({ at: 0.03, k: 0.36, low: 500, wet: 0.4 })) }
  }
  else if (by === 'ice') { play('ice', { k: 0.42, rate: 0.7, p, wet: 0.5 }); play('torn', { at: 0.05, k: 0.26, rate: 0.62, p, low: 1300, wet: 0.6 }); if (through) play('split', { at: 0.04, k: 1.4, rate: 0.8, high: 280, p, wet: 0.4 }) }
  else if (by === 'gun') { play('stopped', { k: through ? 0.40 : 0.50, rate: through ? 0.7 : 0.84, p, wet: through ? 0.4 : 0.2 }); if (through) { play('inside', { k: 0.62, rate: 0.95, p, wet: 0.6 }); play('split', { k: 1.3, rate: 0.95, high: 260, p, wet: 0.35 }) } }
}
/** Her ways outside a fight: how loud, how high it opens, where in its time it is at its height, and how much her hull gives. on: to the next stop; into: down to a fight, and it grows until she is there and what lies there knocks on her, low and once (meets); meets: the same to a captain, and heavier; first: the one way of the eye from the first page into the run, into an act, and to the last page */
const WAYS = { on: { k: 0.22, high: 1500, top: 0.45, gives: 0 }, into: { k: 0.42, high: 2300, top: 0.82, gives: 0.13, meets: 0.2 }, meets: { k: 0.46, high: 2000, top: 0.86, gives: 0.16, meets: 0.36 }, first: { k: 0.46, high: 1900, top: 0.55, gives: 0.2 } }
function under(sec, k, high, top) { sec /= pace
  const b = made.burn?.[0], onto = acts?.[act]; if (!on || !b || due() < hush) return; const t = due() + 0.004, s = A.createBufferSource(), f = A.createBiquadFilter(), g = gain(0), up = Float32Array.from({ length: 65 }, (_, i) => { const u = i / 64; return Math.sin(Math.PI / 2 * (u < top ? u / top : (1 - u) / (1 - top))) ** 1.6 }), rate = 0.72 + 0.08 * r()
  s.buffer = b; s.loop = true; f.type = 'lowpass'; f.Q.value = 0.6; f.frequency.setValueCurveAtTime(up.map((v) => 150 + (high - 150) * v), t, sec); s.playbackRate.setValueCurveAtTime(up.map((v) => rate * (0.8 + 0.4 * v)), t, sec); g.gain.setValueCurveAtTime(up.map((v) => v * k * level), t, sec)
  s.connect(f); f.connect(g); g.connect(onto.into); g.connect(gain(0.4, onto.steel)); onto.live.add(s); s.onended = () => onto.live.delete(s); s.start(t, r() * 3); s.stop(t + sec + 0.05)
}
/** Engines on a flank, felt through the wall they stand on */
function burn(at, sec, k, p) { const b = made.burn?.[0]; if (!b || mute) return; sec /= pace; const t = due(at), s = A.createBufferSource(), f = A.createBiquadFilter(), g = gain(0), q = A.createStereoPanner(), to = acts[act].low; s.buffer = b; s.loop = true; s.playbackRate.value = 0.92 + 0.12 * r(); f.type = 'lowpass'; f.Q.value = 0.5; f.frequency.setValueAtTime(220, t); f.frequency.exponentialRampToValueAtTime(980, t + 0.35); q.pan.value = clamp(p, -1, 1) * 0.6; g.gain.setValueAtTime(0, t); g.gain.setTargetAtTime(k * level, t, 0.09); g.gain.setTargetAtTime(0, t + sec, 0.13); s.connect(f); f.connect(g); g.connect(q); q.connect(to.into); g.connect(gain(0.25, to.steel)); to.live.add(s); s.onended = () => to.live.delete(s); s.start(t, r() * 3); s.stop(t + sec + 0.9) }
