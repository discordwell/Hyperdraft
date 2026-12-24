// Every player on every line-up of a toy, and one table that says whether a dull plan wins it. About a minute.
//
//   node table.mjs <toy> [--seconds 50] [--seeds 200] [--workers n] [--difficulty hard] [--lineup id] [--deck id] [--json file]
//
// All players get the same fights. Nothing here is a gate: the lines under WHAT IT SAYS are advice, with the count beside them.

import { writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { fightOut, LONG, toy } from './fight.mjs';
import { dice, DULL, PLAYERS } from './minds.mjs';
import { promises } from './promises.mjs';

const flag = (n, or) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? or : process.argv[i + 1]; };
const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const share = (xs) => mean(xs.map(Number));
const pct = (x) => `${Math.round(100 * x)}%`;
const most = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]);
const count = (xs) => { const o = {}; for (const x of xs) o[x] = (o[x] ?? 0) + 1; return o; };

/** The toy as it is, or with every fight begun with one of its decks. */
const dealt = (rules, deck) => (deck ? { ...rules, start: (seed, lineup, difficulty) => rules.start(seed, lineup, difficulty, deck) } : rules);

async function work({ path, deck, difficulty, lineups, first, step, seeds, until }) {
  const rules = dealt(await toy(path), deck);
  const logs = [];
  for (let seed = first; seed <= seeds && Date.now() < until; seed += step) for (const l of lineups) for (const who of PLAYERS) logs.push(fightOut(rules, who, seed, l, difficulty));
  return logs;
}

/** How differently two heaps of the same things are filled: 0 the same, 1 nothing in common. */
const apart = (a, b) => { const p = count(a), q = count(b); return [...new Set([...a, ...b])].reduce((n, k) => n + Math.abs((p[k] ?? 0) / a.length - (q[k] ?? 0) / b.length), 0) / 2; };

/** The mean difference between the kinds, and what the same number of turns dealt out without looking at the kind would differ by. */
function changes(heaps) {
  const xs = Object.values(heaps).filter((h) => h.length >= 20);
  if (xs.length < 2) return null;
  const between = (hs) => { const d = []; hs.forEach((a, i) => hs.slice(i + 1).forEach((b) => d.push(apart(a, b)))); return mean(d); };
  const rnd = dice(3), all = xs.flat();
  const chance = mean(Array.from({ length: 20 }, () => { const mixed = [...all]; for (let i = mixed.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [mixed[i], mixed[j]] = [mixed[j], mixed[i]]; } let at = 0; return between(xs.map((h) => mixed.slice(at, (at += h.length)))); }));
  return { real: between(xs), chance };
}

