// What a captain wants to be seen doing: how he lies to the other and what he has where, as numbers from 0 to 1 that go into what a position is worth to him (match.mjs). `wish: { facing: 8 }` in a temper: so many tenths of a hull for the whole of it.
// A wish is never an order. It decides between moves that are about as good; where a move costs him more hull than the wish is worth he leaves it. Each says in a line what a person at the board sees.
// a: the one who wishes. b: the other. Both as they lie at one moment, now or one or two turns on. t, o: b as seen from a, so far ahead and so far to starboard. u, p: a as seen from b. across, meets: he lies across her way, he looks against it.
const { abs, max, min } = Math
/** 1 between the two, and less and less over so many spaces on either side. */
const near = (n, from, to, over) => max(0, 1 - max(from - n, n - to, 0) / over)
const share = (l, is) => (l.length ? l.filter(is).length / l.length : 0)
export const WISHES = {
  /** His bow looks at her. */
  facing: ({ t, o }) => max(0, t) / (abs(t) + abs(o)),
  /** If both go on as they go, his bow runs into her side. */
  meet: ({ M, a, b, t, o, across, meets }) => { const [dx, dy] = M.D[b.face], [fx, fy] = M.D[a.face], go = M.pace(b), vt = go * (dx * fx + dy * fy) - max(1, M.pace(a)), vo = go * (dy * fx - dx * fy); for (let k = 0; k < 9; k++) { const x = t + vt * k, y = o + vo * k; if (x < 2) return 0; if (x < 6 && abs(y) <= (across ? 3 : 1)) return (1 - k / 12) * (meets ? 0.3 : 1) } return 0 },
  /** She is before his guns, and further off than hers reach. */
  beyond: ({ t, o }) => near(abs(o), 6, 8, 5) * near(abs(t), 0, 3, 8),
  /** He lies beside her, long side against long side. */
  along: ({ t, o, across, meets }) => (across ? 0.3 : meets ? 0.6 : 1) * near(abs(o), 2, 4, 10) * near(abs(t), 0, 2, 12),
  /** He lies across her way, before her bow. */
  across: ({ u, p, across }) => (across ? 1 : 0.3) * (u > 0 ? 1 : 0) * near(abs(p), 0, 2, 8) * near(u, 5, 10, 12),
  /** He is behind her and looks at her back. */
  astern: ({ t, u, p }) => (u < 0 ? 0.4 : 0) + (u < 4 ? 0.6 : 0.3) * near(u, -12, -4, 24) * near(abs(p), 0, 3, 12) * (t > 0 ? 1 : 0.5),
  /** He goes before her, the way she goes. */
  leads: ({ u, p, across, meets }) => (u > 0 && !across && !meets ? near(u, 6, 12, 10) * near(abs(p), 0, 3, 8) : 0),
  /** He goes by her against her way, in the lane beside hers, and on. (`gone` was here, she lies behind him: to turn his back on her was enough for that, and he swung off before he had passed her. 23 December.) */
  past: ({ t, o, meets }) => (meets ? near(abs(o), 3, 5, 3) * (t <= 0 ? 1 : max(0, 1 - t / 24)) : 0),
  /** He takes his way off and lets her come, or makes all he can (the part that does this: Engine Telegraph). */
  slow: ({ a }) => (4 - a.speed) / 3,
  fast: ({ a }) => (a.speed - 1) / 3,
  /** Rubble lies between the two. */
  cover: ({ M, s, a, b }) => { const dx = b.x - a.x, dy = b.y - a.y, k = max(abs(dx), abs(dy)); let n = 0; for (let i = 3; i < k - 2; i++) if (s.rubble.includes(Math.round(a.y + (dy * i) / k) * M.W + Math.round(a.x + (dx * i) / k))) n++; return min(1, n / 2) },
  /** The side she looks at is the one with the most plates left. A bow wears (core.mjs: platesOf), a long side does not: so he shows his bow while it is whole, and then he turns. */
  fresh: ({ M, a, t, o }) => min(1, M.armor(a, abs(t) >= abs(o) ? (t > 0 ? 2 : 0) : o < 0 ? 1 : 3) / 4),
  /** Guns lie in the three bays on her side, or something else that fills them. */
  closed: ({ s, o }) => { const q = o < 0 ? 0 : 3; let n = 0; for (let i = q; i < q + 3; i++) if (s.bays[i]) n += s.bays[i].what === 'gun' ? 1 : 0.5; return n / 3 },
  /** His flights stay in their bays until a torpedo of hers runs. */
  home: ({ M, s }) => (M.torps(s, 0).length ? 1 : 1 - share(M.ships(s, 1), (p) => M.shipOf(p.card).fly)),
  /** Mines of his lie in her way. */
  mined: ({ M, s, b }) => { let n = 0; for (const m of s.torps) if (m.kind === 'mine' && m.mine) { const [t, o] = M.rel(b, m.x, m.y); if (t > 1 && t < 18 && abs(o) < 5) n++ } return min(1, n / 3) },
  /** Whichever way she goes, a mine of his lies there within three turns: straight on, or after a swing to either side, which comes a turn late. What lies where she is next turn is on every way. (Mine Belt, letter 36 of the lead, 23 December: "a mine belongs across her bow where she will be in two turns, and his next one where she goes if she swings".) */
  belted: ({ M, s, b }) => { const lie = s.torps.filter((m) => m.kind === 'mine' && m.mine); if (!lie.length) return 0
    const one = M.next(b, s.mass), way = (by) => { const at = M.next(by ? { ...one, helm: { by, in: 1 } } : { ...one, helm: null }, s.mass); return [one, at, M.next({ ...at, helm: null }, s.mass)] }, on = (by) => (lie.some((m) => way(by).some((q) => M.on(q, m.x, m.y))) ? 1 : 0); return b.helm ? on(b.helm.by) : 0.4 * on(0) + 0.3 * on(-1) + 0.3 * on(1) },
  /** His ships lie around him. */
  guarded: ({ M, s }) => { let n = 0; for (const p of M.ships(s, 1)) if (abs(p.x - s.x) + abs(p.y - s.y) < 8) n++; return min(1, n / 4) },
  /** His ships go before his bow. */
  spear: ({ M, s }) => { let n = 0; for (const p of M.ships(s, 1)) { const [t, o] = M.rel(s, p.x, p.y); if (t > 3 && abs(o) < 5) n++ } return min(1, n / 3) },
}
/** All he wishes, at one moment. */
export function wished(M, s, a, b, wish) {
  const [t, o] = M.rel(a, b.x, b.y), [u, p] = M.rel(b, a.x, a.y), q = { M, s, a, b, t, o, u, p, across: (a.face + b.face) % 2 === 1, meets: (b.face + 2) % 4 === a.face }; let v = 0
  for (const k in wish) v += wish[k] * WISHES[k](q)
  return v
}
