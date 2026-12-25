// The stage's choreography (SPEC §8.1-8.5), with no Pixi in it: each figure is
// a Rig of keyframed channels, and each cue the stage reacts to schedules beats
// on them. The Pixi side (app.ts, actors.ts) only reads a rig at a time and
// draws it, so the whole enemy turn can be checked in a test by feeding the
// director a replay's cues.
//
// Times are stage milliseconds at Normal speed; app.ts maps the replay's clock
// onto them, so Fast and a skip speed the stage up with the replay.
//
// owner 2026-12-02, BRIEF §1.6: playing a card shows the character acting;
// enemies have a couple of attack frames.

import type { HowDone, Mark, Place, StatusId } from "@yard/core";
import type { Stand } from "../shared/layout/stand.ts";
import { standAt } from "../shared/layout/stand.ts";
import { ON_THE_FLOOR } from "../shared/layout/figures.ts";
import { artIdOf, firstOf } from "../shared/assets/catalog.ts";
import { skin } from "../shared/theme/skin.ts";
import type { Weight } from "../shared/theme/weight.ts";
import { ACT_LEAD, BOSS_LANDS_MS, FALL_LANDS_MS, HARD_LEAD, HUGE, KNEE_MS, STAGGER_AT, actLead, beyondHard, heavyBlow, joltOf, stepOutMs, stopOf, weightOf } from "../shared/theme/weight.ts";
import type { Fells } from "../shared/timeline/blows.ts";
import { BREATH, CLOSED_AT, DARK_EVERY, STAMP } from "../shared/timeline/durations.ts";
import type { AugiePose, ThingId } from "../shared/theme/poses.ts";
import { Channel, Steps, ease, pulls, REACHES, strides } from "./motion.ts";
import type { Ease } from "./motion.ts";
import type { IdleSeed } from "./rig.ts";
import { goneBack, hash01, idleSeed, REELS, shakeAt, TURNS } from "./rig.ts";
import { mannerOf } from "./manner.ts";
import type { Chest, Foot, Walks, Wall } from "./reach.ts";
import { USES, furtherBy } from "./things.ts";
import type { Gesture } from "./gestures.ts";
import { GIVES_THE_WORD } from "./gestures.ts";
import type { RoomStrikes } from "./room-blow.ts";
import type { DoneTo, StagePerson, StageScene } from "./scene.ts";

/** A figure on the stage: "augie", an enemy by its uid, or one in the picture but not in the fight, by its scene key ("p:landlady", "w:1:0"). */
export type Who = "augie" | number | `p:${string}` | `w:${string}`;

/** Who a figure is: a fighter (Augie, an enemy), a bystander, or an enemy of a wave still to come (rule 184). */
/** How lit one is who would come in at once, by the card held out: neither in the dark he waits in nor yet in the fight's light. */
const STEPPED_UP = 0.7;

export type FigureKind = "fighter" | "person" | "waiting";

/**
 * The beats of the rig, in ms at Normal (SPEC §8.4 `enemyAct`: wind-up 100,
 * lunge, hit 80 plus hit-stop, return 150). The blow lands on its cue's first
 * frame, the frame its number shows (notes/motion-design.md 4.6): no strike time.
 */
export const beat = {
  windUp: 100,
  strike: 0,
  ret: 150,
  /** A walk onto the stage or off it (§8.5 `arrived` 350, `defeated` fled 350). */
  walk: 350,
  /** A killed figure: holds its hit pose, turns ink, drains into its shadow (§8.5 400). */
  inkAt: 100,
  drainAt: 140,
  gone: 400,
  /** The lamp's pool finding a figure, and leaving it. */
  lampOn: 120,
  lampOff: 160,
  /** A status stamp slams onto the figure (§8.5 `status` 180), holds, and drops toward its plate. */
  stampLand: 120,
  stampHold: 220,
  stampDrop: 120,
  /** §8.5 `hp`: a Bleeding drip 250, a heal 300; §8.5 `block`: a turn's-start drop 180. */
  drip: 250,
  heal: 300,
  /** Reduced motion: every move is a cut with this hold (§8.1). */
  reducedHold: 80,
  /** On a loss the dark begins to close (`IRIS`) as he goes down on his knee. */
  irisAt: 60,
  /** A slot sliding to its new place when the row changes. */
  slide: 350,
  /**
   * ui-v2 section 9, Augie's walk to a new spot: 200 plus 600 per half screen, at most 900, with a 3 px bob every 280;
   * the pose comes on arrival. A wave walks in at the same pace; whoever stood waiting in the dark takes the light over `brighten`.
   */
  walkBase: 200,
  walkPerHalf: 600,
  walkMax: 900,
  walkBob: 3,
  walkBobPeriod: 280,
  brighten: 120,
  /** ui-v2 section 9, the Attack: to a figure's width from the target in two quick steps, 140 (4.8), back 200. */
  approach: 140,
  back: 200,
  /** ui-v2 section 9, the cut when a beat moves the picture: dip 120, hold 60 while the people are restaged, up 120. */
  dipDown: 120,
  dipHold: 60,
  dipUp: 120,
  /** A bystander's old painting fades out over 600 as he goes on in another; one coming in fades in over 300. */
  exit: 600,
  enter: 300,
  /** A waiting figure's rim lights over 300 when its wave's tell shows (rule 179). */
  rimOn: 300,
  /** A bystander flinches 4 px over 200 when a hit lands within a figure's width. */
  flinch: 200,
  flinchPx: 4,
} as const;

/** ui-v2 section 9: how long a walk of `dx` pixels takes on a stage `width` wide. */
export function walkMs(dx: number, width: number): number {
  return Math.min(beat.walkMax, beat.walkBase + (beat.walkPerHalf * Math.abs(dx)) / Math.max(1, width / 2));
}

/**
 * The lamp's pool on the floor: every figure stands in a little light so an ink
 * figure never sits on an ink floor (packet A rule 4); the one acting gets the
 * whole lamp.
 */
const POOL_REST = 0.55;

/** How far Augie pulls back for a sweep and how far a man lunges, in px at 1440 wide. */
const PULL = 22;
/**
 * A man's blow reaches this far (today's was 90). The motion look (2026-12-07) found light's blows no bigger than before,
 * and the owner wants things that pop (BRIEF 5.10): every class reaches further, the heavy ones furthest.
 */
export const REACH = 110;
const DEG = Math.PI / 180;

/**
 * How each class moves and takes a blow (notes/motion-design.md 4.2, 4.6, 4.7), in px at 1440 wide, radians and ms:
 * its blow's reach as a share of 90 px, the knock and lean it takes, its shake in the hit pause, how long its hit
 * painting holds after the pause and how long it takes to recover, the knock a blocked hit gives it, its walk's bob,
 * the height its contact point stands at, and the stage punch its blows give.
 */
export const CLASS: Readonly<
  Record<
    Weight,
    {
      readonly reach: number;
      readonly knock: number;
      readonly lean: number;
      readonly shake: number;
      readonly every: number;
      readonly hold: number;
      readonly recover: number;
      readonly blocked: number;
      readonly bob: { readonly period: number; readonly amp: number; readonly lean: number; readonly squash: number };
      readonly high: number;
      readonly punch: number;
    }
  >
> = {
  small: { reach: 0.75, knock: 44, lean: 0, shake: 3, every: 30, hold: 140, recover: 240, blocked: 12, bob: { period: 70, amp: 3, lean: 0, squash: 0 }, high: 0.5, punch: 0 },
  medium: { reach: 1, knock: 34, lean: 6 * DEG, shake: 5, every: 30, hold: 180, recover: 340, blocked: 10, bob: { period: 260, amp: 5, lean: 2 * DEG, squash: 0 }, high: 0.62, punch: 0 },
  heavy: { reach: 1.2, knock: 18, lean: 4 * DEG, shake: 4, every: 40, hold: 200, recover: 400, blocked: 6, bob: { period: 360, amp: 4, lean: 1 * DEG, squash: 0.015 }, high: 0.7, punch: 8 },
  boss: { reach: 1.3, knock: 14, lean: 3 * DEG, shake: 4, every: 40, hold: 220, recover: 420, blocked: 5, bob: { period: 420, amp: 3, lean: 1 * DEG, squash: 0.01 }, high: 0.75, punch: 10 },
};

/**
 * How each class winds up a blow (4.6), in px at 1440 wide and radians: how far it draws back, how far it rises (up is
 * negative), how far it leans back, and its squash (a crouch is positive, a heavy figure's rise a stretch). The motion
 * look found a heavy's and a boss's wind-up read as a pause: they draw back further and never stop moving before the blow.
 */
export const COIL: Readonly<Record<Weight, { readonly pull: number; readonly lift: number; readonly lean: number; readonly squash: number }>> = {
  small: { pull: 8, lift: 0, lean: 0, squash: 0.1 },
  medium: { pull: 30, lift: 0, lean: 5 * DEG, squash: 0.06 },
  heavy: { pull: 46, lift: -14, lean: 7 * DEG, squash: -0.07 },
  boss: { pull: 50, lift: -18, lean: 8 * DEG, squash: -0.08 },
};

/**
 * What strikes a man ends this far inside his body (px at 1440 wide), at the height it comes in at: his coat, his jaw, the
 * sack on his back, and no hand or stick he holds out before him. Regression (2026-12-24): aimed at the outermost point of
 * him, whatever that was, Augie's fist stopped in the air before two men of three, a hand's width at the ragpicker.
 */
export const OVERLAP_PX = 14;
/** Of a thing in his fist so much of its length goes in with its end. */
const LAST_PART = 0.15;
/** Augie's blow comes in the last `ms` of its wind-up, and has him so far into his step as it lands (a share of the step). */
const COMES = { ms: 40, share: 0.6 } as const;
/** How far behind its nose his fist comes down on what is on the floor (`char.augie.low`), a share of his height: between his feet, on its head and shoulders. */
const FIST_DOWN = 0.22;
/** A wind-up never travels in less than this share of its class's reach, so a blow from close by still moves. */
const CLOSE_SHARE = 0.4;
/** A run shorter than this is a jump to the eye, in ms at Normal. */
const RUN_SEEN = 150;
/**
 * A blow carries its figure up to this many times its class's reach from where it stands, in the wind-up's travel; one
 * that has further to go steps out of the row first (theme/weight.ts `STEP_OUT`) and lunges its class's reach from there.
 */
const SLACK = 1.25;

/**
 * A figure walking out of the row, home to it, along it to close a gap, or in from where its wave waited goes in strides
 * (motion.ts `strides`), off the floor mid-stride and landing with a squash. The owner, 2026-12-07 (BRIEF 5.16): "the
 * same for attacking". The join's look (defect 1) saw a striker glide home 300 to 520 px at an even pace with a 4 px bob,
 * which read as a figure sliding backwards. `ms` is a stride's length walking, `bob` its lift by class (px at 1440 wide;
 * lively half as high again), `squash` its landing.
 */
export const STRIDE = { ms: 150, bob: { small: 5, medium: 9, heavy: 8, boss: 7 } as Readonly<Record<Weight, number>>, squash: 0.025 } as const;

/**
 * The owner, 2026-12-07 (BRIEF 5.16): "and the same for attacking". Augie's dash to the enemy his Attack is aimed at
 * runs at most `pace` px a ms (at 1440 wide), in strides of about `stride` ms, and ends in a wind-up of 70 to 120 ms: the
 * store times his play by it (`dash`). The join's look (defect 2) saw him cross 902 px of the wine cellar in 150 ms, 238
 * px in one frame; a near dash (336 px in about 110 ms) read well.
 */
export const DASH = { pace: 3, stride: 100 } as const;
/** In the diving dress he wades: at this share of his pace, each stride that much longer. */
const WADES = 0.5;
const paceOf = (a: Rig): number => (a.weight === "heavy" ? WADES : 1);

/** Augie's wind-up after his dash: two fifths of the time to his blow, 70 to 120 ms. */
function dashWind(total: number): number {
  return Math.max(70, Math.min(120, total * 0.4));
}

/** How long before his blow Augie's arm begins to go back for it, while he still runs. */
const COCKS = 230;

/** How long he needs to run `px` (at 1440 wide) to a man and wind up there, in ms at Normal: `go` for the run, the rest for the wind-up (`dashWind`). */
function dashMs(px: number, pace = 1): number {
  const go = px / (DASH.pace * pace);
  return Math.ceil(go + 70 <= 175 ? go + 70 : go / 0.6 <= 300 ? go / 0.6 : go + 120);
}

/**
 * Between two blows of his, in ms at Normal: with no more than `quick` he is under way from the one to the other all the time;
 * with more he stands by the man he has hit until it is time for the next, and with more than `stays` from when he is done with
 * that one he goes home first, where he can be there before he sets out again (`staysFor`): he is not left standing among them. Two men closer than `near` px (at 1440 wide) he strikes from
 * one place.
 */
const BETWEEN = { quick: 420, stays: 300, near: 40 } as const;
/** So long before he sets out for a blow it is settled, in ms. */
const SETS_OUT = 60;
/** A man who stands so many px (at 1440 wide) from where he was when Augie set out for him is gone after. */
const MOVED = 30;
/** He is off to the next man after no more than this share of the time to the blow on him, stop or no stop. */
const LEAVES = 0.35;
/** The last of it, up to 90 ms, he draws back for the blow; a way of `LONG` px (at 1440 wide) and more, past a man, takes as long as a run is seen. */
const DRAWS = 0.35;
const LONG = 300;
/** So fast he runs where time is short, in px a ms at 1440 wide, after so many ms to get going; a blow he cannot come to so is not his. */
const SPRINT = 5;
const STARTS = 40;
/** So fast he makes way home where a foe is about to strike him. */
const HURRY = 4;

/**
 * Between two blows of his on one man, in ms: he goes `into` the second at the end of it and draws `back` so many px
 * (at 1440 wide) and leans away before; with less than `least` between them his fists only change.
 */
const AGAIN = { least: 70, into: 45, back: 20, lean: 4 * DEG } as const;

/** Augie's step into a blow follows a man who gives under it, up to so many times its own length, and one it fells further; and how far one gives who stays up, in his heights. */
const FOLLOWS = { gives: 3, falls: 5.5 } as const;
const GIVES_WAY = 0.24;
/** So much longer he is drawn along a blow as it lands, and the one struck so much shorter. */
const STRETCH = 0.06;

/** What Augie strikes with bare-handed: one fist, then the other (actors.ts `OTHER`). */
const FISTS: ReadonlySet<string> = new Set(["boot", "other"]);

/**
 * How long a waiting figure of a wave that has come in may stand before an arrival takes its place (ms at Normal): its
 * wave's arrivals come in one by one, 350 ms each (shared/timeline/durations.ts `arrived`), at most eight.
 */
const WAVE_HOLD = 3200;

/** A slot's target moving less than this (px at 1440 wide) is a re-layout's hair, not a new place to slide to. */
const HAIR_PX = 3;
/** A raise painting shows at most this long before its blow (the motion look: Hale held his raised gavel 600 ms). */
export const RAISE_MS = 300;
/**
 * A victim holds its hurt painting through to the next blow on it when that lands this soon after its painting would cut
 * back (motion look, defect 9: Augie cut between his hurt and idle paintings between the cellar's rats' bites). 320 until
 * enemies stepped out of the row to strike: each step out spaces the bites of a row further apart (the cellar's 730 to 860
 * ms), so a flurry is held through as before.
 */
export const HOLD_GAP = 700;
/** A wince before the figure's own raise returns to rest only when it would stand there this long (ms) first. */
const REST_MIN = 100;
/** How one wakes on his feet: how far he is sunk as his eyes open and how far past his height he comes, in `up` ms; how bright he is then, and how long the light takes to go. */
const WAKES = { slump: 0.045, past: -0.02, up: 160, settles: 260, lit: 1.35, dims: 900 } as const;
/** A wince that goes on into a raise shows its hurt painting at least this long (ms). */
const WINCE_MIN = 60;

/**
 * Who paints the attack as a raise, the weapon still up (4.6): it shows from the wind-up, and the contact is a chop.
 * Act 2's Mayor Hale raises his gavel (the hale kind went with Act 3's old boss, Her Mark 4c). Ashworth's Reflection, as
 * Hale's Shadow was, reaches out: it blows as the Ragman does.
 */
const RAISES: ReadonlySet<string> = new Set(["yard_bull", "flatfoot", "benny", "benny_lusk", "picket_captain", "sandhog", "bootlegger", "mayor_hale"]);
/**
 * A boss whose two attack paintings are two blows, not the two hits of one (Her Mark 4c, C10): Ashworth, painted as an
 * elite with a reciting second attack, takes them by turns from blow to blow as he did, his Reflection with him. By the
 * art the figure is drawn as.
 */
const BLOW_BY_BLOW: ReadonlySet<string> = new Set(["ashworth"]);

/** Who carries a long rigid prop (a pole, a pick, a staff): no coat hem lags on them (4.3). */
const RIGID: ReadonlySet<string> = new Set(["lamplighter", "ragpicker", "ragman", "dunne", "sandhog", "yard_bull", "benny", "benny_lusk", "flatfoot", "professor", "deep_shift"]);

/** How a blow is thrown (4.6), from the intent's `how` and the attacker's class; Augie's Attack at every enemy sweeps. */
export type Throw = "blow" | "raise" | "shot" | "throw" | "bite" | "sweep";

/** How far outside the picture's edge Augie waits before he comes into a case, as a share of his height: none of him is seen, and he is there with his first step. */
const OUTSIDE = 0.35;

/** How a figure gets from one place to another in `steps` strides: one who glides, in none; one who hauls himself, in as many pulls. */
const gaitOf = (r: Rig, steps: number): Ease => {
  const goes = mannerOf(r.id)?.goes;
  return goes === "glides" ? ease.inOut : goes === "hauls" ? pulls(steps) : strides(steps);
};

/** How long one pull takes of one who hauls himself in along the floor (`pulls`), in ms at Normal. */
const PULL_MS = 270;

/** A blow struck hand to hand: its figure goes to its victim. A shot, a thrown bottle and a call stay where they stand. */
function melee(t: Throw | null): boolean {
  return t === "blow" || t === "raise" || t === "bite";
}

/** The stage punch shakes and settles over this long (4.9; long enough to see at 30 frames a second). */
const PUNCH_MS = 260;
/** Going down to the floor, and getting up off it (ms at Normal), and how dark one lying there is drawn. */
const LIE_MS = 340;
const STAND_MS = 620;
/** One who goes down through the floor, and comes up through it again (manner.ts `sinks`). */
const SINK_MS = 1300;
const LYING_VALUE = 0.55;
/** How dark one out of the light is drawn, and how long the light takes going from one man to the next (ms at Normal). */
const DARK_VALUE = 0.16;
const BEAM_MS = 420;

/** The last man of a fight lies where he fell as the case closes over him: the light goes off him in this, and he is there till the page is gone. */
const LIGHT_OFF = 300;
/** How long the painting of a man beaten takes to come over him who went down to it by his joints. */
const LIES_DOWN = 220;
const CLOSED_VALUE = 0.3;
/** How dark those stand whom he leaves standing as the case closes: seen by the light from the door. */
const LEFT_VALUE = 0.55;
/** A way out of the room (scene.ts `DoneTo`): how long he takes through it, how much smaller he is by then, how far past its sill (of his height), and his steps on the other side: when, from the stamp on, and how much less each is heard, in dB. */
const OUT = { ms: 340, small: 0.84, past: 0.05, on: [340, 450, 560], less: 3 } as const;
/**
 * While a fight goes on its beaten lie where they fell, this dark, behind whoever stands: so many at once, and then the one
 * who has lain longest is gone, in `fades`. Regression (2026-12-24): a man was gone a second after he fell, and
 * another of his trade stood in his place with all his health.
 */
const FALLEN = { value: 0.42, most: 4, fades: 400 } as const;
/** Whoever gives up at what was laid before him bows his head this long before he goes down; a boss has the time of his reeling for it. */
const GIVES_UP_MS = 420;
/** What a train that is stopped does to all aboard, who go on the way it was going (to the left, where the engine is): how far the car and its people are thrown and how far they lean, and how long each part of it takes, px and ms. */
const LURCH = { car: 26, px: 34, lean: 7 * DEG, on: 110, stays: 90, back: 200 } as const;
/** A boss with a painting of it goes down into it over this long. */
const BOSS_FALL = 240;
/** How fast a boss comes at his man out of his wind-up, px a ms at 1440 wide. */
const RUSHES = 1.2;
/** How long Augie stands over a boss once he lies, and how long his fist takes to come back to him as the man goes down. */
const STANDS_OVER = 400;
const FIST_BACK = 240;
/**
 * A figure falls into a painting of its fall (a `defeat`; Augie's stagger as a loss ends) over this long: the new painting
 * starts where the one before had its head and comes down faster and faster, landing with dust (art top-up 4).
 */
export const FALL_MS = KNEE_MS;
/**
 * One who falls and is not the last lies there in his colours this long, then the light goes off him in `FALLEN_DRAIN`, on
 * under whatever comes next (durations.ts `defeated`); then those who stand close up beside him.
 */
const FALLEN_HOLD = 470;
/**
 * A shot, in ms: the gun comes `level` and is held `still` (weight.ts `HARD_LEAD` in all), then its `star`, which `lights`
 * the room so much, and its `streak`; the lamp takes `dims` to come back, the smoke stands `smoke`, and the gun `sinks`.
 * Who takes it is thrown so much further than by a fist.
 */
const SHOT = { level: 160, still: 80, star: 50, lights: 0.7, streak: 34, dims: 400, smoke: 600, sinks: 300, throws: 1.4 } as const;
/** How long a lit stick flies. */
const LOB = 190;
/** What breaks on a man is seen to meet him for `meets` ms, and its pieces are down and gone after `falls`. */
const BREAKS = { meets: 45, falls: 560 } as const;
/** Whose painted shot has its fire in it already: he comes into it as the gun speaks, and not before. */
const ALIGHT: ReadonlySet<string> = new Set(["torpedo"]);
const FALLEN_DRAIN = 240;
/**
 * One who comes in from up on something (a window, a ship's rail; `up` of the picture's height over the fight line and more,
 * where content does not say): he is on the `sill` that long at `size` of his height, falls in `ms`, up to `over` of the picture's
 * width toward his place, and walks on after `lands`. Nobody walks on air.
 */
const DROP = { up: 0.22, size: 0.8, over: 0.05, sill: 90, ms: 150, lands: 50 } as const;
/** One struck as he comes in has stood in his place for `stands` by then, and takes `least` for his way in all the same. */
const LANDED = { stands: 60, least: 150 } as const;
/** One who comes from a door or from far back in the room shows in this, still dark. */
const OUT_OF_THE_DARK = 80;
/** One who runs out of the fight: how long he takes to turn round (rig.ts), his pace (px a ms at 1440 wide), how far a step of his takes him and how high he comes off the floor in it (shares of his height). */
const RUNS = { turns: TURNS, pace: 1.35, step: 0.5, bob: 0.03 } as const;
/** One who is paint, beaten: how soon he begins to run off his picture, and how long he takes. */
const RUN = { from: 300, ms: 950 } as const;
/** How long Augie settles on in a card's painting after its first beat: past the end of most plays, which cut it short. */
const SETTLE_MS = 700;
/** A symbol comes home at a door: his shoulder is into it over `in` before it lands, stays, and he stands again over `out`. */
const WORK = { in: 60, stays: 110, out: 140 } as const;
/** So soon before a blow of his he does no work of a step's, in ms: his fist is what they get. */
const BLOW_FOLLOWS = 500;
/**
 * How whoever a step is done to gives way as each symbol comes home in it: back from him by `px` (at 1440 wide) with a
 * `lean` (radians), `least` of it at the step's first symbol and all of it from the `full`th on. He keeps `keeps` of the
 * ground he gave until no other comes for `holds`, and takes it back over `back`. Those behind the nearest give `others` of
 * it. Under the stamp they give `stamp` times that, and everybody else on their side `others`.
 */
const GIVES = { px: 24, lean: 0.12, least: 0.4, full: 5, in: 60, keeps: 0.6, settles: 160, holds: 200, back: 340, others: 0.55, stamp: 1.4 } as const;
/**
 * A change of painting after a blow (into a recover painting, back to rest) is blended this many ms for each px its head
 * travels, so with the blend's ease (slow at both ends, 1.5 times its mean speed at most) the painting moves the head at
 * most about 4 px in a 60 Hz frame, and the knock's recovery under it a little more: the owner, 2026-12-07 (BRIEF 5.16),
 * and the stage's task, "the head never jumps more than a few pixels in a frame". Never under 120 ms or over 480 (a gap
 * over 80 px moves faster). Without the heads' places, 180 ms.
 */
export const BLEND = { perPx: 6, min: 120, max: 480, unknown: 180 } as const;
/** A recover painting (art top-up 5) shows as painted this long between coming in from the hit and going back to rest. */
export const RECOVER_HOLD = 60;
/** One reaching for a card of yours holds his hand out this long: until the card is in it. */
const REACH_HOLD = 520;

export type Shake = { readonly t0: number; readonly ms: number; readonly amp: number; readonly every?: number };
export type Walk = { readonly t0: number; readonly t1: number; readonly period: number; readonly amp: number; readonly squash?: number; /** He runs. */ readonly runs?: true };

/** An enemy's wind-up: from when, to the blow, the earliest its raise painting may show (its act's start, or the end of a reaction), and the pose the blow will land in; whom it is for, how long it takes, and whether the act strikes anybody at all; and from when he comes at him in that pose. */
export type Coil = { readonly from: number; readonly comes?: number; readonly blow: number; readonly raise: number; readonly pose: string; readonly on: Who; readonly lead: number; readonly reaches: boolean };

