// node test.mjs, about half a minute: does the table tell a fight that asks for looking ahead from those that hiding wins,
// and does every dull player do what its name says?
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { far, gap, middle, sideOf, steps } from './board.mjs';
import { fightOut } from './fight.mjs';
import { PLAYERS } from './minds.mjs';
import { promises } from './promises.mjs';
import * as tiny from './tiny/rules.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const told = (toy, n, seeds, workers) => new Promise((good, bad) => {
  const file = join(tmpdir(), `players-${process.pid}-${n}.json`);
  execFile(process.execPath, [join(here, 'table.mjs'), join(here, toy), '--seeds', String(seeds), '--seconds', '90', '--workers', String(workers), '--json', file], (e) => { if (e) return bad(e); const d = JSON.parse(readFileSync(file, 'utf8')); rmSync(file); good(d); });
});

const [fair, small, hiding] = await Promise.all([told('tiny/huge.mjs', 1, 8, 4), told('tiny/rules.mjs', 2, 6, 1), told('tiny/hide.mjs', 3, 6, 1)]);
const says = (d, who) => d.say.find((l) => l.includes(`${who} wins`) || l.includes(`${who}, who`)).trim().split(' ')[0];
for (const who of ['HIM', 'HIDE', 'TAIL', 'PARK', 'RUN', 'NOW']) assert.ok(fair.wins.THREE > fair.wins[who] + 0.1, `looking ahead wins the big fight more often than ${who}: ${JSON.stringify(fair.wins)}`);
for (const who of ['TAIL', 'PARK', 'RUN', 'NOW']) assert.equal(says(fair, who), 'good', `${who} loses the big fight`);
for (const who of ['HIDE', 'NOW']) assert.equal(says(hiding, who), 'LOOK', `the table says that ${who} wins the bad one`);
assert.equal(says(small, 'HIDE'), 'LOOK', 'the table says that HIDE wins the small one');

// Everybody shoots when there is something to hit: a dull player that forgets its guns would make any toy look good.
for (const who of PLAYERS) assert.ok([1, 2, 3].some((seed) => fightOut(tiny, who, seed, 'mixed', 'hard').sides > 0), `${who} fires its guns`);

// What a turn does to each: HIDE is hit least, PARK moves least, RUN keeps farthest away.
const turns = Object.fromEntries(['HIDE', 'TAIL', 'PARK', 'RUN'].map((who) => {
  const sum = { hit: 0, moved: 0, away: 0 };
  let n = 0;
  for (let seed = 1; seed <= 8; seed++) for (const l of tiny.LINEUPS) fightOut(tiny, who, seed, l.id, 'hard', ({ before, after }) => {
    const a = tiny.see(before), z = tiny.see(after);
    if (z.foes.length === 0) return;
    n++;
    sum.hit += a.me.hull - z.me.hull;
    sum.moved += far(middle('square', a.me.cells), middle('square', z.me.cells));
    sum.away += Math.min(...z.foes.map((f) => gap('square', z.me.cells, f.cells)));
  });
  return [who, Object.fromEntries(Object.entries(sum).map(([k, v]) => [k, v / n]))];
}));
const first = (k, way) => Object.keys(turns).sort((a, b) => way * (turns[a][k] - turns[b][k]))[0];
assert.deepEqual([first('hit', 1), first('moved', 1), first('away', -1)], ['HIDE', 'PARK', 'RUN'], JSON.stringify(turns));

// The interface: the tiny fight keeps it, and each way to break it is named.
assert.deepEqual(promises(tiny, 'hard').bad, []);
const broken = (over) => promises({ ...tiny, ...over }, 'hard').bad.join(' | ');
assert.match(broken({ step: (s, k) => { s.turn += 0; const r = tiny.step(s, k); s.turn = r.state.turn; return r; } }), /changes the state/);
assert.match(broken({ step: (s, k) => { const r = tiny.step(s, k); r.state.log = [...(s.log ?? []), JSON.stringify(s.me)]; return r; } }), /a log in it/);
assert.match(broken({ legal: (s) => tiny.legal(s).filter((a) => a.kind !== 'end' || s.turn < 3) }), /'end' is not always/);
assert.match(broken({ guess: (s) => ({ ...s, me: { ...s.me, hull: 1 } }) }), /guess changes/);

// Hexes: the six neighbours are one step away, and a quarter ahead is one neighbour, not two.
const ring = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
for (const c of ring) assert.equal(steps('hex', [0, 0], c), 1);
const flat = (c) => [c[0] + c[1] / 2, (c[1] * Math.sqrt(3)) / 2];
assert.deepEqual(ring.map((c) => sideOf('hex', { cells: [[0, 0]], facing: [0, 1] }, flat(c))), ['abeam', 'ahead', 'abeam', 'abeam', 'astern', 'abeam']);
for (const [name, d] of Object.entries({ 'the big fight': fair, 'the small one': small, 'the bad one': hiding })) console.log(`${name.padEnd(16)}${Object.entries(d.wins).map(([w, x]) => `${w} ${Math.round(100 * x)}`).join('  ')}`);
console.log('good');
