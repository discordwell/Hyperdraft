// A lesson, for any toy that gives what ../players asks: one position, one move, and then the board shows what comes of it.
//
//   { mistake: 'HIDE',              whose mistake it is about, see ../players
//     words: '',                    what stands over it: at most eight words, and a person writes them
//     state,                        the position, the toy's own plain state
//     ends: 2,                      turns that pass after the move, without another order
//     done: { sunk: 1, taken: 8 },  what counts as solved: at least so many sunk, at least so much `dealt`, at most so much `taken`
//     line: 'fire:port',            the move that solves it, and no other does
//     wrong: 'wheel:1',             what a player with that habit does instead
//     open: ['end', 'wheel:1', 'fire:port'] }   the few moves he chooses from; without it, all of them

export const WORDS = 8;

const TRIES = 2; // wrong moves before the lesson offers to show it

/** What two looks at the board say of the time between: what it cost her, what it cost them, and how many are gone. */
function between(a, b) {
  const left = new Map(b.foes.map((f) => [f.id, f.hull]));
  return {
    taken: a.me.hull - Math.max(0, b.me.hull),
    dealt: a.foes.reduce((n, f) => n + f.hull - Math.max(0, left.get(f.id) ?? 0), 0),
    sunk: a.foes.filter((f) => !((left.get(f.id) ?? 0) > 0)).length,
  };
}

/** The moves of a position: every key, 'end' for no order at all. Two keys that come to the same state are one move. */
export function moves(rules, state) {
  const seen = new Set();
  return rules.legal(state).filter((a) => {
    const s = a.key === 'end' ? '' : JSON.stringify(rules.step(state, a.key).state);
    return !seen.has(s) && seen.add(s);
  });
}

/** What he may do in a lesson, as the toy's legal() says it. */
export const choices = (rules, lesson) => rules.legal(lesson.state).filter((a) => !lesson.open || lesson.open.includes(a.key));

/** Plays a move out: `frames` for the page to show one after the other, [{ key, events, state }], and after each end what had come of it and the state then. */
export function playOut(rules, state, key, ends) {
  const frames = [], after = [], states = [], from = rules.see(state);
  let s = state;
  const press = (k) => { const r = rules.step(s, k); s = r.state; frames.push({ key: k, events: r.events, state: s }); };
  if (key !== 'end') press(key);
  for (let i = 0; i < ends; i++) {
    if (rules.over(s) === null) press('end');
    after.push(between(from, rules.see(s)));
    states.push(s);
  }
  return { frames, after, states, lost: rules.over(s) === 'lost' };
}

/** What a lesson asks for, from its own numbers. It stands under the words. */
export const asks = ({ sunk, dealt, taken }) => [sunk && `Destroy ${sunk === 1 ? 'one foe' : `${sunk} foes`}.`, dealt && `Do ${dealt} damage.`, taken !== undefined && (taken ? `Lose ${taken} hull at most.` : 'Lose no hull.')].filter(Boolean).join(' ');

export const meets = (done, got) => got.sunk >= (done.sunk ?? 0) && got.dealt >= (done.dealt ?? 0) && got.taken <= (done.taken ?? Infinity);

/** One answer to a lesson: { frames, got, solved }. */
export function answer(rules, lesson, key) {
  const { frames, after, lost } = playOut(rules, lesson.state, key, lesson.ends);
  const got = after.at(-1);
  return { frames, got, solved: !lost && meets(lesson.done, got) };
}

/** What is wrong with a lesson, in words; nothing when it still holds. A toy whose numbers changed asks this again. */
export function faults(rules, lesson) {
  const out = [];
  let solve;
  try { solve = choices(rules, lesson).filter((a) => answer(rules, lesson, a.key).solved).map((a) => a.key); } catch (e) { return [`it no longer plays: ${e.message}`]; }
  if (!solve.includes(lesson.line)) out.push(`${lesson.line} no longer solves it`);
  if (solve.some((k) => k !== lesson.line)) out.push(`${solve.filter((k) => k !== lesson.line).join(', ')} solves it as well`);
  if (!lesson.words) out.push('nobody has written its words');
  else if (lesson.words.trim().split(/\s+/).length > WORDS) out.push(`more than ${WORDS} words`);
  return out;
}

/**
 * The refresher: lessons one after the other. A plain state and one function, so that a page only draws it.
 *   phase 'ask'    his move: a key, or 'show' once he has been wrong twice
 *         'plays'  `frames` are being shown; then the page says 'shown'
 *         'back'   it was wrong: the page runs the frames backwards, then says 'shown'; the board is as it was, and the move is in `tried`
 *         'solved' any press goes on
 *         'over'   the last one is solved, or he pressed 'skip', which he can at every moment
 */
export const begin = (lessons) => ({ at: 0, phase: lessons.length ? 'ask' : 'over', tried: [], frames: [], got: null, solved: false, skipped: false });

export function act(rules, lessons, c, what) {
  if (c.phase === 'over') return c;
  if (what === 'skip') return { ...c, phase: 'over', frames: [], skipped: true };
  const lesson = lessons[c.at];
  if (c.phase === 'ask') {
    const key = what === 'show' && hint(c) ? lesson.line : what;
    if (c.tried.includes(key) || !choices(rules, lesson).some((a) => a.key === key)) return c;
    return { ...c, phase: 'plays', key, ...answer(rules, lesson, key) };
  }
  if (c.phase === 'plays' && what === 'shown') return { ...c, phase: c.solved ? 'solved' : 'back' };
  if (c.phase === 'back' && what === 'shown') return { ...c, phase: 'ask', frames: [], got: null, tried: [...c.tried, c.key] };
  if (c.phase === 'solved' && what !== 'shown') return c.at + 1 < lessons.length ? { ...begin(lessons), at: c.at + 1 } : { ...c, phase: 'over', frames: [] };
  return c;
}

/** Whether the lesson now offers to show its move. */
export const hint = (c) => c.phase === 'ask' && c.tried.length >= TRIES;