export type Rig = {
  readonly who: Who;
  readonly kind: FigureKind;
  /** The catalog id: "augie", an enemy id, or a person id. */
  id: string;
  role: string;
  /** The pose it stands in at rest: Augie's step's pose (encounter v2 2.6), "seated" or "asleep" for one painted waiting so, "idle" for everyone else. */
  rest: string;
  /** A waiting figure's wave. */
  wave: number | null;
  /** Which coat he has on (coats.ts), 0 as he is painted. */
  coat: number;
  /** The opening a figure is seen through (a way's, the cab's window), on the canvas: it is drawn clipped to it; null for none. */
  clip: readonly { readonly x: number; readonly y: number }[] | null;
  /** The foot of the pole a figure stands on top of, on the canvas (scene.ts `StagePerson.pole`); null for none. */
  pole: NonNullable<StagePerson["pole"]> | null;
  /** Asleep on his feet: who he stands there as once he is woken (scene.ts `StagePerson.asleep`); null for one awake. */
  asleep: string | null;
  /** He has a seat, and stays in it. */
  sits: boolean;
  /** Where the face of a figure seen from the chest up through an opening shows, on the canvas; null otherwise. */
  face: { readonly x: number; readonly y: number } | null;
  /** +1 faces right (Augie), -1 faces left (enemies): the way toward the other side. */
  readonly side: 1 | -1;
  /** Its weight class (shared/theme/weight.ts): how it breathes, winds up, reaches and takes a blow. */
  weight: Weight;
  /** Its own breath's rate and phase, from who it is, so a row never breathes in step. */
  seed: IdleSeed;
  /** It carries a long rigid prop: its coat's hem never lags. */
  rigid: boolean;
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
  /** Positive squashes (shorter, wider), negative stretches. */
  readonly squash: Channel;
  /** Radians, positive leans toward the other side; drawn as a skew about the feet, so props stay straight. */
  readonly tilt: Channel;
  /** Radians, positive turns toward the other side: a small figure's tumble in the air. */
  readonly spin: Channel;
  /** The chest's rise and the head's nod beyond the breath, as shares of the height (a read, a talk). */
  readonly rise: Channel;
  readonly nod: Channel;
  /** How deep he crouches, 0 to 1 (body.ts `crouching`). */
  readonly crouch: Channel;
  readonly pose: Steps<string>;
  /** Solid ink: arriving out of the dark, killed, or leaving into it. */
  readonly ink: Steps<boolean>;
  /** 0 to 1: how much of a killed figure has drained into the floor, from the top. */
  readonly drain: Channel;
  /** The lamp's pool on the floor under it, 0 to 1. */
  readonly pool: Channel;
  /** Pixels added to its feet's y: a walk from a raised spot comes down to the floor as it goes. */
  readonly dy: Channel;
  /** A multiplier on its size: a walk from a raised spot grows as it comes forward. */
  readonly grow: Channel;
  /** Its value, 1 as painted: a bystander a little darker, a waiting figure a fifth, a wave brightening as it walks in. */
  readonly value: Channel;
  /** Out of the light (scene.ts `dark`), which its value is drawn by. */
  dark: boolean;
  /** A waiting figure's rim, 0 unlit to 1 lit (rule 179's tell). */
  readonly rim: Channel;
  /** How much of it shows: a bystander fades in and out of the picture. */
  readonly alpha: Channel;
  /** 0 on his feet, 1 flat on the floor: one beaten who will get up again (core engine/down.ts). */
  readonly lie: Channel;
  shake: Shake | null;
  /** The paper flash's window (§8.1: 48 ms, at most 3 a second). */
  flash: { readonly t0: number; readonly t1: number } | null;
  walk: Walk | null;
  /** When it leaves the stage (killed or fled), or null while it stays. */
  leaveAt: number | null;
  /** Beaten, he lies where he fell for as long as the fight stays in this place: from when nothing of him moves and nobody waits for him. Null for whoever does not. */
  lain: number | null;
  /** Whom he makes room for with that, and since when he had lain there: he stays if that one does not come after all. */
  room: { readonly to: Who; readonly lain: number } | null;
  /** When he turned to run out of the fight, or null. */
  flees: number | null;
  /** When he last turned round in it, away from whom he faces or back, or null while he has not. */
  about: { readonly t0: number; readonly away: boolean } | null;
  /** What was laid before him has beaten him, and not a blow. */
  gaveUp: boolean;
  /** The way he came in by, where it is a place in the room he can run back to. */
  way: Mark | null;
  /** Hits thrown in this act, so a boss alternates its two attack frames. */
  hits: number;
  /**
   * Blows thrown in this fight, so a figure with two attack paintings that is no boss (Ashworth) takes them by turns, and
   * Augie his two fists.
   */
  blows: number;
  /** Hits it has taken in this fight. */
  taken: number;
  /**
   * How far it went toward its victim before its blow, 0 when it struck from where it stood: Augie toward the enemy his
   * Attack is aimed at (ui-v2 section 9), an enemy out of the row toward Augie.
   */
  approach: number;
  /** How this act's blows are thrown, set as its act starts; null outside an attack. */
  throws: Throw | null;
  /** The blows its act's intent still has to throw: before the last, its victim holds its knock and painting (4.6). */
  strikes: number;
  /** Augie's Attack at every enemy: he swept once and stays forward for the rest of its hits. */
  swept: boolean;
  /** The blows landed on it in a row (4.6): the knock builds 1, 1.5, 2 times while one attacker keeps hitting. */
  chain: { readonly by: Who | null; readonly n: number; readonly until: number };
  /** The last hit it took, so a killing `hp` that follows can make it a kill's. */
  took: { readonly t: number; readonly amount: number; readonly absorbed: number; readonly by: Who | null; readonly hs: number; /** It was known to fell him as it landed, and he took it so. */ readonly fells: boolean } | null;
  /**
   * Its act's wind-up still to come. A reaction before the blow (a Bleeding tick at the act's start, a status, a trigger)
   * plays first and the wind-up is laid again after it, so neither erases the other.
   */
  coil: Coil | null;
  /** Augie's arm drawn back for his blow in `pose`: from when, to the blow. */
  arm: { readonly from: number; readonly blow: number; readonly pose: string } | null;
  /** What Augie strikes with in this play (things.ts), from when, until when; one that `breaks` is gone at once and the others are put away. */
  holds: { readonly thing: ThingId; readonly from: number; readonly until: number; readonly breaks: boolean } | null;
  /** What Augie does as the card is played (gestures.ts), and how much of it his joints do. */
  gesture: Gesture | null;
  readonly bend: Channel;
  /** When the stage first drew it, on the client's clock (app.ts): its breath starts from there, so a room starts out of step. */
  born: number;
  /**
   * When it gets home from a blow struck out of the row (stage time), -Infinity when it is not on its way: until then it
   * is drawn in front of those standing on its line and behind the one acting (actors.ts `depthOf`).
   */
  homing: number;
  /** When one coming in has his foot in the row. */
  standsAt: number;
  /** A fall into the painting cut to at `t0` (a `defeat`, a loss's stagger), coming down from the painting before: or null. */
  fall: { readonly t0: number; readonly ms: number } | null;
};

/** What a room struck with goes back, or lies and is gone, in this long, ms at Normal. */
const ROOM_GOES = 420;

/** The dark at a lost fight's end: how long it takes to close to `hat` px round his hat (at 1440 wide), how long it holds there, and how long it takes to shut. */
export const IRIS = { closes: 900, holds: 500, shuts: 240, hat: 90 } as const;

/** Transient marks the stage draws over the figures, as data. */
export type Fx =
  | { readonly kind: "smear"; readonly who: Who; readonly t0: number; readonly t1: number }
  | { readonly kind: "stamp"; readonly who: Who; readonly glyph: StatusId; readonly t0: number; readonly t1: number }
  | { readonly kind: "drip"; readonly who: Who; readonly t0: number; readonly t1: number }
  | { readonly kind: "iris"; readonly who: Who; readonly t0: number; readonly t1: number; /** With motion off the dark does not travel: it is there round his hat, and then it is shut. */ readonly cuts: boolean }
  /**
   * Where a blow lands (4.9): a paper starburst in ink at the victim's front, `high` of its height up, `size` its radius
   * at 1440 wide; a kill's throws ink flecks. `toward` is the way the blow travels on screen.
   */
  | { readonly kind: "impact"; readonly who: Who; readonly t0: number; readonly t1: number; readonly high: number; readonly size: number; readonly kill: boolean; readonly toward: 1 | -1; readonly by?: Who; /** What struck was taken to the man's own body: the mark is where it ends. */ aimed?: true }
  /**
   * A blow Block stopped: a paper arc at the contact point. A mark `by` a striker in its contact painting stands where that
   * painting's weapon ends (art top-up 4), not at the victim's front.
   */
  | { readonly kind: "guard"; readonly who: Who; readonly t0: number; readonly t1: number; readonly high: number; readonly toward: 1 | -1; readonly by?: Who; aimed?: true }
  /** The lamp dips: the whole picture is `dark` for as long as it `holds`, and comes back by `t1`. */
  | { readonly kind: "veil"; readonly who: Who; readonly t0: number; readonly t1: number; readonly holds: number; readonly dark: number }
  /** A shot lights the room and everybody in it, `by` so much over what the lamp gives. */
  | { readonly kind: "glare"; readonly who: Who; readonly t0: number; readonly t1: number; readonly by: number }
  /** A shot: a star at the gun's mouth, and the smoke that stands there after it. */
  | { readonly kind: "muzzle" | "smoke"; readonly who: Who; readonly t0: number; readonly t1: number }
  /** A thrown bottle in flight from `who` to `to`, or a lit stick of its own `colour`; a shot's streak the same way. */
  | { readonly kind: "bottle"; readonly who: Who; readonly to: Who; readonly t0: number; readonly t1: number; readonly colour?: number }
  /** A stick of powder goes off on him. */
  | { readonly kind: "blast"; readonly who: Who; readonly t0: number; readonly t1: number }
  | { readonly kind: "tracer"; readonly who: Who; readonly to: Who; readonly t0: number; readonly t1: number }
  /** What he struck with goes to pieces where it met the man, in its own `colours`. */
  | { readonly kind: "shards"; readonly who: Who; readonly t0: number; readonly t1: number; readonly toward: 1 | -1; readonly colours: readonly number[] }
  /** Dust at the feet: a landing, a footfall, a fall, the floor under a heavy blow. */
  /** A thing the plate paints answers a hand or an eye laid on it at `at`: `size` 1 for a step's last symbol. */
  | { readonly kind: "answer"; readonly who: Who; readonly at: { readonly x: number; readonly y: number }; readonly hand: boolean; readonly t0: number; readonly t1: number; readonly size: number }
  | { readonly kind: "dust"; readonly who: Who; readonly t0: number; readonly t1: number; readonly size: number }
  /** What a room strikes `who` with (room-blow.ts): on its way from `t0`, there at `lands` with so many `points`, still on him for `holds`, gone at `t1`. */
  | { readonly kind: "room"; readonly who: Who; readonly by: RoomStrikes; readonly t0: number; readonly lands: number; readonly holds: number; readonly t1: number; readonly points: number };

/** A blow of Augie's still to come in the replay, when it lands in stage time and on whom (driver.ts). */
export type Coming = {
  readonly t: number;
  readonly on: number;
  /** A Habit's or a keepsake's, on top of what the card does or with no card played. */
  readonly extra?: boolean;
  /** It ends the fight, or a boss: his fist lands it, however far he has to come. */
  readonly fells?: boolean;
  /** What he strikes it with, where he does not hold it yet: a card's that has waited for an answer or for its turn. */
  readonly thing?: ThingId | null;
};

/** What the director needs to know about the game, read through the store. */
export type DirectorEnv = {
  /** The pose a played card shows (SPEC §8.2). */
  playPose(card: number): AugiePose;
  /**
   * The enemy's shown intent as its act starts, when it is an attack: how the hit is done (its `how`) and how many hits;
   * null when it is no attack or unknown.
   */
  attackOf(uid: number): { readonly how: HowDone | null; readonly hits: number } | null;
  /** How the enemy's kind hits when it has one way (every attack of its pattern's), else null: for an act with no shown intent. */
  howOf?(uid: number): HowDone | null;
  /** The enemy the play of `card` now replaying is aimed at, or null (a card that reaches every enemy, or none). */
  playTarget(card: number): number | null;
  /** Whether Augie's pose has its own art, so a stand-in's code tilt is not needed. */
  hasArt(pose: AugiePose): boolean;
  /**
   * How far a figure's painting in `pose` reaches from its feet toward the other side, in px as drawn (actors.ts
   * `front`), or null until loaded; without it a blow's contact is reckoned from the figures' heights. `at`: how far his
   * body itself does, so high above his feet.
   */
  front?(who: Who, pose: string, at?: number): number | null;
  /** How high above its feet that furthest point stands, in px as drawn (actors.ts `endUp`): a lean carries it over. */
  endUp?(who: Who, pose: string): number | null;
  /** Where what a figure strikes with in `pose` ends, from its feet, in px as drawn (actors.ts `strikes`), or null until loaded. */
  strikes?(who: Who, pose: string, thing: ThingId | null): { readonly x: number; readonly up: number } | null;
  /** How far a figure's painting in `pose` reaches behind its feet, in px as drawn (actors.ts `back`), or null until loaded; between two heights above them, no more of it than that. */
  back?(who: Who, pose: string, from?: number, to?: number): number | null;
  /**
   * Whether a figure has its own painting of `pose` ready to draw: one art top-up 4 added (a `contact` frame, Augie's
   * `guard` and `stagger`, a `defeat` fall, a second attack, `attack2`). Without one, or without this, it moves as before.
   */
  painted?(who: Who, pose: string): boolean;
  /** Whether a figure does `pose` by the joints of the body it stands in, having no painting of it (body.ts `Act`). */
  jointed?(who: Who, pose: string): boolean;
  /**
   * Where the top of a figure's head stands in `pose`, from its feet, in px as drawn at rest (actors.ts `headIn`), or null
   * until loaded: a change of painting after a blow is blended for as long as its head has to travel (`blendMs`).
   */
  head?(who: Who, pose: string): { readonly x: number; readonly up: number } | null;
  /** Whether the play of `card` is a Block card (no Attack; Block is its first effect): Augie puts his guard up. */
  guards?(card: number): boolean;
  /** What the painting of `card` strikes with, or null for his fists. */
  strikesWith?(card: number): ThingId | null;
  /** What he does as `card` is played, where it is more than its pose (gestures.ts). */
  gesture?(card: number): Gesture | null;
};

/** How long a pole takes to go over with whoever is on it and to come back, ms. */
const SHAKES = { over: 170, back: 260 } as const;

/** The key a person's old painting fades out under when a beat repaints them (`Director.repaint`). */
function paintedOut(who: Who, id: string): Who {
  return `${who}~${id}` as Who;
}

/** The key whose figure a fading old painting was (`paintedOut`), or null for any other figure. */
export function repaintedFrom(who: Who): Who | null {
  if (typeof who !== "string") return null;
  const at = who.indexOf("~");
  return at < 0 ? null : (who.slice(0, at) as Who);
}

function newRig(who: Who, side: 1 | -1, kind: FigureKind = "fighter"): Rig {
  return {
    who,
    kind,
    id: "",
    role: "",
    rest: "idle",
    wave: null,
    clip: null,
    pole: null,
    asleep: null,
    sits: false,
    face: null,
    side,
    weight: "medium",
    seed: idleSeed(who, 0, "medium"),
    rigid: false,
    height: 100,
    feetY: 0,
    slot: new Channel(0),
    lunge: new Channel(0),
    knock: new Channel(0),
    lift: new Channel(0),
    squash: new Channel(0),
    tilt: new Channel(0),
    spin: new Channel(0),
    rise: new Channel(0),
    nod: new Channel(0),
    crouch: new Channel(0),
    pose: new Steps<string>("idle"),
    ink: new Steps(false),
    drain: new Channel(0),
    pool: new Channel(0),
    dy: new Channel(0),
    grow: new Channel(1),
    value: new Channel(1),
    dark: false,
    rim: new Channel(0),
    alpha: new Channel(1),
    lie: new Channel(0),
    shake: null,
    flash: null,
    walk: null,
    leaveAt: null,
    lain: null,
    room: null,
    coat: 0,
    flees: null,
    about: null,
    gaveUp: false,
    way: null,
    hits: 0,
    blows: 0,
    taken: 0,
    approach: 0,
    throws: null,
    strikes: 0,
    swept: false,
    chain: { by: null, n: 0, until: Number.NEGATIVE_INFINITY },
    took: null,
    coil: null,
    arm: null,
    holds: null,
    gesture: null,
    bend: new Channel(0),
    born: Number.NaN,
    fall: null,
    homing: Number.NEGATIVE_INFINITY,
    standsAt: Number.NEGATIVE_INFINITY,
  };
}

/** Names the `n`th rig placed: its id and role, and from them its class, its own breath and whether it carries a rigid prop. */
function nameRig(r: Rig, id: string, role: string, n: number): void {
  r.id = id;
  r.role = role;
  r.weight = weightOf(id, role);
  r.seed = idleSeed(r.who, n, r.weight);
  r.rigid = RIGID.has(firstOf(id) ?? id);
}

/** A shake that starts at its full size and settles: two swings, dying away, over u from 0 to 1. */
function shook(u: number): number {
  return (1 - u) ** 2 * Math.cos(u * Math.PI * 4);
}

/** Every channel a move runs on, for pruning, stillness and a snap. */
function moves(r: Rig): readonly Channel[] {
  return [r.lunge, r.knock, r.lift, r.squash, r.crouch, r.tilt, r.spin, r.rise, r.nod, r.bend];
}

/** Whether he is on his feet and in the picture still. */
const stands = (r: Rig): boolean => r.leaveAt === null && r.lie.final() === 0;

/** The pose a figure shows when a hit gets through: Augie's hurt, an enemy's hit. */
function hurtPose(r: Rig): string {
  return r.who === "augie" ? "hurt" : "hit";
}

/**
 * A figure's own share of a move, 0.9 to 1.1 by who it is (one per `salt`): two Goons never lunge the same 95 px and
 * four rats never bite with one hop (motion look, defect 9).
 */
export function own(r: Pick<Rig, "who">, salt: number): number {
  return 0.9 + 0.2 * hash01(r.who, salt);
}

export class Director {
  readonly rigs = new Map<Who, Rig>();
  fx: Fx[] = [];
  private readonly env: DirectorEnv;
  private width = 1440;
  private height = 0;
  /** Arrivals whose cue landed before the scene placed the enemy (the cue runs before React renders). */
  private readonly arrivals = new Map<number, { readonly t: number; readonly from: Mark | null; readonly by: number | null }>();
  /** Who holds the lamp: Augie on his turn, each enemy in its act, nobody while the Scene acts. */
  private lamp: Who | null = "augie";
  private readonly flashes: number[] = [];
  /** A snap landed since the scene was last placed, so the next placement lands without sliding. */
  private snapped = false;
  /** The painting of the work at Augie's step, and when the symbols on their way there come home (`work`). */
  private works = "idle";
  /** He has set out for the way out his step is done to, or stands at it. */
  private atWay = false;
  /** Where he will stand, while he is still outside the picture on his way in; null once he has set out. */
  private awaited: number | null = null;
  private homes: number[] = [];
  /** How many symbols the step has with the last that came home, and whom or what it is done to. */
  private worked = 0;
  private to: DoneTo | null = null;
  /** He has yet to set out for the way out the symbols on their way take him to. */
  private sets = false;
  /** He has gone out by the case's way out: the room is empty of him until the next one. */
  private gone = false;
  /** His steps on his way out not heard yet: when, and how much less than a step of his is. */
  private heels: { readonly at: number; readonly less: number }[] = [];
  /** Whether the stamp now falling closes the case, and who goes off before it does (driver.ts). */
  closes: { readonly how: "won" | "lost"; readonly goes: ReadonlySet<number> } | null = null;
  /** Whether a scene has been placed: figures in the first stand there, later ones come in. */
  private placedOnce = false;
  private picture = { x: 0, y: 0, w: 1440, h: 810 };
  /** The picture the last scene stood on: a beat that names it again cuts to nothing. */
  private placeNow: { readonly plate: string; readonly mirror: boolean } = { plate: "", mirror: false };
  private caseNow = "";
  /** Who lay beaten when he went back (`anew`): whoever had fallen by then lies there again. */
  private layThere: Rig[] = [];
  /** A step of this turn was taken back (`stepsBack`), and no scene has been laid out since. */
  private tookBack = false;
  /** Waves that have come in (`waveIn`): their waiting figures are the enemies now. */
  private readonly cameIn = new Set<number>();
  /**
   * Where the arrivals of the wave now coming in start from, in order (`waveIn`); empty for the right edge. `height` is
   * the waiting figure's own as it stood there; a way in's spot gives only its perspective's `scale`.
   */
  private entries: (Stand & { readonly height: number | null; readonly key?: Who })[] = [];
  /** The cut under way when a beat moves the picture (ui-v2 section 9), or null. */
  cut: { readonly t0: number; readonly swapAt: number; readonly t1: number } | null = null;
  reduced = false;
  /** Light unless the player chose lively (rig.ts `MotionLevel`; off is `reduced`). The owner, 2026-12-07, BRIEF 5.16. */
  level: "light" | "lively" = "light";
  /** The stage punches under way (notes/motion-design.md 4.9): the picture shakes `dx` px toward a blow and `dy` down, and settles. */
  private punches: { readonly t0: number; readonly dx: number; readonly dy: number }[] = [];
  /** The hit pauses under way: at lively the room's idles hold through them (4.7). */
  private pauses: { readonly t0: number; readonly t1: number }[] = [];
  /** How many figures it has placed: each takes the next breath (rig.ts `idleSeed`). */
  private named = 0;
  /**
   * When the act or the play about to start lands its first blow (stage/driver.ts reads it off the timeline), or null
   * for its class's lead.
   */
  blowAt: number | null = null;
  /** The enemy the play about to start strikes first (stage/driver.ts reads it off the timeline), or null. */
  blowOn: number | null = null;
  /** The points of that first blow, or null for none. */
  blowPoints: number | null = null;
  /** Augie's next blow in this replay after his about to land, with no blow at him before it (stage/driver.ts), or null: he goes on to that man. */
  nextBlow: Coming | null = null;
  /** When the next blow at Augie lands, in stage time, or null for none in this replay (stage/driver.ts): he is home by then. */
  homeBy: number | null = null;
  private coming: Coming | null = null;
  /** The blow he is on his way to or drawn back for: when it lands, and from when on he moves for it. */
  private laid: { readonly t: number; readonly from: number; readonly on: number | null } | null = null;
  /** From when on he stands by the man he struck, waiting for his next blow; null when he does not. */
  private waits: number | null = null;
  /** A card of his still asks something: he stands ready with what he holds until it is answered (`playEnd`). */
  asks = false;
  /** How many enemies walk in after the wave about to come in, in this replay (stage/driver.ts), or null for unknown. */
  arriving: number | null = null;
  /** What the room strikes with by the move it shows (scene.ts `strikes`). */
  private room: RoomStrikes | null = null;
  /** Whom the room's act about to start hurts by itself, when each blow lands in stage time and how many points it is for (stage/driver.ts). */
  roomHits: readonly { readonly on: Who; readonly t: number; readonly points: number }[] = [];
  /** How many of the act about to start's hits strike Augie (stage/driver.ts reads them off the timeline), or null. */
  actHits: number | null = null;
  /** When the next blow on this hit's victim lands, in stage time, or null for none in this replay (stage/driver.ts). */
  nextOn: number | null = null;
  /** The enemies' row scale as drawn (layout/encounter.ts `rowFit` where the row ends), easing with the row's moves. */
  private readonly row = new Channel(1);
  /** Whether the row's scale has been measured, and whether a new size makes the next measure land at once. */
  private rowKnown = false;
  private rowJump = false;

  /** When the last card was played (manner.ts `listens`). */
  heard = Number.NEGATIVE_INFINITY;

  constructor(env: DirectorEnv) {
    this.env = env;
  }

  private scale(): number {
    return this.width / 1440;
  }

  // ---------------------------------------------------------------------------
  // The scene: who stands where

  /**
   * Places every figure the scene names at time `t`. A figure that left the scene stays until its exit ends. Augie
   * walks to a new spot (encounter v2 2.6; ui-v2 D14); bystanders walk, come in and go out as a beat restages them;
   * while a cut is under way (`beatOpened` with a new picture) Augie and the people change place in its hold, unseen.
   */
  place(scene: StageScene, t: number): void {
    if (this.placedOnce && (scene.width !== this.width || scene.height !== this.height)) this.relayout(scene);
    this.width = scene.width;
    this.height = scene.height;
    this.picture = scene.picture;
    if (scene.plateKey !== this.placeNow.plate || scene.caseId !== this.caseNow) this.leavesThem(t);
    this.caseNow = scene.caseId;
    for (const r of this.layThere.splice(0)) if (scene.gone?.has(r.who as number) === true) this.rigs.set(r.who, r);
    if (this.tookBack) for (const [who, r] of this.rigs) if (r.lain !== null && scene.gone?.has(who as number) !== true) this.rigs.delete(who);
    this.tookBack = false;
    this.placeNow = { plate: scene.plateKey, mirror: scene.mirror };
    this.room = scene.strikes ?? null;
    const live = new Set<Who>(["augie"]);
    this.putAugie(scene, t);
    this.rigs.get("augie")!.lie.place(scene.augie.lies === true ? 1 : 0);
    for (const e of scene.enemies) {
      live.add(e.uid);
      const known = this.rigs.has(e.uid);
      this.put(e.uid, e.id, e.role, e.feet.x, e.feet.y, e.height, -1, t);
      Object.assign(this.rigs.get(e.uid)!, { sits: e.sits === true, coat: e.coat ?? 0 });
      this.lay(e.uid, e.down === true, known ? t : null);
      this.darken(e.uid, e.dark === true, known ? t : null);
      if (e.rests !== undefined) this.settle(e.uid, e.rests, known ? t : null);
    }
    for (const p of scene.people) {
      // Painted into the plate (the trapped sandhog in Section Four): placed for its name, never drawn over the painting.
      if (p.drawn === null) continue;
      const key = p.key as Who;
      live.add(key);
      this.putExtra(key, "person", p.drawn, "person", null, p.feet.x, p.feet.y, p.height, false, t);
      Object.assign(this.rigs.get(key)!, { clip: p.clip, face: p.face, pole: p.pole ?? null, asleep: p.asleep ?? null, way: p.door ?? null });
    }
    for (const w of scene.waiting) {
      if (this.cameIn.has(w.wave)) continue;
      const key = w.key as Who;
      live.add(key);
      // He keeps the coat he waits in: as he comes the store has counted himself among those who wore his picture.
      const coat = this.rigs.get(key)?.coat ?? w.coat ?? 0;
      // A cast enemy painted waiting as a person (the Forty-First) stands as that painting (scene.ts `drawn`).
      this.putExtra(key, "waiting", w.drawn ?? w.figure ?? w.id, w.drawn !== undefined ? "person" : w.role, w.wave, w.feet.x, w.feet.y, w.height, w.due, t, w.up === true);
      Object.assign(this.rigs.get(key)!, { clip: w.clip, face: w.face, coat });
    }
    for (const [who, r] of this.rigs) {
      if (live.has(who) || r.leaveAt !== null) continue;
      if (r.kind === "fighter") this.rigs.delete(who);
      else this.exit(r, t);
    }
    this.snapped = false;
    this.placedOnce = true;
  }

