// How the test player picks its way: it has the whole chart before it, knows how many days each way takes, what lights
// are left and how much blood it has, and plans the stops it can afford before the boss. It plans again at every stop.

import { book } from "../content/index.ts";
import { healOf, roomOf } from "../rules/reckon.ts";
import { harderAt } from "../rules/siege.ts";
import type { Rank, RunState, StopKind } from "../rules/types.ts";
import type { Habits } from "./captain.ts";

/** What a fight takes from her blood, by act: measured with this very player (`players/run.ts` prints it), so change it when the fight changes. */
export const TAKES: Readonly<Record<Rank, readonly number[]>> = { fight: [7, 8, 14], hard: [12, 14, 20], boss: [22, 29, 45] };
/** What each step of the siege adds to that, for a fight of a rank. */
const TIGHTER: Readonly<Record<Rank, number>> = { fight: 3, hard: 4, boss: 5 };
/** What a stop is worth, in points of blood, before what it takes. */
const GIVES: Readonly<Record<StopKind, number>> = { gate: 0, fight: 20, hard: 50, port: 30, quiet: 8, lifeboat: 42, graveyard: 32, signal: 14, boss: 0 };
/** What being lost is worth, and coming to the boss with blood to spare. */
const LOST = -300;
/** Plans looked at side by side. */
const WIDE = 50;

/** How likely she lives through something that usually takes `takes`. */
const lives = (blood: number, takes: number): number => 1 / (1 + Math.exp(-(blood - takes * 1.35) / Math.max(2, takes * 0.22)));

type Plan = { readonly at: number; readonly been: number; readonly blood: number; readonly days: number; readonly alive: number; readonly worth: number; readonly stops: readonly number[]; readonly done: boolean };

/** The stops she means to make, the boss last, and what she reckons it comes to. `hard`: how much harder than usual her fights have been. */
export function plan(s: RunState, h: Habits, hard = 1): { readonly stops: readonly string[]; readonly days: number; readonly alive: number } {
  const { stops } = s.chart;
  const n = stops.length;
  const index = new Map(stops.map((x, i) => [x.id, i]));
  const lanes = stops.map((x) => x.lanes.map((l) => [index.get(l.to) as number, l.days] as const));
  const ahead = (4 - s.act) / 3;
  const heal = healOf(book, s);
  const rich = Math.min(1.4, 0.3 + s.containers / 8);
  const full = roomOf(s).parts <= 0;

  /** Days to every stop over open water; a stop that is not open ends the way. */
  const sail = (at: number, been: number): number[] => {
    const days = new Array<number>(n).fill(99);
    const done = new Array<boolean>(n).fill(false);
    days[at] = 0;
    for (;;) {
      let i = -1;
      for (let k = 0; k < n; k++) if (!done[k] && (days[k] as number) < 99 && (i < 0 || (days[k] as number) < (days[i] as number))) i = k;
      if (i < 0) return days;
      done[i] = true;
      if (!(been & (1 << i))) continue;
      for (const [to, d] of lanes[i] as (typeof lanes)[number]) if ((days[i] as number) + d < (days[to] as number)) days[to] = (days[i] as number) + d;
    }
  };

  const visit = (p: Plan, i: number, sailed: number): Plan => {
    const { kind } = stops[i] as { kind: StopKind };
    const dark = Math.max(0, p.days + sailed - s.lights) - Math.max(0, p.days - s.lights);
    let blood = Math.max(1, p.blood - dark * book.numbers.dark);
    let days = p.days + sailed;
    let alive = p.alive;
    let worth = p.worth;
    if (kind === "fight" || kind === "hard" || kind === "boss") {
      const takes = ((TAKES[kind][s.act - 1] as number) + TIGHTER[kind] * harderAt(s.lights - days)) * hard;
      const lived = lives(blood, takes);
      worth += alive * (1 - lived) * LOST;
      alive *= lived;
      blood = Math.max(1, blood - takes);
      // What is left after the boss is half of what is missing better in the next act.
      if (kind === "boss") worth += alive * blood * 0.4;
    }
    const share = kind === "port" ? rich : full && (kind === "fight" || kind === "graveyard") ? 0.5 : 1;
    worth += alive * GIVES[kind] * share * (kind === "quiet" ? 1 : 0.4 + 0.6 * ahead);
    if (kind === "quiet") {
      const back = Math.min(heal, s.bloodMax - blood);
      blood += back;
      worth += alive * back * 0.3;
      days += 1;
    }
    // A day costs a light while there is one, and blood after that, which is worth a little in itself.
    const lit = Math.min(days, s.lights) - Math.min(p.days, s.lights);
    worth -= alive * (lit * h.day + (days - p.days - lit) * book.numbers.dark * 0.5);
    return { at: i, been: p.been | (1 << i), blood, days, alive, worth, stops: [...p.stops, i], done: kind === "boss" };
  };

  let open: Plan[] = [{ at: index.get(s.at) as number, been: s.been.reduce((m, id) => m | (1 << (index.get(id) as number)), 0), blood: s.blood, days: 0, alive: 1, worth: 0, stops: [], done: false }];
  let best: Plan | null = null;
  while (open.length > 0) {
    const next = new Map<string, Plan>();
    for (const p of open) {
      const days = sail(p.at, p.been);
      for (let i = 0; i < n; i++) {
        if (p.been & (1 << i) || days[i] === 99) continue;
        const q = visit(p, i, days[i] as number);
        if (q.done) {
          if (!best || q.worth > best.worth) best = q;
          continue;
        }
        const key = `${i}/${q.been}`;
        const had = next.get(key);
        if (!had || q.worth > had.worth) next.set(key, q);
      }
    }
    open = [...next.values()].sort((a, b) => b.worth - a.worth).slice(0, WIDE);
  }
  const p = best as unknown as Plan;
  return { stops: p.stops.map((i) => (stops[i] as { id: string }).id), days: p.days, alive: p.alive };
}
