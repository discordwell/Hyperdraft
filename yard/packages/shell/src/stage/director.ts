// The stage's choreography, with no Pixi in it: each figure is a Rig of keyframed channels, and each beat the stage is
// handed schedules moves on them. The Pixi side (app.ts, actors.ts) only reads a rig at a time and draws it, so a whole
// turn can be checked in a test by handing the director a replay's beats.
//
// Beats are the shell's words for what a moment means on screen (game.ts `Beat`): a game's cue table turns its log into
// them, and nothing here reads a game's events. Who a figure is comes from the game's stage scene (`StageFigure`): its
// art, which way it faces, its weight, and whether it fights, stands by or waits. How it looks when hit and when it
// falls comes from the game's stage table (`StageTable.looks`), and which poses it has from `StageTable.poses`.
//
// Times are stage milliseconds at Normal speed; driver.ts maps the replay's clock onto them, so Fast and a skip speed
// the stage up with the replay. The owner, 2026-12-07 (BRIEF 5.16): figures idle lightly, react when hit, and move when
// they attack.

import type { Away, Beat, FallHow, FigureId, Ground, Lies, OwnMove, StageFigure, StageScene, StageTable, Swing, WayOut, Weight } from "../game.ts";
import type { AttackBeat } from "./beats.ts";
import { Strikes, melee } from "./beats.ts";
import type { Ease } from "./motion.ts";
import { Channel, Steps, ease, strides } from "./motion.ts";
import { CLASS } from "./classes.ts";
import { VALUE } from "./light.ts";
import type { IdleSeed, Sample, SampleOpts } from "./rig.ts";
import { STAND_IN_LEAN, hash01, idleSeed, sample, shakeAt, smooth } from "./rig.ts";
import { CLEARS, CROSSES, DOORWAY, GETS_UP_MS, GOES_DOWN, MOVE_MS } from "./timing.ts";
import { ACT_LEAD, KILL_GAP, MOTION, SHAKEN, RIDES_HOME, blowPause, heavyBlow, stepOutMs } from "./weight.ts";
import { ARRIVE_FADE_MS } from "../ui/presence.ts";
import type { Carry, Whereabouts } from "./scenery.ts";

/** A figure's part in the picture: a fighter, a bystander (in the picture, not in the fight), or one still to come. */
export type FigureKind = StageFigure["kind"];

/** The beats of the rig, in ms at Normal. A blow lands on its cue's first frame, the frame its number shows. */
export const beat = {
  windUp: 100,
  ret: 150,
  /** A walk onto the stage or off it. */
  walk: 350,
  /** A fallen figure: holds its hit pose, turns ink (or stone), drains into its shadow. */
  inkAt: 100,
  drainAt: 140,
  gone: 400,
  /** The light finding a figure, and leaving it. */
  lightOn: 120,
  lightOff: 160,
  /** A status stamp lands on the figure (the overlay draws it) at this, and the figure jolts with it. */
  stampLand: 120,
  heal: 300,
  /** Reduced motion: every move is a cut with this hold. */
  reducedHold: 80,
  /** A slot sliding to its new place when the scene changes. */
  slide: 350,
  /**
   * A figure on wheels rolling to a new place, however far, so every car of a train takes the same time and none runs
   * into another: to a line of its own at another height (the picture is set again), and along the line it is on; and a
   * vehicle put down in another's place.
   */
  roll: 700,
  shunt: 320,
  couple: 260,
  /**
   * A figure that went down and stays (DefeatLook `stays`) lies where it fell this long before the scene's new place for
   * it takes it there, and is carried over this long, however far, so those that went down together go together.
   */
  lies: 400,
  carried: 400,
  /** A figure left behind (DefeatLook `slides`): px a ms at 1440 wide, and the least and most it takes. */
  behindPace: 1.5,
  behindLeast: 420,
  behindMost: 900,
  /** A walk to a new spot: 200 plus 600 per half stage, at most 900, with a 3 px bob every 280. */
  walkBase: 200,
  walkPerHalf: 600,
  walkMax: 900,
  walkBob: 3,
  walkBobPeriod: 280,
  /** A figure walking in brightens to full colour over this. */
  brighten: 250,
  back: 200,
  /** The cut when the picture changes: dip 120, hold 60 while the figures are restaged, up 120. */
  dipDown: 120,
  dipHold: 60,
  dipUp: 120,
  /**
   * A bystander leaving the picture slides 30 px to the nearest edge and fades over 600; one coming in fades in over
   * 300.
   */
  exit: 600,
  exitSlide: 30,
  enter: 300,
  /** A rim lights over 300. */
  rimOn: 300,
  /** A bystander flinches 4 px over 200 when a hit lands within a figure's width of it. */
  flinch: 200,
  flinchPx: 4,
} as const;

/** How long a walk of `dx` pixels takes on a stage `width` wide. */
export function walkMs(dx: number, width: number): number {
  return Math.min(beat.walkMax, beat.walkBase + (beat.walkPerHalf * Math.abs(dx)) / Math.max(1, width / 2));
}

/** Every fighter stands in a little light; the one acting gets the whole of it. */
export const POOL_REST = 0.55;

/** How far a sweep pulls back, in px at 1440 wide. */
const PULL = 22;
/** A man's blow reaches this far (px at 1440 wide); every class reaches its share of it. */
export const REACH = 110;
const DEG = Math.PI / 180;

/**
 * How each class winds up a blow, in px at 1440 wide and radians: how far it draws back, how far it rises (up is
 * negative), how far it leans back, and its squash (a crouch is positive, a heavy figure's rise a stretch). A heavy's
 * and a boss's wind-up draw back further and never stop moving before the blow.
 */
export const COIL: Readonly<Record<Weight, { readonly pull: number; readonly lift: number; readonly lean: number; readonly squash: number }>> = {
  small: { pull: 8, lift: 0, lean: 0, squash: 0.1 },
  medium: { pull: 30, lift: 0, lean: 5 * DEG, squash: 0.06 },
  heavy: { pull: 46, lift: -14, lean: 7 * DEG, squash: -0.07 },
  boss: { pull: 50, lift: -18, lean: 8 * DEG, squash: -0.08 },
};

/** A blow lands its pose this far into its victim (px at 1440 wide). */
const OVERLAP_PX = 24;
/** How much deeper one that strikes with its own body goes into one that answers with hers, as a share of her height. */
const MEETS = 0.07;
/** A wind-up never travels in less than this share of its class's reach, so a blow from close by still moves. */
const CLOSE_SHARE = 0.4;
/**
 * A blow carries its figure up to this many times its class's reach from where it stands, in the wind-up's travel; one
 * that has further to go steps out first (weight.ts `STEP_OUT`) and lunges its class's reach from there.
 */
const SLACK = 1.25;

/**
 * A figure walking out to strike, home again, along the stage to a new place, or in from an edge goes in strides
 * (motion.ts `strides`), off the floor mid-stride and landing with a squash, never sliding at an even pace. `ms` is a
 * stride's length walking, `bob` its lift by class (px at 1440 wide; lively half as high again), `squash` its landing.
 */
export const STRIDE = { ms: 150, bob: { small: 5, medium: 9, heavy: 8, boss: 7 } as Readonly<Record<Weight, number>>, squash: 0.025 } as const;

/**
 * One that climbs onto a carrier: how far each leap rises over the higher of its two ends, and how low it crouches in the
 * air, so its head is never over where it will be (shares of its height; a carrier stands high on the page, and there may be
 * no more room than that), how far it leans the way it goes, and how it comes down.
 */
const CLIMBS = { rise: 0.05, duck: 0.07, lean: 8 * (Math.PI / 180), lands: 0.13 } as const;

/** A slot's target moving less than this (px at 1440 wide) is a re-layout's hair, not a new place to slide to. */
const HAIR_PX = 3;
/** A raise pose shows at most this long before its blow. */
export const RAISE_MS = 220;
/** A wince before the figure's own raise returns to rest only when it would stand there this long (ms) first. */
const REST_MIN = 100;
/** A wince that goes on into a raise shows its hurt pose at least this long (ms). */
const WINCE_MIN = 60;

/** How much of its class's knock a scratch gives (game.ts Beat "hit" `light`). */
const LIGHT = 0.4;
/** How much of it an ordinary blow gives: between the least hit's three quarters and the whole that one of 12 or more does (`react`). */
const ORDINARY = 0.9;

/** What goes over from a sweep (game.ts Beat "attack" `sends`) is on its way this long, at the most this share of the wind-up, and is seen so long after it has landed: longer where it falls on them (`flies`), and lies there. */
const SENT = { ms: 270, share: 0.6, stays: 260, lies: 620 } as const;
/** A gun kicks so long after the shot has left it, in so long, and is back where it was so long after that, ms. */
const KICKS = { after: 34, by: 26, home: 260 } as const;
/** The smoke of a shot that flies hangs this long. */
const SMOKE_MS = 700;
/** The stage punch shakes and settles over this long (long enough to see at 30 frames a second). */
const PUNCH_MS = 260;
/** A boss holds its defeat pose this long before it crumples and goes (its fall 400 to 800 ms). */
const BOSS_FALL = 400;
/**
 * A figure falls into a defeat pose over this long: the new pose starts where the one before had its head and comes
 * down faster and faster.
 */
export const FALL_MS = 120;
/**
 * A figure with a defeat pose that is no boss holds it this long after it lands, then goes; its going runs on past the
 * beat.
 */
const FALLEN_HOLD = 170;
const FALLEN_DRAIN = 220;
/** A figure with no defeat pose crumples over this long, from 60 ms past its fall's look (its squash and its lean). */
const CRUMPLE_MS = 280;
/** How far over one lies that will get up again, and how much of its light it keeps. */
const LIES = { turn: 78 * DEG, light: 0.42 } as const;
/**
 * One goes over to where it lies for good (StageFigure.lies): how long it is on its way down, how high it is thrown as a
 * share of its height, and the last give as it lands. One in the air already comes down out of that throw, no sooner than
 * `least`.
 */
const LAID = { ms: 460, up: 0.2, least: 300, gives: 90, by: 0.03 } as const;
/** One lying there that is to go after all lies on this long, then fades in the dark, or at once and sooner as another comes in. */
const LIES_ON = { still: 700, fades: 400, clears: 240 } as const;
/** One felled by a blow built up to is thrown this share of his height for the biggest of them, and lifted this share on the way. */
const THROWN = { far: 0.6, up: 0.2 } as const;
/**
 * Where one comes to lie among others who lie there: so much of his height clear of them, up to `on` of it further than he
 * was thrown to be so, or `back` of it nearer; one whom no blow has thrown, either way.
 */
const APART = { clear: 0.07, on: 1.2, back: 0.2, either: 0.6 } as const;
/** So long at the most is one thrown by a blow in the air, ms: whoever takes longer to go down does the rest of it on the ground. */
const TOSSED = 600;
/** Whoever ends a fight goes on past the one it struck, this share of his height, and rolls to a stop there: down on the ground he stood on, `down` ms after it leaves him. */
const PAST = { far: 0.9, ms: 620, down: 420 } as const;
/**
 * Where it stops there: `past` of its height beyond where he ends as he lies, or nearer where the picture ends, with `room` of
 * it free to either side at the least, and no nearer to where its blow ended than `on` of his height, so it always goes on
 * past him. One whose body does not say how it lies takes `lies` of its own height to either side.
 */
const STOPS = { past: 0.8, room: 0.5, on: 0.35, lies: 0.5 } as const;
/**
 * The picture that travels with whoever ends a fight (game.ts `StageScene.travels`): it is in its place, and down at its foot,
 * `nears` after it sets out, sooner than they are in theirs, so that they are never past its edge. `inside`: how far within its edge they come to rest, and `beyond`
 * how much of the place past the stage's edge it may show, as shares of the stage's width; `half`: half of one who stands,
 * as a share of their height; `lies`: how far back from where they stood one lies who is down for good, of theirs.
 */
const TRAVELS = { nears: 380, inside: 0.05, beyond: 0.28, half: 0.42, lies: 1.1 } as const;
/** After the pause of its blow a figure comes back up out of it once, over this long. */
const RISES_MS = 240;

/** A blow's light `ms` after it landed, 0 to 1: it falls to half while the two are held at it, then to nothing. */
const lightOf = (ms: number, hs: number): number => (ms < hs ? 1 - (0.5 * ms) / hs : 0.5 * Math.max(0, 1 - (ms - hs) / RISES_MS) ** 2);

/** A light of the whole stage from `t0` to `t1`, `peak` at its brightest: a blow's, held `hs` ms, or a fall's (null), which goes out evenly. */
type Glow = { readonly t0: number; readonly t1: number; readonly peak: number; readonly hs: number | null };
/** One the ground goes from under and who keeps his feet: thrown back as by a blow of so much, that far of his height, in so long. */
const REELS = { amount: 9, force: 0.8, ms: 110, far: 0.12 } as const;
/** A hit figure's drawing keeps this far inside the stage's edge behind it, past its idle's sway. */
const KNOCK_MARGIN = 3;

/**
 * A fall's times from its start (a killing blow's pause past): when its going's look begins (`at`), how long that runs
 * (`goes`, after `beat.drainAt`), and when the figure is gone. A figure with a defeat pose that is no boss falls into it,
 * holds it and drains; a boss holds its pose before it crumples; the rest crumple at once. Each stands `after` longer
 * first (game.ts `looks` `goesAfter`).
 */
function fallTimes(falls: boolean, boss: boolean, after = 0): { readonly at: number; readonly goes: number; readonly gone: number } {
  const at = after + (falls && !boss ? FALL_MS + FALLEN_HOLD - beat.inkAt : boss ? BOSS_FALL : 0);
  const goes = falls && !boss ? FALLEN_DRAIN : beat.gone - beat.drainAt;
  return { at, goes, gone: at + beat.drainAt + goes };
}
/** The blow a figure took last, for one that answers it with its own body (game.ts `HitLook`, or cinema/scene.tsx `Cast.answers`). */
export type Struck = {
  /** How long ago, in stage ms. */
  readonly ms: number;
  /** The way it was thrown: 1 to the right. */
  readonly toward: 1 | -1;
  /** How hard it was for one of its size, 0 to 1. */
  readonly hard: number;
  /** How big it was for anybody, 0 to 1. */
  readonly big: number;
  /** Whether it may flash: one of a ripple does not, nor a fourth blow in a second. */
  readonly flash: boolean;
  /** Its Block stopped all of it, and it stands behind that (game.ts `StageLook.blocks`). */
  readonly held?: true;
  /** How long what struck it lies on its body before it is thrown off it, ms, where that has a body of its own to lie there with. */
  readonly on?: number;
  /** For that long it is held instead, and pulled to whoever has hold of it, who then lets it go (game.ts Beat "attack" `pulls`). */
  readonly pulled?: true;
  /** And shaken meanwhile, there and back twice (weight.ts `shaken`). */
  readonly shaken?: true;
};
/** The way a figure is on along the stage to a new place, or has just come to the end of, for the same. */
export type Walked = {
  /** Since it set off, in stage ms, and how long the way takes. */
  readonly ms: number;
  readonly of: number;
};
/** How a body that goes on legs of its own is carried (cinema/scene.tsx `Cast.gait`): how long a stride of it is at the most, ms, and how far each jolts the ground, px. */
export type Gait = { readonly stride: number; readonly jolt: number };
/** When a body that falls by itself knocks on the ground (cinema/scene.tsx `Cast.falls`), ms from the end of the blow's stop, and how hard, 1 for a man's whole weight. */
export type Knock = { readonly at: number; readonly hard: number };
/**
 * What the stage tells a figure (cinema/scene.tsx `Cast`): `struck` and `walked` one whose look answers with its own body;
 * the rest one that goes and falls by itself, in place of the stage's own bob, lean and topple.
 */
export type Told = {
  readonly struck: Struck | null;
  readonly walked: Walked | null;
  /** The strides it is in the middle of: how many are done, of how many, which way across the stage, 1 to the right, and whether it is off for good; and how far it has gone of how far it goes in them, in its heights. */
  readonly steps?: { readonly at: number; readonly of: number; readonly way: 1 | -1; readonly off?: true; readonly gone?: number; readonly all?: number };
  /**
   * Its blow: from 0 at rest to .5 drawn back to its furthest, there on its way to whom it strikes, to 1 as it lands (from
   * one blow of several to the next, back to .5 and up to 1 again); how much of it is still on it afterwards, 1 to 0; how it
   * strikes, and what with, where the game has said (game.ts Beat "attack" `with`); and once it is on its way, how much
   * higher than it the one it strikes stands, and how tall that one is, in its heights. For one that strikes with its own
   * body (`Cast.strikes`) also how far through the time it is held there it is, 0 to 1; how far the stage has carried it
   * since it set out for the blow, and since that landed, in its heights, forward; and how far a Block has thrown it off,
   * 0 to 1. An act of its own that strikes nobody is one too, where it has a word: `at` 1 is the middle of it. `again`: it
   * has struck already, and this is the next blow of several. One that shoots is told of whom it shoots from the start, and
   * how far before it that one stands (`away`), for it aims as it comes. `till`: how long it is until it lands, in the time
   * it takes to come round from where it was drawn back to.
   */
  readonly swing?: { readonly at: number; readonly left: number; readonly by?: Swing; readonly with?: string; readonly held?: number; readonly went?: number; readonly gone?: number; readonly off?: number; readonly rises?: number; readonly tall?: number; readonly away?: number; readonly again?: true; readonly till?: number };
  /** It shoots or throws from where it stands: how far it is into that is the stage's own `attack`. */
  readonly shoots?: true;
  /** Its fall: how long it has been falling, and how much of that is left on one that gets up, 1 to 0; and how far through the time that takes it is, 0 to 1. `back`: it is known as it goes over that it will be up again by itself. */
  readonly felled?: { readonly ms: number; readonly left: number; readonly up?: number; readonly back?: true };
  /** What it will strike with next, as the scene has it (game.ts StageFigure `ready`). */
  readonly ready?: string;
  /** How it stands in the fight, as the scene has it (game.ts StageFigure `mood`). */
  readonly mood?: Readonly<Record<string, number>>;
  /** The picture it has up for all to see, by its address (game.ts StageFigure `shows`). */
  readonly shows?: string;
  /** For one that watches (`Cast.watchful`): the move of its own (game.ts Beat "pose") that the one it faces is in the middle of, when that began and how long ago. */
  readonly saw?: { readonly name: string; readonly began: number; readonly ms: number };
  /** Its way home on wheels from a blow (game.ts Beat "attack" `rides`): when it set out, how long ago that is and how long the way takes, ms, and how far it has come of how far it goes, in its heights. Told until it has settled in its place, and no more once a blow has met it on the way. */
  readonly home?: { readonly began: number; readonly ms: number; readonly of: number; readonly gone: number; readonly all: number };
  /** It stands over one its blow has ended (game.ts Beat "hit" `ends`): how far it has come to look down at them, 0 to 1. */
  readonly over?: number;
};
/** How long a blow is still on the body of whoever struck it. */
const SWING_LEFT_MS = 260;
/** How far one that strikes with its own body steps into its blow from where its way to its victim ends, as a share of its height. */
const STEPS_IN = 0.14;
/**
 * How long what one strikes with that has a body of its own lies on one that answers with its body, ms at Normal, and how
 * long the throw after it takes. Regression (a stranger's film, 2026-12-23): she was thrown back on the very frame it
 * landed, so a bayonet, a rifle's butt and a crate all ended in the air before her.
 */
const TOUCHES = { ms: 90, throws: 50 } as const;
/** One a blow ends (game.ts Beat "hit" `ends`) is thrown back from it over `ms`, at Normal, through the air and down, and lies there on its back, all of it on the stage: as `long` as that, in its heights, from where its feet stood. */
const THROWS_DOWN = { ms: 240, long: 1.1 } as const;
/**
 * One that takes hold of whom it strikes (game.ts Beat "attack" `pulls`): how long it has it, ms at Normal, how soon it
 * pulls, a share of that, and how far, as a share of the height of whom it has. (The owner's watcher, 2026-12-23: "a grab
 * holds her ... she is stopped, or pulled towards him; then he lets go".)
 */
const PULLS = { ms: 170, from: 0.2, far: 0.17 } as const;
/** One that shakes whom it has hold of has it for so long, ms at Normal, and pulls it to and fro so far, as a share of the height of whom it has. */
const SHAKES = { ms: 320, far: 0.16 } as const;
/**
 * Whoever has ended one with his blow and stands over them (game.ts Beat "hit" `ends`): how long after it has let go of
 * them he sets out, as they come down, ms at Normal; how far from where they stood his middle is then, and how far a step
 * of his way there takes him, shares of his height; and the longest he is on it, ms at Normal.
 */
const STANDS_OVER = { sets: 180, far: 0.3, step: 0.5, longest: 1700 } as const;
/** A scene that has him so near to where his steps take him, a share of his height, means that place. */
const NEAR_ENOUGH = 0.05;
/** So long before he is there he begins to look down at them, and so long he takes over it, ms at Normal. */
const LOOKS_DOWN = 240;
/** One on its way out is past another once it is this much further on, a share of its height. */
const PASSES = 0.35;
/** How long an act that strikes nobody is held by one that strikes with its own body, ms: nothing waits for it. */
const SHOWN_MS = 380;
/** One that drew back before it set out (game.ts Beat "attack" `raises`) strikes in the last of its way, ms at Normal. */
const STRIKES_MS = 90;
/** When in a move that comes out of the dark (game.ts `OwnMove` `dark`) it comes into the light, and for how long, as shares of the move. */
const OUT_OF_DARK = { from: 0.25, over: 0.5 } as const;
/** And when one that goes into the dark by a move of its own is lost to sight, in the same shares. */
const INTO_DARK = { from: 0.4, over: 0.6 } as const;
/** How far one that draws back on its own spot goes back, as a share of its height, and leans back, and how it leans into its way out. */
const DRAWS = { back: 0.07, lean: 0.1, into: 0.16 } as const;
/** How far one whose blow a figure's Block threw off is thrown back (game.ts `StageLook.blocks`), as a share of its height, and leans with it. */
const THROWN_OFF = { back: 0.16, lean: 0.14, ms: 90 } as const;
/** How long after the stop of its last blow one who is to be home by a time (game.ts Beat "attack" `home`) sets off. */
const TURNS_MS = 110;
/** How far one that will ride home goes on into whom it struck until it kicks off him, in its heights. */
const PRESSES = 0.05;
/** How far before its place one that rides home hops up on to it, at the least, and how far before the edge of what it stands on, in its heights. */
const RIDES_FROM = 0.6, RIDES_CLEAR = 0.3;
/** How long the mark of a Block that leaves its figure standing is seen, ms. */
const GUARDED_MS = 240;
/** A body going home on its own legs takes this much longer over each stride than on its way to a blow. */
const HOMEWARD = 1.4;
/** The longest a stride is on the way in, ms, and how much harder than those before it the last of them jolts the ground. */
const LONG_STRIDE = 240, LAST_JOLT = 1.3;
/** How long it is told of a way it has come to the end of. */
const WALKED_MS = 400;
/** How long the stage tells a figure of a blow, how big a blow is the hardest, and what each class makes of the same one. */
const STRUCK = { ms: 600, most: 16, takes: { small: 1, medium: 1, heavy: 0.5, boss: 0.3 } } as const;
/** With motion off whoever answers a blow with its own body stands in it as long as its number does: as it is so long after a blow, no less hard than so, and in so much of its light. */
const STILL = { ms: 90, hard: 0.5, light: 0.5 } as const;
/** How the one a blow is for stands, as it is for whoever strikes it: how much higher, and how tall, in his heights. */
export type Aimed = { readonly rises: number; readonly tall: number };
const howHard = (weight: Weight, amount: number): Pick<Struck, "hard" | "big"> => {
  const big = Math.min(1, amount / STRUCK.most);
  return { hard: big * STRUCK.takes[weight], big };
};
/** A move of a figure's own at a moment, as its `pose` beat named it (game.ts Beat "pose"). */
export type Act = {
  /** The name its beat gave it: a play's is the card's art slug. */
  readonly name: string;
  /** When it began, in stage ms: the same move twice running is two. */
  readonly began: number;
  /**
   * How far through it is: 0 as it begins, 0.5 on the frame its first blow lands, held there while its others land, 1 home
   * again. A move that strikes nothing, and one whose beat gave its time, runs evenly from 0 to 1.
   */
  readonly at: number;
  /**
   * The one its next blow strikes, or whom it is aimed at, or null: how far across (right is positive) and up its feet
   * stand from the figure's own place, and how tall it is, in the units the figure is built in (its own height). Between
   * two blows it goes from the one to the other; after the last it stays the last one's. `who`: the figure's id, that
   * of the one it is on its way to.
   */
  readonly to: { readonly across: number; readonly up: number; readonly tall: number; readonly who?: FigureId } | null;
  /** How many of its blows have landed, of how many, and how far it is, 0 to 1, from the last of them to the next (0 with none to come). */
  readonly blows: { readonly landed: number; readonly of: number; readonly next: number };
};

/** A blow to come, on the stage's clock: on whom, when it lands, its hit's window and the pause it holds. */
export type Landing = { readonly who: FigureId; readonly t: number; readonly dur: number; readonly pause: number };

/**
 * Whose figure an art's key says, without how it stands (the words behind a `+`, for a stage whose figures stand another way
 * and are not built anew: cinema/scene.tsx `Cast.becomes`). Regression (filmed, 2026-12-24): a man who had been set for a
 * blow counted as another figure once he was not, so he ran into the cage drawn at a third of his size from the first frame.
 */
export const figureIn = (art: string): string => art.split("+")[0]!;

/** Where a figure stands, as `Act.to` is reckoned from it: its feet and its height, in px. */
type Spot = { readonly x: number; readonly y: number; readonly tall: number };

/** A move under way or to come. */
type Move = {
  readonly name: string;
  readonly t0: number;
  /** When it is home again by itself. How far through it is is reckoned to this, so a cut to come never hurries it. */
  end: number;
  /** When it stops: at its `end`, before it where another move or a hit cuts it, or never where it `stays`. */
  t1: number;
  /** Its time is its beat's own (`ms`): it runs evenly, whatever it strikes. */
  readonly even: boolean;
  /** How the stage plays it (DirectorEnv.plays). */
  readonly plays: boolean | "goes";
  /** Cut away from its end: the figure still has its way home. */
  cut: boolean;
  /** Whom it is aimed at where it strikes nobody. */
  aim: readonly FigureId[];
  readonly blows: readonly Landing[];
  /** Where each it is aimed at stood last, for one that is gone. */
  readonly spots: Map<FigureId, Spot>;
};

/** A figure no blow is on; and how far a blow bends one whose Block stopped it whole. */
const UNBENT = { bend: 0, light: 0 } as const;
const BRACED = 0.18;

/** How long a figure takes home from a move that ended or was cut away from its place. */
export const HOME_MS = 200;

/** How long a figure settles on in a pose a `pose` beat gave it before it goes back to rest. */
const SETTLE_MS = 700;
/** A hit of this much or more that gets through puts a figure with a stagger pose on one knee. */
export const STAGGER_AT = 15;
/**
 * A change of pose after a blow (into a recover pose, back to rest) is blended this many ms for each px its head
 * travels, so with the blend's ease the head moves at most about 4 px in a 60 Hz frame (BRIEF 5.16: "the head never
 * jumps more than a few pixels in a frame"). Never under 120 ms or over 480. Without the heads' places, 180 ms.
 */
export const BLEND = { perPx: 6, min: 120, max: 480, unknown: 180 } as const;
/** A recover pose shows as drawn this long between coming in from the hit and going back to rest. */
export const RECOVER_HOLD = 60;

export type Shake = { readonly t0: number; readonly ms: number; readonly amp: number; readonly every?: number };
export type Walk = { readonly t0: number; readonly t1: number; readonly period: number; readonly amp: number; readonly squash?: number; /** In strides of its own (`Told.steps`). */ readonly own?: true };