  /**
   * A new size is not a restaging (the owner, 2026-12-06, BRIEF 5.13: resizing "just kind of awkwardly pops in"): the
   * picture and every plate on the page move with the window in the frame it changes, and a figure that walked or slid
   * to where the new layout stands it arrived up to 900 ms after them, gliding over the picture. Every figure the
   * scene names now stands at its new place at once, a move under way carried along to the same end; one leaving goes
   * with the picture. Placing the scene after this finds nobody moved.
   */
  private relayout(scene: StageScene): void {
    this.rowJump = true;
    const was = this.picture;
    const now = scene.picture;
    const kx = now.w / Math.max(1, was.w);
    const ky = now.h / Math.max(1, was.h);
    const at = new Map<Who, { readonly x: number; readonly y: number; readonly height: number }>([["augie", { ...scene.augie.feet, height: scene.augie.height }]]);
    for (const e of scene.enemies) at.set(e.uid, { ...e.feet, height: e.height });
    for (const p of scene.people) if (p.drawn !== null) at.set(p.key as Who, { ...p.feet, height: p.height });
    for (const w of scene.waiting) if (!this.cameIn.has(w.wave)) at.set(w.key as Who, { ...w.feet, height: w.height });
    for (const r of this.rigs.values()) {
      const to = r.leaveAt === null ? at.get(r.who) : undefined;
      const end = r.slot.final();
      const x = to?.x ?? now.x + (end - was.x) * kx;
      r.slot.map((v) => x + (v - end) * kx);
      r.lunge.map((v) => v * kx);
      r.knock.map((v) => v * kx);
      r.approach *= kx;
      r.dy.map((v) => v * ky);
      r.lift.map((v) => v * ky);
      if (r.walk !== null) r.walk = { ...r.walk, amp: r.walk.amp * ky };
      r.feetY = to?.y ?? now.y + (r.feetY - was.y) * ky;
      r.height = to?.height ?? r.height * ky;
    }
    this.entries = this.entries.map((e) => ({ ...e, x: now.x + (e.x - was.x) * kx, y: now.y + (e.y - was.y) * ky, height: e.height === null ? null : e.height * ky }));
  }

  /** The fight goes on in another place: who lies beaten stays behind in the old one. */
  private leavesThem(t: number): void {
    const swap = this.swapAt(t);
    this.layThere = [];
    for (const r of this.rigs.values()) {
      if (r.lain === null) continue;
      r.lain = null;
      r.leaveAt = swap ?? t;
      r.alpha.set(r.leaveAt, 0);
    }
  }

  /** When a cut now under way swaps the picture, or null: what changes place unseen waits for it. */
  private swapAt(t: number): number | null {
    return this.cut !== null && t < this.cut.swapAt ? this.cut.swapAt : null;
  }

  private putAugie(scene: StageScene, t: number): void {
    const { as = "augie", feet, height } = scene.augie;
    // At a door he waits and watches it: the painting of his shoulder or his foot against it is for when it goes in (`work`).
    this.works = scene.augie.pose;
    this.to = scene.augie.to ?? null;
    const pose = this.works.replace(/^(boot|force)(?=$|\.)/, "look");
    let r = this.rigs.get("augie");
    // On his way into a case he waits outside the picture, and walks in once the page lets him.
    const waits = scene.augie.outside === true && (r === undefined || r.slot.final() < 0);
    const x = waits ? -OUTSIDE * height : feet.x;
    this.awaited = waits ? feet.x : null;
    if (r === undefined) {
      r = newRig("augie", 1);
      this.rigs.set("augie", r);
      nameRig(r, as, "augie", this.named++);
      r.slot.place(x);
      r.pool.place(this.lamp === "augie" ? 1 : POOL_REST);
      r.rest = pose;
      r.pose.place(pose);
      r.height = height;
      r.feetY = feet.y;
      return;
    }
    if (r.id !== as) nameRig(r, as, "augie", this.named++);
    const moved = Math.abs(r.slot.final() - x) > 0.5 || Math.abs(r.feetY - feet.y) > 0.5;
    const wasRest = r.pose.final() === r.rest;
    r.rest = pose;
    const swap = this.swapAt(t);
    if (moved && !this.reduced && !this.snapped && swap === null && this.out(t) && r.slot.still(t) && !this.atWay) {
      // At a man, or on his way to one: he goes on with it, and his new spot is the one he comes home to.
      const over = x - r.slot.final();
      r.slot.place(x);
      r.lunge.map((v) => v - over);
      r.approach -= over;
      r.dy.set(t, r.feetY + r.dy.at(t) - feet.y).to(t, beat.back, 0, ease.inOut);
      r.grow.set(t, (r.height * r.grow.at(t)) / Math.max(1, height)).to(t, beat.back, 1, ease.inOut);
    } else if (moved && !this.reduced && !this.snapped && swap === null) {
      this.takesPlace(r, Math.max(t, r.walk?.t1 ?? t));
      if (r.about !== null) this.turnsAbout(r, false, Math.max(t, r.walk?.t1 ?? t));
      // The walk (ui-v2 section 9): ease in and out, a small bob, the step's pose on arrival.
      const ms = walkMs(x - r.slot.final(), this.width);
      const at = Math.max(t, r.walk?.t1 ?? t);
      const steps = Math.max(2, Math.round(ms / beat.walkBobPeriod));
      const comesIn = r.slot.final() < 0;
      r.slot.to(at, ms, x, comesIn ? gaitOf(r, steps) : ease.inOut);
      r.dy.set(at, r.feetY + r.dy.at(at) - feet.y).to(at, ms, 0, ease.inOut);
      r.grow.set(at, (r.height * r.grow.at(at)) / Math.max(1, height)).to(at, ms, 1, ease.inOut);
      if (comesIn) this.stride(r, at, ms, steps);
      else r.walk = { t0: at, t1: at + ms, period: beat.walkBobPeriod, amp: beat.walkBob * this.scale() };
      if (wasRest) r.pose.cut(at, "idle").cut(at + ms, pose);
      this.goesAfter("augie", t);
    } else if (moved) {
      // Reduced motion, a snap, or a cut's hold: he is simply there.
      if (swap === null) r.slot.place(x);
      else r.slot.set(swap, x);
      r.dy.reset();
      r.grow.reset();
      if (wasRest) r.pose.cut(swap ?? t, pose);
    } else if (wasRest) r.pose.cut(Math.max(t, r.pose.lastAt()), pose);
    r.height = height;
    r.feetY = feet.y;
  }

  /** What he walks from where his work had him is one walk with what comes after it: he stands there from now on. */
  private takesPlace(r: Rig, t: number): void {
    if (r.about === null || r.lunge.final() === 0) return;
    r.slot.set(t, r.slot.at(t) + r.lunge.at(t));
    r.lunge.set(t, 0);
  }

  /** Augie's walk under way at `t`: how much longer it takes, and when each of his feet comes down; null while he stands. */
  walks(t: number): Walks | null {
    const w = this.rigs.get("augie")?.walk ?? null;
    if (w === null || t < w.t0 || t >= w.t1) return null;
    const steps = Math.round((w.t1 - w.t0) / w.period);
    return { ms: w.t1 - t, lands: Array.from({ length: steps }, (_, i) => w.t0 + (i + 1) * w.period - t).filter((ms) => ms > 0) };
  }

  private put(who: Who, id: string, role: string, x: number, y: number, height: number, side: 1 | -1, t: number): void {
    let r = this.rigs.get(who);
    if (r === undefined) {
      r = newRig(who, side);
      this.rigs.set(who, r);
      // The figure it is drawn as never changes; the store names it even when the newest observation no longer does
      // (one that dies in the replay that brought it; store.ts `learnArrivals`).
      nameRig(r, id, role, this.named++);
      r.height = height;
      r.feetY = y;
      r.slot.place(x);
      r.pool.place(who === this.lamp ? 1 : POOL_REST);
      const arrival = typeof who === "number" ? this.arrivals.get(who) : undefined;
      if (arrival !== undefined) {
        this.arrivals.delete(who as number);
        this.walkIn(r, x, arrival.t, arrival.from, arrival.by);
      }
      this.clears(r, x, t, r.standsAt);
    } else if (r.slot.final() !== x && r.leaveAt === null) {
      // The row changed: slide to the new slot (§8.5 `arrived`: the others slide left to make room); the row's
      // scale follows the slots as they slide (app.ts `rowFit`). After a snap the row is already where it ends. A
      // figure still falling keeps its place until it has drained away.
      const shift = Math.abs(r.slot.final() - x);
      if (this.reduced || this.snapped) {
        r.slot.place(x);
        this.clears(r, x, t, t);
      }
      // A hair's shift (the page laying the row out again for the row's new scale) ends the move under way there, or
      // lands at once: never a new eased slide, which restarted many times a second crept the row for seconds (defect 10).
      else if (shift < HAIR_PX * this.scale() && (!r.slot.still(t) || shift < 0.5)) r.slot.retarget(x);
      else {
        // It walks there in strides once a fallen figure has drained away, never sliding across its ink (the join's look,
        // defect 6: the wine cellar's rats slid 150 px in 400 ms in their idle paintings over the dead man's figure).
        // One who has just been struck is over it first: he slid 250 px, frozen in the hit.
        const at = Math.max(t, r.walk?.t1 ?? t, this.exitsEnd(), r.pose.at(t) !== r.rest && r.pose.final() === r.rest ? r.pose.lastAt() : t);
        const there = this.closesUp(r, x, at);
        this.goesAfter(who, t);
        this.clears(r, x, t, there);
      }
    }
    r.height = height;
    r.feetY = y;
  }

  /** One of the row walks to his new place `x` from `at` on, in strides: when he is there. */
  private closesUp(r: Rig, x: number, at: number): number {
    const ms = Math.max(beat.slide, walkMs(Math.abs(r.slot.at(at) - x), this.width));
    const steps = Math.max(1, Math.round(ms / this.strideMs(r)));
    r.slot.to(at, ms, x, gaitOf(r, steps));
    this.stride(r, at, ms, steps);
    return at + ms;
  }

  /** `r` stands at `x` from `at` on: one who was beaten there is gone by then, never lying in him. */
  private clears(r: Rig, x: number, t: number, at: number): void {
    for (const f of this.rigs.values()) {
      if (f === r || f.kind !== "fighter" || f.leaveAt === null || f.flees !== null || Math.abs(f.slot.at(t) - x) >= f.height / 2) continue;
      if (this.reduced || this.snapped || at <= t) f.leaveAt = Math.min(f.leaveAt, t);
      else if (f.lain !== null) {
        const from = Math.max(at - FALLEN.fades, f.lain, t);
        f.alpha.to(from, FALLEN.fades, 0, ease.inOut);
        f.leaveAt = from + FALLEN.fades;
        f.room = { to: r.who, lain: f.lain };
      } else continue;
      f.lain = null;
    }
  }

  /**
   * A figure in the picture but not in the fight (rule 184): a bystander, a little darker than the fighters, or a
   * waiting figure, a fifth of its value with a rim that lights while its tell shows. It comes in by fading, walks when
   * a beat moves it, and is restaged unseen during a cut.
   */
  private putExtra(who: Who, kind: "person" | "waiting", id: string, role: string, wave: number | null, x: number, y: number, height: number, due: boolean, t: number, up = false): void {
    const value = kind === "person" ? skin.stage.bystander : up ? STEPPED_UP : skin.stage.waiting;
    const swap = this.swapAt(t);
    let r = this.rigs.get(who);
    // The same person in another painting (Dot out of her vault bars, her pigeon loft or the wire cage once its step
    // fills): the old painting fades where it stands and she comes on in the new one from there. A kept rig never took a
    // beat's new painting, so live she walked to Augie's back still in her bars, where a fresh load drew her free (the
    // 4d look, finding 1).
    if (r !== undefined && r.id !== id) r = r.asleep === id ? this.wake(r, id, role, t) : this.repaint(r, id, role, t);
    if (r !== undefined && r.leaveAt !== null) {
      // Back before its exit ended (a beat put them back): stay.
      r.leaveAt = null;
      r.flees = null;
      r.gaveUp = false;
      r.alpha.to(t, beat.enter, 1, ease.out);
    }
    if (r === undefined) {
      r = newRig(who, 1, kind);
      this.rigs.set(who, r);
      nameRig(r, id, role, this.named++);
      r.wave = wave;
      r.slot.place(x);
      r.value.place(value);
      r.pool.place(0);
      r.rim.place(due ? 1 : 0);
      r.height = height;
      r.feetY = y;
      // At a case's start it stands there; later it comes into the picture, unseen in a cut's hold or fading in.
      if (!this.reduced && !this.snapped && this.placedOnce) {
        if (swap !== null) r.alpha.set(t, 0).set(swap, 1);
        else r.alpha.set(t, 0).to(t, beat.enter, 1, ease.out);
      }
      return;
    }
    const moved = Math.abs(r.slot.final() - x) > 0.5 || Math.abs(r.feetY - y) > 0.5;
    if (moved && r.pole !== null && !this.reduced && !this.snapped && swap === null) {
      // The pole he is on leans: over too far, back, and there it stays.
      const by = x - r.slot.final();
      r.slot.to(t, SHAKES.over, x + by * 0.8, ease.out).to(t + SHAKES.over, SHAKES.back, x - by * 0.4, ease.inOut).to(t + SHAKES.over + SHAKES.back, SHAKES.back, x, ease.inOut);
    } else if (moved && !this.reduced && !this.snapped && swap === null) {
      const ms = walkMs(x - r.slot.final(), this.width);
      r.slot.to(t, ms, x, ease.inOut);
      r.dy.set(t, r.feetY + r.dy.at(t) - y).to(t, ms, 0, ease.inOut);
      r.grow.set(t, (r.height * r.grow.at(t)) / Math.max(1, height)).to(t, ms, 1, ease.inOut);
      r.walk = { t0: t, t1: t + ms, period: beat.walkBobPeriod, amp: beat.walkBob * this.scale() };
    } else if (moved) {
      if (swap === null) r.slot.place(x);
      else r.slot.set(swap, x);
      r.dy.reset();
      r.grow.reset();
    } else if (Math.abs(r.height - height) > 0.5 && !this.reduced && !this.snapped) {
      // In an opening he comes nearer where he stands (scene.ts `stepUp`).
      r.grow.set(t, (r.height * r.grow.at(t)) / Math.max(1, height)).to(t, beat.rimOn, 1, ease.out);
    }
    if (kind === "waiting" && r.value.final() !== value) {
      if (this.reduced || this.snapped) r.value.place(value);
      else r.value.to(t, beat.rimOn, value, ease.out);
    }
    const lit = due ? 1 : 0;
    if (r.rim.final() !== lit) {
      if (this.reduced || this.snapped) r.rim.place(lit);
      else r.rim.to(t, beat.rimOn, lit, ease.out);
    }
    r.height = height;
    r.feetY = y;
  }

  /**
   * Puts a new rig in `old`'s place drawn as `id`, from where `old` stands now and as tall as it is drawn there (the walk
   * `putExtra` starts takes it on to its new spot). The old painting stays under a key of its own and fades out where it
   * stands; in a cut it is gone in the hold, and with reduced motion or after a snap at once.
   */
  private repaint(old: Rig, id: string, role: string, t: number): Rig {
    const r = this.instead(old, id, role, t);
    const swap = this.swapAt(t);
    if (this.reduced || this.snapped) return r;
    const out: Rig = { ...old, who: paintedOut(old.who, old.id) };
    this.rigs.set(out.who, out);
    if (swap !== null) {
      out.alpha.set(swap, 0);
      out.leaveAt = swap;
      r.alpha.set(t, 0).set(swap, 1);
    } else {
      out.alpha.to(t, beat.exit, 0, ease.in);
      out.leaveAt = t + beat.exit;
      r.alpha.set(t, 0).to(t, beat.enter, 1, ease.out);
    }
    return r;
  }

  /** A new rig in `old`'s place, drawn as `id`: where he stands now and as large and as lit. */
  private instead(old: Rig, id: string, role: string, t: number): Rig {
    const r = newRig(old.who, old.side, old.kind);
    nameRig(r, id, role, this.named++);
    r.wave = old.wave;
    r.height = old.height;
    r.feetY = old.feetY + old.dy.at(t);
    r.slot.place(old.slot.at(t));
    r.grow.place(old.grow.at(t));
    r.value.place(old.value.final());
    r.rim.place(old.rim.final());
    this.rigs.set(old.who, r);
    return r;
  }

  /**
   * One who slept on his feet is awake, in one frame: his eyes are open, he comes up out of the slump he hung in and a
   * little past his height, and the light is on him before it is on anyone. It is what the detective's words were spent on.
   */
  private wake(old: Rig, id: string, role: string, t: number): Rig {
    const r = this.instead(old, id, role, t);
    if (this.reduced || this.snapped) return r;
    r.squash.set(t, WAKES.slump).to(t, WAKES.up, WAKES.past, ease.out).to(t + WAKES.up, WAKES.settles, 0, ease.inOut);
    r.value.set(t, WAKES.lit).to(t + WAKES.up, WAKES.dims, old.value.final(), ease.inOut);
    return r;
  }

  /**
   * A bystander leaves the picture (ui-v2 section 9) on his own feet: he turns round and walks off it by the nearer edge, or
   * goes in at the door he has (`way`), smaller and darker until he is through it; in a cut he is simply gone.
   */
  private exit(r: Rig, t: number): void {
    const swap = this.swapAt(t);
    if (this.reduced || this.snapped) {
      this.rigs.delete(r.who);
      return;
    }
    if (swap !== null) {
      r.alpha.set(swap, 0);
      r.leaveAt = swap;
      return;
    }
    const x = r.slot.final();
    const left = x < this.width / 2;
    const door = r.way === null ? null : standAt(this.picture, r.way);
    const to = door?.x ?? (left ? -r.height * 0.4 : this.width + r.height * 0.4);
    const ms = walkMs(to - x, this.width);
    // He looks into the room from where he stands.
    const turns = to < x === left;
    if (turns) r.flees = t;
    const off = turns ? t + TURNS / 2 : t;
    r.slot.to(off, ms, to, ease.off);
    r.walk = { t0: off, t1: off + ms, period: beat.walkBobPeriod, amp: beat.walkBob * this.scale() };
    if (door !== null) {
      r.dy.to(off, ms, door.y - r.feetY, ease.off);
      r.grow.to(off, ms, door.scale, ease.off);
      r.value.to(off, ms, skin.stage.waiting, ease.in);
      r.alpha.to(off + ms - 90, 90, 0, ease.linear);
    }
    r.leaveAt = off + ms;
  }

  /** When the last figure now leaving is gone. */
  private exitsEnd(): number {
    let end = Number.NEGATIVE_INFINITY;
    // One who runs has left his place as soon as he has turned.
    for (const r of this.rigs.values()) if (r.leaveAt !== null && r.kind === "fighter") end = Math.max(end, r.lain ?? (r.flees === null ? r.leaveAt : r.flees + beat.walk));
    return end;
  }

  /**
   * An enemy comes into the fight (§8.5 `arrived`; ui-v2 section 9): from where its wave waited, else where it says it
   * comes in (`arrived.from`: its wave's way in, or the room's own spot for one the Scene brings, the cellar's drain),
   * else the stage's right edge, walking to its slot at Augie's pace. How he comes by a way is content's (`Comes`). One who is
   * struck as he comes in hurries: he stands there `by` then.
   */
  private walkIn(r: Rig, x: number, t: number, mark: Mark | null, by: number | null = null): void {
    if (this.reduced) {
      r.slot.place(x);
      return;
    }
    // His arms and his head lie toward you: he can only come out of the dark behind the others.
    const hauls = mannerOf(r.id)?.goes === "hauls";
    const swarm = r.role === "swarm";
    let waited = this.entries.length > 1 ? this.entries.shift()! : (this.entries[0] ?? null);
    if (hauls) {
      if (waited?.key !== undefined) this.letGo(waited.key, t);
      mark = waited = null;
    }
    // Its waiting figure stood until now (`waveIn`): this one takes its place on this frame.
    if (waited?.key !== undefined) this.rigs.delete(waited.key);
    const comes = mark === null || typeof mark === "number" ? undefined : mark.comes;
    const door = comes?.by === undefined ? null : standAt(this.picture, comes.by);
    const from = comes?.how === "door" ? door : (waited ?? (mark === null ? null : standAt(this.picture, mark)));
    const seen = comes?.how === "door" ? null : (waited?.height ?? null);
    const start = from ?? { x: this.width + (hauls ? (this.env.front?.(r.who, r.rest) ?? r.height) : r.height * 0.6), y: r.feetY, scale: 1 };
    const off = t;
    const jumps = from !== null && (comes?.how ?? (r.feetY - from.y > DROP.up * this.picture.h ? "jumps" : "walks")) === "jumps";
    r.way = jumps || comes?.how === "door" ? (comes?.how === "door" ? comes.by! : null) : mark;
    // Out of the dark of the room, or of the dark he waited in, he comes into his own colours.
    if (from !== null) r.value.set(off, skin.stage.waiting);
    if (from !== null && seen === null) r.alpha.set(off, 0).to(off, OUT_OF_THE_DARK, 1, ease.out);
    const size = seen === null ? start.scale : seen / Math.max(1, r.height);
    let first: Stand | null = null;
    if (jumps) {
      const needs = DROP.sill + DROP.ms + DROP.lands + walkMs(x - start.x, this.width);
      const k = by === null ? 1 : Math.min(1, Math.max(LANDED.least, by - t - LANDED.stands) / needs);
      const lands = this.jumpsIn(r, door ?? start, Math.max(size, DROP.size), x, off, k);
      r.value.to(off, (DROP.sill + DROP.ms) * k, 1, ease.out);
      t = lands + DROP.lands * k;
    } else {
      r.slot.place(start.x);
      r.dy.set(off, start.y - r.feetY);
      r.grow.set(off, size);
      if (comes?.how === "walks") first = door;
    }
    // As long as its way over the floor is, forward from far back in the room too.
    const x0 = r.slot.at(t);
    const legs = [...(first === null ? [] : [first]), { x, y: r.feetY, scale: 1 }];
    const long = legs.map((p, i) => Math.hypot(p.x - (i === 0 ? x0 : legs[0]!.x), p.y - (i === 0 ? r.feetY + r.dy.at(t) : legs[0]!.y)));
    const far = long.reduce((a, b) => a + b, 0);
    const walks = hauls ? PULL_MS * Math.max(2, Math.round(walkMs(far, this.width) / PULL_MS)) : from === null ? beat.walk : walkMs(far, this.width);
    const ms = by === null ? walks : Math.min(walks, Math.max(LANDED.least, by - t - LANDED.stands));
    // In strides, down and forward with each (`STRIDE`).
    const steps = Math.max(legs.length, Math.round(ms / (hauls ? PULL_MS : ms < walks ? DASH.stride : this.strideMs(r))));
    let at = t;
    for (const [i, p] of legs.entries()) {
      const part = i === legs.length - 1 ? t + ms - at : (ms * long[i]!) / far;
      const gait = gaitOf(r, Math.max(1, Math.round((steps * part) / ms)));
      r.slot.to(at, part, p.x, gait);
      r.dy.to(at, part, p.y - r.feetY, gait);
      r.grow.to(at, part, p.scale, gait);
      at += part;
    }
    r.standsAt = t + ms;
    if (hauls) {
      r.value.set(off, skin.stage.waiting).to(off, ms, 1, ease.inOut);
      if (this.has(r, "attack")) for (let i = 0; i < steps; i++) r.pose.cut(t + i * PULL_MS, "attack", REACHES * PULL_MS).cut(t + (i + REACHES) * PULL_MS, r.rest, (1 - REACHES) * PULL_MS);
    }
    if (!jumps && from !== null) r.value.to(off, ms * (seen === null ? 0.6 : 0.4), 1, ease.inOut);
    // The walk's lean by class (notes/motion-design.md 4.7): a rat scurries, a man leans into the walk, a heavy figure
    // lands each step with a squash, a boss with dust.
    const b = CLASS[r.weight].bob;
    this.stride(r, t, ms, steps);
    const way = Math.sign(x - x0) * r.side;
    if (b.lean > 0 && way !== 0 && ms > 240) r.tilt.to(t, 120, way * this.lv(b.lean), ease.out).to(t + ms - 120, 160, 0, ease.out);
    if (r.weight === "boss" || (r.weight === "heavy" && this.level === "lively")) for (let k = 1; k < steps && k <= 4; k++) this.dust(r, t + (k * ms) / steps, 0.6);
    // It lands with a settle, and dust at its feet.
    r.squash.set(t + ms, 0.04).to(t + ms, 220, 0, ease.out);
    this.dust(r, t + ms, swarm ? 0.5 : 0.8);
    r.pool.set(t, 0).to(t + ms - 60, beat.lampOn, this.lamp === r.who ? 1 : POOL_REST, ease.out);
  }

  /**
   * He crouches a moment on the sill, `size` his height there, and jumps once: his place on the floor is the one he lands on
   * from the start, so his shadow lies there and thins as he is higher (rig.ts `lift`). `k`: how much of its time it has. Gives back when he has landed.
   */
  private jumpsIn(r: Rig, sill: { readonly x: number; readonly y: number }, size: number, x: number, t: number, k: number): number {
    const ms = DROP.ms * k;
    const leaves = t + DROP.sill * k;
    const lands = leaves + ms;
    const high = sill.y - r.feetY;
    const over = Math.sign(x - sill.x) * Math.min(Math.abs(x - sill.x), DROP.over * this.picture.w);
    r.slot.place(sill.x);
    r.slot.to(leaves, ms, sill.x + over, ease.linear);
    r.lift.set(t, high).to(leaves, ms * 0.3, high * 1.05, ease.out).to(leaves + ms * 0.3, ms * 0.7, 0, ease.fall);
    r.grow.set(t, size).to(leaves, ms, 1, ease.fall);
    r.crouch.set(t, 1).to(leaves, ms * 0.4, 0.1, ease.out).to(lands, DROP.lands * 0.6, 1, ease.out).to(lands + DROP.lands * 0.6, 200, 0, ease.inOut);
    r.squash.set(lands, 0.08).to(lands, DROP.lands + 90, 0, ease.out);
    this.dust(r, lands, 1.1);
    return lands;
  }

