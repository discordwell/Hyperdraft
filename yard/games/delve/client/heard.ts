// The dark hears her (2026-12-23). As asked: "the ring goes out from the block that was struck, reaches the marks, and the
// mark it lights is lit by it (not at the same time as the blow, and not by itself). Each further mark is a little louder
// and a little closer than the one before." Each noise of a Work sends one ring from the block it was made on (rings.tsx),
// and what it lights lights as it arrives, with a knock.
//
// The rules sum a Work's noise as it ends; the page adds it up by the same sum (mechanics/noise/made.ts) as the replay
// tells each part of it, so what stands lit at the end is what the rules count.

import type { Beat, CueTable } from "../../../packages/shell/src/game.ts";
import type { GameEvent } from "../../../packages/core/src/index.ts";
import { HEARS_ALL, type Sounding, SOUNDING, made } from "../mechanics/noise/made.ts";
import { noiseTuning } from "../mechanics/noise/tuning.ts";
import { COURSE, NOISE } from "../mechanics/types.ts";
import { cardData } from "../mechanics/course/data.ts";
import type { DelveObs, DelveView, NoiseView, Shape } from "./shape.tsx";
import { turnIn } from "./shape.tsx";
import { encounterOf, noiseOf, playedGame } from "./table.tsx";

/** One noise of the Work being replayed, and the block of the card that made it (below 0: beside the course). */
export type Loud = Sounding & { readonly at: number };
/** The noise of the last turn whose Work made any, as far as the replay has come; `told` once the rules have summed it. */
export type LoudWork = { readonly turn: number; readonly made: readonly Loud[]; readonly told?: true };

/** Whether an event of the course adds to the noise or takes from it. */
const sounds = (e: { readonly by: string; readonly ev: string; readonly n: number }): boolean => e.by === COURSE && e.n > 0 && (SOUNDING as readonly string[]).includes(e.ev);

/** The view's noise once `e` is told, or null where it changes nothing. */
export function louder(v: DelveView, e: GameEvent): LoudWork | null {
  if (e.e !== "mech") return null;
  const turn = turnIn(v), was: LoudWork = v.loud?.turn === turn ? v.loud : { turn, made: [] };
  if (e.by === NOISE) return e.ev === "marked" ? { ...was, told: true } : null;
  if (!sounds(e)) return null;
  return { ...was, made: [...was.made, { ev: e.ev, n: e.n, at: e.about?.block ?? -1 }] };
}

/** A ring goes from its block to its mark in so long, and the next of one swing follows so much later, all of them within `most` (ms at Normal). */
export const RING = { ms: 200, next: 80, most: 240, rests: 40 } as const;

/**
 * A ring out of block `from`, `wait` ms after its event, the `event`th of the Work's. `lights`: the mark it lights, as
 * many noises on as that is from the first; null for one nobody hears. `hushed`: no ring but a hush, and the mark it puts out.
 */
export type Ringing = { readonly key: string; readonly event: number; readonly from: number; readonly wait: number; readonly lights: number | null; readonly hushed?: number };

/** What the dark has heard of the Work being replayed: its noise toward him, in noises since the fight's first or the last he stirred at, and every ring sent for it. */
export type HeardNow = { readonly noise: number; readonly rings: readonly Ringing[]; readonly told: boolean };

/** The noise a page starts with, since the marks between the seam and him were last all free. */
export const heardBefore = (n: NoiseView): number => n.marks * n.of + n.heard;