function table(rules, logs, how) {
  const out = [], say = [];
  const of = (who, f = () => true) => logs.filter((l) => l.who === who && f(l));
  const lineups = [...new Set(logs.map((l) => l.lineup))];
  const wins = (who, f) => share(of(who, f).map((l) => l.won));
  const line = (cells, widths) => cells.map((c, i) => (i === 0 ? String(c).padEnd(widths[0]) : String(c).padStart(widths[i] ?? 9))).join('');

  const W = [10, 7, 9, 9, 8, ...lineups.map((l) => Math.max(9, l.length + 2))];
  out.push('WHO WINS', line(['', 'won', 'stalled', 'turns', 'left', ...lineups], W));
  for (const who of PLAYERS) {
    const x = of(who), w = x.filter((l) => l.won);
    out.push(line([who, pct(wins(who)), pct(share(x.map((l) => l.stalled))), mean(x.map((l) => l.turns)).toFixed(1), w.length ? pct(1 - mean(w.map((l) => l.lost))) : '-', ...lineups.map((l) => pct(wins(who, (y) => y.lineup === l)))], W));
  }
  out.push(`  left: of her hull, in the fights it won. stalled: not over after ${LONG} turns.`);

  const key = (l) => `${l.lineup} ${l.seed}`;
  const good = new Set(of('THREE', (l) => l.won).map(key));
  const steals = Object.fromEntries([...DULL, 'HIM'].map((who) => [who, share(of(who, (l) => good.has(key(l))).map((l) => l.won))]));
  const T = wins('THREE');
  const mark = (ok, text) => say.push(`  ${ok ? 'good ' : 'LOOK '} ${text}`);
  mark(T >= 0.6, `THREE, who looks three turns ahead, wins ${pct(T)} (most, it should be)`);
  for (const who of DULL.filter((d) => d !== 'NOW')) mark(steals[who] < 0.5, `${who} wins ${pct(steals[who])} of the fights THREE wins (it should lose most)`);
  mark(wins('NOW') < 0.75 * T, `NOW, who plays as if orders took effect at once, wins ${pct(wins('NOW'))} against THREE's ${pct(T)}${wins('NOW') < 0.75 * T ? '' : ': she is not ponderous, only slow'}`);

  const three = of('THREE'), won = three.filter((l) => l.won);
  const ends = won.flatMap((l) => l.ends);
  out.push('', 'WHERE THE WINNER ENDS ITS TURNS   from the nearest foe: ahead of it, abeam (half of all there is) or astern; alongside up to 2 squares, near up to 5');
  const at = most(count(ends.map((e) => e.at)));
  for (const [k, n] of at.slice(0, 6)) out.push(`  ${k.padEnd(24)}${pct(n / ends.length).padStart(5)}`);
  if (at[0]) mark(at[0][1] / ends.length <= 0.36, `the winner's commonest place is ${at[0][0]}, ${pct(at[0][1] / ends.length)} of its turns (no place more than about a third)`);
  const shows = most(count(ends.map((e) => e.shows)));
  out.push(`  and the foe then lies ${shows.filter(([, n]) => n >= ends.length / 200).map(([k, n]) => `${k} of her ${pct(n / ends.length)}`).join(', ')}`);

  out.push('', 'DOES THE PLAN CHANGE WITH THE FOE');
  const kinds = {}, deeds = {};
  for (const e of ends) { (kinds[e.kind] ??= []).push(`${e.at}`); (deeds[e.kind] ??= []).push(e.did || 'nothing'); }
  for (const [k, xs] of Object.entries(kinds)) { const [p, q] = most(count(xs)); out.push(`  beside a ${k.padEnd(14)}${p[0]} ${pct(p[1] / xs.length)}${q ? `, ${q[0]} ${pct(q[1] / xs.length)}` : ''}; most often it does: ${most(count(deeds[k])).slice(0, 2).map(([d, n]) => `${d} ${pct(n / xs.length)}`).join(', ')}`); }
  const where = changes(kinds), what = changes(deeds);
  if (where) {
    out.push(`  from kind to kind ${pct(where.real)} of the places change (chance alone: ${pct(where.chance)}), and ${pct(what.real)} of what it does (${pct(what.chance)})`);
    mark(where.real > 2 * where.chance && where.real >= 0.2, `from foe to foe ${pct(where.real)} of the winner's places change (chance alone ${pct(where.chance)})`);
  } else out.push('  too few kinds of foe to say');

  const ch = three.flatMap((l) => l.choice), dg = three.flatMap((l) => l.dodge);
  const helm = ch.filter((c) => c.helm), under = dg.filter((d) => d.fire), sum = (k) => dg.reduce((a, d) => a + d[k], 0);
  out.push('', 'WAS IT A CHOICE   in the turns of THREE');
  out.push(`  every plan came to the same           ${pct(share(ch.map((c) => c.same)))} of turns`);
  out.push(`  every order to the helm did           ${pct(share(helm.map((c) => c.helmSame)))} of the ${helm.length} turns that had one`);
  out.push(`  no way out: a tenth of the hull gone whatever it did   ${pct(share(ch.map((c) => c.hurt)))};  already lost   ${pct(share(ch.map((c) => c.doomed)))}`);
  out.push(`  no order to the helm moved her        ${pct(share(dg.map((d) => d.stuck)))}`);
  out.push(`  of ${sum('aimed')} hits coming at her, the helm alone could dodge whole ${pct(sum('whole') / (sum('aimed') || 1))}, lessen ${pct(sum('less') / (sum('aimed') || 1))}; one order dodged everything in ${pct(share(under.map((d) => d.clear)))} of the turns under fire`);
  mark(share(ch.map((c) => c.same)) < 0.15, `every plan comes to the same in ${pct(share(ch.map((c) => c.same)))} of turns`);
  mark(share(under.map((d) => d.clear)) < 0.5, `one order to the helm dodges everything in ${pct(share(under.map((d) => d.clear)))} of the turns under fire${share(under.map((d) => d.clear)) < 0.5 ? '' : ': the board is too empty or she is too small'}`);
  mark(share(dg.map((d) => d.stuck)) < 0.05, `no order moves her in ${pct(share(dg.map((d) => d.stuck)))} of turns`);
  mark(share(PLAYERS.flatMap((w) => of(w).map((l) => l.stalled))) < 0.1, `${pct(share(PLAYERS.flatMap((w) => of(w).map((l) => l.stalled))))} of all fights never end`);

  out.push('', 'FULL SIDES');
  for (const who of ['THREE', 'HIM']) { const x = of(who), n = x.reduce((a, l) => a + l.sides, 0); out.push(n ? `  ${who.padEnd(7)}one every ${(x.reduce((a, l) => a + l.turns, 0) / n).toFixed(1)} turns, ${(n / x.length).toFixed(1)} a fight; ${pct(x.reduce((a, l) => a + l.empty, 0) / n)} hit nothing` : `  ${who.padEnd(7)}none`); }

  const C = [26, 9, 11, 9, 9, 9, 14, 9];
  out.push('', 'WHAT EACH THING DID   harm: hull it took off foes. each: for each time it was used. kept: harm meant for her that it stood in the way of', line(['', 'used', 'in fights', 'harm', 'each', 'kept', 'HIM: used', 'harm'], C));
  const names = rules.NAMES ?? {};
  const ids = [...new Set([...Object.keys(names), ...logs.flatMap((l) => Object.keys(l.ids))])];
  // All of it a fight, but for `each`.
  const did = (who, id) => { const x = of(who), g = x.map((l) => l.ids[id]).filter(Boolean), tot = (k) => g.reduce((a, r) => a + r[k], 0) / (x.length || 1); return { used: tot('used'), in: g.length / (x.length || 1), harm: tot('harm'), kept: tot('kept') }; };
  const rows = ids.map((id) => ({ id, t: did('THREE', id), h: did('HIM', id) }));
  for (const { id, t, h } of rows.sort((a, b) => b.t.used - a.t.used)) out.push(line([names[id] ?? id, t.used.toFixed(1), pct(t.in), t.harm.toFixed(1), t.used ? (t.harm / t.used).toFixed(1) : '-', t.kept.toFixed(1), h.used.toFixed(1), h.harm.toFixed(1)], C));
  const idle = rows.filter((r) => names[r.id] && r.t.in === 0).map((r) => names[r.id]);
  if (idle.length) mark(false, `the winner never used: ${idle.join(', ')}`);

  const n = of('THREE').length;
  const text = [`${how}: ${n} fights for each of ${PLAYERS.length} players`, '', `WHAT IT SAYS   (${n} fights: a share of them is right to within about ${Math.round(100 / Math.sqrt(Math.max(1, n)))} in 100)`, ...say, '', ...out].join('\n');
  return { text, data: { fights: n, wins: Object.fromEntries(PLAYERS.map((w) => [w, wins(w)])), steals, places: Object.fromEntries(at.map(([k, v]) => [k, v / ends.length])), say } };
}