  /**
   * The row's fit where it ends, `k`, as app.ts measures it this frame; returns the scale to draw it at. While the row
   * moves (a wave walking in, a gap closing after a death) the drawn scale eases to a new end with the slides; a first
   * measure, a load, a new size, a skip and the off level land at once (motion look, defects 1 and 10: a fit read from
   * figures mid-move shrank the row to nothing and back for 1.7 s, and kept the row creeping after input opened).
   */
  fitRow(k: number, t: number): number {
    const shift = Math.abs(this.row.final() - k);
    if (shift > 1e-4) {
      if (!this.rowKnown || this.rowJump || this.reduced || this.snapped || !this.moving(t)) this.row.place(k);
      else if (shift < 0.01 && !this.row.still(t)) this.row.retarget(k);
      else this.row.to(t, beat.slide, k, ease.inOut);
    }
    this.rowKnown = true;
    this.rowJump = false;
    return this.row.at(t);
  }

  // ---------------------------------------------------------------------------
  // The lamp

  private light(who: Who | null, t: number): void {
    this.lamp = who;
    for (const r of this.rigs.values()) {
      if (r.leaveAt !== null || r.kind !== "fighter") continue;
      const on = r.who === who;
      if (this.reduced) r.pool.set(t, on ? 1 : POOL_REST);
      else if (on) r.pool.to(t, beat.lampOn, 1, ease.out);
      else if (r.pool.final() !== POOL_REST) r.pool.to(t, beat.lampOff, POOL_REST, ease.in);
    }
  }

  lampHolder(): Who | null {
    return this.lamp;
  }


  // ---------------------------------------------------------------------------
  // Augie's turn

  /**
   * A card leaves the hand to resolve: Augie takes its pose (§8.2). An attack winds up and waits for its hit; a card that
   * is none and strikes all the same (a Habit's blow on its Hunch) has him do what it says, and then go and strike.
   */
  playCard(card: number, t: number): void {
    const at = this.blowAt;
    const on = this.blowOn;
    this.laid = null;
    this.waits = null;
    this.shows(card, t);
    this.blowAt = null;
    this.blowOn = null;
    const a = this.rigs.get("augie");
    if (a !== undefined && !this.reduced) this.comesBack(a, t);
    if (at === null || on === null || this.laid !== null) return;
    this.ahead({ t: at, on, extra: true }, t);
  }

  /** Whether he is away from his spot at `t` for a blow still to come. */
  private out(t: number): boolean {
    return this.waits !== null || (this.laid !== null && this.laid.from <= t && this.laid.t > t);
  }

  /** Whether he is on his way to a blow at `t` already. Where the man is another place by then than he set out for, he goes there. */
  private after(a: Rig, t: number): boolean {
    const laid = this.laid;
    if (laid === null || laid.from > t) return false;
    const v = laid.on === null ? undefined : this.rigs.get(laid.on);
    if (v === undefined || v.leaveAt !== null || this.reduced || a.approach === 0 || (a.throws !== "blow" && a.throws !== "sweep")) return true;
    const to = this.approachTo(a, v, false, undefined, laid.t);
    if (laid.t - t > COMES.ms && to !== 0 && Math.abs(to - a.approach) > MOVED * this.scale()) {
      a.approach = to;
      this.goesIn(a, t, laid.t);
    }
    return true;
  }

  /** Whether a blow about to land on `who` that no card strikes is his: he is there for it. */
  strikes(who: Who): boolean {
    return this.laid !== null && this.laid.on === who;
  }

  /**
   * His `next` blow, told again and again until he has set out for it (driver.ts): he goes to the man it is on in time for it,
   * from his place or from the man he has just hit, whatever sets it off. One that comes too soon for him to be there is not
   * his (`strikes`).
   */
  ahead(next: Coming | null, t: number): void {
    this.coming = next;
    const a = this.rigs.get("augie");
    if (a === undefined || a.leaveAt !== null || this.gone || this.after(a, t)) return;
    const v = next === null ? undefined : this.rigs.get(next.on);
    if (this.waits !== null && t >= this.waits && (next === null || v === undefined || !this.staysFor(a, next, t))) {
      // Nothing for him to wait for after all: he goes home.
      this.waits = null;
      this.walksBack(a, t);
      a.pose.cut(t + this.wayHome(a, t), a.rest, this.blendMs(a, "idle", a.rest));
    }
    if (next === null || next.t <= t || v === undefined || v.leaveAt !== null) return;
    const blow = next.t;
    // The next shot is the card's too, and the next bottle: from where he stands.
    if (next.extra !== true && (a.throws === "shot" || a.throws === "throw")) {
      this.laid = { t: blow, from: t, on: next.on };
      return;
    }
    const held = next.extra === true || a.holds === null || a.holds.until !== Number.POSITIVE_INFINITY ? null : a.holds.thing;
    const thing = next.extra === true ? null : (held ?? (a.id === "augie" ? (next.thing ?? null) : null));
    const takes = (from: number): void => {
      if (thing === null) a.holds = a.holds === null || a.holds.until <= from ? null : { ...a.holds, until: from };
      else if (held === null) a.holds = { thing, from, until: Number.POSITIVE_INFINITY, breaks: false };
      if (a.throws !== "sweep") a.throws = "blow";
      this.waits = null;
      this.laid = { t: blow, from, on: next.on };
    };
    if (this.reduced) {
      a.approach = 0;
      takes(blow);
      return;
    }
    const to = this.approachTo(a, v, false, thing, blow);
    const near = BETWEEN.near * this.scale();
    const off = Math.abs(to - a.lunge.at(Math.max(t, blow - BETWEEN.quick)));
    const from = Math.max(t, blow - Math.max(COCKS, off <= near ? 0 : dashMs(off / this.scale(), paceOf(a))));
    // Until it is time he goes on with what he does (`work` asks again every frame).
    if (from > t + SETS_OUT) return;
    if (next.extra === true && next.fells !== true && off > near && off / this.scale() / Math.max(1, blow - from - 70) > SPRINT) return;
    if (Math.abs(a.lunge.at(from)) <= near) a.hits = 0;
    takes(from);
    a.approach = to;
    const way = this.wayTo(a, v, blow);
    this.turnsAbout(a, way === -1, from);
    if (this.atWay) {
      this.atWay = false;
      a.dy.to(from, blow - from, 0, ease.inOut);
      a.grow.to(from, blow - from, 1, ease.inOut);
    }
    a.pose.cut(from, "idle", this.blendMs(a, a.pose.at(from), "idle"));
    for (const c of [a.bend, a.nod]) c.to(from, 80, 0, ease.out);
    if (off > near) this.goesIn(a, from, blow);
    else if (to !== 0) this.drawsBack(a, from, blow, to - way * this.lv(AGAIN.back) * this.scale(), to + way * COMES.share * this.stepIn());
    else this.augieWindUp(a, from);
    a.arm = { from: Math.max(from, blow - COCKS), blow, pose: this.strikePose(a, 1) };
  }

  /**
   * Whether he stands by the man he has hit, done with him at `t`, until his `next` blow. Regression (2026-12-25): where nobody
   * acted between two of his blows he turned round half of the way home, on the stairs to strike the same man again.
   */
  private staysFor(a: Rig, next: Coming, t: number): boolean {
    return next.t - t <= Math.max(BETWEEN.stays, this.wayHome(a, t) + SETS_OUT);
  }

  /** Whether Augie can be at the man his `next` blow is on in time for it, from where he is at `t`. */
  private comesTo(a: Rig, next: Coming, t: number): boolean {
    const v = this.rigs.get(next.on);
    if (v === undefined || v.leaveAt !== null) return false;
    const way = Math.abs(this.approachTo(a, v, false, undefined, next.t) - a.approach) / this.scale();
    return next.extra !== true || next.fells === true || way <= BETWEEN.near || way / Math.max(1, next.t - t - STARTS + 10) <= SPRINT;
  }

  /** From `t` on Augie runs the way to his man (`Rig.approach`), and is drawn back for his blow as it comes. */
  private goesIn(a: Rig, t: number, blow: number): void {
    a.pose.cut(t, "idle");
    // Quick strides in, leaning into them (not a glide), a plant, and at once the wind-up into the blow: he never
    // stands at the enemy waiting for it (motion look, defect 3: a 100 ms dash, then 170 ms standing in idle). The
    // store gives a far dash its time (`dash`).
    const wind = dashWind(blow - t);
    const go = Math.max(100, blow - t - wind);
    const plant = t + go;
    const way = this.turnedTo(a);
    const n = Math.max(2, Math.round((go * paceOf(a)) / DASH.stride));
    a.lunge.to(t, go, a.approach, strides(n));
    this.stride(a, t, go, n);
    a.tilt.to(t, Math.min(80, go / 2), way * this.lv(5 * DEG), ease.out);
    a.squash.set(plant, 0.04).to(plant, 50, 0.06, ease.out);
    // The wind-up from the plant: drawn back and leaning back, and in the last of it the blow comes.
    const comes = Math.max(plant + (blow - plant) * 0.4, blow - COMES.ms);
    a.lunge.to(plant, comes - plant, a.approach - way * this.lv(26) * this.scale(), ease.out).to(comes, blow - comes, a.approach + way * COMES.share * this.stepIn(), ease.in);
    a.tilt.to(plant, comes - plant, -way * this.lv(5 * DEG), ease.out).to(comes, blow - comes, way * this.lv(2 * DEG), ease.in);
  }

  /** He takes the pose of `card`, or does what it says (gestures.ts), or winds up with it. */
  private shows(card: number, t: number): void {
    this.heard = t;
    const a = this.rigs.get("augie");
    if (a === undefined) return;
    this.light("augie", t);
    this.dropEntries(t);
    a.swept = false;
    a.hits = 0;
    a.arm = null;
    a.throws = null;
    const pose = this.env.playPose(card);
    const s = this.scale();
    // In a diving dress his hands are other hands, and his joints others.
    const himself = a.id === "augie";
    const does = himself ? (this.env.gesture?.(card) ?? null) : null;
    if (does !== null && does.bodies.every(([, body]) => body === "idle" || this.has(a, body))) {
      this.gestures(a, does, t);
      return;
    }
    // A Block card puts his guard up, forearms by his hat brim, where the guard is painted (art top-up 4; the owner,
    // 2026-12-07, BRIEF 5.16): drawn back a little into it; the Block's own cue braces him as it lands.
    if (pose !== "boot" && this.env.guards?.(card) === true && (this.has(a, "guard") || this.env.jointed?.("augie", "guard") === true)) {
      a.pose.cut(t, "guard");
      if (this.reduced) return;
      // Settling into it while the play lasts, never standing frozen in it.
      a.squash.to(t, 90, 0.035, ease.out);
      a.tilt.to(t, 90, -2.5 * DEG, ease.out).to(t + 90, SETTLE_MS, -1 * DEG, ease.linear);
      a.lunge.to(t, 90, -12 * s, ease.out).to(t + 90, SETTLE_MS, -2 * s, ease.linear);
      return;
    }
    if (pose === "boot") {
      // ui-v2 section 9: an Attack at one enemy goes to it, a figure's width short, and comes back after the blow. One
      // that reaches every enemy goes to the first it strikes and on to each in turn, a brawl (the join's look, defect 4:
      // Bar Brawl punched the air from his place while men 300 to 700 px away reeled); at one he has his back to, or one
      // close enough, he winds up where he stands and sweeps forward on its first hit.
      const target = this.env.playTarget(card);
      const first = target ?? this.blowOn;
      const v = first === null ? undefined : this.rigs.get(first);
      a.throws = target === null ? "sweep" : "blow";
      const way = v === undefined ? 1 : this.wayTo(a, v);
      this.turnsAbout(a, way === -1, t);
      this.blowOn = null;
      // His blow lands when the timeline lays it (the play's first hit); without one, after the approach and a wind-up.
      const hits = this.blowAt;
      const blow = hits !== null && hits > t + 120 ? hits : t + beat.approach + 110;
      this.blowAt = null;
      if (hits !== null) this.laid = { t: hits, from: t, on: first };
      const thing = himself ? (this.env.strikesWith?.(card) ?? null) : null;
      const aims = thing !== null && USES[thing].aims === true;
      // With motion off he has it where its blow is shown, and not in a hand that hangs by his side until then.
      a.holds = thing === null ? null : { thing, from: this.reduced && !aims ? (hits ?? Number.POSITIVE_INFINITY) : t, until: Number.POSITIVE_INFINITY, breaks: false };
      if (aims) {
        // A gun, or a cue at who has it coming: he brings it out from where he stands, and it comes level and is held still.
        a.throws = "shot";
        a.approach = 0;
        if (this.reduced) {
          a.pose.cut(t, "boot");
          return;
        }
        const level = Math.max(t, blow - SHOT.still - SHOT.level);
        a.pose.cut(t, "idle").cut(level, "boot");
        a.arm = { from: t, blow: level, pose: "boot" };
        a.tilt.to(t, Math.max(40, level - t), -way * this.lv(3 * DEG), ease.out).to(level, SHOT.level, -way * this.lv(1 * DEG), ease.out);
        a.squash.to(t, Math.max(40, level - t), 0.03, ease.out).to(level, SHOT.level, 0, ease.out);
        return;
      }
      const flies = thing === null ? undefined : USES[thing].flies;
      if (thing !== null && flies !== undefined) {
        a.throws = "throw";
        a.approach = 0;
        const goes = Math.max(t + 60, blow - LOB);
        a.holds = this.reduced ? null : { thing, from: t, until: goes, breaks: true };
        if (this.reduced) return;
        a.pose.cut(t, "idle").cut(goes, "boot");
        a.arm = { from: t, blow: goes, pose: "boot" };
        a.tilt.to(t, goes - t, -way * this.lv(5 * DEG), ease.out).to(goes, 90, way * this.lv(5 * DEG), ease.out);
        a.lunge.to(t, goes - t, -way * 22 * s, ease.out).to(goes, 90, way * 26 * s, ease.out);
        if (v !== undefined) this.fx.push({ kind: "bottle", who: "augie", to: v.who, t0: goes, t1: blow, colour: flies });
        return;
      }
      // One that has no blow yet (it asks first which cards go) finds him ready where he stands: he does not go to the man for nothing.
      a.approach = v === undefined || hits === null ? 0 : this.approachTo(a, v);
      if (v === undefined || this.reduced || hits === null || (a.throws === "sweep" && a.approach === 0)) {
        a.approach = 0;
        this.augieWindUp(a, t);
      } else this.goesIn(a, t, blow);
      a.arm = { from: Math.max(t, blow - COCKS), blow, pose: this.strikePose(a, 1) };
      return;
    }
    a.pose.cut(t, pose);
    if (this.reduced) return;
    const lively = this.level === "lively";
    // A small beat of doing it: a lean in to talk, a crouch to look, a lift to read, a tilt to drink, a shove. Each then
    // carries on, slowly, while the play lasts (a play runs half a second at least), so he never stands frozen in the
    // card's painting (the paintings stage's captures: 300 ms and more still after a talk, a look or a read).
    if (pose === "lips") {
      a.lunge.to(t, 140, 18 * s, ease.out).to(t + 140, SETTLE_MS, 24 * s, ease.linear);
      if (lively) a.nod.to(t, 75, -0.015, ease.out).to(t + 75, 75, 0, ease.inOut).to(t + 150, 75, -0.015, ease.out).to(t + 225, 75, 0, ease.inOut);
    } else if (pose === "lens" || pose === "key" || pose === "look") {
      a.squash.to(t, 120, 0.035, ease.out).to(t + 120, SETTLE_MS, 0.045, ease.linear);
      a.nod.to(t, 120, -0.01, ease.out).to(t + 120, SETTLE_MS, -0.016, ease.linear);
    } else if (pose === "force") {
      a.lunge.to(t, 90, 30 * s, ease.out).to(t + 90, 200, 0, ease.out);
      a.squash.to(t, 60, 0.08, ease.out).to(t + 60, 200, 0, ease.out);
    } else {
      a.lift.to(t, 90, -8 * s, ease.out).to(t + 90, SETTLE_MS, 0, ease.soft);
      if (pose === "book") a.rise.to(t, 90, 0.02, ease.out).to(t + 90, SETTLE_MS, 0, ease.soft);
    }
    // SPEC §8.2: the drink stand-in is idle with a 6 degree tilt; lively lets him sway as it goes down.
    if (pose === "drink" && !this.env.hasArt("drink")) a.tilt.to(t, 120, -0.105, ease.out);
    else if (pose === "drink" && lively) a.tilt.to(t + 120, 200, 0.03, ease.inOut).to(t + 320, 400, 0, ease.inOut);
  }

  /** He does `g` from `t` on (gestures.ts). */
  private gestures(a: Rig, g: Gesture, t: number): void {
    if (this.reduced) {
      a.pose.cut(t, g.bodies.at(-1)![1]);
      return;
    }
    let from: string | null = null;
    for (const [at, body] of g.bodies) {
      a.pose.cut(t + at, body, from === null ? undefined : this.blendMs(a, from, body));
      from = body;
    }
    a.gesture = g;
    a.bend.set(t, 0);
    for (const [at, ms, to] of g.bends ?? []) a.bend.to(t + at, ms, to, ease.out);
    let x = 0;
    for (const [at, ms, to] of g.goes ?? []) {
      const steps = Math.round(ms / 110);
      const walks = Math.abs(to - x) >= 60;
      a.lunge.to(t + at, ms, to * this.scale(), walks ? strides(steps) : ease.out);
      if (walks) this.stride(a, t + at, ms, steps);
      x = to;
    }
  }

  /** The play's block ends: Augie settles back into his step's pose, back at his spot (his blow may have sent him already). */
  playEnd(t: number): void {
    const a = this.rigs.get("augie");
    if (a === undefined || a.leaveAt !== null || (this.laid !== null && this.laid.t > t)) return;
    // One who waits by a man for his next blow stays by him, or walks home (`ahead`).
    if (this.waits !== null) return;
    const asks = this.asks;
    if (a.pose.final() !== "hurt") a.pose.cut(Math.max(t, a.pose.lastAt()), a.rest);
    if (!this.reduced) a.bend.to(t, beat.back, 0, ease.inOut);
    this.home(a, t, a.lunge.final() < -60 * this.scale() ? 1.6 * beat.back : undefined);
    a.approach = 0;
    a.throws = null;
    a.swept = false;
    a.arm = null;
    if (!asks && a.holds !== null && a.holds.until === Number.POSITIVE_INFINITY) a.holds = { ...a.holds, until: t };
  }

  /** The spend (§8.4 `spend`): the lamp is on Augie, whose symbols are coming off their cards. */
  spent(t: number): void {
    this.light("augie", t);
  }

  /** A card pays somebody off: a small lift as it goes. */
  answered(t: number): void {
    const a = this.rigs.get("augie");
    if (a === undefined) return;
    this.light("augie", t);
    if (!this.reduced) a.lift.to(t, 70, -6 * this.scale(), ease.out).to(t + 70, 120, 0, ease.in);
  }

  /** Symbols are on their way to his step and come home at `lands`, each worked as it does (`work`); it has `after` with the last. */
  placed(lands: readonly number[], after = lands.length): void {
    this.homes = [...lands];
    this.worked = after - lands.length;
    this.sets = lands.length > 0;
  }

  /** What is still to be heard of his steps out of the room, each once: in how many ms, and how much less than a step of his. */
  leaves(t: number): readonly { readonly ms: number; readonly less: number }[] {
    return this.heels.splice(0).map((h) => ({ ms: Math.max(0, h.at - t), less: h.less }));
  }

  /** The first of the symbols has left its card: he sets out for the way out his step is done to. */
  private setsOut(a: Rig, { out, need }: Extract<DoneTo, { readonly out: Stand }>, t: number): void {
    this.atWay = true;
    const at = Math.max(t, a.walk?.t1 ?? t);
    const k = Math.min(1, (this.worked + this.homes.length) / Math.max(1, need));
    const off = (out.x - a.slot.final()) * k;
    const ms = Math.max(this.homes.at(-1)! - at, 160);
    const steps = Math.max(2, Math.round(ms / STRIDE.ms));
    a.pose.cut(t, "idle", this.blendMs(a, a.pose.at(t), "idle"));
    this.turnsAbout(a, off < a.lunge.final(), t);
    a.lunge.to(at, ms, off, gaitOf(a, steps));
    a.dy.to(at, ms, (out.y - a.feetY) * k, ease.inOut);
    a.grow.to(at, ms, 1 + (out.scale - 1) * k, ease.inOut);
    this.stride(a, at, ms, steps);
    for (let i = 1; i <= steps; i++) this.heels.push({ at: at + (ms * i) / steps, less: 0 });
  }

  /** Those his step is done to, the nearest to him at `t` first. */
  private doneToMen(a: Rig, t: number): readonly Rig[] {
    if (this.to === null || !("who" in this.to)) return [];
    const far = (r: Rig): number => Math.abs(r.slot.at(t) - a.slot.at(t));
    return this.to.who.flatMap((who) => this.rigs.get(who) ?? []).filter(stands).sort((x, y) => far(x) - far(y));
  }

  /**
   * How he is painted at his step's work. The step's `boot` is painted as his fist, and that is for a blow alone, which has a
   * sound, a number and a man who reels: at a thing he puts his shoulder to it, and to anybody he holds out his open hand,
   * turned to whom he means.
   */
  private atWork(a: Rig, t: number): string {
    if (!/^boot(?=$|\.)/.test(this.works)) return this.works;
    const [him] = this.doneToMen(a, t);
    const left = him === undefined ? this.works.endsWith(".left") : him.slot.at(t) < a.slot.at(t);
    const pose = this.to !== null && "thing" in this.to ? "force" : "lips";
    return left && this.has(a, `${pose}.left`) ? `${pose}.left` : pose;
  }

  /** He turns round to face the left, or the right again, as he walks or strikes. */
  private turnsAbout(a: Rig, away: boolean, t: number): void {
    if ((a.about?.away ?? false) !== away) a.about = { t0: t, away };
  }

  /** The way he has turned, of his own side: 1 as he stands, -1 round to whoever is behind him. */
  private turnedTo(a: Rig): 1 | -1 {
    return a.about?.away === true ? -1 : 1;
  }

  /** The way his blow travels on screen: 1 to the right, -1 to the left. */
  private strikesTo(a: Rig): 1 | -1 {
    return this.turnedTo(a) === a.side ? 1 : -1;
  }

  /**
   * On which side of `a`'s place `v` stands, `at` a time or for good: 1 on the side he faces, -1 behind him, where he turns
   * round for him. Who is no man never turns, and nobody of theirs does for Augie (the maintainer's ruling, 2026-12-03: an
   * enemy left of him strikes where it faces).
   */
  private wayTo(a: Rig, v: Rig, at?: number): 1 | -1 {
    if (v.who === "augie" || mannerOf(a.id) !== null) return 1;
    const [his, x] = at === undefined ? [a.slot.final(), v.slot.final()] : [a.slot.at(at), v.slot.at(at) + v.side * v.lunge.at(at)];
    return x < his === (a.side === 1) ? -1 : 1;
  }

  /** Whatever he had set out for, there is no more of it now: back to his place, at a walk. */
  private comesBack(a: Rig, t: number): void {
    if (!this.atWay || this.gone) return;
    this.atWay = false;
    const at = Math.max(t, a.walk?.t1 ?? t);
    const ms = walkMs(a.lunge.final(), this.width);
    const steps = Math.max(2, Math.round(ms / STRIDE.ms));
    this.turnsAbout(a, false, at);
    a.lunge.to(at, ms, 0, gaitOf(a, steps));
    a.dy.to(at, ms, 0, ease.inOut);
    a.grow.to(at, ms, 1, ease.inOut);
    this.stride(a, at, ms, steps);
    a.pose.cut(at + ms, a.rest, this.blendMs(a, "idle", a.rest));
  }

  /** The stamp that closes the case is down: he goes through the way out, smaller and darker, and is heard on the other side of it. */
  private goesOut(a: Rig, out: Stand, t: number): void {
    const at = Math.max(t, a.walk?.t1 ?? t);
    const way = out.x < a.slot.final() ? -1 : 1;
    this.gone = true;
    a.lunge.to(at, OUT.ms, out.x - a.slot.final() + way * OUT.past * a.height, ease.off);
    a.grow.to(at, OUT.ms, out.scale * OUT.small, ease.off);
    a.value.to(at, OUT.ms, skin.stage.waiting, ease.in);
    a.pool.to(at, OUT.ms * 0.6, 0, ease.inOut);
    a.alpha.to(at + OUT.ms - 90, 90, 0, ease.linear);
    this.stride(a, at, OUT.ms, 3);
    for (const [i, ms] of [OUT.ms / 3, (2 * OUT.ms) / 3, ...OUT.on].entries()) this.heels.push({ at: at + ms, less: OUT.less * Math.max(0, i - 1) });
  }

  /**
   * Each frame: a symbol about to come home in his step is Augie's work, from his own place. He gives a little under it, and
   * at a door his shoulder goes in with it, and is out again: between them he watches it (`putAugie`). One still on his way
   * there works the last of them as he arrives. The pose is the step's own (encounter v2 2.6), never the symbol's, so a boot
   * spent on a door shows no punch (the maintainer's ruling 4), and never a blow (`atWork`). Whoever or whatever it is done
   * to answers it (`answers`). A blow of his that it is time to set out for, he sets out for (`ahead`).
   */
  work(t: number): void {
    this.ahead(this.coming, t);
    const a = this.rigs.get("augie");
    const to = this.to;
    // On his way to a man, or at him for the next blow, his hands are full: the step's symbols come home without him.
    const busy = this.out(t) && !(to !== null && "out" in to);
    if (this.sets && a !== undefined && to !== null && this.homes.length > 0 && !this.reduced && !this.snapped) {
      this.sets = false;
      // Nor to the door and straight back from it.
      if (!busy && "out" in to && !(this.coming !== null && this.coming.t - this.homes.at(-1)! < BLOW_FOLLOWS)) this.setsOut(a, to, t);
    }
    while (this.homes.length > 0 && t >= this.homes[0]! - WORK.in) {
      const home = this.homes.shift()!;
      this.worked++;
      if (a === undefined || this.reduced || this.snapped || (to !== null && "out" in to)) continue;
      // Nor does he hold out his hand to them with his fist about to come.
      if (busy || (to !== null && "who" in to && this.coming !== null && this.coming.t - home < BLOW_FOLLOWS)) {
        this.answers(a, home, GIVES.least + (1 - GIVES.least) * Math.min(1, this.worked / GIVES.full));
        continue;
      }
      const there = a.walk?.t1 ?? 0;
      if (there > home && this.homes.length > 0) continue;
      const at = Math.max(t, home - WORK.in, there);
      const s = this.scale();
      const hit = at + WORK.in;
      this.answers(a, hit, GIVES.least + (1 - GIVES.least) * Math.min(1, this.worked / GIVES.full));
      if (this.works === a.rest) {
        a.lift.to(at, WORK.in, -6 * s, ease.out).to(hit, 120, 0, ease.in);
        continue;
      }
      // With the last his hand is on it until the stamp has come down.
      const stays = WORK.stays + (this.homes.length === 0 ? BREATH + STAMP : 0);
      const pose = this.atWork(a, at);
      a.pose.cut(at, pose, WORK.in).cut(hit + stays, a.rest, WORK.out);
      a.lunge.to(at, WORK.in, 18 * s * (pose.endsWith(".left") ? -1 : 1), ease.in).to(hit, stays + WORK.out, 0, ease.out);
      a.squash.to(at, WORK.in, 0.05, ease.in).to(hit, 160, 0, ease.out);
    }
  }

