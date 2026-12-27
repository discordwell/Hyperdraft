// What the fight's stage is told of a card's act besides its name: the beat that names the card (packages/shell/src/game.ts
// Beat "pose") carries these facts of the course with it, which the shell passes on and does not read. beats.tsx writes
// them off the log (plays.ts), and skin/actor.ts plays them.

import type { Beat, FigureId, Rect, StageFigure, StageScene } from "../../../packages/shell/src/game.ts";
import type { Place } from "../mechanics/types.ts";
import type { GoldSeen } from "./gold-moves.ts";
import type { HouseSeen } from "./house-moves.ts";
import type { Edge } from "./skin/remains.ts";

/** Where a card acts: the middle of its blocks (a card two wide has a half), or null beside the course. */
export type Spot = number | null;

export type Plan = {
  readonly spot: Spot;
  /** Ms at Normal from the beat to the moment the card does its work, where no blow of its own says when. */
  readonly lead: number;
  /** Whom it is done to, first first. */
  readonly on: readonly FigureId[];
  /** Whom each of its blows lands on, in the order they land. */
  readonly blows: readonly FigureId[];
  /** A foe strikes back at her last blow. She goes on once that is seen. */
  readonly answered?: true;
  /** The ore it digs off the face, 0 for a card that digs none now, and the ore's metal. */
  readonly digs: number;
  readonly metal: string | null;
  /** It does nothing yet: its work comes once the whole row has fired, in an act of its own. */
  readonly sets?: boolean;
  /** Which of its fires in a row this is, from 1. */
  readonly nth: number;
  /** It stood on the course before this Work: it is tended, not built again. */
  readonly stood: boolean;
  /** Things of hers that stood are thrown down by it. Absent: none stood, and none are seen to fall (2026-12-23: stones went through three wolves, and hit nobody). */
  readonly falls?: true;
  /** The thing that stands which it is laid on and has go its last times (One Last Job): it stands lit until it is thrown down (foe-looks.ts `JOB_DONE`). */
  readonly thing?: string;
  /** It burns the block it lies on out of the course (Burn That Bridge): the block takes from her as its work is done. */
  readonly burns?: true;
  /** It rolls on along the course (Runaway Cart): to which block, or off the end (null), and what it takes in its stride on the way: the things that stand there, each on its block. */
  readonly rolls?: { readonly to: number | null; readonly over: readonly { readonly card: string; readonly spot: number }[] };
  /** She throws it to who sleeps by the seam ("den"), or to him where the noise has him up already (Throw It a Bone). */
  readonly tosses?: FigureId | "den";
  /** The card in the hand by which it does this, having dug (Elbow Grease), and how much of `lead` that takes her first: 0 from the second time in a Work on. */
  readonly by?: { readonly card: string; readonly ms: number };
  /** The card that acts next in this Work, or null after the last. */
  readonly then: { readonly card: string; readonly spot: Spot; readonly digs: boolean; readonly sets?: boolean; readonly on: FigureId | null; /** She stays where she is for it: the grease goes on first (`by`). */ readonly rubs?: true } | null;
};

export type ActBeat = Extract<Beat, { readonly beat: "pose" }> & { readonly plan: Plan };
export const planOf = (b: Beat): Plan | null => (b.beat === "pose" && "plan" in b ? (b as ActBeat).plan : null);

/** A foe's last act: the beat its fall is played on, till its blow lands. */
export type LastBeat = Extract<Beat, { readonly beat: "own" }> & { readonly last: true; /** The foe it comes down on, where it is not Wren. */ readonly onto?: string };
export const lastOf = (b: Beat): LastBeat | null => (b.beat === "own" && "last" in b ? (b as LastBeat) : null);