if (!isMainThread) parentPort.postMessage(await work(workerData));
else {
  const path = process.argv[2], began = Date.now();
  if (!path || path.startsWith('--')) { console.error('which toy? node table.mjs <folder or rules.mjs>'); process.exit(1); }
  const deck = flag('deck', ''), rules = dealt(await toy(path), deck), difficulty = flag('difficulty', 'hard');
  const kept = promises(rules, difficulty);
  for (const b of kept.bad) console.log(`BROKEN   ${b}`);
  const workers = Number(flag('workers', String(Math.max(1, availableParallelism() - 2)))), seeds = Number(flag('seeds', '200'));
  const lineups = flag('lineup', '') ? [flag('lineup', '')] : rules.LINEUPS.map((l) => l.id);
  const until = Date.now() + Number(flag('seconds', '50')) * 1000;
  const logs = (await Promise.all(Array.from({ length: workers }, (_, i) => new Promise((good, bad) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: { path, deck, difficulty, lineups, first: i + 1, step: workers, seeds, until } }); w.once('message', good); w.once('error', bad); })))).flat();
  const t = table(rules, logs, `${path}, ${deck ? `${deck}, ` : ''}${difficulty}, ${Math.round((Date.now() - began) / 1000)} s, ${kept.speed} steps a second`);
  console.log(t.text);
  if (flag('json', '')) writeFileSync(flag('json', ''), JSON.stringify(t.data, null, 1));
}