  /** Whom his step is done to gives way at `t`, the nearest to him the most; or the thing it is done to is seen to take it. */
  private answers(a: Rig, t: number, k: number): void {
    const to = this.to;
    if (to === null || "out" in to) return;
    if ("thing" in to) {
      this.fx.push({ kind: "answer", who: a.who, at: to.thing, hand: to.hand, t0: t, t1: t + 260, size: k });
      if (to.hand) this.punch(t, to.thing.x < a.slot.at(t) ? -1 : 1, 3 * k);
      return;
    }
    this.doneToMen(a, t).forEach((r, i) => this.givesWay(r, a, t, k * (i === 0 ? 1 : GIVES.others)));
  }

  private givesWay(r: Rig, a: Rig, t: number, k: number): void {
    // Away from Augie, whichever way he looks himself. One in his chair, or at his place in the picture (Dot behind her
    // table), draws back from him and stays where he is.
    const rooted = r.sits || r.kind !== "fighter";
    const back = (r.slot.at(t) < a.slot.at(t) ? -1 : 1) * -r.side;
    const px = back * this.lv(GIVES.px * k) * this.scale() * (CLASS[r.weight].knock / CLASS.medium.knock) * (rooted ? 0 : 1);
    const lean = -back * this.lv(GIVES.lean * k) * (rooted ? 0.6 : 1);
    const settled = t + GIVES.in + GIVES.settles;
    for (const [c, v] of [[r.knock, px], [r.tilt, lean]] as const) c.to(t, GIVES.in, v, ease.out).to(t + GIVES.in, GIVES.settles, v * GIVES.keeps, ease.inOut).to(settled + GIVES.holds, GIVES.back, 0, ease.inOut);
  }

  /**
   * The stamp comes down on his step at `t`: whom it was done to gives way once more, everybody on their side with them, and
   * the place feels it; `stops`: it has them all aboard, and comes to a stand. Where the case closes on it the lamps go out from here on, one man after another.
   */
  stamped(t: number, stops = false): void {
    const a = this.rigs.get("augie");
    if (a !== undefined && !this.reduced && !this.snapped) {
      this.answers(a, t, GIVES.stamp);
      const to = this.to !== null && "who" in this.to ? this.to.who : [];
      if (stops) this.lurches(t);
      else for (const r of this.rigs.values()) if (r.kind === "fighter" && r.who !== "augie" && stands(r) && !(to as readonly Who[]).includes(r.who)) this.givesWay(r, a, t, GIVES.stamp * GIVES.others);
      this.punch(t, 1, 2, 5);
    }
    if (this.closes?.how === "won") {
      this.lightsOut(t, this.closes.goes);
      if (a !== undefined && !this.reduced && !this.snapped && this.to !== null && "out" in this.to) this.goesOut(a, this.to.out, t);
    }
    this.closes = null;
  }

  /** The brake takes hold at `t`: the car and everybody in it go on for a moment the way it was going, and sit back. */
  private lurches(t: number): void {
    if (this.reduced || this.snapped) return;
    this.punch(t, -1, LURCH.car, 4);
    this.punch(t + LURCH.on + LURCH.stays, 1, LURCH.car / 2);
    for (const r of this.rigs.values()) {
      if (r.kind !== "fighter" || !stands(r) || r.sits) continue;
      const ahead = r.side * this.lv(1);
      const every = [[r.knock, ahead * LURCH.px * this.scale()], [r.tilt, -ahead * LURCH.lean]] as const;
      for (const [c, v] of every) c.to(t, LURCH.on, v, ease.out).to(t + LURCH.on + LURCH.stays, LURCH.back, -0.3 * v, ease.inOut).to(t + LURCH.on + LURCH.stays + LURCH.back, LURCH.back, 0, ease.inOut);
    }
  }

  /** Whoever still stands lets his arms sink and loses his light, one after another; `goes` leave by themselves. */
  private lightsOut(t: number, goes: ReadonlySet<number>): void {
    const left = [...this.rigs.values()].filter((r) => r.kind === "fighter" && typeof r.who === "number" && stands(r) && !goes.has(r.who) && r.value.final() !== LEFT_VALUE);
    left.forEach((r, i) => {
      const at = t + DARK_EVERY * i;
      const sunk = this.env.jointed?.(r.who, "yield") === true ? "yield" : this.has(r, "recover") ? "recover" : r.rest;
      r.pose.cut(Math.max(at, r.pose.lastAt()), sunk, this.reduced ? 0 : this.blendMs(r, r.pose.final(), sunk));
      if (this.reduced) r.value.place(LEFT_VALUE);
      else r.value.to(at, LIGHT_OFF, LEFT_VALUE, ease.inOut);
      r.pool.to(at, this.reduced ? 0 : LIGHT_OFF, 0, ease.inOut);
    });
  }

  spendEnd(t: number): void {
    const a = this.rigs.get("augie");
    // On his way out, or on his way to a blow, he is where that has him.
    if (a === undefined || this.atWay || this.gone || (this.laid !== null && this.laid.t > t)) return;
    a.pose.cut(Math.max(t, a.pose.lastAt() + beat.reducedHold), a.rest);
    if (a.approach === 0) this.home(a, t);
  }

  turnStart(t: number): void {
    this.light("augie", t);
  }

  // ---------------------------------------------------------------------------
  // The enemy turn

  enemyTurn(t: number): void {
    const a = this.rigs.get("augie");
    if (a !== undefined && !this.reduced) this.comesBack(a, t);
    this.light(null, t);
  }

  /** An enemy's act starts: the lamp finds it, and an attack winds up through the act's lead (§8.4 `enemyAct`; 4.6). */
  actStart(uid: number, t: number): void {
    this.dropEntries(t);
    const r = this.rigs.get(uid);
    if (r === undefined) return;
    this.light(uid, t);
    r.hits = 0;
    // An act whose intent the screen does not show (the Smoked Glasses hide them all, V34f) strikes all the same: its
    // blows are on the timeline, and its kind's way of hitting gives how (the motion merge, 2026-12-08: Hale's Gavel
    // under the Glasses landed with no wind-up, no raise and no contact painting).
    const known = this.actHits;
    const hits = known ?? 0;
    this.actHits = null;
    const on: Who = this.blowOn ?? "augie";
    this.blowOn = null;
    const attack = this.env.attackOf(uid) ?? (hits > 0 ? { how: this.env.howOf?.(uid) ?? null, hits } : null);
    r.throws = attack === null ? null : this.throwOf(r, attack.how);
    r.strikes = attack?.hits ?? 0;
    // As long as the store laid it (durations.ts `blockTiming`): his class, how hard the blow is, a gun's level aim.
    const lead = Math.max(actLead(r.weight, this.blowPoints ?? 0), r.throws === "shot" ? HARD_LEAD : 0);
    this.blowPoints = null;
    const blow = this.blowAt !== null && this.blowAt > t ? this.blowAt : t + lead;
    this.blowAt = null;
    // The wind-up takes its class's lead and ends on the blow; a blow that comes later (a word or a tick before it)
    // leaves the figure in its idle until then, never held drawn back (motion look, defect 5).
    r.coil = null;
    r.approach = 0;
    if (r.throws !== null) {
      this.goesFor(r, { on, blow, lead, reaches: (known === null ? r.strikes : known) > 0 }, t);
    } else if (!this.reduced) {
      // Anything else (Block, a buff, a Junk card, a call): a step into the light and a brace, or his own move.
      // Of one who strikes nobody the painted blow is that move (the bandsman blows his tuba).
      if (this.env.jointed?.(uid, "move") === true) r.pose.cut(t, this.env.painted?.(uid, "attack") === true ? "attack" : "move");
      if (!r.sits) r.lunge.to(t, beat.windUp, 12 * this.scale(), ease.out);
      r.squash.to(t, beat.windUp, 0.04, ease.out).to(t + beat.windUp, 160, 0, ease.out);
    }
  }

  /** An enemy's way to `on` from `t` on and his wind-up there, as long as `lead`, up to his `blow`; one that `reaches` nobody winds up in his place. */
  private goesFor(r: Rig, c: Pick<Coil, "on" | "blow" | "lead" | "reaches">, t: number): void {
    const { on, blow, lead } = c;
    let from = Math.max(t, blow - lead);
    r.approach = 0;
    // A blow that cannot reach Augie from the row steps out to him first (the owner's staging, BRIEF 5.4): its steps,
    // then its wind-up from there; one for a man of his own row goes up to him the same way, and turns to him. The store
    // timed the act by `stepOut`, so both fit before the blow; with less time (the enemy turn's cap pressing it), they
    // share what there is.
    const v = this.rigs.get(on);
    if (v !== undefined) this.turnsAbout(r, this.wayTo(r, v, blow) === -1, t);
    if (r.throws !== null && melee(r.throws) && v !== undefined && !this.reduced && c.reaches) {
      // Where the row is still to close up for him, he goes from where he stands: his way there and his way out are one.
      if (!r.slot.still(t)) {
        const off = (r.slot.at(t) - r.slot.final()) * r.side;
        r.slot.set(t, r.slot.final());
        r.lunge.set(t, r.lunge.at(t) + off);
      }
      r.approach = this.approachOf(r, v, this.aimPose(r, r.throws), blow);
      const want = this.outMs(r, v, r.approach - r.lunge.at(t));
      if (want > 0) {
        const k = Math.min(1, (blow - t) / (want + lead));
        from = blow - lead * k;
        this.goOut(r, from - want * k, want * k);
      }
    }
    // A raise painting shows from the wind-up, or while it steps out of the row (never held still before either).
    r.coil = { ...c, from, raise: r.approach !== 0 ? t : from, pose: this.strikePose(r, 1) };
    this.windUp(r);
  }

  /** `who` has another place from `t` on: an enemy on its way to him goes there, and goes from there where it is his own. */
  private goesAfter(who: Who, t: number): void {
    for (const r of this.rigs.values()) if (r.coil !== null && (r.coil.on === who || r.who === who) && r.coil.reaches && r.coil.blow > t) this.goesFor(r, r.coil, t);
  }

  actEnd(uid: number, t: number): void {
    const r = this.rigs.get(uid);
    if (r === undefined || r.leaveAt !== null) return;
    r.pose.cut(Math.max(t, r.pose.lastAt() + beat.reducedHold), r.rest);
    // Out of the row with no blow struck (an act that did not get to it): home at a walk, as after one.
    if (r.approach !== 0 && r.lunge.final() !== 0 && !this.reduced) this.walkHome(r, t);
    this.home(r, t);
    r.approach = 0;
    r.throws = null;
    r.coil = null;
    if (this.lamp === uid) this.light(null, t);
  }

  sceneAct(t: number): void {
    // The Scene's own arrivals (the drain's pick) are no wave's: they come from where the room acts (`arrived.from`).
    this.dropEntries(t);
    this.light(null, t);
    const by = this.room;
    const [first] = this.roomHits;
    if (by === null || first === undefined) return;
    // The room's own blow: what it strikes with sets out now, and is there on the number's frame.
    const holds = stopOf(first.points, null, { whole: false, shot: false, fells: null });
    this.fx.push({ kind: "room", who: first.on, by, t0: t, lands: first.t, holds, t1: first.t + holds + ROOM_GOES, points: first.points });
    const master = by.master === undefined ? undefined : [...this.rigs.values()].find((r) => r.id === by.master && r.kind === "fighter" && stands(r) && r.leaveAt === null);
    if (master !== undefined) this.givesTheWord(master, t, first.t, first.t + holds);
  }

  /** At his word the house strikes: his hand is back by half the way, and out at the man before the blow lands; it sinks once that is `over`. */
  private givesTheWord(r: Rig, t: number, lands: number, over: number): void {
    r.gesture = GIVES_THE_WORD;
    if (this.reduced) {
      r.bend.set(t, 1).to(over + beat.reducedHold, 0, 0);
      return;
    }
    const way = lands - t;
    r.bend.set(t, 0).to(t, 0.42 * way, -1, ease.out).to(t + 0.42 * way, 0.3 * way, 1, ease.out).to(over + 140, 320, 0, ease.inOut);
  }

  // ---------------------------------------------------------------------------
  // Shared beats

  /** Lively's 1.5 times on knocks, leans and wind-ups (4.4; the motion look found 1.3 times hardly a step). */
  private lv(x: number): number {
    return this.level === "lively" ? x * 1.5 : x;
  }

  /**
   * A reaction on a figure whose act's blow is still to come ends at `after`: its wind-up is laid again from then (or
   * from where it was due, if later), so a Bleeding tick at Hale's act's start flinches him and he still winds up.
   */
  private rewind(r: Rig, after: number): void {
    const c = r.coil;
    if (c === null || c.blow <= after) return;
    r.coil = { ...c, from: Math.min(Math.max(c.from, after), c.blow - 60), raise: Math.max(c.raise, Math.min(after, c.blow - 60)) };
    this.windUp(r);
  }

  /** Whether a figure has its own painting of `pose` ready (DirectorEnv `painted`): never, without the env's word. */
  private has(r: Rig, pose: string): boolean {
    return this.env.painted?.(r.who, pose) === true;
  }

  /** Whether Augie goes down on one knee to hit `v`: it is on the floor, and the blow is painted. */
  private stoopsTo(a: Rig, v: Rig): boolean {
    return v.height < ON_THE_FLOOR * a.height && this.has(a, "low");
  }

  /** How much further than his approach Augie's blow itself takes him. */
  private stepIn(): number {
    return this.lv(0.4 * REACH) * this.scale();
  }

  /** How much further than his fist Augie's blow reaches with what he has in his hand, in px as drawn. */
  private further(a: Rig, thing: ThingId | null = a.holds?.thing ?? null): number {
    return thing === null ? 0 : furtherBy(thing) * a.height;
  }

  /** Where what `a` strikes with in `pose` ends: how far ahead of his feet, and how high above them, in px as drawn at rest; null until loaded. */
  private ends(a: Rig, pose: string, thing: ThingId | null = a.holds?.thing ?? null): { readonly ahead: number; readonly up: number } | null {
    const end = this.env.strikes?.(a.who, pose, thing) ?? null;
    if (end !== null) return { ahead: a.side * end.x, up: end.up };
    const ahead = this.env.front?.(a.who, pose) ?? null;
    return ahead === null ? null : { ahead: ahead + this.further(a, thing), up: this.env.endUp?.(a.who, pose) ?? CLASS[a.weight].high * a.height };
  }

  /** How far into a man what `a` strikes him with goes, in px as drawn. */
  private into(a: Rig, thing?: ThingId | null): number {
    return OVERLAP_PX * this.scale() + LAST_PART * this.further(a, thing);
  }

  /** How far Augie goes from his place toward `v` before his blow on it, a figure's width short (ui-v2 section 9), in px as drawn, less than nothing to the left; 0 for one so close that he strikes from where he stands. `timed`: as far as his dash is given time for. `thing`: what he will have in his hand. `at`: where the man is then, else where he stands. */
  private approachTo(a: Rig, v: Rig, timed = false, thing: ThingId | null = a.holds?.thing ?? null, at?: number): number {
    // On his back he strikes from where he lies.
    if (a.lie.final() === 1) return 0;
    const his = at === undefined ? a.slot.final() : a.slot.at(at);
    const x = at === undefined ? v.slot.final() : v.slot.at(at) + v.side * v.lunge.at(at);
    // Down on the floor: he stands over its head as the blow leaves it, the step in with it, and his fist comes down between his feet.
    const way = x < his ? -1 : 1;
    const far = Math.abs(x - his);
    if (this.stoopsTo(a, v)) return way * Math.max(0, far - Math.max(0, (this.facing(v, "hit", way) ?? v.height) - FIST_DOWN * a.height) - this.further(a, thing) - this.stepIn());
    // Before the head of one who lies along the floor, and never standing on him.
    const reach = mannerOf(v.id)?.goes === "hauls" ? 0.75 * (this.facing(v, v.rest, way) ?? v.height) : (v.role === "swarm" ? 0.5 : 0.3) * v.height;
    const near = Math.max(0, far - 0.3 * a.height - this.further(a, thing) - reach);
    if (timed) return way * near;
    // Nearer where the step in would not take his fist to the man's body as he gives under it, and in the same time.
    const end = near === 0 ? null : this.ends(a, "boot", thing);
    const body = end === null ? null : this.facing(v, "hit", way, (end.up * (1 + STRETCH) + v.feetY - a.feetY) / (1 - STRETCH));
    if (end === null || body === null) return way * near;
    return way * Math.max(near, far - end.ahead - body + this.into(a, thing) + GIVES_WAY * v.height - FOLLOWS.gives * this.stepIn());
  }

  /** How far `v`'s body reaches in `pose` toward one who strikes him the way `way`, in px as drawn: his front, or his back for one who comes from behind him. `at`: so high above his feet. */
  private facing(v: Rig, pose: string, way: 1 | -1, at?: number): number | null {
    if (way !== v.side) return this.env.front?.(v.who, pose, at) ?? null;
    return (at === undefined ? this.env.back?.(v.who, pose) : this.env.back?.(v.who, pose, at - 0.04 * v.height, at + 0.04 * v.height)) ?? null;
  }

  /** How enemy `uid` does the hits of the act he shows, or the one way his kind has; null where nothing says. */
  how(uid: number): HowDone | null {
    return this.env.attackOf(uid)?.how ?? this.env.howOf?.(uid) ?? null;
  }

  /**
   * How long Augie needs from his card leaving the hand to his first blow on enemy `uid`, in ms at Normal: his dash to it
   * at `DASH.pace` and the wind-up at its end (`dashWind`); 0 when he strikes from where he stands. The store lays his
   * play's first blow no sooner (timeline.ts `Replay.dash`). `after`: the least he needs from his blow on that man to this
   * one's (`comesTo`).
   */
  dash(uid: number, after?: number): number {
    const a = this.rigs.get("augie");
    const v = this.rigs.get(uid);
    if (this.reduced || a === undefined || v === undefined || v.kind !== "fighter" || v.leaveAt !== null) return 0;
    if (after !== undefined) {
      const w = this.rigs.get(after);
      const way = w === undefined ? 0 : Math.abs(this.approachTo(a, v, true) - this.approachTo(a, w, true)) / this.scale();
      if (way <= BETWEEN.near) return 0;
      const least = way < LONG ? 0 : RUN_SEEN / (1 - DRAWS);
      return Math.ceil(Math.max(way / SPRINT + STARTS, least) / (1 - LEAVES));
    }
    const px = Math.abs(this.approachTo(a, v, true)) / this.scale();
    return px === 0 ? 0 : dashMs(px, paceOf(a));
  }

  /** How long Augie takes to walk back from his approach to a blow: his walk's pace (ui-v2 section 9), never under its 200. */
  private walkBack(a: Rig): number {
    return Math.max(beat.back, walkMs(Math.abs(a.approach), this.width)) / paceOf(a);
  }

  /**
   * Augie goes home from the man he struck: at once, leaning back as he goes (no standing at the target, 4.8), walking at his
   * walk's pace in strides: ui-v2's 200 ms took him up to 150 px in a frame, gone from the target in one picture and home in the next.
   */
  private walksBack(a: Rig, t: number): void {
    const ms = this.wayHome(a, t);
    this.turnsAbout(a, false, t);
    const steps = Math.max(2, Math.round((ms * paceOf(a)) / beat.walkBobPeriod));
    a.lunge.to(t, ms, 0, strides(steps));
    this.stride(a, t, ms, steps);
    a.tilt.to(t, 60, -2 * DEG, ease.out).to(t + 60, ms - 60, 0, ease.inOut);
    a.squash.to(t, beat.ret, 0, ease.out);
  }

  /** How long Augie takes home from a blow when he turns for it at `t`: he hurries where a foe is about to strike him. */
  private wayHome(a: Rig, t: number): number {
    const ms = this.walkBack(a);
    return this.homeBy === null ? ms : Math.min(ms, Math.max(this.homeBy - 60 - t, Math.abs(a.approach) / this.scale() / HURRY));
  }

  /** How long a change from painting `from` to `to` is blended: by how far its head travels (`BLEND`). */
  private blendMs(r: Rig, from: string, to: string): number {
    const a = this.env.head?.(r.who, from) ?? null;
    const b = this.env.head?.(r.who, to) ?? null;
    if (a === null || b === null) return BLEND.unknown;
    return Math.min(BLEND.max, Math.max(BLEND.min, Math.hypot(a.x - b.x, a.up - b.up) * BLEND.perPx));
  }

  /**
   * From the painting a blow left a figure in (`pose`) back to rest at `t`, each change blended by how far its head
   * travels: through its recover painting where it has one (art top-up 5: the Goon, the Mugger, the Pickpocket, and those
   * drawn as them), held as painted a moment between. The owner, 2026-12-07 (BRIEF 5.16): "reaction animations for when
   * they're being hit". Returns when it comes into its rest painting. Reduced motion cuts straight back.
   */
  private backToRest(r: Rig, pose: string, t: number): number {
    if (this.reduced) {
      r.pose.cut(t, r.rest);
      return t;
    }
    let at = t;
    let from = pose;
    if ((pose === "hit" || pose === "hurt" || pose === "stagger") && this.has(r, "recover")) {
      const ms = this.blendMs(r, pose, "recover");
      r.pose.cut(at, "recover", ms);
      at += ms + RECOVER_HOLD;
      from = "recover";
    }
    // Into a step's painting that faces the other way (Augie up from one knee to work the valve wheel, which faces left):
    // he rises facing as he fell, in that painting's twin, and turns once up. Both at once moved his head 34 px on the
    // cut (the second pass's look).
    const twin = r.rest.endsWith(".left") ? r.rest.slice(0, -".left".length) : null;
    if (twin !== null && !from.endsWith(".left") && from !== twin && this.has(r, twin)) {
      const ms = this.blendMs(r, from, twin);
      r.pose.cut(at, twin, ms);
      at += ms + RECOVER_HOLD;
      from = twin;
    }
    r.pose.cut(at, r.rest, this.blendMs(r, from, r.rest));
    return at;
  }

  /**
   * How a blow is thrown (4.6): a shot, a thrown bottle, a small figure's bite, a raise painting's chop, else a blow. A
   * figure with a contact painting paints its attack as the raise (art top-up 4), whoever it is.
   */
  private throwOf(r: Rig, how: HowDone | null): Throw {
    if (how === "gun") return "shot";
    if (how === "bottle") return "throw";
    if (r.weight === "small" || how === "bite") return "bite";
    if (RAISES.has(r.id) || r.id === "dunne" || this.has(r, "contact")) return "raise";
    return "blow";
  }

  /**
   * Whether `v` stands on the side `a` strikes to (`wayTo`): not where an enemy stands left of Augie. He strikes where he
   * faces, as before, and never walks backwards into him.
   */
  private faces(a: Rig, v: Rig): boolean {
    return (v.slot.final() - a.slot.final()) * a.side * this.wayTo(a, v) > 0;
  }

  /** An enemy's blow's own lunge (4.6): its class's reach and its own share, in px as drawn. */
  private fullReach(a: Rig): number {
    return REACH * CLASS[a.weight].reach * own(a, 9) * this.scale() * (this.level === "lively" ? 1.15 : 1);
  }

  /**
   * How far a blow must carry its figure from where it stands for its painting in `pose` to land `OVERLAP_PX` into its
   * victim standing at rest, as they stand `at` a time or for good (px as drawn): the room between them less both paintings' reach (actors.ts `front`).
   */
  private contact(a: Rig, v: Rig, pose: string, at?: number): number {
    const end = this.ends(a, pose);
    const way = this.wayTo(a, v) === a.side ? 1 : -1;
    const reachV = this.facing(v, v.rest, way, end === null ? undefined : end.up + v.feetY - a.feetY) ?? 0.25 * v.height;
    return Math.abs(at === undefined ? a.slot.final() - v.slot.final() : a.slot.at(at) - v.slot.at(at)) - (end?.ahead ?? 0.3 * a.height) - reachV + this.into(a);
  }

  /**
   * How far an enemy steps out of the row before its blow (px as drawn, less than nothing to a man behind it): none when its lunge carries it there (up to
   * `SLACK` times its class's reach), else the rest of the way after its class's lunge. The owner, 2026-12-07 (BRIEF 5.4,
   * 5.16): blows from the back of the row landed 300 to 700 px short of Augie, their mark on him.
   */
  private approachOf(a: Rig, v: Rig, pose: string, at?: number): number {
    if (!this.faces(a, v)) return 0;
    const full = this.fullReach(a);
    const c = this.contact(a, v, pose, at);
    // One of his own row he goes right up to.
    if (v.who !== "augie") return this.wayTo(a, v, at) * Math.max(0, c - CLOSE_SHARE * full);
    return c > SLACK * full ? c - full : 0;
  }

  /**
   * How far an enemy's blow reaches from its slot as it winds up (4.6): from a step out, that and its class's lunge; from
   * where it stands, until its painting meets its victim (BRIEF 5.4: staging must make sense), never under two fifths of
   * its class's reach (a blow from close by still travels) nor over `SLACK` times it.
   */
  private blowReach(a: Rig, v: Rig | undefined, pose: string): number {
    const full = this.fullReach(a);
    const way = this.turnedTo(a);
    if (a.approach !== 0) return a.approach + way * full;
    if (v === undefined) return way * full;
    return way * Math.min(SLACK * full, Math.max(CLOSE_SHARE * full, this.contact(a, v, pose)));
  }

