// The dark hears her (2026-12-23). As asked: "the ring goes out from the block that was struck, reaches the marks, and the
// mark it lights is lit by it (not at the same time as the blow, and not by itself). Each further mark is a little louder
// and a little closer than the one before." Each noise of a Work sends one ring from the block it was made on (rings.tsx),
// and what it lights lights as it arrives, with a knock.
//
// The rules sum a Work's noise as it ends; the page adds it up by the same sum (mechanics/noise/made.ts) as the replay
// tells each part of it, so what stands lit at the end is what the rules count.

import type { Beat, CueTable, FigureId } from "../../../packages/shell/src/game.ts";
import type { GameEvent } from "../../../packages/core/src/index.ts";
import { HEARS_ALL, type Sounding, SOUNDING, made } from "../mechanics/noise/made.ts";
import { noiseTuning } from "../mechanics/noise/tuning.ts";
import { COURSE, NOISE } from "../mechanics/types.ts";
import { cardData } from "../mechanics/course/data.ts";
import { startsFire } from "../mechanics/course/forecast.ts";
import { WAKES_UP } from "./foe-looks.ts";
import { WOKEN } from "./skin/foes.ts";
import type { DelveObs, DelveView, NoiseView, Shape } from "./shape.tsx";
import { turnIn } from "./shape.tsx";
import { encounterOf, noiseOf, playedGame, wakesOf } from "./table.tsx";

/** One noise of the Work being replayed, and the block of the card that made it (below 0: beside the course). */
export type Loud = Sounding & { readonly at: number; /** The keepsake that rang. */ readonly relic?: string; /** It was made with no foe on his feet. */ readonly alone?: true };
/** The noise of the last turn whose Work made any, as far as the replay has come; `told` once the rules have summed it. */
export type LoudWork = { readonly turn: number; readonly made: readonly Loud[]; readonly told?: true };

/** Whether an event of the course adds to the noise or takes from it. */
const sounds = (e: { readonly by: string; readonly ev: string; readonly n: number }): boolean => e.by === COURSE && e.n > 0 && (SOUNDING as readonly string[]).includes(e.ev);

/** Whether any foe is on his feet. */
const stands = (v: DelveView): boolean => (v.inner.encounter?.enemies ?? []).some((x) => x.hp > 0);
/** Whether what is told now is told of a fight already won: nobody is left to hear it (2026-12-24, the ends of fights filmed: a keepsake rang over him who lay there, and the page turned 160 ms later for it). */
export const heardByNone = (o: DelveObs | null, v: DelveView): boolean => o !== null && wins(o) && !stands(v);

/** The view's noise once `e` is told, or null where it changes nothing. */
export function louder(v: DelveView, e: GameEvent): LoudWork | null {
  if (e.e !== "mech") return null;
  const turn = turnIn(v), was: LoudWork = v.loud?.turn === turn ? v.loud : { turn, made: [] };
  if (e.by === NOISE) return e.ev === "marked" ? { ...was, told: true } : null;
  if (!sounds(e)) return null;
  return { ...was, made: [...was.made, { ev: e.ev, n: e.n, at: e.about?.block ?? -1, ...(e.about?.relic === undefined ? {} : { relic: e.about.relic }), ...(stands(v) ? {} : { alone: true }) }] };
}

/** A ring goes from its block to its mark in so long, and the next of one swing follows so much later, all of them within `most` (ms at Normal). */
export const RING = { ms: 200, next: 80, most: 240 } as const;
/** How long a noise holds the replay by itself, by its event, and how long a wall's stone flies (beats.tsx `HOLD`), ms at Normal. */
export const MADE = { dug: 240, rang: 160 } as const, STONE_FLIES = 110;
/**
 * The rings run on under what follows their noise. A blow keeps its contact to itself: the last mark lights so long
 * before the next block is lit (`leads`, whose blow lands 170 ms after at the soonest). A wall's stone comes sooner: where
 * the last knock would not be out so long before that is on the foe (`clear`), all of them are heard only after it, the
 * first so long after (`after`). The stone's own hold is at least `struck`. In ms at Normal.
 */
const UNDER = { leads: 100, clear: 60, after: 80, struck: 270 } as const;

