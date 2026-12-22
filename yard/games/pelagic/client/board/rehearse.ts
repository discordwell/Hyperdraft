// While a turn is only planned, the water plays it over softly, again and again, in the order END TURN will play it: what
// her fish throw at the hunter, then each of the hunt's strikes in its turn. A swell runs down each current; whoever it
// meets gives a little if it lives through it and is thrown if it dies; a strike that hits twice is two swells; a kin that
// holds a fish and will strike is seen to go home first. So whose act it is, and what comes of it, is told by what moves
// (the owner, 2026-12-21: "I want to make the mechanic something that a human will infer, without text, simply from how
// the visual elements work"). It starts over whenever the plan changes. When each thing happens is all that is here; what
// happens is the board's, the engine's own answer.

import type { StrikeRef } from "../shape.tsx";
import type { Board } from "./board.ts";
import { clamp } from "./measure.ts";

/** Seconds: a swell's way down a current, between two hits of one strike, a kin's way home, between two strikes, the rest before it all starts over. */
const RUN = 0.62;
const HIT = 0.24;
const HOME = 0.72;
const STEP = 0.5;
const REST = 1.5;

type Run = { readonly fish: number; readonly at: number };
type Strike = { readonly ref: StrikeRef; readonly foe: number; readonly hits: number; readonly at: number; /** Its kin holds a fish, and goes home before it strikes. */ readonly home: boolean };
export type Score = { readonly runs: readonly Run[]; readonly strikes: readonly Strike[]; readonly total: number };

/** What of the plan a rehearsal is of: where this changes, it starts over. */
export const planKey = (b: Board): string => [b.key, b.turn, b.ink ?? "", ...b.fish.map((f) => `${f.id}${f.order.kind}${f.order.guards ?? ""}${f.dies ?? ""}`), ...b.kin.map((k) => `${k.uid}${k.holds?.fish ?? ""}`), ...b.lanes.map((l) => `${l.ref}${l.comes ? l.reaches : "-"}`)].join();

export function scoreOf(b: Board): Score {
  const runs = b.fish.filter((f) => f.strike !== null).map((f): Run => ({ fish: f.id, at: 0 }));
  const turn = b.outcome?.after?.hunt.map((h) => h.foe) ?? [];
  const nth = (foe: number): number => (turn.includes(foe) ? turn.indexOf(foe) : turn.length);
  const lanes = b.verdict === "wins" ? [] : b.lanes.filter((l) => l.comes && !l.hidden).sort((a, z) => nth(a.foe) - nth(z.foe));
  let t = runs.length > 0 ? RUN + 0.45 : 0;
  const strikes: Strike[] = [];
  for (const l of lanes) {
    const home = b.kin.some((k) => k.uid === l.foe && k.holds !== null);
    if (home) t += HOME * 0.6;
    const hits = Math.min(3, Math.max(1, l.times));
    strikes.push({ ref: l.ref, foe: l.foe, hits, at: t, home });
    t += Math.min(STEP, 2.4 / lanes.length) + (hits - 1) * HIT;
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
  return x === undefined ? [] : Array.from({ length: x.hits }, (_, i) => come(t, x.at + i * HIT)).flatMap((u) => u ?? []);
};
export const runOf = (s: Score, fish: number, t: number): readonly number[] => {
  const x = s.runs.find((q) => q.fish === fish);
  const u = x === undefined ? null : come(t, x.at);
  return u === null ? [] : [u];
};

/** How far home the kin of a strike is, that has held a fish: 0 still there, 1 home. Null where it has not set out, or never held one. */
export const homeward = (s: Score, foe: number, t: number): number | null => {
  const x = s.strikes.find((q) => q.foe === foe && q.home);
  if (x === undefined) return null;
  const u = (t - x.at + HOME) / HOME;
  return u <= 0 || u >= 1.25 ? null : clamp(u);
};

/** What a swell comes to: a fish's own run at its end, or a hit of a strike at `u` of its lane, `u` where a guard stands or 1 for Maren. */
export type Meet = { readonly kind: "run"; readonly fish: number } | { readonly kind: "strike"; readonly ref: StrikeRef };

/** Whoever is met between two moments of the rehearsal. `stop`: how much of its lane a strike runs before it is met. */
export function metIn(s: Score, from: number, to: number, stop: (ref: StrikeRef) => number): readonly Meet[] {
  const out: Meet[] = [];
  const passed = (at: number, u: number): boolean => {
    const when = at + RUN * clamp(u, 0.05, 1) ** (1 / 1.35);
    return when > from && when <= to;
  };
  for (const r of s.runs) if (passed(r.at, 1)) out.push({ kind: "run", fish: r.fish });
  for (const x of s.strikes) for (let i = 0; i < x.hits; i++) if (passed(x.at + i * HIT, stop(x.ref))) out.push({ kind: "strike", ref: x.ref });
  return out;
}
