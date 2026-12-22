// The design's players, playing this toy on its own rules. Each takes a state and gives back the state with this turn's orders in it, not yet ended; `log` in it holds the keys it pressed (../rules.mjs).
// THREE looks three turns ahead. TWO two. ATEASE takes the best of this turn only, judged by THREE's eye; it sees no reason to turn, and sits before the last foe astern until it has lost.
// PLAIN is ATEASE that turns when nobody is beside her: count a dull person with this one. NEXT and HIDE choose the wheel by where she would be hurt least; TAIL brings the nearest foe ahead of her;
// PARK never turns, SPIN and WHIRL always do. A deck or a card is counted with them by count.mjs.
import * as C from '../core.mjs'

// ---------------------------------------------------------------- the rules, in the players' words, and the keys of what they do
const said = (s, k, ok) => { if (ok) s.log = [...(s.log ?? []), k]; return ok }
const M = { ...C,
  dist: (p) => { const z = C.zone(p); return z === 'corner' ? 99 : C.ring(p) - 3 },
  lay: (s, card, S, g, x) => { if (C.base(card) === 'torpedo' && S !== 'L' && S !== 'R') return false; const c = s.hand.find((q) => q.id === card && M.free(s, q)) ?? s.hand.find((q) => q.id === card); return said(s, x === undefined ? `card:${c?.uid}:${M.CARDS[card].all ? 'all' : `${S}${g}`}` : C.base(card) === 'tow' ? `card:${c?.uid}:#${x}:${g}` : `card:${c?.uid}:#${x}`, C.lay(s, s.hand.indexOf(c), S, g, x)) },
  fire: (s, S) => said(s, `fire:${S === 'L' ? 'port' : 'starboard'}`, C.fire(s, S)),
  wheel: (s, o, how) => said(s, how ? 'fires' : `wheel:${o === 'left' ? -1 : 1}`, C.wheel(s, o === 'left' ? -1 : 1, how && 'fires')),
}

// ---------------------------------------------------------------- the players
let noise = 1; const nr = () => (noise = (noise * 1664525 + 1013904223) >>> 0) / 4294967296; // the players' own dice, never the fight's
/** The dice begin with the fight, so that the same fight goes the same way whatever was played before it, and two cards are compared on the same dice. (Until 2026-12-22 13:30 they ran on from one fight into the next.) */
export const dice = (s) => { noise = (s.seed ^ 0x5bd1e995) >>> 0 }
const B = M.base, foes = s => s.pieces.filter(p => p.side === 'foe' && p.kind !== 'torpedo'), S2 = 'LR'.split(''), G5 = [0, 1, 2, 3, 4], shoots = c => c && M.CARDS[c.card].shoots;
const loaded = (s, S) => s.guns[S].filter(Boolean).length;
function hot(s) { const h = {}, add = (S, g, n) => { if (g >= 0 && g < 5) h[S + g] = (h[S + g] || 0) + n; }; for (const a of M.shots(s)) if (!a.p.fighters) for (const [S, g] of a.hits) if (S) add(S, g, a.hits.length > 2 ? 1 : 2);
  for (const p of s.pieces) { if (p.kind === 'torpedo' && p.side === 'foe' && Math.abs(p.f) <= 3 && p.dl) for (const d of [-1, 0, 1]) add(p.dl > 0 ? 'L' : 'R', 2 - p.f + d, 2); if (M.rams(p) && Math.abs(p.l) === 4 && p.f === 0) for (const g of [1, 2, 3]) add(p.l < 0 ? 'L' : 'R', g, 2); } return h; }