export type Rig = {
  /** Whose it is. It changes only where a figure goes on under another name (`carryOn`). */
  who: FigureId;
  kind: FigureKind;
  /** The art table's figure key: what it is drawn as. */
  art: string;
  /** Drawn in the ground's dark ink with a pale rim: a figure past the light. */
  dark: boolean;
  /** Its line in a crowd, the foremost 0 (`StageFigure.line`). */
  line: number;
  /** With no keyline round it (`StageFigure.bare`). */
  bare: boolean;
  /** What it will strike with next (StageFigure.ready), or null; and the blow it had given last as that was said, for it stands ready only until it has struck, unless it has no other way to stand (`staysReady`). */
  ready: string | null;
  staysReady: boolean;
  readyFrom: Rig["swung"];
  /** How it stands in the fight (StageFigure.mood), or null. */
  mood: Readonly<Record<string, number>> | null;
  /** The picture it has up (StageFigure.shows), or null. */
  shows: string | null;
  /** The pose it stands in at rest: the first of its poses. */
  rest: string;
  /** Every pose it has, its idle first (StageTable.poses). */
  poses: readonly string[];
  /** The poses it has a picture of (ArtTable.figure): any other is its stand-in, leaning as the pose would (rig.ts). */
  pictured: ReadonlySet<string>;
  /** How it takes a hit and how it goes down (StageTable.looks). */
  looks: ReturnType<StageTable["looks"]>;
  /** How bright a fighter stands (StageFigure.value). */
  bright: number;
  /** The figure it stands on and moves with (StageFigure.rides), or null. */
  rides: FigureId | null;
  /** Each pose drawn off the ground, its height above the feet as a share of the idle height (StageFigure.lifts). */
  lifts: Readonly<Record<string, number>>;
  /** How high its drawings are, in its height (StageFigure.drawn). */
  drawn: number;
  /** +1 faces right, -1 faces left: the way toward the other side. */
  side: 1 | -1;
  /** How it breathes, winds up, reaches and takes a blow. */
  weight: Weight;
  /** Its own breath's rate and phase, from who it is, so a row never breathes in step. */
  seed: IdleSeed;
  height: number;
  feetY: number;
  /** Feet x. */
  readonly slot: Channel;
  /** Toward the other side: pull-back is negative, the lunge positive. */
  readonly lunge: Channel;
  /** Away from the other side. */
  readonly knock: Channel;
  /** Up is negative. */
  readonly lift: Channel;
  /** 1 while it is turned round, to go the way it does not face. */
  readonly about: Channel;
  /** Up at a victim on higher ground (StageTable.looks `leaps`): px, up is negative. One that `swerves` has its ground go with it. */
  readonly leap: Channel;
  /** Positive squashes (shorter, wider), negative stretches. */
  readonly squash: Channel;
  /** Radians, positive leans toward the other side; drawn as a skew about the feet, so props stay straight. */
  readonly tilt: Channel;
  /** Radians, positive turns toward the other side: a small figure's tumble in the air. */
  readonly spin: Channel;
  /** 1 while it lies over, having acted (StageFigure.turned), 0 upright. */
  readonly turn: Channel;
  /** The chest's rise and the head's nod beyond the breath, as shares of the height. */
  readonly rise: Channel;
  readonly nod: Channel;
  readonly pose: Steps<string>;
  /** Solid ink: the ink defeat. */
  readonly ink: Steps<boolean>;
  /** Turned to stone: the stone defeat. */
  readonly stone: Steps<boolean>;
  /** 0 to 1: how much of a fallen figure has drained into the floor, from the top. */
  readonly drain: Channel;
  /** 0 to 1: how far two tinted copies of it have slipped out of register (the split defeat). */
  readonly split: Channel;
  /** The light on the floor under it, 0 to 1 (`POOL_REST` at rest, 1 for the one acting). */
  readonly pool: Channel;
  /** Pixels added to its feet's y: a walk from a raised spot comes down to the floor as it goes. */
  readonly dy: Channel;
  /** A multiplier on its size. */
  readonly grow: Channel;
  /** How much of its size it has come out at, from its feet up: 1 but for one stepping out of a way (`stepOut`). */
  readonly whole: Channel;
  /**
   * Its value, 1 as drawn: a bystander a little darker, a waiting figure a fifth, an arrival brightening as it walks
   * in.
   */
  readonly value: Channel;
  /** Its rim, 0 unlit to 1 lit (a figure past the light). */
  readonly rim: Channel;
  /** How much of it shows: a bystander fades in and out of the picture. */
  readonly alpha: Channel;
  shake: Shake | null;
  /** The hit flash's window (48 ms, at most 3 a second). */
  flash: { readonly t0: number; readonly t1: number } | null;
  walk: Walk | null;
  /** When it leaves the stage (fallen or fled), or null while it stays. */
  leaveAt: number | null;
  /** Only the scene took it away (`exit`): it stays if the scene has it again before it is gone, which one that fell does not. */
  taken: boolean;
  /** Falling, until when its plate stays where it stood (`StageTable.looks` `plateStays`). */
  plateUntil: number;
  /** Until when it lies where it went over, or is getting up from there: it turns about its feet, and never idles. */
  lowUntil: number;
  /** When one the ground went from under gets up by itself; null for one who lies for good, or stands. */
  wakes: number | null;
  /** When one that lies there began to go over, or null for one on its feet. */
  fellAt: number | null;
  /** Whether it is known of its last fall that it gets up again from it by itself (`Told.felled` `back`). */
  forNow: boolean;
  /** How far it has come down onto the ground it stood on, 0 on its feet to 1 as it lies there. */
  readonly down: Channel;
  /** One that fell by itself getting up: since when, and when it had begun to fall. */
  rose: { readonly t: number; readonly fellAt: number } | null;
  /** When its last blow landed, and how long it was held there. */
  landed: { readonly t: number; readonly hs: number } | null;
  /** Hits thrown in this attack. */
  hits: number;
  /** Blows thrown in this fight, so a figure with two attack poses takes them by turns. */
  blows: number;
  /** How far it went toward its victim before its blow, 0 when it struck from where it stood. */
  approach: number;
  /** It strikes from its place with what reaches there by itself (game.ts Beat "attack" `stays`). */
  stays: boolean;
  /** How this attack's blows are thrown, set as it starts; null outside an attack. */
  throws: Swing | null;
  /** How long what this attack shoots is on its way (game.ts Beat "attack" `flies`), 0 for one that lands as it leaves. */
  flies: number;
  /** Whom this attack strikes, first first. */
  targets: readonly FigureId[];
  /** The blows its attack still has to throw: before the last, its victim holds its knock and pose. */
  strikes: number;
  /** A sweep: it swept once and stays forward for the rest of its hits. */
  swept: boolean;
  /** Its last blow ends the fight: it goes on past whom it strikes (game.ts Beat "attack" `past`). */
  past: boolean;
  /** Since when it rolls on from there, its blow behind it, or null. */
  rolls: number | null;
  /** The blows landed on it in a row: the knock builds 1, 1.5, 2 times while one attacker keeps hitting. */
  chain: { readonly by: FigureId | null; readonly n: number; readonly until: number };
  /** The last hit it took, so a fall in the same moment makes it a killing blow's. */
  took: { readonly t: number; readonly amount: number; readonly blocked: boolean; readonly by: FigureId | null; readonly hs: number; readonly through: number; readonly force?: number; /** No blow: it bends him, and no light is on him. */ readonly dark?: true } | null;
  /** The last blow it answers with its own body, from when; `still`: with motion off, held in it until then (`STILL`). */
  struck: (Omit<Struck, "ms"> & { readonly t0: number; readonly still?: number }) | null;
  /** The last way it went along the stage (`walkedBy`). */
  walked: { readonly t0: number; readonly of: number } | null;
  /**
   * Its attack's wind-up still to come: from when, to the blow, and the earliest its raise pose may show. A reaction
   * before the blow (a status, a guard) plays first and the wind-up is laid again after it, so neither erases the
   * other.
   */
  coil: { readonly from: number; readonly blow: number; readonly raise: number } | null;
  /** Where it goes aboard once its attack's last blow has landed (`climb`), or null. */
  boards: StageFigure | null;
  /** The blow on its own body, of one that has a gait: drawn back from `from` to `up`, held so to `goes`, struck on `blow`; `on`: it comes from the blow before. */
  swung: { readonly from: number; readonly up: number; readonly goes: number; readonly blow: number; readonly on: boolean; /** It is held in it until then, before the blow has landed or where it lands on nobody. */ readonly shown?: number } | null;
  /** What it strikes with, by its attack's `with`. */
  using: string | null;
  /** It takes hold of whom it strikes, and shakes it (game.ts Beat "attack" `pulls`, `shakes`). */
  pulls: boolean;
  shakes: boolean;
  /** When a Block threw its last blow off, or null. */
  thrown: number | null;
  /** When it is there to stand over one its blow has ended, or null; and whether the scene has it stand so (game.ts `StageFigure.over`). */
  standsOver: number | null;
  overThem: boolean;
  /** How long it stands where it struck for its next attack, ms at the most (game.ts Beat "attack" `holds`). */
  holds: number | null;
  /** When it is in its place again after its last blow, ms from it, where its attack says (game.ts Beat "attack" `home`). */
  back: number | null;
  /** How far this side of whom it struck last it comes down as it rides home, in its heights, or null for one that walks (game.ts Beat "attack" `rides`); and that way, once it is on it. */
  wheels: number | null;
  homeward: { readonly t0: number; readonly ms: number } | null;
  /** When whoever struck it kicked off it to ride home, or null. */
  kicked: number | null;
  /** When the stage first drew it, on the page's clock: its breath starts from there, so a room starts out of step. */
  born: number;
  /** When it gets home from a blow struck away from its place (stage time), -Infinity when it is not on its way; and when it set out. */
  homing: number;
  homeFrom: number;
  /** Until when one that went down and stays lies where it fell (`beat.lies`). */
  lies: number;
  /** How it lies where the scene has it lie (StageFigure.lies), from when and where it goes there, and how far over it is: 0 as it stood, 1 lying. */
  laid: Lies | null;
  wentOver: { readonly t: number; readonly x: number; /** How far the ground had brought it by then (scenery.ts `Carry.brought`). */ had?: number } | null;
  readonly over: Channel;
  /** A fall into the pose cut to at `t0`, coming down from the pose before: or null. */
  fall: { readonly t0: number; readonly ms: number } | null;
  /** Its own moves, under way, to come, or just over, in order: each ends before the next begins (`actAt`, `awayAt`). */
  acts: readonly Move[];
  /** Its attack is struck in a move that carries it there and home by itself: no step out, lunge or walk home of the stage's. */
  carried: boolean;
};

/**
 * Transient marks the stage draws over the figures, as data. `impact`: where a blow lands, a starburst at the victim's
 * front `high` of its height up, `size` its radius at 1440 wide; a killing blow's throws flecks; `by`: the striker
 * whose pose's far end marks the spot; `starred`: that pose has the star drawn there, so only its lines fly out; `over`: shot from another line than its victim's, over whose front no blow comes, so
 * it lands on the body; `goes`: whoever it is on stays in the drawing he is in and moves on, and it goes with him, on the spot of him it burst on. `guard`: a blow Block stopped, an arc at the contact point. `muzzle`: a shot's
 * star at the shooter's front. `shot`: one whose beat has it fly (game.ts Beat "attack" `flies`), in place of those: it
 * leaves at `t0`, lands on `to` at `lands`, and its smoke hangs until `t1`. `throw`: a thing thrown, in flight from `who` to `to`; `tracer`: a shot's line at
 * lively. `dust`: at the feet, for a landing, a footfall, a fall, the floor under a heavy blow. `jolt`: nothing on the
 * figure: the whole stage lit and pushed in, `force` 0 to 1.
 */
export type Fx =
  | { readonly kind: "smear"; readonly who: FigureId; readonly t0: number; readonly t1: number }
  | { readonly kind: "impact"; readonly who: FigureId; readonly t0: number; readonly t1: number; readonly high: number; readonly size: number; readonly kill: boolean; readonly toward: 1 | -1; readonly force?: number; readonly by?: FigureId; readonly starred?: true; readonly over?: true; readonly goes?: true }
  | { readonly kind: "guard"; readonly who: FigureId; readonly t0: number; readonly t1: number; readonly high: number; readonly toward: 1 | -1; readonly by?: FigureId; readonly over?: true }
  | { readonly kind: "muzzle"; readonly who: FigureId; readonly t0: number; readonly t1: number }
  | { readonly kind: "sent"; readonly who: FigureId; readonly to: FigureId; readonly what: string; readonly falls?: number; readonly t0: number; readonly lands: number; readonly t1: number }
  | { readonly kind: "shot"; readonly who: FigureId; readonly to: FigureId | null; readonly t0: number; readonly lands: number; readonly t1: number }
  | { readonly kind: "throw"; readonly who: FigureId; readonly to: FigureId; readonly t0: number; readonly t1: number }
  | { readonly kind: "tracer"; readonly who: FigureId; readonly to: FigureId; readonly t0: number; readonly t1: number }
  | { readonly kind: "dust"; readonly who: FigureId; readonly t0: number; readonly t1: number; readonly size: number }
  | { readonly kind: "jolt"; readonly who: FigureId; readonly t0: number; readonly t1: number; readonly force: number };

/** What the director reads from the game's stage table, and from the figures as the stage has drawn them. */
export type DirectorEnv = {
  /** The poses an art key has, its idle first (StageTable.poses). */
  readonly poses: (art: string) => readonly string[];
  readonly looks: (art: string) => ReturnType<StageTable["looks"]>;
  /**
   * Whether the art table has a picture of `art` in `pose` (ArtTable.figure); without one the stand-in leans as the
   * pose would.
   */
  readonly pictured: (art: string, pose: string) => boolean;
  /**
   * How far a figure's drawing in `pose` reaches from its feet toward the other side, in px as drawn (actors.ts
   * `front`), or null until loaded; without it a blow's contact is reckoned from the figures' heights. `using`: what it
   * strikes with, where its attack has said (game.ts Beat "attack" `with`).
   */
  front?(who: FigureId, pose: string, using?: string | null, by?: Swing | null, to?: Aimed): number | null;
  /** How high above its feet that furthest point stands, in px as drawn (actors.ts `endUp`). */
  endUp?(who: FigureId, pose: string): number | null;
  /**
   * How far a figure's drawing in `pose` reaches behind its feet, in px as drawn (actors.ts `back`), or null until
   * loaded.
   */
  back?(who: FigureId, pose: string): number | null;
  /** Where the top of a figure's head stands in `pose`, from its feet, in px as drawn at rest (actors.ts `headIn`). */
  head?(who: FigureId, pose: string): { readonly x: number; readonly up: number } | null;
  /** How the game's scenery has a figure ride this frame (stage/scenery.ts), or null to leave it to the shell. */
  sway?(who: FigureId): Carry | null;
  /** Whether a figure is drawn where it stands (actors.ts `seen`): false while its picture is still coming. Absent: it is. */
  seen?(who: FigureId): boolean;
  /**
   * Whether the stage has a move of `who`'s own by this name: played on the spot over the stage's own step out and lunge,
   * or one that `goes`, carrying the figure to whom it strikes and home by itself. Absent: none, and every pose is only a
   * pose.
   */
  plays?(who: FigureId, name: string): boolean | "goes";
  /**
   * How `who` is drawn, as shares of its height: one unit of its model, how far over its place its feet are, and how tall
   * it is. `Act.to` is reckoned by it, so a figure that goes where it says stands on whom it strikes. Absent: 1, 0 and 1.
   */
  drawn?(who: FigureId): { readonly unit: number; readonly foot: number; readonly tall: number };
  /** How `who` goes on legs of its own, or null for the stage's bob. Absent: null. */
  gait?(who: FigureId): Gait | null;
  /** Whether `who` strikes with its own body: its lean, its hop and its weight are its own, and the stage carries it and no more. Absent: not. */
  strikes?(who: FigureId): boolean;
  /** Whether `who` has somebody on it who gives the order for its blow, and so is told of that (`Told.swing`), while the stage goes on moving it as any other. Absent: not. */
  manned?(who: FigureId): boolean;
  /** How far to the right of where the stage has it `who` is seen, in px: its parts that go along with it go there. Absent: not. */
  apart?(who: FigureId): number;
  /** Whether `who` answers a blow with its own body (`Told.struck`), whatever its look. Absent: only as its look has it. */
  answers?(who: FigureId): boolean;
  /** Whether `who` watches the one it faces, and is told of its moves (`Told.saw`). Absent: not. */
  watches?(who: FigureId): boolean;
  /** How far left and right of its place `who` will lie once it has gone down by itself, in stage px, below 0 to the left; null where nobody can say. Absent: null. */
  lain?(who: FigureId): readonly [left: number, right: number] | null;
  /** When `who` knocks on the ground as it goes down by itself, or null for the stage's topple; `back`: where it will be up again from it (`Told.felled`). Absent: null. */
  falls?(who: FigureId, back?: boolean): readonly Knock[] | null;
  /** Whether it goes down from where its feet are: the blow that fells it throws it neither up nor back. Absent: it is thrown. */
  stays?(who: FigureId): boolean;
  /** How long it takes to get up again from there by itself, ms, or null for as long as any other. */
  rises?(who: FigureId): number | null;
  /** A figure goes on as `who` (StageFigure.was): what is drawn of `was` is its drawing from here. Absent: drawn anew. */
  renamed?(was: FigureId, who: FigureId): void;
};

function newRig(who: FigureId, side: 1 | -1, kind: FigureKind): Rig {
  return {
    who,
    kind,
    art: "",
    dark: false,
    line: 0,
    bare: false,
    ready: null,
    staysReady: false,
    readyFrom: null,
    mood: null,
    shows: null,
    rest: "idle",
    poses: ["idle"],
    pictured: new Set(),
    looks: { hit: "flash", defeat: "ink" },
    bright: 1,
    rides: null,
    lifts: {},
    drawn: 1,
    side,
    weight: "medium",
    seed: idleSeed(who, 0, "medium"),
    height: 100,
    feetY: 0,
    slot: new Channel(0),
    lunge: new Channel(0),
    knock: new Channel(0),
    lift: new Channel(0),
    leap: new Channel(0),
    about: new Channel(0),
    squash: new Channel(0),
    tilt: new Channel(0),
    spin: new Channel(0),
    turn: new Channel(0),
    rise: new Channel(0),
    nod: new Channel(0),
    pose: new Steps<string>("idle"),
    ink: new Steps(false),
    stone: new Steps(false),
    drain: new Channel(0),
    split: new Channel(0),
    pool: new Channel(0),
    dy: new Channel(0),
    grow: new Channel(1),
    whole: new Channel(1),
    value: new Channel(1),
    rim: new Channel(0),
    alpha: new Channel(1),
    shake: null,
    flash: null,
    walk: null,
    leaveAt: null,
    taken: false,
    plateUntil: Number.NEGATIVE_INFINITY,
    hits: 0,
    blows: 0,
    approach: 0,
    stays: false,
    throws: null,
    flies: 0,
    targets: [],
    strikes: 0,
    swept: false,
    past: false,
    rolls: null,
    chain: { by: null, n: 0, until: Number.NEGATIVE_INFINITY },
    took: null,
    struck: null,
    walked: null,
    coil: null,
    boards: null,
    swung: null,
    using: null,
    pulls: false,
    shakes: false,
    thrown: null,
    standsOver: null,
    overThem: false,
    holds: null,
    back: null,
    wheels: null,
    homeward: null,
    kicked: null,
    born: Number.NaN,
    fall: null,
    lowUntil: Number.NEGATIVE_INFINITY,
    wakes: null,
    fellAt: null,
    forNow: false,
    down: new Channel(),
    rose: null,
    landed: null,
    acts: [],
    carried: false,
    homing: Number.NEGATIVE_INFINITY,
    homeFrom: Number.NEGATIVE_INFINITY,
    lies: Number.NEGATIVE_INFINITY,
    laid: null,
    wentOver: null,
    over: new Channel(0),
  };
}

/** A walk to a new place: when it begins, how long it takes, and how it goes. */
type Way = { readonly at: number; readonly ms: number; readonly gait: Ease };

/** Whether a figure goes to a new place on wheels rather than on its feet: one whose looks bring it in with no step. */
function rolls(r: Pick<Rig, "looks">): boolean {
  return r.looks.enters === "slides" || r.looks.enters === "stands";
}

/** How long a figure takes up to a victim on higher ground, and down again. */
const LEAP_MS = 240;
/**
 * A figure on wheels goes up to a victim's line first (looks `leaps: "swerves"`), over this share of its way there, running
 * along it for the whole of it, and comes back the other way round: past those on its own line, never through them.
 */
const SWERVE = 0.45;
/**
 * One left behind with another on its line in its way falls off its ground toward the eye instead: up a little, then down
 * out of the picture over `ms`, `far` times its height, tipping over by `turn` as the ground takes it `on` heights along.
 */
const FALLS_OFF = { ms: 640, hop: 130, up: 0.1, far: 1.6, turn: 38 * (Math.PI / 180), on: 0.3 } as const;
/** One left behind that goes past another (looks `passes`): how far nearer the eye, a share of its height, and in how long it is there, ms. */
const PASSES_BY = { nearer: 0.14, ms: 160 } as const;
/** One coming down from its leap at a victim (looks `leaps: true`): the share of its way home it is in the air, and how far it rises first, a share of its height. */
const LEAPS_HOME = { air: 0.7, rise: 0.06 } as const;
/**
 * One that `drops` from it: the same, and how it goes down on its feet as it lands, `ms`, and is up again in so long. Where
 * others stand between it and its place it rises `over` first, and to `clear` of the tallest one's height at the least; it
 * comes down past the last of them and runs on from there, or, so near its own place, `runs` of its height, it lands there.
 */
const DROPS_HOME = { air: 0.42, rise: 0.02, over: 0.2, clear: 1.15, runs: 0.3, sinks: 0.08, ms: 50, up: 170 } as const;

/** Whether a figure goes up to a victim on higher ground on its wheels, its shadow under it, rather than in a leap. */
const swerves = (r: Pick<Rig, "looks">): boolean => r.looks.leaps === "swerves";

/**
 * One that stands on a thing of its own (looks `leaps: "springs"`) crouches on it for at least this share of its way to a
 * blow, by `sinks`, `leans` back, and is in the air for the rest: it goes at him head first, `into` it, the most `by` this
 * share of the way. `home`: how long it is in the air on its way back, how far it `rise`s first; its feet come before it,
 * and its head stays by whom it struck, as far as `after`, till it `lands` in its knees. `least`: how high it springs at
 * least, a share of its height.
 */
const SPRINGS = { crouch: 0.35, sinks: 0.11, leans: 5 * DEG, into: 15 * DEG, by: 0.45, home: 380, rise: 0.12, after: 10 * DEG, lands: 0.13, least: 0.25 } as const;

/** The picture of one that springs, in the air, its weapon raised. */
const AIR = "air";

/** Whether a figure springs to its victim from what it stands on and back onto it: never one that rides on another. */
const springs = (r: Pick<Rig, "looks" | "rides">): boolean => r.looks.leaps === "springs" && r.rides === null;

/** How long a figure on wheels takes to a place on the line at `y`. */
function rollMs(r: Pick<Rig, "feetY">, y: number): number {
  return Math.abs(r.feetY - y) > 1 ? beat.roll : beat.shunt;
}

/** A shake that starts at its full size and settles: two swings, dying away, over u from 0 to 1. */
function shook(u: number): number {
  return (1 - u) ** 2 * Math.cos(u * Math.PI * 4);
}

/** Every channel a move runs on, for pruning, stillness and a snap. */
function moves(r: Rig): readonly Channel[] {
  return [r.lunge, r.knock, r.lift, r.leap, r.squash, r.tilt, r.spin, r.rise, r.nod, r.about];
}

/** Every channel a rig has. */
function channels(r: Rig): readonly Channel[] {
  return [r.slot, ...moves(r), r.down, r.drain, r.split, r.pool, r.dy, r.grow, r.whole, r.value, r.rim, r.turn, r.over, r.alpha];
}

/** A figure's value at rest by its part in the picture: a figure down stays in full colour. */
function valueOf(kind: FigureKind): number {
  return kind === "bystander" ? VALUE.bystander : kind === "waiting" ? VALUE.waiting : 1;
}

/** How long a figure that stays down takes from its fall's start to lie still: its fall and hold, or its crumple. */
function staysMs(falls: boolean, boss: boolean): number {
  return falls && !boss ? FALL_MS + FALLEN_HOLD : (boss ? BOSS_FALL : 0) + CRUMPLE_MS;
}

/** A figure's own share of a move, 0.9 to 1.1 by who it is (one per `salt`): two of a kind never lunge alike. */
export function own(r: Pick<Rig, "who">, salt: number): number {
  return 0.9 + 0.2 * hash01(r.who, salt);
}

export class Director {
  readonly rigs = new Map<FigureId, Rig>();
  fx: Fx[] = [];
  private readonly env: DirectorEnv;
  private readonly strikes = new Strikes();
  private width = 1440;
  private height = 0;
  /** How far the stage is drawn past its sides (StageProps.bleed): a figure comes in from there, and goes that far. */
  bleed: { readonly left: number; readonly right: number } = { left: 0, right: 0 };
  /**
   * Whether a cut dips the stage to dark to set it again. Off for a stage that stands on more pages than the fight
   * (StageTable.pages): it goes on from one to the next, so there is nothing to hide.
   */
  dips = true;
  /** Arrivals whose beat landed before the scene placed the figure (the beat lands before React renders). */
  private readonly arrivals = new Map<FigureId, { readonly t: number; readonly from: "left" | "right" | "floor"; readonly out: WayOut | undefined; readonly by: OwnMove | undefined }>();
  /** Who stands in the light now, and who the scene says stands in it at rest. */
  private light: FigureId | null = null;
  private acting: FigureId | null = null;
  private readonly flashes: number[] = [];

  /** The lights of the whole stage lit in the last second (`glow`). */
  private readonly glows: Glow[] = [];
  /** A snap landed since the scene was last placed, so the next placement lands without sliding. */
  private snapped = false;
  /** Whether a scene has been placed: figures in the first stand there, later ones come in. */
  private placedOnce = false;
  /** The cut under way when the picture changes, or null. */
  cut: { readonly t0: number; readonly swapAt: number; readonly t1: number } | null = null;
  reduced = false;
  /**
   * Whether the fighters of the first scene walk in from their side (the hero from the left), rather than standing there
   * already: a fight's start on the page. Off for a stage under test that places a scene to measure it.
   */
  enters = false;
  /** Those of the first scene who stood in the picture before it: a stage built anew for another place has them stand there, and not walk in. */
  there: readonly FigureId[] = [];
  /** The figures that have come into their places and stood there since (`present`), each with the place it stands in. */
  private readonly standing = new Map<FigureId, number>();
  /**
   * The fighters on their way from one place in the fight to another, or to another size where they stand (`away`), each with
   * how far that was from its new one as it set out, and how much larger it was drawn than it is to be.
   */
  private readonly walking = new Map<FigureId, { readonly x: number; readonly y: number; readonly grow: number }>();
  /** Those who ride and are placed at another size, each with how much larger they are drawn than they are to be (`place`). */
  private readonly resized = new Map<Rig, number>();
  /** Those the game's own drawing brings to their places (`brought`), for as long as the scene says it does, each with when it is there. */
  private readonly coming = new Map<FigureId, number>();
  /** Light unless the player chose lively; off is `reduced`. */
  level: "light" | "lively" = "light";
  /** The stage punches under way: the picture shakes `dx` px toward a blow and `dy` down, and settles. */
  private punches: { readonly t0: number; readonly dx: number; readonly dy: number }[] = [];
  /** Moves named for a figure the scene has not placed yet, whose cue comes before its scene: each plays as it is placed. */
  private readonly early = new Map<FigureId, () => void>();
  /** The jolts of the whole picture under way (`quake`), as the punches are kept. */
  private quakes: { readonly t0: number; readonly dx: number; readonly dy: number }[] = [];
  /** Whether the picture travels with whoever ends the fight, on a stage that can (`StageScene.travels`), and how far it has. */
  travels: StageScene["travels"] | null = null;
  /** The ground they stand on, where the scene says (`StageScene.ground`). */
  ground: Ground | null = null;
  private readonly gone = { x: new Channel(0), nearer: new Channel(1) };
  /** How far to the right anybody comes to rest in the travelled picture, in stage px; null where the picture stands. */
  private within: number | null = null;
  /** Who struck the blow that ended whom, until the picture stands again. */
  private ended: { readonly by: Rig; readonly who: Rig } | null = null;
  /** The hit pauses under way: at lively the room's idles hold through them. */
  private pauses: { readonly t0: number; readonly t1: number }[] = [];
  /** How many figures it has placed: each takes the next breath (rig.ts `idleSeed`). */
  private named = 0;

  constructor(env: DirectorEnv) {
    this.env = env;
  }

  private scale(): number {
    return this.width / 1440;
  }

  /** Who stands in the light now. */
  lit(): FigureId | null {
    return this.light;
  }

  /** The fight has yet to begin: whoever stands there is gone, and the next scene is the first. */
  again(): void {
    this.rigs.clear();
    this.standing.clear();
    this.arrivals.clear();
    this.coming.clear();
    this.fx = [];
    this.placedOnce = false;
  }

  // ---------------------------------------------------------------------------
  // The scene: who stands where

  /**
   * Places every figure the scene names at time `t`, in the stage's own pixels. A figure that left the scene goes (a
   * fighter at once, anyone else fading), unless it is already on its way out. A figure that moved walks to its new
   * place; while a cut is under way the figures change place in its hold, unseen. `playing`: a replay moves the light
   * and says who lies over, so the scene's `acting` and `turned` take them only when none plays. `clears`: whoever leaves
   * runs off (`CLEARS`).
   */
  place(scene: StageScene, t: number, playing = false, clears = false): void {
    if (this.placedOnce && (scene.rect.w !== this.width || scene.rect.h !== this.height)) this.relayout(scene);
    this.width = scene.rect.w;
    this.height = scene.rect.h;
    // The step that ended a fight is over: whatever is shown next is shown whole.
    if (!playing) this.stay();
    const live = new Set<FigureId>(scene.figures.map((f) => f.id));
    for (const f of scene.figures) {
      // One that fell lies for good: who stands under its name next (the next fight's first foe) is another.
      if (f.lies === undefined && (this.rigs.get(f.id)?.laid ?? null) !== null) this.rigs.delete(f.id);
      if (f.was !== undefined && !live.has(f.was)) this.carryOn(f.was, f.id, t);
      if (f.rides !== undefined) this.ride(f, t, playing);
      else if (f.kind === "fighter") this.put(f, t, playing);
      else this.putExtra(f, t, playing);
    }
    // Who rides comes to another size as what carries them does, once that has been placed: a train drawn smaller as it grows
    // longer had whoever stands on it drawn so in one frame, and rolled there itself.
    for (const [r, was] of this.resized) {
      const c = r.rides === null ? undefined : this.rigs.get(r.rides);
      r.grow.set(t, was).to(t, c === undefined || c.grow.still(t) ? beat.slide : c.grow.endsAt() - t, 1, ease.inOut);
    }
    this.resized.clear();
    for (const [who, play] of [...this.early]) {
      if (!this.rigs.has(who)) continue;
      this.early.delete(who);
      if (!this.snapped) play();
    }
    for (const [who, r] of this.rigs) {
      if (live.has(who)) continue;
      // Regression (the look at last-train's stops, 2026-12-23): in the engine shed the chart's own train hung in the arches for 600 ms.
      if (scene.elsewhere === true) this.rigs.delete(who);
      else if (r.leaveAt !== null) continue;
      else if (clears && r.kind !== "down" && !this.reduced && !this.snapped) this.flee(r, t, CLEARS.offMs);
      else this.exit(r, t);
    }
    const first = !this.placedOnce;
    this.acting = scene.acting;
    if (first) this.lightUp(scene.acting, t, true);
    else if (!playing && this.light !== scene.acting) this.lightUp(scene.acting, t);
    this.snapped = false;
    this.placedOnce = true;
  }

  /**
   * One who stood there under another id comes into the fight under its own (StageFigure.was): its rig goes on, so it
   * steps into the light where it stands, with the weight and the dust of a step, and no second one walks in beside it.
   * Regression (the rest check in a browser, 2026-12-22): a thing drawn dark in its place until the room was cleared
   * slid off and faded beside itself as the one that had come in stood up.
   */
  private carryOn(was: FigureId, who: FigureId, t: number): void {
    const r = this.rigs.get(was);
    if (r === undefined || r.leaveAt !== null || this.rigs.has(who)) return;
    this.rigs.delete(was);
    r.who = who;
    this.rigs.set(who, r);
    const by = this.arrivals.get(who)?.by;
    this.arrivals.delete(who);
    const at = this.standing.get(was);
    this.standing.delete(was);
    if (at !== undefined) this.standing.set(who, at);
    this.env.renamed?.(was, who);
    if (this.reduced || this.snapped || this.swapAt(t) !== null) return;
    // It comes in by a move of its own, from where it stood under the other name.
    if (by !== undefined) return this.comeBy(r, r.slot.final(), t, by);
    r.squash.set(t, 0.04).to(t, 220, 0, ease.out);
    this.dust(r, t, r.weight === "small" ? 0.5 : 0.8);
  }

  /**
   * A new size is not a restaging (BRIEF 5.13: resizing must not pop): every figure the scene names now stands at its
   * new place at once, a move under way carried along to the same end; one leaving goes with the picture.
   */
  private relayout(scene: StageScene): void {
    const kx = scene.rect.w / Math.max(1, this.width);
    const ky = scene.rect.h / Math.max(1, this.height);
    const at = new Map(scene.figures.map((f) => [f.id, { x: f.feet.x, y: f.feet.y, height: f.height }] as const));
    for (const r of this.rigs.values()) {
      const to = r.leaveAt === null ? at.get(r.who) : undefined;
      const end = r.slot.final();
      const x = to?.x ?? end * kx;
      r.slot.map((v) => x + (v - end) * kx);
      r.lunge.map((v) => v * kx);
      r.knock.map((v) => v * kx);
      r.approach *= kx;
      r.dy.map((v) => v * ky);
      r.lift.map((v) => v * ky);
      if (r.walk !== null) r.walk = { ...r.walk, amp: r.walk.amp * ky };
      for (const a of r.acts) for (const [who, s] of a.spots) a.spots.set(who, { x: s.x * kx, y: s.y * ky, tall: s.tall * ky });
      r.feetY = to?.y ?? r.feetY * ky;
      r.height = to?.height ?? r.height * ky;
    }
  }

  /** When a cut now under way swaps the picture, or null: what changes place unseen waits for it. */
  private swapAt(t: number): number | null {
    return this.cut !== null && t < this.cut.swapAt ? this.cut.swapAt : null;
  }

  /** Names a rig for the figure it is drawn as: its art, poses, looks, class and its own breath. */
  private name(r: Rig, f: StageFigure): void {
    const changed = r.art !== f.art;
    r.side = f.faces === "right" ? 1 : -1;
    r.dark = f.dark;
    r.bare = f.bare === true;
    r.line = f.line ?? 0;
    if (r.ready !== (f.ready ?? null)) r.readyFrom = r.swung;
    r.ready = f.ready ?? null;
    r.staysReady = f.staysReady === true;
    r.mood = f.mood ?? null;
    r.shows = f.shows ?? null;
    r.overThem = f.over === true;
    r.lifts = f.lifts ?? {};
    r.drawn = f.drawn ?? 1;
    if (!changed && r.weight === f.weight) return;
    r.art = f.art;
    r.weight = f.weight;
    r.poses = this.env.poses(f.art);
    r.rest = r.poses[0] ?? "idle";
    r.pictured = new Set(r.poses.filter((p) => this.env.pictured(f.art, p)));
    r.looks = this.env.looks(f.art);
    r.seed = idleSeed(r.who, this.named++, r.weight);
    if (r.pose.final() === "idle" || !r.poses.includes(r.pose.final())) r.pose.place(r.rest);
  }

