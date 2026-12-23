// The tape of a run that was lost (2026-12-23): what stands on it between the blow that felled him and the run's first
// cage, and how it runs back. Drawn by rewind.tsx.
//
// Nothing is kept for it. A cell of his block knows how many rows ago its door shut, and a room of the kept plans knows
// its row and its name, so a run saved by an older build runs back through all of it as well.

import type { MapFacts } from "../../../packages/shell/src/page.ts";
import { game } from "../content/index.ts";
import { look } from "./art.tsx";
import type { BeastObs, KeptPlan } from "./shape.tsx";

/** One who stood in a room, by content id, and whether he went into the cage there. */
export type Met = { readonly enemy: string; readonly caught: boolean };
/** A stop of the run as the tape shows it: the act and the kind of its room on the plan, the picture of its hall, and who stood there. */
export type TapeStop = { readonly act: number; readonly kind: MapFacts["stops"][number]["kind"]; readonly place: string; readonly met: readonly Met[] };

/** The case of a room, by the act it stands in and its name on the plan. */
const caseNamed = (act: number, name: string | undefined) => (name === undefined ? undefined : Object.values(game.content.cases).find((c) => c.act === act && c.name === name));

/** The case a run opened in, by the first room taken on its plans; null where they hold none of Act 1 (a run an older build saved). */
export function openedIn(plans: readonly KeptPlan[]): string | null {
  const first = plans.find((p) => p.act === 1)?.map.stops.find((s) => s.row === 0 && s.been === "taken");
  return caseNamed(1, first?.name)?.id ?? null;
}

/** The stops of a lost run between its last and its first, the newest first: both of those stand on the page's own stage. */
export function tapeOf(o: Pick<BeastObs, "run" | "block">, plans: readonly KeptPlan[]): readonly TapeStop[] {
  const rows = game.content.map!.rows + 1, rowOf = (act: number, row: number): number => (act - 1) * rows + row;
  const now = rowOf(o.run.act, o.run.day);
  return plans
    .flatMap((p) => p.map.stops.flatMap((s) => (s.been !== "taken" || s.row === undefined ? [] : [{ act: p.act, s, row: rowOf(p.act, s.row + 1) }])))
    .filter((x) => x.row > 1 && x.row < now)
    .sort((a, b) => b.row - a.row)
    .map(({ act, s, row }): TapeStop => {
      const kase = caseNamed(act, s.name);
      const caught = o.block.filter((c) => now - c.days === row).flatMap((c) => c.kinds);
      const left = [...caught];
      // One that comes in for some runs alone is known to have been there only where he went into the cage.
      const free = (kase?.enemies ?? []).flatMap((e): Met[] => {
        const at = left.indexOf(e.enemy);
        if (at >= 0) left.splice(at, 1);
        return at >= 0 || e.ifFlag !== undefined || e.ifFists !== undefined ? [] : [{ enemy: e.enemy, caught: false }];
      });
      return { act, kind: s.kind, place: (kase === undefined ? null : look.backdrop(kase.id)) ?? look.corridor(act), met: [...caught.map((enemy) => ({ enemy, caught: true })), ...free] };
    });
}

// ---- how it runs ---------------------------------------------------------------------------------------------------------

/** "back through this run's stops in two seconds" (asked for so, 2026-12-23), for a whole run at Normal; a shorter run by its stops; and how long the picture stands still first. */
const RUNS = { most: 2000, least: 650, each: 62 } as const, STILL = 600;
/** The share of its way it takes to come up to speed, and to stop. */
const UP = 0.16, STOPS = 0.3;
const V = 1 / (1 - UP / 2 - STOPS / 2);

/** The share of its time at Normal a moment of the tape takes. */
export const PACE = { normal: 1, fast: 1 / 3 } as const;
/** How long it stands still and how long it runs, in ms, past `stops` stops: a third of it at Fast. */
export function tapeTimes(stops: number, speed: keyof typeof PACE): { readonly still: number; readonly runs: number } {
  const k = PACE[speed];
  return { still: STILL * k, runs: Math.min(RUNS.most, RUNS.least + stops * RUNS.each) * k };
}

/**
 * SHOOT IT AGAIN, in ms at Normal: his cell goes up off him, and where the new run opens in another room the light goes out
 * for so long, and he stands in that room as it comes back: a cut, as in a video (asked for so, 2026-12-23).
 */
export const AGAIN = { lifts: 260, dark: 120 } as const;

/** How long the picture at the blow waits for the room the tape halts in to be drawn, in ms from its coming. */
export const TAPE_WAITS = 1200;
/** Whether the tape may begin to run, `ms` after the page came: once it has stood still long enough and the room it halts in is there, or it has waited its time for that room. */
export const mayRun = (ms: number, still: number, there: boolean): boolean => ms >= still && (there || ms >= TAPE_WAITS);

/** How far along it is at `t` of its time, both from 0 to 1. */
export const wound = (t: number): number => (t <= 0 ? 0 : t >= 1 ? 1 : t < UP ? (V * t * t) / (2 * UP) : t <= 1 - STOPS ? V * (t - UP / 2) : 1 - (V * (1 - t) ** 2) / (2 * STOPS));
/** How fast it goes at `t` of its time, 1 at its fastest: what is heard of it is as high as it is fast. */
export const speedOf = (t: number): number => Math.max(0, Math.min(1, t / UP, (1 - t) / STOPS));
/** How often its sound is asked for again while it runs, in ms: each stretch of it (audio/patches.ts `tape.winds`) outlasts this. A press that ends the tape so leaves no more than the end of one stretch. */
export const WINDS = 250;
/**
 * How dark the picture goes while it runs, and its halls all along, of 1. Seventeen stops a second went by as bright as they
 * stand: over a quarter of a field changed by a tenth of its light 24 times a second, and three is the most there may be
 * (measured on film, 2026-12-23). So shaded it is a fifth at the most, and no flash.
 */
export const SHADE = { runs: 0.3, hall: 0.2 } as const;
export const shadeFrames = (): Keyframe[] => [{ offset: 0, opacity: 0 }, { offset: UP, opacity: SHADE.runs }, { offset: 1 - STOPS, opacity: SHADE.runs }, { offset: 1, opacity: 0 }];
/** The time at which it is `x` of the way along. */
export function timeAt(x: number): number {
  let [from, to] = [0, 1];
  for (let i = 0; i < 24; i++) wound((from + to) / 2) < x ? (from = (from + to) / 2) : (to = (from + to) / 2);
  return to;
}
/** The same as an element's own frames, from `from` px to `from + far`: the browser moves it, so nothing the page works out makes it stand. */
export const tapeFrames = (from: number, far: number): Keyframe[] => {
  const at = (x: number): string => `translateX(${(from + far * x).toFixed(1)}px)`;
  return [
    { offset: 0, transform: at(0), easing: "cubic-bezier(.333, 0, .667, .333)" },
    { offset: UP, transform: at((V * UP) / 2), easing: "linear" },
    { offset: 1 - STOPS, transform: at(1 - (V * STOPS) / 2), easing: "cubic-bezier(.333, .667, .667, 1)" },
    { offset: 1, transform: at(1) },
  ];
};
