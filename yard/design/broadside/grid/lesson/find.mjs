// Finds the lessons of a toy: node find.mjs <toy> [--out lessons.json] [--seconds 45] [--show 2] [--lineup id] [--difficulty hard] [--workers n]
// Asks whether written ones still hold: node find.mjs <toy> --check lessons.json

import { availableParallelism } from 'node:os';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { draw } from '../players/board.mjs';
import { toy } from '../players/fight.mjs';
import { DULL, dice } from '../players/minds.mjs';
import { faults, playOut } from './lesson.mjs';
import { holds, lessonIn, teaches, wander } from './seek.mjs';

const KEEP = 60; // positions a worker keeps for each mistake, to ask THREE about
const FEW = 5; // moves he chooses from
const GOOD = 4; // and how many of them it hands on
const ORDER = ['NOW', 'PARK', 'RUN', 'TAIL', 'HIDE']; // the order he meets them in: first that orders take time, last that a hit can be worth taking

const flags = (argv) => { const o = {}; for (let i = 0; i < argv.length; i++) if (argv[i].startsWith('--')) o[argv[i].slice(2)] = argv[++i]; else o.toy ??= argv[i]; return o; };

async function gather({ path, me, of, seconds, lineup, difficulty }) {
  const rules = await toy(path), t0 = Date.now(), late = (part) => Date.now() - t0 > seconds * 1000 * part;
  const lineups = rules.LINEUPS.filter((l) => !lineup || l.id === lineup), who = ['HIM', ...DULL];
  const best = Object.fromEntries(DULL.map((d) => [d, []])), known = new Set();
  let positions = 0, clear = 0;
  for (let i = me; !late(0.7); i += of) {
    wander(rules, who[i % who.length], i, lineups[Math.floor(i / who.length) % lineups.length].id, difficulty, (s) => {
      positions++;
      const l = lessonIn(rules, s), k = l && JSON.stringify(s);
      if (l && !known.has(k)) {
        known.add(k); clear++; l.score = teaches(rules, l);
        for (const m of Object.keys(l.wrong)) { best[m].push(l); if (best[m].length > 2 * KEEP) best[m] = best[m].sort((a, b) => b.score - a.score).slice(0, KEEP); }
      }
      return !late(0.7);
    });
  }
  const rnd = dice(me + 1), found = [];
  let asked = 0;
  const lists = DULL.map((m) => ({ m, list: best[m].sort((a, b) => b.score - a.score), n: 0 }));
  // A round for each mistake in turn, so that a slow toy leaves none of them out.
  for (let i = 0; i < KEEP && !late(1); i++) for (const x of lists) if (x.n < GOOD && x.list[i] && !late(1)) { asked++; if (holds(rules, x.list[i], x.m, rnd)) { x.n++; found.push({ mistake: x.m, ...x.list[i] }); } }
  return { positions, clear, asked, found };
}

/** One lesson for each mistake. The same move twice in a refresher teaches half as much, and the same position nothing. */
export function choose(found) {
  const out = [];
  const least = DULL.map((m) => ({ m, list: found.filter((l) => l.mistake === m).sort((a, b) => b.score - a.score) })).sort((a, b) => a.list.length - b.list.length);
  for (const { list } of least) {
    const cost = (l) => l.score - 25 * out.filter((o) => o.line === l.line).length - (out.some((o) => JSON.stringify(o.state) === JSON.stringify(l.state)) ? 1000 : 0);
    const l = [...list].sort((a, b) => cost(b) - cost(a))[0];
    if (l && cost(l) > -500) out.push(l);
  }
  return out;
}

const got = (g) => `cost her ${+g.taken.toFixed(1)}, cost them ${+g.dealt.toFixed(1)}${g.sunk ? `, ${g.sunk} gone` : ''}`;

/** Boards side by side. */
const beside = (list) => { const rows = list.map((b) => b.split('\n')), w = rows.map((r) => Math.max(...r.map((x) => x.length))); return Array.from({ length: Math.max(...rows.map((r) => r.length)) }, (_, i) => rows.map((r, j) => (r[i] ?? '').padEnd(w[j])).join('   |   ').trimEnd()).join('\n'); };

