/** Dice of their own for every purpose: the same seed and words throw the same, whatever was thrown elsewhere. */
export function dice(...words) {
  let a = 2166136261
  for (const c of words.join(' ')) a = Math.imul(a ^ c.charCodeAt(0), 16777619)
  const die = () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  die.of = (list) => list[Math.floor(die() * list.length)]
  die.shuffle = (list) => { const out = [...list]; for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(die() * (i + 1)); [out[i], out[j]] = [out[j], out[i]] } return out }
  /** One of { name: weight }. */
  die.odds = (odds) => { let x = die() * Object.values(odds).reduce((a, b) => a + b, 0); for (const [k, n] of Object.entries(odds)) if ((x -= n) < 0) return k; return Object.keys(odds)[0] }
  return die
}