/**
 * A ring out of block `from`, or of a keepsake on her belt, `wait` ms after its event, the `event`th of the Work's. `lights`: the mark it lights, as
 * many noises on as that is from the first; null for one nobody hears. `hushed`: no ring but a hush, and the mark it puts out.
 */
export type Ringing = { readonly key: string; readonly event: number; readonly from: number; readonly relic?: string; readonly wait: number; readonly lights: number | null; readonly hushed?: number };

/**
 * What comes of a Work's noise, once the rules have summed it and its last ring is there. As asked (2026-12-23): "the dark
 * stirs where it will come from, its eyes open, then it comes in on its feet to its place. A wind-up, a contact, a
 * consequence, in picture and in sound. About 700 ms at Normal in all." He shakes himself for `winds`; his eyes are open,
 * and he is seen so for `looks`; and who is woken climbs out of his hollow and is in his place within `comes` (skin/foes.ts
 * `WOKEN`: how much of it he climbs, and when he is there). In ms at Normal.
 */
export const WAKE = { winds: 180, looks: 110, comes: 370 } as const;

/** He stirs, or he wakes: the waves full then, and when he begins to shake himself and when his eyes open, ms after it is told. */
export type Stirring = { readonly full: number; readonly wakes: boolean; readonly from: number; readonly opens: number };
/** What the dark has heard of the Work being replayed: its noise toward him, in noises since the fight's first or the last he stirred at, every ring sent for it, and what comes of it once that is told. */
export type HeardNow = { readonly noise: number; readonly rings: readonly Ringing[]; readonly comes: Stirring | null };

/** Which of a Work's noises, by their order, a stone of one of her walls follows at once, read off the Work's own log (turn.tsx `CourseTurn.flung`). */
export function flungAfter(work: readonly GameEvent[]): readonly number[] {
  const out: number[] = [];
  let k = -1, on = false;
  for (const e of work) {
    if (e.e === "hit" || e.e === "defeated") on = false;
    if (e.e !== "mech" || e.by !== COURSE) continue;
    if (sounds(e)) on = true, k++;
    else if (e.ev === "wallHits" && on) out.push(k), on = false;
    else if (startsFire(e.ev)) on = false;
  }
  return out;
}

/** The noise a page starts with, since the marks between the seam and him were last all free. */
export const heardBefore = (n: NoiseView): number => n.marks * n.of + n.heard;

/** Whether the Work laid on the page `o` wins the fight: with nobody left to come to, the dark says nothing more. Regression (the game played by mouse, 2026-12-24): its mark was heard 350 ms after the last foe was dead. */
const wins = (o: DelveObs): boolean => o.turn?.after.won === true;