function ahead(s) { const t = M.clone(s); M.end(t); const n = { at: [] }; if (!t.over) { for (const S of S2) for (const g of G5) { const x = M.inLane(t, S, g)[0]; if (x) n[S + g] = x.side === 'foe' ? 1 : .3; } n.at = foes(t).map(p => [M.zone(p), p.f, p.l, p.needs, M.dist(p)]); } return n; } // where everybody will be, if she does no more
// What a card that fires will count when it is ready. (Until 2026-12-22 12:45 the players laid a Grit that counted nothing as gladly as one that counted 4, and a Hard Over whether she was about to swing or not.)
const NEXT_ = {
  double: (s) => (s.helm?.in === 1 ? 2.5 : 1), grudge: (s, d) => (d ? s.lost + s.dark : Math.min(5, s.lost)),
  allfive: (s, d, S) => (loaded(s, S) + 1 >= (d ? 4 : 5) ? 3 : 1 + loaded(s, S) * .2), weight: (s, d, S) => Math.max(0, loaded(s, S)), convoy: (s, d) => (M.ships(s) >= (d ? 1 : 2) ? 3 : 1),
  gap: (s, d, S, g) => (G5.some(k => Math.abs(k - g) <= (d ? 1 : 0) && s.gaps?.[S + k]) ? 3 : 1), reckon: (s, d, S, g, H) => 1 + 3 * Object.keys(H).filter(k => s.guns[k[0]][k[1]]?.holds === 1 && k !== S + g).length + (d ? 3 * s.fell : 0),
}
const nextTurn = (s, c, S, g, H) => NEXT_[B(c)]?.(s, c !== B(c), S, g, H) ?? 1;
function layBy(s, w, H, N) { // one way to spend the orders: ships first if this way likes them, then guns by their worth under its weights
  if (w.ship) for (const c of s.hand.flatMap(c => Array(c.free ?? 1).fill(c.id)).sort(() => nr() - .5)) { if (!M.CARDS[c].ship || !(s.orders || s.hand.some(q => q.id === c && M.free(s, q))) || nr() > w.ship) continue;
    if (B(c) === 'fighters') { const t = s.pieces.filter(p => p.kind === 'torpedo' && p.side === 'foe')[0] || M.shots(s).filter(a => a.hits.length && !a.p.fighters).sort((a, b) => b.hits.length - a.hits.length)[0]?.p
      || (s.hand.some(q => q.own) && foes(s).filter(p => !p.fighters && M.FOES[p.kind].shot !== 'crash').sort((a, b) => a.wait - b.wait || M.FOES[b.kind].most - M.FOES[a.kind].most)[0]); if (t) M.lay(s, c, s.parts.includes('deck') ? s.parts.indexOf('deck') : 0, 0, t.id); }
    else if (B(c) === 'bombers') { const faced = p => G5.some(g => S2.some(S => M.inLane(s, S, g)[0] === p)), t = foes(s).filter(p => !p.bombers && !faced(p)).sort((a, b) => faced(a) - faced(b) + (nr() < .3 ? nr() * 3 - 1.5 : 0) || (b.needs === 4) - (a.needs === 4) || (M.zone(b) === 'back') - (M.zone(a) === 'back') || nr() - .5)[0]; if (t) M.lay(s, c, s.parts.includes('deck') ? s.parts.indexOf('deck') : 0, 0, t.id); }
    else if (B(c) === 'empty' || B(c) === 'spotter') { const n = 3 + M.ships(s), t = foes(s).filter(p => (B(c) === 'empty' ? M.size(s, p) <= n : !p.spotter && p.needs > 2)).sort((a, b) => (B(c) === 'empty' ? (a.wait > 0) - (b.wait > 0) : 0) || M.size(s, b) - M.size(s, a) + (nr() < .3 ? nr() * 6 - 3 : 0))[0]; if (t) M.lay(s, c, 0, 0, t.id); }
    else if (B(c) === 'torpedo') { const t = N.at.filter(a => a[0] !== 'corner' && (a[4] <= 2 || nr() < .3)).sort((a, b) => b[3] - a[3])[0]; if (t) M.lay(s, c, t[0], t[0] === 'L' || t[0] === 'R' ? 2 - t[1] : t[2] + 1); }
    else { const k = S2.flatMap(S => G5.map(g => [S, g])).filter(([S, g]) => !shoots(s.guns[S][g])).sort((a, b) => (H[b.join('')] || 0) - (H[a.join('')] || 0) || nr() - .5)[0]; if (k) M.lay(s, c, k[0], k[1]); } }
  const guns = []; for (const S of S2) for (const g of G5) if (!s.guns[S][g] && !s.open[S + g]) { const k = S + g; guns.push([(H[k] || 0) * w.block + (N[k] || 0) * w.aim + (S === 'L' ? w.left : -w.left) + loaded(s, S) * w.full + nr() * w.any, S, g, k]); }
  guns.sort((a, b) => b[0] - a[0]);
  for (const [, S, g, k] of guns) { if (!s.orders && !s.hand.some(q => M.free(s, q))) break; const like = c => { const C = M.CARDS[c]; if (C.ship || C.now) return -9; return nr() * .3 + (H[k] ? (C.bites ? (nr() < .5 ? 3 : .1) : C.holds ? 2 : C.word ? 1 : C.shoots ? (B(c) === 'shell' ? .5 : -.5) : .2) : 0) + (N[k] ? (C.shoots ? 1 : -1) : C.shoots ? 0 : .8) + (B(c) === 'shell' ? 0 : .4) + (nextTurn(s, c, S, g, H) - 1) * .5; }; const c = s.hand.filter(q => M.price(s, q, S, g) <= s.orders).map(c => c.id).sort((a, b) => like(b) - like(a))[0]; if (c && like(c) > -5) M.lay(s, c, S, g); } }