/** What the dark has heard of the Work being replayed over the page `o`; null with none under way. */
export function heardNow(o: DelveObs, v: DelveView | null): HeardNow | null {
  const now = noiseOf(o), loud = v?.loud;
  if (now === null || loud === undefined || loud.turn !== encounterOf(o.inner)?.turn) return null;
  const game = playedGame(o.inner), t = noiseTuning(game);
  // Under Rings of Felt a Muffle fired in the Work keeps its rings from the dark.
  const muffled = (now.deaf?.less ?? 0) > 0 && (o.turn?.fires ?? []).some((f) => {
    const id = o.inner.run.deck.find((c) => (c.uid as unknown as number) === f.uid)?.card;
    return id !== undefined && cardData(game, id)?.ops.some((x) => x.op === "muffle") === true;
  });
  // A dig strikes the seam's face, whichever of its blocks a wide card fires on.
  const struck = (e: Loud): number => (e.ev === "dug" ? (o.turn?.course.len ?? 1) - 1 : e.at);
  const deaf = { ...HEARS_ALL, ...now.deaf, rings: muffled };
  const start = heardBefore(now), floor = now.marks * now.of;
  /** The noise once the first `k` of the Work's events are told, and `n` noises of the next. */
  const after = (k: number, n: number): number => {
    const next = loud.made[k];
    return Math.max(floor, start + made(t, [...loud.made.slice(0, k), ...(next === undefined || n === 0 ? [] : [{ ev: next.ev, n }])], deaf).units / t.unit);
  };
  const rings = loud.made.flatMap((e, k): Ringing[] => {
    const step = Math.min(RING.next, RING.most / Math.max(1, e.n - 1));
    return Array.from({ length: e.n }, (_, j): Ringing => {
      const [was, is] = [after(k, j), after(k, j + 1)];
      return { key: `${k}-${j}`, event: k, from: struck(e), wait: Math.round(j * step), lights: is > was ? Math.ceil(is) - 1 : null, ...(is < was ? { hushed: Math.floor(is) } : {}) };
    }).filter((r) => e.ev !== "hushed" || r.hushed !== undefined);
  });
  return { noise: after(loud.made.length, 0), rings, told: loud.told === true };
}

/** How loud and how high the knock is that lights a mark: the last before he wakes is as it was drawn, and each before it softer and lower (dB, times). */
export function knockAt(mark: number, marks: number): { readonly gain: number; readonly rate: number } {
  const far = marks <= 1 ? 0 : 1 - Math.min(mark, marks - 1) / (marks - 1);
  return { gain: -8 * far, rate: 1.18 - 0.36 * far };
}

type At = Parameters<CueTable<Shape>["beats"]>[1];

/**
 * What the noise adds to the beats of an event that makes some: a knock for each mark lit, as its ring arrives. A swing is
 * held for until the last of its marks is lit; a thing that rings of itself at every Work is not (beats.tsx `HOLD.loosed`).
 */
export function heardBeats(e: GameEvent, at: At): readonly Beat[] {
  // The replay has folded the event into the view already: its rings are the last ones there.
  const { view, before = null } = at, noise = noiseOf(before);
  if (before === null || noise === null || noise.next === null || e.e !== "mech" || !sounds(e)) return [];
  const all = heardNow(before, view)?.rings.filter((r) => r.event === view.loud!.made.length - 1 && r.lights !== null) ?? [];
  if (all.length === 0) return [];
  const marks = noise.wakesAt * noise.of;
  const knock = (r: Ringing, after: number): Beat => ({ beat: "sound", sound: "noise.heard", after, ...knockAt(r.lights!, marks) });
  // With motion off no ring runs: the last mark lit is heard with its event.
  if (at.level === "off") return [knock(all.at(-1)!, 0)];
  return [...all.map((r) => knock(r, r.wait + RING.ms)), ...(e.ev === "dug" ? [{ beat: "hold", ms: all.at(-1)!.wait + RING.ms + RING.rests } as const] : [])];
}

/** He stirs, or he wakes: once the rules have summed the Work, and its last ring is there. */
const STIRS = 260;
/** The beats of the noise's own events. */
export function noiseBeats(e: Extract<GameEvent, { readonly e: "mech" }>, at: At): readonly Beat[] {
  if (e.ev !== "marked") return [];
  if (at.level === "off") return [{ beat: "sound", sound: "noise.mark" }];
  const lead = at.view.loud?.made.at(-1)?.ev === "rang" ? RING.ms : 0;
  return [{ beat: "sound", sound: "noise.mark", after: lead }, { beat: "hold", ms: lead + STIRS }];
}
