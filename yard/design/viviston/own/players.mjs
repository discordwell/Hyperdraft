// Dull players and one that looks ahead. All weigh the same plans: every way to share what was dealt among the holds.
// They differ only in what they look at afterwards.  node players.mjs [fights] [deck] [seconds]
import { DECKS, FIGHTS, HEALTH, blow, choices, living, over, start, step } from './rules.mjs';

const dice = (a) => () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** Every different split, each with its end of turn. For one foe the two holds are alike, so half of them are left out. */
export function plans(s, most = 64, rnd = Math.random) {
  const cards = s.holds.flat(), h = s.holds.length, all = h ** cards.length, out = [];
  const count = h === 2 ? all / 2 : all;
  const some = count > most;
  for (let j = 0; j < (some ? most : count); j++) {
    let v = some ? Math.floor(rnd() * count) : j;
    const holds = Array.from({ length: h }, () => []);
    for (const c of cards) { holds[v % h].push(c); v = Math.floor(v / h); }
    for (const aim of living(s)) { const t = { ...s, holds, aim }; const r = step(t, 'end'); out.push({ at: t, to: r.state, ev: r.events }); }
  }
  return out;
}

const foeHp = (s) => s.foes.reduce((a, f) => a + f.hp, 0);
const threat = (s) => s.foes.reduce((a, f) => a + (f.hp > 0 ? f.held.reduce((b, c) => b + blow(s, f, c), 0) : 0), 0);
const lost = (p) => p.at.her.hp - p.to.her.hp;
const dealt = (p) => foeHp(p.at) - foeHp(p.to);
const won = (p) => (p.to.end === 'won' ? 1e4 : p.to.end === 'lost' ? -1e4 : 0);
const pick = (ps, f) => { let b = null, bv = -Infinity; for (const p of ps) { const v = f(p); if (v > bv) { bv = v; b = p; } } return b; };
const even = (p) => choices(p.at).takes.filter((t) => t.hold < 0).length;
const kept = (p) => choices(p.at).hers.reduce((a, h) => a + p.at.holds[h].length, 0);

export const DULL = {
  HIT:   (p) => won(p) + dealt(p) * 100 - lost(p),                       // the most damage, every turn
  HIDE:  (p) => won(p) - lost(p) * 100 - threat(p.to) * 100 + dealt(p),   // be hurt least, now and by what it holds
  EVEN:  (p) => won(p) + even(p) * 1000 + dealt(p) - lost(p),             // even piles whenever there are any
  HOARD: (p) => won(p) + kept(p) * 100 + dealt(p) - lost(p),              // give away as few pieces as can be
  SUM:   (p) => won(p) + dealt(p) - lost(p),                              // the best turn by the numbers on the screen
};
DULL.CARE = (p) => sense(p);
/** A quick sense of a position; the one that looks ahead plays its samples out with it. */
const sense = (p) => won(p) + dealt(p) - 1.3 * lost(p) - 3.2 * threat(p.to);

export function ahead(s, rnd, { wide = 8, deep = 9, tries = 12 } = {}) {
  const ps = plans(s, 90, rnd).map((p) => ({ ...p, v: sense(p) })).sort((a, b) => b.v - a.v).slice(0, wide);
  if (ps[0].to.end === 'won') return ps[0];
  const seeds = Array.from({ length: tries }, () => Math.floor(rnd() * 2 ** 31));
  return pick(ps, (p) => {
    let sum = 0;
    for (const seed of seeds) {
      // What will be dealt is not known: the hand that comes next is put back and dealt again.
      let t = p.at, r = dice(seed), rng = seed;
      const mix = p.at.deck.slice(); for (let i = mix.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [mix[i], mix[j]] = [mix[j], mix[i]]; }
      t = step({ ...t, rng, deck: mix }, 'end').state;
      for (let d = 1; d < deep && !t.end; d++) t = pick(plans(t, 24, r), sense).to;
      sum += t.end === 'won' ? 300 + 4 * t.her.hp : t.end === 'lost' ? -300 - foeHp(t) : 3 * t.her.hp - 2.2 * foeHp(t) - 6 * threat(t);
    }
    return sum;
  });
}

export function play(who, opt, look) {
  let s = start(opt); const rnd = dice(opt.seed * 7 + 1);
  while (!over(s)) {
    const p = who === 'AHEAD' ? ahead(s, rnd, look) : who === 'RANDOM' ? (() => { const a = plans(s, 90, rnd); return a[Math.floor(rnd() * a.length)]; })() : pick(plans(s, 120, rnd), DULL[who]);
    s = p.to;
  }
  return s;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [fights = 60, only = '', seconds = 60, health = HEALTH] = process.argv.slice(2).map((x, i) => (i === 1 ? x : +x));
  const stop = Date.now() + seconds * 1000;
  for (const deck of only ? only.split(',') : Object.keys(DECKS)) {
    console.log(`\n${deck}`.padEnd(20) + ['AHEAD', ...Object.keys(DULL), 'RANDOM'].map((w) => w.padStart(15)).join(''));
    FIGHTS.forEach((f, fight) => {
      let line = f.name.padEnd(19);
      for (const who of ['AHEAD', ...Object.keys(DULL), 'RANDOM']) {
        let w = 0, hp = 0, turns = 0, k = 0;
        for (let seed = 1; seed <= fights && Date.now() < stop; seed++) { const s = play(who, { seed, fight, deck, health }); k++; turns += s.turn; if (s.end === 'won') { w++; hp += s.her.hp; } }
        line += `${k ? Math.round((100 * w) / k) : '-'}% ${w ? Math.round(hp / w) : 0}hp ${(turns / k).toFixed(1)}t`.padStart(15);
      }
      console.log(line);
    });
  }
}