  private put(f: StageFigure, t: number, playing: boolean): void {
    const { x, y } = f.feet;
    let r = this.rigs.get(f.id);
    if (r !== undefined && r.leaveAt !== null && (r.kind !== "fighter" || r.taken)) {
      // Back before its exit ended: stay. Regression (seen on a phone, 2026-12-24): whom a press on a title brings was taken
      // away and asked for again within the same press, and was gone for good.
      r.leaveAt = null;
      r.taken = false;
      if (r.looks.goes === "at once") r.alpha.set(t, 1);
      else r.alpha.to(t, beat.enter, 1, ease.out);
    }
    if (r === undefined) {
      r = newRig(f.id, f.faces === "right" ? 1 : -1, "fighter");
      this.rigs.set(f.id, r);
      this.name(r, f);
      r.height = f.height;
      r.feetY = y;
      r.slot.place(x);
      r.pool.place(f.id === this.light ? 1 : POOL_REST);
      r.rim.place(f.dark ? 1 : 0);
      r.bright = f.value ?? 1;
      r.value.place(r.bright);
      this.turnTo(r, f.turned === true, t, true);
      const arrival = this.arrivals.get(f.id);
      if (f.comes !== undefined && arrival?.from !== "floor") {
        this.arrivals.delete(f.id);
        this.brought(r, x, t, f.comes);
      } else if (arrival !== undefined) {
        this.arrivals.delete(f.id);
        if (arrival.from === "floor") {
          // Its going was over before it got up: it is drawn again as it lay.
          if (this.reduced) return;
          this.lieDown(r);
          r.alpha.place(0);
          this.getUp(r, arrival.t);
        } else if (arrival.by !== undefined) this.comeBy(r, x, arrival.t, arrival.by);
        else this.walkIn(r, x, arrival.t, arrival.from, arrival.out);
      } else if (!this.placedOnce && this.enters && !this.reduced && !this.snapped && !this.there.includes(f.id)) {
        // A fight's start: each fighter walks in from its own side, never standing there before the first frame.
        this.walkIn(r, x, t, f.faces === "right" ? "left" : "right");
      } else if (this.placedOnce && !this.reduced && !this.snapped) {
        // A fighter the scene brings in with no arrival of its own fades in where it stands, never popping in.
        const swap = this.swapAt(t);
        if (swap !== null) r.alpha.set(t, 0).set(swap, 1);
        else r.alpha.set(t, 0).to(t, beat.enter, 1, ease.out);
      }
      return;
    }
    if (f.comes === undefined && this.coming.delete(f.id)) r.slot.place(r.slot.final());
    // Its place may change while it is brought there: the row makes room for the next that comes.
    const due = this.coming.get(f.id);
    if (due !== undefined && t < due && r.slot.final() !== x) this.brought(r, x, t, due - t);
    const was = r.art, fought = r.kind === "fighter";
    this.name(r, f);
    // Where its own steps have brought it is its place from here on: it stands there, or has only the rest of its way to go.
    // Regression (filmed, 2026-12-24): where the page stood still for half a second as it turned, its place was not to the
    // px where its steps ended, so it went the whole way there once more on top of them, and out of the picture.
    if (f.over === true && r.lunge.final() !== 0) {
      const from = r.slot.final(), at = r.slot.at(t) + r.side * r.lunge.at(t);
      if (!r.lunge.still(t) && r.slot.still(t) && Math.abs(from + r.side * r.lunge.final() - x) < NEAR_ENOUGH * r.height) {
        // Still on its way to where this scene has it too: the same steps take it there.
        r.slot.takes(r.lunge, (v) => from + r.side * v);
        r.slot.retarget(x);
      } else {
        r.slot.place(Math.abs(at - x) < 1 ? x : at);
        r.walk = null;
      }
      r.lunge.reset();
      r.approach = 0;
    }
    if (r.kind !== "fighter") {
      // A waiting figure (or a bystander) joins the fight: into the light and to full colour.
      r.kind = "fighter";
      if (this.reduced || this.snapped) r.value.place(1);
      else r.value.to(t, beat.brighten, 1, ease.inOut);
      r.pool.to(t, beat.lightOn, f.id === this.light ? 1 : POOL_REST, ease.out);
    }
    this.rimTo(r, f.dark, t);
    if (r.bright !== (f.value ?? 1)) {
      r.bright = f.value ?? 1;
      if (this.reduced || this.snapped) r.value.place(r.bright);
      else r.value.to(t, beat.brighten, r.bright, ease.inOut);
    }
    if (!playing) this.turnTo(r, f.turned === true, t);
    const swaps = figureIn(r.art) !== figureIn(was), swap = this.swapAt(t), hair = HAIR_PX * this.scale();
    const lower = Math.abs(r.feetY - y), taller = swaps ? 0 : Math.abs(r.height - f.height);
    if (r.looks.goes === "at once" && swap === null && r.leaveAt === null) {
      // What it was doing it did where it stood.
      if (r.slot.final() !== x || r.feetY !== y) r.acts = [];
      r.slot.place(x);
      r.dy.place(0);
      r.grow.place(1);
      r.height = f.height;
      r.feetY = y;
      return;
    }
    if (fought && swap === null && r.leaveAt === null && (r.slot.final() !== x || lower > hair || taller > hair) && (this.standing.has(f.id) || this.walking.has(f.id)))
      this.walking.set(f.id, { x: r.slot.at(t) - x, y: r.feetY + r.dy.at(t) - y, grow: (r.height * r.grow.at(t)) / Math.max(1, f.height) - 1 });
    let way: Way | null = null;
    if (r.slot.final() !== x && r.leaveAt === null) {
      // It moved: a walk to the new place in strides once a fallen figure has drained away. After a snap it is
      // already where it ends; in a cut's hold it changes place unseen.
      const shift = Math.abs(r.slot.final() - x);
      if (this.reduced || this.snapped) r.slot.place(x);
      else if (swap !== null) r.slot.set(swap, x);
      // A hair's shift (the page laying the stage out again) ends the move under way there, or lands at once: never a
      // new eased slide, which restarted many times a second crept a figure along for seconds.
      else if (shift < hair && (!r.slot.still(t) || shift < 0.5)) r.slot.retarget(x);
      else if (t < r.homing && r.walk !== null && r.walk.t1 === r.homing) {
        way = this.homeTo(r, x, t);
      } else if (rolls(r)) r.slot.to(Math.max(t, this.exitsEnd()) + (f.rolls?.after ?? 0), f.rolls?.ms ?? rollMs(r, y), x, ease.inOut);
      else {
        const at = Math.max(t, r.walk?.t1 ?? t, this.outUntil(r), this.exitsEnd());
        const ms = Math.max(beat.slide, walkMs(shift, this.width));
        r.walked = { t0: at, of: ms };
        // One that goes in a move of its own takes its own steps.
        const own = r.looks.hit === "own" && this.moveAt(r, t) !== undefined;
        const steps = own ? 1 : Math.max(1, Math.round(ms / this.strideMs(r)));
        way = { at, ms, gait: own ? ease.inOut : strides(steps) };
        r.slot.to(at, ms, x, way.gait);
        if (own) r.walk = { t0: at, t1: at + ms, period: ms, amp: 0 };
        else this.stride(r, at, ms, steps);
        const to = own ? 0 : Math.sign(x - r.slot.at(at)) * r.side;
        const b = CLASS[r.weight].bob;
        if (b.lean > 0 && to !== 0 && ms > 240 && r.walk?.own !== true) r.tilt.to(at, 120, to * this.lv(b.lean), ease.out).to(at + ms - 120, 160, 0, ease.out);
      }
    }
    if (!this.reduced && !this.snapped && r.leaveAt === null) {
      // Drawn at another size (the camera nearer or further), it comes to it as it rolls.
      // Another vehicle in its place (a card's car on a bare flatcar) drops onto the rail instead.
      if (rolls(r)) {
        if (swaps) r.grow.set(t, 0.86).to(t, beat.couple, 1, ease.snap);
        else if (taller > 0.5) r.grow.set(t, (r.height * r.grow.at(t)) / Math.max(1, f.height)).to(t, rollMs(r, y), 1, ease.inOut);
        if (lower > 0.5 && swap === null) r.dy.set(t, r.feetY + r.dy.at(t) - y).to(t, rollMs(r, y), 0, ease.inOut);
      } else {
        // On its feet it comes to its new ground and its new size on the way there, and to neither before its first step.
        // Regression (filmed in one game, 2026-12-23): as a row closed up after a fall, whoever stayed was drawn taller in
        // one frame, 300 ms before they set out. One that keeps its place goes as they do; in a cut's hold it is unseen.
        const { at, ms, gait } = way ?? { at: swap ?? Math.max(t, this.exitsEnd()), ms: swap === null ? Math.max(beat.slide, walkMs(lower, this.width)) : 0, gait: ease.inOut };
        if (lower > 0.5) r.dy.set(t, r.feetY + r.dy.at(t) - y).to(at, ms, 0, gait);
        if (taller > hair) r.grow.set(t, (r.height * r.grow.at(t)) / Math.max(1, f.height)).to(at, ms, 1, gait);
      }
    }
    r.height = f.height;
    r.feetY = y;
  }

  /**
   * A figure that rides on another (StageFigure.rides): it stands where the scene puts it on its carrier, at once, and
   * every move of the carrier carries it (`sampleOf`), so it never walks in or across on its own. One that stood on the
   * ground climbs on (`climb`), once the blow it leaves with has landed.
   */
  private ride(f: StageFigure, t: number, playing: boolean): void {
    let r = this.rigs.get(f.id);
    const fresh = r === undefined;
    if (r === undefined) {
      r = newRig(f.id, f.faces === "right" ? 1 : -1, f.kind);
      this.rigs.set(f.id, r);
      // It has come in: where no frame was drawn since its arrival, it is first seen up there.
      this.arrivals.delete(f.id);
      r.pool.place(f.id === this.light ? 1 : POOL_REST);
      r.rim.place(f.dark ? 1 : 0);
      this.turnTo(r, f.turned === true, t, true);
      r.value.place(valueOf(f.kind));
    }
    const was = r.art;
    this.name(r, f);
    r.kind = f.kind;
    const moves = !fresh && !this.reduced && !this.snapped && r.leaveAt === null;
    const climbs = moves && r.rides === null;
    r.boards = climbs && playing && r.coil !== null && r.coil.blow > t ? f : null;
    if (r.boards !== null) return;
    if (moves && figureIn(r.art) === figureIn(was) && Math.abs(r.height - f.height) > 0.5) this.resized.set(r, (r.height * r.grow.at(t)) / Math.max(1, f.height));
    r.rides = f.rides ?? null;
    if (!fresh) this.rimTo(r, f.dark, t);
    if (!fresh && !playing) this.turnTo(r, f.turned === true, t);
    if (climbs) this.climb(r, f, t);
    else if (moves && !r.slot.still(t)) r.slot.retarget(f.feet.x);
    else r.slot.place(f.feet.x);
    r.height = f.height;
    r.feetY = f.feet.y;
  }

  /**
   * From the ground to its place on its carrier: in one leap; or, up at the train already from its blow, on from there once
   * the blow's pause is over, a foot down on each place on its way (`StageFigure.climbs`), turned the way it goes. It comes
   * down with its weight, and looks again where it looked.
   */
  private climb(r: Rig, f: StageFigure, t: number): void {
    const { over, after, leap } = f.climbs ?? { over: [], after: 0, leap: Math.max(beat.slide, walkMs(Math.hypot(r.slot.final() - f.feet.x, r.feetY - f.feet.y), this.width)) };
    const blew = r.landed !== null && t < r.landed.t + after - leap / 2 ? r.landed : null;
    const sets = Math.max(t, blew === null ? t : blew.t + blew.hs);
    const ends = blew === null ? sets + leap : blew.t + after;
    // On the ground the scenery carried it, and up there its carrier does.
    const sway = this.env.sway?.(r.who) ?? null;
    r.slot.set(t, r.slot.at(t) + (sway?.dx ?? 0));
    r.dy.set(t, r.feetY + r.dy.at(t) + (sway?.dy ?? 0) - f.feet.y);
    r.slot.set(sets, r.slot.at(sets) + r.side * (r.lunge.at(sets) - r.knock.at(sets)));
    r.dy.set(sets, r.dy.at(sets) + r.lift.at(sets) + r.leap.at(sets));
    for (const c of [r.lunge, r.knock, r.lift, r.leap]) c.set(sets, 0);
    r.walk = null;
    r.homing = Number.NEGATIVE_INFINITY;
    const way = Math.sign(f.feet.x - r.slot.at(sets));
    if (blew !== null) {
      r.pose.cut(sets, r.rest);
      if (way !== r.side) r.about.set(sets, 1).set(ends, 0);
    }
    const stops = [...(blew === null ? [] : over), f.feet];
    const ms = (ends - sets) / stops.length;
    for (const [i, p] of stops.entries()) {
      r.slot.to(sets + i * ms, ms, p.x, ease.linear);
      this.arc(r.dy, sets + i * ms, ms, p.y - f.feet.y, CLIMBS.rise * f.height);
    }
    r.tilt.to(sets, 80, way * r.side * this.lv(CLIMBS.lean), ease.out).to(ends - 60, 120, 0, ease.inOut);
    r.squash.to(sets, 60, CLIMBS.duck, ease.out).to(ends, 50, CLIMBS.lands, ease.out).to(ends + 50, 200, 0, ease.out);
  }

  /**
   * Where a figure's feet stand at `t`, on its way to its place too, and how tall it is drawn: its own moves (a blow, a jolt) left out.
   * `falls`: where one that goes over to where it lies (StageFigure.lies) went over, when, and when it comes down.
   */
  whereIs(who: FigureId, t: number): Whereabouts | null {
    const r = this.rigs.get(who);
    if (r === undefined) return null;
    const over = r.wentOver;
    return { x: r.slot.at(t), y: r.feetY + r.dy.at(t), height: r.height * r.grow.at(t), ...(over === null ? {} : { falls: { x: over.x, at: over.t, lands: r.lies } }) };
  }

  /**
   * How far the ground under one has gone from his place, px to the right, on a stage with a ground (`StageScene.ground`):
   * on his way to a blow, and home from it. A blow's number goes along with the body it stands on. A shake or a throw back
   * leaves it where it is.
   */
  strays(who: FigureId, t: number): number {
    const r = this.rigs.get(who);
    return r === undefined || this.ground === null ? 0 : r.slot.at(t) + r.side * r.lunge.at(t) - r.slot.final();
  }

  /** How far the blow that has struck it throws it off where its feet stood, px to the right, all of the way as soon as it sets out: where it lies by, when that blow ended it. */
  thrown(who: FigureId): number {
    const r = this.rigs.get(who);
    return r === undefined ? 0 : -r.side * r.knock.final();
  }

  /**
   * How far the blow that lands on it at `lands` moves it off where its feet stand, px to the right: before that, as far
   * as an ordinary blow would (`light`: a scratch), its step in from the stage's edge too. For a game that throws
   * something at it, so that what flies comes down where the body will be.
   */
  knocks(who: FigureId, lands: number, light: boolean, t: number): number {
    const r = this.rigs.get(who);
    if (r === undefined || this.reduced) return 0;
    return -r.side * (t >= lands ? r.knock.at(t) : this.givesWay(r, "hit", ORDINARY * (light ? LIGHT : 1), 1, t).knock);
  }

  /** How far from his place he ends who has ended one with his blow and comes to stand over them, px to the right, as soon as that has landed; null for anybody else. */
  comes(who: FigureId): number | null {
    const r = this.rigs.get(who);
    return r === undefined || r.standsOver === null ? null : r.side * r.lunge.final();
  }

  /** The rig at `t`, carried by the figure it rides on (StageFigure.rides): every move its carrier makes from its place moves it too. */
  sampleOf(r: Rig, t: number, o: SampleOpts): Sample {
    return this.ridden(r, t, o, 0);
  }

  /**
   * A figure at `t` as it is carried (a few deep at most) and as the scenery has it ride (`DirectorEnv.sway`): a rider
   * goes where its place on its carrier goes, as the carrier moves, sways, turns and grows.
   */
  private ridden(r: Rig, t: number, o: SampleOpts, depth: number): Sample {
    const c = r.rides === null || depth > 3 ? undefined : this.rigs.get(r.rides);
    const sway = o.reduced || o.idles === false ? null : (this.env.sway?.(r.who) ?? null);
    const move = this.actAt(r, t), own = move !== null && (this.env.plays?.(r.who, move.name) ?? false) !== false;
    const opts: SampleOpts = { ...o, own, ...((sway === null || sway.breathes) && r.looks.goes !== "at once" ? {} : { idles: false }) };
    let s: Sample;
    if (c === undefined) s = sample(r, t, opts);
    else {
      const on = this.ridden(c, t, o, depth + 1);
      const ox = r.slot.final() - c.slot.final();
      const oy = r.feetY - c.feetY;
      const g = c.grow.at(t) - 1;
      const cos = Math.cos(on.rotation) - 1;
      const sin = Math.sin(on.rotation);
      s = sample(r, t, { ...opts, carry: { dx: on.x - c.slot.final() + ox * (g + cos) - oy * sin, dy: on.y - c.feetY + oy * (g + cos) + ox * sin } });
      s = { ...s, rotation: s.rotation + on.rotation };
    }
    if (sway === null) return s;
    const over = r.wentOver;
    if (sway.brought !== undefined && over !== null && t >= over.t) {
      over.had ??= Math.min(0.99, sway.brought);
      s = { ...s, x: s.x - r.slot.at(t) + r.slot.final() - ((r.slot.final() - over.x) * (1 - sway.brought)) / (1 - over.had) };
    }
    // The stride's own drawing, and where it lies, only while the figure does nothing else. Regression (played, 2026-12-21):
    // a dog struck at the long of its stride was drawn struck where the stride's drawing lies, a body's length to the left.
    const strides = sway.pose !== undefined && s.pose === r.rest && s.from === null && r.leaveAt === null && r.poses.includes(sway.pose);
    const lays = strides ? (sway.lays ?? 0) : 0;
    return { ...s, pose: strides ? sway.pose! : s.pose, ...(lays === 0 ? {} : { under: -lays }), ...(sway.past === true ? { past: true as const } : {}), ...(sway.tall === undefined ? {} : { tall: sway.tall }), ...(sway.bows === undefined ? {} : { bows: sway.bows }), ...(sway.about === true && s.pose === r.rest ? { about: s.about !== true } : {}), ...(sway.beyond === undefined ? {} : { ground: s.ground - sway.beyond }), x: s.x + sway.dx + lays, y: s.y + sway.dy, rotation: s.rotation + sway.turn, value: s.value * sway.value };
  }

  /**
   * A figure in the picture but not in the fight: a bystander, a little darker than the fighters, or a waiting figure,
   * a fifth of its value. It comes in by fading, walks when the scene moves it, and is restaged unseen during a cut.
   */
  private putExtra(f: StageFigure, t: number, playing: boolean): void {
    const { x, y } = f.feet;
    const swap = this.swapAt(t);
    let r = this.rigs.get(f.id);
    if (r !== undefined && f.lies !== undefined && r.laid === null) {
      this.layDown(r, f, f.lies, t);
      return;
    }
    if (r !== undefined && r.leaveAt !== null) {
      // Back before its exit ended: stay.
      r.leaveAt = null;
      if (r.looks.goes === "at once") r.alpha.set(t, 1);
      else r.alpha.to(t, beat.enter, 1, ease.out);
    }
    if (r === undefined) {
      r = newRig(f.id, f.faces === "right" ? 1 : -1, f.kind);
      this.rigs.set(f.id, r);
      this.name(r, f);
      r.slot.place(x);
      r.value.place(valueOf(f.kind));
      r.pool.place(0);
      r.rim.place(f.dark ? 1 : 0);
      this.turnTo(r, f.turned === true, t, true);
      r.height = f.height;
      r.feetY = y;
      // A figure down from the start (a save opened mid-fight): already lying, in its defeat pose, or crumpled.
      r.laid = f.lies ?? null;
      if (f.kind === "down") this.lieDown(r);
      const arrival = this.arrivals.get(f.id);
      this.arrivals.delete(f.id);
      if (arrival?.by !== undefined) {
        this.comeBy(r, x, arrival.t, arrival.by);
        return;
      }
      // At the start it stands there; later it comes into the picture, unseen in a cut's hold or fading in.
      if (!this.reduced && !this.snapped && this.placedOnce) {
        if (swap !== null) r.alpha.set(t, 0).set(swap, 1);
        else r.alpha.set(t, 0).to(t, beat.enter, 1, ease.out);
      }
      return;
    }
    this.name(r, f);
    if (r.kind !== f.kind) {
      r.kind = f.kind;
      r.pool.to(t, beat.lightOff, 0, ease.in);
      if (this.reduced || this.snapped) r.value.place(valueOf(f.kind));
      else r.value.to(t, beat.brighten, valueOf(f.kind), ease.inOut);
    }
    const moved = Math.abs(r.slot.final() - x) > 0.5 || Math.abs(r.feetY - y) > 0.5;
    if (moved && !this.reduced && !this.snapped && swap === null) {
      // One that is down takes no step of its own.
      const down = f.kind === "down";
      const at = down ? Math.max(t, r.lies) : t;
      const ms = down ? beat.carried : walkMs(x - r.slot.final(), this.width);
      r.slot.to(at, ms, x, ease.inOut);
      r.dy.set(t, r.feetY + r.dy.at(t) - y).to(at, ms, 0, ease.inOut);
      r.grow.set(t, (r.height * r.grow.at(t)) / Math.max(1, f.height)).to(at, ms, 1, ease.inOut);
      r.walked = down ? null : { t0: t, of: ms };
      if (!down) r.walk = { t0: t, t1: t + ms, period: beat.walkBobPeriod, amp: beat.walkBob * this.scale() };
    } else if (moved) {
      if (swap === null) r.slot.place(x);
      else r.slot.set(swap, x);
      r.dy.reset();
      r.grow.reset();
    }
    this.rimTo(r, f.dark, t);
    if (!playing) this.turnTo(r, f.turned === true, t);
    r.height = f.height;
    r.feetY = y;
  }

  /**
   * One that fell comes to lie where the scene has it (StageFigure.lies): from where the blow that felled it left it, once
   * that blow's pause is over, it goes over in the air in its struck drawing and lands with dust. The beat of its defeat
   * may come before its scene, and one it has thrown is thrown once: it comes down out of that throw to where it lies. Or
   * after it, and then has nothing left to do.
   */
  private layDown(r: Rig, f: StageFigure, lies: Lies, t: number): void {
    const { x, y } = f.feet;
    const k = r.took;
    const at = k !== null && !k.blocked && k.t + k.hs + KILL_GAP > t ? k.t + k.hs + KILL_GAP : t;
    // What rides on another has gone over that one's side.
    const was = this.sampleOf(r, at, { now: 0, reduced: false, idles: false });
    const tall = r.height * r.grow.at(at);
    if (this.light === r.who) this.light = null;
    r.rides = null;
    this.name(r, f);
    r.kind = "down";
    r.laid = lies;
    r.wentOver = { t: at, x: was.x };
    r.leaveAt = null;
    r.walk = null;
    r.homing = Number.NEGATIVE_INFINITY;
    this.cutMove(r, at);
    const from = r.feetY + r.dy.at(at);
    r.height = f.height;
    if (this.reduced || this.snapped) {
      r.feetY = y;
      r.slot.place(x);
      for (const c of [...moves(r), r.dy, r.grow]) c.reset();
      r.pool.place(0);
      r.alpha.place(1);
      this.lieDown(r);
      return;
    }
    r.pool.to(t, beat.lightOff, 0, ease.in);
    r.alpha.set(t, 1);
    r.pose.cut(at, "hit");
    const air = was.y - was.ground, thrown = air < -1 && !r.lift.still(at);
    const ms = thrown ? Math.max(LAID.least, r.lift.endsAt() - at) : LAID.ms, land = at + ms;
    r.slot.set(at, was.x).to(at, ms, x, ease.linear);
    for (const c of [r.lunge, r.knock, r.leap]) c.set(at, 0);
    for (const c of [r.tilt, r.squash]) c.to(at, LAID.gives, 0);
    r.dy.set(t, from - y).to(at, ms, 0, ease.in);
    r.feetY = y;
    r.grow.set(t, tall / Math.max(1, f.height)).to(at, ms, 1, ease.inOut);
    if (thrown) {
      r.lift.onward(at, ms, 0, air);
      r.spin.onward(at, ms, 0);
    } else {
      const up = ms * 0.4;
      r.spin.set(at, 0);
      r.lift.set(at, air).to(at, up, air - LAID.up * f.height, ease.out).to(at + up, ms - up, 0, ease.in);
    }
    r.lift.to(land, LAID.gives, -LAID.by * f.height, ease.out).to(land + LAID.gives, LAID.gives, 0, ease.in);
    r.over.to(at, ms, 1, thrown ? ease.linear : ease.inOut);
    r.lies = land;
    if (lies.dust !== false) this.dust(r, land, 1.2);
    this.punch(land, r.side === 1 ? -1 : 1, 0, CLASS[r.weight].punch);
  }

  /** A figure lies over or stands up (`StageFigure.turned`), eased, or at once as it is first placed and with motion off. */
  private turnTo(r: Rig, turned: boolean, t: number, fresh = false): void {
    const over = turned ? 1 : 0;
    if (r.turn.final() === over) return;
    if (fresh || this.reduced || this.snapped) r.turn.place(over);
    else r.turn.to(t, beat.brighten, over, ease.inOut);
  }

  private rimTo(r: Rig, dark: boolean, t: number): void {
    const lit = dark ? 1 : 0;
    if (r.rim.final() === lit) return;
    if (this.reduced || this.snapped) r.rim.place(lit);
    else r.rim.to(t, beat.rimOn, lit, ease.out);
  }

  /** A figure leaves the picture: it slides 30 px toward the nearer edge and fades; in a cut it is simply gone, and so is one that goes `at once`, which is kept unseen for as long: the scene may have it back. */
  private exit(r: Rig, t: number): void {
    const swap = this.swapAt(t);
    if (r.looks.goes === "at once" && swap === null) {
      r.alpha.set(t, 0);
      r.leaveAt = t + beat.exit;
      return;
    }
    if (this.reduced || this.snapped) {
      this.rigs.delete(r.who);
      return;
    }
    r.taken = true;
    if (swap !== null) {
      r.alpha.set(swap, 0);
      r.leaveAt = swap;
      return;
    }
    const edge = r.slot.final() < this.width / 2 ? -1 : 1;
    r.slot.to(t, beat.exit, r.slot.final() + edge * beat.exitSlide * this.scale(), ease.inOut);
    r.alpha.to(t, beat.exit, 0, ease.in);
    r.leaveAt = t + beat.exit;
  }

  /** It runs off by the edge it came in from. */
  private flee(r: Rig, t: number, ms: number): void {
    const b = CLASS[r.weight].bob;
    r.pose.cut(t, r.rest);
    r.lunge.to(t, 80, 0, ease.out);
    r.tilt.to(t, 80, -3 * DEG, ease.out).to(t + 80, 200, 0, ease.out);
    r.slot.to(t + 40, ms - 40, r.side === -1 ? this.width + this.bleed.right + r.height * 0.6 : -this.bleed.left - r.height * 0.6, ease.in);
    const gait = this.env.gait?.(r.who) ?? null;
    // One on legs of its own turns its back and goes.
    if (gait !== null) this.stride(r, t, ms, Math.max(2, Math.round(ms / gait.stride)));
    else r.walk = { t0: t, t1: t + ms, period: Math.min(b.period, 120), amp: b.amp * this.scale() };
    r.alpha.to(t + 160, ms - 160, 0, ease.in);
    r.leaveAt = t + ms;
  }

  /** When the last fighter now leaving is gone. */
  private exitsEnd(): number {
    let end = Number.NEGATIVE_INFINITY;
    for (const r of this.rigs.values()) if (r.leaveAt !== null && r.kind === "fighter" && r.leaveAt > end) end = r.leaveAt;
    return end;
  }

  /**
   * A figure comes into the fight from the stage's edge on its `from` side, walking to its place in strides and
   * brightening as it goes.
   */
  /**
   * A figure whose picture came only once its walk in had run walks in now, so it is still seen to arrive: nothing for
   * one that stands already, is on its way, or rides on another.
   */
  enter(who: FigureId, t: number): void {
    const r = this.rigs.get(who);
    if (r === undefined || this.reduced || r.rides !== null || r.leaveAt !== null || this.standing.has(who) || !r.slot.still(t)) return;
    this.walkIn(r, r.slot.final(), t, r.side === 1 ? "left" : "right");
  }

  private walkIn(r: Rig, x: number, t: number, from: "left" | "right", out?: WayOut): void {
    r.rolls = null;
    if (this.reduced || r.looks.enters === "stands") {
      r.slot.place(x);
      return;
    }
    const far = out !== undefined && "at" in out ? out : undefined;
    const door = out === undefined || "at" in out ? undefined : this.rigs.get(out.of);
    if (out !== undefined && !("at" in out) && door !== undefined) {
      if ("laid" in out) this.comeLaid(r, x, t, door);
      else this.stepOut(r, x, t, door, out);
      return;
    }
    const start = far !== undefined ? far.at[0] * this.width : from === "left" ? -this.bleed.left - r.height * 0.6 : this.width + this.bleed.right + r.height * 0.6;
    // On legs of its own it takes two strides at the least, each as long as they are.
    const gait = this.env.gait?.(r.who) ?? null;
    const ms = Math.max(far === undefined ? beat.walk : beat.walkMax, walkMs(x - start, this.width), gait === null || r.looks.enters !== undefined ? 0 : 2 * Math.min(gait.stride, LONG_STRIDE));
    if (r.looks.enters === "slides") {
      // On from the edge with no step, slowing as it comes to its place (a car coupled on).
      r.slot.place(start);
      r.slot.to(t, ms, x, ease.out);
      // Past those on its own line, on wheels, on the one behind it.
      if (swerves(r) && this.onTheWay(r, start, x)) r.leap.set(t, -r.height).to(t + ms * (1 - SWERVE), ms * SWERVE, 0, ease.inOut);
      r.pool.set(t, 0).to(t + ms - 60, beat.lightOn, this.light === r.who ? 1 : POOL_REST, ease.out);
      return;
    }
    const glides = r.looks.enters === "glides";
    const steps = Math.max(gait === null ? 1 : 2, Math.round(ms / this.strideMs(r)));
    const walks = glides ? ease.soft : strides(steps), seen = t;
    if (far !== undefined) {
      // Out of the dark in there; it stands in the way a moment, and is larger and lower on the picture with each step nearer.
      t += DOORWAY.out;
      r.alpha.set(seen, 0).to(seen, DOORWAY.out, 1, ease.out);
      r.whole.set(seen, far.looks).to(t, ms, 1, walks);
      r.dy.set(seen, far.at[1] * this.height - r.feetY).to(t, ms, 0, walks);
    }
    r.slot.place(start);
    r.slot.to(t, ms, x, walks);
    if (glides) r.walked = { t0: t, of: ms };
    // The walk's lean by class: a small figure scurries, a man leans into the walk, a heavy figure lands each step with
    // a squash, a boss with dust.
    const b = CLASS[r.weight].bob;
    if (!glides) this.stride(r, t, ms, steps);
    const way = Math.sign(x - start) * r.side;
    if (b.lean > 0 && way !== 0 && ms > 240 && r.walk?.own !== true) r.tilt.to(t, 120, way * this.lv(b.lean), ease.out).to(t + ms - 120, 160, 0, ease.out);
    if (r.looks.enters === "brakes") {
      r.tilt.to(t + ms - 60, 60, way * 3 * DEG, ease.out).to(t + ms, 160, 0, ease.inOut);
      this.punch(t + ms, r.side === 1 ? 1 : -1, 4, 8);
    }
    if (r.weight === "boss" || (r.weight === "heavy" && this.level === "lively")) for (let k = 1; k < steps && k <= 4; k++) this.dust(r, t + (k * ms) / steps, 0.6);
    // It lands with a settle, and dust at its feet.
    r.squash.set(t + ms, 0.04).to(t + ms, 220, 0, ease.out);
    this.dust(r, t + ms, r.weight === "small" ? 0.5 : 0.8);
    // Out of the dark and into the light, or as much of it as there is on its place.
    r.value.set(seen, VALUE.waiting).to(t, beat.brighten, r.bright, ease.inOut);
    r.pool.set(seen, 0).to(t + ms - 60, beat.lightOn, this.light === r.who ? 1 : POOL_REST, ease.out);
  }

