// The smallest thing that satisfies the interface: a ship on a line of 9 places, one foe. It only proves the bench runs.
export const meta = { id: '_stub', title: 'stub', heart: 'one ship on a line' }
export const FIGHTS = [{ id: 'first', name: 'f', what: '' }, { id: 'hard', name: 'h', what: '' }, { id: 'boss', name: 'b', what: '' }]
export const CARDS = { gun: { name: 'Gun', cost: 1, text: '4', build: 'starter', job: '' }, shield: { name: 'Shield', cost: 1, text: '3', build: 'starter', job: '' } }
export const DECKS = { starter: ['gun', 'gun', 'gun', 'shield', 'shield', 'shield'] }
const rnd = (s) => { s.r = (s.r * 1103515245 + 12345) % 2147483648; return s.r / 2147483648 }
const deal = (s) => { while (s.hand.length < 4) { if (!s.draw.length) { s.draw = s.gone; s.gone = [] } if (!s.draw.length) break; s.hand.push(s.draw.splice(Math.floor(rnd(s) * s.draw.length), 1)[0]) } }
export function start({ seed, fight, deck, health = 30 }) { const s = { r: seed * 7 + 1, me: 4, foe: 4, aim: 4, h: health, f: fight === 'first' ? 20 : 40, e: 3, b: 0, draw: [...deck], hand: [], gone: [] }; deal(s); return s }
export function legal(s) { if (over(s)) return []; const a = [{ key: 'end', kind: 'end', moves: false, text: 'end' }]; if (s.e > 0) { for (const d of [-1, 1]) if (s.me + d >= 0 && s.me + d < 9) a.push({ key: 'm' + d, kind: 'move', moves: true, d }); for (const c of new Set(s.hand)) a.push({ key: c, kind: 'card', card: c, moves: false }) } return a }
export function step(s0, a) { const s = structuredClone(s0); if (a.kind === 'move') { s.me += a.d; s.e-- } else if (a.kind === 'card') { s.e--; s.gone.push(...s.hand.splice(s.hand.indexOf(a.card), 1)); if (a.card === 'gun') { if (Math.abs(s.me - s.foe) < 2) s.f -= 4 } else s.b += 3 } else { if (Math.abs(s.aim - s.me) < 1) s.h -= Math.max(0, 8 - s.b); s.b = 0; s.foe += Math.sign(s.me - s.foe); s.aim = s.me; s.e = 3; s.gone.push(...s.hand); s.hand = []; deal(s) } return { state: s, events: [] } }
export const forecast = (s) => { const r = step(s, { kind: 'end' }).state; return { health: r.h, foes: [{ id: 'f', health: r.f, x: r.foe, y: 0, heading: 0 }] } }
export const over = (s) => s.f <= 0 ? 'won' : s.h <= 0 ? 'lost' : null
export const health = (s) => ({ you: s.h, youMax: 30, foes: Math.max(0, s.f), foesMax: 40 })
export const value = (s) => s.h - s.f * 0.7
export function guess(s, seed) { const q = structuredClone(s); q.r = seed * 13 + 5; return q }
export const shape = (s, line) => line.map((a) => a.key).sort().join(' ')