const WAYS = [{ block: 3, aim: 1 }, { aim: 3 }, { block: 1, aim: 3, ship: .6 }, { block: 3, aim: 1, ship: 1 }, { block: 1, aim: 1, left: 4 }, { block: 1, aim: 1, left: -4 }, { block: .5, aim: .5, full: 2 }, { any: 3 }, { block: 1, aim: 1, any: 2, ship: .5 }, { aim: 1, any: 3, ship: 1 }].map(w => ({ block: 0, aim: 0, left: 0, full: 0, any: .1, ship: 0, ...w }));
const couldHit = (s, S) => { const n = M.strength(s, S); return s.guns[S].some((c, g) => { const p = c?.ready && shoots(c) && M.inLane(s, S, g)[0]; return p && p.side === 'foe' && n >= M.size(s, p); }); }; // would firing this side now wreck anybody?
const nowOnly = s => { const n = { at: foes(s).map(p => [M.zone(p), p.f, p.l, p.needs, M.dist(p)]) }; for (const S of S2) for (const g of G5) if (M.inLane(s, S, g)[0]?.side === 'foe') n[S + g] = 1; return n; };
/** The cards that are played and go to nobody, or hit at once: each is one more way to begin the turn. */
function opens(s) {
  const has = (id) => s.hand.find(c => B(c.id) === id)?.id, c = has('castoff'); if (c && s.hand.some(q => M.CARDS[q.id].ship && M.price(s, q) > 0)) { s = M.clone(s); M.lay(s, c) }
  const starts = [[s, 0]], as = (id, ...at) => { const a = M.clone(s); if (id && starts.length < 3 && M.lay(a, id, ...at)) starts.push([a, 0]) }
  as(has('putback')); if (M.shots(s).some(a => a.hits.length && !a.p.fighters) || foes(s).some(p => p.hits)) as(has('pays'))
  const n = 3 * M.ships(s), t = foes(s).filter(p => M.size(s, p) <= n).sort((a, b) => b.needs - a.needs || a.wait - b.wait)[0]; if (t) as(has('allboats'), 0, 0, t.id)
  return starts }
export function options(s, helms = ['ahead', 'left', 'right'], only, blind) {
  const starts = opens(s); s = starts[0][0]; const out = [], tow = s.hand.find(c => B(c.id) === 'tow')?.id; if (tow) for (const p of foes(s)) { const z = M.zone(p), side = 'LR'.includes(z); for (const g of side ? [-2, -1, 1, 2] : tow === 'tow*' ? [-M.ROUND, M.ROUND] : []) { const f = side ? s.guns[z][2 - p.f - g] : s.guns[g < 0 ? 'L' : 'R'].find((c) => c?.ready && shoots(c)), a = M.clone(s); if (f?.ready && shoots(f) && starts.length < 4 && M.lay(a, tow, 0, g, p.id)) starts.push([a, 1]); } }
  // The wheel is put over first and then she fires: with a card that looks at the wheel that is another shot, and without one it is the same. (Until 2026-12-22 10:00 the players fired first, and never saw it.)
  for (const [z, towed] of starts) for (const h of towed ? [['L'], ['R']] : [[], ['L'], ['R'], ['L', 'R']]) {
    if (only === 'full' && h.some(S => !s.guns[S].every(c => c?.ready))) continue;
    const turns = helms.map(o => [o]); if (z.parts.includes('fires') && z.ran !== z.turn) turns.push(...turns.map(([o]) => [o, 'engine']));
    for (const [o, how] of turns) { const c = M.clone(z); if (o !== 'ahead' && !M.wheel(c, o)) continue; if (how && !M.wheel(c, o, how)) continue;
      if (only === 'at once' && S2.some(S => !h.includes(S) && couldHit(c, S))) continue;
      if (!h.every(S => M.fire(c, S))) continue; if (c.over) { out.push({ s: c, fire: h, order: how || o }); continue; }
      const H = hot(c), N = blind ? nowOnly(c) : ahead(c); for (const w of WAYS) { const b = M.clone(c); layBy(b, w, H, N); out.push({ s: b, fire: h, order: how || o });
        // What lies in the Bellows is ready at once, so a side may fire after it is laid. (Until 2026-12-22 12:40 no player saw that, and the part counted for nothing.)
        if (b.parts[1] === 'magazine') for (const S of S2) if (!h.includes(S) && b.guns[S][1]?.ready && !c.guns[S][1] && couldHit(b, S)) { const d = M.clone(b); if (M.fire(d, S)) out.push({ s: d, fire: [...h, S], order: how || o }); } } } }
  return out; }