  /**
   * The game's own drawing brings it to its place (`StageFigure.comes`): it stands there once that is over, and moves
   * nothing itself. One that comes to the scene after others on their way comes with them.
   */
  private brought(r: Rig, x: number, t: number, ms: number): void {
    r.slot.place(x);
    if (this.reduced) return;
    const others = [...this.coming.values()].filter((at) => at > t);
    const due = others.length > 0 ? Math.max(...others) : t + ms;
    this.coming.set(r.who, due);
    r.slot.to(t, due - t, x, ease.linear);
    r.pool.set(t, 0).to(due - 60, beat.lightOn, this.light === r.who ? 1 : POOL_REST, ease.out);
  }

  /** It comes in by a move of its own (`OwnMove`) from its place, and stands there once that is over, as one that walked in. */
  private comeBy(r: Rig, x: number, t: number, by: OwnMove): void {
    r.slot.place(x);
    if (this.reduced) return;
    // Its figure is built as it is first drawn, after this, so the stage cannot say yet that it has the move.
    this.act(r.who, by.pose, t, by.ms, by.at ?? [], [], "goes");
    r.slot.to(t, by.ms, x, ease.out);
    if (by.dark === true) r.value.set(t, VALUE.waiting).to(t + by.ms * OUT_OF_DARK.from, by.ms * OUT_OF_DARK.over, r.bright, ease.inOut);
    if (r.kind === "fighter") r.pool.set(t, 0).to(t + by.ms - 60, beat.lightOn, this.light === r.who ? 1 : POOL_REST, ease.out);
  }

  /**
   * It steps out of a way open on another's body (`WayOut`), once that one stands: small in the opening, two blinks at
   * the light, then down to the floor and to its place, at its own size as it gets there.
   */
  private stepOut(r: Rig, x: number, t: number, door: Rig, out: Extract<WayOut, { readonly ahead: number }>): void {
    const opens = Math.max(t, door.slot.endsAt());
    const goes = opens + DOORWAY.out + DOORWAY.blinks;
    const start = door.slot.final() + door.side * out.ahead * door.height;
    const ms = Math.max(beat.walk, walkMs(x - start, this.width));
    const steps = Math.max(1, Math.round(ms / this.strideMs(r)));
    r.slot.place(start);
    r.slot.to(goes, ms, x, strides(steps));
    r.lift.set(t, -out.up * door.height).to(goes, ms * 0.4, 0, ease.soft);
    r.whole.set(t, 0).to(opens, DOORWAY.out, Math.min(1, (out.fits * door.height) / r.height), ease.snap).to(goes, ms, 1, ease.inOut);
    for (const k of [0, 1]) r.squash.set(opens + DOORWAY.out + (k * DOORWAY.blinks) / 2, 0.12).to(opens + DOORWAY.out + (k * DOORWAY.blinks) / 2, DOORWAY.blinks / 3, 0, ease.out);
    this.stride(r, goes, ms, steps);
    this.dust(r, goes + ms, r.weight === "small" ? 0.5 : 0.8);
    r.pool.set(t, 0).to(goes + ms - 60, beat.lightOn, this.light === r.who ? 1 : POOL_REST, ease.out);
  }

  /**
   * An egg comes out of the one that lays it (`WayOut.laid`), from where that one stands at `t`, and goes along the floor
   * to its place as that one goes to its own. The page takes its parts along (`away`), so the two plates part at once.
   */
  private comeLaid(r: Rig, x: number, t: number, by: Rig): void {
    const start = by.slot.at(t);
    const ms = Math.max(beat.walk, walkMs(x - start, this.width));
    r.slot.place(start);
    r.slot.to(t, ms, x, ease.out);
    r.whole.set(t, 0).to(t, DOORWAY.out, 1, ease.snap);
    this.walking.set(r.who, { x: start - x, y: 0, grow: 0 });
    this.dust(r, t + ms, r.weight === "small" ? 0.5 : 0.8);
    r.pool.set(t, 0).to(t + ms - 60, beat.lightOn, this.light === r.who ? 1 : POOL_REST, ease.out);
  }

  // ---------------------------------------------------------------------------
  // The light

  private lightUp(who: FigureId | null, t: number, at = false): void {
    this.light = who;
    for (const r of this.rigs.values()) {
      if (r.leaveAt !== null || r.kind !== "fighter") continue;
      const on = r.who === who;
      if (this.reduced || at) r.pool.place(on ? 1 : POOL_REST);
      else if (on) r.pool.to(t, beat.lightOn, 1, ease.out);
      else if (r.pool.final() !== POOL_REST) r.pool.to(t, beat.lightOff, POOL_REST, ease.in);
    }
  }

  // ---------------------------------------------------------------------------
  // Beats

  /**
   * One beat at stage time `t`, its cue lasting `dur` (stage ms): an attack's blow lands at `t + dur`. `blows`: a pose's,
   * the blows its figure strikes in it.
   */
  beat(b: Beat, t: number, dur: number, blows: readonly Landing[] = []): void {
    switch (b.beat) {
      case "turn":
        this.lightUp(b.who, t);
        return;
      case "attack":
        // One who strikes as he comes in is drawn a frame after his cue.
        if (this.rigs.has(b.who)) this.attack(b, t, t + dur);
        else {
          this.strikes.attack(b);
          this.early.set(b.who, () => this.attack(b, t, t + dur));
        }
        return;
      case "hit":
        this.hit(b.who, b.amount, b.blocked, b.by, t + (b.after ?? 0), b.home ?? dur, b.force, b.after !== undefined, b.toward, b.pause, b.jolt, b.held, b.light === true, b.ends === true ? { by: b.striker, clear: b.clear } : null, b.on);
        return;
      case "pace":
        if (b.nears !== undefined) this.near(t + b.nears);
        return;
      case "guard":
        this.guard(b.who, b.amount, t);
        return;
      case "heal":
        this.heal(b.who, t);
        return;
      case "status":
        if (b.pieces === undefined) this.status(b.who, b.delta, t, b.by !== undefined);
        return;
      case "arrive":
        this.arrive(b.who, b.from, t, b.out, b.by);
        if (b.drops !== undefined) this.punch(t, 1, 0.01, b.drops);
        return;
      case "defeat": {
        // One that goes with the blow in this cue falls by that blow's moment, a ripple's own; one whom it did not strike, or
        // who has a move of its own to go by, as that blow's pause ends.
        const blow = this.rigs.get(b.who)?.took?.t;
        const at = b.after === undefined ? t : b.by === undefined && blow !== undefined && blow >= t ? blow : t + b.after;
        const goes = b.own === undefined ? null : this.ownGoing(b.who, b.own, at, dur);
        if (goes === null) this.defeat(b.who, b.how, at, b.by, b.back);
        this.jolt(b.who, at, b.force ?? 0);
        return;
      }
      case "pose": {
        const play = () => {
          if (b.pose.startsWith("attack")) this.rigs.get(b.who)!.swung = null;
          this.showPose(b.who, b.pose, t + (b.after ?? 0), dur - (b.after ?? 0), b.as, b.stays);
          this.act(b.who, b.pose, t + (b.after ?? 0), b.ms ?? null, b.at ?? [], blows, undefined, b.stays);
          if (b.lies === true) {
            const r = this.rigs.get(b.who)!;
            r.down.to(t + (b.after ?? 0), b.ms ?? dur, 1, ease.inOut);
            r.lowUntil = Number.POSITIVE_INFINITY;
          }
        };
        if (this.rigs.has(b.who)) play();
        else this.early.set(b.who, play);
        return;
      }
      case "trips":
        this.trips(b.who, t + (b.after ?? 0), b.lies ?? null);
        return;
      case "cut":
        if (b.same !== true) this.cutAt(t);
        return;
      case "turned": {
        const r = this.rigs.get(b.who);
        if (r !== undefined) this.turnTo(r, b.over, t);
        return;
      }
      case "card":
      case "hold":
      case "scenery":
      case "own":
      case "sound":
        return;
    }
  }

  /** Lively's 1.5 times on knocks, leans and wind-ups. */
  private lv(x: number): number {
    return this.level === "lively" ? x * 1.5 : x;
  }

  /**
   * An attack starts: the attacker winds up through its lead and its blow lands on `blow`, the first hit's cue. A melee
   * blow that cannot reach its victim from where it stands steps out to it first (the replay timed the attack by
   * `reachMs`), then winds up from there. A sweep winds up where it stands and swings on its first hit. An attack with
   * no hits is a step into the light and a brace.
   */
  attack(b: AttackBeat, t: number, blow: number): void {
    this.strikes.attack(b);
    const r = this.rigs.get(b.who);
    if (r === undefined || r.leaveAt !== null) return;
    if (r.wakes !== null) this.getUp(r, t);
    // It stands beside whom it strikes since the blow before.
    const there = b.there === true && !this.reduced && r.approach > 0 && r.lunge.at(t) > 0;
    // What it swung is held out still, for this one to come of.
    const out = b.there === true && b.swing === "sweep" && !this.reduced && r.swung?.shown !== undefined && t < r.swung.shown ? r.swung : null;
    r.hits = 0;
    r.coil = null;
    r.swung = null;
    r.holds = b.holds ?? null;
    r.using = b.with ?? null;
    r.pulls = b.pulls === true;
    r.shakes = b.shakes === true;
    r.thrown = null;
    r.standsOver = null;
    r.back = b.home ?? null;
    r.wheels = b.rides ?? null;
    r.homeward = null;
    if (!there) r.approach = 0;
    r.swept = false;
    r.past = b.past === true;
    r.stays = b.stays === true;
    r.rolls = null;
    r.targets = b.at;
    r.strikes = b.hits;
    r.throws = b.hits > 0 ? b.swing : null;
    r.flies = r.throws === "shot" && !this.reduced ? (b.flies ?? 0) : 0;
    // Struck in a move of its own that goes there: the move is its step out, its wind-up and its lunge.
    const move = this.moveAt(r, t);
    r.carried = move?.plays === "goes" || b.own === true;
    if (move !== undefined && move.blows.length === 0 && move.aim.length === 0) move.aim = b.at;
    // Its picture stands from the moment what it strikes with leaves it.
    if (b.own === true && r.flies > 0 && r.pictured.has(this.strikePose(r, 1))) r.pose.cut(Math.max(t, blow - r.flies), this.strikePose(r, 1));
    if (r.carried) return;
    if (r.throws === null) {
      if (this.reduced) return;
      if (r.using !== null && (this.byItself(r) || this.manned(r))) {
        const goes = t + (b.raises ?? 0) + beat.windUp / 2, lands = goes + beat.windUp / 2;
        r.swung = { from: t, up: t + (goes - t) * (b.raises === undefined ? 1 : 0.7), goes, blow: lands, on: false, shown: lands + (b.holds ?? SHOWN_MS) };
        if (this.byItself(r)) return;
      }
      r.lunge.to(t, beat.windUp, 12 * this.scale(), ease.out);
      r.squash.to(t, beat.windUp, 0.04, ease.out).to(t + beat.windUp, 160, 0, ease.out);
      return;
    }
    const own = this.steps(r) || this.manned(r);
    if (r.throws === "sweep") {
      if (out === null) this.sweepWindUp(r, t);
      const at = Math.max(t, blow);
      const v = this.victim(r);
      const falls = b.flies === undefined ? null : Math.min(b.flies, (at - t) * SENT.share);
      if (b.sends !== undefined && v !== undefined && !this.reduced) this.fx.push({ kind: "sent", who: r.who, to: v.who, what: b.sends, ...(falls === null ? { t0: at - Math.min(SENT.ms, (at - t) * SENT.share), t1: at + SENT.stays } : { falls, t0: t, t1: at + SENT.lies }), lands: at });
      if (out !== null) r.swung = { ...out, shown: at };
      else if (own && !this.reduced && falls !== null) this.sendsOff(r, t, at - falls, STRIKES_MS, at);
      else if (own && !this.reduced) r.swung = { from: t, up: t + (at - t) / 2, goes: Math.max(t + (at - t) / 2, at - STRIKES_MS), blow: at, on: false };
      return;
    }
    const lead = ACT_LEAD[r.weight] + r.flies;
    const at = Math.max(t, blow);
    let from = Math.max(t, at - lead);
    const v = this.victim(r);
    if (melee(r.throws) && v !== undefined && !this.reduced) {
      const pose = this.aimPose(r, r.throws);
      const raises = b.raises ?? 0;
      if (there) {
        // The walk home it had before it is off.
        r.lunge.to(t, 0, r.lunge.at(t));
        r.walk = null;
        r.homing = r.homeFrom = Number.NEGATIVE_INFINITY;
        // What it strikes with now may reach further than what it struck with first: it draws back to where that lands.
        r.approach = Math.min(r.approach, this.approachOf(r, v, pose) || r.approach);
      } else r.approach = r.stays ? 0 : this.approachOf(r, v, pose);
      if (!r.slot.still(t)) {
        // On its way in from the edge it goes on to whom it strikes without a stop at its place, and draws back as it comes.
        const ms = at - lead - t, steps = Math.max(2, Math.round(ms / (this.env.gait?.(r.who)?.stride ?? 110)));
        r.slot.to(t, ms, r.slot.final(), strides(steps));
        this.goOut(r, t, ms, this.leapOf(r, v));
        if (own) r.swung = { from: t + ms / 2, up: at - lead, goes: Math.max(at - lead, at - STRIKES_MS), blow: at, on: false };
        r.coil = { from: at - lead, blow: at, raise: t };
        this.windUp(r);
        return;
      }
      const want = there || r.stays ? 0 : stepOutMs(r.weight, this.wayTo(r, v, pose) / this.scale());
      if (springs(r)) from = Math.max(t, at - lead - want);
      else {
        // It draws back, then its steps out, then its blow from there; with less time than they need, they share what there is.
        const k = Math.min(1, (at - t) / (raises + want + lead));
        if (want > 0 || raises > 0) from = at - lead * k;
        const sets = from - want * k;
        if (raises > 0) this.drawBack(r, sets - raises * k, raises * k, there ? r.approach : undefined);
        if (want > 0) this.goOut(r, sets, want * k, this.leapOf(r, v));
        // One who has nowhere to go first goes on drawing back until he strikes: he stood still between the two (filmed, 2026-12-24).
        const goes = Math.max(from, at - STRIKES_MS * k);
        if (own) r.swung = raises > 0 ? { from: sets - raises * k, up: want > 0 ? sets : goes, goes, blow: at, on: false } : { from, up: (from + at) / 2, goes: (from + at) / 2, blow: at, on: false };
      }
    }
    // A raise pose shows from the wind-up, or while it steps out (never held still before either); of one that springs, as it
    // is off. It is heard to strike from the attack's start, so it crouches from then on, however soon it is there.
    if (springs(r)) r.coil = { from: r.leap.at(t) === 0 ? t : from, blow: at, raise: from + SPRINGS.crouch * (at - from) };
    else r.coil = { from, blow: at, raise: r.approach > 0 ? t : from };
    this.windUp(r);
  }

  /** The figure an attacker strikes first, as it stands now. */
  private victim(r: Rig): Rig | undefined {
    for (const w of r.targets) {
      const v = this.rigs.get(w);
      if (v !== undefined && v.leaveAt === null) return v;
    }
    return undefined;
  }

  /**
   * A reaction on a figure whose blow is still to come ends at `after`: its wind-up is laid again from then (or from
   * where it was due, if later), so a jolt at the attack's start does not erase the wind-up.
   */
  private rewind(r: Rig, after: number): void {
    const c = r.coil;
    if (c === null || c.blow <= after) return;
    r.coil = { from: Math.min(Math.max(c.from, after), c.blow - 60), blow: c.blow, raise: Math.max(c.raise, Math.min(after, c.blow - 60)) };
    this.windUp(r);
  }

  /** Whether a figure has `pose` among its poses (StageTable.poses). */
  private has(r: Rig, pose: string): boolean {
    return r.poses.includes(pose);
  }

  /** How long a change from pose `from` to `to` is blended: by how far its head travels (`BLEND`); a thing's is a cut (`rigid`). */
  private blendMs(r: Rig, from: string, to: string): number {
    if (r.looks.rigid === true) return 0;
    const a = this.env.head?.(r.who, from) ?? null;
    const b = this.env.head?.(r.who, to) ?? null;
    if (a === null || b === null) return BLEND.unknown;
    return Math.min(BLEND.max, Math.max(BLEND.min, Math.hypot(a.x - b.x, a.up - b.up) * BLEND.perPx));
  }

  /**
   * From the pose a blow left a figure in back to rest at `t`, each change blended by how far its head travels: through
   * its recover pose where it has one, held a moment between. Returns when it comes into its rest pose. Reduced motion
   * cuts straight back.
   */
  private backToRest(r: Rig, pose: string, t: number): number {
    if (this.reduced) {
      r.pose.cut(t, r.rest);
      return t;
    }
    let at = t;
    let from = pose;
    if (pose === "hit" && this.has(r, "recover")) {
      const ms = this.blendMs(r, pose, "recover");
      r.pose.cut(at, "recover", ms);
      at += ms + RECOVER_HOLD;
      from = "recover";
    }
    r.pose.cut(at, r.rest, this.blendMs(r, from, r.rest));
    return at;
  }

  /**
   * Whether `v` stands on the side `a` faces. Nothing is mirrored: a figure with its back to another strikes where it
   * faces.
   */
  private faces(a: Rig, v: Rig): boolean {
    return (v.slot.final() - a.slot.final()) * a.side > 0;
  }

  /** Whether it answers a blow with its own body. */
  private answers(r: Rig): boolean {
    return r.looks.hit === "own" || (this.env.answers?.(r.who) ?? false);
  }

  /** Whether it strikes with its own body (`DirectorEnv.strikes`). */
  private byItself(r: Rig): boolean {
    return this.env.strikes?.(r.who) ?? false;
  }

  /** Whether somebody on it gives the order for its blow (`DirectorEnv.manned`). */
  private manned(r: Rig): boolean {
    return this.env.manned?.(r.who) ?? false;
  }

  /** Whether it goes to whom it strikes on legs of its own (`DirectorEnv.gait`), so that what it strikes with is seen to land. */
  private steps(r: Rig): boolean {
    return (this.env.gait?.(r.who) ?? null) !== null;
  }

  /** A blow's own lunge: its class's reach and its own share, in px as drawn; one that strikes with its own body steps in. */
  private fullReach(a: Rig): number {
    return this.byItself(a) ? STEPS_IN * a.height : this.classReach(a);
  }

  private classReach(a: Rig): number {
    return REACH * CLASS[a.weight].reach * own(a, 9) * this.scale() * (this.level === "lively" ? 1.15 : 1);
  }

  /** How `v` stands, for `a` to strike at (`Told.swing`). */
  private aimed(a: Rig, v: Rig): Aimed {
    return { rises: (a.feetY - v.feetY) / a.height, tall: v.height / a.height };
  }

  /**
   * How far a blow must carry its figure from where it stands for its drawing in `pose` to land `OVERLAP_PX` into its
   * victim standing at rest (px as drawn): the room between them less both drawings' reach (actors.ts `front`).
   */
  private contact(a: Rig, v: Rig, pose: string, using: string | null, by = a.throws): number {
    const reachA = this.env.front?.(a.who, pose, using, by, this.aimed(a, v)) ?? 0.3 * a.height;
    const reachV = this.env.front?.(v.who, v.rest) ?? 0.25 * v.height;
    // One that folds over what strikes her is met a little deeper; how long the way takes is reckoned without it (`wayTo`).
    const deeper = by !== null && this.byItself(a) && this.answers(v) ? MEETS * v.height : 0;
    return Math.abs(a.slot.final() - v.slot.final()) - reachA - reachV + OVERLAP_PX * this.scale() + deeper;
  }

  /**
   * How far a figure steps out before its blow (px as drawn): none when its lunge carries it there (up to `SLACK` times
   * its class's reach), else the rest of the way after its class's lunge (BRIEF 5.4: a blow reaches the one it hits).
   */
  private approachOf(a: Rig, v: Rig, pose: string, using = a.using, by = a.throws, full = this.fullReach(a)): number {
    if (!this.faces(a, v)) return 0;
    const c = this.contact(a, v, pose, using, by);
    return c > SLACK * full ? c - full : 0;
  }

  /**
   * How far a blow reaches from its slot as it winds up: from a step out, that and its class's lunge; from where it
   * stands, until its drawing meets its victim, never under two fifths of its class's reach nor over `SLACK` times it. One
   * that `stays` goes no further than the least of that.
   */
  private blowReach(a: Rig, v: Rig | undefined, pose: string): number {
    const full = this.fullReach(a);
    if (a.stays) return CLOSE_SHARE * full;
    const over = this.overIt(a, v, pose);
    if (over !== null) return over;
    if (a.approach > 0) return a.approach + full;
    if (v === undefined) return full;
    return Math.min(SLACK * full, Math.max(CLOSE_SHARE * full, this.contact(a, v, pose, a.using)));
  }

  /**
   * How far a leap onto a victim beside or behind it carries a figure (px as drawn, under 0 back), so its drawing's far
   * end comes down on the victim's middle: null where it does not leap, or its victim is still ahead of it. Regression
   * (played, 2026-12-21): a dog running ahead of the back carriage leapt straight up at the carriage before it, and the
   * blow's star burst at its tail.
   */
  private overIt(a: Rig, v: Rig | undefined, pose: string): number | null {
    if (v === undefined || this.leapOf(a, v) === 0) return null;
    const middle = (v.slot.final() - a.slot.final()) * a.side - (this.env.front?.(a.who, pose) ?? 0.3 * a.height);
    return middle < 0 ? middle : null;
  }

  /**
   * How far a figure goes before its blow, in px as drawn: its step out, and one on wheels, or that springs, up to its
   * victim's line too. It is the same whatever it strikes with, for the time of an attack is reckoned from it.
   * Regression (a player's look, 2026-12-24): a big man right under the one he struck sprang 300 px up in two frames, for
   * his way out alone was none.
   */
  private wayTo(a: Rig, v: Rig, pose: string): number {
    const out = this.approachOf(a, v, pose, null, null, this.classReach(a));
    return swerves(a) || springs(a) ? Math.hypot(this.overIt(a, v, pose) ?? out, this.leapOf(a, v)) : out;
  }

  /** The pose a blow is reckoned in: a raise's chop where it has no contact pose, else the blow's. */
  private aimPose(r: Rig, throws: Swing | null): string {
    return throws === "raise" && !this.has(r, "contact") ? this.raisePose() : this.strikePose(r, 1, throws);
  }

  /**
   * How long `who` steps out to strike `at` from where it stands now, in ms at Normal (weight.ts `STEP_OUT`), 0 for a
   * blow that reaches from there: the replay times a melee attack by it (`Replayer.setReach`).
   */
  reachMs(who: FigureId, at: FigureId): number {
    const r = this.rigs.get(who);
    const v = this.rigs.get(at);
    if (this.reduced || r === undefined || v === undefined || r.kind !== "fighter" || r.leaveAt !== null) return 0;
    return stepOutMs(r.weight, this.wayTo(r, v, this.aimPose(r, "blow")) / this.scale());
  }

  /**
   * Out toward its victim from `t0` over `ms` (its `approach`): quick steps with its class's bob, leaning into them,
   * then a plant. One on wheels runs, `up` to its victim's line first.
   */
  private goOut(r: Rig, t0: number, ms: number, up: number): void {
    if (swerves(r)) {
      r.leap.to(t0, ms * SWERVE, up, ease.inOut);
      if (r.approach > 0) r.lunge.to(t0, ms, r.approach, ease.inOut);
      return;
    }
    const gait = this.env.gait?.(r.who) ?? null;
    const steps = gait === null ? Math.max(1, Math.round(ms / 110)) : Math.max(2, Math.round(ms / gait.stride));
    r.lunge.to(t0, ms, r.approach, strides(steps));
    this.stride(r, t0, ms, steps);
    if (gait === null) r.tilt.to(t0, Math.min(90, ms / 2), this.lv(4 * DEG), ease.out);
    else if (r.tilt.at(t0) !== 0) {
      r.tilt.to(t0, Math.min(90, ms / 2), DRAWS.into, ease.out);
      r.squash.to(t0, Math.min(90, ms / 2), 0, ease.out);
    }
  }

  /** Its weight goes back on its own spot from `t0` over `ms`, before it sets out (game.ts Beat "attack" `raises`). */
  private drawBack(r: Rig, t0: number, ms: number, base = r.lunge.at(t0)): void {
    if (this.byItself(r)) {
      r.lunge.to(t0, ms, base, ease.out);
      return;
    }
    const k = this.roomBack(r, DRAWS.back * r.height, DRAWS.lean, base);
    r.lunge.to(t0, ms, base - DRAWS.back * r.height * k, ease.out);
    r.tilt.to(t0, ms, -DRAWS.lean * Math.max(0, k), ease.out);
    r.squash.to(t0, ms, 0.05, ease.out);
  }

  /** How long a figure's stride takes walking: a small figure scurries at its bob's pace. */
  private strideMs(r: Rig): number {
    const gait = this.env.gait?.(r.who) ?? null;
    if (gait !== null) return gait.stride * HOMEWARD;
    return r.weight === "small" ? CLASS.small.bob.period : STRIDE.ms;
  }

  /**
   * A walk's bob in `steps` strides from `t0` over `ms` (`STRIDE`): off the floor mid-stride, landing with a squash. A body
   * on legs of its own is told of its strides instead, and the ground knows each one that is heavy.
   */
  private stride(r: Rig, t0: number, ms: number, steps: number): void {
    const gait = this.env.gait?.(r.who) ?? null;
    if (gait !== null) {
      r.walk = { t0, t1: t0 + ms, period: ms / steps, amp: 0, own: true };
      if (gait.jolt > 0) for (let k = 1; k <= steps; k++) {
        // It comes down on the last of them with all it has, and stands.
        const jolt = gait.jolt * (k === steps ? LAST_JOLT : 1);
        this.punch(t0 + (k * ms) / steps, r.side, 0.3 * jolt, jolt);
        this.dust(r, t0 + (k * ms) / steps, 0.7);
      }
      return;
    }
    const squash = Math.max(STRIDE.squash, CLASS[r.weight].bob.squash);
    r.walk = { t0, t1: t0 + ms, period: ms / steps, amp: this.lv(STRIDE.bob[r.weight]) * this.scale(), squash };
  }

  /**
   * A figure coming home from a blow whose place the scene moves: it walks from where it is straight to the new place,
   * the walk home and the walk on as one move, there no sooner than the fallen have gone. Regression (ask T7-rest-walk,
   * the second game's slice, 2026-12-10): after its blow the last foe walked back to its old place (x 810), stood, and
   * then walked on to its new one (x 650).
   */
  private homeTo(r: Rig, x: number, t: number): Way {
    const start = Math.max(t, r.walk!.t0);
    const from = r.slot.at(start) + r.lunge.at(start);
    const ms = Math.max(beat.slide, walkMs(x - from, this.width), this.exitsEnd() - start);
    const steps = Math.max(1, Math.round(ms / this.strideMs(r)));
    const gait = strides(steps);
    r.slot.to(start, ms, x, gait);
    r.lunge.to(start, ms, 0, gait);
    this.stride(r, start, ms, steps);
    r.homing = start + ms;
    r.homeFrom = start;
    return { at: start, ms, gait };
  }

  /**
   * How it goes by another and not through him: -1 further off than the row, on its way home from a blow, or to its place
   * past somebody who stands between; 1 nearer than the row, on its way to whom it strikes past one who stands there or is
   * on his way home; 0 in the row. `over`: how long whoever draws it takes to bring it from the one to the other, ms, so
   * that it is in the row again as it arrives. (A stranger's film, 2026-12-23: the third of three went through two of them,
   * and one going home and the next one coming crossed in one spot.)
   */
  lane(r: Rig, t: number, over = 0): -1 | 0 | 1 {
    if (this.reduced || r.leaveAt !== null || r.kind !== "fighter" || r.rolls !== null) return 0;
    if (t >= r.homeFrom && t < r.homing) return t < r.homing - over ? -1 : 0;
    const others = [...this.rigs.values()].filter((o) => o !== r && o.side === r.side && o.kind === "fighter" && o.leaveAt === null);
    if (!r.slot.still(t)) {
      const [from, to] = [r.slot.at(t), r.slot.final()].sort((a, b) => a - b) as [number, number];
      return others.some((o) => o.slot.still(t) && o.slot.at(t) > from && o.slot.at(t) < to) ? -1 : 0;
    }
    const w = r.walk;
    if (w === null || r.throws === null || r.approach <= 0 || t < w.t0 || t >= w.t1 - over) return 0;
    // By how far it has gone out: whoever is not behind it yet, on this side of where it strikes.
    return others.some((o) => {
      const ahead = (o.slot.at(t) - r.slot.at(t)) * r.side + o.lunge.at(t);
      return ahead > r.lunge.at(t) - PASSES * r.height && ahead < r.approach;
    }) ? 1 : 0;
  }

  /** How long a figure takes to walk back from where its blow took it: a walk's pace, never under 200. */
  private walkBack(a: Rig): number {
    return Math.max(beat.back, walkMs(a.approach, this.width));
  }

  /**
   * Home from a blow struck away from its place, at a walk's pace in strides, drawn in front of those it passes and
   * behind the next striker stepping out (`homing`). Its body straightens over `ms`, with its pose's blend back to
   * rest.
   */
  private walkHome(r: Rig, t: number, ms?: number, walk = this.walkBack(r)): void {
    if (swerves(r)) {
      r.lunge.to(t, walk, 0, ease.inOut);
      r.leap.to(t + walk * (1 - SWERVE), walk * SWERVE, 0, ease.inOut);
    } else {
      const gait = this.env.gait?.(r.who) ?? null, hurries = gait !== null && walk < this.walkBack(r);
      const steps = Math.max(2, Math.round(walk / (hurries ? gait.stride : r.weight === "small" ? STRIDE.ms : this.strideMs(r))));
      r.lunge.to(t, walk, 0, strides(steps));
      this.stride(r, t, walk, steps);
    }
    this.comesHome(r, t, t + walk);
    this.home(r, t, ms);
  }

  /**
   * Home on wheels from its last blow on `v`, which has it at `from` (game.ts Beat "attack" `rides`): from `t` on off him and
   * down on the ground they stand on, along that behind the row, and up on to the place it stands on.
   */
  private rideHome(r: Rig, v: Rig, t: number, from: number): void {
    const ms = this.walkBack(r), lands = t + RIDES_HOME.down * ms, pops = t + RIDES_HOME.pops * ms, home = t + ms;
    const own = this.standsOn(r), low = Math.max(0, (this.ground?.floor ?? v.feetY) - own), x = r.slot.final();
    // It has to be up before the edge of what it stands on.
    const under = this.ground?.raised.find((g) => x > g.from && x < g.to && g.top === own), edge = under === undefined ? 0 : r.side === 1 ? under.to - x : x - under.from;
    const foot = Math.min(from, Math.max(RIDES_FROM * r.height, edge + RIDES_CLEAR * r.height)), down = Math.max(foot, from - r.wheels! * r.height);
    r.lunge.to(t, lands - t, down, ease.linear).to(lands, pops - lands, foot, ease.rides).to(pops, home - pops, 0, ease.soft);
    if (low > 0) r.dy.to(t, lands - t, low, ease.gains).to(pops, (home - pops) * 0.6, 0, ease.soft);
    r.homeward = { t0: t, ms };
    this.comesHome(r, t, home);
    this.home(r, t, lands - t);
    // He takes the kick, unless this blow has him down by then (`goDown`).
    const { far, by, up } = RIDES_HOME.kicks;
    v.kicked = t;
    v.knock.to(t, by, far * v.height, ease.out).to(t + by, up - by, 0, ease.inOut);
  }

