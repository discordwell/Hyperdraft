import re,io
p='beat.ts'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
r("""import { isPart, other, type Clankers, type Robot } from './types';
""","""import { isShot } from './strike';
import { isPart, other, type Clankers, type Robot } from './types';
""")
r("""  /** One of several blows in a row on the same workshop: the how manieth, and of how many. */
  volley?: { nth: number; of: number };
""","""  /** One of several blows in a row on the same workshop: the how manieth, of how many, and who strikes after it. */
  volley?: { nth: number; of: number; next: string[] };
""")
r("""  return { winds: winds + more, hits: hits + more, gives: gives + more + holds, arrives: arrives + more + holds, ends: Math.max(ms, 700) };
}
""","""  return { winds: winds + more, hits: hits + more, gives: gives + more + holds, arrives: arrives + more + holds, ends: Math.max(ms, 700) };
}
/** Over the line and up to the other workshop is far for one that goes by hand: it is given the time to be seen on its way. */
const farther = (c: Clock): Clock => {
  const more = c.ends * 0.14;
  return { ...c, hits: c.hits + more, gives: c.gives + more, arrives: c.arrives + more };
};
""")
r("""  const clock = b.volley ? volleyed(clockOf(ms), b.volley, ms) : clockOf(ms);
""","""  const plain = b.volley ? volleyed(clockOf(ms), b.volley, ms) : clockOf(ms), walks = b.kind === 'blow' && !!b.source && sideOf(board, b.source) !== null && !isShot(styleOf(board, b.source));
  const clock = walks && (!b.volley || ownClock(b.volley)) ? farther(plain) : plain;
""")
r("""const name = (board: Clankers, id: string | undefined): string => {
""","""/** The first of a row sets out as its blow begins, and so does the last, which is waited for; the others are on their way before. */
const ownClock = ({ nth, of }: Pick<NonNullable<Blow['volley']>, 'nth' | 'of'>): boolean => nth === 0 || nth === of - 1;
/** How long one of a row is seen to come before it strikes, in ms at the usual pace. */
const COMES = 470;
/** One of a row that sets out while others still strike: when, in ms from the beginning of the beat on the screen, and how long before its own beat begins. */
export interface SetsOut { id: string; nth: number; wait: number; lead: number }
/** Who of a row sets out during this beat, which has `ms`; each of them does so in one beat only. `quick`: 1 at the usual pace, less on a faster one. */
export function setsOut({ volley }: Blow, ms: number, quick = 1): SetsOut[] {
  if (!volley) return [];
  const { nth, of, next } = volley, real = ms / volleyOf(nth, of);
  let begins = ms;
  return next.flatMap((id, i) => {
    const its = nth + 1 + i, takes = volleyOf(its, of) * real, wait = begins - Math.max(0, COMES * quick - clockOf(takes).hits), lead = begins - Math.max(0, wait);
    begins += takes;
    return ownClock({ nth: its, of }) || wait >= ms || (wait < 0 && nth > 0) ? [] : [{ id, nth: its, wait: Math.max(0, wait), lead }];
  });
}

const name = (board: Clankers, id: string | undefined): string => {
""")
r("""      const volley = row.length > 2 && at >= 0 ? { nth: at, of: falls_ < 0 ? row.length : falls_ + 1 } : undefined;
""","""      const of = falls_ < 0 ? row.length : falls_ + 1, volley = row.length > 2 && at >= 0 ? { nth: at, of, next: row.slice(at + 1, of).map((x) => x.by!) } : undefined;
""")
open(p,'w').write(s)
