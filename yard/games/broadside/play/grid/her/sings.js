// sings.js: the music, and there is no other instrument in it than her own steel: long tones drawn out of the walls that ring when she is struck (HULL in metal.js), her pumps, his strokes, a torch far off.
// It is slow and low, it rests, and it has no tune: what tells two places apart is how high it lies, what beats in it and how bright it is. A place goes on where it was when one comes back to it.
// A captain's fight lasts ten minutes, so nothing here is a round that comes again. A score is a way of writing: each place has three, one is drawn for every ROUND seconds, never the one before, and what it draws, when and how high is thrown anew each time.
// voice.js says when (voice.plays) and lends the loudspeaker; here is what is played.
import { DRAWN } from './metal.js'
export const ROUND = 96
const FADE = 1.5, r = Math.random, rows = (n, f) => Array.from({ length: n }, (_, i) => f(i)).flat(), sway = (v) => 2 * v * (r() - 0.5), of = ([a, b]) => a + (b - a) * r()
/** Whoever thinks for so long hears only the lowest part, until the next turn */
const THINKS = 25

// ---------------------------------------------------------------- how it is written
// A note: what; at, sec; high: how high beside her lowest tone; k: how loud; low: the ceiling over it when it is loudest; up, down: how long it comes and goes; p: from where.
// Two low tones that lie a narrow step apart grate on each other. That is kept for `tight`; the lowest part goes in wide steps.
// deep: it is of the lowest part. near, hot: heard only when he is as near, or it is as tight, as that; comes: louder and brighter the nearer he is; cool: heard only when nothing presses; beats: softer when nothing presses.
const tone = (at, sec, high, k, low, o = {}) => ({ what: 'drawn', at, sec, high, k, low, up: sec * 0.35, down: sec * 0.45, p: 0, ...o })
/** one of these, and never the same twice running */
const lot = (l) => { let was = -1; return () => { let i; do i = Math.floor(r() * l.length); while (i === was && l.length > 1); was = i; return l[i] } }
/** one thing after the other until the round is over, `every` so many seconds */
const along = (from, every, f) => { const out = []; for (let at = from, i = 0; at < ROUND; i++) { out.push(f(at, i)); at += of(every) } return out.flat() }
/** The lowest part: each tone begins before the one under it is over, so there is never nothing */
const ground = (highs, k, low, o = {}) => { const high = lot(highs); return along(0, [8.5, 10.5], (at) => tone(at, 15.5 + 3 * r(), high(), k * (0.8 + 0.4 * r()), low, { deep: true, up: 5, down: 6, ...o })) }
/** Her pumps: a stroke, and a second later, as evenly as a machine, the valve that lets it back, a short hiss. (The lead, 2026-12-23: "no heartbeat anywhere".) */
const pump = (at, k, o = {}) => [{ what: 'pump', at: at + sway(0.02), k, high: 1.6, beats: true, ...o }, { what: 'pump', at: at + 1 + sway(0.02), k: k * 0.6, high: 2.7, low: 4000, beats: true, ...o }]
/** His own strokes, how many, how far apart and how deep as in voice.comes */
const strokes = (his, at, k, o = {}) => rows(his.n, (j) => ({ what: 'stroke', at: at + j * his.gap + sway(0.015), k: k * (0.75 + 0.25 * j / his.n), high: his.rate, comes: true, p: 0.25, ...o }))
const torch = (at, p) => ({ what: 'torch', at, k: 0.42 + 0.12 * r(), high: 0.9 + 0.2 * r(), low: 5200, p }), arc = (at, p, k = 1) => ({ what: 'arc', at, k: k * (0.18 + 0.1 * r()), high: 0.85 + 0.25 * r(), low: 5600, p }), lowered = (at, p) => [{ what: 'lowered', at, k: 0.5, high: 0.85 + 0.2 * r(), low: 1500, p }]

/** The Dense Ring is full of rubble, and now and then a piece of it raps on her: once, or it skips along her, each time softer, and goes on. It is heard there and nowhere else, whatever else is played */
const rubble = () => along(3 + 9 * r(), [11, 22], (at) => { const n = 1 + Math.floor(3.6 * r() ** 1.4), high = 0.5 + 0.55 * r(), k = 0.2 + 0.1 * r(), way = r() < 0.5 ? 1 : -1, gap = 0.26 + 0.3 * r(), p = way * (0.5 + 0.4 * r()); return rows(n, (j) => ({ what: 'rap', at: at + gap * j * (1 - 0.09 * j) + sway(0.02), k: k * 0.62 ** j, high: high * (1 + 0.07 * j), low: 1900 - 250 * j, p: p - way * 0.42 * j })) })