  /**
   * From the blow that ended `v` he does not go home: from `t` on he walks up to them, in front of whoever is on his way,
   * and stands over them where they lie, `far` of his height from them. He goes all of the way in one, however far, and where
   * the scene changes meanwhile he goes on through that (`put`). Regression (filmed, 2026-12-25): who had far to go stood
   * still in the dark half way there until the next page was up, and walked on from there. What has no legs comes up as it
   * came in: a wagon rolls, whatever stands on a pole is walked there.
   */
  private comesOver(r: Rig, v: Rig, t: number, far: number = STANDS_OVER.far): void {
    // What it had of a way home is off.
    r.walk = null;
    r.homing = r.homeFrom = Number.NEGATIVE_INFINITY;
    // What it held out for a blow still to come (`holds`) goes down as it sets out.
    if (r.swung?.shown !== undefined) r.swung = { ...r.swung, shown: Math.min(r.swung.shown, t) };
    const from = r.lunge.at(t), lies = v.slot.final() - v.side * v.knock.final();
    const to = (lies + v.side * far * r.height - r.slot.final()) * r.side, stride = this.strideMs(r);
    // As many steps as so far takes, two at the least: with one more he trod on the spot, his feet across each other (filmed, 2026-12-24).
    const most = Math.max(2, Math.round((to - from) / (STANDS_OVER.step * r.height)));
    const ms = to <= from ? 0 : Math.min(STANDS_OVER.longest, Math.max(walkMs(to - from, this.width), most * stride));
    r.lunge.to(t, 0, from);
    r.standsOver = Math.max(t, t + ms - LOOKS_DOWN);
    if (ms === 0) return;
    r.approach = to;
    if (r.looks.enters === "brakes" && !this.steps(r)) return void r.lunge.to(t, ms, to, ease.smooth);
    const steps = Math.min(most, Math.max(2, Math.round(ms / stride)));
    r.lunge.to(t, ms, to, strides(steps));
    this.stride(r, t, ms, steps);
  }

  /** A shot leaves at `t` and lands at `lands` (game.ts Beat "attack" `flies`): the gun kicks back in its shooter's hands, the `n`th of them less. */
  private shoots(r: Rig, v: Rig | undefined, t: number, lands: number, n: number): void {
    const s = this.scale();
    // On the picture of the shot it lies as he aimed it, or its flash hung under a barrel thrown up already.
    const { after, by, home } = KICKS;
    r.lunge.to(t, after, r.lunge.at(t)).to(t + after, by, -this.lv(n > 1 ? 10 : 16) * s, ease.out).to(t + after + by, home, 0, ease.out);
    r.tilt.to(t, after, r.tilt.at(t)).to(t + after, by, -this.lv(5 * DEG), ease.out).to(t + after + by, home, 0, ease.out);
    // Shot in its own pose, as it leaves and not as the blow lands.
    r.pose.cut(t, this.strikePose(r, n > 1 ? 0 : 1));
    this.fx = this.fx.filter((f) => !(f.kind === "shot" && f.who === r.who && f.t0 >= t));
    this.fx.push({ kind: "shot", who: r.who, to: v?.who ?? null, t0: t, lands, t1: Math.max(lands, t + SMOKE_MS) });
  }

  /** A sweep's wind-up where it stands: pull back and crouch until the first hit. */
  private sweepWindUp(r: Rig, t: number): void {
    if (this.reduced) return;
    if (this.byItself(r)) return;
    const s = this.scale();
    r.lunge.to(t, beat.windUp, -PULL * s, ease.out);
    r.squash.to(t, beat.windUp, 0.06, ease.out);
    r.tilt.to(t, beat.windUp, -0.07, ease.out);
  }

  /**
   * The anticipation, from its coil's start to its blow, so the blow lands on the hit's cue: drawn back, crouched (a
   * heavy figure risen), leaning back, never still (it creeps the last of the way), then in the last 40 ms the travel
   * to 85% of the reach. A raise pose shows for its last 220 ms at most; a shooter stays where it stands; a throw is
   * thrown so it lands on the cue. Each figure's own share keeps two of a kind from moving alike.
   */
  private windUp(r: Rig): void {
    const c = r.coil;
    if (this.reduced || c === null) return;
    const s = this.scale();
    const t = c.from;
    const lead = Math.max(40, c.blow - t);
    const v = this.victim(r);
    const reach = this.blowReach(r, v, this.aimPose(r, r.throws));
    // From a step out its wind-up is drawn back from there, and travels on to its blow.
    const base = r.approach;
    const toward = base + 0.85 * (reach - base);
    const travel = c.blow - Math.min(40, lead / 2);
    const go = travel - t;
    const up = melee(r.throws ?? "blow") && !r.stays ? this.leapOf(r, v) : 0;
    if (up !== r.leap.final() && !springs(r)) r.leap.to(Math.max(t, c.blow - LEAP_MS), Math.min(lead, LEAP_MS), up, ease.out);
    const over = up !== 0 && reach < 0;
    if (this.byItself(r) && !over) {
      this.bodyWinds(r, v, c, base, toward);
      return;
    }
    if (r.swung !== null && r.swung.up <= t + 1 && !r.swung.on && melee(r.throws)) {
      // Drawn back already before it set out: it plants its feet and goes on into the blow, or the bite, which it hops at.
      const plants = Math.max(t, Math.min(travel, r.swung.goes)), hop = r.throws === "bite" ? this.lv(14) * s : 0;
      r.lunge.to(t, plants - t, base, ease.out).to(plants, c.blow - plants, toward, ease.in);
      r.squash.to(t, plants - t, 0.05, ease.out).to(plants, c.blow - plants, 0, ease.in);
      r.tilt.to(t, plants - t, -this.lv(3 * DEG), ease.out).to(plants, c.blow - plants, 2 * DEG, ease.in);
      if (hop > 0) r.lift.to(plants, (c.blow - plants) / 2, -hop, ease.out).to((plants + c.blow) / 2, (c.blow - plants) / 2, 0, ease.in);
      return;
    }
    switch (r.throws) {
      case "shot": {
        const aim = Math.min(100, Math.max(40, lead - r.flies));
        r.tilt.to(t, aim, -2 * DEG, ease.out);
        r.squash.to(t, aim, 0.03, ease.out);
        r.lunge.to(t, aim, -6 * s, ease.out);
        // Laid again after a reaction (`rewind`), one that has left already is not shot twice.
        const leaves = c.blow - r.flies;
        if (this.manned(r)) this.sendsOff(r, t, Math.max(t + 40, leaves), 40, c.blow);
        if (r.flies > 0 && (leaves >= t || !this.fx.some((f) => f.kind === "shot" && f.who === r.who && f.lands === c.blow))) this.shoots(r, v, Math.max(t, leaves), c.blow, 1);
        return;
      }
      case "throw": {
        const step = t + Math.max(20, lead - 80);
        const k = this.roomBack(r, this.lv(24) * s, this.lv(6 * DEG), 0);
        r.lunge.to(t, step - t, -this.lv(24) * s * k, ease.out).to(step, c.blow - step, 28 * s, ease.in);
        r.tilt.to(t, step - t, -this.lv(6 * DEG) * Math.max(0, k), ease.out).to(step, c.blow - step, 4 * DEG, ease.in);
        this.fx = this.fx.filter((f) => !(f.kind === "throw" && f.who === r.who && f.t0 >= t));
        if (v !== undefined) this.fx.push({ kind: "throw", who: r.who, to: v.who, t0: step, t1: c.blow });
        // Drawn back in its raise pose, and its arm out empty from the moment the thing leaves its hand, where it has
        // that pose.
        if (this.has(r, "contact")) r.pose.cut(t, this.raisePose()).cut(step, "contact");
        return;
      }
      case "bite": {
        const hop = this.lv(14) * own(r, 10) * s;
        r.squash.to(t, go * 0.6, this.lv(COIL.small.squash) * own(r, 11), ease.out).to(t + go * 0.6, go * 0.4, 0.12, ease.linear).to(travel, c.blow - travel, -0.05, ease.out);
        r.lunge.to(t, go, base - COIL.small.pull * own(r, 12) * s, ease.out).to(travel, c.blow - travel, toward, ease.in);
        r.lift.to(travel, (c.blow - travel) / 2, -hop, ease.out).to(travel + (c.blow - travel) / 2, (c.blow - travel) / 2, 0, ease.in);
        if (over) r.lunge.to(t, lead, reach, ease.inOut);
        return;
      }
      default: {
        const k = COIL[r.weight];
        // Its weapon goes up for the blow's last 220 ms at most, stepping out or winding up.
        if (r.throws === "raise") r.pose.cut(Math.max(c.raise, c.blow - RAISE_MS), this.raisePose());
        // A pictured attack is held through the wind-up into the blow, where the figure has one (`pictureAttack`).
        else if (r.looks.bursts === undefined) this.pictureAttack(r, c.raise);
        if (up !== 0 && springs(r)) {
          this.spring(r, c, up, over ? reach : toward);
          return;
        }
        const big = r.weight === "heavy" || r.weight === "boss";
        // Drawn back fast to most of the way, then creeping the rest until the travel: still moving when it strikes.
        const fast = go * 0.6;
        const room = this.roomBack(r, this.lv(k.pull) * own(r, 12) * s, this.lv(k.lean) * own(r, 13), base);
        const pull = this.lv(k.pull) * own(r, 12) * s * room;
        const lean = this.lv(k.lean) * own(r, 13) * Math.max(0, room);
        r.lunge.to(t, fast, base - pull * 0.8, ease.out).to(t + fast, go - fast, base - pull, ease.linear).to(travel, c.blow - travel, toward, ease.in);
        r.squash.to(t, fast, k.squash * 0.8, ease.out).to(t + fast, go - fast, k.squash, ease.linear).to(travel, c.blow - travel, 0, ease.in);
        r.tilt.to(t, fast, -lean * 0.8, ease.out).to(t + fast, go - fast, -lean, ease.linear).to(travel, c.blow - travel, 2 * DEG, ease.in);
        if (big) {
          const rise = this.lv(k.lift) * s;
          r.lift.to(t, fast, rise * 0.8, ease.out).to(t + fast, go - fast, rise, ease.linear).to(travel, c.blow - travel, 0, ease.in);
          // Coiled at the top: a tremble as it holds the weight up.
          r.shake = { t0: t + fast, ms: go - fast, amp: 1.5 * s, every: 40 };
        }
        if (over) r.lunge.to(t, lead, reach, ease.inOut);
      }
    }
  }

  /** A crouch on what it stands on, leaning back, until its `raise`, then off it, `up` and `toward` its victim in one arc, there as its blow lands. One in the air already goes on from where it is. */
  private spring(r: Rig, { from: t, blow, raise }: NonNullable<Rig["coil"]>, up: number, toward: number): void {
    const off = r.leap.at(t) === 0 ? Math.max(t, raise) : t;
    if (off > t) {
      r.lunge.to(t, off - t, 0, ease.out);
      r.squash.to(t, off - t, SPRINGS.sinks, ease.out);
      r.tilt.to(t, off - t, -this.lv(SPRINGS.leans), ease.out);
    }
    const air = blow - off, by = SPRINGS.by * air;
    if (this.has(r, AIR)) r.pose.cut(off, AIR);
    r.lunge.to(off, air, toward, ease.linear);
    r.leap.to(off, air, up, ease.soft);
    r.squash.to(off, by, -0.08, ease.out).to(off + by, air - by, -0.03, ease.smooth);
    r.tilt.to(off, by, this.lv(SPRINGS.into), ease.out).to(off + by, air - by, this.lv(5 * DEG), ease.smooth);
  }

  /** `c`, px up negative, goes to `to` over `ms` as a thing thrown does: `rise` over the higher of its two ends, then down. */
  private arc(c: Channel, t: number, ms: number, to: number, rise: number): void {
    const from = c.at(t);
    const top = Math.min(from, to) - rise;
    const up = Math.sqrt(from - top) / (Math.sqrt(from - top) + Math.sqrt(to - top));
    c.to(t, ms * up, top, ease.soft).to(t + ms * up, ms * (1 - up), to, ease.gains);
  }

  /** From its victim back onto what it sprang from, in one arc from `t`, no foot set down on the way. */
  private springHome(r: Rig, t: number): void {
    const lands = t + SPRINGS.home;
    this.home(r, t, SPRINGS.home);
    r.lunge.to(t, SPRINGS.home, 0, ease.linear);
    this.arc(r.leap, t, SPRINGS.home, 0, SPRINGS.rise * r.height);
    r.tilt.to(t, 0.4 * SPRINGS.home, this.lv(SPRINGS.after), ease.out).to(t + 0.4 * SPRINGS.home, 0.6 * SPRINGS.home, 0, ease.smooth);
    r.squash.to(t, 0.4 * SPRINGS.home, -0.05, ease.out).to(t + 0.4 * SPRINGS.home, 0.6 * SPRINGS.home, 0, ease.smooth).to(lands, 60, SPRINGS.lands, ease.out).to(lands + 60, 170, 0, ease.smooth);
    this.comesHome(r, t, lands);
  }

  /**
   * Down from its leap and home in one go from `t`: thrown off fast, on the ground again for the last of its way; its body
   * straightens from `ends`, over `ms`. Regression (filmed, ask last-train, 2026-12-23): a dog came straight down where it had
   * bitten, into the one that stood there, and ran home from it a fifth of a second later. Its blow's drawing hangs back from
   * its feet, so with its feet at home its body was 200 px past its place, on its neighbour: its front is what comes home,
   * and the drawing changes as it lands, its front where it was. One that `drops` is in its own running drawing as it lets go.
   */
  private leapHome(r: Rig, t: number, ends: number, ms?: number): void {
    const way = Math.max(beat.back, walkMs(Math.max(r.approach, Math.abs(r.lunge.at(t))), this.width));
    const front = (pose: string): number => this.env.front?.(r.who, pose) ?? 0.3 * r.height;
    const off = front(r.rest) - front(r.pose.at(t));
    if (r.looks.leaps === "drops") {
      const drops = t + DROPS_HOME.air * way;
      // A blow drawn as it lands is seen for as long as it stands, on his way already.
      const lets = Math.min(drops, Math.max(t, (r.landed?.t ?? t) + (r.looks.bursts ?? 0)));
      r.lunge.to(t, way, off, ease.smooth);
      const from = r.lunge.at(lets) - off, them = this.pastThem(r, from), left = t + way - lets;
      r.lunge.set(lets, from);
      let lands = drops;
      if (them === null) r.lunge.to(lets, left, 0, ease.smooth);
      else {
        const { past } = them;
        // At one pace through the air, and from that slower and slower along the ground.
        lands = lets + (left * (from - past)) / (from + past);
        r.lunge.to(lets, lands - lets, past, ease.linear).to(lands, t + way - lands, 0, ease.soft);
      }
      r.pose.cut(lets, r.rest);
      this.arc(r.leap, t, lands - t, 0, them === null ? DROPS_HOME.rise * r.height : Math.max(DROPS_HOME.over * r.height, DROPS_HOME.clear * them.tall + r.leap.at(t)));
      this.home(r, t, lands - t);
      r.squash.to(lands, DROPS_HOME.ms, DROPS_HOME.sinks, ease.out).to(lands + DROPS_HOME.ms, DROPS_HOME.up, 0, ease.smooth);
      this.comesHome(r, t, Math.max(ends, t + way));
      return;
    }
    const lands = Math.min(ends, t + LEAPS_HOME.air * way);
    r.lunge.to(t, way, off, ease.soft);
    const at = r.lunge.at(lands) - off;
    r.lunge.set(lands, at).to(lands, t + way - lands, 0, ease.out);
    r.pose.cut(lands, r.rest);
    this.arc(r.leap, t, LEAPS_HOME.air * way, 0, LEAPS_HOME.rise * r.height);
    this.comesHome(r, t, Math.max(ends, t + way));
    this.home(r, ends, ms);
  }

  /**
   * Who stands in the way of one going home, `from` px off its place, on its own ground, right under it too: how far from its
   * place, px toward its victim, it is past all of them, and how tall the tallest is; null where nobody does. Regression (a stranger's
   * film, 2026-12-25): a dog came down where its mate ran, and for a tenth of a second they were one body with two heads.
   */
  private pastThem(r: Rig, from: number): { readonly past: number; readonly tall: number } | null {
    const reach = this.env.front?.(r.who, r.rest) ?? 0.3 * r.height;
    let past = from, tall = 0;
    for (const o of this.rigs.values()) {
      // A train beside it stands on other ground, and is not in its way.
      if (o === r || o.kind !== "fighter" || o.side !== r.side || o.rides !== null || o.leaveAt !== null || Math.abs(o.feetY - r.feetY) > r.height / 2) continue;
      const ahead = (o.slot.final() - r.slot.final()) * r.side;
      const behind = ahead - reach - (this.env.back?.(o.who, o.rest) ?? 0.3 * o.height);
      if (ahead <= 0 || behind >= from) continue;
      past = Math.min(past, Math.max(DROPS_HOME.runs * r.height, behind));
      tall = Math.max(tall, o.height);
    }
    return past >= from ? null : { past, tall };
  }

  /** On its way home from a blow from `t` until `at`, and the move it struck in is home when it is. */
  private comesHome(r: Rig, t: number, at: number): void {
    r.homing = at;
    r.homeFrom = t;
    const move = this.moveAt(r, t - 1);
    if (move !== undefined && !move.even) {
      move.end = at;
      move.t1 = move.cut ? Math.min(move.t1, at) : at;
    }
  }

  /** A blow of its body's own that has something leave it at `leaves`, the last `ms` of the way there, and is with whom it strikes at `lands`. */
  private sendsOff(r: Rig, t: number, leaves: number, ms: number, lands: number): void {
    r.swung = { from: t, up: Math.max(t + 1, Math.min(leaves - 20, t + (leaves - t) * 0.6)), goes: Math.max(t + 1, leaves - ms), blow: leaves, on: false, shown: lands };
  }

  /** The way of one that strikes with its own body, from its coil's start to its blow: it steps in with it, or stays where it stands and sends something off. */
  private bodyWinds(r: Rig, v: Rig | undefined, c: NonNullable<Rig["coil"]>, base: number, toward: number): void {
    const { from: t, blow } = c, lead = Math.max(40, blow - t);
    const sends = (leaves: number, ms: number): void => this.sendsOff(r, t, leaves, ms, blow);
    switch (r.throws) {
      case "shot": {
        // Laid again after a reaction (`rewind`), one that has left already is not shot twice.
        const leaves = blow - r.flies;
        sends(Math.max(t + 40, leaves), 40);
        if (r.flies > 0 && (leaves >= t || !this.fx.some((f) => f.kind === "shot" && f.who === r.who && f.lands === blow))) this.shoots(r, v, Math.max(t, leaves), blow, 1);
        return;
      }
      case "throw": {
        const leaves = t + Math.max(20, lead - 80);
        sends(leaves, STRIKES_MS);
        this.fx = this.fx.filter((f) => !(f.kind === "throw" && f.who === r.who && f.t0 >= t));
        if (v !== undefined) this.fx.push({ kind: "throw", who: r.who, to: v.who, t0: leaves, t1: blow });
        return;
      }
      default: {
        const goes = Math.max(t, Math.min(blow - 40, r.swung?.goes ?? t));
        r.lunge.to(t, goes - t, base, ease.out).to(goes, blow - goes, toward, ease.in);
      }
    }
  }

  /** How far up a figure leaps to a victim on higher ground, its head at its victim's (`leaps`; px, up is negative); 0 for none. */
  private leapOf(r: Rig, v: Rig | undefined): number {
    if (r.looks.leaps === undefined || v === undefined) return 0;
    const up = v.feetY - 0.5 * v.height - (r.feetY - 0.62 * r.height);
    if (springs(r)) return Math.min(up, -SPRINGS.least * r.height);
    return up < -0.2 * r.height ? up : 0;
  }

  /**
   * How much of its wind-up's draw back (`pull` px) and lean back (`lean` radians) a figure, drawn `base` px toward its
   * victim, has room for before its back leaves the stage, as a share of both, 1 for all of it: below 0 it steps toward
   * its victim instead, as far as its drawing needs to come back inside.
   */
  private roomBack(r: Rig, pull: number, lean: number, base: number): number {
    const back = Math.max(...[r.rest, this.raisePose()].map((p) => this.env.back?.(r.who, p) ?? 0.3 * r.height));
    // Its back at rest, against the stage's edge behind it: what it may still move that way.
    const edge = this.edge(r);
    const room = (edge - (r.slot.final() - r.side * back)) * -r.side + base;
    const need = pull + Math.tan(lean) * r.height * 0.8;
    return need <= 0 || room >= need ? 1 : Math.max(-1, room / need);
  }

  /** The edge of the stage behind a figure, as far as it is drawn (`bleed`). */
  private edge(r: Rig): number {
    return r.side === 1 ? -this.bleed.left : this.width + this.bleed.right;
  }

  /**
   * That edge for a figure that has its place at `t`, `shown` in this pose: what is done to it, and what it does, takes its
   * drawing no further (actors.ts `inside`). Null for one on its way in, along or out, for one that rides, and for the
   * drawing of its stride (scenery.ts `Carry.pose`), which comes and goes at every bound.
   */
  edgeBehind(r: Rig, t: number, shown: string): number | null {
    return r.kind === "fighter" && r.leaveAt === null && r.rides === null && r.pose.at(t) === shown && r.slot.at(t) === r.slot.final() ? this.edge(r) : null;
  }

  /**
   * A hit's knock back (px) and the share of its lean back that keep `v`'s drawing in `pose` inside the stage: `px` and
   * `lean` (radians, with a small figure's turn) are what the hit asks, `grow` how much more they give with another blow
   * to come. The room is from its drawing's back, where its feet stand now, to the stage's edge behind it, less what the
   * pose's own lean, the shake and the squash take. With room for less than the hit asks, both shrink in proportion;
   * where the pose alone stands out, the knock steps it in instead, as far as its drawing needs (as `roomBack` does for a
   * wind-up). Regression (ask T7-knock-edge, the second game's slice, 2026-12-09): at 1024 by 768 a foe's two blows
   * knocked Wren 43 px back and her hit pose's pick left the window, and at lively the knock and lean are half as much
   * again.
   */
  private knockFit(v: Rig, pose: string, px: number, lean: number, grow: number, shake: number, t: number): { readonly knock: number; readonly share: number } {
    // The hit's squash widens the drawing by up to 4%.
    const back = (this.env.back?.(v.who, pose) ?? 0.3 * v.height) * 1.04;
    const feet = v.slot.at(t) + v.side * v.lunge.at(t);
    const edge = this.edge(v);
    // A stand-in leans as its pose would (rig.ts STAND_IN_LEAN): that lean is the pose's, not the hit's.
    const own = v.pictured.has(pose) ? 0 : Math.max(0, -(STAND_IN_LEAN[pose] ?? 0));
    const room = (feet - v.side * back - edge) * v.side - Math.sin(own) * v.height - shake - KNOCK_MARGIN;
    const need = (px + Math.sin(Math.max(0, lean)) * v.height) * grow;
    if (room <= 0) return { knock: room / grow, share: 0 };
    const share = need <= room ? 1 : room / need;
    return { knock: px * share, share };
  }

  /**
   * What a blow `k` times its class's own size does to one struck in `pose`, as far as the stage's edge behind it lets it
   * go: the knock, the lean and a small figure's turn, at their most (`grow` times as much), keep its drawing inside.
   * `share`: how much of its lean and turn that leaves it.
   */
  private givesWay(v: Rig, pose: string, k: number, grow: number, t: number): { readonly own: boolean; readonly shake: number; readonly spin: number; readonly leans: number; readonly knock: number; readonly share: number } {
    const c = CLASS[v.weight], s = this.scale(), own = this.answers(v);
    const shake = c.shake * (this.level === "lively" ? 1.3 : 1) * s;
    const spin = v.weight === "small" && !own ? this.lv(0.14) : 0;
    const leans = own ? 0 : this.lv(c.lean * Math.min(k, 2));
    return { own, shake, spin, leans, ...this.knockFit(v, pose, this.lv(c.knock * k) * s, leans + spin, grow, shake, t) };
  }

  /**
   * The pose a figure strikes in: a raise or a throw with its contact pose strikes in it (the blow landed, the weapon
   * down); a figure with a second attack pose takes its two by turns. `ahead`: the blow that many after the last.
   */
  private strikePose(a: Rig, ahead = 0, throws: Swing | null = a.throws): string {
    if ((throws === "raise" || throws === "throw") && this.has(a, "contact")) return "contact";
    if (this.has(a, "attack2")) return (a.blows + ahead) % 2 === 1 ? "attack" : "attack2";
    return "attack";
  }

  /** A raise's wind-up pose. */
  private raisePose(): string {
    return "attack";
  }

  /**
   * A figure whose next blow's pose has a picture shows it from `t`, its wind-up's (or its step out's) start, so the pose a
   * game draws as its worst is read through the move and not as a flash at contact; a stand-in keeps its rest pose until
   * contact. Regression (ask T7-attack-hold, the third game's slice, 2026-12-11): a boss's pictured attack showed
   * for about one frame in ten of its move.
   */
  private pictureAttack(r: Rig, t: number): void {
    const pose = this.strikePose(r, 1);
    if (!r.pictured.has(pose) || r.pose.final() === pose) return;
    r.pose.cut(t, pose, this.blendMs(r, r.pose.final(), pose));
  }

  /**
   * Back to its place, standing straight: from a step out over 200, else a step back. `ms`: over as long as its pose's
   * blend back to rest, slow at both ends, so feet and pose come home as one move.
   */
  private home(r: Rig, t: number, ms?: number): void {
    if (this.reduced) return;
    if (r.lunge.final() !== 0) r.lunge.to(t, ms ?? (r.approach > 0 ? beat.back : beat.ret), 0, ms !== undefined ? ease.smooth : r.approach > 0 ? ease.inOut : ease.out);
    for (const c of [r.squash, r.tilt, r.lift, r.spin, r.rise, r.nod]) if (c.final() !== 0) c.to(t, ms ?? beat.ret, 0, ms !== undefined ? ease.smooth : ease.out);
  }

  /** The hit flash (48 ms, 64 at lively; at most three a second), for a figure whose look takes one. */
  private flashAt(r: Rig, t: number): void {
    if (this.reduced || r.looks.hit !== "flash" || r.flash?.t0 === t || !this.mayFlash(t)) return;
    r.flash = { t0: t, t1: t + (this.level === "lively" ? 64 : 48) };
  }

  /** Whether one more may flash at `t`, and counts it: at most three a second. */
  private mayFlash(t: number): boolean {
    while (this.flashes.length > 0 && this.flashes[0]! <= t - 1000) this.flashes.shift();
    if (this.flashes.length >= MOTION.flashesPerSecond) return false;
    this.flashes.push(t);
    return true;
  }

  /**
   * Whether `r` is between two movements of its own at `t`: it stands in its place, or lies, whatever is done to it
   * meanwhile. `starts`: it begins the next one now, so the last is over.
   */
  between(r: Rig, t: number, starts = false): boolean {
    if (r.leaveAt !== null || !r.slot.still(t) || (r.walk !== null && t < r.walk.t1)) return false;
    if (r.fellAt !== null) return t >= r.fellAt + this.fallsIn(r);
    if (t < r.lowUntil && r.lowUntil !== Number.POSITIVE_INFINITY) return false;
    return starts || (this.moveAt(r, t) === undefined && this.awayAt(r, t) === 0 && r.lunge.still(t) && r.lunge.at(t) === 0 && !r.pose.at(t).startsWith("attack"));
  }

  /** From `t` on another figure stands in `r`'s place, one that was on its way: where that falls by itself it lies by itself too. */
  renewed(r: Rig, t: number): void {
    if (r.lowUntil !== Number.POSITIVE_INFINITY || (this.env.falls?.(r.who) ?? null) === null) return;
    r.fellAt ??= t;
    for (const c of [r.spin, r.tilt, r.squash]) c.reset();
  }

  /** What a figure that answers with its own body is told at `t`, or null. */
  toldOf(r: Rig, t: number): Told | null {
    const does = this.ofItsBody(r, t), saw = this.sawBy(r, t), mood = r.mood;
    const over = r.standsOver === null ? (r.overThem ? 1 : null) : t <= r.standsOver ? null : ease.inOut(Math.min(1, (t - r.standsOver) / LOOKS_DOWN));
    const ready = !r.staysReady && r.swung !== null && r.swung !== r.readyFrom && t >= r.swung.blow ? null : r.ready;
    const body = ready === null && saw === null && mood === null && r.shows === null && over === null ? does : { ...does, ...(ready === null ? {} : { ready }), ...(saw === null ? {} : { saw }), ...(mood === null ? {} : { mood }), ...(r.shows === null ? {} : { shows: r.shows }), ...(over === null ? {} : { over }) };
    if (this.reduced && r.struck !== null && this.heldIn(r, t)) return { struck: { ms: STILL.ms, toward: r.struck.toward, hard: Math.max(STILL.hard, r.struck.hard), big: r.struck.big, flash: false }, walked: null, ...body };
    if (this.reduced || !this.answers(r)) return body === null ? null : { struck: null, walked: null, ...body };
    const { struck: s, walked: w } = r;
    const struck = s === null || t < s.t0 || t > s.t0 + STRUCK.ms ? null : { ms: t - s.t0, toward: s.toward, hard: s.hard, big: s.big, flash: s.flash, ...(s.held ? { held: true as const } : {}), ...(s.on === undefined ? {} : { on: s.on }), ...(s.pulled ? { pulled: true as const } : {}), ...(s.shaken ? { shaken: true as const } : {}) };
    const walked = w === null || t < w.t0 || t > w.t0 + w.of + WALKED_MS ? null : { ms: t - w.t0, of: w.of };
    const h = r.homeward, x = (at: number): number => r.slot.at(at) + r.side * r.lunge.at(at);
    const home = h === null || t < h.t0 || t >= h.t0 + h.ms + RIDES_HOME.stays || (s !== null && s.t0 > h.t0 && t >= s.t0) ? null : { began: h.t0, ms: t - h.t0, of: h.ms, gone: Math.abs(x(t) - x(h.t0)) / r.height, all: Math.abs(x(h.t0 + h.ms) - x(h.t0)) / r.height };
    return struck === null && walked === null && body === null && home === null ? null : { struck, walked, ...body, ...(home === null ? {} : { home }) };
  }

  /** Whether one stands in the blow it took, with motion off. */
  private readonly heldIn = (r: Rig, t: number): boolean => r.struck?.still !== undefined && t >= r.struck.t0 && t < r.struck.still;

  /** What one that watches sees the one it faces do at `t`. */
  private sawBy(r: Rig, t: number): Told["saw"] | null {
    if (this.reduced || !(this.env.watches?.(r.who) ?? false)) return null;
    for (const other of this.rigs.values()) {
      const move = other.side === r.side ? undefined : this.moveAt(other, t);
      if (move !== undefined) return { name: move.name, began: move.t0, ms: t - move.t0 };
    }
    return null;
  }

  /** What one that goes and falls by itself is told of its strides, its blow and its fall at `t`, or null for nothing of them. */
  private ofItsBody(r: Rig, t: number): Pick<Told, "steps" | "swing" | "felled"> | null {
    const falls = this.env.falls?.(r.who) ?? null, gait = this.env.gait?.(r.who) ?? null;
    if (falls !== null && r.fellAt !== null) return t < r.fellAt ? null : { felled: { ms: this.reduced ? Number.POSITIVE_INFINITY : t - r.fellAt, left: 1, ...(r.forNow ? { back: true as const } : {}) } };
    if (falls !== null && r.rose !== null && t < r.rose.t + this.risesIn(r)) {
      const up = Math.max(0, (t - r.rose.t) / this.risesIn(r));
      return { felled: { ms: t - r.rose.fellAt, left: 1 - ease.inOut(up), up, ...(r.forNow ? { back: true as const } : {}) } };
    }
    if (gait === null && !this.manned(r)) return null;
    // With motion off one that strikes with its own body is in the blow as it lands for as long as its pose is.
    if (this.reduced) return (this.ground !== null || this.byItself(r) || this.manned(r)) && r.throws !== null && r.pose.at(t) === this.strikePose(r) ? { swing: { at: 1, left: 1, held: 1, by: r.throws, ...(r.using === null ? {} : { with: r.using }) } } : null;
    const w = r.walk, swung = this.swungAt(r, t), using = swung === null || r.using === null ? swung : { ...swung, with: r.using };
    const swing = using === null ? null : this.byItself(r) || this.manned(r) || r.pulls ? { ...using, ...this.carriedIn(r, t), ...(r.swung!.on ? { again: true as const } : {}) } : { ...using, ...this.aimedIn(r, t) };
    const x = (at: number): number => r.slot.at(at) + r.side * r.lunge.at(at);
    const steps = w !== null && w.own === true && t >= w.t0 && t < w.t1 ? { at: (t - w.t0) / w.period, of: Math.round((w.t1 - w.t0) / w.period), way: x(w.t1) < x(w.t0) ? (-1 as const) : (1 as const), gone: Math.abs(x(t) - x(w.t0)) / r.height, all: Math.abs(x(w.t1) - x(w.t0)) / r.height, ...(r.leaveAt === null ? {} : { off: true as const }) } : null;
    // A shot, a throw, and a strike it is only shown in (Beat "pose") have no way to her: its body goes by the stage's own `attack`. One that
    // strikes with its own body has its swing for the first two.
    const shoots = (r.swung === null && r.pose.at(t).startsWith("attack")) || (!this.byItself(r) && (r.throws === "shot" || r.throws === "throw"));
    return steps === null && swing === null && !shoots ? null : { ...(steps === null ? {} : { steps }), ...(swing === null ? {} : { swing }), ...(shoots ? { shoots: true as const } : {}) };
  }

