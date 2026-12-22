// node --test test.mjs: what a player could see go wrong in a refresher. It finds its lessons itself, on squares, on hexes and on the big made-up fight.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { far, gap, middle } from '../players/board.mjs';
import { dice } from '../players/minds.mjs';
import * as huge from '../players/tiny/huge.mjs';
import { make } from '../sample/rules.mjs';
import { act, answer, begin, choices, faults, hint, moves, playOut } from './lesson.mjs';
import { holds, lessonIn, wander } from './seek.mjs';

const written = (name) => JSON.parse(readFileSync(new URL(`found/${name}.json`, import.meta.url), 'utf8'));
const unworded = (f) => f.filter((x) => x !== 'nobody has written its words');

for (const [name, rules, fights] of [['squares', make('square'), 12], ['hexes', make('hex'), 12], ['the big fight', huge, 14]]) {
  test(`a position the finder takes on ${name} has one move that solves it, and the habit shows and loses`, () => {
    const found = [];
    for (let i = 1; i <= fights; i++) wander(rules, ['HIM', 'RUN', 'PARK'][i % 3], i, rules.LINEUPS[i % rules.LINEUPS.length].id, 'hard', (s) => { const l = lessonIn(rules, s); if (l) found.push(l); });
    assert.ok(found.length >= 2, `only ${found.length} found`);
    for (const l of found) {
      const solve = moves(rules, l.state).filter((a) => answer(rules, l, a.key).solved).map((a) => a.key);
      assert.deepEqual(solve, [l.line]);
      const seen = rules.see(l.state), at = (key) => { const p = playOut(rules, l.state, key, l.ends), v = rules.see(p.frames.at(-1).state); return { taken: p.after.at(-1).taken, near: Math.min(...v.foes.map((f) => gap(rules.GRID, v.me.cells, f.cells))), moved: far(middle(rules.GRID, seen.me.cells), middle(rules.GRID, v.me.cells)) }; };
      const right = at(l.line), whole = seen.me.hullMax;
      if (Object.keys(l.done).join() === 'taken') for (const a of moves(rules, l.state)) if (a.key !== l.line) assert.ok(playOut(rules, l.state, a.key, l.ends).lost || at(a.key).taken > right.taken + whole / 10, 'every other move costs visibly more, or loses her');
      for (const [who, key] of Object.entries(l.wrong)) {
        const its = at(key);
        if (who === 'HIDE') assert.ok(its.taken < right.taken, 'whoever hides is hit less');
        if (who === 'PARK') assert.ok(its.moved < right.moved, 'whoever parks moves less');
        if (who === 'RUN') assert.ok(its.near > right.near, 'whoever runs is farther away');
      }
    }
    const rnd = dice(1), l = found.find((x) => holds(rules, x, Object.keys(x.wrong)[0], rnd));
    assert.ok(l, 'THREE agrees with none of them');
  });
}

for (const [name, rules] of [['sample', make('square')], ['huge', huge]]) {
  test(`the refresher written for ${name} plays through: a wrong move comes back, the right one goes on`, () => {
    const lessons = written(name);
    assert.ok(lessons.length >= 4);
    let c = begin(lessons);
    for (const l of lessons) {
      assert.deepEqual(unworded(faults(rules, l)), []);
      assert.ok(choices(rules, l).length <= 5);
      const before = JSON.stringify(l.state);
      const others = choices(rules, l).map((a) => a.key).filter((k) => k !== l.line);
      for (const [i, key] of [l.wrong, ...others.filter((k) => k !== l.wrong)].slice(0, 2).entries()) {
        assert.equal(hint(c), false);
        c = act(rules, lessons, c, key); assert.equal(c.phase, 'plays'); assert.ok(c.frames.length >= 1);
        c = act(rules, lessons, c, 'shown'); assert.equal(c.phase, 'back');
        c = act(rules, lessons, c, 'shown'); assert.equal(c.phase, 'ask'); assert.equal(c.tried.length, i + 1);
        assert.equal(act(rules, lessons, c, key), c, 'the same wrong move again does nothing');
      }
      assert.equal(JSON.stringify(l.state), before);
      c = act(rules, lessons, c, hint(c) ? 'show' : l.line);
      c = act(rules, lessons, c, 'shown'); assert.equal(c.phase, 'solved');
      c = act(rules, lessons, c, 'next');
    }
    assert.equal(c.phase, 'over'); assert.equal(c.skipped, false);
  });
}

test('it can be skipped at every moment, and with no lessons there is nothing to skip', () => {
  const rules = make('square'), lessons = written('sample'), [l] = lessons;
  const ask = begin(lessons), plays = act(rules, lessons, ask, l.wrong), back = act(rules, lessons, plays, 'shown'), solved = act(rules, lessons, act(rules, lessons, ask, l.line), 'shown');
  assert.deepEqual([ask, plays, back, solved].map((c) => c.phase), ['ask', 'plays', 'back', 'solved']);
  for (const c of [ask, plays, back, solved]) { const o = act(rules, lessons, c, 'skip'); assert.equal(o.phase, 'over'); assert.equal(o.skipped, true); }
  assert.equal(begin([]).phase, 'over');
});

test('a lesson that no longer holds, or says too much, says so', () => {
  const rules = make('square'), [l] = written('sample');
  const still = { ...rules, step: (s) => ({ state: { ...s, turn: s.turn + 1 }, events: [] }) }; // a toy whose guns no longer do anything
  assert.deepEqual(faults(rules, { ...l, words: 'One two three four five six seven eight' }), []);
  assert.match(faults(rules, { ...l, words: 'One two three four five six seven eight nine' })[0], /more than 8/);
  assert.match(faults(still, l)[0], /no longer/);
  assert.match(faults(rules, { ...l, state: {} })[0], /no longer plays/);
});