/** What the dark has heard of the Work being replayed over the page `o`; null with none under way. */
export function heardNow(o: DelveObs, v: DelveView | null): HeardNow | null {
  const now = noiseOf(o), all = v?.loud;
  if (now === null || all === undefined || all.turn !== encounterOf(o.inner)?.turn) return null;
  const loud = wins(o) ? { ...all, made: all.made.filter((e) => e.alone !== true) } : all;
  const game = playedGame(o.inner), t = noiseTuning(game);
  // Under Rings of Felt a Muffle fired in the Work keeps its rings from the dark.
  const muffled = (now.deaf?.less ?? 0) > 0 && (o.turn?.fires ?? []).some((f) => {
    const id = o.inner.run.deck.find((c) => (c.uid as unknown as number) === f.uid)?.card;
    return id !== undefined && cardData(game, id)?.ops.some((x) => x.op === "muffle") === true;
  });
  // A dig strikes the seam's face, whichever of its blocks a wide card fires on.
  const struck = (e: Loud): number => (e.ev === "dug" && o.turn?.course.seam.all !== true ? (o.turn?.course.len ?? 1) - 1 : e.at);
  const deaf = { ...HEARS_ALL, ...now.deaf, rings: muffled };
  const start = heardBefore(now), floor = now.marks * now.of;
  /** The noise once the first `k` of the Work's events are told, and `n` noises of the next. */
  const after = (k: number, n: number): number => {
    const next = loud.made[k];
    return Math.max(floor, start + made(t, [...loud.made.slice(0, k), ...(next === undefined || n === 0 ? [] : [{ ev: next.ev, n }])], deaf).units / t.unit);
  };
  const held = (e: Loud): number => MADE[e.ev as keyof typeof MADE] ?? 0;
  /** How far one noise's ring is behind the one before it, when its first sets out, when its last is there, and how soon after its event the replay is past it, in ms. */
  const runs = (e: Loud, k: number) => {
    const step = Math.min(RING.next, RING.most / Math.max(1, e.n - 1)), last = step * (e.n - 1) + RING.ms, lands = held(e) + STONE_FLIES;
    const flung = o.turn?.flung.includes(k) === true, sets = flung && last > lands - UNDER.clear ? lands + UNDER.after - RING.ms : 0;
    return { step, sets, there: sets + last, past: flung ? lands + UNDER.struck : e.ev === "dug" ? Math.max(held(e), last - UNDER.leads) : held(e) };
  };
  const rings = loud.made.flatMap((e, k): Ringing[] => {
    const { step, sets } = runs(e, k);
    return Array.from({ length: e.n }, (_, j): Ringing => {
      const [was, is] = [after(k, j), after(k, j + 1)];
      return { key: `${k}-${j}`, event: k, from: struck(e), ...(e.relic === undefined ? {} : { relic: e.relic }), wait: Math.round(sets + j * step), lights: is > was ? Math.ceil(is) - 1 : null, ...(is < was ? { hushed: Math.floor(is) } : {}) };
    }).filter((r) => e.ev !== "hushed" || r.hushed !== undefined);
  });
  const noise = after(loud.made.length, 0), full = Math.floor(noise / now.of), end = loud.made.at(-1);
  // He begins to shake himself as the last marks light, and his eyes open once they have.
  const { there, past } = end === undefined ? { there: 0, past: 0 } : runs(end, loud.made.length - 1), from = Math.max(0, there - past - WAKE.winds / 2);
  const comes = loud.told === true && !wins(o) && now.next !== null && full > now.marks ? { full, wakes: wakesOf(o.turn?.after) !== null, from, opens: from + WAKE.winds } : null;
  return { noise, rings, comes };
}

/** How loud and how high the knock is that lights a mark: the last before he wakes is as it was drawn, and each before it softer and lower (dB, times). */
export function knockAt(mark: number, marks: number): { readonly gain: number; readonly rate: number } {
  const far = marks <= 1 ? 0 : 1 - Math.min(mark, marks - 1) / (marks - 1);
  return { gain: -8 * far, rate: 1.18 - 0.36 * far };
}

type At = Parameters<CueTable<Shape>["beats"]>[1];

/**
 * What the noise adds to the beats of an event that makes some: a knock for each mark lit, as its ring arrives. They run on
 * under what follows (2026-12-24, the pace of a turn: a swing was held for till the last of its marks was lit), and a
 * swing is held for only as far as the next blow asks (`UNDER`); a thing that rings of itself at every Work is not (beats.tsx `HOLD.loosed`).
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
  const flung = before.turn?.flung.includes(all[0]!.event) === true;
  return [...all.map((r) => knock(r, r.wait + RING.ms)), ...(e.ev === "dug" && !flung ? [{ beat: "hold", ms: all.at(-1)!.wait + RING.ms - UNDER.leads } as const] : [])];
}

/** The beats of the noise's own events: he is heard to shake himself, and the mark as his eyes open. */
export function noiseBeats(e: Extract<GameEvent, { readonly e: "mech" }>, at: At): readonly Beat[] {
  if (e.ev !== "marked" || (at.before != null && wins(at.before))) return [];
  const { view, before = null } = at, comes = at.level === "off" || before === null ? null : (heardNow(before, view)?.comes ?? null);
  if (comes === null) return [{ beat: "sound", sound: "noise.mark" }];
  const gain = comes.wakes ? 0 : -4;
  return [{ beat: "sound", sound: "noise.stirs", after: comes.from, gain }, { beat: "sound", sound: "noise.mark", after: comes.opens, gain }, { beat: "hold", ms: comes.opens + WAKE.looks }];
}

/** Who the noise woke comes up out of his hollow and runs in to his place: the scrabble as he climbs, and his feet as he is there. */
export const wokenBeats = (who: FigureId): readonly Beat[] => [
  { beat: "own", move: WAKES_UP, who, ms: WAKE.comes },
  { beat: "sound", sound: "foe.climbs" },
  { beat: "sound", sound: "foe.lands", after: Math.round((WAKE.comes * WOKEN.home) / WOKEN.held) },
];