  /** How far through its blow the body of `r` is at `t` (`Told.swing`), or null with none on it. */
  private swungAt(r: Rig, t: number): NonNullable<Told["swing"]> | null {
    const w = r.swung;
    if (w === null || (t < w.from && !w.on)) return null;
    if (t < w.from) return { at: 1, left: 1 };
    if (t < w.up) return { at: w.on ? 1 - (0.5 * (t - w.from)) / (w.up - w.from) : (0.5 * (t - w.from)) / (w.up - w.from), left: 1 };
    if (t < w.goes) return { at: 0.5, left: 1 };
    if (t < w.blow) return { at: 0.5 + (0.5 * (t - w.goes)) / (w.blow - w.goes), left: 1 };
    const since = t - (r.landed !== null && r.landed.t >= w.blow - 1 ? r.landed.t + r.landed.hs : (w.shown ?? w.blow));
    return since >= SWING_LEFT_MS ? null : { at: 1, left: 1 - Math.max(0, since) / SWING_LEFT_MS };
  }

  /** Whom its blow is at, once that is on its way: how high that one stands and how tall it is (`aimed`); of a shot from the start, and how far away. */
  private aimedIn(r: Rig, t: number): Pick<NonNullable<Told["swing"]>, "rises" | "tall" | "away"> {
    if (t < r.swung!.goes && r.throws !== "shot") return {};
    const v = this.victim(r);
    if (v === undefined) return { rises: 0 };
    return { ...this.aimed(r, v), ...(r.throws === "shot" ? { away: (r.side * (v.slot.at(t) - r.slot.at(t)) - r.lunge.at(t)) / r.height } : {}) };
  }

  /** What one that strikes with its own body is told of its blow beside how far through it it is (`Told.swing`). */
  private carriedIn(r: Rig, t: number): Pick<NonNullable<Told["swing"]>, "by" | "held" | "went" | "gone" | "off" | "rises" | "tall" | "away" | "till"> {
    const w = r.swung!, landed = r.landed !== null && r.landed.t >= w.blow - 1 ? r.landed : null, by = r.throws ?? "raise";
    const to = this.aimedIn(r, t);
    const till = t < w.blow ? { till: (w.blow - t) / Math.max(1, w.blow - w.goes) } : {};
    if (t < w.goes) return { by, ...to, ...till };
    const at = (when: number): number => r.lunge.at(when) / r.height, blow = landed?.t ?? w.blow, went = at(Math.min(t, blow)) - at(w.goes);
    if (t < blow) return { by, went, ...to, ...till };
    const until = landed === null ? (w.shown ?? blow) : landed.t + landed.hs;
    // What it sent off lands while it stands in that: it does not begin to stand in it again there, or its arm was thrown up by the shot twice.
    const stood = landed !== null && w.shown !== undefined && w.shown > w.blow;
    // Off the Block this blow met, not the one before it: his second lands on her though his first was thrown up from her.
    const thrown = r.thrown === null || r.thrown < blow || t < r.thrown ? 0 : ease.out(Math.min(1, (t - r.thrown) / THROWN_OFF.ms));
    return { by, went, ...to, gone: at(t) - at(blow), held: until <= blow || stood ? 1 : Math.min(1, (t - blow) / (until - blow)), ...(thrown === 0 ? {} : { off: thrown }) };
  }

  /**
   * The striker whose blow at `t` is marked where its weapon ends (a raise struck in its contact pose, a star
   * drawn there), or undefined.
   */
  private struckAt(a: Rig | undefined, v: Rig | undefined, t: number): FigureId | undefined {
    if (a === undefined) return undefined;
    return (a.throws === "raise" && a.pose.at(t) === "contact") || this.starredAt(a, t) || this.overIt(a, v, a.pose.at(t)) !== null ? a.who : undefined;
  }

  /** Whether the drawing a figure strikes in at `t` has the star of its blow drawn at its weapon's end (game.ts `star`). */
  private starredAt(a: Rig, t: number): boolean {
    return a.looks.star === true && melee(a.throws) && a.pose.at(t) === this.strikePose(a);
  }

  /**
   * A fall into the pose just cut to: it starts where the pose before had its head and comes down faster and faster
   * (rig.ts `sample`'s `from`), landing with a squash and dust, and a heavy's or a boss's stage shake.
   */
  private fallInto(r: Rig, t: number): void {
    if (this.reduced) return;
    r.fall = { t0: t, ms: FALL_MS };
    const land = t + FALL_MS;
    r.squash.set(land, 0.07).to(land, 220, 0, ease.out);
    this.dust(r, land, 1.4);
    const px = CLASS[r.weight].punch;
    this.punch(land, r.side === 1 ? -1 : 1, px * 0.4, px);
  }

  /** Dust at a figure's feet, `size` times half its width. */
  private dust(r: Rig, t: number, size: number): void {
    if (this.reduced) return;
    this.fx.push({ kind: "dust", who: r.who, t0: t, t1: t + 300, size });
  }

  /**
   * The stage punch: the picture and the figures jolt `px` toward the blow (a slam `down` px down too), shake back once
   * and settle.
   */
  private punch(t: number, toward: 1 | -1, px: number, down = 0): void {
    if (this.reduced || px <= 0) return;
    const k = this.scale() * (this.level === "lively" ? 1.8 : 1);
    this.punches.push({ t0: t, dx: toward * px * k, dy: down * k });
  }

  /** The whole picture jolts `px` toward the blow and a third of it down, shakes back once and settles. */
  private quake(t: number, toward: 1 | -1, px: number): void {
    if (this.reduced || px <= 0) return;
    this.quakes.push({ t0: t, dx: toward * px * this.scale(), dy: (px * this.scale()) / 3 });
  }

  /** How far the whole picture is out of its place at `t`, in px, right and down (game.ts Beat "hit" `jolt`). */
  quakeAt(t: number): readonly [right: number, down: number] {
    let dx = 0;
    let dy = 0;
    for (const p of this.quakes) if (t >= p.t0 && t < p.t0 + PUNCH_MS) {
      const now = shook((t - p.t0) / PUNCH_MS);
      dx += p.dx * now;
      dy += p.dy * now;
    }
    return [dx, dy];
  }

  /**
   * How far the stage punch has the picture moved at `t`, in px: a damped shake, at its full size on the blow's frame.
   */
  punchAt(t: number): number {
    let dx = 0;
    for (const p of this.punches) if (t >= p.t0 && t < p.t0 + PUNCH_MS) dx += p.dx * shook((t - p.t0) / PUNCH_MS);
    return dx;
  }

  /** How far down the stage punch has the picture moved at `t` (a slam), in px. */
  punchDownAt(t: number): number {
    let dy = 0;
    for (const p of this.punches) if (t >= p.t0 && t < p.t0 + PUNCH_MS) dy += p.dy * shook((t - p.t0) / PUNCH_MS);
    return dy;
  }

  /**
   * How far a figure is bent by the blow it took last, and how much of that blow's light is on it, each 0 to 1. He is held
   * at the whole of the bend as long as whoever struck it is held, while the light falls to half, so his body shows; then
   * he comes back up once, slower towards the end. A blow the game built up to bends and lights as far as it says
   * (`force`). One it felled does not come back up: he goes over from there (`goDown`), so the bend runs out as the floor
   * takes him. Block that stopped it whole bends him a little.
   */
  bentAt(r: Rig, t: number): { readonly bend: number; readonly light: number } {
    const k = r.took;
    if (this.reduced) return this.heldIn(r, t) ? { bend: 0, light: STILL.light } : UNBENT;
    if (k === null || t < k.t) return UNBENT;
    const since = t - k.t - k.hs;
    const over = r.fellAt !== null;
    const part = since <= 0 ? 1 : over ? 1 - ease.in(Math.min(1, since / GOES_DOWN.fall)) : since < RISES_MS ? (1 - since / RISES_MS) ** 2 : 0;
    const kicked = over ? 0 : this.kickedAt(r, t);
    if (part === 0) return kicked === 0 ? UNBENT : { bend: kicked, light: 0 };
    if (k.through <= 0) return r.looks.blocks === "stands" ? UNBENT : { bend: Math.max(kicked, BRACED * part), light: 0 };
    const grown = (least: number): number => (k.force === undefined ? 1 : least + (1 - least) * k.force);
    return { bend: Math.max(kicked, grown(0.35) * part), light: k.dark === true ? 0 : grown(0.6) * lightOf(t - k.t, k.hs) };
  }

  /** How far the whole stage is lit at `t` by a blow or a fall the game built up to, 0 to 1. */
  glowAt(t: number): number {
    if (this.reduced) return Math.max(0, ...[...this.rigs.values()].map((r) => (r.took?.force ?? 0) * this.bentAt(r, t).light));
    return Math.max(0, ...this.glows.map((g) => (t < g.t0 || t >= g.t1 ? 0 : g.peak * (g.hs === null ? (g.t1 - t) / (g.t1 - g.t0) : lightOf(t - g.t0, g.hs)))));
  }

  /**
   * Lights the whole stage. A row of blows is no flicker: one that lands while the light of a blow as strong is still on
   * the stage adds none, and nothing lights it a fourth time in a second.
   */
  private glow(g: Glow): void {
    while (this.glows.length > 0 && this.glows[0]!.t0 <= g.t0 - 1000) this.glows.shift();
    const last = this.glows.at(-1);
    if (g.hs !== null && last !== undefined && g.t0 < last.t1 && g.peak <= last.peak) return;
    if (last?.t0 === g.t0) this.glows.pop();
    if (this.glows.length < MOTION.flashesPerSecond) this.glows.push(g);
  }

  /** Which way across the stage a figure is going at `t`, 1 to the right; the way it faces where it stands. */
  heads(r: Rig, t: number): 1 | -1 {
    const x = (at: number): number => r.slot.at(at) + r.side * r.lunge.at(at), gone = x(t) - x(t - 8);
    return Math.abs(gone) < 0.2 ? r.side : gone > 0 ? 1 : -1;
  }

  /** How far a figure is bent by whoever kicked off it to ride home, 0 to 1. */
  private kickedAt(r: Rig, t: number): number {
    const { by, up, bend } = RIDES_HOME.kicks, ms = r.kicked === null ? -1 : t - r.kicked;
    return ms < 0 || ms >= up ? 0 : bend * (ms < by ? ease.out(ms / by) : 1 - ease.inOut((ms - by) / (up - by)));
  }

  /** The picture is where it stands. */
  private stay(): void {
    this.gone.x.reset();
    this.gone.nearer.reset();
    this.ended = null;
    this.within = null;
  }

  /** How far the picture has travelled at `t`, in stage px, and how much nearer it has come; null where it stands. */
  travelledAt(t: number): { readonly x: number; readonly nearer: number } | null {
    const x = this.gone.x.at(t), nearer = this.gone.nearer.at(t);
    return x === 0 && nearer === 1 ? null : { x, nearer };
  }

  /**
   * The picture comes nearer from `from` on, until it reaches down to its foot: by how much. Whoever struck the blow that
   * ended one stays in it as whole as whoever lies there lets him: it goes as far to him. Regression (filmed, 2026-12-25):
   * on a phone the Town Clock was cut off by the edge, for no other reason than that it stands far off.
   */
  private near(from: number): number {
    const nearer = this.travels == null ? 1 : Math.max(1, this.travels.foot / this.height);
    if (nearer > 1) this.gone.nearer.to(from, TRAVELS.nears, nearer, ease.out);
    if (nearer > 1 && this.ended !== null && this.ended.by.side === -1) {
      const { by, who } = this.ended, right = by.slot.final() - by.lunge.final() + TRAVELS.half * by.height, left = who.slot.final() - who.knock.final() - TRAVELS.lies * who.height;
      this.gone.x.to(from, TRAVELS.nears, Math.max(0, Math.min(left, right - this.width / nearer)), ease.out);
    }
    return nearer;
  }

  /**
   * The picture goes along with `a`, who has ended the fight on `v` with a blow that went `least` far, and rolls on from
   * there, `over` further where there is room (`room`): what it shows at the end is as wide as it has come nearer, and both
   * lie inside its right edge. How far they roll on in it.
   */
  private travel(a: Rig, v: Rig | undefined, from: number, least: number, over: number): number {
    if (this.travels == null || a.side !== 1) return this.room(a, v, least, least + over, Number.POSITIVE_INFINITY);
    const wide = this.width / this.near(from), inside = TRAVELS.inside * this.width;
    const home = a.slot.final() + a.height * TRAVELS.half;
    const most = (1 + TRAVELS.beyond) * this.width - inside;
    // He lies no further on than leaves her room beyond him.
    this.within = most - (STOPS.room + TRAVELS.half) * a.height;
    const reach = this.room(a, v, least, least + over, most - home), shown = Math.min(most, Math.max(home + reach, v === undefined ? 0 : this.lyingAt(v)[1]));
    this.gone.x.to(from, TRAVELS.nears, Math.max(0, shown + inside - wide), ease.out);
    return Math.min(reach, shown - home);
  }

  /** How far down the stage the ground is that `r` stands on in its place: of what is under it there, what is nearest its feet. */
  standsOn(r: Rig): number {
    const x = r.slot.final(), off = (y: number): number => Math.abs(y - r.feetY);
    return this.ground === null ? r.feetY : this.ground.raised.reduce((on, { from, to, top }) => (x > from && x < to && off(top) < off(on) ? top : on), this.ground.floor);
  }

  /**
   * The ground `r` lies on, or comes down on, at `t`: how far of the way down it is, 0 to 1, how far down the stage that ground is where it
   * is now, and whether it is `narrow`: the top of a thing raised on the floor, or the floor before such a thing, up whose front he
   * would else lie. Null for one on its feet, and where the scene says nothing of its ground.
   */
  liesOn(r: Rig, t: number): { readonly down: number; readonly y: number; readonly narrow: boolean } | null {
    const down = r.down.at(t);
    if (this.ground === null || down <= 0) return null;
    const on = this.standsOn(r);
    const [left, right] = this.lyingAt(r);
    return { down, y: on + r.dy.at(t), narrow: on < this.ground.floor || this.ground.raised.some(({ from, to }) => right > from && left < to) };
  }

  /** From where to where on the stage `r` lies once it is down, `far` off its place: as far as it was thrown, or will be by the blow it has just taken. */
  private lyingAt(r: Rig, far?: number): readonly [from: number, to: number] {
    const own = this.env.lain?.(r.who) ?? null, k = r.took;
    const x = r.slot.final() - r.side * (far ?? (r.down.final() > 0 || k === null ? r.knock.final() : this.throwsTo(r, r.knock.at(k.t + k.hs), k.force ?? 0)));
    return own === null ? [x - STOPS.lies * r.height, x + STOPS.lies * r.height] : [x + own[0], x + own[1]];
  }

  /**
   * How far from its place `r` comes to lie, `back` off it as it begins to go down, thrown by a blow of `force`, or null for no
   * blow: all of it on the stage, and clear of whoever lies there already, so that one can count them. One whose feet stay
   * where they are (`DirectorEnv.stays`) is thrown nowhere.
   */
  private throwsTo(r: Rig, back: number, force: number | null): number {
    if (this.env.stays?.(r.who) === true) return back;
    const behind = r.side === -1 ? (this.within ?? this.width + this.bleed.right) - r.slot.final() : r.slot.final() + this.bleed.left;
    const most = behind - this.tail(r), far = this.upon(r, Math.min(back + THROWN.far * (force ?? 0) * r.height, most));
    return this.ground === null ? far : this.upon(r, this.apart(r, far, most, force === null));
  }

  /**
   * How far `r` is thrown, who would be thrown `far` and may be `most`, to lie clear of the others of its side who lie there: as near to
   * `far` as there is ground free, and where there is none, where it covers least of them. `tripped`: no blow has thrown it, so it
   * leaves room for those still on their feet too, who may go over beside it.
   */
  private apart(r: Rig, far: number, most: number, tripped: boolean): number {
    const others = [...this.rigs.values()].filter((o) => o !== r && o.side === r.side && o.kind === "fighter" && (o.leaveAt === null || o.down.final() > 0) && (tripped || o.down.final() > 0));
    const taken = others.map((o) => this.lyingAt(o, o.down.final() > 0 ? undefined : 0)), clear = APART.clear * r.height, [from, to] = this.lyingAt(r, far);
    const least = far - (tripped ? APART.either : APART.back) * r.height, furthest = Math.max(far, Math.min(most, far + (tripped ? APART.either : APART.on) * r.height));
    const over = (x: number): number => taken.reduce((sum, [a, b]) => sum + Math.max(0, Math.min(to - r.side * (x - far), b + clear) - Math.max(from - r.side * (x - far), a - clear)), 0);
    const ways = taken.flatMap(([a, b]) => [b + clear - from, a - clear - to]).map((x) => Math.min(furthest, Math.max(least, far - r.side * x)));
    return ways.reduce((best, x) => (over(x) < over(best) - 0.5 || (over(x) < over(best) + 0.5 && Math.abs(x - far) < Math.abs(best - far)) ? x : best), far);
  }

  /**
   * How far from its place `a` comes to rest, who has ended the fight on `v` with a blow that went `least` far: past him as he lies,
   * with room between (`STOPS`), `wants` at the least and `most` at the furthest, and nowhere where another lies. Where there is
   * no such ground it stops there all the same, before them: they lie further up the ground (`liesOn`).
   */
  private room(a: Rig, v: Rig | undefined, least: number, wants: number, most: number): number {
    if (this.ground === null || v === undefined) return Math.min(wants, most);
    const half = STOPS.room * a.height, first = least + STOPS.on * v.height;
    const lies = (r: Rig): readonly [number, number] => {
      const [from, to] = this.lyingAt(r).map((x) => (x - a.slot.final()) * a.side) as [number, number];
      return [Math.min(from, to), Math.max(from, to)];
    };
    const beyond = Math.min(most, Math.max(wants, lies(v)[1] + STOPS.past * a.height));
    const taken = [...this.rigs.values()].filter((r) => r.side !== a.side && r.kind === "fighter" && (r === v || r.down.final() > 0) && r.leaveAt === null).map((r) => lies(r)).map(([from, to]) => [from - half, to + half] as const);
    const free = [beyond, ...taken.flat()].filter((x) => x >= first && x <= most && taken.every(([from, to]) => x <= from || x >= to));
    return free.length === 0 ? beyond : free.reduce((near, x) => (Math.abs(x - beyond) < Math.abs(near - beyond) ? x : near));
  }

  /** Whether a hit pause holds at `t` (lively holds the room's idles through it). */
  pausedAt(t: number): boolean {
    return this.pauses.some((p) => t >= p.t0 && t < p.t1);
  }

  /**
   * A hit: the attacker's blow lands on the cue's first frame, the frame its number shows; both hold for the hit pause;
   * the victim takes the knock and lean of its class, scaled by the damage, and recovers. Block that stops it whole is
   * a brace with a guard mark, and the attacker bounces off. `dur` is the hit's window, after which the attacker
   * returns. The attacker is the newest attack's with a hit owed to `who` (beats.ts `Strikes`); a hit nobody threw is
   * taken alone. `force`: a blow the game built up to, `ripple`: one of several in a ripple, `way`: the way it
   * throws, `holds`: its own pause, `jolt`: how far the whole picture jolts, in place of the figures' shake, `ends`: whoever
   * takes it does not get up from it, and its striker, or `by` where nobody threw it, comes to stand over them, `clear` of them, `upon`: whose body it lands on (game.ts Beat "hit", `on`).
   */
  hit(who: FigureId, amount: number, blocked: boolean, by: Weight | null, t: number, dur: number, built?: number, ripple = false, way?: 1 | -1, holds?: number, jolt?: number, held = 0, light = false, ends: { readonly by?: FigureId | undefined; readonly clear?: number | undefined } | null = null, upon?: FigureId): void {
    const force = built ?? 0;
    const v = this.rigs.get(who);
    const struck = this.strikes.hit(who);
    const a = struck === null || struck.who === who ? undefined : this.rigs.get(struck.who);
    const aw = a?.weight ?? by;
    const through = blocked ? 0 : Math.max(0, amount);
    const whole = through === 0;
    const hs = blowPause({ amount, by: aw, blocked: whole, force, ...(holds === undefined ? {} : { pause: holds }) });
    // The way the blow travels on screen: from the attacker toward the other side, else away from the victim's foes.
    const toward: 1 | -1 = way !== undefined ? way : a !== undefined ? a.side : v !== undefined ? (v.side === 1 ? -1 : 1) : 1;
    // Another blow of this attack still to come: the victim holds, and recovers once after the last.
    const more = a !== undefined && a.strikes > 1;
    let pose: string | null = null;
    if (a !== undefined) {
      a.strikes = Math.max(0, a.strikes - 1);
      a.hits++;
      a.blows++;
      a.coil = null;
      a.landed = { t, hs };
      pose = this.strikePose(a);
      a.pose.cut(t, pose);
    }
    const by2 = this.struckAt(a, v, t);
    // One built into its place stays there, unless its blow has had it out of it.
    const ender = ends === null || this.reduced || more ? undefined : (a ?? (ends.by === undefined ? undefined : this.rigs.get(ends.by)));
    if (ends !== null) this.ended = ender === undefined || v === undefined ? null : { by: ender, who: v };
    const comes = ender !== undefined && v !== undefined && (ender.looks.enters !== "stands" || ender.approach > 0) ? ender : undefined;
    // What it struck with lies on the body it met before that is thrown off it: as long as the two hold still anyway, and at the least for a moment one sees.
    const touches = !this.reduced && !whole && a !== undefined && v !== undefined && this.steps(a) && melee(a.throws) && this.answers(v);
    const pulls = !this.reduced && !whole && a !== undefined && v !== undefined && a.pulls && melee(a.throws) && this.answers(v);
    const on = touches || pulls ? Math.max(hs, (pulls ? (a.shakes ? SHAKES.ms : PULLS.ms) : TOUCHES.ms) * Math.min(1, dur / (220 + hs))) : hs;
    // A shot from another line comes over its victim's front, and a hit nobody threw has none to come from: on the body.
    // One told to land on another's body comes at that one, and lands at its front.
    const over = upon === undefined && v !== undefined && (a === undefined || (!melee(a.throws) && Math.abs(a.feetY - v.feetY) > 0.5 * v.height));
    // The victim first: the blow is aimed at it as it is drawn on the number's frame. The striker's marks still go
    // under the victim's (`marks`).
    const marks = this.fx.length;
    if (v !== undefined) {
      this.flinch(v, t);
      // One that stands behind its Block goes on with the move it met the blow in.
      if (!(whole && v.looks.blocks === "stands")) this.cutMove(v, t);
      const striker = a?.who ?? null;
      const n = striker !== null && v.chain.by === striker && t <= v.chain.until ? v.chain.n + 1 : 1;
      v.chain = { by: striker, n, until: t + dur + 60 };
      v.took = { t, amount, blocked, by: striker, hs, through, ...(built === undefined ? {} : { force: built }) };
      if (built !== undefined && through > 0) this.glow({ t0: t, t1: t + hs + RISES_MS, peak: built * (0.6 + 0.4 * built), hs });
      const heavy = heavyBlow(amount, aw) && !whole;
      this.react(v, { t, amount, through, hs, kill: false, n, toward, heavy, until: more ? t + dur : null, by: by2, over, force, ripple, held, light, ends: ends !== null, upon, ...(touches || pulls ? { on, pulls, shakes: pulls && a.shakes } : {}) });
      if (this.reduced && !whole && this.answers(v)) v.struck = { t0: t, toward, ...howHard(v.weight, amount), flash: false, still: t + dur };
      // The stage punch: a heavy or a boss slams (down too), a big blow by anyone jolts.
      if (jolt !== undefined) this.quake(t, toward, jolt);
      else if (!whole) {
        const big = aw === "heavy" || aw === "boss";
        const px = big ? CLASS[aw].punch : amount >= 15 ? 6 : amount >= 10 ? 4 : 0;
        this.punch(t, toward, px + 16 * force, (big ? px * 0.5 : 0) + 14 * force);
      }
    }
    if (a !== undefined && pose !== null) {
      // Another blow of the same attack: its body draws back for it from this one.
      if (a.swung !== null && more) a.swung = { from: t + on, up: t + (on + dur) / 2, goes: t + Math.max((on + dur) / 2, dur - STRIKES_MS), blow: t + dur, on: true };
      if (!this.reduced) this.strike(a, v, t, hs, on, dur, whole, this.blendMs(a, pose, a.rest), more, marks, a === comes);
      // Another blow to come: a contact poser raises its weapon again as it draws back for it.
      if (more && !this.reduced && a.pose.at(t) === "contact") a.pose.cut(t + hs + 40, this.raisePose(), Math.min(this.blendMs(a, "contact", this.raisePose()), Math.max(60, dur - hs - 60)));
      // Home in its rest pose, blended from the blow's by how far its head goes (BRIEF 5.16).
      if (this.reduced) a.pose.cut(t + Math.max(dur, beat.reducedHold), a.rest);
      else if (a.throws !== "sweep" || !more) {
        const until = t + (a.looks.bursts === undefined ? dur : Math.min(dur, Math.max(hs, a.looks.bursts)));
        if (springs(a) && this.has(a, AIR) && a.leap.at(t) !== 0 && (more || a.homing > until)) {
          a.pose.cut(until, AIR);
          if (!more) a.pose.cut(a.homing, a.rest);
        } else a.pose.cut(until, a.rest, a.looks.bursts === undefined ? this.blendMs(a, a.pose.final(), a.rest) : 0);
      }
    }
    if (comes !== undefined) this.comesOver(comes, v!, t + on + STANDS_OVER.sets, ends!.clear);
    if (v !== undefined) this.rewind(v, t + hs + CLASS[v.weight].hold);
    if (a !== undefined && a.boards !== null && a.strikes === 0) this.ride(a.boards, t, true);
  }

  /**
   * How far a blow at `t` lunges so its drawing's far end lands `OVERLAP_PX` into its victim as the victim is drawn
   * then: its knock, its shake and its pose on the frame the number shows, the striker's own lean and stretch carrying
   * its far end (actors.ts `tip`). Null until both drawings are loaded (BRIEF 5.4: a blow reaches the one it hits).
   */
  private meet(a: Rig, v: Rig, t: number): number | null {
    if (!this.faces(a, v)) return null;
    const pose = a.pose.at(t);
    const ahead = this.env.front?.(a.who, pose, a.using, a.throws, this.aimed(a, v)) ?? null;
    const behind = this.env.front?.(v.who, v.pose.at(t)) ?? null;
    if (ahead === null || behind === null) return null;
    // As rig.ts `sample` draws them (the idles left out): the feet, the stretch, the lean.
    const feet = (r: Rig, lunge: number) => r.slot.at(t) + r.side * (lunge - r.knock.at(t)) + shakeAt(t, r.shake);
    const sx = (r: Rig) => (1 + r.squash.at(t) * 0.6) * r.grow.at(t);
    const sy = (r: Rig) => (1 - r.squash.at(t)) * r.grow.at(t);
    const front = feet(v, v.lunge.at(t)) + v.side * behind * sx(v);
    const target = front + a.side * OVERLAP_PX * this.scale();
    const up = this.env.endUp?.(a.who, pose) ?? CLASS[a.weight].high * a.height;
    const still = feet(a, 0) + a.side * ahead * sx(a) + Math.sin(a.side * a.tilt.at(t)) * up * sy(a);
    return (target - still) * a.side;
  }

  /** Whom a move strikes after `v`, struck at `t`, and when: null where that is `v` again, or nobody it could be with by then, free at `from`. */
  private goesOnTo(a: Rig, v: Rig | undefined, t: number, from: number): { readonly v: Rig; readonly t: number } | null {
    const next = this.moveAt(a, t)?.blows.find((b) => b.t > t + 1);
    const to = next === undefined ? undefined : this.rigs.get(next.who);
    return next === undefined || to === undefined || to === v || next.t - from < 40 || !this.faces(a, to) ? null : { v: to, t: next.t };
  }