/** What lies under a captain, in one of three ways: evenly; two close together, and then a long wait; or slower and slower until he begins again */
const his = [
  (h, k) => along(0.4, [4.4, 5.2], (at) => [...strokes(h, at, k), ...strokes(h, at + 2.3 + sway(0.2), k * 0.9, { near: 0.35 })]),
  (h, k) => along(0.4, [8.8, 10], (at) => [...strokes(h, at, k), ...strokes(h, at + 2.5 + sway(0.2), k * 0.9), ...strokes(h, at + 5.1 + sway(0.3), k * 0.65)]),
  (h, k) => along(0.4, [15.4, 16.6], (at) => [0, 2.9, 6.6, 11.2].flatMap((d, i) => [...strokes(h, at + d + sway(0.15), k * (1 - 0.08 * i)), ...(i ? strokes(h, at + d + 1.8 + 0.3 * i, k * 0.8, { near: 0.35 }) : [])])),
]
/** What only one who is pressed hears: a tone a narrow step beside the others, so the two of them grate, and her length that gives under it */
const tight = (high) => [...along(1, [6.5, 9], (at) => tone(at, 7, high * (r() < 0.5 ? 1.0595 : 0.9439), 0.42, 1500, { hot: 0.9, up: 2, p: sway(0.6) })), ...along(3 * r(), [3.5, 6.5], (at) => ({ what: 'creak', at, k: 0.22 + 0.16 * r(), high: 0.6 + 0.25 * r(), low: 1000, p: sway(0.9), hot: 0.9 }))]
/** and one who has room */
const wide = () => { const high = lot([1.5, 2, 2.25, 3]); return along(2, [8, 11], (at) => tone(at, 9, high(), 0.36, 1100, { cool: true, p: sway(0.7) })) }