/** A lesson for whoever writes its words: the position, and what comes of the right move and of the habit's. */
export function tell(rules, l) {
  const seen = rules.see(l.state), wrong = typeof l.wrong === 'string' ? l.wrong : l.wrong[l.mistake];
  const text = (k) => `${k} (${rules.legal(l.state).find((a) => a.key === k)?.text ?? '?'})`;
  const p = [l.line, wrong].map((k) => playOut(rules, l.state, k, l.ends));
  const looks = [seen, ...p.map((x) => rules.see(x.frames.at(-1).state))];
  const cells = looks.flatMap((v) => [v.me, ...v.foes, ...(v.small ?? [])].flatMap((b) => b.cells)), xs = cells.map((c) => c[0]), ys = cells.map((c) => c[1]);
  const box = [Math.min(...xs) - 1, Math.min(...ys) - 1, Math.max(...xs) + 1, Math.max(...ys) + 1];
  return [
    `${l.mistake}   turn ${seen.turn}, hull ${seen.me.hull} of ${seen.me.hullMax}; foes ${seen.foes.map((f) => `${f.id} ${f.kind} ${f.hull}`).join(', ')}${seen.me.orders?.length ? `; under way: ${seen.me.orders.map((o) => `${o.text} in ${o.in}`).join(', ')}` : ''}`,
    `  solved by ${JSON.stringify(l.done)} in ${l.ends} turn${l.ends > 1 ? 's' : ''}${l.words ? `: "${l.words}"` : ''}`,
    `  right  ${text(l.line)}: ${got(p[0].after.at(-1))}`,
    `  habit  ${text(wrong)}: ${got(p[1].after.at(-1))}`,
    '', beside(looks.map((v) => draw(rules.GRID, v, box))), '  the position | after the right move | after the habit', '',
  ].join('\n');
}

/** What is written: the right move among a few others, first of all what the habits would do, then what comes nearest to it. */
function plain(l) {
  if (typeof l.wrong === 'string') return l;
  const wrong = l.wrong[l.mistake], open = [...new Set([l.line, wrong, ...Object.values(l.wrong), ...l.ranked])].slice(0, FEW);
  return { mistake: l.mistake, words: '', ends: l.ends, done: l.done, line: l.line, wrong, open: l.ranked.filter((k) => open.includes(k)).sort(), state: l.state };
}

if (!isMainThread) parentPort.postMessage(await gather(workerData));
else if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const o = flags(process.argv.slice(2)), rules = await toy(o.toy);
  if (o.check) {
    const lessons = JSON.parse(readFileSync(o.check, 'utf8'));
    for (const l of lessons) { const f = faults(rules, l); console.log(`${f.length ? 'LOOK' : 'good'}  ${l.mistake}  ${l.words || '(no words)'}  ${f.join('; ')}`); if (o.show) console.log(tell(rules, l)); }
  } else {
    const seconds = Number(o.seconds ?? 45), of = Number(o.workers ?? Math.max(1, availableParallelism() - 1)), t0 = Date.now();
    const parts = await Promise.all(Array.from({ length: of }, (_, me) => new Promise((done, fail) => {
      const w = new Worker(fileURLToPath(import.meta.url), { workerData: { path: o.toy, me: me + 1, of, seconds, lineup: o.lineup, difficulty: o.difficulty ?? 'hard' } });
      w.on('message', done); w.on('error', fail);
    })));
    const sum = (k) => parts.reduce((n, p) => n + p[k], 0), found = parts.flatMap((p) => p.found);
    console.log(`${o.toy}: ${sum('positions')} positions in ${((Date.now() - t0) / 1000).toFixed(0)} s, ${sum('clear')} with one move far better than all others where a habit goes wrong; THREE was asked about ${sum('asked')} and agreed on ${found.length}`);
    for (const m of DULL) { const list = found.filter((l) => l.mistake === m).sort((a, b) => b.score - a.score); console.log(`  ${m.padEnd(5)} ${list.length ? `${list.length} to choose from, the best ${list[0].score.toFixed(0)}` : `nothing in ${sum('positions')} positions: look longer (--seconds 90), or this toy does not punish the habit clearly`}`); }
    // What a person has worded stays, as long as it holds.
    const old = o.out && existsSync(o.out) ? JSON.parse(readFileSync(o.out, 'utf8')).filter((l) => l.words && faults(rules, l).length === 0) : [];
    const fresh = choose(found.filter((l) => !old.some((x) => x.mistake === l.mistake)));
    const lessons = ORDER.flatMap((m) => [...old, ...fresh].filter((l) => l.mistake === m));
    console.log(''); for (const l of lessons) console.log(tell(rules, l));
    if (o.show) for (const m of DULL) for (const l of found.filter((x) => x.mistake === m).sort((a, b) => b.score - a.score).slice(0, Number(o.show))) console.log(`ANOTHER, ${l.score.toFixed(0)}: ${tell(rules, l)}`);
    if (o.out) { writeFileSync(o.out, `[\n${lessons.map((l) => JSON.stringify(plain(l))).join(',\n')}\n]\n`); console.log(`${lessons.length} lessons in ${o.out}${old.length ? `, ${old.length} of them as they were` : ''}`); }
  }
}