  /**
   * The attacker's blow: contact on `t`, the hold, the follow-through; home in the window's tail, over `homeMs`, or at
   * a walk from a step out once `more` blows are done. Its marks go in at `marks`, under its victim's. `lies`: how long
   * what it struck with is on whom it struck. `comes`: it does not go home from it (`comesOver`).
   */
  private strike(a: Rig, v: Rig | undefined, t: number, hs: number, lies: number, dur: number, whole: boolean, homeMs: number, more: boolean, marks: number, comes = false): void {
    if (a.carried) return;
    const s = this.scale();
    let at = marks;
    const mark = (f: Fx) => this.fx.splice(at++, 0, f);
    // A walk back from the blow before never starts: this blow lands first.
    if (a.walk !== null && a.walk.t0 >= t) a.walk = null;
    const big = a.weight === "heavy" || a.weight === "boss";
    // The ground is under its feet: one up in a leap throws no dust up from it.
    const stamps = (size: number): void => {
      if (a.leap.at(t) === 0 || swerves(a)) this.dust(a, t, size);
    };
    // Contacts of several blows alternate high and low, and the lean with them.
    const alt = a.hits > 1 ? (a.hits % 2 === 0 ? -1.5 : 1.5) * DEG : 0;
    const kind = a.throws ?? "blow";
    a.landed = { t, hs: lies };
    if (this.byItself(a) && !melee(a.throws)) {
      // What it sent off has landed: it stands where it stood. Each shot after the first is fired as it lands.
      if (kind === "shot" && a.flies > 0 && a.hits > 1) this.shoots(a, v, t, t, a.hits);
      if (kind === "sweep") mark({ kind: "smear", who: a.who, t0: t, t1: t + 70 });
      this.home(a, t + dur, homeMs);
      return;
    }
    if (kind === "shot") {
      // No lunge: the gun kicks back, its mouth flashes; at lively a tracer to the victim.
      if (a.flies > 0) {
        // It left before (`windUp`); each one after the first is fired as it lands.
        if (a.hits > 1) this.shoots(a, v, t, t, a.hits);
        this.home(a, t + dur, homeMs);
        return;
      }
      a.lunge.set(t, -this.lv(a.hits > 1 ? 10 : 16) * s).to(t + hs, 200, 0, ease.out);
      a.tilt.set(t, -this.lv(5 * DEG)).to(t + hs, 200, 0, ease.out);
      mark({ kind: "muzzle", who: a.who, t0: t, t1: t + 34 });
      if (this.level === "lively" && v !== undefined) mark({ kind: "tracer", who: a.who, to: v.who, t0: t, t1: t + 17 });
      this.home(a, t + dur, homeMs);
      return;
    }
    if (kind === "throw") {
      // The throw landed: the thrower steps back.
      a.lunge.to(t + hs, 200, 0, ease.out);
      a.tilt.to(t + hs, 200, 0, ease.out);
      return;
    }
    if (kind === "sweep") {
      // A sweep swings once forward on its first hit and stays there for the rest, then comes home after the last.
      if (!a.swept) {
        a.swept = true;
        a.lunge.set(t, 40 * s);
        a.tilt.set(t, this.lv(5 * DEG));
        mark({ kind: "smear", who: a.who, t0: t, t1: t + 70 });
      }
      if (!more) this.home(a, t + dur, homeMs);
      return;
    }
    // Block repels the blow: the recoil runs 40% further and starts 60 ms sooner.
    const recoilAt = t + (whole ? Math.max(10, hs - 60) : lies);
    // The body on the blow first: its far end is aimed with its lean and stretch.
    if (this.byItself(a)) {
      if (big) this.dust(a, t, 1);
    } else if (kind === "raise" && a.pose.at(t) !== "contact") {
      // The chop: the raised weapon comes down, the whole figure dropping over it.
      a.tilt.set(t, this.lv(10 * DEG) + alt).to(recoilAt, 180, this.lv(2 * DEG), ease.out);
      a.lift.set(t, 10 * s).to(recoilAt, 180, 0, ease.out);
      a.squash.set(t, 0.08).to(recoilAt, 180, 0, ease.out);
      if (big) stamps(0.8);
    } else if (big) {
      // The slam: down onto the blow, dust at the front foot.
      a.tilt.set(t, this.lv(7 * DEG) + alt).to(recoilAt, 180, this.lv(2 * DEG), ease.out);
      a.lift.set(t, 6 * s).to(recoilAt, 180, 0, ease.out);
      a.squash.set(t, 0.1).to(recoilAt, 220, 0, ease.out);
      stamps(1);
    } else {
      a.tilt.set(t, this.lv(6 * DEG) + alt).to(recoilAt, 120, this.lv(1.5 * DEG), ease.out);
      a.lift.set(t, 0);
      // Stretched along the blow.
      a.squash.set(t, -0.06).to(recoilAt, 120, 0, ease.out);
      if (kind === "bite") stamps(0.5);
    }
    // It lands in its victim as drawn on the number's frame, from a step out or from where it stood (BRIEF 5.4).
    if (a.leap.final() !== 0 && !more) {
      if (!swerves(a)) a.leap.to(recoilAt + 40, LEAP_MS, 0, ease.in);
      else if (a.approach <= 0) a.leap.to(t + dur, LEAP_MS, 0, ease.inOut);
    }
    // One still on her way back from the blow before is met where that has her.
    const reach = (a.stays ? null : this.overIt(a, v, a.pose.at(t)) ?? (v !== undefined ? this.meet(a, v, t) : null)) ?? this.blowReach(a, v, a.pose.at(t)) + (v !== undefined && !whole && this.answers(v) && this.steps(a) ? v.knock.at(t) : 0);
    if (a.past && !more) {
      const far = this.travel(a, v, t + Math.max(hs, this.travels?.after ?? 0), reach, PAST.far * (v?.height ?? a.height));
      a.lunge.set(t, reach).to(t + hs, PAST.ms, far, ease.out);
      // Regression (filmed in one game, 2026-12-23): she came down and rolled out as high as she had set out from, over the
      // lower ground he lay on, with nothing under her board.
      if (v !== undefined) a.dy.to(t + hs, PAST.down, (this.ground?.floor ?? v.feetY) - this.standsOn(a), ease.in);
      a.rolls = t + hs;
      const move = this.moveAt(a, t - 1);
      if (move !== undefined && !move.even) move.end = move.t1 = Math.max(move.t1, t + hs + PAST.ms);
      return;
    }
    const on = more ? this.goesOnTo(a, v, t, t + hs) : null;
    if (on !== null) {
      // Straight from the one it has struck to the next, there as that blow lands.
      const far = this.overIt(a, on.v, a.pose.at(t)) ?? this.contact(a, on.v, a.pose.at(t), a.using);
      a.lunge.set(t, reach).to(t + hs, on.t - t - hs, far, ease.linear);
      if (a.looks.leaps !== undefined) a.leap.to(t + hs, on.t - t - hs, this.leapOf(a, on.v), ease.linear);
      if (a.approach > 0) a.approach = Math.max(a.approach, far - this.fullReach(a));
      return;
    }
    if (!more && a.leap.at(t) !== 0 && springs(a)) {
      a.lunge.set(t, reach);
      this.springHome(a, recoilAt);
      return;
    }
    if (!more && a.leap.at(t) !== 0 && (a.looks.leaps === true || a.looks.leaps === "drops") && a.rides === null) {
      a.lunge.set(t, reach);
      this.leapHome(a, recoilAt, t + dur, homeMs);
      return;
    }
    if (a.wheels !== null && !more && !comes && v !== undefined && a.approach > 0) {
      // It holds on to him, bent to him a little, until it kicks off.
      const off = t + dur + (a.holds ?? 0);
      a.lunge.set(t, reach).to(t + lies, Math.max(0, off - t - lies), reach + PRESSES * a.height, ease.out);
      this.rideHome(a, v, off, a.lunge.at(off));
      return;
    }
    const off = whole && v?.looks.blocks === "stands";
    const back = off ? reach - THROWN_OFF.back * a.height : a.approach + (reach - a.approach) * (whole ? 0.44 : 0.6);
    a.lunge.set(t, reach);
    if (off && this.byItself(a)) a.thrown = recoilAt;
    else if (off) a.tilt.to(recoilAt, THROWN_OFF.ms, -THROWN_OFF.lean, ease.out).to(recoilAt + THROWN_OFF.ms, 160, 0, ease.inOut);
    // The recoil runs on, fast then slow, until the hit's window ends and it goes home: it never stands at the end of
    // its blow.
    if (off) a.lunge.to(recoilAt, THROWN_OFF.ms, back, ease.out).to(recoilAt + THROWN_OFF.ms, Math.max(60, t + dur - recoilAt - THROWN_OFF.ms), back - 0.02 * a.height, ease.linear);
    else if (whole) a.lunge.to(recoilAt, Math.max(120, t + dur - recoilAt), back, ease.out);
    else if (a.shakes) a.lunge.to(t + lies, Math.max(120, dur - lies), back, ease.out);
    else if (a.pulls && v !== undefined) a.lunge.to(t + PULLS.from * lies, (1 - PULLS.from) * lies, reach - PULLS.far * v.height, ease.inOut).to(t + lies, Math.max(120, dur - lies), Math.min(back, reach - PULLS.far * v.height), ease.out);
    else a.lunge.to(t + lies, 40, reach + 6 * s, ease.out).to(t + lies + 40, Math.max(120, dur - lies - 40), back, ease.out);
    // Its speed lines lie on the ground it left, so a leap has none.
    if (a.leap.at(t) === 0) mark({ kind: "smear", who: a.who, t0: t, t1: t + 70 });
    if (comes) return;
    if (a.approach > 0) {
      // Out of its place: it holds there for its attack's next blow, and walks home after its last, or once it has stood
      // there as long as it may for an attack of its own to come.
      if (!more && a.back !== null) {
        // As much of it as its hit's window has been cut to by the replay's speed.
        const by = a.back * Math.min(1, dur / (220 + hs)), off = Math.min(dur, (hs + TURNS_MS) * (by / a.back));
        this.walkHome(a, t + off, homeMs, Math.max(120, by - off));
      } else if (!more) this.walkHome(a, t + dur + (a.holds ?? 0), homeMs);
    } else this.home(a, t + dur, homeMs);
  }

  /**
   * A victim's reaction to a hit: by its class, scaled by the damage, built by blows in a row, larger for a killing
   * blow. `until` holds the knock and the pose for another blow of this attack.
   */
  private react(v: Rig, h: { readonly t: number; readonly amount: number; readonly through: number; readonly hs: number; readonly kill: boolean; readonly n: number; readonly toward: 1 | -1; readonly heavy: boolean; readonly until?: number | null; readonly by?: FigureId | undefined; readonly over?: boolean; readonly force?: number; readonly ripple?: boolean; readonly held?: number; readonly light?: boolean; readonly ends?: boolean; readonly on?: number; readonly pulls?: boolean; readonly shakes?: boolean; readonly upon?: FigureId | undefined }): void {
    const t = h.t;
    const c = CLASS[v.weight];
    // With another blow coming, the pose holds until it lands (it cuts again there), and so do the knock and lean.
    const back = h.until != null ? h.until : t + Math.max(beat.reducedHold, h.hs + c.hold);
    // When it comes into its rest pose: later than `back` through a recover pose.
    let home = back;
    const scratch = h.light === true && !h.kill;
    if (h.through > 0 && !scratch) {
      const hurt = h.through >= STAGGER_AT && this.has(v, "stagger") ? "stagger" : "hit";
      v.pose.cut(t, hurt);
      // A killing blow holds the pose into the fall: no way back to rest.
      if (!h.kill) home = this.backToRest(v, hurt, back);
      this.flashAt(v, t);
    } else if (h.through === 0 && this.has(v, "guard")) {
      v.pose.cut(t, "guard");
      home = this.backToRest(v, "guard", back);
    }
    if (this.reduced) return;
    const by = { ...(h.by === undefined ? {} : { by: h.by }), ...(h.over === true ? { over: true as const } : {}) };
    const s = this.scale();
    // Several blows in a row land high and low by turns.
    const high = h.n > 1 ? (h.n % 2 === 0 ? 0.55 : 0.7) : c.high;
    this.pauses.push({ t0: t, t1: t + h.hs });
    if (h.through === 0 && v.looks.blocks === "stands") {
      if (this.answers(v)) v.struck = { t0: t, toward: h.toward, ...howHard(v.weight, h.amount), flash: false, held: true };
      this.fx.push({ kind: "guard", who: v.who, t0: t, t1: t + GUARDED_MS, high, toward: h.toward, ...by });
      return;
    }
    if (h.through === 0) {
      // Blocked whole: a brace into the blow, no flash; a guard mark where it landed. One with no guard pose braces
      // twice as hard and leans into it, so it still visibly takes the blow.
      const firm = this.has(v, "guard") ? 1 : 2;
      const settle = firm === 1 ? 200 : 300;
      const shake = (c.shake / 2) * s;
      v.knock.set(t, this.knockFit(v, v.pose.at(t), this.lv(c.blocked * firm) * s, 0, 1, shake, t).knock).to(t + h.hs, settle, 0, ease.out);
      v.squash.set(t, 0.05 * firm).to(t + h.hs, settle, 0, ease.out);
      v.tilt.set(t, firm === 1 ? 2 * DEG : this.lv(4 * DEG)).to(t + h.hs, settle, 0, ease.out);
      v.shake = { t0: t, ms: h.hs, amp: shake, every: c.every };
      this.fx.push({ kind: "guard", who: v.who, t0: t, t1: t + 160, high, toward: h.toward, ...by });
      return;
    }
    // Every hit knocks at least three quarters of its class's size, a hit of 12 or more the whole.
    const ends = h.ends === true, hard = ends ? STRUCK.most : h.amount;
    const dmg = (0.75 + 0.25 * Math.min(1, hard / 12)) * (h.light === true ? LIGHT : 1 + 0.7 * (h.force ?? 0));
    const build = Math.min(2.5, 1 + 0.5 * (h.n - 1));
    const part = h.through < h.amount ? Math.max(0.4, h.through / h.amount) : 1;
    const k = dmg * (h.kill ? 1.5 : 1) * build * part;
    const end = h.until ?? t + h.hs;
    // With another blow to come it goes a fifth further.
    const { own, shake, spin, leans, knock, share } = this.givesWay(v, v.pose.at(t), k, h.until != null ? 1.2 : 1, t);
    if (own) v.struck = { t0: t, toward: h.toward, ...howHard(v.weight, hard), flash: h.ripple !== true && (v.flash?.t0 === t || this.mayFlash(t)), ...(h.on === undefined ? {} : { on: h.on }), ...(h.pulls === true ? { pulled: true } : {}), ...(h.shakes === true ? { shaken: true } : {}) };
    const lean = -leans * share;
    if (ends) {
      // Thrown as what struck it lets go, and it lies where that throws it.
      const room = (v.slot.at(t) - (v.side === 1 ? 0 : this.width)) * v.side - THROWS_DOWN.long * v.height, far = Math.max(0, Math.min(knock, room));
      if (h.on === undefined) v.knock.set(t, far);
      else v.knock.set(t, v.knock.at(t)).to(t + h.on, THROWS_DOWN.ms, far, ease.out);
      v.tilt.set(t, lean);
    } else if (h.on !== undefined && h.shakes === true) {
      for (const [i, [at, by]] of SHAKEN.entries()) if (i > 0) v.knock.to(t + SHAKEN[i - 1]![0] * h.on, (at - SHAKEN[i - 1]![0]) * h.on, -SHAKES.far * v.height * by, ease.inOut);
    } else if (h.on !== undefined && h.pulls === true) {
      // To whoever has hold of it, and let go: it is back in its place by the time any other blow would have let it.
      v.knock.set(t, v.knock.at(t)).to(t + PULLS.from * h.on, (1 - PULLS.from) * h.on, -PULLS.far * v.height, ease.inOut).to(t + h.on, Math.max(140, end + c.recover - t - h.on), 0, ease.out);
    } else if (h.until != null) {
      // Another blow of this attack to come: it keeps giving ground, a fifth further, until that one lands, never
      // frozen in its pose between them.
      if (h.on === undefined) v.knock.set(t, knock).to(t + h.hs, h.until - t - h.hs, knock * 1.2, ease.out).to(end, c.recover, 0, ease.out);
      else v.knock.set(t, v.knock.at(t)).to(t + h.on, TOUCHES.throws, knock, ease.out).to(t + h.on + TOUCHES.throws, Math.max(0, h.until - t - h.on - TOUCHES.throws), knock * 1.2, ease.out).to(end, c.recover, 0, ease.out);
      v.tilt.set(t, lean).to(t + h.hs, h.until - t - h.hs, lean * 1.2, ease.out).to(end, c.recover, 0, ease.out);
    } else {
      // One that comes back through its recover pose gets its feet back as it comes into its rest pose, one move.
      const recover = Math.max(c.recover, home - end);
      const e = recover > c.recover ? ease.soft : ease.out;
      // A step in from the edge is held for as long as it is drawn struck: that drawing needs it. Regression (a player's
      // look, 2026-12-23): it ran out under the first foe of the line, and he stood half out of the page.
      const held = knock < 0 ? Math.max(end, back) : end;
      // Home when she would have been without the moment it lay on her.
      if (h.on === undefined) v.knock.set(t, knock).to(held, recover, 0, e);
      else v.knock.set(t, v.knock.at(t)).to(t + h.on, TOUCHES.throws, knock, ease.out).to(t + h.on + TOUCHES.throws, held + recover - t - h.on - TOUCHES.throws, 0, ease.inOut);
      v.tilt.set(t, lean).to(end, recover, 0, e);
    }
    if (!own) v.squash.set(t, 0.06).to(end, c.hold, 0, ease.out);
    v.shake = { t0: t, ms: h.hs, amp: shake, every: c.every };
    if (v.weight === "small" && !own) {
      // A small figure is thrown: a hop and a turn in the air, and dust where it lands.
      v.lift.set(t, 0).to(t, 80, -this.lv(16) * s, ease.out).to(t + 80, 80, 0, ease.in);
      v.spin.set(t, -spin * share).to(end, c.recover, 0, ease.out);
      this.dust(v, t + 160, 0.6);
    }
    // Radius 26 px at light, 34 at lively, held full for two frames at 30 a second.
    const size = (this.level === "lively" ? 34 : 26) * (0.8 + 0.4 * Math.min(1, h.amount / 12)) * (h.kill ? 1.4 : h.light === true ? 0.7 : 1);
    const force = h.force ?? 0;
    // What Block held of it is seen beside what got through.
    if ((h.held ?? 0) > 0 && v.looks.blocks === "stands") this.fx.push({ kind: "guard", who: v.who, t0: t, t1: t + GUARDED_MS, high, toward: h.toward, ...by });
    const striker = h.by === undefined ? undefined : this.rigs.get(h.by);
    this.fx.push({ kind: "impact", who: h.upon ?? v.who, t0: t, t1: t + (h.kill ? 260 : 200) + 240 * force, high, size, kill: h.kill, toward: h.toward, force, ...by, ...(striker !== undefined && this.starredAt(striker, t) ? { starred: true as const } : {}), ...(scratch ? { goes: true as const } : {}) });
    if (h.heavy) this.dust(v, t, 1);
  }

  /**
   * Block gained: the figure braces, a little down into its knees. Block itself is drawn on the plate, never on the
   * stage.
   */
  guard(who: FigureId, amount: number, t: number): void {
    const r = this.rigs.get(who);
    if (r === undefined || amount <= 0 || this.reduced || r.leaveAt !== null || this.goesAt(r, t)) return;
    const deep = 0.045 * (this.level === "lively" ? 1.4 : 1);
    r.squash.to(t, 90, deep, ease.out).to(t + 90, 200, 0, ease.out);
    r.lift.to(t, 90, 4 * this.scale(), ease.out).to(t + 90, 200, 0, ease.out);
    this.rewind(r, t + 290);
  }

  /** A heal straightens the figure: a stretch up and a settle. */
  heal(who: FigureId, t: number): void {
    const r = this.rigs.get(who);
    if (r === undefined || this.reduced || r.leaveAt !== null || this.goesAt(r, t)) return;
    r.squash.to(t, beat.heal * 0.4, -0.04, ease.out).to(t + beat.heal * 0.4, beat.heal * 0.6, 0, ease.inOut);
    this.rewind(r, t + beat.heal);
  }

  /**
   * A status lands: its stamp slams onto the figure (the overlay draws it), which jolts as it lands. Only on a gain.
   */
  status(who: FigureId, delta: number, t: number, comes = false): void {
    const r = this.rigs.get(who);
    if (r === undefined || delta <= 0 || this.reduced || r.leaveAt !== null || this.goesAt(r, t)) return;
    const at = t + (comes ? CROSSES.stamp : beat.stampLand);
    const s = this.scale();
    const k = this.level === "lively" ? 1.4 : 1;
    r.knock.to(at, 60, 6 * s * k, ease.out).to(at + 60, 200, 0, ease.inOut);
    r.squash.to(at, 60, 0.03 * k, ease.out).to(at + 60, 200, 0, ease.inOut);
    this.rewind(r, at + 260);
  }

  /**
   * A figure's own move begins at `t`: it takes the place of the one it cuts into. `blows` are those it strikes in it
   * (the replay's, `Delivered.blows`): it is halfway as the first lands and home as long after the last as the stage's own
   * walk back would take. `ms`: it runs evenly over that instead.
   */
  private act(who: FigureId, name: string, t: number, ms: number | null, aim: readonly FigureId[], blows: readonly Landing[], as?: "goes", stays = false): void {
    const r = this.rigs.get(who);
    if (r === undefined || r.leaveAt !== null) return;
    this.cutMove(r, t);
    const plays = as ?? this.env.plays?.(who, name) ?? false;
    const mine = blows.filter((b) => b.t >= t);
    const last = mine.at(-1);
    let end = t + (ms ?? MOVE_MS);
    if (ms === null && last !== undefined) {
      const far = Math.abs((this.rigs.get(last.who)?.slot.final() ?? r.slot.final()) - r.slot.final());
      end = last.t + last.dur + (this.reduced ? 0 : plays === "goes" ? Math.max(beat.back, walkMs(far, this.width)) : beat.ret);
    }
    r.acts = [...r.acts, { name, t0: t, end, t1: stays ? Number.POSITIVE_INFINITY : end, even: ms !== null, plays, cut: false, aim, blows: mine, spots: new Map() }];
    if (plays !== "goes" || this.reduced) return;
    // The move carries it from here: what the stage had it doing comes to rest before the first blow lands.
    if (r.strikes > 0) r.carried = true;
    r.coil = null;
    r.approach = 0;
    r.homing = Number.NEGATIVE_INFINITY;
    // A walk under way ends with the stride it is in, its foot down.
    const w = r.walk;
    if (w !== null) r.walk = w.t0 >= t ? null : { ...w, t1: Math.min(w.t1, w.t0 + Math.ceil((t - w.t0) / w.period) * w.period) };
    const rest = Math.min(HOME_MS, Math.max(0, (mine[0]?.t ?? t + HOME_MS) - t));
    for (const c of [r.lunge, r.squash, r.tilt, r.lift, r.spin]) if (c.at(t) !== 0 || !c.still(t)) c.to(t, rest, 0, ease.out);
  }

  /** The move a figure is in the middle of at `t`. */
  private moveAt(r: Rig, t: number): Move | undefined {
    const a = r.acts.findLast((x) => x.t0 <= t);
    return a !== undefined && t < a.t1 ? a : undefined;
  }

  /** Whether a move that goes to whom it strikes carries the figure at `t`. */
  private goesAt(r: Rig, t: number): boolean {
    return this.moveAt(r, t)?.plays === "goes";
  }

  /** A hit, a fall or another move ends the move under way at `t`; those to come after `t` never begin. */
  private cutMove(r: Rig, t: number): void {
    r.acts = r.acts.filter((a) => a.t0 < t);
    const a = this.moveAt(r, t);
    if (a === undefined) return;
    a.t1 = t;
    a.cut = true;
  }

  /** When a figure whose move goes from its place stands in it again, -Infinity for one that is there. */
  private outUntil(r: Rig): number {
    let end = Number.NEGATIVE_INFINITY;
    if (!this.reduced) for (const a of r.acts) if (a.plays === "goes") end = Math.max(end, a.t1 + (a.cut ? HOME_MS : 0));
    return end;
  }

  /**
   * How much of the way home a figure still has, at `t`, from a move that ended or was cut away from its place: 1 as it
   * ended to 0 over `HOME_MS`, or by the next move's first blow. A stage carries it home by this from where it drew it last
   * (cinema/scene.tsx), so it never jumps. 0 with motion off, where it is home at once.
   */
  awayAt(r: Rig, t: number): number {
    const a = this.reduced ? undefined : r.acts.findLast((x) => x.t1 <= t && x.plays !== false);
    if (a === undefined) return 0;
    const lands = this.moveAt(r, t)?.blows[0]?.t ?? Number.POSITIVE_INFINITY;
    return 1 - smooth(0, 1, (t - a.t1) / Math.max(1, Math.min(HOME_MS, lands - a.t1)));
  }

  /** When the last move of its own a figure began by `t` is over, whether or not it stays as that ends; -Infinity for none. */
  playedOut(r: Rig, t: number): number {
    return Math.max(...r.acts.map((a) => (a.t0 <= t && a.plays !== false ? Math.min(a.t1, a.end) : Number.NEGATIVE_INFINITY)));
  }

  /**
   * The move a figure is in the middle of at `t`, or null, whether or not the stage has it (`DirectorEnv.plays`). With
   * motion off it is a still of its middle, at whom it struck last.
   */
  actAt(r: Rig, t: number): Act | null {
    const a = this.moveAt(r, t);
    if (a === undefined) return null;
    const of = a.blows.length;
    const landed = a.blows.filter((b) => b.t <= t).length;
    const last = a.blows[landed - 1];
    const coming = a.blows[landed];
    const next = coming === undefined || this.reduced ? 0 : (t - (last?.t ?? a.t0)) / Math.max(1, coming.t - (last?.t ?? a.t0));
    const way = coming === undefined || this.reduced ? 0 : this.onTo(last, a.t0, coming.t, t);
    return { name: a.name, began: a.t0, at: this.throughAt(a, t), to: this.toward(r, a, last, this.reduced && last !== undefined ? undefined : coming, way, t), blows: { landed, of, next } };
  }

  /** How much of the way from the blow before, once its pause is out, or from the move's start is behind a figure at `t`. */
  private onTo(last: Landing | undefined, began: number, lands: number, t: number): number {
    const from = Math.min(last === undefined ? began : last.t + last.pause, lands - 1);
    return Math.max(0, t - from) / (lands - from);
  }

  /** How far through a move is at `t` (`Act.at`). */
  private throughAt(a: Move, t: number): number {
    if (this.reduced) return a.t1 === Number.POSITIVE_INFINITY ? 1 : 0.5;
    const first = a.blows[0];
    const last = a.blows.at(-1);
    if (a.even || first === undefined || last === undefined) return Math.min(1, (t - a.t0) / Math.max(1, a.end - a.t0));
    if (t < first.t) return (0.5 * (t - a.t0)) / (first.t - a.t0);
    const back = last.t + last.pause;
    return t < back ? 0.5 : 0.5 + (0.5 * (t - back)) / Math.max(1, a.end - back);
  }

  /** Whom a move strikes next, from the figure's own place (`Act.to`): on the way from the `last` it struck to the one `coming`. */
  private toward(r: Rig, a: Move, last: Landing | undefined, coming: Landing | undefined, next: number, t: number): Act["to"] {
    const aim = coming?.who ?? last?.who ?? a.aim.find((w) => this.spotOf(a, w, t) !== null);
    const to = aim === undefined ? null : this.spotOf(a, aim, t);
    if (to === null) return null;
    const from = (last === undefined || coming === undefined ? null : this.spotOf(a, last.who, t)) ?? to;
    const u = smooth(0, 1, next);
    const at = (k: keyof Spot): number => from[k] + (to[k] - from[k]) * u;
    const own = this.standsAt(r, t);
    const unit = Math.max(1, r.height * (this.env.drawn?.(r.who).unit ?? 1));
    return { across: (at("x") - own.x) / unit, up: (own.y - at("y")) / unit, tall: at("tall") / unit, ...(aim === undefined ? {} : { who: aim }) };
  }

  /** Where one a move is aimed at stands at `t`: once it is down or leaving, where it stood; null for one never seen. */
  private spotOf(a: Move, who: FigureId, t: number): Spot | null {
    const v = this.rigs.get(who);
    if (v !== undefined && ((v.leaveAt === null && v.kind !== "down") || !a.spots.has(who))) a.spots.set(who, this.standsAt(v, t));
    return a.spots.get(who) ?? null;
  }

  /** A figure's own place at `t`, no blow's knock or lunge counted: where its feet are drawn at rest, and how tall it is. */
  private standsAt(r: Rig, t: number): Spot {
    const d = this.env.drawn?.(r.who) ?? { foot: 0, tall: 1 };
    return { x: r.slot.at(t), y: r.feetY + r.dy.at(t) - ((r.lifts[r.rest] ?? 0) + d.foot) * r.height, tall: d.tall * r.height };
  }

  /** A figure shows a pose (playing a card): a small lift into it, carried on slowly, then back to rest after it. */
  showPose(who: FigureId, named: string, t: number, dur: number, as?: string, stays = false): void {
    const r = this.rigs.get(who);
    if (r === undefined || r.leaveAt !== null) return;
    // A play's pose names its card (game.ts Beat "pose"): a figure with no pose by that name shows `as`.
    const pose = as !== undefined && !r.poses.includes(named) ? as : named;
    r.pose.cut(t, pose);
    const back = t + Math.max(dur, SETTLE_MS);
    if (this.reduced) {
      if (!stays) r.pose.cut(back, r.rest);
      return;
    }
    // A small beat of doing it, carrying on slowly while it lasts, so it never stands frozen in the pose. One that does
    // the move by itself leaves the ground by itself too, or not at all: a foot that pushes stands on it.
    if ((this.env.plays?.(who, named) ?? false) === false) r.lift.to(t, 90, -8 * this.scale(), ease.out).to(t + 90, SETTLE_MS, 0, ease.soft);
    if (!stays) r.pose.cut(back, r.rest, this.blendMs(r, pose, r.rest));
  }

  /**
   * A figure walks in from the stage's edge on its `from` side. The beat lands before the scene places it, or after: a
   * figure already walking in (a fight's start) goes on walking, never sent back to the edge. From the floor, one that
   * fell gets up where it lies.
   */
  arrive(who: FigureId, from: "left" | "right" | "floor", t: number, out?: WayOut, by?: OwnMove): void {
    const r = this.rigs.get(who);
    // One that had gone by then is another's, though no frame came yet to take it off (the lesson's foe, and his first).
    const gone = r !== undefined && from !== "floor" && r.leaveAt !== null && t >= r.leaveAt;
    if (gone) this.rigs.delete(who);
    if (from !== "floor") this.clears(t);
    if (r === undefined || gone) {
      this.arrivals.set(who, { t, from, out, by });
      return;
    }
    if (from === "floor") {
      this.getUp(r, t);
      return;
    }
    if (!r.slot.still(t)) return;
    if (by !== undefined) this.comeBy(r, r.slot.final(), t, by);
    else this.walkIn(r, r.slot.final(), t, from, out);
  }

  /** Whoever lies there and is to go makes room for one who comes in, who else comes to stand in him: at once, or, still going over, as soon as he lies. */
  private clears(t: number): void {
    for (const r of this.rigs.values()) {
      const from = r.fellAt === null || this.reduced ? t : Math.max(t, r.fellAt + this.fallsIn(r));
      if (r.leaveAt === null || from >= r.lowUntil || r.leaveAt <= from + LIES_ON.clears) continue;
      if (this.reduced) {
        r.leaveAt = t;
        continue;
      }
      r.alpha.set(from, r.alpha.at(from));
      r.alpha.to(from, LIES_ON.clears, 0, ease.in);
      r.leaveAt = from + LIES_ON.clears;
    }
  }

  /**
   * The figures standing in their places at `t` (StageProps.onPresent): each counted once it has come in (its walk or
   * fade ended where the scene stands it), and from then on until it is gone, whatever it does in its place (a blow
   * struck from it, a stagger). One the scene sends to a new place is not counted on its way there: its plate, intent and
   * statuses wait for it there, as they waited for it to come in (ask T7-presence-walk, the second game's slice,
   * 2026-12-09: when a foe fell and the rest closed up, each one's parts jumped to its new place at once while it walked
   * there for 0.35 to 0.9 s, about 115 px apart). A new size moves every figure at once (`relayout`): standing there
   * already, none of them leaves the count. Nor is one counted before its picture is here. Regression (the fourth game,
   * 2026-12-21, seen by two players): each foe's plate and intent stood over empty ground for up to five seconds, since
   * a figure was counted as standing once its walk had run, drawn or not.
   */
  present(t: number): FigureId[] {
    for (const [who, at] of this.standing) {
      const r = this.rigs.get(who);
      if (r === undefined) this.standing.delete(who);
      else if (t < r.plateUntil) continue;
      else if (r.slot.still(t) && Math.abs(r.slot.at(t) - r.slot.final()) < 0.5) this.standing.set(who, r.slot.final());
      // A hair's shift (the page laid out again) is not a new place.
      else if (Math.abs(r.slot.final() - at) > HAIR_PX * this.scale()) this.standing.delete(who);
    }
    for (const r of this.rigs.values()) {
      if (this.standing.has(r.who) || r.leaveAt !== null || this.arrivals.has(r.who) || this.env.seen?.(r.who) === false) continue;
      if (r.slot.still(t) && Math.abs(r.slot.at(t) - r.slot.final()) < 0.5 && r.alpha.at(t) > 0.99) this.standing.set(r.who, r.slot.final());
    }
    return [...this.standing.keys()].sort();
  }

  /**
   * How far each fighter on its way from one place in the fight to another still is from it at `t`: the page has its parts
   * there already, and takes them along with it (game.ts `StageProps.onAway`). And how far each who steps out of its
   * place to strike is from it (`Away.steps`); `moved`: how far a move of its own has it from where the stage puts it.
   */
  away(t: number, moved: (who: FigureId) => number = () => 0): ReadonlyMap<FigureId, Away> {
    const out = new Map<FigureId, Away>();
    for (const [who, from] of this.walking) {
      const r = this.rigs.get(who);
      if (r === undefined || r.leaveAt !== null) {
        this.walking.delete(who);
        continue;
      }
      const x = r.slot.at(t) - r.slot.final(), y = r.dy.at(t);
      if (r.slot.still(t) && Math.abs(x) < 0.5 && r.dy.still(t) && r.grow.still(t)) {
        this.walking.delete(who);
        continue;
      }
      const left = Math.max(Math.abs(from.x), Math.abs(from.y)) < 0.5 ? (r.grow.at(t) - 1) / from.grow : Math.abs(from.x) >= Math.abs(from.y) ? x / from.x : y / from.y;
      out.set(who, { x, y, left: Math.max(0, Math.min(1, left)) });
    }
    for (const r of this.rigs.values()) {
      if (out.has(r.who) || r.leaveAt !== null) continue;
      const own = r.carried && (this.moveAt(r, t) !== undefined || this.awayAt(r, t) > 0);
      const x = r.side * r.lunge.at(t) + (own ? moved(r.who) : 0) + (this.env.apart?.(r.who) ?? 0);
      if (Math.abs(x) >= 0.5) out.set(r.who, { x, y: 0, left: 1, steps: true });
    }
    return out;
  }