const SCORES = {
  /** One low tone, and now and then another above it: she lies there */
  title: [[14, 18], [10, 13], [18, 24]].map((every) => () => { const high = lot([1.5, 2, 1.5, 1.125, 2.25]); return [...ground([1, 1.5, 1.3333], 0.8, 640, { p: -0.2 }), ...along(4, every, (at) => tone(at, 11 + 3 * r(), high(), 0.5, 900, { p: 0.4 }))] }),
  /** Her last page: she lies there with every wound she has, and gets cold. Nobody plays: one tone as low as there is one, plates that tick in rows that grow slower, and now and then she gives. It becomes less with every round, and it does not comfort. n: the how manyth round */
  wreck: [[0.8409, 1.1892, 1], [1, 0.7937, 1.1892], [0.8909, 1.1892, 0.7937]].map((highs) => (_, n) => { const slower = 1 + n; return [...ground(highs, 0.55, 330, { what: 'hollow' }), ...along(2 * r(), [5 * slower, 10 * slower], (at) => { const p = sway(0.9), high = 0.7 + 0.7 * r(), k = 0.10 + 0.14 * r(); let t = at, gap = 0.09 + 0.16 * r(); return rows(3 + Math.floor(6 * r()), (j) => { const one = { what: 'cooled', at: t, k: k * 0.86 ** j * (0.6 + 0.8 * r()), high: high * (1 - 0.02 * j), low: 4200, p: p + sway(0.1) }; t += gap; gap *= 1.25 + 0.3 * r(); return one }) }), ...along(5 + 6 * r(), [13 * slower, 24 * slower], (at) => ({ what: 'old', at, k: 0.19 + 0.13 * r(), high: 0.6 + 0.35 * r(), low: 900, p: sway(0.8) }))] }),
  /** Wide and slow, nothing beats, and the highest that is drawn anywhere: two that move against each other; one far to the left and an answer from the right; or a single line with room around it */
  map: [
    () => { const high = lot([2, 3, 2.25, 1.5, 4]); return [...ground([1.5, 2, 1.3333], 0.2, 700), ...along(0, [6, 8.5], (at, i) => { const h = high(), p = i % 2 ? 0.9 : -0.9, k = 1.5 / (0.5 + h / 2); return [tone(at, 12 + 3 * r(), h, k * 0.75, 1900, { p }), tone(at + 1.2, 11, h * 1.003, k * 0.4, 1500, { p: -p })] })] },
    () => { const high = lot([3, 4, 4.5, 2.6667]), low = lot([1.5, 2, 2.25]); return [...ground([1.5, 1, 2], 0.2, 700), ...along(1, [12, 16], (at) => [tone(at, 9, high(), 0.55, 2200, { p: -0.95 }), tone(at + 5.5, 10, low(), 0.9, 1700, { p: 0.95 })])] },
    () => { const high = lot([1.5, 2, 2.25, 3, 2.6667, 1.6875]); return [...ground([1.5, 1.3333, 1], 0.2, 700), ...along(0.5, [8, 12], (at) => { const h = high(), p = sway(0.8); return [tone(at, 9 + 3 * r(), h, 0.95, 1900, { p }), tone(at + 0.8, 8, h * 2.004, 0.2, 2100, { p: -p })] })] },
  ],
  /** Her pumps, small and quick beside a captain's strokes, and all that is drawn lies a good deal higher than with him: what is low belongs to him. Evenly, with one pair left out now and then; in bouts; or every fourth heavier and the one after it missing */
  fight: [
    (at, i, skips) => pump(at, i % 8 === skips ? 0.25 : 1), (at, i, skips) => (i % (skips + 7) < skips + 6 ? pump(at, i % (skips + 7) ? 0.9 : 1.2) : []), (at, i) => (i % 4 === 1 ? [] : pump(at, i % 4 ? 0.85 : 1.2)),
  ].map((beat) => () => { const high = lot([2, 2.4, 2.6667, 3, 1.7778]), skips = Math.floor(4 * r()); return [...ground([1.5, 2, 1.7778, 2.25], 0.3, 700), ...along(0, [2, 2], (at, i) => beat(at, i, skips)), ...along(2 + 4 * r(), [9, 15], (at) => tone(at, 6 + 3 * r(), high(), 0.6, 900, { up: 2 })), ...tight(2), ...wide()] }),
  /** His strokes, and more of them as he comes; what is drawn is drawn out of him. Her pumps are not heard here: they are what a fight without him sounds like */
  captain: his.map((lies) => (h) => { const high = lot([1, 1.0667, 0.9375, 1.125, 0.8889, 1.2]); return [...ground([1, 1.4142, 1.3333, 1.6818, 1.1892], 0.2, 700), ...lies(h, 1), ...along(2 * r(), [6.5, 9.5], (at) => tone(at, 7 + 2 * r(), 2 * high(), 1.2, 1800, { what: 'his', up: 4, down: 2, p: 0.3, comes: true })), ...tight(2), ...wide()] }),
  /** As with any captain, only that above it all his swarm is out, and never still */
  carrier: his.map((lies) => (h) => { const high = lot([1, 0.9375, 1.0667, 0.8889]), side = lot([-0.8, 0.8, 0, -0.5, 0.5]); let p = side(); return [...ground([1, 1.4142, 1.5, 1.1892], 0.24, 700), ...lies(h, 0.75), ...along(0, [6, 9], (at) => { const from = p; p = side(); return { what: 'whirr', at, sec: 9 + 2 * r(), high: 1 + sway(0.16), k: 0.6 + 0.45 * r(), low: 4200, up: 2.5, down: 3.5, p: from, to: p } }), ...along(2, [13, 18], (at) => tone(at, 10, high(), 0.6, 800, { what: 'his', p: 0.2, comes: true })), ...tight(2), ...wide()] }),
  /** Somebody works, far off, at something large, and it is warm there, and nothing strikes: a torch is lit, cuts and is shut off, and what it has cut is let down and lies; two torches, one after the other, and a long look at it; or mostly the arc, and a plate now and then */
  yard: [
    (at, p) => [torch(at, p), ...lowered(at + 5, -p)], (at, p) => [torch(at, p), torch(at + 4.6, -p), ...(r() < 0.5 ? lowered(at + 9.8, p) : [])], (at, p) => [arc(at, p), arc(at + 1.7 + r(), p), ...(r() < 0.6 ? lowered(at + 3.4, -p) : [torch(at + 3.6, -p)])],
  ].map((works, i) => () => { const high = lot([1, 1.25, 1.5, 1.6667, 1.125]), side = lot([-0.55, 0.55, 0.2, -0.3]); return [...ground([1, 1.5, 1.25], 0.24, 700), ...along(0.4, [[7, 9.5], [12, 15], [6, 8.5]][i], (at) => works(at, side())), ...along(3, [4, 9], (at) => arc(at, 0.9 * (r() < 0.5 ? -1 : 1), 0.6)), ...along(1, [7, 11], (at, j) => tone(at, 12, 2 * high(), 0.62, 1100, { p: j % 2 ? 0.5 : -0.5 }))] }),
}
/** What is heard of her own end: it runs down, once, and then there is nothing. After his there is no music at all, only her (the lead, 2026-12-23: "after it there is quiet, not music") */
const ENDS = {
  // what pressed is gone, and two of her walls ring on, a wide step apart
  won: [tone(0, 5, 1, 0.8, 620, { up: 0.35, down: 4.2 }), tone(0.45, 5.5, 1.5, 0.42, 900, { up: 0.9, down: 4 }), tone(0.45, 5.5, 2, 0.2, 1100, { up: 1.4, down: 3.6 })],
  lost: [tone(0, 7, 1, 0.9, 480, { up: 0.5, down: 6, sinks: 0.5 }), tone(0.8, 6, 1.0667, 0.4, 420, { up: 0.8, down: 5, sinks: 0.42 })],
}
/** How loud each of them is beside the others, so that none is louder than the next one */
const EVEN = { wreck: 1.6, title: 1.2, map: 1.75, fight: 1.25, captain: 1, carrier: 1.3, yard: 0.82 }
/** What is drawn by acts, as her bed is another one in each: her own walls; the same with grit under the bow, a little lower; and at the Inner Edge few walls, hollow, lower still. lift: where the ceiling lies beside that */
const STEEL = [{ what: 'bowed', high: 1, lift: 1 }, { what: 'grated', high: 0.9439, lift: 1.3 }, { what: 'hollow', high: 0.8409, lift: 0.85 }]
const LOOPS = new Set(['bowed', 'grated', 'hollow', 'his', 'whirr'])

