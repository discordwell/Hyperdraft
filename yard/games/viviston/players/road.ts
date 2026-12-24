// How the test player picks its way: it has the whole chart before it, knows how many days each way takes, what lights
// are left and how much blood it has, and plans the stops it can afford before the boss. It plans again at every stop.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { book } from "../content/index.ts";
import { freeRacks, healOf } from "../rules/reckon.ts";
import { harderAt } from "../rules/siege.ts";
import type { Rank, RunState, StopKind } from "../rules/types.ts";
import type { Habits } from "./captain.ts";

/**
 * What fights did to this very player, by rank and act: `takes`, the blood a won one took; `tail`, how much blood she
 * needs to live through one (she is lost with a chance of e to the minus blood over tail); `harder`, how far the siege
 * had come by then. `players/run.ts --learn 1` writes it anew from the runs it played: do so when the foes have changed.
 */
export type Learnt = { readonly takes: Readonly<Record<Rank, readonly number[]>>; readonly tail: Readonly<Record<Rank, readonly number[]>>; readonly harder: readonly number[] };
export const LEARNT = fileURLToPath(new URL("learnt.json", import.meta.url));
export const KNOWN = JSON.parse(readFileSync(LEARNT, "utf8")) as Learnt;
/** What each step of the siege adds to a fight of a rank. */
const TIGHTER: Readonly<Record<Rank, number>> = { fight: 2, hard: 3, boss: 5 };
/** What a stop is worth, in points of blood, before what it takes. */
const GIVES: Readonly<Record<StopKind, number>> = { gate: 0, fight: 20, hard: 50, port: 30, quiet: 8, lifeboat: 42, graveyard: 32, signal: 14, boss: 0 };
/** What it is worth to meet somebody who has come back, wherever they stand: the best choice there, on average over 300 runs (measured 2026-12-24). */
const BACK = 16;
/** What being lost is worth, and coming to the boss with blood to spare. */
const LOST = -300;
/** Plans looked at side by side. */
const WIDE = 50;

const lives = (blood: number, tail: number): number => 1 - Math.exp(-blood / Math.max(1, tail));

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
  const full = freeRacks(s) <= 0;
  const back = new Set(s.returns.map((r) => index.get(r.stop)));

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
      const usual = KNOWN.takes[kind][s.act - 1] as number;
      const takes = Math.max(1, usual + TIGHTER[kind] * (harderAt(s.lights - days) - (KNOWN.harder[s.act - 1] as number))) * hard;
      const lived = lives(blood, ((KNOWN.tail[kind][s.act - 1] as number) * takes) / Math.max(1, usual));
      worth += alive * (1 - lived) * LOST;
      alive *= lived;
      blood = Math.max(1, blood - takes);
      // What is left after the boss is half of what is missing better in the next act.
      if (kind === "boss") worth += alive * blood * 0.4;
    }
    const share = kind === "port" ? rich : full && (kind === "fight" || kind === "graveyard") ? 0.5 : 1;
    worth += alive * GIVES[kind] * share * (kind === "quiet" ? 1 : 0.4 + 0.6 * ahead) + (back.has(i) ? p.alive * BACK : 0);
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