  /**
   * Whether every figure stands where the scene puts it at `t`, its parts shown: none walking to a new place, coming
   * home from a blow, fading in or going, and a figure that came to its place has stood there while its parts fade in
   * (`ARRIVE_FADE_MS` of stage time); at off, where every figure stands in its place at once, a fallen one is not waited
   * for. The page's rest waits for it (Replayer.setPlaced). Regression (ask T7-rest-walk,
   * the second game's slice, 2026-12-10): when a Work ended and the foes closed up, the page reported rest while the
   * last walk ran on, so a foe stood with no plate, health or intent for 0.15 to 0.22 s of the turn (`present` waits
   * for it there).
   */
  placed(t: number): boolean {
    for (const r of this.rigs.values()) {
      // At off nothing waits for a fall (the maintainer's ruling on ask T7-off-pace).
      if (r.leaveAt !== null) {
        // Nor for one that lies there already and fades as he lay: the turn goes on past him.
        if (!this.reduced && t < r.leaveAt && t >= r.lowUntil) return false;
        continue;
      }
      if (this.env.seen?.(r.who) === false) return false;
      if (!r.slot.still(t) || Math.abs(r.slot.at(t) - r.slot.final()) >= 0.5 || !r.dy.still(t) || !r.grow.still(t)) return false;
      // Home from a blow within half a pixel: the walk home's last ease is not waited for.
      if (Math.abs(r.lunge.at(t) - r.lunge.final()) >= 0.5 || !r.alpha.still(t)) return false;
      if (t < this.outUntil(r)) return false;
      if (t < Math.max(r.slot.endsAt(), r.alpha.endsAt()) + ARRIVE_FADE_MS) return false;
    }
    return true;
  }

  /** What goes with a fall the whole stage feels (game.ts Beat "defeat" `force`). */
  private jolt(who: FigureId, t: number, force: number): void {
    if (this.reduced || force <= 0) return;
    this.fx.push({ kind: "jolt", who, t0: t, t1: t + 200 + 240 * force, force });
    this.glow({ t0: t, t1: t + 200 + 240 * force, peak: force, hs: null });
    this.punch(t, 1, 0, 12 * force);
  }

  /**
   * A figure goes down. A fall: one with a defeat pose falls into it and holds it, the rest hold their hit pose and
   * crumple; then each goes by its look (`StageTable.looks`): solid ink draining into its shadow, two tinted copies
   * slipping out of register, stone crumbling into the floor, or a fade. A fall in the moment its last hit landed makes
   * that hit a killing blow's, bigger, and the fall follows its pause. A flight: it stumbles and backs off the stage
   * away from the side it faces, fading into the dark, still facing the fight. Down: it goes over and lies there
   * (`goDown`).
   */
  defeat(who: FigureId, how: FallHow, t: number, by?: OwnMove, back = false): void {
    const r = this.rigs.get(who);
    // One the scene has lying already has fallen (`layDown`).
    if (r === undefined || r.leaveAt !== null || r.laid !== null) return;
    if (how === "down") {
      this.goDown(r, t, back);
      return;
    }
    // One the place has put on his back is gone as he lies: he doesn't get up to go.
    if (r.wakes !== null) {
      r.wakes = null;
      r.pool.to(t, beat.lightOff, 0, ease.in);
      r.alpha.to(t, beat.walk, 0, ease.in);
      r.leaveAt = t + beat.walk;
      return;
    }
    r.pool.to(t, beat.lightOff, 0, ease.in);
    this.cutMove(r, t);
    if (this.light === who) this.light = null;
    const boss = r.weight === "boss";
    const falls = this.has(r, "defeat");
    // A figure whose defeat is no death goes down and stays (DefeatLook `stays`); a flight still leaves.
    const stays = how === "fall" && r.looks.defeat === "stays";
    if (this.reduced) {
      if (how === "fall") r.pose.cut(t, falls ? "defeat" : "hit");
      if (stays) r.kind = "down";
      // Down on ground the scene knows of, he lies on it as long as with motion on.
      else r.leaveAt = t + (this.ground !== null && r.down.final() > 0 ? LIES_ON.still + LIES_ON.fades : beat.reducedHold);
      return;
    }
    if (by !== undefined) {
      this.act(who, by.pose, t, by.ms, by.at ?? [], [], "goes");
      if (by.dark === true) {
        r.value.to(t, by.ms * (INTO_DARK.from + INTO_DARK.over / 2), VALUE.waiting, ease.in);
        r.alpha.to(t + by.ms * INTO_DARK.from, by.ms * INTO_DARK.over, 0, ease.in);
      }
      r.leaveAt = t + by.ms;
      return;
    }
    if (how === "flee") {
      this.flee(r, t, beat.walk);
      return;
    }
    if (t < r.lowUntil) {
      r.alpha.to(t + LIES_ON.still, LIES_ON.fades, 0, ease.in);
      r.leaveAt = t + LIES_ON.still + LIES_ON.fades;
      return;
    }
    if (r.looks.defeat === "slides" || r.looks.defeat === "tumbles") {
      r.plateUntil = t + (r.looks.plateStays ?? 0);
      // Left behind: off the stage's right edge in the pose it was in, as a train runs on past it. A killing blow's
      // knock lands first and holds where it took it, so the slide never stutters back.
      const k = r.took;
      const t0 = k !== null && Math.abs(k.t - t) < 1 && !k.blocked ? t + k.hs + KILL_GAP : t;
      const ms = this.behindMs(r);
      r.knock.set(t0, r.knock.at(t0));
      // It falters, leans back as the ground takes it, and goes at the ground's pace, in its hit pose where it has one.
      if (this.has(r, "hit")) r.pose.cut(t0, "hit");
      if (this.blocked(r)) {
        const { hop, up, far, turn, on } = FALLS_OFF;
        r.lift.to(t0, hop, r.lift.at(t0) - up * r.height, ease.out).to(t0 + hop, ms - hop, 0, ease.in);
        // Its ground goes down with it, so it falls in front of the rest, with nothing under it.
        r.dy.to(t0 + hop, ms - hop, far * r.height, ease.in);
        r.looks = { ...r.looks, floor: false };
        r.spin.to(t0, ms, r.side * turn, ease.in);
        r.slot.to(t0, ms, r.slot.at(t0) + on * r.height, ease.in);
        this.dust(r, t0 + 60, 0.8);
        r.leaveAt = t0 + ms;
        return;
      }
      if (r.looks.passes === true && this.onTheWay(r, r.slot.final(), this.width)) r.dy.to(t0, PASSES_BY.ms, PASSES_BY.nearer * r.height, ease.out);
      r.slot.to(t0, ms, this.width + this.bleed.right + r.height * 0.6, ease.falls);
      // Off the figure it stood on, onto that one's ground.
      const c = r.rides === null ? undefined : this.rigs.get(r.rides);
      const drop = c === undefined ? 0 : Math.max(0, c.feetY - r.feetY);
      r.rides = null;
      r.feetY += drop;
      if (drop > 0) r.lift.set(t, r.lift.at(t) - drop);
      if (r.looks.defeat === "tumbles") {
        // Head over, the way the ground goes, and flat on its back as it lands.
        r.lift.to(t0, 240, -drop - 0.36 * r.height, ease.out).to(t0 + 240, 300, 0.3 * r.height, ease.in);
        r.spin.to(t0, 540, r.side * 82 * DEG, ease.inOut);
        this.dust(r, t0 + 540, 1);
      } else r.tilt.to(t0, 200, -this.lv(7 * DEG), ease.out);
      if (drop > 0 && r.looks.defeat === "slides") r.lift.to(t0, 90, -drop - 0.06 * r.height, ease.out).to(t0 + 90, 240, 0.12 * r.height, ease.in);
      this.dust(r, t0 + 60, 0.8);
      r.leaveAt = t0 + ms;
      return;
    }
    if ((this.env.falls?.(who) ?? null) !== null && !stays && (!boss || r.fellAt === null)) {
      // It goes down as it does, and is gone when any other would be. A boss felled by a blow went down with that, and stands or lies as his own end leaves him.
      this.goDown(r, t);
      const down = (r.fellAt ?? t) + this.fallsIn(r), gone = Math.max(down + 120, (r.fellAt ?? t) + fallTimes(falls, boss, r.looks.goesAfter).gone);
      r.alpha.to(down, gone - down, 0, ease.in);
      r.leaveAt = gone;
      return;
    }
    // A fall in the moment its blow landed: the blow is a killing blow, and the fall waits for its pause.
    const took = r.took;
    let t0 = t;
    if (took !== null && Math.abs(took.t - t) < 1 && !took.blocked) {
      this.fx = this.fx.filter((f) => !((f.kind === "impact" || f.kind === "guard") && f.who === who && f.t0 === took.t));
      const a = took.by === null ? undefined : this.rigs.get(took.by);
      const toward: 1 | -1 = a !== undefined ? a.side : r.side === 1 ? -1 : 1;
      this.react(r, { t: took.t, amount: took.amount, through: took.amount, hs: took.hs, kill: true, n: r.chain.n, toward, heavy: heavyBlow(took.amount, a?.weight ?? null), by: this.struckAt(a, r, took.t), ...(took.force === undefined ? {} : { force: took.force }) });
      // Every killing blow jolts the stage, unless the blow's own punch already did.
      if (!this.punches.some((p) => p.t0 === took.t)) this.punch(took.t, toward, 5);
      t0 = t + took.hs + KILL_GAP;
    }
    // Where it stands: a figure out of its place falls there, never sliding home as it goes.
    r.lunge.set(t0, r.lunge.at(t0));
    r.knock.set(t0, r.knock.at(t0));
    if (r.walk !== null && t0 >= r.walk.t0) r.walk = null;
    r.homing = Number.NEGATIVE_INFINITY;
    // Held in colour on the floor (or, a boss, in its pose), then gone, its going running on past the beat (it holds no
    // press, but a cut waits for it: `goingMs`).
    const fall = fallTimes(falls, boss, r.looks.goesAfter);
    const at = t0 + fall.at;
    if (falls && !boss) {
      r.pose.cut(t0, "defeat");
      this.fallInto(r, t0);
    } else if (r.looks.goes !== "at once") {
      // A boss holds its defeat pose (or its hit pose) before it crumples.
      r.pose.cut(t0, falls ? "defeat" : "hit");
      if (boss && falls) this.fallInto(r, t0);
      r.squash.to(at + 60, 220, 0.12, ease.out);
      r.tilt.to(at + 60, 220, -this.lv(6 * DEG), ease.out);
      this.dust(r, at + 160, 1.2);
    }
    if (stays) {
      // Down in colour where it fell, for the rest of the fight: nothing drains, fades or leaves.
      r.kind = "down";
      r.lies = t0 + beat.lies;
      return;
    }
    const goes = fall.goes;
    switch (r.looks.defeat) {
      case "ink":
        r.ink.cut(at + beat.inkAt, true);
        r.drain.to(at + beat.drainAt, goes, 1, ease.inOut);
        break;
      case "stone":
        r.stone.cut(at + beat.inkAt, true);
        r.drain.to(at + beat.drainAt, goes, 1, ease.inOut);
        break;
      case "split":
        r.split.to(at + 60, beat.drainAt + goes - 60, 1, ease.in);
        r.alpha.to(at + beat.drainAt, goes, 0, ease.in);
        break;
      case "fade":
        r.alpha.to(at + 60, beat.drainAt + goes - 60, 0, ease.in);
        break;
    }
    r.leaveAt = t0 + fall.gone;
  }

  /** From when one goes over until it lies, ms: one that falls by itself lies with its last knock on the ground. Nothing waits for more than `GOES_DOWN.fall` of it. */
  private fallsIn(r: Rig): number {
    return this.env.falls?.(r.who, r.forNow)?.at(-1)?.at ?? GOES_DOWN.fall;
  }

  /** How long one that lies takes to be on its feet again, ms: by its own body, where that says. */
  private risesIn(r: Rig): number {
    return this.env.rises?.(r.who) ?? GETS_UP_MS;
  }

  /**
   * One goes over on its back, faster and faster, and lies there in the dark. It is still in the scene, so its place and
   * its plate stand. In the moment of a blow it is held first as long as the blow is, and goes over from the lean it has,
   * thrown as far as the blow was built up to: a small one drops it where it stood, a big one lifts it off its feet.
   */
  private goDown(r: Rig, t: number, forNow = false): void {
    this.cutMove(r, t);
    r.forNow = forNow;
    if (this.light === r.who) this.light = null;
    r.lowUntil = Number.POSITIVE_INFINITY;
    const lies = this.has(r, "defeat");
    const k = r.took;
    const struck = k !== null && Math.abs(k.t - t) < 1 && k.through > 0;
    const t0 = struck && !this.reduced ? t + k.hs : t;
    r.pose.cut(t0, lies ? "defeat" : "hit");
    const knocks = this.env.falls?.(r.who, forNow) ?? null;
    r.rose = null;
    if (knocks !== null || !this.reduced) r.fellAt = t0;
    if (this.reduced) {
      // One that goes down in a move of its own lies as that leaves it.
      if (this.ground !== null && knocks === null && (this.env.plays?.(r.who, "defeat") ?? false) !== false) this.act(r.who, "defeat", t, 0, [], [], undefined, true);
      r.pool.place(0);
      r.value.place(r.bright * LIES.light);
      // No blow throws him, so he comes to lie either way of his place, clear of the others: those on their feet may go down beside him yet.
      r.knock.place(this.ground === null ? 0 : this.throwsTo(r, 0, null));
      r.down.place(1);
      return;
    }
    const falls = this.fallsIn(r), down = t0 + falls;
    const stays = this.env.stays?.(r.who) === true;
    // Further up the ground as it goes over, and not while it still stands there.
    r.down.to(t0, falls, 1, stays ? ease.in : ease.inOut);
    r.pool.to(t0, beat.lightOff, 0, ease.in);
    r.value.to(t0, falls, r.bright * LIES.light, ease.in);
    r.lunge.set(t0, r.lunge.at(t0));
    r.walk = null;
    r.homing = Number.NEGATIVE_INFINITY;
    const force = struck && !stays ? (k.force ?? 0) : 0, back = r.knock.at(t0), far = this.throwsTo(r, back, struck ? force : null);
    // Whoever is thrown further, to lie clear of another, is as much higher on the way.
    const up = THROWN.up * Math.min(1, Math.max(force, (far - back) / (THROWN.far * r.height))) * r.height;
    for (const c of [r.tilt, r.squash]) c.to(t0, 90, 0, ease.out);
    const flies = Math.min(falls, TOSSED);
    if (up > 0) r.lift.to(t0, flies * 0.4, r.lift.at(t0) - up, ease.out).to(t0 + flies * 0.4, flies * 0.6, 0, ease.in);
    else r.lift.to(t0, 90, 0, ease.out);
    // A figure drawn lying falls into that drawing; any other is turned over whole, and gives a little as it lands.
    if (lies) this.fallInto(r, t0);
    else if (knocks === null) r.spin.to(t0, falls, -LIES.turn, ease.in).to(down, 70, -LIES.turn * 0.93, ease.out).to(down + 70, 90, -LIES.turn, ease.in);
    r.knock.to(t0, up > 0 ? flies : falls, far, up > 0 ? ease.linear : ease.in);
    const px = CLASS[r.weight].punch;
    for (const { at, hard } of knocks ?? [{ at: falls, hard: 1 }]) {
      this.dust(r, t0 + at, 1.4 * Math.min(1.5, hard));
      this.punch(t0 + at, r.side === 1 ? -1 : 1, px * 0.4 * hard, px * hard);
    }
  }

  /** How far behind its place one that goes down lies, by its own body where that says, and as one turned over whole else. */
  private tail(r: Rig): number {
    const lies = this.ground === null ? null : (this.env.lain?.(r.who) ?? null);
    return lies === null ? r.height * Math.sin(LIES.turn) : r.side === 1 ? -lies[0] : lies[1];
  }

  /** How far `r` is thrown, who would be thrown `far`: one who stands on a thing raised on the floor comes to lie on that, over its middle where it is too narrow for him. */
  private upon(r: Rig, far: number): number {
    const lies = this.env.lain?.(r.who) ?? null, on = this.standsOn(r), under = lies === null || this.ground === null || on >= this.ground.floor ? undefined : this.ground.raised.find(({ top }) => top === on);
    if (under === undefined || lies === null) return far;
    const x = r.slot.final() - r.side * far, from = under.from - lies[0], to = under.to - lies[1];
    return (r.slot.final() - (from > to ? (from + to) / 2 : Math.min(to, Math.max(from, x)))) * r.side;
  }

  /**
   * One with a move of its own for going down (game.ts Beat "defeat" `own`) goes by that, from where the blow has it, its
   * light going as it comes to lie; `dur` its cue's, `ms` at the pace of which the move runs. Null where the stage has none.
   */
  private ownGoing(who: FigureId, own: { readonly ms: number; readonly knocks: readonly number[] }, t: number, dur: number): Rig | null {
    const r = this.rigs.get(who);
    if (r === undefined || r.leaveAt !== null || this.reduced || (this.env.plays?.(who, "defeat") ?? false) === false) return null;
    const k = Math.min(1, dur / own.ms), held = t + (r.took !== null && Math.abs(r.took.t - t) < 1 ? r.took.hs : 0);
    if (this.light === who) this.light = null;
    this.act(who, "defeat", t, own.ms * k, [], []);
    r.lowUntil = Number.POSITIVE_INFINITY;
    for (const c of [r.knock, r.lunge]) c.set(held, c.at(held));
    r.walk = null;
    const first = t + (own.knocks[0] ?? 0) * k, last = t + (own.knocks.at(-1) ?? own.ms) * k;
    r.pool.to(first, last - first + beat.lightOff, 0, ease.in);
    r.value.to(first, last - first + beat.lightOff, r.bright * LIES.light, ease.inOut);
    r.down.to(first, last - first, 1, ease.inOut);
    for (const at of own.knocks) {
      this.dust(r, t + at * k, 1.4);
      this.punch(t + at * k, 1, 2, 8);
    }
    return r;
  }

  /** The ground goes from under one that is on its feet: it goes over and is up again by itself `lies` ms after it has come down, or only reels. */
  private trips(who: FigureId, t: number, lies: number | null): void {
    const r = this.rigs.get(who);
    if (r === undefined || this.reduced || r.leaveAt !== null || t < r.lowUntil) return;
    if (lies === null) {
      r.took = { t, amount: REELS.amount, blocked: false, by: null, hs: REELS.ms, through: REELS.amount, force: REELS.force, dark: true };
      if (this.answers(r)) r.struck = { t0: t, toward: 1, ...howHard(r.weight, REELS.amount), flash: false };
      r.knock.to(t, REELS.ms, REELS.far * r.height, ease.out).to(t + REELS.ms, RISES_MS, 0, ease.inOut);
      return;
    }
    this.goDown(r, t, true);
    r.wakes = t + this.fallsIn(r) + lies;
  }

  /** One that fell gets up where it lies: what its fall did to it runs back, whatever of its going is left, and it stands lit. */
  private getUp(r: Rig, t: number): void {
    r.leaveAt = null;
    r.wakes = null;
    r.kind = "fighter";
    r.fall = null;
    r.rose = r.fellAt === null || (this.env.falls?.(r.who) ?? null) === null ? null : { t, fellAt: r.fellAt };
    r.fellAt = null;
    r.took = null;
    r.ink.cut(t, false);
    r.stone.cut(t, false);
    const lit = r.who === this.light ? 1 : POOL_REST;
    r.lowUntil = this.reduced || (r.spin.at(t) === 0 && r.rose === null) ? Number.NEGATIVE_INFINITY : t + this.risesIn(r);
    if (this.reduced) {
      for (const c of [r.down, r.drain, r.split, r.squash, r.tilt, r.spin, r.lift, r.lunge, r.knock]) c.place(0);
      r.value.place(r.bright);
      r.alpha.place(1);
      r.pool.place(lit);
      r.pose.cut(t, r.rest);
      return;
    }
    const ms = this.risesIn(r);
    r.alpha.to(t, ms * 0.3, 1, ease.out);
    r.drain.to(t, ms * 0.5, 0, ease.out);
    r.split.to(t, ms * 0.5, 0, ease.out);
    // It heaves itself up slowly, and is on its feet with a stamp.
    for (const c of [r.down, r.tilt, r.lift, r.lunge, r.knock]) c.to(t, ms, 0, ease.inOut);
    r.spin.to(t, ms * 0.3, r.spin.at(t) * 0.86, ease.inOut).to(t + ms * 0.3, ms * 0.7, 0, ease.inOut);
    r.squash.to(t, ms, 0, ease.inOut).set(t + ms, 0.09).to(t + ms, 200, 0, ease.out);
    r.value.to(t + ms * 0.3, ms * 0.7, r.bright, ease.inOut);
    r.pose.cut(t + ms * 0.4, r.rest, ms * 0.6);
    r.pool.to(t, beat.lightOn, lit, ease.out);
    this.dust(r, t + ms, 1);
    const px = CLASS[r.weight].punch;
    this.punch(t + ms, r.side, px * 0.3, px);
  }

  /** Whether another fighter stands on the ground of `r` between `from` and `to`. */
  private onTheWay(r: Rig, from: number, to: number): boolean {
    const [lo, hi] = from < to ? [from, to] : [to, from];
    for (const o of this.rigs.values()) if (o !== r && o.kind === "fighter" && o.rides === null && o.leaveAt === null && Math.abs(o.feetY - r.feetY) < 0.5 * r.height && o.slot.final() > lo && o.slot.final() < hi) return true;
    return false;
  }

  /** Whether one left behind would go through another as it slides off (looks `slides`). */
  private blocked(r: Rig): boolean {
    return r.looks.defeat === "slides" && r.looks.passes !== true && r.rides === null && (r.looks.passes === "off" || this.onTheWay(r, r.slot.final(), this.width));
  }

  /** How long a figure left behind takes to go off the stage's right edge from where it stands, or off its ground. */
  private behindMs(r: Rig): number {
    if (this.blocked(r)) return FALLS_OFF.ms;
    return Math.max(beat.behindLeast, Math.min(beat.behindMost, (this.width + this.bleed.right - r.slot.final()) / (beat.behindPace * this.scale())));
  }

  /** A figure down from the start: as it lies, its defeat pose, or its hit pose crumpled, held still with no fall played. */
  private lieDown(r: Rig): void {
    if (r.laid !== null) {
      r.pose.place("hit");
      r.over.place(1);
      return;
    }
    if (this.has(r, "defeat")) {
      r.pose.place("defeat");
      return;
    }
    // One that is never seen to move stands there as it stood.
    if (r.looks.goes === "at once") return;
    // As a fall crumples it: its hit pose, which a stand-in leans as the pose would.
    r.pose.place("hit");
    r.squash.place(0.12);
    r.tilt.place(-this.lv(6 * DEG));
  }

  /**
   * How long `who`'s going runs from its defeat beat's start until it is gone, in stage ms at Normal, as `defeat` runs
   * it: a killing blow's pause first where the fall lands on that blow (`kill`, the pause; null for none), then its fall,
   * its hold and its going; a flight's walk off. 0 for a figure the stage does not draw. The replay holds a cut until
   * every going under way has ended (`Replayer.setGoing`; ask T7-fall-cut).
   */
  goingMs(who: FigureId, how: FallHow, kill: number | null): number {
    const r = this.rigs.get(who);
    if (r === undefined || r.leaveAt !== null || how === "down") return 0;
    if (this.reduced) return beat.reducedHold;
    if (how === "flee") return beat.walk;
    if (r.looks.defeat === "slides" || r.looks.defeat === "tumbles") return (kill === null ? 0 : kill + KILL_GAP) + this.behindMs(r);
    // A figure that stays down holds the cut only until it lies still.
    if (r.looks.defeat === "stays") return (kill === null ? 0 : kill + KILL_GAP) + staysMs(this.has(r, "defeat"), r.weight === "boss");
    return (kill === null ? 0 : kill + KILL_GAP) + fallTimes(this.has(r, "defeat"), r.weight === "boss", r.looks.goesAfter).gone;
  }

  /**
   * The picture changes: the stage dips to dark, the figures are restaged in its hold, and it comes up on the new
   * picture.
   */
  private cutAt(t: number): void {
    if (this.reduced || !this.dips) return;
    this.cut = { t0: t, swapAt: t + beat.dipDown + beat.dipHold / 2, t1: t + beat.dipDown + beat.dipHold + beat.dipUp };
  }

  /** How dark the cut has the stage at `t`, 0 to 1. */
  dipAt(t: number): number {
    const c = this.cut;
    if (c === null || t < c.t0 || t >= c.t1) return 0;
    if (t < c.t0 + beat.dipDown) return ease.inOut((t - c.t0) / beat.dipDown);
    if (t < c.t0 + beat.dipDown + beat.dipHold) return 1;
    return 1 - ease.inOut((t - c.t0 - beat.dipDown - beat.dipHold) / beat.dipUp);
  }

  /** Whether the picture the stage shows at `t` is still the one before a cut. */
  beforeSwap(t: number): boolean {
    return this.cut !== null && t < this.cut.swapAt;
  }

  /** A bystander flinches when a hit lands within a figure's width of it; a figure down stays as it lies. */
  private flinch(v: Rig, t: number): void {
    if (this.reduced) return;
    for (const r of this.rigs.values()) {
      if (r.kind === "fighter" || r.kind === "down" || Math.abs(r.slot.at(t) - v.slot.at(t)) > v.height * 0.45) continue;
      const away = r.slot.at(t) < v.slot.at(t) ? -1 : 1;
      r.knock.set(t, 0).to(t, beat.flinch / 2, away * beat.flinchPx * this.scale(), ease.out).to(t + beat.flinch / 2, beat.flinch / 2, 0, ease.inOut);
    }
  }

  // ---------------------------------------------------------------------------
  // Time

  /** Drops what has ended by `t`: finished marks, figures whose exit is over, punches and pauses gone by. */
  prune(t: number): void {
    if (this.fx.length > 0) this.fx = this.fx.filter((f) => f.t1 > t);
    if (this.cut !== null && t >= this.cut.t1) this.cut = null;
    if (this.punches.length > 0) this.punches = this.punches.filter((p) => t < p.t0 + PUNCH_MS);
    if (this.quakes.length > 0) this.quakes = this.quakes.filter((p) => t < p.t0 + PUNCH_MS);
    if (this.pauses.length > 0) this.pauses = this.pauses.filter((p) => t < p.t1);
    for (const [who, r] of this.rigs) {
      if (r.leaveAt !== null && t >= r.leaveAt) {
        this.rigs.delete(who);
        continue;
      }
      if (r.wakes !== null && t >= r.wakes) this.getUp(r, r.wakes);
      // How far its blow has carried it is asked for as long as that is on it (`carriedIn`).
      for (const c of channels(r)) c.prune(c === r.lunge && r.swung !== null ? Math.min(t, r.swung.goes) : t);
      r.pose.prune(t);
      r.ink.prune(t);
      r.stone.prune(t);
      if (r.shake !== null && t >= r.shake.t0 + r.shake.ms) r.shake = null;
      if (r.flash !== null && t >= r.flash.t1) r.flash = null;
      if (r.walk !== null && t >= r.walk.t1) r.walk = null;
      if (r.fall !== null && t >= r.fall.t0 + r.fall.ms) r.fall = null;
      if (r.acts.length > 0) r.acts = r.acts.filter((a) => t < a.t1 + HOME_MS);
    }
  }

  /**
   * Whether anything the director runs still moves at or after `t`: a queued or running move, cut, flash, shake, walk,
   * exit, mark, punch or picture cut. The stage draws a frame while it does and none once it is still; the idles are
   * not the director's.
   */
  moving(t: number): boolean {
    if (this.cut !== null && t < this.cut.t1) return true;
    if (this.fx.some((f) => t < f.t1)) return true;
    if (this.punches.some((p) => t < p.t0 + PUNCH_MS) || this.quakes.some((p) => t < p.t0 + PUNCH_MS)) return true;
    if (!this.gone.x.still(t) || !this.gone.nearer.still(t)) return true;
    for (const r of this.rigs.values()) {
      if (r.wakes !== null || r.leaveAt !== null || (r.shake !== null && t < r.shake.t0 + r.shake.ms) || (r.flash !== null && t < r.flash.t1) || (r.walk !== null && t < r.walk.t1) || (r.fall !== null && t < r.fall.t0 + r.fall.ms)) return true;
      if (r.took !== null && t < r.took.t + r.took.hs + RISES_MS) return true;
      if (this.heldIn(r, t)) return true;
      if (r.acts.some((a) => a.plays !== false && t < Math.min(a.t1, a.end) + (this.reduced ? 0 : HOME_MS))) return true;
      // A blend into its last pose still under way moves it too.
      if (r.pose.settledAt() > t || r.ink.lastAt() > t || r.stone.lastAt() > t) return true;
      for (const c of channels(r)) if (!c.still(t)) return true;
    }
    return false;
  }

  /**
   * A snap (a skip to the end, or Instant): the end state with no motion. Every figure stands in its place in its rest
   * pose, a leaving one is gone, no cut, mark, punch or pause is under way, and the light is where the scene says.
   * `skips`: within a replay, where one whose pose `stays` keeps it.
   * `shown`: the stage is shown again at this time, so whoever comes into its first scene is on the way all the same
   * (`StageFigure.comes`). Regression (filmed on a phone, 2026-12-23): its chart hides the stage, and behind it a boss was
   * told as standing there, so his plates and the hand were on the page three seconds before he was.
   */
  snap(skips = false, shown: number | null = null): void {
    this.snapped = true;
    this.arrivals.clear();
    this.early.clear();
    this.strikes.clear();
    this.cut = null;
    this.punches = [];
    this.glows.length = 0;
    this.quakes = [];
    this.stay();
    this.pauses = [];
    this.fx = [];
    for (const [who, r] of this.rigs) {
      if (r.leaveAt !== null) {
        this.rigs.delete(who);
        continue;
      }
      r.slot.place(r.slot.final());
      for (const c of [...moves(r), r.down, r.drain, r.split, r.dy, r.grow, r.whole]) c.reset();
      r.value.place(valueOf(r.kind) * (r.kind === "fighter" ? r.bright : 1));
      r.rim.place(r.rim.final());
      r.turn.place(r.turn.final());
      r.alpha.place(1);
      r.approach = 0;
      r.throws = null;
      r.targets = [];
      r.standsOver = null;
      r.strikes = 0;
      r.swept = false;
      r.chain = { by: null, n: 0, until: Number.NEGATIVE_INFINITY };
      r.took = null;
      r.coil = null;
      if (r.boards !== null) this.ride(r.boards, 0, false);
      r.fall = null;
      r.lowUntil = Number.NEGATIVE_INFINITY;
      r.wakes = null;
      r.fellAt = null;
      r.rose = null;
      r.landed = null;
      r.rolls = null;
      r.acts = skips ? r.acts.filter((a) => a.t1 === Number.POSITIVE_INFINITY) : [];
      r.carried = false;
      r.pose.place(r.acts.length > 0 ? r.pose.final() : r.rest);
      r.ink.reset();
      r.stone.reset();
      r.shake = null;
      r.flash = null;
      r.walk = null;
      r.homing = Number.NEGATIVE_INFINITY;
      r.hits = 0;
      // A figure the scene names down lies down on a frozen page too (ask beast T7-snap-down: a caged thing stood in its
      // idle on every frozen frame).
      if (r.kind === "down") this.lieDown(r);
    }
    this.light = this.acting;
    for (const r of this.rigs.values()) r.pool.place(r.who === this.light ? 1 : r.kind === "fighter" ? POOL_REST : 0);
    const coming = shown === null ? [] : [...this.coming].filter(([, due]) => due > shown);
    this.coming.clear();
    for (const [who, due] of coming) {
      const r = this.rigs.get(who);
      if (r !== undefined) this.brought(r, r.slot.final(), shown!, due - shown!);
    }
  }
}