  /** The painting an enemy's blow is reckoned in: a raise painting's chop where it has no contact painting, else the blow's. */
  private aimPose(r: Rig, throws: Throw | null): string {
    return throws === "raise" && !this.has(r, "contact") ? this.raisePose(r) : this.strikePose(r, 1, throws);
  }

  /**
   * How much longer than his class's wind-up enemy `uid` needs before he strikes Augie, or `on` of his own row, in ms at Normal: his steps out of
   * the row from where he stands now (theme/weight.ts `STEP_OUT`), or his gun's coming level; 0 for a blow that reaches
   * from there, a throw or a call. The store times his act by it.
   */
  stepOut(uid: number, on: Who = "augie"): number {
    const r = this.rigs.get(uid);
    const v = this.rigs.get(on);
    if (this.reduced || r === undefined || v === undefined || r.kind !== "fighter" || r.leaveAt !== null) return 0;
    const throws = this.throwOf(r, this.how(uid));
    // A gun comes level and is held still before it speaks.
    if (throws === "shot") return Math.max(0, HARD_LEAD - ACT_LEAD[r.weight]);
    if (!melee(throws)) return 0;
    return this.outMs(r, v, this.approachOf(r, v, this.aimPose(r, throws)));
  }

  /** How long enemy `r` takes `px` out of the row to `v`, in ms at Normal; to one of its own row no less than is seen as a run. */
  private outMs(r: Rig, v: Rig, px: number): number {
    const ms = Math.abs(px) < HAIR_PX * this.scale() ? 0 : stepOutMs(r.weight, Math.abs(px) / this.scale());
    return ms > 0 && v.who !== "augie" ? Math.max(RUN_SEEN, ms) : ms;
  }

  /**
   * Out of the row toward its victim from `t0` over `ms` (its `approach`): quick steps with its class's bob, leaning into
   * them, then a plant where its wind-up starts. It is drawn in front of its row while it acts (actors.ts `depthOf`).
   */
  private goOut(r: Rig, t0: number, ms: number): void {
    const steps = Math.max(1, Math.round(ms / 110));
    r.lunge.to(t0, ms, r.approach, gaitOf(r, steps));
    this.stride(r, t0, ms, steps);
    r.tilt.to(t0, Math.min(90, ms / 2), this.turnedTo(r) * this.lv(4 * DEG), ease.out);
  }

  /** How long a figure's stride takes walking: a rat scurries at its bob's pace. */
  private strideMs(r: Rig): number {
    return r.weight === "small" ? CLASS.small.bob.period : STRIDE.ms;
  }

  /** A walk's bob in `steps` strides from `t0` over `ms` (`STRIDE`): off the floor mid-stride, landing with a squash. */
  private stride(r: Rig, t0: number, ms: number, steps: number): void {
    const squash = Math.max(STRIDE.squash, CLASS[r.weight].bob.squash);
    r.walk = { t0, t1: t0 + ms, period: ms / steps, amp: this.lv(STRIDE.bob[r.weight]) * this.scale(), squash };
  }

  /**
   * Home from a blow struck out of the row, at a walk's pace in strides (as Augie walks back from his), drawn in front
   * of the row it passes and behind the next striker stepping out (`homing`). Its body straightens over `ms`, with its
   * painting's blend back to rest, so its head moves with its feet.
   */
  private walkHome(r: Rig, t: number, ms?: number): void {
    const walk = this.walkBack(r);
    const steps = Math.max(2, Math.round(walk / STRIDE.ms));
    r.lunge.to(t, walk, 0, gaitOf(r, steps));
    this.stride(r, t, walk, steps);
    r.homing = t + walk;
    this.home(r, t, ms);
  }

  /** Augie's wind-up where he stands (an Attack at every enemy): pull back and crouch until the first hit. */
  private augieWindUp(r: Rig, t: number): void {
    if (this.reduced) return;
    const s = this.turnedTo(r) * this.scale();
    r.lunge.to(t, beat.windUp, -PULL * s, ease.out);
    r.squash.to(t, beat.windUp, 0.06, ease.out);
    r.tilt.to(t, beat.windUp, -0.07 * this.turnedTo(r), ease.out);
  }

  /** At a man already, he draws back from `t` on to stand `from` his place, leaning `lean`, and goes in to `to` as his `blow` lands. */
  private drawsBack(a: Rig, t: number, blow: number, from: number, to: number, lean = -this.lv(AGAIN.lean)): void {
    const goes = Math.min(AGAIN.into, (blow - t) * 0.3);
    const way = this.turnedTo(a);
    a.lunge.to(t, blow - t - goes, from, ease.out).to(blow - goes, goes, to, ease.in);
    a.tilt.to(t, blow - t - goes, way * lean, ease.out).to(blow - goes, goes, way * this.lv(3 * DEG), ease.in);
    a.squash.to(t, blow - t - goes, 0.04, ease.out).to(blow - goes, goes, -0.03, ease.in);
  }

  /**
   * An enemy's anticipation (4.6), from its coil's start to its blow, so the blow lands on the hit's cue: drawn back,
   * crouched (a heavy figure risen), leaning back, never still (it creeps the last of the way), then the
   * travel to 85% of the reach, in 40 ms, and a boss's in as long as his way is far (`RUSHES`). A raise painting
   * shows for its last 220 ms at most; a gunman stays at its slot; a bottle is thrown so it lands on the cue. Each figure's
   * own share keeps two of a kind from moving alike.
   */
  private windUp(r: Rig): void {
    const c = r.coil;
    if (this.reduced || c === null) return;
    const s = this.scale();
    const t = c.from;
    const lead = Math.max(40, c.blow - t);
    const reach = this.blowReach(r, this.rigs.get(c.on), this.aimPose(r, r.throws));
    const way = this.turnedTo(r);
    // From a step out of the row its wind-up is drawn back from there, and travels on to its blow.
    const base = r.approach;
    const toward = base + 0.85 * (reach - base);
    // A boss is seen on his way to his man, the longer the further he stands, half his wind-up at the most.
    const comes = Math.min(lead / 2, r.weight === "boss" ? Math.max(40, (Math.abs(toward - base) / s + COIL.boss.pull) / RUSHES) : 40);
    const travel = c.blow - comes;
    const go = travel - t;
    switch (r.throws) {
      case "shot": {
        // The gun comes level, and is held dead still before it speaks.
        const at = Math.max(t, c.blow - SHOT.level - SHOT.still);
        const up = Math.max(20, c.blow - at - SHOT.still);
        if (!ALIGHT.has(artIdOf(r.id))) r.pose.cut(at, c.pose);
        r.tilt.to(at, up, -way * 2 * DEG, ease.out);
        r.squash.to(at, up, 0.03, ease.out);
        r.lunge.to(at, up, -way * 6 * s, ease.out);
        return;
      }
      case "throw": {
        const step = t + Math.max(20, lead - 80);
        const k = this.roomBack(r, this.lv(24) * s, this.lv(6 * DEG), 0);
        r.lunge.to(t, step - t, -way * this.lv(24) * s * k, ease.out).to(step, c.blow - step, way * 28 * s, ease.in);
        r.tilt.to(t, step - t, -way * this.lv(6 * DEG) * Math.max(0, k), ease.out).to(step, c.blow - step, way * 4 * DEG, ease.in);
        this.fx = this.fx.filter((f) => !(f.kind === "bottle" && f.who === r.who && f.t0 >= t));
        this.fx.push({ kind: "bottle", who: r.who, to: c.on, t0: step, t1: c.blow });
        // The bottle drawn back through the wind-up, and the arm out empty from the moment it leaves the hand, where that
        // painting is (art top-up 4's contact for the Bootlegger), so no second bottle stays in his hand while one flies.
        if (this.has(r, "contact")) r.pose.cut(t, this.raisePose(r)).cut(step, "contact");
        return;
      }
      case "bite": {
        const hop = this.lv(14) * own(r, 10) * s;
        r.squash.to(t, go * 0.6, this.lv(COIL.small.squash) * own(r, 11), ease.out).to(t + go * 0.6, go * 0.4, 0.12, ease.linear).to(travel, c.blow - travel, -0.05, ease.out);
        r.lunge.to(t, go, base - way * COIL.small.pull * own(r, 12) * s, ease.out).to(travel, c.blow - travel, toward, ease.in);
        r.lift.to(travel, (c.blow - travel) / 2, -hop, ease.out).to(travel + (c.blow - travel) / 2, (c.blow - travel) / 2, 0, ease.in);
        return;
      }
      default: {
        const k = COIL[r.weight];
        // Its weapon goes up for the blow's last 220 ms at most, stepping out of the row or winding up.
        if (r.throws === "raise") r.pose.cut(Math.max(c.raise, c.blow - RAISE_MS), this.raisePose(r));
        const big = r.weight === "heavy" || r.weight === "boss";
        // Drawn back fast to most of the way, then creeping the rest until the travel: still moving when it strikes.
        const fast = go * 0.6;
        const room = this.roomBack(r, this.lv(k.pull) * own(r, 12) * s, this.lv(k.lean) * own(r, 13), base);
        const pull = way * this.lv(k.pull) * own(r, 12) * s * room;
        const lean = way * this.lv(k.lean) * own(r, 13) * Math.max(0, room);
        r.lunge.to(t, fast, base - pull * 0.8, ease.out).to(t + fast, go - fast, base - pull, ease.linear).to(travel, comes, toward, comes > 40 ? ease.fall : ease.in);
        r.squash.to(t, fast, k.squash * 0.8, ease.out).to(t + fast, go - fast, k.squash, ease.linear).to(travel, c.blow - travel, 0, ease.in);
        r.tilt.to(t, fast, -lean * 0.8, ease.out).to(t + fast, go - fast, -lean, ease.linear).to(travel, comes, way * 2 * DEG, ease.in);
        if (comes > 40 && r.throws !== "raise") {
          // He comes in the painting he strikes in, his arm still drawn back, and strikes as he is there.
          r.pose.cut(travel, c.pose);
          r.coil = { ...c, comes: travel };
        }
        if (big) {
          const rise = this.lv(k.lift) * s;
          r.lift.to(t, fast, rise * 0.8, ease.out).to(t + fast, go - fast, rise, ease.linear).to(travel, c.blow - travel, 0, ease.in);
          // Coiled at the top: a tremble as it holds the weight up.
          r.shake = { t0: t + fast, ms: go - fast, amp: 1.5 * s, every: 40 };
        }
      }
    }
  }

  /**
   * How much of its wind-up's draw back (`pull` px) and lean back (`lean` radians) a figure, drawn `base` px toward its
   * victim, has room for before its back leaves the picture, as a share of both, 1 for all of it: below 0 it steps toward
   * its victim instead, as far as its painting needs to come back inside. The join's look (defect 5): the Bootlegger at
   * the right end of a row of eight wound up half out of the picture.
   */
  private roomBack(r: Rig, pull: number, lean: number, base: number): number {
    // One who has turned has the whole row behind him.
    if (this.turnedTo(r) === -1) return 1;
    const back = Math.max(...[r.rest, this.raisePose(r)].map((p) => this.env.back?.(r.who, p) ?? 0.3 * r.height));
    // Its back at rest, against the picture's edge behind it: what it may still move that way.
    const edge = r.side === -1 ? Math.min(this.width, this.picture.x + this.picture.w) : Math.max(0, this.picture.x);
    const room = (edge - (r.slot.final() - r.side * back)) * -r.side + base;
    const need = pull + Math.tan(lean) * r.height * 0.8;
    return need <= 0 || room >= need ? 1 : Math.max(-1, room / need);
  }

  /**
   * The frame a figure strikes in: Augie's is one fist and then the other (`boot`, `other`); a raise painter with its
   * contact painting strikes in it (art top-up 4: the blow landed, the weapon down); Dunne brings his down; a boss, and a
   * figure with a second attack painting (Ashworth), take their two by turns. `ahead`: the blow that many after the last.
   */
  private strikePose(a: Rig, ahead = 0, throws: Throw | null = a.throws): string {
    const hits = a.hits + ahead;
    if (a.who === "augie") {
      const now = a.pose.final();
      if (a.throws === null && now !== "idle" && now !== "hurt" && now !== a.rest && !FISTS.has(now)) return now;
      // What he has in his hand is in the hand of that one arm.
      if (a.holds !== null) return "boot";
      return (a.blows + ahead) % 2 === 0 && this.has(a, "other") ? "other" : "boot";
    }
    // The owner, 2026-12-07 (BRIEF 5.16): the raise through the wind-up, the contact painting on the blow's number.
    if ((throws === "raise" || throws === "throw") && this.has(a, "contact")) return "contact";
    if (a.id === "dunne") return "attack2";
    if (a.role === "boss" && BLOW_BY_BLOW.has(artIdOf(a.id))) return (a.blows + ahead) % 2 === 1 ? "attack1" : "attack2";
    if (a.role === "boss") return hits % 2 === 1 ? "attack1" : "attack2";
    if (this.has(a, "attack2")) return (a.blows + ahead) % 2 === 1 ? "attack" : "attack2";
    return "attack";
  }

  /** A raise painting's wind-up frame: Dunne's raised one, a boss's next, else the attack painting. */
  private raisePose(a: Rig): string {
    if (a.id === "dunne") return "attack1";
    if (a.role === "boss" && BLOW_BY_BLOW.has(artIdOf(a.id))) return (a.blows + 1) % 2 === 1 ? "attack1" : "attack2";
    if (a.role === "boss") return (a.hits + 1) % 2 === 1 ? "attack1" : "attack2";
    return "attack";
  }

  /**
   * Back to the slot, standing straight: from an Attack's approach over ui-v2's 200, else a step back. What already heads
   * home keeps going. `ms`: over as long as its painting's blend back to rest, slow at both ends, so feet and painting
   * come home as one move (the fast step home moved a striker's head 20 to 30 px in a frame).
   */
  private home(r: Rig, t: number, ms?: number): void {
    if (r.who !== "augie" || (!this.atWay && !this.gone)) this.turnsAbout(r, false, t);
    if (this.reduced) return;
    if (r.lunge.final() !== 0) r.lunge.to(t, ms ?? (r.approach !== 0 ? beat.back : beat.ret), 0, ms !== undefined ? ease.smooth : r.approach !== 0 ? ease.inOut : ease.out);
    for (const c of [r.squash, r.tilt, r.lift, r.spin, r.rise, r.nod]) if (c.final() !== 0) c.to(t, ms ?? beat.ret, 0, ms !== undefined ? ease.smooth : ease.out);
  }

  private flashAt(r: Rig, t: number): void {
    if (this.reduced || r.flash?.t0 === t || !this.mayFlash(t)) return;
    r.flash = { t0: t, t1: t + (this.level === "lively" ? 64 : 48) };
  }

  /** Whether anything may flash at `t`: no more than so many times a second (SPEC §8.1), and all that flashes at one moment is one flash. */
  private mayFlash(t: number): boolean {
    while (this.flashes.length > 0 && this.flashes[0]! <= t - 1000) this.flashes.shift();
    if (this.flashes.includes(t)) return true;
    if (this.flashes.length >= skin.motion.flashesPerSecond) return false;
    this.flashes.push(t);
    return true;
  }

  /**
   * The striker whose blow at `t` is marked where his fist, his boot or his weapon ends, or undefined for a mark at the
   * victim: what is thrown or shot lands on the victim, and an arm still up in a raise painting is not where its chop ends.
   */
  private struckAt(a: Rig | undefined, t: number): Who | undefined {
    if (a === undefined || a.throws === "shot" || a.throws === "throw") return undefined;
    const pose = a.pose.at(t);
    if (pose === "contact") return a.who;
    return a.throws !== "raise" && pose !== a.rest && pose !== "idle" ? a.who : undefined;
  }

  /**
   * A fall into the painting just cut to (art top-up 4): it starts where the painting before had its head and comes down
   * faster and faster (rig.ts `sample`'s `from`), landing with a squash and dust, and a heavy's or a boss's stage shake.
   */
  private fallInto(r: Rig, t: number, ms: number = FALL_MS): void {
    if (this.reduced || mannerOf(r.id) !== null) return;
    r.fall = { t0: t, ms };
    this.landsOn(r, t + ms);
  }

  /** The floor takes him: he gives a little, with dust, and the room feels a heavy one. */
  private landsOn(r: Rig, land: number): void {
    r.squash.set(land, 0.07).to(land, 220, 0, ease.out);
    this.dust(r, land, 1.4);
    const px = CLASS[r.weight].punch;
    this.punch(land, r.side === 1 ? -1 : 1, px * 0.4, px);
  }

  /** Struck down, he reels back over `ms` before he goes down (body.ts `reeling`), as far as the picture has room for. */
  private reel(r: Rig, t: number, ms: number): void {
    const px = REELS.back * r.height;
    const from = r.knock.at(t);
    r.pose.cut(t, "reels");
    r.tilt.to(t, ms / 2, 0, ease.out);
    r.knock.set(t, from).to(t, ms, from + px * Math.max(0, this.roomBack(r, px, 0, -from)), goneBack);
  }

  /** Dust at a figure's feet (4.9), `size` times half its width. */
  private dust(r: Rig, t: number, size: number): void {
    if (this.reduced || mannerOf(r.id) !== null) return;
    this.fx.push({ kind: "dust", who: r.who, t0: t, t1: t + 300, size });
  }

  /**
   * The stage punch (4.9): the picture and the figures jolt `px` toward the blow (a slam `down` px down too), shake back
   * once and settle over 260 ms. The motion look saw 3 px for one frame and nobody could: light jolts 4 to 10 px, lively
   * nearly twice that.
   */
  private punch(t: number, toward: 1 | -1, px: number, down = 0): void {
    if (this.reduced || px <= 0) return;
    const k = this.scale() * (this.level === "lively" ? 1.8 : 1);
    this.punches.push({ t0: t, dx: toward * px * k, dy: down * k });
  }

  /** How far the stage punch has the picture moved at `t`, in px: a damped shake, at its full size on the blow's frame. */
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

  /** Whether a hit pause holds at `t` (lively holds the room's idles through it). */
  pausedAt(t: number): boolean {
    return this.pauses.some((p) => t >= p.t0 && t < p.t1);
  }

  /**
   * A hit (§8.5; notes/motion-design.md 4.6, 4.7): the attacker's blow lands on the cue's first frame, the frame its
   * number shows; both hold for the hit pause; the victim takes the knock and lean of its class, scaled by the damage,
   * and recovers. Block that stops it whole is a brace with a guard mark, and the attacker bounces off. `dur` is the
   * hit's window, after which the attacker returns.
   */
  hit(target: Who, amount: number, absorbed: number, attacker: Who | null, t: number, dur: number, fells: Fells | null = null): void {
    const v = this.rigs.get(target);
    const a = attacker === null || attacker === target ? undefined : this.rigs.get(attacker);
    const aw = a?.weight ?? null;
    const through = Math.max(0, amount - absorbed);
    const whole = through === 0;
    const struck = { whole, shot: a?.throws === "shot", fells };
    const hs = stopOf(amount, aw, struck);
    // He who fells a boss holds his fist out till he goes down, takes it back as he does, and stands over him until he lies.
    const down = fells !== null && fells !== "augie" && v?.role === "boss" && a?.who === "augie" ? t + hs + BOSS_LANDS_MS - FALL_LANDS_MS : null;
    if (down !== null) dur = hs + BOSS_LANDS_MS + STANDS_OVER;
    // He turns to whom he strikes, whatever he was at: never a fist one way and the man on the other.
    if (a !== undefined && v !== undefined) this.turnsAbout(a, this.wayTo(a, v, t) === -1, t - TURNS);
    // The way the blow travels on screen: the way the attacker has turned, else away from the victim's foes.
    const toward: 1 | -1 = a !== undefined ? this.strikesTo(a) : v !== undefined ? (this.roomsWay(v, t) ?? (v.side === 1 ? -1 : 1)) : 1;
    // Another blow of this act still to come: the victim holds, and recovers once after the last (4.6).
    const more = a !== undefined && a.strikes > 1;
    // Another blow on the victim soon after, by anyone (the cellar's rats one after another): its painting holds to it.
    const next = this.nextOn !== null && this.nextOn > t ? this.nextOn : null;
    this.nextOn = null;
    let pose: string | null = null;
    if (a !== undefined) {
      a.strikes = Math.max(0, a.strikes - 1);
      a.hits++;
      a.blows++;
      a.coil = null;
      a.arm = null;
      pose = this.strikePose(a);
      if (FISTS.has(pose) && a.approach !== 0 && v !== undefined && this.stoopsTo(a, v)) pose = "low";
      a.pose.cut(t, pose);
    }
    const by = this.struckAt(a, t);
    // The victim first: the blow is aimed at it as it is drawn on the number's frame. The striker's marks still go under
    // the victim's (`marks`).
    // On the blow of the largest size nothing else hangs on him.
    if (fells !== null && amount >= HUGE) this.fx = this.fx.filter((f) => f.kind !== "stamp" || f.who !== target);
    const marks = this.fx.length;
    if (v !== undefined) {
      this.flinch(v, t);
      const n = attacker !== null && v.chain.by === attacker && t <= v.chain.until ? v.chain.n + 1 : 1;
      v.chain = { by: attacker, n, until: t + dur + 60 };
      v.took = { t, amount, absorbed, by: attacker, hs, fells: fells !== null };
      v.taken++;
      const heavy = heavyBlow(amount, aw) && !whole;
      this.react(v, { t, amount, through, hs, kill: fells !== null, n, toward, heavy, until: more ? t + dur : null, ...(target === "augie" && !whole ? { turns: t + dur } : {}), next, by });
      // The stage punch: a heavy or a boss slams (down too), a big blow by anyone jolts.
      if (!whole) {
        const px = joltOf(amount, aw, struck);
        this.punch(t, toward, px, aw === "heavy" || aw === "boss" ? px * 0.5 : 0);
      }
    }
    // His next blow: he goes on to the man it is on, or draws back for it from the one he has hit; where it comes later, he
    // waits here for it, on his feet (`ahead`).
    const coming = this.nextBlow;
    this.nextBlow = null;
    const goesOn = a?.who === "augie" && (a.throws === "sweep" || a.throws === "blow") && coming !== null && !this.reduced;
    const onward = goesOn && coming.t - t - hs <= BETWEEN.quick && this.comesTo(a, coming, t + LEAVES * (coming.t - t)) ? coming : null;
    const stands = goesOn && onward === null && a.approach !== 0 && this.staysFor(a, coming, t + dur);
    const last = coming === null || coming.extra === true;
    if (a?.who === "augie") this.waits = stands ? t + dur : null;
    if (a?.who === "augie") this.laid = onward === null ? null : { t: onward.t, from: t, on: onward.on };
    if (a !== undefined && pose !== null) {
      if (a.holds !== null && a.holds.until === Number.POSITIVE_INFINITY && last) this.doneWith(a, a.holds, t, dur, toward);
      if (!this.reduced) {
        this.strike(a, v, t, hs, dur, whole, this.blendMs(a, pose, a.rest), more, marks, stands ? "here" : onward, down);
        if (down !== null && onward === null) a.pose.cut(down, "idle", FIST_BACK);
      }
      // Another blow to come: a contact painter raises its weapon again as it draws back for it, blended until its next
      // blow cuts in.
      if (more && !this.reduced && a.pose.at(t) === "contact") a.pose.cut(t + hs + 40, this.raisePose(a), Math.min(this.blendMs(a, "contact", this.raisePose(a)), Math.max(60, dur - hs - 60)));
      // Home in its rest painting, blended from the blow's by how far its head goes (the owner, 2026-12-07, BRIEF 5.16:
      // "the same for attacking"), where the fast return moved it 20 to 40 px in a frame. Augie walks back from his
      // approach in his walking painting and takes his step's pose as he arrives, as on any walk.
      if (this.reduced) {
        a.pose.cut(t + Math.max(dur, beat.reducedHold), a.rest);
        if (a.who === "augie") this.turnsAbout(a, false, t + Math.max(dur, beat.reducedHold));
      } else if (onward !== null) {
        const free = onward.t - t - hs;
        if (onward.on !== target || (pose !== "low" && free >= AGAIN.least)) {
          a.pose.cut(t + hs, "idle", Math.min(this.blendMs(a, pose, "idle"), Math.max(60, free - AGAIN.into)));
          a.arm = { from: Math.max(t + hs, onward.t - COCKS), blow: onward.t, pose: this.strikePose(a, 1) };
        }
      }
      else if (stands) a.pose.cut(t + dur, "idle", this.blendMs(a, a.pose.final(), "idle"));
      else if (a.approach !== 0) a.pose.cut(t + dur, "idle", this.blendMs(a, a.pose.final(), "idle")).cut(t + dur + this.wayHome(a, t + dur), a.rest, this.blendMs(a, "idle", a.rest));
      else a.pose.cut(t + dur, a.rest, a.throws === "shot" ? SHOT.sinks : this.blendMs(a, a.pose.final(), a.rest));
    }
    if (v !== undefined) this.rewind(v, t + hs + CLASS[v.weight].hold);
  }

  /** Which way a room's blow that lands on `v` at `t` goes: away from where in the room it comes from; null for one that comes down on him, or is none. */
  private roomsWay(v: Rig, t: number): 1 | -1 | null {
    const f = this.fx.find((f) => f.kind === "room" && f.lands === t);
    if (f?.kind !== "room") return null;
    const off = v.slot.at(t) - f.by.from.x;
    return Math.abs(off) < 0.3 * v.height ? null : off > 0 ? 1 : -1;
  }

  /** His last blow of a play with what he `held` lands at `t`: it breaks on the man, or goes back where it came from as he turns for home. */
  private doneWith(a: Rig, held: NonNullable<Rig["holds"]>, t: number, dur: number, toward: 1 | -1): void {
    const colours = USES[held.thing].breaks;
    if (this.reduced || colours === undefined) {
      const over = this.reduced ? Math.max(dur, beat.reducedHold) : dur + (a.approach !== 0 ? 0.3 * this.walkBack(a) : 0);
      a.holds = { ...held, until: t + over };
      return;
    }
    a.holds = { ...held, until: t + BREAKS.meets, breaks: true };
    this.fx.push({ kind: "shards", who: a.who, t0: t, t1: t + BREAKS.falls, toward, colours });
  }

