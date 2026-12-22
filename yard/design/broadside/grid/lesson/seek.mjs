// What makes a position a lesson. No files and no clock in here; find.mjs runs it.

import { LONG } from '../players/fight.mjs';
import { middle } from '../players/board.mjs';
import { DULL, SIGN, best, dice, judge, plan, take } from '../players/minds.mjs';
import { meets, moves, playOut } from './lesson.mjs';

const FAR = 15; // hundredths by which the one move is better than every other
const ENDS = 3; // turns within which it shows
const MOST = 6; // foes and small ships on the board, at most
const WHOLE = 0.4; // of her hull is still there: a lesson is about where to be, not about her last breath
const DEALS = 8; // times the hidden things are dealt again

/** What came of a move, in hundredths: of what is afloat for what it did to them, of her whole hull for what it cost her. */
function gain(seen, got) {
  const theirs = seen.foes.reduce((n, f) => n + f.hullMax, 0);
  return (100 * got.dealt) / theirs + (20 * got.sunk) / seen.foes.length - (100 * got.taken) / seen.me.hullMax;
}

/** The fewest words for what only this one did: one thing if one is enough, else two. */
function told(mine, others) {
  const say = [{ sunk: mine.sunk }, { taken: mine.taken }, { dealt: mine.dealt }, { sunk: mine.sunk, taken: mine.taken }, { dealt: mine.dealt, taken: mine.taken }];
  for (const d of say) {
    if (d.sunk === 0 || d.dealt === 0 || others.some((o) => !o.lost && meets(d, o.got))) continue;
    // Half-way to the next best, so that it is no hair's breadth.
    if (d.taken !== undefined) d.taken = Math.floor((d.taken + Math.min(...others.filter((o) => meets({ ...d, taken: Infinity }, o.got)).map((o) => o.got.taken), d.taken + 6)) / 2 - 0.01);
    if (d.dealt !== undefined) d.dealt = Math.ceil((d.dealt + Math.max(0, ...others.filter((o) => meets({ ...d, dealt: 0 }, o.got)).map((o) => o.got.dealt))) / 2 + 0.01);
    if (d.taken !== undefined) d.taken = Math.max(d.taken, mine.taken);
    if (d.dealt !== undefined) d.dealt = Math.min(d.dealt, mine.dealt);
    return d;
  }
  return null;
}

/** How much more of what it is named for a habit has to have than the right move, so that it shows: hull in a hundred, cells, cells, cells. */
const SHOWS = { HIDE: 5, TAIL: 2, PARK: 1, RUN: 2 };

/**
 * The one move a dull player would make here, or null when it does not show why it made it. Its habit has to get what it is after,
 * more or less the most of it that any move gets, on the board and by the end of the lesson, and lose all the same. NOW is after a move that would be right if it happened at once.
 */
export function habit(rules, who, state, played, right, ends) {
  const from = who === 'NOW' ? rules.now(state) : state, open = new Set(rules.legal(from).map((a) => a.key));
  const weigh = judge(rules, who, from), then = (key) => (key === 'end' ? from : rules.step(from, key).state);
  const its = best(played.filter((p) => open.has(p.key)), (p) => weigh(then(p.key)));
  if (!its || its.key === right.key || (who === 'PARK' && !right.helm)) return null;
  if (who === 'NOW') return its.helm && gain(rules.see(state), playOut(rules, from, its.key, ends).after.at(-1)) >= gain(rules.see(state), right.after[ends - 1]) ? its.key : null;
  const start = middle(rules.GRID, rules.see(state).me.cells), whole = rules.see(state).me.hullMax;
  const sign = (p) => SIGN[who](rules.GRID, { start, taken: (100 * p.after[ends - 1].taken) / whole, seen: rules.see(p.states[ends - 1]) });
  const most = Math.max(...played.map(sign)), has = sign(its);
  return has >= sign(right) + SHOWS[who] && has >= most - SHOWS[who] / 2 ? its.key : null;
}

/** The lesson in a position, or null: { ends, done, line, clear, seen, wrong: { HIDE: key, ... } }. `clear` is by how much it beats the next best. */
export function lessonIn(rules, state) {
  const seen = rules.see(state);
  const pieces = seen.foes.length + (seen.small?.length ?? 0);
  if (pieces > MOST || seen.foes.length === 0 || seen.me.hull < WHOLE * seen.me.hullMax) return null;
  const list = moves(rules, state);
  if (list.length < 3) return null;
  const played = list.map((a) => ({ key: a.key, helm: a.kind === 'helm', ...playOut(rules, state, a.key, ENDS) }));
  const at = (i) => played.map((p) => ({ key: p.key, lost: p.lost, got: p.after[i], v: gain(seen, p.after[i]) })).sort((a, b) => b.v - a.v);
  const last = at(ENDS - 1);
  if (last[0].lost || last[0].v - last[1].v < FAR) return null;
  for (let i = 0; i < ENDS; i++) {
    const row = at(i);
    if (row[0].key !== last[0].key || row[0].v - row[1].v < FAR) continue;
    const done = told(row[0].got, row.slice(1));
    if (!done) continue;
    const wrong = {}, right = played.find((p) => p.key === row[0].key);
    for (const who of DULL) { const k = habit(rules, who, state, played, right, i + 1); if (k) wrong[who] = k; }
    if (Object.keys(wrong).length === 0) continue;
    return { state, ends: i + 1, done, line: row[0].key, helm: right.helm, clear: row[0].v - row[1].v, wrong, ranked: row.map((r) => r.key), pieces };
  }
  return null;
}

/** How well a position teaches: how clear it is, how many go wrong in it, how little there is to look at; and an order to the helm is about where to be. */
export function teaches(rules, l) {
  const under = (rules.see(l.state).me.orders ?? []).length;
  return Math.min(50, l.clear) + 5 * Object.keys(l.wrong).length - 5 * l.pieces - 6 * under - 3 * l.ends + (Object.keys(l.done).length === 1 ? 8 : 0) + (l.helm ? 12 : 0);
}

/** Whether it is no accident: the move solves it however the hidden things lie, the habit does not, and whoever looks three turns ahead makes that move. */
export function holds(rules, l, who, rnd) {
  const theirs = rules.see(l.state).foes.reduce((n, f) => n + f.hull, 0);
  for (let i = 1; rules.guess && i <= DEALS; i++) {
    const s = rules.guess(l.state, i);
    const does = (key) => { const p = playOut(rules, s, key, l.ends); return !p.lost && meets(l.done, p.after.at(-1)); };
    if (!does(l.line) || does(l.wrong[who])) return false;
  }
  const { keys } = plan(rules, 'THREE', l.state, { theirs, rnd });
  return l.line === 'end' ? keys.length === 0 : keys.includes(l.line);
}

/** One fight, for its positions: `each` is called with the state at the beginning of every turn. */
export function wander(rules, who, seed, lineup, difficulty, each) {
  const rnd = dice(seed * 77 + 5);
  let s = rules.start(seed, lineup, difficulty);
  const theirs = rules.see(s).foes.reduce((n, f) => n + f.hull, 0), had = {};
  for (let t = 0; t < LONG && rules.over(s) === null; t++) {
    for (let key; (key = take(rules, s, had)); ) s = rules.step(s, key).state;
    if (each(s) === false) return;
    for (const key of [...plan(rules, who, s, { theirs, rnd }).keys, 'end']) if (rules.over(s) === null && rules.legal(s).some((a) => a.key === key)) s = rules.step(s, key).state;
  }
}