/** Whose fight it is where a boss stands, by his content id less the pack's own part. */
export type BossKey = "tor" | "adder" | "badger" | "maren" | "toad" | "geode" | "stowe" | "kinghouse" | "kinggold";
/** The boss as the page has him now: how much of the height it keeps for him is his own (foe-looks.ts `KING_STANDS`), his Rise, his Guard, and whether he is felled. */
export type BossSeen = { readonly who: FigureId; readonly is: BossKey; readonly body: number; readonly rise: number; readonly guard: number; /** How much of his health is left, 0 to 1. */ readonly share: number; readonly felled: boolean; /** His walking house, where he comes in that. */ readonly house?: HouseSeen; /** How much of his gold he has on, where he comes in that. */ readonly gold?: GoldSeen };

/** The hole behind Wren that blows come out of (2026-12-23, mechanics/course/behind.ts): how many of the two boards over it are still up. */
export type HoleSeen = { readonly boards: number };
/** What strikes out of it, as a beat names who strikes. It is no figure of the scene: the stage draws its arm (skin/hole.ts). */
export const IN_HOLE: FigureId = "hole";

/**
 * How far a night of Act 1 has gone, and what is round the fight (2026-12-23, as asked: "Stop by stop the moon sinks and the
 * house lies farther off. The Thaw stands among ice. Behind the Tor the sky turns red"). `gone`: from 0 at the first stop to 1
 * at the Tor's. Her house is never out of sight and never harmed: behind him it is a small light on the ridge.
 */
export type Hour = { readonly gone: number; readonly round: "meadow" | "ice" | "tor" | "tunnel" | "ring"; readonly deep?: undefined } | Cave | InPlace;
/**
 * A fight at a stop of the map under the grass (2026-12-23, as asked: "It must get fights that stand in a cave"): only the
 * first stands on the meadow. `deep`: how many stops under that one; the cave's mouth is smaller and higher at each
 * (skin/under.ts `mouthOf`), and its floor goes from grass to earth to rock. Under the last mouth `fight` says which cave it
 * is (skin/places/caves.ts).
 */
export type Cave = { readonly gone: number; readonly round: "cave"; readonly deep: number; readonly fight: string };
/**
 * A fight of the King's Stair or of the King's Country (2026-12-23, as asked: "A fight stands in the place its name tells"): in
 * the place that skin/places/index.ts has for `fight`, or in the act's own room where it has none.
 */
export type InPlace = { readonly gone: 0; readonly round: "place"; readonly fight: string };
/** The ground a fight stands on: its place's, but in the Thaw's cave, where it is ice, and in the rooms under the meadow (skin/under.ts), where it is bare rock. */
export type Ground = Place | "ice" | "rock" | "earth";
/** So many stops down the floor of a cave is earth yet, and rock from there on. */
const EARTH = 2;
export const groundOf = (place: Place, hour: Hour): Ground => (hour.round === "ice" ? "ice" : hour.round === "cave" ? (hour.deep <= EARTH ? "earth" : "rock") : hour.round === "tunnel" || hour.round === "ring" ? "rock" : place);
/** The rock a ground lies on: ice in the caves' blue, any other its own. */
export const bedrockOf = (ground: Ground): Exclude<Ground, "ice"> => (ground === "ice" ? "salt" : ground);
export const DUSK: Hour = { gone: 0, round: "meadow" };