  /**
   * How far an enemy's blow at `t` lunges so its painting's weapon end lands `OVERLAP_PX` into its victim as the victim
   * is drawn then: its knock, its shake and its painting on the frame the number shows, the striker's own lean and
   * stretch carrying its weapon end (actors.ts `tip`). Null until both paintings are loaded. The owner's staging (BRIEF
   * 5.4): a blow reaches the man it hits.
   */
  private meet(a: Rig, v: Rig, t: number): number | null {
    const way = this.strikesTo(a);
    if (!this.faces(a, v)) return null;
    const pose = a.pose.at(t);
    const end = this.ends(a, pose);
    if (end === null) return null;
    // As rig.ts `sample` draws them (the idles left out): the feet, the stretch, the lean, the last two of a living man
    // only, and who is none gives less way.
    const alive = (r: Rig) => mannerOf(r.id) === null;
    const squash = (r: Rig) => (alive(r) ? r.squash.at(t) : 0);
    const lean = (r: Rig) => (alive(r) ? r.side * r.tilt.at(t) : 0);
    const off = (r: Rig) => r.dy.at(t) + (alive(r) ? r.lift.at(t) : 0);
    const feet = (r: Rig, lunge: number) => r.slot.at(t) + r.side * (lunge - (mannerOf(r.id)?.gives ?? 1) * r.knock.at(t)) + (alive(r) ? shakeAt(t, r.shake) : 0);
    const sx = (r: Rig) => (1 + squash(r) * 0.6) * r.grow.at(t);
    const sy = (r: Rig) => (1 - squash(r)) * r.grow.at(t);
    // How high it comes in, on the man as he is drawn; and where his body begins there.
    const up = end.up * sy(a);
    const on = v.feetY + off(v) - (a.feetY + off(a) - up);
    const behind = this.facing(v, v.pose.at(t), way, on / sy(v));
    if (behind === null) return null;
    const front = feet(v, v.lunge.at(t)) - way * behind * sx(v) + Math.sin(lean(v)) * on;
    const target = front + way * this.into(a);
    const still = feet(a, 0) + way * end.ahead * sx(a) + Math.sin(lean(a)) * up;
    return (target - still) * a.side;
  }

  /**
   * The attacker's blow (4.6): contact on `t`, the hold, the follow-through; home in the act's tail, over `homeMs`, or at a
   * walk from a step out of the row once `more` blows are done. Its marks go in at `marks`, under its victim's. `next`:
   * the next blow of Augie's, which he goes straight on to, or "here" for one he waits for where he is. `down`: when the boss it fells goes down, his
   * fist coming off him.
   */
  private strike(a: Rig, v: Rig | undefined, t: number, hs: number, dur: number, whole: boolean, homeMs: number, more: boolean, marks: number, then: Coming | "here" | null, down: number | null): void {
    const next = then === "here" ? null : then;
    const s = this.scale();
    let at = marks;
    const mark = (f: Fx) => this.fx.splice(at++, 0, f);
    // A walk back from the blow before (another hit of this play) never starts: this blow lands first.
    if (a.walk !== null && a.walk.t0 >= t) a.walk = null;
    const c = CLASS[a.weight];
    const big = a.weight === "heavy" || a.weight === "boss";
    const augie = a.who === "augie";
    const way = this.turnedTo(a);
    // Contacts of several blows alternate high and low, and the lean with them.
    const alt = a.hits > 1 ? (a.hits % 2 === 0 ? -1.5 : 1.5) * DEG : 0;
    const kind = a.throws ?? "blow";
    if (kind === "shot") {
      // No lunge: the gun kicks back. Its star lights the room and everybody in it for as long as it stands, then the lamp
      // is slow to come back, and smoke stands where the gun was.
      a.lunge.set(t, -way * this.lv(a.hits > 1 ? 10 : 16) * s).to(t + hs, 200, 0, ease.out);
      a.tilt.set(t, -way * this.lv(5 * DEG)).to(t + hs, 200, 0, ease.out);
      if (this.mayFlash(t)) mark({ kind: "glare", who: a.who, t0: t, t1: t + SHOT.star, by: SHOT.lights });
      mark({ kind: "veil", who: a.who, t0: t + SHOT.star, t1: t + SHOT.star + SHOT.dims, holds: 0, dark: 0.2 });
      mark({ kind: "smoke", who: a.who, t0: t, t1: t + SHOT.smoke });
      if (v !== undefined) mark({ kind: "tracer", who: a.who, to: v.who, t0: t, t1: t + SHOT.streak });
      mark({ kind: "muzzle", who: a.who, t0: t, t1: t + SHOT.star });
      this.home(a, t + dur, homeMs);
      return;
    }
    if (kind === "throw") {
      if (a.holds !== null && v !== undefined) {
        mark({ kind: "blast", who: v.who, t0: t, t1: t + SHOT.smoke });
        if (this.mayFlash(t)) mark({ kind: "glare", who: v.who, t0: t, t1: t + SHOT.star, by: SHOT.lights });
        mark({ kind: "veil", who: v.who, t0: t + SHOT.star, t1: t + SHOT.star + SHOT.dims, holds: 0, dark: 0.2 });
      }
      // The bottle landed: the thrower steps back.
      a.lunge.to(t + hs, 200, 0, ease.out);
      a.tilt.to(t + hs, 200, 0, ease.out);
      return;
    }
    // Block repels the blow: the recoil runs 40% further and starts 60 ms sooner.
    const recoilAt = t + (whole ? Math.max(10, hs - 60) : hs);
    let reach: number;
    let back: number;
    let met: number | null = null;
    // The next man of his, and how far he goes to him.
    const nv = next === null || next.on === v?.who ? undefined : this.rigs.get(next.on);
    const to = nv === undefined || next === null ? a.approach : this.approachTo(a, nv, false, undefined, next.t);
    if (augie && kind === "sweep" && a.approach === 0 && (next === null || (nv !== undefined && to === 0))) {
      if (a.swept) return;
      a.swept = true;
      reach = way * 40 * s;
      back = reach;
      a.lunge.set(t, reach);
      a.tilt.set(t, way * this.lv(5 * DEG));
      mark({ kind: "smear", who: a.who, t0: t, t1: t + 70 });
      return;
    }
    // The body on the blow first: an enemy's weapon end is aimed with its lean and stretch.
    if (kind === "raise" && a.pose.at(t) !== "contact") {
      // The chop: the raised weapon comes down, the whole figure dropping over it. A contact painting shows the blow
      // landed itself, so it strikes as a blow does.
      a.tilt.set(t, way * (this.lv(10 * DEG) + alt)).to(recoilAt, 180, way * this.lv(2 * DEG), ease.out);
      a.lift.set(t, 10 * s).to(recoilAt, 180, 0, ease.out);
      a.squash.set(t, 0.08).to(recoilAt, 180, 0, ease.out);
      if (big) this.dust(a, t, 0.8);
    } else if (big) {
      // The slam: down onto the blow, dust at the front foot.
      a.tilt.set(t, way * (this.lv(7 * DEG) + alt)).to(recoilAt, 180, way * this.lv(2 * DEG), ease.out);
      a.lift.set(t, 6 * s).to(recoilAt, 180, 0, ease.out);
      a.squash.set(t, 0.1).to(recoilAt, 220, 0, ease.out);
      this.dust(a, t, 1);
    } else {
      a.tilt.set(t, way * (this.lv(6 * DEG) + alt)).to(recoilAt, 120, way * this.lv(1.5 * DEG), ease.out);
      a.lift.set(t, 0);
      // Stretched along the blow.
      a.squash.set(t, -STRETCH).to(recoilAt, 120, 0, ease.out);
      if (kind === "bite") this.dust(a, t, 0.5);
    }
    if (augie && a.approach !== 0) {
      // From an approach, the blow is a step in, as far as the man gives under it; he holds the punch through the recovery
      // and walks back at once.
      const step = this.stepIn();
      met = v === undefined || a.pose.at(t) === "low" ? null : this.meet(a, v, t);
      reach = a.approach + way * (met === null ? step : Math.max(-step, Math.min((v?.took?.fells === true ? FOLLOWS.falls : FOLLOWS.gives) * step, way * (met - a.approach))));
      back = a.approach;
    } else {
      // An enemy's lands in its victim as drawn on the number's frame, from a step out or from where it stood (BRIEF 5.4).
      met = !augie && v !== undefined ? this.meet(a, v, t) : null;
      reach = met ?? this.blowReach(a, v, a.pose.at(t));
      back = a.approach + (reach - a.approach) * (whole ? 0.44 : 0.6);
    }
    a.lunge.set(t, reach);
    if (v !== undefined && met !== null && Math.abs(met - reach) < 2 * s) for (const f of this.fx) if ((f.kind === "impact" || f.kind === "guard") && f.t0 === t && f.who === v.who) f.aimed = true;
    // The recoil runs on, fast then slow, until the hit's window ends and it goes home: it never stands at the end of its
    // blow (the paintings stage: a Goon whose blow Block stopped stood 200 ms at the end of its recoil).
    if (whole) a.lunge.to(recoilAt, Math.max(120, t + dur - recoilAt), back, ease.out);
    else a.lunge.to(t + hs, 40, reach + way * 6 * s, ease.out).to(t + hs + 40, Math.max(120, dur - hs - 40), back, ease.out);
    if (down !== null) {
      a.lunge.to(down, FIST_BACK, a.approach, ease.inOut);
      a.tilt.to(down, FIST_BACK, 0, ease.inOut);
    }
    mark({ kind: "smear", who: a.who, t0: t, t1: t + 70 });
    if (!augie && a.approach !== 0) {
      // Out of the row: it holds there for its act's next blow, and walks home after its last.
      if (!more) this.walkHome(a, t + dur, homeMs);
    } else if (augie && next !== null && nv === undefined) {
      // The same man again: he draws back from this blow, leaning away, and goes in with the other fist, which lands on its number.
      const free = next.t - recoilAt;
      const low = a.pose.at(t) === "low";
      const from = low || free < AGAIN.least ? reach - way * 0.4 * this.stepIn() : a.approach - way * this.lv(AGAIN.back) * s;
      this.drawsBack(a, recoilAt, next.t, from, low ? reach : a.approach + way * COMES.share * this.stepIn(), low ? this.lv(3 * DEG) : -this.lv(AGAIN.lean));
    } else if (augie && next !== null) {
      // From the man he hit straight on to the next, in strides, drawn back as he gets there.
      const t0 = t + Math.min(hs + 20, LEAVES * (next.t - t));
      const total = Math.max(80, next.t - t0);
      const wind = Math.min(90, total * DRAWS);
      const go = total - wind;
      const n = Math.max(1, Math.round(go / DASH.stride));
      const there = this.wayTo(a, nv!, next.t);
      this.turnsAbout(a, there === -1, t0);
      a.lunge.to(t0, go, to, strides(n)).to(t0 + go, wind, to - there * this.lv(16) * s, ease.out);
      this.stride(a, t0, go, n);
      a.tilt.to(t0, Math.min(60, go / 2), there * this.lv(5 * DEG), ease.out).to(t0 + go, wind, -there * this.lv(4 * DEG), ease.out);
      a.squash.to(t0, 80, 0, ease.out);
      a.approach = to;
    } else if (then === "here") {
      a.tilt.to(t + dur, 160, 0, ease.inOut);
      a.squash.to(t + dur, 160, 0, ease.out);
    } else if (a.approach !== 0) {
      this.walksBack(a, t + dur);
    } else if (kind !== "sweep") this.home(a, t + dur, homeMs);
  }

  /**
   * A victim's reaction to a hit (4.7): by its class, scaled by the damage, built by blows in a row, larger for a kill.
   * `until` holds the knock and the painting for another blow of this act; what gets through to Augie bends him double at
   * least until the striker `turns` for home; `next` holds the painting alone for the next
   * blow on it by anyone, when that lands soon after the painting would cut back (a rat's bite after a rat's bite).
   */
  private react(v: Rig, h: { readonly t: number; readonly amount: number; readonly through: number; readonly hs: number; readonly kill: boolean; readonly n: number; readonly toward: 1 | -1; readonly heavy: boolean; readonly until?: number | null; readonly turns?: number; readonly next?: number | null; readonly by?: Who | undefined }): void {
    const t = h.t;
    const c = CLASS[v.weight];
    // With another blow coming, the painting holds until it lands (it cuts again there), and so do the knock and lean.
    const cut = h.until != null ? h.until : Math.max(t + Math.max(beat.reducedHold, h.hs + c.hold), h.turns ?? 0);
    const back = h.until == null && h.next != null && h.next - cut < HOLD_GAP ? Math.max(cut, h.next + 1) : cut;
    // The owner, 2026-12-07 (BRIEF 5.16), with art top-up 4's paintings where they are: a hit of 15 or more that gets
    // through puts Augie on one knee (his stagger), and one Block stops whole meets his guard.
    // When it comes into its rest painting: later than `back` through a recover painting.
    let home = back;
    if (h.through > 0) {
      // A man hit in his chair is rocked in it: his flinch is painted on his feet.
      const hurt = v.rest === "seated" && !h.kill ? v.rest : h.through >= STAGGER_AT && this.has(v, "stagger") ? "stagger" : hurtPose(v);
      v.pose.cut(t, hurt);
      // A kill holds the painting into the fall (`hp`): no way back to rest.
      if (!h.kill) home = this.backToRest(v, hurt, back);
      this.flashAt(v, t);
    } else if (this.has(v, "guard")) {
      v.pose.cut(t, "guard");
      home = this.backToRest(v, "guard", back);
    }
    if (this.reduced) return;
    // On his way to his new place in the row he stands where the blow finds him, and goes on when he is over it.
    if (v.who !== "augie" && !h.kill && !v.slot.still(t) && v.standsAt <= t) {
      const x = v.slot.final();
      v.slot.set(t, v.slot.at(t));
      this.closesUp(v, x, home);
    }
    const by = h.by === undefined ? {} : { by: h.by };
    const s = this.scale();
    // Struck in the back he goes the other way.
    const goes = h.toward === v.side ? -1 : 1;
    // Several blows in a row land high and low by turns.
    const high = h.n > 1 ? (h.n % 2 === 0 ? 0.55 : 0.7) : c.high;
    this.pauses.push({ t0: t, t1: t + h.hs });
    if (h.through === 0) {
      // Blocked whole: a brace into the blow, no flash; a guard mark where it landed. One with no guard painting (every
      // enemy) braces twice as hard and leans into it, so it still visibly takes the blow (the join's look, defect 8: the
      // Peacoat stood in his idle under "-12 · BLOCKED 12", 6 px and 2 degrees).
      const firm = this.has(v, "guard") ? 1 : 2;
      const settle = firm === 1 ? 200 : 300;
      v.knock.set(t, goes * this.lv(c.blocked * firm) * s).to(t + h.hs, settle, 0, ease.out);
      v.squash.set(t, 0.05 * firm).to(t + h.hs, settle, 0, ease.out);
      v.tilt.set(t, goes * (firm === 1 ? 2 * DEG : this.lv(4 * DEG))).to(t + h.hs, settle, 0, ease.out);
      v.shake = { t0: t, ms: h.hs, amp: (c.shake / 2) * s, every: c.every };
      this.fx.push({ kind: "guard", who: v.who, t0: t, t1: t + 160, high, toward: h.toward, ...by });
      return;
    }
    // Every hit knocks at least three quarters of its class's size, a hit of 12 or more the whole (the motion look:
    // the commonest blow knocked Augie 18 px, against 24 before the classes).
    const dmg = 0.75 + 0.25 * Math.min(1, h.amount / 12);
    const build = Math.min(2.5, 1 + 0.5 * (h.n - 1));
    const part = h.through < h.amount ? Math.max(0.4, h.through / h.amount) : 1;
    const shot = v.took?.t === t && v.took.by !== null && this.rigs.get(v.took.by)?.throws === "shot";
    const k = dmg * (h.kill ? 1.5 : 1) * (shot ? SHOT.throws : 1) * build * part;
    const end = h.until ?? t + h.hs;
    const knock = goes * this.lv(c.knock * k) * s;
    const lean = -goes * this.lv(c.lean * Math.min(k, 2));
    if (h.until != null) {
      // Another blow of this act to come: it keeps giving ground, a fifth further, until that one lands, never frozen
      // in its painting between them (the paintings stage: Augie stood 200 ms still between a burst's shots).
      v.knock.set(t, knock).to(t + h.hs, h.until - t - h.hs, knock * 1.2, ease.out).to(end, c.recover, 0, ease.out);
      v.tilt.set(t, lean).to(t + h.hs, h.until - t - h.hs, lean * 1.2, ease.out).to(end, c.recover, 0, ease.out);
    } else {
      // A painting held to the next blow on it recovers more slowly, still straightening when that lands (the cellar's
      // rats, the boss's men one after another: Augie stood 200 ms still in his hurt painting between them). One that
      // comes back through its recover painting gets its feet back as it comes into its rest painting, one move.
      const recover = Math.max(c.recover, home - end);
      const e = recover > c.recover ? ease.soft : ease.out;
      v.knock.set(t, knock).to(end, recover, 0, e);
      v.tilt.set(t, lean).to(end, recover, 0, e);
    }
    v.squash.set(t, STRETCH).to(end, c.hold, 0, ease.out);
    v.shake = { t0: t, ms: h.hs, amp: c.shake * (this.level === "lively" ? 1.3 : 1) * s, every: c.every };
    if (v.weight === "small") {
      // A rat is thrown: a hop and a turn in the air, and dust where it lands.
      v.lift.set(t, 0).to(t, 80, -this.lv(16) * s, ease.out).to(t + 80, 80, 0, ease.in);
      v.spin.set(t, -this.lv(0.14)).to(end, c.recover, 0, ease.out);
      this.dust(v, t + 160, 0.6);
    }
    // The painting's change back to rest is blended (`backToRest`), slow as it lands: no settle on top of it, whose 3%
    // squash cut in at once dropped the head 10 px in a frame.
    if (part < 1) this.fx.push({ kind: "guard", who: v.who, t0: t, t1: t + 160, high: high + 0.12, toward: h.toward, ...by });
    // Radius 26 px at light, 34 at lively, held full for two frames at 30 a second: the look found the 18 px star a speck
    // under the paper flash.
    // From a hard blow on it grows to twice that.
    const size = (this.level === "lively" ? 34 : 26) * (0.8 + 0.4 * Math.min(1, h.amount / 12)) * (1 + beyondHard(h.amount)) * (h.kill ? 1.4 : 1);
    this.fx.push({ kind: "impact", who: v.who, t0: t, t1: t + (h.kill ? 200 : 150), high, size, kill: h.kill, toward: h.toward, ...by });
    if (h.heavy) this.dust(v, t, 1);
    if (h.amount >= HUGE && !this.fx.some((f) => f.kind === "veil" && f.t0 === t)) this.fx.push({ kind: "veil", who: v.who, t0: t, t1: t + h.hs + 260, holds: h.hs, dark: 0.34 });
  }

  /** An `hp` event: a fall to 0 makes its hit a kill's and holds the hurt pose; Bleeding winces; a heal straightens. */
  hp(who: Who, cause: "damage" | "bleeding" | "heal", after: number, t: number, laid = false): void {
    const r = this.rigs.get(who);
    if (r === undefined) return;
    // What was laid before him has done it, and nobody touched him (mechanics case/lays.ts): his head goes down and his arms sink, and `defeat` has him go from there.
    if (after <= 0 && laid && this.env.jointed?.(who as number, "beaten") === true) {
      r.gaveUp = true;
      r.pose.cut(t, "beaten");
      return;
    }
    if (after <= 0 && cause !== "heal") {
      const took = r.took;
      if (cause === "damage" && took !== null && took.t === t && !took.fells && !this.reduced) {
        // A killing blow knocks half as far again, with a bigger mark and ink flecks; lively punches every kill.
        this.fx = this.fx.filter((f) => !((f.kind === "impact" || f.kind === "guard") && f.who === who && f.t0 === t));
        const a = took.by === null ? undefined : this.rigs.get(took.by);
        const toward: 1 | -1 = a !== undefined ? this.strikesTo(a) : r.side === 1 ? -1 : 1;
        const by = this.struckAt(a, t);
        this.react(r, { t, amount: took.amount, through: Math.max(0, took.amount - took.absorbed), hs: took.hs, kill: true, n: r.chain.n, toward, heavy: heavyBlow(took.amount, a?.weight ?? null), by });
      }
      // Hold the hurt pose (Augie's stagger, if the blow put him on a knee) into the fall (killed) or the loss: this drops
      // the hit's return to idle. Augie sags as he goes, on through the loss until the ink closes, never standing frozen
      // (the paintings stage's strips: 130 ms still on one knee before the loss, and 100 ms after it).
      r.pose.cut(t, r.pose.at(t) === "stagger" ? "stagger" : hurtPose(r));
      if (who === "augie" && !this.reduced) {
        r.squash.to(t + 200, 1400, 0.08, ease.soft);
        r.tilt.to(t + 200, 1400, 4 * DEG, ease.soft);
      }
      return;
    }
    if (cause === "bleeding") {
      this.fx.push({ kind: "drip", who, t0: t, t1: t + beat.drip });
      const lively = this.level === "lively";
      // A wince on its number: its hurt painting a moment, doubling over, a small step back, no shake. The motion look
      // saw a -5 land on Hale in his wind-up with no flinch at all.
      if (!this.reduced) {
        const k = lively ? 1.4 : 1;
        r.tilt.to(t, 90, 4 * DEG * k, ease.out).to(t + 90, 240, 0, ease.inOut);
        r.squash.to(t, 90, 0.045 * k, ease.out).to(t + 90, 240, 0, ease.inOut);
        r.knock.to(t, 90, 8 * k * this.scale(), ease.out).to(t + 90, 240, 0, ease.inOut);
      }
      if (after > 0) {
        const back = t + Math.max(beat.reducedHold, lively ? 180 : 140);
        // Its raise due before it would stand a moment at rest goes on from the wince (the motion merge, 2026-12-08: the
        // Bookkeeper's tick 150 ms before his blow drew his hurt painting, a frame of idle, then his contact, no raise).
        const c = r.coil;
        const raiseAt = c === null || r.throws !== "raise" || this.reduced || c.blow - RAISE_MS >= back + REST_MIN ? null : Math.min(back, Math.max(t + WINCE_MIN, c.blow - RAISE_MS));
        if (raiseAt !== null && raiseAt < c!.blow) r.pose.cut(t, hurtPose(r)).cut(raiseAt, this.raisePose(r));
        // Else back to rest blended, as after a blow (a wince is brief: no recover painting).
        else r.pose.cut(t, hurtPose(r)).cut(back, r.rest, this.reduced ? undefined : this.blendMs(r, hurtPose(r), r.rest));
        if (lively) this.flashAt(r, t);
      }
      this.rewind(r, t + 160);
    } else if (cause === "heal" && !this.reduced) {
      r.squash.to(t, beat.heal * 0.4, -0.04, ease.out).to(t + beat.heal * 0.4, beat.heal * 0.6, 0, ease.inOut);
    }
  }

  /** Block: a gain braces the figure, a little down into its knees. Block itself is drawn on the plate (ui-v2 D6), never on the stage. */
  block(who: Who, delta: number, t: number): void {
    const r = this.rigs.get(who);
    if (r === undefined || delta <= 0 || this.reduced || r.leaveAt !== null) return;
    const deep = (r.who === "augie" ? 0.05 : 0.04) * (this.level === "lively" ? 1.4 : 1);
    r.squash.to(t, 90, deep, ease.out).to(t + 90, 200, 0, ease.out);
    r.lift.to(t, 90, 4 * this.scale(), ease.out).to(t + 90, 200, 0, ease.out);
    this.rewind(r, t + 290);
  }

  /** A status lands (§8.5 `status`): its stamp slams onto the figure, which reacts as the status says (4.7). */
  status(who: Who, status: StatusId, delta: number, t: number): void {
    const r = this.rigs.get(who);
    if (r === undefined || delta <= 0) return;
    this.fx.push({ kind: "stamp", who, glyph: status, t0: t, t1: t + beat.stampLand + beat.stampHold + beat.stampDrop });
    if (this.reduced) return;
    const at = t + beat.stampLand;
    const s = this.scale();
    const k = this.level === "lively" ? 1.4 : 1;
    switch (status) {
      case "exposed":
        // A stagger.
        r.knock.to(at, 60, 10 * s * k, ease.out).to(at + 60, 220, 0, ease.inOut);
        r.tilt.to(at, 60, -3 * DEG * k, ease.out).to(at + 60, 220, 0, ease.inOut);
        break;
      case "shaken":
        // A tremble.
        r.shake = { t0: at, ms: 420, amp: 2 * s * k, every: 25 };
        r.squash.set(at, 0.02 * k).to(at, 420, 0, ease.out);
        break;
      case "grit":
        // It grows: a stretch up and a lift, growing on a little more, then a settle (never held still: the paintings
        // stage's captures saw 133 ms of Augie frozen tall).
        r.squash.to(at, 120, -0.04 * k, ease.out).to(at + 120, 120, -0.05 * k, ease.linear).to(at + 240, 240, 0, ease.inOut);
        r.lift.to(at, 120, -4 * s * k, ease.out).to(at + 120, 120, -5.5 * s * k, ease.linear).to(at + 240, 240, 0, ease.inOut);
        break;
      case "bleeding":
        r.knock.set(at, 6 * s * k).to(at, 200, 0, ease.out);
        this.fx.push({ kind: "drip", who, t0: at, t1: at + beat.drip });
        break;
    }
    this.rewind(r, at + 280);
  }

  /**
   * A wave comes in (rules 176-182): its waiting figures are the enemies now, and its arrivals walk in from where they
   * waited, else from where each says it comes in (`arrived.from`: the wave's way in), else from the right edge (ui-v2
   * section 9). A wave with nobody in it (rule 55's cap; game2-check) leaves nothing behind for a later arrival.
   */
  waveIn(wave: number, t: number): void {
    this.cameIn.add(wave);
    const arriving = this.arriving ?? Number.POSITIVE_INFINITY;
    this.arriving = null;
    this.dropEntries(t);
    const waited: (Stand & { readonly height: number; readonly key: Who })[] = [];
    for (const [who, r] of this.rigs)
      if (r.kind === "waiting" && r.wave === wave) {
        // One that no arrival will take (rule 55's cap) fades out; with no motion each is simply gone, its arrival standing
        // in its slot at once.
        if (this.reduced || waited.length >= arriving) {
          this.letGo(who, t);
          continue;
        }
        waited.push({ x: r.slot.at(t), y: r.feetY + r.dy.at(t), scale: 1, height: r.height * r.grow.at(t), key: who });
        // It stands where it waited until its arrival walks in from there (`walkIn`), the arrivals coming in one by one:
        // deleted here, each after the first vanished from its spot for 200 to 365 ms first (the join's look). One its
        // arrival never takes fades out by `WAVE_HOLD`.
        r.leaveAt = t + WAVE_HOLD;
        r.alpha.set(t + WAVE_HOLD - beat.enter, 1).to(t + WAVE_HOLD - beat.enter, beat.enter, 0, ease.in);
      }
    this.entries = waited;
  }

