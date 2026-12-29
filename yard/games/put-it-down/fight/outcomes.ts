// What a pull to each rung would do, worked out before anything is held: the ladders say it, rung by rung (board.tsx `Ladder`, ../client/rungs.tsx).
// One had to pull an end to each of its rungs in turn, hold it there, and compare them from memory (12-24).

import { type Body, ENDS, type Fight, type Shown, TOP, isThing, lit, signOf, slope, steep } from "./beam.ts";
import { asThrown, door } from "./door.ts";
import { slidesAt } from "./means.ts";

/** What it takes off all of them together, and how many go home by it. By the lift only weight counts: `fills`, so many of its squares are lit then, of so many, or it is so much too full. */
export type Outcome = { readonly off: number; readonly home: number; readonly fills?: readonly [number, number]; /** So many sleepers wake by it and are cross, which is not in `off`. */ readonly wakes?: number };
/** Who does not slide, and what is in his way. */
export type Stuck = { readonly uid: string; readonly by: Body };
/** `at`: by the end and the rung, "0=3", those that do anything. `blocked`: who would slide that way at some rung and at every one of them is in somebody's way, or in that of a crate. */
export type Outcomes = { readonly at: ReadonlyMap<string, Outcome>; readonly blocked: readonly Stuck[] };

/** To his end, or to hers. */
const way = (f: Fight): -1 | 1 => (slope(f) > 0 ? -1 : 1);
/** Who is steep enough for himself to slide. */
const slips = (f: Fight, now: Fight): readonly Body[] => ((steep) => f.who.filter((w) => ((s) => s !== null && !s.hops && steep >= s.at && steep <= s.to)(slidesAt(f, w))))(steep(now));
/** Whoever stays on a slope that is steep enough for him: the widow stood behind the boy, who jumps the first throw, her dots were lit, and nothing said why she stayed (a stranger, 12-24). */
export function stuckIn(f: Fight, now: Fight): readonly Stuck[] {
  if (steep(now) === 0) return [];
  return slips(f, now).flatMap((w) => {
    const is = now.who.find((x) => x.uid === w.uid), by = now.who.find((x) => x.place >= 0 && x.place === w.place + way(now));
    return is === undefined || is.place !== w.place || is.want !== w.want || by === undefined ? [] : [{ uid: w.uid, by }];
  });
}

export function outcomesOf(f: Fight): Outcomes {
  const at = new Map<string, Outcome>(), would = new Map<string, { n: number; stuck: Stuck[] }>();
  for (const e of ENDS) for (let h = 0; h <= TOP; h++) {
    const act = door.read(f, `lift:${e}=${h}`);
    if (act === null) continue;
    const done = door.step(f, act), then = asThrown(done), people = f.who.filter((w) => !isThing(w)), left = people.map((w) => then.who.find((x) => x.uid === w.uid)?.want ?? 0);
    const cross = (done.events as readonly Shown[]).flatMap(({ ev }) => (ev?.t === "wakes" ? Object.values(ev.more) : []));
    const off = people.reduce((n, w, i) => n + w.want - left[i]!, 0) + cross.reduce((n, x) => n + x, 0);
    if (f.lift !== null) {
      const of = signOf(f), now = then.lift?.gone === f.lift.gone && f.lift.here ? lit(then) : of;
      // Also where it takes somebody out of the sum: a rung that sent home whom the lift needed stood there bare.
      if (f.lift.here && (now !== lit(f) || (e === 1 && off !== 0))) at.set(`${e}=${h}`, { off: 0, home: 0, fills: [now, of] });
    } else if (off !== 0) at.set(`${e}=${h}`, { off, home: left.filter((n) => n === 0).length, ...(cross.length > 0 && { wakes: cross.length }) });
    // By the lift one asks who falls into it: "the boy is in his way" said of a slide to the other end was read as that he stays out.
    if (steep(then) === 0 || (f.lift !== null && way(then) < 0)) continue;
    const stuck = stuckIn(f, then);
    for (const w of slips(f, then)) {
      const it = would.get(`${w.uid} ${way(then)}`) ?? { n: 0, stuck: [] };
      would.set(`${w.uid} ${way(then)}`, { n: it.n + 1, stuck: [...it.stuck, ...stuck.filter((s) => s.uid === w.uid)] });
    }
  }
  return { at, blocked: [...would.values()].flatMap(({ n, stuck }) => (stuck.length === n ? stuck.slice(0, 1) : [])) };
}
