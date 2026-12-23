// While a turn is only planned, the water plays it over softly, again and again, in the order END TURN will play it: what
// each of her fish throws, one after another as they will strike, then each of the hunt's strikes in its turn. A swell
// runs down each current; whoever it meets gives a little if it lives through it and is thrown if it dies; one that
// strikes twice is two; a kin that holds a fish and will strike is seen to go home first. So whose act it is, and what comes of it, is told by what moves
// (the owner, 2026-12-21: "I want to make the mechanic something that a human will infer, without text, simply from how
// the visual elements work"). It starts over whenever the plan changes. When each thing happens is all that is here; what
// happens is the board's, the engine's own answer.

import type { StrikeRef } from "../shape.tsx";
import { clashesTold } from "../strikes.ts";
import type { Board } from "./board.ts";
import { clamp } from "./measure.ts";

/** Seconds: a swell's way down a current, a kin's way home, between two strikes, all of one side's strikes at most, the rest before it all starts over. */
export const RUN = 0.62;
const HOME = 0.72;
const STEP = 0.5;
const ALL = 2.4;
const REST = 1.5;

type Run = { readonly fish: number; readonly at: number };
type Strike = { readonly ref: StrikeRef; readonly foe: number; readonly at: number; /** Its kin holds a fish, and goes home before it strikes. */ readonly home: boolean };
export type Score = { readonly runs: readonly Run[]; readonly strikes: readonly Strike[]; readonly total: number };

/** What of the plan a rehearsal is of: where this changes, it starts over. */
export const planKey = (b: Board): string => [b.key, b.turn, ...b.fish.map((f) => `${f.id}${f.order.kind}${f.order.guards ?? ""}${f.dies ?? ""}`), ...b.kin.map((k) => `${k.uid}${k.holds?.fish ?? ""}`), ...b.lanes.map((l) => `${l.ref}${l.comes ? l.reaches : "-"}`)].join();

export function scoreOf(b: Board): Score {
  // Her strikes as the engine tells them: one that strikes twice runs twice.
  const hers = b.outcome === null ? [] : clashesTold(b.outcome.told, b.outcome.hunt).filter((c) => b.fish.some((f) => f.id === c.fish));
  const runs = hers.map((c, i): Run => ({ fish: c.fish, at: i * Math.min(STEP, ALL / hers.length) }));
  const turn = b.outcome?.after.hunt.map((h) => h.ref) ?? [];
  const nth = (ref: StrikeRef): number => (turn.includes(ref) ? turn.indexOf(ref) : turn.length);
  const lanes = b.lanes.filter((l) => l.comes && !l.hidden).sort((a, z) => nth(a.ref) - nth(z.ref));
  // One that has had all it takes in a turn jets off after that strike, and is watched as it goes (sparks.ts).
  const jets = b.hunter?.own?.word === "jets" && b.hunter.own.will >= 1;
  let t = runs.length > 0 ? runs.at(-1)!.at + RUN + (jets ? 1.5 : 0.45) : 0;
  const strikes: Strike[] = [];
  for (const l of lanes) {
    const home = b.kin.some((k) => k.uid === l.foe && k.holds !== null);
    if (home) t += HOME * 0.6;
    strikes.push({ ref: l.ref, foe: l.foe, at: t, home });
    t += Math.min(STEP, ALL / lanes.length);
  }
  return { runs, strikes, total: t + RUN + REST };
}

/** How far a swell let go at `at` has come, 0 to 1; it gathers way. Null: it is not on its way. */
function come(t: number, at: number): number | null {
  const u = (t - at) / RUN;
  return u <= 0 || u >= 1 ? null : u ** 1.35;
}

/** Where each swell is at `t` in the rehearsal, 0 to 1 of its current: a strike's, and a fish's. */
export const swellsOf = (s: Score, ref: StrikeRef, t: number): readonly number[] => {
  const x = s.strikes.find((q) => q.ref === ref);
  const u = x === undefined ? null : come(t, x.at);
  return u === null ? [] : [u];
};
export const runOf = (s: Score, fish: number, t: number): readonly number[] => s.runs.flatMap((x) => (x.fish === fish ? (come(t, x.at) ?? []) : []));

/** How far home the kin of a strike is, that has held a fish: 0 still there, 1 home. Null where it has not set out, or never held one. */
export const homeward = (s: Score, foe: number, t: number): number | null => {
  const x = s.strikes.find((q) => q.foe === foe && q.home);
  if (x === undefined) return null;
  const u = (t - x.at + HOME) / HOME;
  return u <= 0 || u >= 1.25 ? null : clamp(u);
};

/** What a swell comes to: a fish's own run at its end, or a strike at `u` of its lane, `u` where a guard stands or 1 for Maren. */
export type Meet = { readonly kind: "run"; readonly fish: number } | { readonly kind: "strike"; readonly ref: StrikeRef };

/** Whoever is met between two moments of the rehearsal. `stop`: how much of its lane a strike runs before it is met. */
export function metIn(s: Score, from: number, to: number, stop: (ref: StrikeRef) => number): readonly Meet[] {
  const out: Meet[] = [];
  const passed = (at: number, u: number): boolean => {
    const when = at + RUN * clamp(u, 0.05, 1) ** (1 / 1.35);
    return when > from && when <= to;
  };
  for (const r of s.runs) if (passed(r.at, 1)) out.push({ kind: "run", fish: r.fish });
  for (const x of s.strikes) if (passed(x.at, stop(x.ref))) out.push({ kind: "strike", ref: x.ref });
  return out;
}
