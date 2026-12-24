// What a swing at a site that is dug does, and when: for its picture (skin/digstage.ts, dig.tsx), the counts it changes
// (won.tsx, frame/herself.tsx) and its sound alike. As asked, 2026-12-24: "the pick is lifted, it strikes (heard, chips
// fly), the thing comes out of the stone, and then the coins fly and are heard as they land in the purse, the number counts
// up with them. No longer than now." ms at Normal, from the press.

import type { Beat, Cue, MotionLevel, SoundAsk } from "../../../packages/shell/src/game.ts";
import type { DelveSound } from "../audio/cues.ts";
import { COURSE } from "../mechanics/types.ts";
import type { DigView, Sign } from "./event.ts";
import { type Step, stepTo } from "./digwalk.ts";
import type { DelveEvent, DelveObs, Model } from "./shape.tsx";

/** She walks a block in so long; the pick is so long on its way down, and so long after the blow she stands again. */
export const STEP = 60, WIND = 130, AFTER = 280;
/** After the blow: an eye opens, or one that woke goes; a thing leaves its block, and is in her hands so long after that. */
export const STIR = 160, OUT = 60;
const HERS = 430;
/** A loose stone's way down to her; the first goes so long after the blow, and each so much after the one before. */
export const FALL = 230;
const LOOSE = 40, NEXT = 110;
/** Gold and ore out of the broken block: each piece so much after the one before, and how long one flies to where it is kept. */
export const COMES = { apart: 30, ms: 430 } as const;

/** What strikes her in a swing: when, what it takes, and the block a loose stone fell from, null for who lives in a den. */
type Hurt = { readonly at: number; readonly hp: number; readonly from: number | null };

export type Swung = {
  /** The site as it was, the block broken, and her way to it. */
  readonly was: DigView;
  readonly at: number;
  readonly step: Step;
  /** The blow. */
  readonly hit: number;
  /** What came out, null for nothing, and when it is in her hands. */
  readonly gets: Sign | null;
  readonly has: number;
  readonly hurts: readonly Hurt[];
  /** Whether it opened a den, how many opened an eye, and how many woke. */
  readonly den: boolean;
  readonly stirs: number;
  readonly wakes: number;
};

/** The swing between two views of one site; null where the later is not the earlier with one more block broken. */
export function swungOf(was: DigView | undefined, v: DigView | undefined): Swung | null {
  const at = v?.dug.at(-1);
  if (was === undefined || v === undefined || at === undefined || was.key !== v.key || v.dug.length !== was.dug.length + 1) return null;
  const { swing, signs, either, kind } = was.blocks[at]!;
  if (swing === null) return null;
  const step = stepTo(v, (x) => was.blocks[x]!.open, (x) => v.blocks[x]!.kind === "open", was.her, at);
  const hit = Math.min(3, step.path.length - 1) * STEP + WIND, den = kind === "arrow" && v.arrow?.drew?.is === "den";
  const came = signs?.ways[signs.bet && den ? 1 : 0]?.gets[0] ?? null, falls = [...swing.falls].reverse(), upTo = (i: number): number => Math.floor((i * swing.hp) / falls.length);
  return {
    was, at, step, hit, den,
    gets: came !== null && "n" in came && came.n <= 0 ? null : came,
    has: hit + OUT + HERS,
    hurts: den ? [{ at: hit + STIR, hp: either?.hp ?? swing.hp, from: null }] : falls.map((from, i) => ({ at: hit + LOOSE + i * NEXT + FALL, hp: upTo(i + 1) - upTo(i), from })),
    stirs: swing.stirs,
    wakes: swing.wakes + (den ? 1 : 0),
  };
}

/** The swing the page now shows, once it shows what came of it; null on any other page. */
export function swungNow(m: Pick<Model, "swung" | "shown" | "obs">): Swung | null {
  const s = m.swung ?? null;
  return s !== null && (m.shown ?? m.obs)?.event?.dig?.dug.length === s.was.dug.length + 1 ? s : null;
}

/** What of it flies from the block to her purse or her tin. */
export function fliesOut({ gets }: Swung): { readonly k: "gold"; readonly n: number } | Extract<Sign, { readonly k: "ore" }> | null {
  return gets === null ? null : gets.k === "ore" ? gets : gets.k === "gold" ? { k: "gold", n: gets.n } : null;
}
/** When her plate says what it did to her health: with the last blow on her, or once what mends her is in her hands. */
export const feltAt = (s: Swung): number => s.hurts.at(-1)?.at ?? (s.gets?.k === "hp" ? s.has : 0);

/**
 * What is heard of it: the pick on its way down, its blow, who stirs or wakes, what falls on her, and what came out as it
 * gets where it goes, `lands` its gold's or its ore's pieces. Where nothing moves (`pace` 0), the blow and what it did, at
 * once. What mends her is the step's own sound (`swingBeats`).
 */
export function swingSounds(s: Swung, lands: readonly number[], pace: number): readonly SoundAsk[] {
  const out = fliesOut(s), kept: DelveSound | null = s.gets?.k === "keepsake" ? "keepsake.take" : s.gets?.k === "card" ? "card.gain" : null;
  if (pace === 0) return ["course.dug", ...(out !== null ? ["ore.pay"] : kept !== null ? [kept] : []), ...(s.hurts.length > 0 ? ["hit.wren"] : [])].map((sound) => ({ sound }));
  const then = (sound: DelveSound, ms: number, more: Pick<SoundAsk, "gain" | "rate"> = {}): SoundAsk => ({ sound, ...more, after: ms * pace, real: true });
  return [
    then("swing.pick", s.hit - WIND, { gain: -4 }),
    then("course.dug", s.hit),
    ...(s.wakes > 0 ? [then("course.broke", s.hit + STIR)] : s.stirs > 0 ? [then("course.shied", s.hit + STIR)] : []),
    ...s.hurts.flatMap((x) => [...(x.from === null ? [] : [then("body.stone", x.at)]), then("hit.wren", x.at)]),
    ...lands.map((ms, i) => then(out?.k === "gold" ? "gold.lands" : "ore.lands", ms, { rate: 1 + 0.045 * i })),
    ...(kept === null ? [] : [then(kept, s.has)]),
  ];
}

/** The beats of such a step's cue, in place of any other: the page turns with the press, and tells the rest itself. Null for any other step. */
export function swingBeats(cue: Cue<DelveEvent>, at: { readonly obs: DelveObs | null; readonly before?: DelveObs | null }, level: MotionLevel | undefined): readonly Beat[] | null {
  const s = level === undefined || cue.t === "panel" ? null : swungOf(at.before?.event?.dig, at.obs?.event?.dig);
  if (s === null) return null;
  if (cue.t !== "event") return [];
  const e = cue.event;
  if (e.e === "mech" && e.by === COURSE && e.ev === "swung") return [{ beat: "cut", same: true }];
  return e.e === "hp" && e.cause === "heal" && e.delta > 0 ? [{ beat: "sound", sound: "heal", instead: true, ...(level === "off" ? {} : { after: s.has }) }] : [];
}
