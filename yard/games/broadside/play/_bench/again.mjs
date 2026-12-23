#!/usr/bin/env node
// Can one bear her music for two hours? A captain's fight lasts eight to ten minutes. How many seconds of it has one heard already in the five minutes before?
//   node _bench/again.mjs <words.json> [her folder]     words.json: a whole match as it was written down ([[second, name, ...what]], as for sound.mjs --says). The folder of another her/ says it of that one
// Nothing is rendered. The singer (her/sings.js) plays on a context that only writes down what begins when, how high and how loud, and every gain on its way to the loudspeaker is reckoned as a browser does. What comes of it is a roll: quarters of a second across, heights in half steps up, and what strikes in rows of its own.
// Into every turn goes the time a player takes to think, 12 to 60 s, always the same for the same match: two thirds of it before the first order, the rest before End turn.
import { readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
const [from, folder = fileURLToPath(new URL('../grid/her', import.meta.url))] = process.argv.slice(2), { ROUND, singer } = await import(pathToFileURL(join(resolve(folder), 'sings.js')).href)
let seed = 7; const dice = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }; Math.random = dice

// ------------------------------------------------ the match, with its thinking
const words = JSON.parse(readFileSync(from, 'utf8')).filter(([, name]) => name !== 'is' && name !== 'TURN' && name !== 'MARK'), says = []; let late = 0, begun = null, before = 0, after = 0
for (const [t, name, ...what] of words) {
  if (name === 'turn' && begun !== null) { late += after; begun = null } else if (begun !== null && before && name !== 'plays' && t > begun + 0.3) { late += before; before = 0 }
  says.push([t + late, name, ...what]); if (name === 'plays') { begun = t; const sec = 12 + 48 * dice(); before = sec * 0.66; after = sec * 0.34 }
}
const end = says.findLast(([, name]) => name === 'plays')[0], DT = 0.25, N = Math.floor(end / DT)

// ------------------------------------------------ a context that writes down
let clock = 0; const param = (value = 0) => { const l = []; return { value, l, setValueAtTime: (v, t) => l.push(['set', t, v]), linearRampToValueAtTime: (v, t) => l.push(['to', t, v]), exponentialRampToValueAtTime: (v, t) => l.push(['to', t, v]), setTargetAtTime: (v, t, c) => l.push(['near', t, v, c]), cancelScheduledValues: (t) => { for (let i = l.length - 1; i >= 0; i--) if (l[i][1] >= t) l.splice(i, 1) } } }
/** what a value is at every quarter of a second */
function runs(p) { if (p.is) return p.is; const out = p.is = new Float64Array(N), l = p.l.toSorted((a, b) => a[1] - b[1]); let v = p.value, since = 0, goes = null, i = 0; const at = (t) => (goes ? goes[2] + (v - goes[2]) * Math.exp(-(t - goes[1]) / goes[3]) : v); for (let n = 0; n < N; n++) { const t = n * DT; while (l[i] && l[i][1] <= t) { const e = l[i++]; if (e[0] === 'near') { v = at(e[1]); goes = e } else { v = e[2]; goes = null } since = e[1] } const next = l[i]; out[n] = next?.[0] === 'to' && !goes ? v + (next[2] - v) * (t - since) / (next[1] - since) : at(t) } return out }
const node = () => ({ to: null, connect(x) { this.to = x; return x }, disconnect() { this.off = true } }), begins = [], MAKES = new Proxy({}, { get: (_, name) => [{ name, duration: 7 }] })
const A = { createGain: () => ({ ...node(), gain: param(1) }), createBiquadFilter: () => ({ ...node(), frequency: param(), Q: param() }), createStereoPanner: () => ({ ...node(), pan: param() }), createBufferSource: () => ({ ...node(), playbackRate: param(1), start(t) { this.from = t; begins.push(this) }, stop(t) { this.till = t } }) }
const her = singer({ A, made: MAKES, out: { ...node(), gain: param(1) }, lowest: 52, low: 52, now: () => clock, ahead: 4 }), stroked = { n: 3, gap: 0.47, rate: 0.82 }, STIRS = new Set(['laid', 'taken', 'pressed', 'lifted', 'dead', 'lies', 'loads'])
for (const [t, name, ...what] of says) { while (clock + 1 < t) { clock++; her.fill() } clock = Math.max(clock, t); if (name === 'plays') her.plays(what[0], what[1], what[2] ? stroked : null, what[4]); else if (name === 'turn') her.ends?.(); else if (STIRS.has(name)) her.stirs?.(); else if (name === 'groan') her.gives?.(what[0]); else if (name === 'runs' && what[2] !== false) her.gives?.(0.8) }

// ------------------------------------------------ the roll, and what in it is like what was before
const STRIKES = { pump: 0.25, stroke: 0.45, hammer: 0.8, torch: 3, arc: 1, lowered: 1.5, creak: 0.4 }, rows = new Map(), loud = new Float64Array(N)
for (const s of begins) {
  if (s.off || s.from > end) continue; const what = s.buffer.name, falls = STRIKES[what], high = `${what} ${falls ? '' : Math.round(12 * Math.log2(s.playbackRate.l[0]?.[2] ?? s.playbackRate.value))}`, row = rows.get(high) ?? rows.set(high, new Float64Array(N)).get(high), chain = []; for (let g = s.to; g; g = g.to) if (g.gain) chain.push(runs(g.gain))
  for (let n = Math.max(0, Math.ceil(s.from / DT)); n < N && n * DT < (falls ? s.from + falls * 4 : s.till ?? Infinity); n++) { const v = chain.reduce((a, c) => a * c[n], falls ? Math.exp(-(n * DT - s.from) / falls) : 1); row[n] += v; loud[n] += v }
}
const LONG = 32 /* eight seconds */, all = [...rows.values()].map((q) => q.map((v) => Math.sqrt(Math.max(0, v)))), like = []
const dot = (i, j) => { let c = 0, a = 0, b = 0; for (const q of all) for (let k = 0; k < LONG; k++) { const x = q[i + k], y = q[j + k]; c += x * y; a += x * x; b += y * y } return c / Math.sqrt(a * b || 1) }
for (let i = 0; i + LONG < N; i += 4) { let best = 0; for (let j = Math.max(0, i - 1200); j <= i - LONG; j++) best = Math.max(best, dot(i, j)); like.push(best) }
const share = (v) => { const n = like.filter((q) => q >= v).length; return `${n} s (${(100 * n / like.length).toFixed(0)} %)` }, soft = loud.filter((v) => v < 0.12).length * DT
console.log(`${end.toFixed(0)} s of a match, ${says.filter(([, n]) => n === 'turn').length} turns. Seconds of it that are like eight seconds of the five minutes before:\nthe same 0.95 ${share(0.95)}, nearly 0.9 ${share(0.9)}, alike 0.8 ${share(0.8)}; the middle one ${like.toSorted((a, b) => a - b)[like.length >> 1].toFixed(2)}. Nearly silent for ${soft.toFixed(0)} s`)