  /** Forgets the spots a wave still had to walk in from: a waiting figure still standing on one fades out from `t`. */
  private dropEntries(t: number): void {
    for (const e of this.entries) if (e.key !== undefined) this.letGo(e.key, t);
    this.entries = [];
  }

  /** A waiting figure no arrival takes fades out where it stands from `t` (gone at once with no motion). */
  private letGo(who: Who, t: number): void {
    const r = this.rigs.get(who);
    if (r === undefined || r.kind !== "waiting") return;
    if (this.reduced || this.snapped) {
      this.rigs.delete(who);
      return;
    }
    r.alpha.to(t, beat.enter, 0, ease.in);
    r.leaveAt = t + beat.enter;
  }

  /**
   * A beat opens (rule 183). With a new picture, the cut (ui-v2 section 9; encounter v2 2.6): the stage dips to the
   * skin's dip colour, the people are restaged in its hold, and it comes up on the new picture. Play does not stop.
   */
  beatOpened(place: Place | null, t: number): void {
    if (place === null || this.reduced || (place.plate === this.placeNow.plate && place.mirror === this.placeNow.mirror)) return;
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

  /** A bystander flinches when a hit lands within a figure's width of it (ui-v2 section 9). */
  private flinch(v: Rig, t: number): void {
    if (this.reduced) return;
    for (const r of this.rigs.values()) {
      if (r.kind === "fighter" || Math.abs(r.slot.at(t) - v.slot.at(t)) > v.height * 0.45) continue;
      const away = r.slot.at(t) < v.slot.at(t) ? -1 : 1;
      r.knock.set(t, 0).to(t, beat.flinch / 2, away * beat.flinchPx * this.scale(), ease.out).to(t + beat.flinch / 2, beat.flinch / 2, 0, ease.inOut);
    }
  }

  /** An enemy walks in from where it comes in (§8.5 `arrived`, its `from`), else the right edge. The cue lands before the scene places it. */
  arrive(uid: number, from: Mark | null, t: number): void {
    const r = this.rigs.get(uid);
    const by = this.nextOn;
    this.nextOn = null;
    if (r === undefined) {
      this.arrivals.set(uid, { t, from, by });
      return;
    }
    this.walkIn(r, r.slot.final(), t, from, by);
  }

  /**
   * Killed: a figure with a painting of its fall (a boss; Big Sal and the Peacoat since art top-up 4) falls into it and
   * holds it, the rest hold their hit pose and crumple; then each turns solid ink and drains into its shadow, with dust as
   * it falls (4.7). Fled: turns round and runs (`runsOff`), unless he lies there beaten.
   */
  defeat(uid: number, how: "killed" | "fled", t: number, getsUp = false, last = false): void {
    const r = this.rigs.get(uid);
    if (r === undefined) return;
    if (getsUp) {
      r.pose.cut(t, "hit");
      r.lunge.to(t, 200, 0, ease.out);
      r.knock.to(t, 200, 0, ease.out);
      if (this.lamp === uid) this.lamp = null;
      this.lay(uid, true, t);
      if (!this.reduced) this.dust(r, t + LIE_MS, 1.2);
      return;
    }
    r.pool.to(t, beat.lampOff, 0, ease.in);
    if (this.lamp === uid) this.lamp = null;
    if (r.lie.final() === 1) {
      // He lies beaten there already: nobody gets up from that to run, his light goes out where he lies.
      r.slot.set(t, r.slot.at(t));
      for (const f of this.rigs.values()) {
        if (f.room?.to !== uid || f.leaveAt === null || f.leaveAt <= t) continue;
        f.alpha.set(t, f.alpha.at(t)).to(t, FALLEN.fades, 1, ease.inOut);
        this.stays(f, f.room.lain);
        f.room = null;
      }
      if (this.reduced) r.value.place(FALLEN.value);
      else r.value.to(t, LIGHT_OFF, FALLEN.value, ease.inOut);
      this.stays(r, this.reduced ? t : t + LIGHT_OFF);
      return;
    }
    const boss = r.role === "boss";
    // Killed out of the row (its own blow's step out, its walk home, or to where the row closes up): it falls where it
    // stands, never sliding home as it drains.
    if (how === "killed" && !this.reduced) {
      r.lunge.set(t, r.lunge.at(t));
      r.slot.set(t, r.slot.at(t));
      r.walk = null;
      r.homing = Number.NEGATIVE_INFINITY;
    }
    // The owner, 2026-12-07 (BRIEF 5.16): Big Sal and the Peacoat fall in their defeat painting at the kill, where it is
    // painted, with the dust and the stage shake a heavy's fall earns, instead of draining away in the hit painting.
    const falls = boss || this.has(r, "defeat");
    // Everybody else with a body of his own goes over by his joints, onto his back (the lead, 2026-12-22): he leaned back
    // from the blow and was gone within a tenth of a second, in every fight.
    const jointed = this.env.jointed?.(uid, "defeat") === true;
    // Whoever is painted beaten goes down into that painting on his own legs, by the joints of the body he stands in: he
    // stood upright and sat there in the next frame (2026-12-24).
    const sinks = falls && !jointed && this.env.jointed?.(uid, "goes") === true;
    const paint = falls && !jointed && mannerOf(r.id) !== null;
    const lies = how === "killed" && (falls || jointed) && !paint;
    if (this.reduced) {
      if (how === "killed") r.pose.cut(t, falls || jointed ? "defeat" : "hit");
      if (lies) {
        r.value.place(last ? CLOSED_VALUE : FALLEN.value);
        this.stays(r, t);
      } else r.leaveAt = t + beat.reducedHold;
      return;
    }
    if (how === "killed" && paint) {
      // One who is paint runs down off his own picture in his own colours: there is no man in him to go dark.
      r.pose.cut(t, "defeat");
      r.knock.set(t, r.knock.at(t));
      r.drain.to(t + RUN.from, RUN.ms, 1, ease.in);
      r.leaveAt = t + RUN.from + RUN.ms;
    } else if (lies && (last || boss)) {
      const ms = jointed || sinks ? FALL_LANDS_MS : boss ? BOSS_FALL : FALL_MS;
      const goes = boss ? t + BOSS_LANDS_MS - ms : r.gaveUp ? t + GIVES_UP_MS : t;
      if (r.gaveUp) r.knock.set(t, r.knock.at(t));
      else if (boss && this.env.jointed?.(uid, "reels") === true) this.reel(r, t, goes - t);
      else if (boss) {
        r.knock.set(t, r.knock.at(t));
        r.pose.cut(t, "hit");
        r.squash.to(t, goes - t, 0.06, ease.in);
        r.tilt.to(t, 140, -this.lv(5 * DEG), ease.out).to(t + 140, goes - t - 140, this.lv(4 * DEG), ease.inOut).to(goes, 90, 0, ease.in);
      }
      this.goesDown(r, goes, ms, sinks);
      // The light goes off him as he goes.
      r.value.to(goes + (sinks ? 0.4 * ms : ms), LIGHT_OFF, last ? CLOSED_VALUE : FALLEN.value, ease.inOut);
      this.stays(r, goes + ms + LIGHT_OFF + (last ? 0 : FALLEN_HOLD + FALLEN_DRAIN));
    } else if (lies) {
      const ms = jointed || sinks ? FALL_LANDS_MS : FALL_MS;
      this.goesDown(r, t, ms, sinks);
      // Held in colour on the floor, then the light goes, on past the 400 ms beat (it holds no press).
      const dims = t + ms + FALLEN_HOLD + 30;
      r.value.to(dims, FALLEN_DRAIN, FALLEN.value, ease.inOut);
      this.stays(r, dims + FALLEN_DRAIN);
    } else if (how === "killed") {
      r.pose.cut(t, "hit");
      r.knock.set(t, r.knock.at(t));
      r.squash.to(t + 60, 220, 0.12, ease.out);
      r.tilt.to(t + 60, 220, -this.lv(6 * DEG), ease.out);
      r.ink.cut(t + beat.inkAt, true);
      r.drain.to(t + beat.drainAt, beat.gone - beat.drainAt, 1, ease.inOut);
      this.dust(r, t + 160, 1.2);
      r.leaveAt = t + beat.gone;
    } else {
      this.runsOff(r, t);
    }
  }

  /** He lies there from `lain` on. */
  private stays(r: Rig, lain: number): void {
    r.leaveAt = Number.POSITIVE_INFINITY;
    r.lain = lain;
    const all = [...this.rigs.values()].filter((f) => f.lain !== null).sort((a, b) => a.lain! - b.lain!);
    for (const f of all.slice(0, -FALLEN.most)) {
      const from = Math.max(lain, f.lain!);
      f.lain = null;
      f.leaveAt = this.reduced ? from : from + FALLEN.fades;
      if (!this.reduced) f.alpha.to(from, FALLEN.fades, 0, ease.inOut);
    }
  }

  /** Beaten in what a press jumped over: he lies there with no fall seen. */
  lies(uid: number): void {
    const r = this.rigs.get(uid);
    if (r === undefined || r.leaveAt !== null || mannerOf(r.id) !== null || !(this.has(r, "defeat") || this.env.jointed?.(uid, "defeat") === true)) return;
    if (this.lamp === uid) this.lamp = null;
    r.value.place(FALLEN.value);
    this.stays(r, Number.NEGATIVE_INFINITY);
  }

  /**
   * He turns his back on the fight and runs, in his own colours: out past the edge of the picture on his side, or back
   * through the door he came in by, into the dark of it. The game does not wait for him (durations.ts `defeated`).
   * He backed off to the edge and slid out as a shape of blue paper, still facing you (2026-12-24).
   */
  private runsOff(r: Rig, t: number): void {
    const manner = mannerOf(r.id);
    const back = r.way === null ? null : standAt(this.picture, r.way);
    const to = back?.x ?? (r.side === -1 ? this.width + r.height * 0.6 : -r.height * 0.6);
    const far = Math.hypot(to - r.slot.at(t), (back?.y ?? r.feetY) - r.feetY);
    const small = r.weight === "small";
    const ms = Math.max(beat.walk, far / (RUNS.pace * this.scale()));
    const off = t + RUNS.turns / 2;
    r.pose.cut(t, "idle");
    r.lunge.to(t, 80, 0, ease.out);
    r.knock.to(t, 80, 0, ease.out);
    r.tilt.to(t, 80, 0, ease.out);
    r.flees = t;
    r.slot.to(off, ms, to, ease.off);
    if (back !== null) {
      r.dy.to(off, ms, back.y - r.feetY, ease.off);
      r.grow.to(off, ms, back.scale, ease.off);
      r.value.to(off + ms * 0.6, ms * 0.4, skin.stage.waiting, ease.in);
      r.alpha.to(off + ms - 90, 90, 0, ease.linear);
    }
    const period = small ? Math.min(CLASS.small.bob.period, 120) : (RUNS.step * r.height) / (RUNS.pace * this.scale());
    if (manner === null) r.walk = { t0: t, t1: off + ms, period, amp: small ? CLASS.small.bob.amp * this.scale() : RUNS.bob * r.height, runs: true };
    r.leaveAt = off + ms;
  }

  /** Beaten, he goes down from `t` over `ms` and stays where that brings him: by his joints, on his own legs into his painting (`sinks`), or cut into it. */
  private goesDown(r: Rig, t: number, ms: number, sinks: boolean): void {
    r.knock.set(t, r.knock.at(t));
    if (!sinks) {
      r.pose.cut(t, "defeat");
      this.fallInto(r, t, ms);
      return;
    }
    r.tilt.to(t, 80, 0, ease.out);
    r.pose.cut(t, "goes").cut(t + ms, "defeat", LIES_DOWN);
    this.landsOn(r, t + ms);
  }

  /** One beaten who will get up lies down where he fell, in the dark; standing, he comes back into the light. `t` null: at once. */
  lay(uid: number, down: boolean, t: number | null): void {
    const r = this.rigs.get(uid);
    if (r === undefined || r.lie.final() === (down ? 1 : 0)) return;
    if (t === null || this.reduced || this.snapped) {
      r.lie.place(down ? 1 : 0);
      r.value.place(down ? LYING_VALUE : 1);
      r.pool.place(down ? 0 : POOL_REST);
      return;
    }
    const sinks = mannerOf(r.id)?.sinks !== undefined;
    const ms = sinks ? SINK_MS : down ? LIE_MS : STAND_MS;
    r.lie.to(t + (down ? 60 : 0), ms, down ? 1 : 0, down && !sinks ? ease.in : ease.inOut);
    r.value.to(t, ms, down ? LYING_VALUE : 1, ease.out);
    r.pool.to(t, down ? beat.lampOff : STAND_MS, down ? 0 : POOL_REST, ease.in);
  }

  /** The light leaves a man, or comes to him (content's in_the_dark trait). `t` null: at once. */
  private darken(uid: number, dark: boolean, t: number | null): void {
    const r = this.rigs.get(uid);
    if (r === undefined || r.dark === dark) return;
    r.dark = dark;
    if (r.lie.final() === 1) return;
    const value = dark ? DARK_VALUE : 1;
    const pool = dark ? 0 : 1;
    if (t === null || this.reduced || this.snapped) return void (r.value.place(value), r.pool.place(pool));
    r.value.to(t, BEAM_MS, value, ease.inOut);
    r.pool.to(t, BEAM_MS, pool, ease.inOut);
  }

  /** He sits down to wait, or gets up to act (scene.ts `rests`). `t` null: at once. In the middle of an act he does so after it. */
  private settle(uid: number, rest: string, t: number | null): void {
    const r = this.rigs.get(uid);
    if (r === undefined || r.rest === rest) return;
    const from = r.rest;
    r.rest = rest;
    if (r.pose.final() !== from) return;
    if (t === null || this.reduced || this.snapped) return void r.pose.place(rest);
    r.pose.cut(Math.max(t, r.pose.lastAt()), rest, this.blendMs(r, from, rest));
  }

  /** Somebody who lay beaten gets to his feet. */
  standUp(uid: number, t: number): void {
    this.rigs.get(uid)?.pose.cut(t, "idle");
    this.lay(uid, false, t);
  }

  /**
   * The encounter ends: a victory leaves Augie in the light; a loss holds his hurt pose, or puts him down on one knee
   * where his stagger is painted (the owner, 2026-12-07, BRIEF 5.16; art top-up 4), and closes the stage in ink (§8.5).
   */
  encounterEnded(result: "victory" | "loss", t: number): void {
    const a = this.rigs.get("augie");
    if (result === "victory") {
      if (!this.gone) this.light("augie", t);
      // The case closes over all who lie there.
      for (const r of this.rigs.values()) {
        if (r.lain === null || r.value.final() === CLOSED_VALUE) continue;
        if (this.reduced) r.value.place(CLOSED_VALUE);
        else r.value.to(t, LIGHT_OFF, CLOSED_VALUE, ease.inOut);
      }
      // Those a step's stamp has put in the dark stay there (`stamped`); the stamp on the file is felt (`CLOSED_AT`).
      for (const r of this.rigs.values()) if (r.value.final() === CLOSED_VALUE || r.value.final() === LEFT_VALUE) r.pool.to(t, 0, 0);
      this.lightsOut(t, new Set());
      this.punch(t + CLOSED_AT, 1, 3, 8);
      return;
    }
    if (a === undefined) return;
    if (this.has(a, "stagger")) {
      const down = a.pose.at(t) === "stagger";
      a.pose.cut(t, "stagger");
      if (!down) this.fallInto(a, t);
    } else a.pose.cut(t, "hurt");
    a.knock.to(t, 200, 10 * this.scale(), ease.out);
    this.fx.push({ kind: "iris", who: "augie", t0: t + beat.irisAt, t1: t + beat.irisAt + IRIS.closes + IRIS.holds + IRIS.shuts, cuts: this.reduced });
  }

  /** Somebody's chest where he stands at `t`, not where a blow has just thrown him: what he loses is read there (encounter/fx/fx.ts). */
  chest(who: Who, t: number): Chest | null {
    const r = this.rigs.get(who);
    if (r === undefined) return null;
    const high = r.height * r.grow.at(t);
    return { x: r.slot.at(t) + r.side * r.lunge.at(t), y: r.feetY + r.dy.at(t) - high * 0.64, w: 2 * (this.env.front?.(who, r.rest) ?? high * 0.22), h: high, side: r.side };
  }

  /**
   * The wall behind somebody between two heights, on the canvas (`top` over `foot`): from his back, as he stands and as a
   * blow throws him, to whoever stands next there; or null where that is not known. What he loses is read there. Of a foe who
   * stands on Augie's left it is the wall before him: at his back is Augie.
   */
  wall(who: Who, top: number, foot: number): Wall | null {
    const r = this.rigs.get(who);
    if (r === undefined) return null;
    const [low, high] = [r.feetY - foot, r.feetY - top];
    const thrown = CLASS[r.weight].knock * this.scale() + Math.sin(CLASS[r.weight].lean) * high;
    const a = this.rigs.get("augie");
    const away: 1 | -1 = who !== "augie" && a !== undefined && this.wayTo(a, r) === -1 ? -1 : r.side === 1 ? -1 : 1;
    const backs = [[r.rest, 0], [hurtPose(r), thrown]].map(([pose, by]) => [(away === r.side ? this.env.front?.(who, pose as string) : this.env.back?.(who, pose as string, low, high)) ?? null, by as number] as const);
    if (backs.some(([b]) => b === null)) return null;
    const x = r.slot.final();
    const from = Math.max(...backs.map(([b, by]) => b! + by));
    const next = [...this.rigs.values()].filter((n) => n !== r && n.kind === "fighter" && stands(n) && (n.slot.final() - x) * away > 0).map((n) => (n.slot.final() - x) * away - (this.env.front?.(n.who, n.rest) ?? 0.25 * n.height));
    return { from: x + away * from, room: Math.min(Number.POSITIVE_INFINITY, ...next) - from, away };
  }

  /** How far Augie still is from his place at `t`, px, as he walks there from another in the room. */
  strolls(t: number): number {
    const a = this.rigs.get("augie");
    return a === undefined || this.gone ? 0 : a.slot.at(t) - a.slot.final();
  }

  /** Where a foe is on his way at `t` (reach.ts `Foot`); Augie only once he goes out by the case's way out. */
  foot(who: Who, t: number): Foot | null {
    const r = this.rigs.get(who);
    if (r === undefined || (who === "augie" && !this.gone)) return null;
    if (who === "augie") return { off: 0, comes: false, light: Math.min(r.alpha.at(t), Math.max(0, (r.value.at(t) - r.value.final()) / (1 - r.value.final()))) };
    // The bar of one who runs stays where he stood, and goes out as he turns.
    if (r.flees !== null) return { off: 0, comes: false, light: Math.max(0, 1 - (t - r.flees) / (2 * RUNS.turns)), runs: true };
    // One who stays lying, and one he leaves standing, keeps his body and loses the light, and his bar goes out with it.
    if (r.lain !== null && t >= r.lain) return null;
    const dark = r.value.final();
    const left = r.leaveAt === null && dark === LEFT_VALUE;
    const lit = r.lain === null && !left ? 1 : Math.min(1, (r.value.at(t) - dark) / (1 - dark));
    return { off: r.slot.at(t) - r.slot.final(), comes: t < r.standsAt, light: r.leaveAt === null && !left ? 1 : Math.max(0, Math.min(r.alpha.at(t), 1 - r.drain.at(t), lit)) };
  }

  /** A foe takes a card of yours. One in his seat strikes nobody, and his painted blow is him reaching for it. */
  takesCard(uid: number, t: number, dur: number): void {
    const r = this.rigs.get(uid);
    if (r === undefined || !r.sits || !this.has(r, "attack")) return;
    r.pose.cut(t, "attack", this.reduced ? 0 : this.blendMs(r, r.rest, "attack"));
    this.backToRest(r, "attack", t + Math.max(dur, REACH_HOLD));
  }

  /** An enemy's trigger fires (§8.5 `triggered`): its plate flashes; on the stage it twitches. */
  triggered(uid: number, t: number): void {
    const r = this.rigs.get(uid);
    if (r === undefined || this.reduced) return;
    r.squash.to(t, 80, -0.03, ease.out).to(t + 80, 160, 0, ease.out);
    this.rewind(r, t + 240);
  }

  // ---------------------------------------------------------------------------
  // Time

  /** Drops what has ended by `t`: finished marks, figures whose exit is over, punches and pauses gone by. */
  prune(t: number): void {
    if (this.fx.length > 0) this.fx = this.fx.filter((f) => f.kind === "iris" || f.t1 > t);
    if (this.cut !== null && t >= this.cut.t1) this.cut = null;
    if (this.punches.length > 0) this.punches = this.punches.filter((p) => t < p.t0 + PUNCH_MS);
    if (this.pauses.length > 0) this.pauses = this.pauses.filter((p) => t < p.t1);
    this.row.prune(t);
    for (const [who, r] of this.rigs) {
      if (r.leaveAt !== null && t >= r.leaveAt) this.rigs.delete(who);
      for (const c of [r.slot, ...moves(r), r.drain, r.pool, r.dy, r.grow, r.value, r.rim, r.alpha, r.lie]) c.prune(t);
      r.pose.prune(t);
      r.ink.prune(t);
      if (r.shake !== null && t >= r.shake.t0 + r.shake.ms) r.shake = null;
      if (r.flash !== null && t >= r.flash.t1) r.flash = null;
      if (r.walk !== null && t >= r.walk.t1) r.walk = null;
      if (r.fall !== null && t >= r.fall.t0 + r.fall.ms) r.fall = null;
    }
  }

  /**
   * Whether anything the director runs still moves at or after `t`: a queued or running move, cut, flash, shake, walk,
   * exit, mark, punch or picture cut. The stage draws a frame while it does and none once it is still (stage/app.ts);
   * the idles (breathing, sway) and the rain are not the director's.
   */
  moving(t: number): boolean {
    if (this.cut !== null && t < this.cut.t1) return true;
    if (this.fx.some((f) => t < f.t1)) return true;
    if (this.punches.some((p) => t < p.t0 + PUNCH_MS)) return true;
    if (!this.row.still(t)) return true;
    for (const r of this.rigs.values()) {
      if ((r.leaveAt !== null && t < (r.lain ?? r.leaveAt)) || (r.shake !== null && t < r.shake.t0 + r.shake.ms) || (r.flash !== null && t < r.flash.t1) || (r.walk !== null && t < r.walk.t1) || (r.fall !== null && t < r.fall.t0 + r.fall.ms)) return true;
      // A blend into its last painting still under way moves it too.
      if (r.pose.settledAt() > t || r.ink.lastAt() > t) return true;
      for (const c of [r.slot, ...moves(r), r.drain, r.pool, r.dy, r.grow, r.value, r.rim, r.alpha, r.lie]) if (!c.still(t)) return true;
    }
    return false;
  }

  /**
   * He goes back to another turn or another case: the next scene is placed as a stage's first one is. Whoever was here may
   * be somebody else there under the same number, and the dark of a loss does not go by itself.
   */
  anew(): void {
    this.cameIn.clear();
    this.fx = [];
    this.snap();
    this.layThere = [...this.rigs.values()].filter((r) => r.lain !== null);
    this.rigs.clear();
    this.gone = this.atWay = false;
    this.placedOnce = false;
    this.rowKnown = false;
  }

  /** He took back a step of this turn: in the scene laid out next, a man that step felled stands again, and nobody lies there who had not come. */
  stepsBack(): void {
    this.cameIn.clear();
    this.gone = this.atWay = false;
    this.tookBack = true;
  }

  /**
   * A snap (a skip to the end, or Instant): show the end state with no motion.
   * Every figure stands in its slot in its pose at rest, a leaving one is gone, one beaten lies there,
   * no cut, mark, punch or pause is under way, and the lamp is back on Augie.
   */
  snap(): void {
    this.atWay = false;
    this.snapped = true;
    this.homes = [];
    this.heels = [];
    this.arrivals.clear();
    this.entries = [];
    this.cut = null;
    this.punches = [];
    this.pauses = [];
    this.row.place(this.row.final());
    this.fx = this.fx.filter((f) => f.kind === "iris");
    if (this.awaited !== null) this.rigs.get("augie")?.slot.place(this.awaited);
    this.awaited = null;
    for (const [who, r] of this.rigs) {
      const lies = r.lain !== null;
      if (r.leaveAt !== null && !lies) {
        this.rigs.delete(who);
        continue;
      }
      if (lies) r.lain = Number.NEGATIVE_INFINITY;
      r.slot.place(r.slot.final());
      for (const c of [...moves(r), r.drain, r.dy, r.grow]) c.reset();
      r.value.place(lies ? r.value.final() : r.kind === "person" ? skin.stage.bystander : r.kind === "waiting" ? skin.stage.waiting : r.lie.final() === 1 ? LYING_VALUE : r.dark ? DARK_VALUE : 1);
      r.lie.place(r.lie.final());
      r.rim.place(r.rim.final());
      r.alpha.place(who === "augie" && this.gone ? 0 : 1);
      r.about = null;
      r.approach = 0;
      r.standsAt = Number.NEGATIVE_INFINITY;
      r.throws = null;
      r.strikes = 0;
      r.swept = false;
      r.chain = { by: null, n: 0, until: Number.NEGATIVE_INFINITY };
      r.took = null;
      r.coil = null;
      r.arm = null;
      r.holds = null;
      r.fall = null;
      r.pose.place(lies && r.lie.final() === 0 ? "defeat" : r.rest);
      r.ink.reset();
      r.shake = null;
      r.flash = null;
      r.walk = null;
      r.homing = Number.NEGATIVE_INFINITY;
      r.hits = 0;
    }
    this.coming = null;
    this.laid = null;
    this.waits = null;
    this.lamp = "augie";
    for (const r of this.rigs.values()) r.pool.place(r.who === "augie" ? 1 : stands(r) && r.kind === "fighter" ? POOL_REST : 0);
  }
}
