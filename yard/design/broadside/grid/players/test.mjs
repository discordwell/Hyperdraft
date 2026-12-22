// node test.mjs, about half a minute: does the table tell a fight that asks for looking ahead from one that hiding wins?
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sideOf, steps } from './board.mjs';
import { fightOut } from './fight.mjs';
import { PLAYERS } from './minds.mjs';
import { promises } from './promises.mjs';
import * as tiny from './tiny/rules.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const told = (toy, n) => new Promise((good, bad) => {
  const file = join(tmpdir(), `players-${process.pid}-${n}.json`);
  execFile(process.execPath, [join(here, 'table.mjs'), join(here, toy), '--seeds', '12', '--seconds', '90', '--workers', '3', '--json', file], (e) => { if (e) return bad(e); const d = JSON.parse(readFileSync(file, 'utf8')); rmSync(file); good(d); });
});

const [fair, hiding] = await Promise.all([told('tiny/rules.mjs', 1), told('tiny/hide.mjs', 2)]);
const says = (d, who) => d.say.find((l) => l.includes(`${who} wins`) || l.includes(`${who}, who`)).trim().split(' ')[0];
assert.ok(fair.wins.THREE > 0.8, 'looking ahead wins the fair fight');
for (const who of ['HIDE', 'TAIL', 'PARK', 'RUN', 'NOW']) assert.equal(says(fair, who), 'good', `${who} loses the fair fight`);
assert.ok(hiding.wins.HIDE > 0.8, 'hiding wins the bad one');
for (const who of ['HIDE', 'NOW']) assert.equal(says(hiding, who), 'LOOK', `the table says that ${who} wins the bad one`);

// Everybody shoots when there is something to hit: a dull player that forgets its guns would make any toy look good.
for (const who of PLAYERS) assert.ok([1, 2, 3].some((seed) => fightOut(tiny, who, seed, 'mixed', 'hard').sides > 0), `${who} fires its guns`);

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
console.log(`good. The fair fight: ${JSON.stringify(fair.wins)}\n      The bad one:    ${JSON.stringify(hiding.wins)}`);