const foeHull = s => foes(s).reduce((a, p) => a + (p.needs + 1) - (p.bombers ? 2 : 0) - (p.spotter ? .8 : 0), 0) + s.late.reduce((a, e) => a + M.FOES[e.kind].needs + 1, 0);
export function worth(s) { if (s.over === 'won') return 1000 + s.hull * 10; if (s.over) return -1000; let v = s.hull * (s.hard ? 4 : 1.6) - foeHull(s) * 2.6; const cool = { ...s, dark: 0 }; for (const S of S2) { const n = M.count(cool, S); v += Math.min(n, 9) * n * .22; } /* a drilled Grit is worth its shot and not the lights it is fed with: the player let her be hit to make it larger */ return v - s.out.length * 1.1 + s.pieces.filter(p => p.side === 'mine').length * .6; }
/** A cheap beam; it does not know what it will draw. It keeps `width` boards a turn, and at most `kind` of them with the same first fire and wheel. (Until 2026-12-22 17:15 it kept 10 and 4,
 *  and threw away what pays two turns later before it paid: on the same 96 voyages on Hard 47 of 100 came home, with 40 and 16 it is 75.) */
const same = (o) => { let k = `${o.fire}|${o.order}|${o.s.orders}`; for (const S of S2) for (const c of o.s.guns[S]) k += c ? `${c.card},${c.waited},${c.ready ? 1 : 0}${c.swung ?? 0};` : '-;'; for (const p of o.s.pieces) k += `${p.id},${p.f},${p.l},${p.fighters ?? 0},${p.bombers ?? 0}${p.spotter ?? ''};`; return `${k}${o.s.pays ?? ''}${o.s.cast ?? ''}${o.s.out.length}` }
export function three(s, { depth = 3, width = 40, kind = 16, helms, only } = {}) {
  let beam = [{ s, first: null, v: 0 }]; for (let d = 0; d < depth; d++) { const next = []; for (const b of beam) { if (b.s.over) { next.push(b); continue; } const had = new Set(); for (const o of options(b.s, helms, only)) { const k = same(o); if (had.has(k)) continue; had.add(k); const e = b.first ? o.s : M.clone(o.s); if (!e.over) { e.seed = Math.floor(nr() * 4294967296); for (let i = e.deck.length - 1; i > 0; i--) { const j = Math.floor(nr() * (i + 1)), c = e.deck[i]; e.deck[i] = e.deck[j]; e.deck[j] = c } M.end(e); } next.push({ s: e, first: b.first || o, v: worth(e) }); } }
    next.sort((a, b) => b.v - a.v); const seen = {}; beam = []; for (const n of next) { const k = n.first.fire + n.first.order; if ((seen[k] = (seen[k] || 0) + 1) > kind) continue; beam.push(n); if (beam.length >= width) break; } }
  const f = beam[0].first; f.s.did = f; return f.s; }
// ---- the dull ones: each spends its orders and fires so that THIS turn hurts least and hits most
const greedy = (s, helm, sees) => { let best = null, bv = -1e9; const h0 = foeHull(s); for (const o of options(s, [helm], null, !sees)) { const e = M.clone(o.s); M.end(e); const v = (o.s.over === 'won' ? 99 : 0) + h0 - foeHull(o.s) - (s.hull - e.hull) * .9 - (e.out.length - s.out.length) * .6; if (v > bv) { bv = v; best = o; } } best.s.did = best; return best.s; };
const turned = (s, o) => { const t = M.clone(s); if (o !== 'ahead') for (const p of t.pieces) [p.f, p.l] = o === 'left' ? [-p.l, p.f] : [p.l, -p.f]; return t; };
function hide(s, sees) { let w = 'ahead', wv = -1e9; // the wheel: where, with everything as it is now, would she be hurt least and hit most?
  if (!s.helm) for (const o of ['ahead', 'left', 'right']) { const t = turned(s, o); let v = o === 'ahead' ? .1 : 0; const H = hot(t); for (const k in H) if (!t.guns[k[0]][k[1]]) v -= H[k]; for (const S of S2) for (const g of G5) if (t.guns[S][g] && M.inLane(t, S, g)[0]) v += 2; if (v > wv) { wv = v; w = o; } } return greedy(s, w, sees); }