/** The scene with the middle of each block of the course, across the stage in its own pixels, and how far down it the blocks begin. */
export type CourseScene = StageScene & { /** Where what moves means something: each foe with what is said over him, and his plate. The room lies still there (skin/alive.ts). */ readonly told: readonly Rect[]; readonly spots: readonly number[]; readonly row: number; /** Where the blocks themselves begin under their cards, and how wide one is. */ readonly tread?: { readonly y: number; readonly w: number }; readonly hollow: { readonly x: number; readonly y: number }; /** It is the Mason's room, his cut stone about it. */ readonly yard: boolean; /** Wren has little health left. */ readonly low: boolean; readonly boss: BossSeen | null; /** The step that plays, or has just played, ends the fight. */ readonly over: boolean; readonly hole: HoleSeen | null; /** See `belowOf`; the shell's own `below` is how far the ground goes on under the stage. */ readonly climbedDown: readonly FigureId[]; /** See `ridesOf`. */ readonly rides: readonly FigureId[]; readonly hour: Hour; /** In the Work that wins the fight: where whoever falls last lies on the page after it, and how tall he stood there (last-fell.tsx). */ readonly lies?: LiesAt; /** A board of the lesson (next-board.ts). */ readonly board?: Board };
/** Which board of the lesson a stage is, counted by the shell's sessions; whether its mark is full, so that nothing of it is still to come; and while it is won, who stands on the next one. */
export type Board = { readonly nth: number; readonly done: boolean; readonly next: readonly StageFigure[] };
export const boardOf = (s: StageScene): Board | null => (s as Partial<CourseScene>).board ?? null;
/** The place of a body on the ground: whose, the middle of it, its foot, how tall whoever it is stood, and how the ground is cut off before it. */
export type LiesAt = { readonly art: string; readonly x: number; readonly y: number; readonly tall: number; readonly edge: Edge };
export const liesOf = (s: StageScene): LiesAt | null => (s as Partial<CourseScene>).lies ?? null;
/** Where who sleeps by the seam comes up out of his hollow (den.tsx), on the stage; null on a page that lays out none. */
export const hollowOf = (s: StageScene): CourseScene["hollow"] | null => (s as Partial<CourseScene>).hollow ?? null;
/** Who has climbed down from the stage's floor onto her course: the page has his feet lower by `BELOW` of his height. */
export const belowOf = (s: StageScene): readonly FigureId[] => (s as Partial<CourseScene>).climbedDown ?? [];
export const BELOW = .4;
/**
 * Who sits on another foe's back, drawn over that one until his own feet are on the ground: the Climber of Shell and
 * Climber (2026-12-24, as asked: "He is hit where he sits"). His feet are so far up that one's height, and so far behind its
 * middle, of its width; what is said over that one ends before him, so far (of its height) from its middle and up it: over
 * its head; and what is said over him stands so far (of his own height) over his feet. He lies there: of the height he
 * stands in, his body goes so far over and under them, and is so wide.
 */
export const ridesOf = (s: StageScene): readonly FigureId[] => (s as Partial<CourseScene>).rides ?? [];
export const RIDES = { up: .66, back: .16, says: { before: .3, up: .7 }, his: .42, lies: { over: .34, under: .12, wide: .7 } } as const;
export const toldOf = (s: StageScene): readonly Rect[] => (s as Partial<CourseScene>).told ?? [];
export const spotsOf = (s: StageScene): readonly number[] => (s as Partial<CourseScene>).spots ?? [];
export const hourOf = (s: StageScene): Hour => (s as Partial<CourseScene>).hour ?? DUSK;
/** Whether Wren has so little health left that it shows (skin/hurt.ts). */
export const lowOf = (s: StageScene): boolean => (s as Partial<CourseScene>).low === true;
export const yardOf = (s: StageScene): boolean => (s as Partial<CourseScene>).yard === true;
export const bossOf = (s: StageScene): BossSeen | null => (s as Partial<CourseScene>).boss ?? null;
export const overOf = (s: StageScene): boolean => (s as Partial<CourseScene>).over === true;
export const holeOf = (s: StageScene): HoleSeen | null => (s as Partial<CourseScene>).hole ?? null;
/** The page's own picture over the tops of the blocks, where the stage's does not reach (course.tsx `data-row-dust`): it begins so many of the stage's cells over the row, and is so many high. */
export const OVER_ROW = { up: 14, high: 26 } as const;
export const rowOf = (s: StageScene): number => (s as Partial<CourseScene>).row ?? s.rect.h;
export const treadOf = (s: StageScene): { readonly y: number; readonly w: number } => (s as Partial<CourseScene>).tread ?? { y: rowOf(s), w: 100 };
