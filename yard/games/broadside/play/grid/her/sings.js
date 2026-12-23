// sings.js: the music, and there is no other instrument in it than her own steel: long tones drawn out of the walls that ring when she is struck (HULL in metal.js), her pumps, his strokes, a torch far off.
// Each place has a score of its own, ROUND seconds long, and goes on where it was when one comes back to it. It is slow and low, it rests, and it has no tune: what tells two places apart is how high it lies, what beats in it and how bright it is.
// voice.js says when (voice.plays) and lends the loudspeaker; here is what is played.
import { DRAWN } from './metal.js'
export const ROUND = 96
const FADE = 1.5, r = Math.random, rows = (n, f) => Array.from({ length: n }, (_, i) => f(i)).flat(), sway = (v) => 2 * v * (r() - 0.5)
/** One tone: at, how long, how high beside the lowest one, how loud; low: the ceiling over it when it is loudest; up, down: how long it comes and goes; p: from where */
const tone = (at, sec, high, k, low, o = {}) => ({ what: 'bowed', at, sec, high, k, low, up: sec * 0.35, down: sec * 0.45, p: 0, ...o })
/** Her pumps: a stroke, and a second later, as evenly as a machine, the valve that lets it back, light and higher; every eighth is left out, or nearly. (The lead, 2026-12-23: "no heartbeat anywhere".) */
const pumps = (every, k) => rows(ROUND / every, (i) => { const soft = i % 8 === 7 ? 0.25 : 1, at = i * every + sway(0.02); return [{ what: 'pump', at, k: k * soft, high: 1 }, { what: 'pump', at: at + every / 2, k: k * 0.4 * soft, high: 1.6 }] })
/** What of a captain lies under his fight: his own strokes, how many, how far apart and how deep as in voice.comes; near: how near he has to be for this group to be heard. What `comes` with him is louder and brighter the nearer he is */
const strokes = (his, every, k, near = 0, off = 0) => rows(ROUND / every, (i) => rows(his.n, (j) => ({ what: 'stroke', at: off + i * every + j * his.gap + sway(0.015), k: k * (0.75 + 0.25 * j / his.n), high: his.rate, near, comes: true, p: 0.25 })))
/** How loud each of them is beside the others, so that none is louder than the next one */
const EVEN = { title: 1.2, map: 1.3, fight: 1, captain: 1, carrier: 1.3, yard: 0.82 }
const SCORES = {
  /** One low tone and the one above it, far apart: she lies there */
  title: () => rows(6, (i) => [tone(i * 16, 15, [1, 1, 0.75, 1, 1, 0.75][i], 1, 640, { p: -0.2 }), tone(i * 16 + 6, 12, [1.5, 2, 1.5, 1.5, 2, 1.125][i], 0.5, 900, { p: 0.4 })]),
  /** Wide and slow, nothing beats, and the highest that is drawn anywhere */
  map: () => [[2, 1, 0], [3, 0.6, 7], [4, 0.36, 13], [1.5, 1, 20], [2.25, 0.7, 26], [4.5, 0.3, 31], [2, 1, 44], [3, 0.6, 50], [1.5, 0.9, 58], [2.25, 0.6, 64], [4, 0.34, 69], [3, 0.55, 80]].flatMap(([high, k, at], i) => { const p = (i % 2 ? 1 : -1) * 0.9; return [tone(at, 13 + 2 * r(), high, k, 1500, { p }), tone(at + 1.2, 11, high * 1.003, k * 0.55, 1100, { p: -p })] }),
  /** Her pumps, and under them now and then a short low tone, a narrow step up or down */
  fight: () => [...pumps(2, 1), ...[[1, 1], [1.0667, 13], [1, 25], [0.8889, 34], [1, 49], [1.2, 61], [1.0667, 70], [1, 82]].map(([high, at]) => tone(at, 7.5, high, 0.62, 860, { up: 2 }))],
  /** His strokes, and more of them as he comes; what is drawn is drawn out of him */
  captain: (his) => [...strokes(his, 6, 1), ...strokes(his, 6, 0.9, 0.55, 3), ...pumps(6, 0.45).map((n) => ({ ...n, at: n.at + 5 })), ...rows(12, (i) => tone(i * 8 + 0.5, 7.6, 2 * [1, 1.0667, 1, 0.9375, 1, 1.0667, 1.125, 1, 0.9375, 1, 1.0667, 0.8889][i], 0.8, 1500, { what: 'his', up: 4.5, down: 2, p: 0.3, comes: true }))],
  /** As with any captain, only that above it all his swarm is out, and never still */
  carrier: (his) => [...strokes(his, 8, 0.8), ...strokes(his, 8, 0.8, 0.55, 4), ...rows(12, (i) => ({ what: 'whirr', at: i * 8, sec: 9.5, high: 1 + sway(0.12), k: 0.8 + 0.2 * r(), low: 4200, up: 2.5, down: 3, p: i % 2 ? 0.8 : -0.8, to: i % 2 ? -0.5 : 0.5 })), ...rows(6, (i) => tone(i * 16 + 2, 10, [1, 0.9375, 1, 1.0667, 1, 0.8889][i], 0.6, 800, { what: 'his', p: 0.2, comes: true }))],
  /** Somebody works, far off, at something large, and it is warm there: a torch is lit, cuts, and is shut off; what it has cut is let down, slowly, and lies; behind all of it an arc spits now and then. Nothing strikes */
  yard: () => { const out = []; for (let at = 0.6, i = 0; at < ROUND - 5; i++) { const p = i % 2 ? 0.55 : -0.55, cut = 3.6 + 1.2 * r(); out.push({ what: 'torch', at, k: 0.42 + 0.12 * r(), high: 0.9 + 0.2 * r(), low: 5200, p }); if (i % 3 !== 1) out.push({ what: 'lowered', at: at + cut + 0.5, k: 0.5, high: 0.85 + 0.2 * r(), low: 1500, p: -p }); at += cut + 2.2 + 2 * r() } for (let at = 3; at < ROUND; at += 3.5 + 5 * r()) out.push({ what: 'arc', at, k: 0.13 + 0.08 * r(), high: 0.85 + 0.25 * r(), low: 5600, p: 0.9 * (r() < 0.5 ? -1 : 1) })
    return [...out, ...[[1, 0], [1.25, 5], [1.5, 16], [1.25, 30], [1, 36], [1.6667, 48], [1.25, 56], [1.5, 66], [1, 78], [1.25, 82]].map(([high, at], i) => tone(at, 12, 2 * high, 0.4, 900, { p: i % 2 ? 0.5 : -0.5 }))] },
}
/** The two that end: it comes to rest, or it runs down. Once, and then there is nothing */
const ENDS = {
  won: [tone(0.15, 9, 1, 1, 700, { up: 1.7, down: 6 }), tone(0.35, 8.5, 1.5, 0.7, 900, { up: 1.6, down: 6, p: -0.5 }), tone(0.6, 8, 2, 0.55, 1100, { up: 1.4, down: 6, p: 0.5 }), { what: 'pump', at: 0.1, k: 0.8, high: 0.9 }],
  lost: [tone(0, 7, 1, 0.9, 480, { up: 0.5, down: 6, sinks: 0.5 }), tone(0.8, 6, 1.0667, 0.4, 420, { up: 0.8, down: 5, sinks: 0.42 })],
}
const LOOPS = { bowed: true, his: true, whirr: true }
/** A: the context; made: what there is of the bank; out: where it goes; lowest: how high her lowest tone lies, in hertz; now: the clock; ahead: how far it is written ahead */
export function singer({ A, made, out, lowest, now, ahead }) {
  const places = {}; let here = null, near = 0
  const gain = (v, to) => { const g = A.createGain(); g.gain.value = v; g.connect(to); return g }
  /** gone: so much of it is over already, when one comes back into the middle of a tone */
  function note(n, t, gone, to) {
    const all = made[n.what]; if (!all) return; const loop = LOOPS[n.what], s = A.createBufferSource(), f = A.createBiquadFilter(), g = gain(0, to.g), q = A.createStereoPanner(), close = n.comes ? near : 1, k = n.k * (0.4 + 0.6 * close) * (0.92 + 0.16 * r()), low = (n.low ?? { stroke: 1900 }[n.what] ?? 1500) * (0.3 + 0.7 * close)
    s.buffer = all[Math.floor(r() * all.length)]; s.loop = !!loop; f.type = 'lowpass'; f.Q.value = 0.5; const rate = n.high * (loop && n.what !== 'whirr' ? lowest / DRAWN : 1 + sway(0.03)); s.playbackRate.value = rate; q.pan.value = n.p ?? 0; s.connect(f); f.connect(q); q.connect(g)
    if (loop) { const over = (u) => Math.max(0, Math.min(1, u / n.up, (n.sec - u) / n.down)), marks = [gone, n.up, n.sec - n.down, n.sec].filter((u, i) => !i || u > gone); g.gain.setValueAtTime(k * over(gone), t); f.frequency.setValueAtTime(low * (0.35 + 0.65 * over(gone)), t); for (const u of marks.slice(1)) { g.gain.linearRampToValueAtTime(k * over(u), t + u - gone); f.frequency.linearRampToValueAtTime(low * (0.35 + 0.65 * over(u)), t + u - gone) }
      if (n.to !== undefined) q.pan.linearRampToValueAtTime(n.to, t + n.sec - gone); if (n.sinks) s.playbackRate.exponentialRampToValueAtTime(rate * n.sinks, t + n.sec - gone); s.start(t, r() * s.buffer.duration); s.stop(t + n.sec - gone + 0.05)
    } else { if (gone > 0.05) return; g.gain.value = k; f.frequency.value = low; s.start(t) }
    to.live.add(s); s.onended = () => to.live.delete(s)
  }
  /** What is due is written down as far ahead as asked. A tone that began before is taken up in its middle */
  function fill() {
    const p = here; if (!p || !made.bowed) return; const t = now(); p.from ??= t - p.at; p.done ??= p.at; const till = t - p.from + ahead
    while (p.done < till) {
      const round = Math.floor(p.done / ROUND) * ROUND, a = p.done - round, b = Math.min(ROUND, till - round)
      for (const n of p.score) { const on = n.at >= a && n.at < b, into = p.fresh && n.at < a && n.at + (n.sec ?? 0) > a + 1; if (!on && !into || (n.near ?? 0) > near) continue; const at = p.from + round + n.at; note(n, Math.max(at, t), into ? a - n.at : Math.max(0, t - at), p) }
      p.fresh = false; p.done = round + b
    }
  }
  function leaves(p, sec) { const t = now(); p.at = (t - (p.from ?? t)) % ROUND; p.g.gain.cancelScheduledValues(t); p.g.gain.setValueAtTime(p.g.gain.value, t); p.g.gain.setTargetAtTime(0, t, sec / 4); for (const s of p.live) s.stop(t + sec * 1.6) }
  return {
    fill,
    /** what: a score, an end, or nothing. close: how near he is, 0 to 1; his: his strokes */
    plays(what, close = 0, his = null) {
      near = close; const id = his ? `${what} ${his.n} ${his.gap} ${his.rate}` : what; if (here?.id === id) return fill(); if (here) leaves(here, what === 'won' ? 1.1 : FADE); here = null; const t = now()
      if (ENDS[what]) { const p = { id, g: gain(1, out), live: new Set() }; here = null; for (const n of ENDS[what]) note(n, t + n.at, 0, p); return void (here = { ...p, score: [], at: 0 }) }
      if (!SCORES[what]) return; const was = places[id], p = places[id] = { id, score: was?.score ?? SCORES[what](his), at: was?.at ?? 0, live: new Set(), g: gain(0, out), fresh: true }; p.g.gain.setValueAtTime(0, t); p.g.gain.linearRampToValueAtTime(EVEN[what], t + FADE); here = p; fill()
    },
  }
}