// ---------------------------------------------------------------- how it is played
/** A: the context; made: what there is of the bank; out: where it goes; lowest: how high her lowest tone lies, in hertz; now: the clock; ahead: how far it is written ahead */
export function singer({ A, made, out, lowest, now, ahead }) {
  const gain = (v, to) => { const g = A.createGain(); g.gain.value = v; g.connect(to); return g }, turns = (g, v, sec, t = now()) => g.gain.setTargetAtTime(v, t, sec), anew = (g, t = now()) => g.gain.cancelScheduledValues(t)
  // gives: it makes room for what one must hear; back: it steps back while a turn is played; full: all that is not of the lowest part; alone: the lowest part, which comes up a little when nothing else is left
  const gives = gain(1, out), back = gain(1, gives), full = gain(1, back), alone = gain(1, back), places = {}
  let here = null, near = 0, hot = 0.5, act = 0, thin = Infinity
  /** gone: so much of it is over already, when one comes back into the middle of a tone */
  function note(n, t, gone, to) {
    const { what, high, lift } = n.what === 'drawn' ? STEEL[act] : { what: n.what, high: 1, lift: 1 }, all = made[what]; if (!all) return
    const loop = LOOPS.has(what), s = A.createBufferSource(), f = A.createBiquadFilter(), g = gain(0, n.deep ? to.deep : to.full), q = A.createStereoPanner(), close = n.comes ? near : 1, k = n.k * (0.4 + 0.6 * close) * (n.beats ? 0.55 + 0.45 * Math.min(1, 2 * hot) : 1) * (0.92 + 0.16 * r()), low = (n.low ?? { stroke: 1700 }[what] ?? 1500) * lift * (what === 'stroke' ? 0.6 + 0.4 * close /* one hears from far off whose they are */ : 0.3 + 0.7 * close)
    s.buffer = all[Math.floor(r() * all.length)]; s.loop = loop; f.type = 'lowpass'; f.Q.value = 0.5; const rate = n.high * (loop && what !== 'whirr' ? high * lowest / DRAWN : 1 + sway(0.03)); s.playbackRate.value = rate; q.pan.value = n.p ?? 0; s.connect(f); f.connect(q); q.connect(g)
    if (loop) { const over = (u) => Math.max(0, Math.min(1, u / n.up, (n.sec - u) / n.down)), marks = [gone, n.up, n.sec - n.down, n.sec].filter((u, i) => !i || u > gone); g.gain.setValueAtTime(k * over(gone), t); f.frequency.setValueAtTime(low * (0.35 + 0.65 * over(gone)), t); for (const u of marks.slice(1)) { g.gain.linearRampToValueAtTime(k * over(u), t + u - gone); f.frequency.linearRampToValueAtTime(low * (0.35 + 0.65 * over(u)), t + u - gone) }
      if (n.to !== undefined) q.pan.linearRampToValueAtTime(n.to, t + n.sec - gone); if (n.sinks) s.playbackRate.exponentialRampToValueAtTime(rate * n.sinks, t + n.sec - gone); s.start(t, r() * s.buffer.duration); s.stop(t + n.sec - gone + 0.05)
    } else { if (gone > 0.05) return; g.gain.value = k; f.frequency.value = low; s.start(t) }
    const one = { s, t }; to.live.add(one); s.onended = () => to.live.delete(one)
  }
  const opens = (id, at = 0, k = 0) => ({ id, at, live: new Set(), deep: gain(k, alone), full: gain(k, full) })
  /** What is due is written down as far ahead as asked. A tone that began before is taken up in its middle */
  function fill() {
    const p = here; if (!p?.ways || !made.bowed) return; const t = now(); p.from ??= t - p.at; p.done ??= p.at; const till = t - p.from + ahead
    while (p.done < till) {
      const n = Math.floor(p.done / ROUND), round = n * ROUND, a = p.done - round, b = Math.min(ROUND, till - round); if (p.nth !== n) { p.nth = n; p.score = [...p.ways()(p.his, n), ...(act === 1 && !p.id.startsWith('wreck') ? rubble() : [])] }
      for (const n of p.score) { const on = n.at >= a && n.at < b, into = p.fresh && n.at < a && n.at + (n.sec ?? 0) > a + 1; if (!on && !into || (n.near ?? 0) > near && hot < 0.9 || (n.hot ?? 0) > hot || n.cool && hot > 0.1) continue; const at = p.from + round + n.at; note(n, Math.max(at, t), into ? a - n.at : Math.max(0, t - at), p) }
      p.fresh = false; p.done = round + b
    }
  }
  /** He is nearer, or it is tighter: what was written down and has not begun is written again */
  function rewrites() { const p = here, t = now(); if (!p?.from && p?.from !== 0) return; for (const one of p.live) if (one.t > t + 0.05) { one.s.disconnect(); p.live.delete(one) } p.done = Math.min(p.done, t + 0.05 - p.from) }
  function leaves(p, sec) { const t = now(); p.at = p.from === undefined ? p.at : t - p.from; for (const g of [p.deep, p.full]) { anew(g); turns(g, 0, sec / 4) } for (const { s, t: at } of p.live) if (at > t + sec * 1.6) s.disconnect(); else s.stop(t + sec * 1.6) }
  /** All of it is heard for as long as one stays: there is nothing to think about any more */
  function stays() { thin = Infinity; for (const g of [full, alone]) { anew(g); turns(g, 1, 0.7) } }
  /** All of it is heard, and in THINKS seconds only the lowest part, unless somebody does something until then */
  function wakes() { const t = now(); thin = t + THINKS; for (const [g, v] of [[full, 0], [alone, 2.6]]) { anew(g); turns(g, 1, 0.7); turns(g, v, 3.5, thin) } }
  return {
    fill,
    /** what: a score, an end, or nothing. close: how near he is, 0 to 1; his: his strokes; presses: how tight it is, 0 to 1 */
    plays(what, close = 0, his = null, presses = 0.5) {
      const id = his ? `${what} ${his.n} ${his.gap} ${his.rate} ${act}` : `${what} ${act}`, other = close !== near || presses !== hot; near = close; hot = presses; anew(back); turns(back, 1, 0.6); wakes()
      if (here?.id === id) { if (other) rewrites(); return fill() } if (here) leaves(here, what === 'won' ? 1.1 : FADE); here = null; const t = now()
      if (ENDS[what]) { here = opens(id, 0, 1); for (const n of ENDS[what]) note({ ...n, deep: true }, t + n.at, 0, here); return }
      if (!SCORES[what]) return; const was = places[id], p = here = places[id] = { ...opens(id, was?.at), his, ways: was?.ways ?? lot(SCORES[what]), nth: was?.nth, score: was?.score, fresh: true }; for (const g of [p.deep, p.full]) turns(g, EVEN[what], FADE / 3); if (what === 'wreck') stays(); fill()
    },
    /** Which act it is, 0 to 2 */
    world(n) { act = n },
    /** Something was pressed: whoever does something is not thinking. What has gone out stays out until the turn ends */
    stirs() { if (now() < thin && thin < Infinity) wakes() },
    /** The turn ends, and is played: all of it is there again, a step back, until plays() says that it is over */
    ends() { wakes(); anew(back); turns(back, 0.5, 0.3) },
    /** Something is heard that one must not miss, for so long */
    gives(sec) { const t = now(); anew(gives); turns(gives, 0.32, 0.12); turns(gives, 1, 0.7, t + sec) },
  }
}