function tail(s) { let w = 'ahead'; // the wheel: whatever brings the nearest one ahead of her, its back to her bow
  const p = foes(s).sort((a, z) => Math.abs(a.f) + Math.abs(a.l) - Math.abs(z.f) - Math.abs(z.l))[0]; if (p && !s.helm) w = { L: 'left', R: 'right', back: 'left' }[M.zone(p)] || 'ahead'; return greedy(s, w); }
function park(s, spin) { const a = M.clone(s); for (const S of S2) if (!a.over && a.guns[S].every(c => c?.ready)) M.fire(a, S); if (a.over) return a; if (spin) M.wheel(a, 'left'); layBy(a, { block: 3, aim: .2, left: 0, full: 1, any: .1, ship: 1 }, hot(a), { at: [] }); return a; } // every gun loaded as a wall; fires only a full side
/** The best of this turn only, and the wheel when nobody is beside her: toward the fuller side. What a person does who never looks ahead. */
function plain(s) {
  if (s.helm || !foes(s).length || foes(s).some((p) => 'LR'.includes(M.zone(p)))) return three(s, { depth: 1 });
  const near = foes(s).sort((a, z) => M.dist(a) - M.dist(z))[0], full = loaded(s, 'L') >= loaded(s, 'R') ? 'L' : 'R', z = (o) => { const [t] = turned({ ...s, pieces: [near] }, o).pieces; return t.l < 0 ? 'L' : 'R' };
  return three(s, { depth: 1, helms: [z('left') === full ? 'left' : 'right'] });
}
/** CARELESS: fires what would wreck somebody, lays the rest anywhere, and turns when nobody is beside her. Where even this one loses nothing any more, nothing can go wrong. */
function careless(s) {
  const a = M.clone(s); for (const S of S2) if (!a.over && couldHit(a, S)) M.fire(a, S); if (a.over) return a
  if (!a.helm && !foes(a).some((p) => 'LR'.includes(M.zone(p)))) M.wheel(a, 'left')
  layBy(a, { block: 0, aim: 0, left: 0, full: 0, any: 3, ship: .5 }, hot(a), { at: [] }); return a }
/** LOOP: the way to abuse a Roll Call, if there is one. She never turns. A side with a Roll Call fires to call everybody home, and they all go out again; what orders are left load that side. */
function loop(s) {
  const a = M.clone(s), side = ['L', 'R'].map((S) => [S, a.guns[S].filter((c) => c?.card === 'lamp').length * 9 + loaded(a, S)]).sort((p, q) => q[1] - p[1])[0][0]
  const gone = a.out.filter((c) => ['barge', 'fighters', 'bombers'].includes(c)).length + a.pieces.filter((p) => p.kind === 'barge' || p.fighters).length, calls = a.guns[side].some((c) => c?.card === 'lamp' && c.ready)
  if ((calls && gone > 0) || couldHit(a, side)) M.fire(a, side); if (a.over) return a
  const other = side === 'L' ? 'R' : 'L'; if (couldHit(a, other)) M.fire(a, other); if (a.over) return a
  const H = hot(a); for (const id of ['lamp', 'shell']) if (id === 'lamp' ? !a.guns[side].some((c) => c?.card === 'lamp') : !a.guns[side].some((c) => shoots(c))) for (const g of G5) if (a.hand.some((c) => c.id === id) && M.lay(a, id, side, g)) break
  layBy(a, { block: 3, aim: 1, left: side === 'L' ? 1 : -1, full: 0, any: .1, ship: 1 }, H, ahead(a)); return a }
export const PLAYERS = { PLAIN: plain, LOOP: loop, CARELESS: careless, THREE: s => three(s), HIDE: s => hide(s), TAIL: tail, NEXT: s => hide(s, true), PARK: s => park(s, false), SPIN: s => park(s, true), WHIRL: s => greedy(s, !s.helm ? 'left' : 'ahead'),
  ONLYFULL: s => three(s, { only: 'full' }), ATONCE: s => three(s, { only: 'at once' }), ATEASE: s => three(s, { depth: 1 }), NOWHEEL: s => three(s, { helms: ['ahead'] }), TWO: s => three(s, { depth: 2 }) };
