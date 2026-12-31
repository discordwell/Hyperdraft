// Only Skating's cue table (packages/shell/src/game.ts `CueTable`; T7 r1, the motion unit, 2026-12-14, to the architect's
// plan in run/results/T7/r1/p0/architect.md): what each moment of a step's log means on the screen, in the shell's
// beats. The stage moves the figures by these beats alone (LN329, LN331), and the effects overlay flies a `card` beat's
// card from its `from` zone to its `to` one.
//
// - A card played: Scuff's pose, named by the card's art slug, then her attack where the card hits a foe. A trick then
//   flies from the hand to the line under her feet; the pack's move of it to the discard pile is silent. Any other card
//   flies to the pile it ends in.
// - A landing (an `endTurn` block that holds the line's `landed`; T4 r4 unit client, 2026-12-20): her pose (`seven_twenty`
//   when the bar she lands holds the 720's spins, else the slug of the line's last card), then one attack at every foe
//   the landing reaches, its hits landing on the hits' own cues, a fall on each that falls; each Ultimate it lands is a
//   stamp on her (LN509).
// - The golden hand (line/hand.ts): it comes down once the blow has landed, and she leaps to meet it; its coin is stamped
//   on her as it goes. A click runs what is left of it off at once.
// - A ride: a hold on the line's count; what Dead Hang holds is a stamp on her.
// - A foe's act: the light moves to it, and it attacks her as often as it hits her, by the act's own way (a gun shoots,
//   a brute bites, a knife walks up). Coin a hit takes is stamped on the foe who took it. Her marks (Grabbed, Roped,
//   Whistled, the sand, the Bought's mark) are stamps on her; a seized trick is a stamp on its Wright.
// - Her turn's start: a Grip spent covering their turn is a stamp on her; a wipe-out knocks her off the board (LN501:
//   the line is kept); decay is a hold on the line.
// - The gods: a debt opened is a crack stamped on her; a Bailiff come in is a hold, the Bailiff
//   walking in from the right; a feat that lets a debt go holds for the gods' line (LN264), and so does a feat they have
//   seen (LN569).
// - The Last Park (LN620; T7 r5, the fight unit, 2026-12-20): Velvet stopped at 1 shows her `hang` (the pose plan's: a
//   finger above the floor) and holds; hit again, the gods' crack is stamped on her and the replay holds while the thing
//   in her comes out, she goes down into her shadow (not walking off, as a foe that flees does), and the Receiver stands
//   up where she stood, walking in from the right until the shell's stage has an arrival in place (ask
//   T7-rise-in-place).
// - Block, healing, arrivals and falls are the shell's beats. A status that goes down is no stamp, so it takes no time.
//   The page cuts where a fight starts or ends, the day turns or the run ends.
//
// An attack is set on the cue of the block it is made in (a play, a foe's act) or on the landing's own cue, before its
// hits: the replay holds that cue until the first hit lands, so the figure winds up and strikes (ask T7-template-beats).

import type { Game, GameEvent, HowDone, Observation, UnitRef, Zone } from "../../../packages/core/src/index.ts";
import { cardLabel, gameForRun } from "../../../packages/core/src/index.ts";
import type { Beat, Block, Cue, CueTable, FigureId, MotionLevel, OwnMove, SoundAsk, Swing, Weight } from "../../../packages/shell/src/game.ts";
import { isBlock } from "../../../packages/shell/src/game.ts";
import { GOES_DOWN, READ_MS, RETURN_MS } from "../../../packages/shell/src/stage/timing.ts";
import { melee } from "../../../packages/shell/src/stage/beats.ts";
import { blowPause } from "../../../packages/shell/src/stage/weight.ts";
import { game } from "../content/index.ts";
import { OWNER_LINE } from "../mechanics/debt/observe.ts";
import { foeLineOf } from "../mechanics/line/data.ts";
import { FOE_EV, FOE_STATUS } from "../mechanics/line/foes.ts";
import type { Thrown } from "../mechanics/line/park.ts";
import { handAt } from "../mechanics/line/hand.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import type { SpotDone, SpotMoved } from "../mechanics/types.ts";
import { DEBT, DEBT_EV, KINDS, LINE, LINE_EV, unpackBar } from "../mechanics/types.ts";
import type { Ends, GlyphName, Shape } from "./shape.tsx";
import { FIG, SEVEN_TWENTY, ZONE, cardSlug, foeAt, handsOf, mechOf } from "./shape.tsx";
import { blowSays, cardLanding, carries, forceOf, landedIn, landedOn, landingAt, landingOn, placeTimes, playbackOf, reachesNext } from "./playback.ts";
import { FALL, HAULS_MS, SAND_CART } from "./hung-at.ts";
import { DIPS, TIPS } from "./tips.ts";
import type { Lit } from "./boss-comes.ts";
import { COMES_LIT, STRIKES_LIT, litBy } from "./boss-comes.ts";
import { HELD, LETS_GO, falls, flightOf, hurts, joltOf, liftsOf, pullsHer, sentBy, shakesHer, volley, withOf } from "./blows.ts";
import { DIPPED, HAULS, PAST } from "../mechanics/line/spots-bosses.ts";
import { CASTS, SIGNS } from "../mechanics/line/spots-hard.ts";
import { BOOT, DIE, GONG, LEAVES, RISE, STRIKES, STRIKES_AT, endsItself, isBelow, staysPut } from "./skin/below/names.ts";
import { BOSS_GOES, FIVE_OVER, RIDES_ON, SLAM_LANDS, TURNS_OVER, fallsBy, guards, goesRound, inLine, isFall, leavesBy, slam, trickFor } from "./skin/plays.ts";
import type { Downed } from "./skin/tricks.ts";
import { LET_OFF_MS } from "./let-off.tsx";
import { ROUNDS, firstRound, roundMs } from "./rounds.ts";
import { PACE } from "./pace.ts";
import { aboardOf, comesBy, downsHer, fallsFor, fleesBy, risesFor } from "./bodies.ts";
import { clearOf } from "./stood.ts";
import { TRAVELS, kindOfFoe, weightOf as sceneWeight } from "./table.tsx";
import { isWays, panelBeats, waysBeats, waysPanels } from "./ways.ts";

type At = Parameters<CueTable<Shape>["beats"]>[1];
type EventCue = Extract<Cue<GameEvent>, { readonly t: "event" }>;
type Of<K extends GameEvent["e"]> = Extract<GameEvent, { readonly e: K }>;
type Mech = Of<"mech">;

const HERO = FIG.hero;

/**
 * How long each of the game's own moments holds the replay, in ms at Normal, at light and lively (the shell's beats
 * time themselves: stage/timing.ts). With motion off a hold is only as long as a number takes to read (`READ_MS`; the
 * maintainer's ruling on ask T7-off-pace), but for the gods' line, which takes as long to read at every level.
 */
export const HOLD = {
  /** The line rides on: its count on the line. */
  ride: 300,
  /** The line decays, loses a card to a foe, the spot is eaten, a seized trick goes back to her pile. */
  line: 300,
  /** The spot's trick, done: the thing on the stage moves, and what it pays goes where it goes (spot-board.tsx). */
  trick: 950,
  /** A trick that ends the fight: what it did stays in view a second and a half after it is done; where they walk off for it, so long after the last of them. */
  stays: 2450,
  gone: 900,
  /** The last man lifts her bag down, and he goes with it: until he has it (`GOES_WITH_IT`). */
  lifted: 1250,
  /** The place does something by itself, or its thing moves on. */
  place: 420,
  /** Something of the place comes to somebody (a bell, the tram): until it is on him, and what it does to him is seen after. */
  comes: 560,
  /** The Wood Chipper chews on what it was fed. */
  chews: 620,
  /** A Bailiff comes in for a debt: until he stands (the last of his way in), and a breath more. What is said of it stands while her cards come (slice.tsx `saidAt`). */
  bailiff: 240,
  /** They have had enough, and the place closes on her. */
  closing: 900,
  /**
   * The gods' line where a feat lets a debt go (LN264), read before the page goes with the fight: a second, and the time a
   * caption's reader takes over each of its letters (T7 r2, looker-rules 5: at 1400 ms the line stood about 1.5 s, 54
   * letters, too short to read while the eye was on the landing). Where the fight goes on it stands until she acts.
   */
  letGo: 1000 + 60 * OWNER_LINE.length,
  /** What the golden hand gives besides its coin waits till the coin's stamp is off the same place. */
  coin: 280,
  /** The golden hand with motion off: the two hands together, long enough to be seen. */
  handStill: 1000,
  /** Velvet stopped at 1, hanging (LN620). */
  hang: 700,
  /** A boss who fell stands again: long enough to be taken in, and what he stands with to be read. */
  up: 460,
  /** The last boss on its feet once more. */
  again: 800,
  /** Kept down where he would have got up: long enough to read what did it. */
  forGood: 1100,
  /** The Receiver coming out of her: the run's last boss, held as a boss's coming (LN620). */
  receiver: 1400,
} as const;

/** The Gatehouse Clock's strike, in ms from its cue at Normal: when the hammer is on the bell, and when what it costs is with her. */
export const STRUCK = { on: 209, there: 640 } as const;

/** Velvet's pose at 1 (the pose plan's `hang`, style/poses.json); a stage with no move for it shows her hit. */
const HANG_POSE = "hang";

/**
 * The pose a stage shows for a pose it has no move for (`Beat.pose.as`). The 2D stage draws Scuff idle, at the attack
 * and hit (the packet's pose plan, section 6). Her attack is the pop, tail down and nose high, which is what a trick is,
 * so a trick and a landing fall back to it. A card that is no trick falls back to the shell's `play` (the 2D stage draws
 * her idle with its small lift, having no picture by that name; the shell's 3D stage leans into it). A wipe-out falls
 * back to the hit.
 */
export const AS = { trick: "attack", card: "play", wipeOut: "hit" } as const;

/** A landing's pose where no card of the line names it. */
const LAND_POSE = "land";

/** A wipe-out's pose: she comes off the board, the pose plan's `bail` (style/poses.json), and gets back on with the line kept (LN501). A stage with no move for it shows her hit. */
const WIPE_OUT_POSE = "bail";

/** She rides on: a push, on the press. */
const pushesOff = (): Beat => ({ ...(move(RIDES_ON, AS.card) as Extract<Beat, { readonly beat: "pose" }>), quick: true });

/**
 * The blow that ends her, ms at Normal: as heavy as any of the fight however little it takes (`force`, `jolt`), it has her
 * folded over what struck her for its whole stop (`after`), then she is thrown, and lies `lies` after that; the page turns
 * `ms` after the blow. The light stays on all of it, and goes only once she lies (last.tsx).
 */
const ENDS_HER = { force: 0.8, jolt: 14, after: 214, lies: 330, ms: 1250 } as const;

/**
 * How her foes come for her, ms at Normal. Each draws back on his own spot first (`raises`), and nobody waits for him to be
 * home: the next one draws back while he goes. The last of them is `home` so long after his blow, and her turn starts
 * then, or she comes off her board. As she rides on her push is alone for `push`; the front one puts his boot in (`boot`,
 * what he draws back for that), stands beside her at the most for `stands`, and has only to raise his weapon for his own
 * blow (`again`). Where he has no more for her, what follows starts so soon after his boot (`goesOn`), and he goes home under it.
 * One who swings as he steps in lands it so long after he came into the picture (`stepsIn`), as she is home on her place and not still
 * on her way there under his arm, and what follows starts `after` it.
 */
export const COMES = { raises: 150, push: 200, boot: 90, again: 90, goesOn: 60, stands: 1600, home: 350, stepsIn: 560, after: 80 } as const;
/** Her board up between her and a blow her Block is there for: it is up when he comes, and down again after his last. */
const GUARDS = { ms: 1050, more: 290, both: 750 } as const;

/** Scuff moves small: a quick wind-up, a short pause at contact, a scurry where she steps out (stage/weight.ts). */
const HERO_WEIGHT: Weight = "small";

/**
 * A foe's weight is the scene's (table.tsx `weightOf`: a boss a boss's, a hard fight's or a big one heavy, a swarm
 * small), so the beat's timing and the figure's look are one rule (the integrator, 2026-12-14, on the motion unit's ask).
 */
const foeWeight = (enemy: string): Weight => sceneWeight(enemy);

/**
 * How a foe's act is made, by how its hits are done (core `HowDone`): a gun or a jet of flame is a shot from where it
 * stands, a thrown bottle a throw, a long reach or the earth brought down a sweep from its place; the rest walk up
 * and strike (a bite bites).
 */
const SWING: Readonly<Record<HowDone, Swing>> = { fist: "blow", knife: "blow", club: "blow", hook: "blow", hatchet: "blow", bite: "bite", bottle: "throw", gun: "shot", flame: "shot", water: "throw", earth: "sweep", reach: "sweep" };

/** Where the chassis's zones are drawn (shape.tsx `ZONE`). `resolving` is drawn nowhere. */
const ZONE_OF: Readonly<Partial<Record<Zone, string>>> = { hand: ZONE.hand, unseen: ZONE.draw, window: ZONE.draw, discard: ZONE.discard, exhausted: ZONE.exhausted, deck: ZONE.deck, habits: ZONE.inPlay };

// ---- reading the log ---------------------------------------------------------------------------------------------

const isMech = (e: GameEvent, by: string, ev: string): e is Mech => e.e === "mech" && e.by === by && e.ev === ev;

/** Every event of an entry, depth first. */
const flat = (x: GameEvent | Block<GameEvent>): GameEvent[] => (isBlock(x) ? x.children.flatMap(flat) : [x]);

const whoOf = (u: UnitRef): FigureId => (u.unit === "player" ? HERO : FIG.foe(u.uid));

const isFoeHit = (e: GameEvent): e is Of<"hit"> & { readonly target: Extract<UnitRef, { readonly unit: "enemy" }> } => e.e === "hit" && e.attack && e.target.unit === "enemy";
const isHeroHit = (e: GameEvent): e is Of<"hit"> => e.e === "hit" && e.attack && e.target.unit === "player";
/** The same, or a boot as she rides by, which the rules call no attack. */
const isHerHit = (e: GameEvent): e is Of<"hit"> => e.e === "hit" && e.target.unit === "player";

/** The entries of the block an event cue is in, and the event's place among them. */
function placeOf(cue: EventCue): { readonly list: readonly (GameEvent | Block<GameEvent>)[]; readonly i: number } {
  const list = cue.within.at(-1)?.children ?? [cue.event];
  return { list, i: list.indexOf(cue.event) };
}

/** The game a run plays: the pack under the run's named tuning, made once a tuning. */
const PLAYED = new Map<string, Game>();
function playedBy(o: Observation | null | undefined): Game {
  const name = o?.run.tuning?.name ?? "";
  const hit = PLAYED.get(name);
  if (hit !== undefined) return hit;
  const g = gameForRun(game, name === "" ? {} : { tuning: name });
  PLAYED.set(name, g);
  return g;
}

/** The fight's foes as an observation shows them, or none off a fight. */
const foesIn = (o: Observation | null | undefined) => (o?.screen.view === "encounter" ? o.screen.enemies : []);

/** Velvet's uid in the step's first observation, or null where she does not stand (the line's foe role, line/data.ts). */
function velvetIn(at: At): number | null {
  const v = foesIn(at.before ?? at.obs).find((x) => foeLineOf(playedBy(at.before ?? at.obs), x.enemy)?.role === "velvet");
  return v === undefined ? null : (v.uid as number);
}

type Stands = { readonly uid: number; readonly hp: number };
/** Velvet stopped at 1: held up by her collar, she goes over to nobody. */
const heldUp = (x: Stands, at: At): boolean => x.uid === velvetIn(at) && x.hp <= lineTuning(playedBy(at.before ?? at.obs)).velvetFloor;
/** Who puts his boot in as she comes by: whoever stands in front, and the next one after him for one who is held up where she is. */
function bootOf(foes: readonly Stands[], at: At): Stands | undefined {
  const up = foes.filter((x) => x.hp > 0);
  return up.find((x) => !heldUp(x, at)) ?? up[0];
}

/** Whether foe `uid` is the last boss, before the step or after it. */
const isReceiver = (uid: number, at: At): boolean => [at.before, at.obs].some((o) => foesIn(o).some((x) => x.uid === uid && foeLineOf(playedBy(o), x.enemy)?.role === "receiver"));

/**
 * How long one of the undercity's takes over its own end (skin/below/), how far into the blow that fells it that begins
 * (the blow is seen to land), and how much of it is watched before the replay goes on; a click cuts it short.
 */
const END = { ms: 1250, after: 140, watched: 1100 } as const;
/** The Pay Wagon goes over on its side: its two knocks are those of `boss.falls`, 700 and 1100 ms after the blow (skin/cast.ts). */
const WAGON_END = { ms: TURNS_OVER.ms, after: 140, watched: 1360 } as const;
/** The Great No's hammer on his floor, from the lift of it to when he stands at rest again, and a sign that whips down at her, ms at Normal. A sign swings up as the hammer falls, and what comes next waits only for the first of that. */
const HAMMER = 900, WHIP = 420;
const SIGN_UP = { ms: 620, seen: 260 } as const;
/** A Tangle is on the stage, still unseen, this long before it gets up: a figure has to stand there to move. */
const UP_AFTER = 50;
/** Whoever of the undercity gets up again is back up in this long, by the stamp the stage has him stand with. */
const UP_AGAIN = 720;

/** A Bailiff who is paid hears the line begun (`after`), is out of the picture `ms` after he turns, and the replay goes on once he has set off. */
export const PAID = { after: 500, ms: 2000, waits: 250 } as const;

/**
 * The end of a felled foe that has one of its own. It is laid on what fells it, never on its `defeated`: every beat of a
 * cue starts at once, and a defeat takes the figure off the stage from its first frame. Regression (2026-12-22): laid
 * with the defeat, all seven faded away and not one was seen to die.
 */
function endOf(uid: number, cue: EventCue, at: At): readonly Beat[] {
  const of = [...foesIn(at.before), ...foesIn(at.obs)].find((f) => f.uid === uid)?.enemy as string | undefined;
  if (of === undefined || !endsItself(of) || !fells(uid, cue)) return [];
  // With nothing moving he is down as the blow lands, and lies as his own end leaves him.
  if (at.level === "off") return [{ beat: "pose", who: FIG.foe(uid as never), pose: DIE, as: "hit", ms: 0, stays: true, lies: true }];
  const end = isBelow(of) ? END : WAGON_END;
  return [{ beat: "pose", who: FIG.foe(uid as never), pose: DIE, as: "hit", after: end.after, ms: end.ms, lies: true }, { beat: "hold", ms: end.after + end.watched, press: "ends" }];
}

/**
 * How the foe this blow fells goes, laid on the blow itself: by an end of his own, or over on his back as soon as both
 * have held it, where he lies while the turn goes on; the replay goes on when a boss has been seen to go. One that gets up
 * again goes over as his health runs out (`goesDown`). `held`: how long the blow is.
 */
function felled(uid: number, cue: EventCue, at: At, held: number): readonly Beat[] {
  const own = endOf(uid, cue, at), last = lastBlow(uid, cue, at);
  if (own.length > 0) return last ? [...own, over(held)] : own;
  if (!fells(uid, cue) || goesOver(uid, cue)) return [];
  const weight = weightOf(FIG.foe(uid as never), at);
  if (weight === "boss" && at.level !== "off") return [{ beat: "defeat", who: FIG.foe(uid as never), how: "down", weight, own: { ms: BOSS_GOES.ms, knocks: BOSS_GOES.knocks } }, { beat: "hold", ms: fallsLong(uid, at) ? held + fallsIn(uid, at) : BOSS_GOES.ms, press: "ends" }, ...(last ? [over(held)] : [])];
  return [{ beat: "defeat", who: FIG.foe(uid as never), how: "down", weight }, ...(last ? [over(held, slowsBy(held, fallsIn(uid, at)))] : [])];
}
/** How long the body of foe `uid` takes to lie from the end of the blow that fells him. */
const fallsIn = (uid: number, at: At): number => fallsFor(foeAt(at, FIG.foe(uid as never)) ?? "");
/** Whether a boss is still coming down when any other lies (`BOSS_GOES`): what holds the page for him goes by his own body, and he is seen lying after it. */
const fallsLong = (uid: number, at: At): boolean => at.level !== "off" && weightOf(FIG.foe(uid as never), at) === "boss" && fallsIn(uid, at) > BOSS_GOES.knocks[1];

/** Whether the blow of this event on foe `uid` is the last of the fight: he goes with it, nobody goes after him, and the step leaves no fight behind. */
export function lastBlow(uid: number, cue: EventCue, at: At): boolean {
  if (at.obs === null || at.obs.screen.view === "encounter" || at.level === "off" || !fells(uid, cue)) return false;
  const { list, i } = placeOf(cue);
  return list.slice(i + 1).every((x) => isBlock(x) || ((x.e !== "defeated" || x.enemy === uid) && !(x.e === "hit" && x.target.unit === "enemy")));
}

/** Whether this blow leaves her nothing, a foe's or a boot as she rides by. */
function endsHer(cue: EventCue, at: At): boolean {
  if (at.obs === null || at.obs.screen.view === "encounter") return false;
  const { list, i } = placeOf(cue);
  const next = list.slice(i + 1).find((x) => !isBlock(x) && x.e === "hp" && x.unit.unit === "player");
  return next !== undefined && !isBlock(next) && next.e === "hp" && next.after <= 0;
}

/** Whether these, of one act, leave her nothing. */
const endsIn = (evs: readonly GameEvent[], at: At): boolean => at.obs !== null && at.obs.screen.view !== "encounter" && evs.some((e) => e.e === "hp" && e.unit.unit === "player" && e.after <= 0);

/** A hit as the one that ends her, and who struck it: he comes up to her, and the Pay Wagon is heard to roll. */
function lastOfHer(hit: Extract<Beat, { readonly beat: "hit" }>, striker: FigureId | undefined, at: At): readonly Beat[] {
  const enemy = striker === undefined ? undefined : foeAt(at, striker), clear = clearOf(enemy);
  return [
    { ...hit, force: ENDS_HER.force, jolt: ENDS_HER.jolt, pause: ENDS_HER.after, ends: true, ...(striker === undefined ? {} : { striker }), ...(clear === undefined ? {} : { clear }) },
    ...(enemy === "pay_wagon" && at.level !== "off" ? [{ beat: "sound", sound: "boss.rolls", after: ENDS_HER.after + 180 } as const] : []),
  ];
}

/**
 * She is off her board for good by what the blow does to her (`downs`), `from` ms into the cue, and whoever struck her stands over her until the page turns; what
 * she played with leaves the page as she goes over. A press goes to the page at once.
 */
const goesDownForGood = (at: At, downs: Downed, from: number = ENDS_HER.after): readonly Beat[] => [
  { beat: "pose", who: HERO, pose: fallsBy(downs), as: "hit", after: from, ms: ENDS_HER.ms - ENDS_HER.after, stays: true },
  { beat: "hold", ms: from + ENDS_HER.ms - ENDS_HER.after, press: "over" },
  ...(at.level === "off" ? [] : [{ beat: "pace", rate: 1, nears: from } as const]),
];

/** Whether her own cards were thrown at her right before this. */
function thrownBefore(cue: EventCue): boolean {
  const { list, i } = placeOf(cue), was = list[i - 1];
  return was !== undefined && !isBlock(was) && isMech(was, LINE, FOE_EV.thrown);
}

/**
 * The fight is over on the page, `held` ms into this cue at its own pace: until then all stands and is looked at, and then
 * what she plays with goes and the picture comes down over where it lay (last.tsx, table.tsx `TRAVELS`). A press goes on
 * to the page. Regression (2026-12-23): all went on the blow's own frame, while the eye was on the blow.
 */
const over = (held: number, rate = 1): Beat => ({ beat: "pace", rate, press: "ends", nears: Math.max(TRAVELS.after, held) });
/**
 * From the last blow on, `held` long, everything goes slower until he lies: so much of its pace for one who falls as most do.
 * Whoever takes longer to fall is slowed by less, and lies at the same hour. Regression (filmed, 2026-12-24): a Greedygut
 * goes over in 580, and the page turned as he met the floor.
 */
const SLOWS = 0.68;
const slowsBy = (held: number, falls: number): number => (SLOWS * (held + falls)) / (held + GOES_DOWN.fall);
/**
 * A boss's name comes beside him as he comes to a stop, `there` after his fight's first turn is told, or `lit` after the blow
 * that lights one who stands in his place already (boss-comes.ts); it stands to be read and goes, ms at Normal.
 */
export const BOSS_COMES = { there: 360, lit: 80, comes: 160, stands: 900, goes: 120 } as const;
/** Her cards are dealt under it, `CARDS_UNDER` after it is there; a press goes on to them. */
const CARDS_UNDER = 40;
const BOSS_IN = { beat: "hold", ms: BOSS_COMES.there + BOSS_COMES.comes + CARDS_UNDER, press: "ends" } as const satisfies Beat;
const BOSS_LIT = { beat: "hold", ms: BOSS_COMES.lit + BOSS_COMES.comes + CARDS_UNDER, press: "ends" } as const satisfies Beat;
/** How long after this cue began the name of a boss, or of whoever a hard fight is against, is on its way, or null with neither coming in. */
export const bossIn = (beats: readonly Beat[]): number | null => beats.includes(BOSS_IN) ? BOSS_COMES.there : beats.includes(BOSS_LIT) ? BOSS_COMES.lit : null;
/** The boss who waits in the dark of the place this step comes to, with how he is lit. */
function waitsInDark(at: At): (Lit & { readonly who: FigureId; readonly uid: number }) | null {
  const him = bossComes(at) ? foesIn(at.obs).find((e) => litBy(e.enemy as string) !== null) : undefined;
  return him === undefined ? null : { ...litBy(him.enemy as string)!, who: FIG.foe(him.uid), uid: him.uid as number };
}
/** Whether this step begins a fight with such a one in it. */
function begins(at: At, is: (enemy: string) => boolean): boolean {
  const now = at.obs?.screen;
  return at.before?.screen.view !== "encounter" && now?.view === "encounter" && now.turn === 1 && now.enemies.some((e) => is(e.enemy));
}
/** Whether this step begins a boss's fight. */
const bossComes = (at: At): boolean => begins(at, (enemy) => foeWeight(enemy) === "boss");

/**
 * The quiet once the last of them lies, back at the replay's own pace, ms at Normal, and no less than so much of the page's own:
 * he has to be seen lying, and a body goes on settling for a moment after it has met the floor. Regression (filmed, 2026-12-24):
 * the page came 160 ms after he was down, and at Fast before he was.
 */
const LIES = { long: 400, least: 240 } as const;
const LIES_SO: readonly Beat[] = [{ beat: "hold", ms: LIES.least, real: true, press: "ends" }];
const LIES_THERE: readonly Beat[] = [{ beat: "pace", rate: 1 }, { beat: "hold", ms: LIES.long, press: "ends" }, ...LIES_SO];

/** How a cue ends the fight on the page, and how long after it begins what she plays with goes, or null for one that does not: the last of them goes, or she does, and who struck her. */
export function endingIn({ beats, replay, at }: { readonly beats: readonly Beat[]; readonly replay: number; readonly at: number }): Ends | null {
  const end = beats.find((b): b is Extract<Beat, { readonly beat: "pace" }> => b.beat === "pace" && b.nears !== undefined);
  if (end === undefined) return null;
  const after = Math.ceil(end.nears! / end.rate);
  if (!beats.some((b) => b.beat === "pose" && isFall(b.pose))) return { how: "won", after };
  const by = beats.flatMap((b) => (b.beat === "hit" && b.ends === true && b.striker !== undefined ? [b.striker] : []))[0] ?? null;
  return { how: "lost", after, lies: after + ENDS_HER.lies, by, replay, at };
}

/** Whether nothing more reaches foe `uid` between this event and its defeat. */
function fells(uid: number, cue: EventCue): boolean {
  const { list, i } = placeOf(cue);
  for (const x of list.slice(i + 1)) {
    if (isBlock(x)) return false;
    if (x.e === "hit" && x.target.unit === "enemy" && x.target.uid === uid) return false;
    if (x.e === "defeated" && x.enemy === uid) return x.how !== "fled";
  }
  return false;
}

/** Whether a loss of health is a hit's own (its hit is on the screen already) and not one with no blow to it. */
function ofHit(uid: number, cue: EventCue): boolean {
  const { list, i } = placeOf(cue);
  const last = list.slice(0, i).findLast((x) => isBlock(x) || x.e === "hit" || x.e === "hp");
  return last !== undefined && !isBlock(last) && last.e === "hit" && last.target.unit === "enemy" && last.target.uid === uid;
}

/**
 * What a boss's place does as one of its things moves, by its fight and the thing ("" for the row's own): steel, in time
 * with what is seen (skin/cast.ts `strongbox`).
 */
type BossMove = { readonly sounds: readonly SoundAsk[]; readonly ms: number };
/** The Giant lifts the hammer her turn ended on: a stone off the ground. */
const LIFTS: BossMove = { sounds: [{ sound: "foe.breech", rate: 0.6, gain: -3 }], ms: 260 };
/** How long after the first piece has begun to fall his own blow begins: it lands as that one does, and the others come down on her in it. */
const BLOW_COMES = FALL.strikes - 480;
const BOSS_MOVES: Readonly<Record<string, Readonly<Record<string, BossMove | /** By its own count, `SpotMoved`'s `n`, and how many things fall on her with it. */ ((n: number, falls: number) => BossMove)>>>> = {
  "a1-boss": {
    "": { sounds: [{ sound: "foe.breech", rate: 0.7, after: 215 }, { sound: "foe.block", rate: 0.62, after: 480 }], ms: 780 },
    plate: { sounds: [{ sound: "foe.block", rate: 0.84 }], ms: 150 },
  },
  // The iron man has the bell, and it comes over the square to her (skin/clock.ts `ON`; spot-board.tsx `Struck`).
  // The hand comes loose, runs back over its teeth and drops on one (hour-at.ts).
  "a1-clock": {
    bell: { sounds: [{ sound: "clock.strikes", after: STRUCK.on }], ms: STRUCK.there },
    falls: { sounds: [...[0, 130, 220, 290].map((after, i): SoundAsk => ({ sound: "foe.breech", rate: 1.3 - i * 0.12, gain: -5, after })), { sound: "foe.block", rate: 0.7, gain: -4, after: 385 }], ms: 420 },
  },
  // One of his two hammers goes up over him, and his blow follows (skin/giant.ts).
  "a1-giant": { hammer_lands: LIFTS, hammer_rides: LIFTS },
  // The next pot is pushed in along the road and set down on the fire.
  "a2-boss": { "": { sounds: [{ sound: "foe.breech", rate: 0.55, gain: -4 }, { sound: "case.floor", rate: 0.55, after: 500 }], ms: 640 } },
  // His floor: the marks count as the turn ends, and a cart of sand goes over all of them.
  "a3-boss": {
    "": { sounds: [{ sound: "case.floor", rate: 0.72, gain: -3 }], ms: 420 },
    sand1: { sounds: [{ sound: "mark.sanded", rate: 0.8 }, { sound: "case.floor", rate: 0.6, after: 520 }], ms: 900 },
    sand2: { sounds: [{ sound: "mark.sanded", rate: 0.72 }, { sound: "case.floor", rate: 0.55, after: 520 }], ms: 900 },
  },
  // A piece jerks off its catch and rides over her on the crane; and comes down on her, on the coping and on the bottom of the pool (skin/spots/hung.ts).
  "a3-collection": {
    ...Object.fromEntries(KINDS.flatMap((k, i) => [
      [`loose-${k}`, { sounds: [{ sound: "foe.breech", rate: 0.8 + i * 0.04 }, { sound: "foe.block", rate: 0.55, gain: -7, after: 420 }], ms: 200 }],
      // All of them within his one blow, however many they are.
      [`fall-${k}`, (_: number, all: number) => ({ sounds: [{ sound: "foe.breech", rate: 0.9 + i * 0.04, gain: -7 }, { sound: "case.floor", rate: 0.5 + i * 0.03, after: FALL.strikes - 5 }, { sound: "foe.block", rate: 0.5, gain: -4, after: FALL.strikes }, { sound: "foe.block", rate: 0.62, gain: -7, after: FALL.down }, { sound: "case.floor", rate: 0.72 + i * 0.03, gain: -3, after: FALL.lands }], ms: BLOW_COMES / all })],
    ] as const)),
    // The chains come for what stands in the pool, take hold, and up it goes.
    [HAULS]: { sounds: [{ sound: "foe.block", rate: 0.62, gain: -5, after: 250 }, { sound: "foe.breech", rate: 0.62, after: 330 }, { sound: "foe.block", rate: 0.5, gain: -7, after: HAULS_MS - 60 }], ms: HAULS_MS },
  },
  // The wall goes past her, lower with every step (the way up again is her landing's own, `landingBeats`); and his cart,
  // whose health goes as the sand is on her, his blow after it: heavier the deeper she is.
  "a3-deep": {
    "": (n) => (n === 0 ? { sounds: [], ms: 0 } : { sounds: [{ sound: "case.floor", rate: Math.max(0.42, 0.95 - 0.13 * n), gain: Math.min(2, n - 3) }, { sound: "mark.sanded", rate: Math.max(0.45, 0.8 - 0.08 * n), gain: -6, after: 160 }], ms: 520 }),
    cart: (n) => ({ sounds: [{ sound: "foe.breech", rate: Math.max(0.42, 0.76 - 0.08 * n), gain: Math.min(0, n - 5) }, { sound: "mark.sanded", rate: Math.max(0.4, 0.9 - 0.1 * n), gain: Math.min(3, n - 2), after: 300 }, ...(n > 2 ? [{ sound: "case.floor", rate: 0.5, gain: Math.min(2, n - 4), after: SAND_CART.strikes } as const] : [])], ms: SAND_CART.strikes }),
  },
};
/** How many pieces of the park he lets go over her now. */
const fallsOn = (at: At): number => (at.log ?? []).flatMap(flat).filter((e) => isMech(e, LINE, LINE_EV.spotMoved) && (e.about?.own as SpotMoved | undefined)?.thing?.startsWith("fall-") === true && e.about?.foe !== undefined).length;
/** The fight whose place this is, by its key. */
const keyAt = (at: At): string | undefined => mechOf(at.before ?? null)?.line.spot.trick?.key;
/** A Crawler's meal (the shell's cinema/figure/crawl.ts), ms at Normal: how long, when its teeth close on it, and how far one's is behind the next one's. */
const EATS = "eats", MEAL = { ms: 720, taken: 230, apart: 70 } as const;
/** Lord Alabaster's rod tips the cart that hangs over her at the Deep End: it is up at it for `raises`, and that goes over with it (skin/spots/deep.ts). He holds it so, for as long as `holds`, while the sand runs, until all that was in it is on her (`actBeats`). */
const TIPS_IT = { raises: 110, holds: 1600 } as const;
const tipsIt = (who: FigureId, at: At): readonly Beat[] => (at.level === "off" ? [] : [{ beat: "turn", who }, { beat: "attack", who, at: [], hits: 0, swing: "sweep", weight: weightOf(who, at), with: "carts", ...TIPS_IT }]);
/** The Cook calls the next pot in, on his lid, as long as it is on its way (`BOSS_MOVES`). */
const CALLS = 620;
function calledIn(at: At): readonly Beat[] {
  const cook = keyAt(at) === "a2-boss" && at.level !== "off" ? at.view.encounter?.enemies.find((x) => x.hp > 0 && foeAt(at, FIG.foe(x.uid)) === "cook") : undefined;
  return cook === undefined ? [] : [{ beat: "pose", who: FIG.foe(cook.uid), pose: GONG, as: "idle", ms: CALLS }, { beat: "sound", sound: "foe.gong", after: Math.round(CALLS * STRIKES_AT), dip: 4 }];
}
/** The Huntsman's net: he throws it over a kind of her tricks as her turn ends, whatever else he does this turn; and in her next one it catches a trick of that kind, on her as she does it. */
function netted(e: Mech, at: At): readonly Beat[] {
  const him = e.about?.foe, over = him === undefined ? mechOf(at.before ?? null)?.line.spot.trick?.net?.over : KINDS[e.n];
  if (over == null) return [];
  if (him === undefined) return [stamp(HERO, `net-${over}`), { beat: "sound", ...CATCHES }];
  const who = FIG.foe(him as number);
  return [{ beat: "turn", who }, { beat: "pose", who, pose: STRIKES, as: "attack", ms: CAST.ms }, { beat: "sound", sound: "foe.breech", rate: 1.5, gain: -8, after: CAST.ms * STRIKES_AT }, hold(CAST.ms * STRIKES_AT, at.level), stamp(HERO, `net-${over}`, 1, him as number), hold(CAST.seen, at.level)];
}
/** His throw, and how long the net is looked at over her before he does anything else, ms; and what it sounds like as it catches. */
const CAST = { ms: 640, seen: 420 } as const, CATCHES = { sound: "foe.block", rate: 1.3, gain: -6 } as const;
/** The place does something by itself: a boss's own move, else the floor under what came down; and The Great No's hammer on his floor, for a sign to come up. */
function movedBeats(e: Mech, cue: EventCue, at: At): readonly Beat[] {
  const thing = (e.about?.own as SpotMoved | undefined)?.thing;
  if (thing === "sign" && e.about?.foe !== undefined) {
    // It strikes nobody, so it is a move of his own: an `attack` with no hit to land is only a step.
    const who = FIG.foe(e.about.foe as number);
    return [{ beat: "turn", who }, { beat: "pose", who, pose: STRIKES, as: "attack", ms: HAMMER }, { beat: "sound", sound: "case.floor", rate: 0.62, after: HAMMER * STRIKES_AT, dip: 6 }, hold(HAMMER * STRIKES_AT, at.level)];
  }
  if (thing === CASTS) return netted(e, at);
  // The Cook dips her in the pot she rode on under: he has the lid off it, and what boils over goes to her; what it costs her lands as it is there.
  if (thing === DIPPED && e.about?.foe !== undefined && at.level !== "off") {
    const who = FIG.foe(e.about.foe as number);
    return [{ beat: "turn", who }, { beat: "attack", who, at: [HERO], hits: 1, swing: "shot", weight: weightOf(who, at), with: "flame", flies: DIPS.over }];
  }
  // The Crawlers she left up eat of the steps, all at once: that is what they do in place of a bite at her.
  if (thing === undefined && keyAt(at) === "a2-rubble") {
    const up = (at.view.encounter?.enemies ?? []).filter((x) => x.hp > 0).map((x) => x.uid as number), eat = foesIn(at.before ?? at.obs).filter((x) => x.enemy === "crawler" && up.includes(x.uid as number));
    if (eat.length > 0) return [...eat.map((x, i): Beat => ({ beat: "pose", who: FIG.foe(x.uid as number), pose: EATS, as: "idle", after: i * MEAL.apart, ms: MEAL.ms })), { beat: "sound", sound: "foe.bite", after: MEAL.taken }, { beat: "sound", ...PLACE, after: MEAL.taken }, hold(MEAL.ms, at.level)];
  }
  // What of his pieces got past her Block is in the blow they came down with (`pastWith`).
  if (thing === PAST) return [];
  const own = BOSS_MOVES[keyAt(at) ?? ""]?.[thing ?? ""];
  if (own !== undefined) {
    const { sounds, ms } = typeof own === "function" ? own(e.n, Math.max(1, fallsOn(at))) : own;
    return [...(thing === "cart" && e.about?.foe !== undefined ? tipsIt(FIG.foe(e.about.foe as number), at) : []), ...(thing === undefined ? calledIn(at) : []), ...sounds.map((s): Beat => ({ beat: "sound", ...s })), hold(ms, at.level)];
  }
  return [{ beat: "sound", ...PLACE }, ...thrownBy(e, cue, at), hold(thing === undefined ? HOLD.place : HOLD.comes, at.level)];
}
/** One of The Great No's signs whips down at her from where it stands: it is on a pole, and goes nowhere. What it does to her follows. */
const whips = (sign: number, at: At): readonly Beat[] => [{ beat: "pose", who: FIG.foe(sign), pose: STRIKES, as: "attack", ms: WHIP }, { beat: "sound", sound: "foe.block", rate: 1.2, gain: -5, after: WHIP * STRIKES_AT }, hold(WHIP * STRIKES_AT, at.level)];
/** Whether these (`felled`) are the last of the fight going by an end of his own. */
const byHisOwn = (goes: readonly Beat[]): boolean => goes.some((b) => b.beat === "pace") && goes.some((b) => b.beat === "pose" && b.lies === true);
/** Whether these (`felled`) are the last of the fight going over by the stage's own fall, slowed; no boss does. */
const slowed = (goes: readonly Beat[]): boolean => goes.some((b) => b.beat === "pace") && goes.some((b) => b.beat === "defeat" && b.own === undefined);
/** Whether foe `uid`, whose `defeated` this is, went over on the fight's last blow, slowed or by an end of his own, and nothing else holds the page. */
function fellLast(uid: number, cue: EventCue, at: At): boolean {
  const { list, i } = placeOf(cue);
  const hit = list.slice(0, i).findLast((x) => !isBlock(x) && isFoeHit(x) && x.target.uid === uid);
  if (hit === undefined || isBlock(hit)) return false;
  const goes = felled(uid, { ...cue, event: hit }, at, 0);
  return slowed(goes) || byHisOwn(goes);
}

/** How one that flees goes, where it does not run off the edge: a paid Bailiff walks, and one that came out of the ground goes back into it (2026-12-23: a Crawler whose hole caved in ran off backwards, through the one beside it). */
function outBy(e: Of<"defeated">, cue: EventCue, at: At): { readonly by?: OwnMove } {
  if (e.how !== "fled") return {};
  if (paidOff(e.enemy as number, placeOf(cue).list)) return { by: { pose: LEAVES, ms: PAID.ms, waits: PAID.waits, behind: true } };
  const own = at.level === "off" ? null : fleesBy(foeAt(at, FIG.foe(e.enemy)) ?? "");
  return own === null ? {} : { by: { ...own, dark: true } };
}

/** Whether the next thing her debts do after this event is to send another Bailiff in. */
function nextOwedComes(cue: EventCue): boolean {
  const { list, i } = placeOf(cue), next = list.slice(i + 1).find((x) => !isBlock(x) && x.e === "mech" && x.by === DEBT);
  return next !== undefined && !isBlock(next) && isMech(next, DEBT, DEBT_EV.bailiff);
}

/**
 * A paid Bailiff walks off, and the next debt's waits until the gods' line has been read. Regression (2026-12-24, a
 * stranger who owed two): he came in 0.8 s after the line began, his own words took its place as its last letter was
 * sprayed, and her two debts were one with nothing seen to say it was paid.
 */
const paidIsRead = (uid: number, cue: EventCue): readonly Beat[] =>
  paidOff(uid, placeOf(cue).list) && nextOwedComes(cue) ? [{ beat: "hold", ms: LET_OFF_MS, press: "ends" }] : [];

/** What comes in as the room's next wave: a Tangle is what crawls together out of Brother Many, so it gets up from the floor there, on the cue after its own. One that fell in this step and is back gets up where it lies. */
function comesIn(e: Of<"arrived">, cue: EventCue, at: At): readonly Beat[] {
  if (fellBefore(e.enemy, cue)) {
    // One with an end of its own went down by that, so it comes up by the same run backwards, and stands by the stamp.
    const up: readonly Beat[] = isBelow(e.def as string) && at.level !== "off" ? [{ beat: "pose", who: FIG.foe(e.enemy), pose: RISE, as: "move", ms: UP_AGAIN }] : [];
    // On legs of his own he is heard at each part of him that he sets down, and stands by his stamp.
    const mine = at.level === "off" ? null : risesFor(e.def as string);
    const heard: readonly Beat[] = mine === null ? [{ beat: "sound", ...STAMP }] : [...mine.sets.map((after, i): Beat => ({ beat: "sound", sound: mine.foot, rate: 0.8 + 0.08 * i, gain: -4, after })), { beat: "sound", ...STAMP, after: 0.86 * mine.ms }];
    return [{ beat: "arrive", who: FIG.foe(e.enemy), from: "floor" }, ...up, ...heard];
  }
  if (at.level === "off") return [{ beat: "arrive", who: FIG.foe(e.enemy), from: "right" }];
  // He has stood there since the place opened: he is told of as he is lit.
  const lit = waitsInDark(at);
  if (lit?.uid === (e.enemy as number)) return [{ beat: "arrive", who: lit.who, from: "right", drops: lit.drops, by: { pose: COMES_LIT, ms: BOSS_LIT.ms } }, BOSS_LIT];
  // A sign has no turn of its own to be told after it, so it swings up as it comes in, and rings.
  if (isSign(e.def as string)) return [{ beat: "pose", who: FIG.foe(e.enemy), pose: RISE, as: "move", ms: SIGN_UP.ms }, { beat: "sound", sound: "foe.block", rate: 0.7, after: 300 }, { beat: "hold", ms: SIGN_UP.seen }];
  if (isTangle(e.def as string)) return [{ beat: "hold", ms: UP_AFTER }];
  const who = FIG.foe(e.enemy), { list } = placeOf(cue), { by, hits } = swingIn(list), arrives: Beat = { beat: "arrive", who, from: "right" };
  const own = comesBy(e.def as string);
  // One that comes up out of the ground is on its way as long as another is that walks in, as far as the turn goes.
  if (!by.includes(e.enemy)) return own === null ? [arrives] : [{ ...arrives, by: { ...own, waits: WALKS_IN, behind: true, dark: true } }, { beat: "sound", ...BREAKS_UP }];
  return [arrives, ...guardsHer(hits, at), { beat: "attack", who, at: [HERO], hits: 1, swing: "blow", weight: weightOf(who, at), raises: COMES.raises, overlaps: true, home: COMES.home }, hold(COMES.stepsIn, at.level)];
}
/**
 * The hits a wave has for her as it steps in (core `WaveDef.onIn`), one for each kind of them, and who of them is seen to
 * strike each: the last of its kind to come. Regression (seen on film, 2026-12-23): her health fell by 8 with no blow, while
 * the next Greedygut stood where the one before him lay.
 */
function swingIn(list: readonly (GameEvent | Block<GameEvent>)[]): { readonly by: readonly number[]; readonly hits: readonly Of<"hit">[] } {
  const last = new Map<string, number>(), hits: Of<"hit">[] = [];
  for (const x of list.slice(list.findLastIndex((y) => !isBlock(y) && y.e === "waveIn") + 1 || list.length)) {
    if (isBlock(x)) break;
    if (x.e === "arrived" && hits.length === 0) last.set(x.def as string, x.enemy);
    else if (isHerHit(x)) hits.push(x);
    else if (x.e !== "intent" && x.e !== "hp" && x.e !== "block") break;
  }
  return { by: [...last.values()].slice(0, hits.length), hits };
}
/** Whether the next of them walk in after this blow of hers, and she strikes nobody before they do. */
function nextWalksIn(cue: EventCue): boolean {
  const { list, i } = placeOf(cue), rest = list.slice(i + 1).flatMap((x) => (isBlock(x) ? [] : [x])), wave = rest.findIndex((x) => x.e === "waveIn");
  return wave >= 0 && !rest.slice(0, wave).some(isFoeHit);
}
/** Whether foe `uid`, one that gets back up, falls after this event: it is back on the board where it lay, or is kept down. */
function goesOver(uid: number, cue: EventCue): boolean {
  const { list, i } = placeOf(cue);
  const fall = list.findIndex((x, at) => at >= i && !isBlock(x) && x.e === "defeated" && x.enemy === uid);
  return fall >= 0 && list.slice(fall + 1).some((x) => !isBlock(x) && ((x.e === "arrived" && x.enemy === uid) || (isMech(x, LINE, FOE_EV.staysDown) && x.about?.foe === uid)));
}

/** The floor under one that goes over, and under his feet again: the shell's own fall, deeper, and the music sinks as he lies there. */
const THUD = { sound: "case.floor", rate: 0.72, dip: 16 } as const;
/** The spot's trick done, as its thing gives way; and the place doing something by itself. */
const TRICK = { sound: "case.floor", rate: 0.8, after: 60, dip: 8 } as const;
const PLACE = { sound: "case.floor", rate: 1.1, gain: -5 } as const;
const STAMP = { sound: "case.floor", rate: 0.86, after: 620, dip: 6 } as const;
/** How long the turn waits for one that walks in (the shell's stage/timing.ts); and the ground broken from under it by one that comes up. */
const WALKS_IN = 350;
const BREAKS_UP = { sound: "case.floor", rate: 1.3, gain: -5, after: 90 } as const;

/**
 * One that gets back up goes over as the blow leaves him with nothing, his plate at 0 while he lies there, which is what
 * makes his getting up seen (2026-12-22: gone and back within half a second, it read as a flicker). One kept down goes
 * over the same way, so what kept him there is told apart.
 */
function goesDown(e: Of<"hp">, cue: EventCue, at: At): readonly Beat[] {
  if (e.unit.unit !== "enemy" || e.delta >= 0 || !fells(e.unit.uid, cue) || !goesOver(e.unit.uid, cue)) return [];
  return [{ beat: "defeat", who: FIG.foe(e.unit.uid), how: "down", weight: weightOf(FIG.foe(e.unit.uid), at), back: true }, { beat: "sound", ...THUD, after: fallsFor(foeAt(at, FIG.foe(e.unit.uid)) ?? "", true) - 20 }];
}

/** Whether health of hers that goes is a blow's own: one that got through her Block, with no loss of hers since. */
function ofHerHit(cue: EventCue): boolean {
  const { list, i } = placeOf(cue);
  const was = list.slice(0, i).findLast((x) => !isBlock(x) && ((x.e === "hit" && x.target.unit === "player" && x.amount > x.absorbed) || (x.e === "hp" && x.unit.unit === "player")));
  return was !== undefined && !isBlock(was) && was.e === "hit";
}
/** Whose thing came over to her just before this event, to cost her as it is there: the bell of a clock that strikes at her, Lord Alabaster's cart of sand, or the Cook's pot. */
function struckBy(cue: EventCue): FigureId | null {
  const { list, i } = placeOf(cue), last = list[i - 1];
  if (last === undefined || isBlock(last) || !isMech(last, LINE, LINE_EV.spotMoved) || last.about?.foe === undefined) return null;
  return ["bell", "cart", DIPPED].includes((last.about.own as SpotMoved | undefined)?.thing ?? "") ? FIG.foe(last.about.foe as number) : null;
}
/**
 * Whether it is the place that costs her this as she ends her turn: the Ditch's flood, or its price for a ride or a landing. A fall has its number already.
 * Regression (2026-12-25): what a landing or a ride took at The Pots, Same as His, The Bigger They Come and two more went off her bar with no number.
 */
function ofThePlace(e: Of<"hp">, cue: EventCue): boolean {
  const { list, i } = placeOf(cue), was = list[i - 1];
  return cue.within.some((b) => b.block === "endTurn") && e.by?.src === "module" && e.by.id === LINE && !(was !== undefined && !isBlock(was) && isMech(was, LINE, LINE_EV.wipedOut));
}
/** What gets past her Block with this blow of his, whatever that stops: of the pieces of Lord Alabaster's collection that came down in it. */
function pastWith(cue: EventCue): number {
  const { list, i } = placeOf(cue), next = list.slice(i + 1).find((x) => !isBlock(x) && (isHerHit(x) || isMech(x, LINE, LINE_EV.spotMoved)));
  return next !== undefined && !isBlock(next) && isMech(next, LINE, LINE_EV.spotMoved) && (next.about?.own as SpotMoved | undefined)?.thing === PAST ? next.n : 0;
}
/** Whether foe `uid` was defeated earlier among the events beside this one. */
function fellBefore(uid: number, cue: EventCue): boolean {
  const { list, i } = placeOf(cue);
  return list.slice(0, i).some((x) => !isBlock(x) && x.e === "defeated" && x.enemy === uid);
}
/** Who comes up out of the floor: a Tangle, and one of The Great No's signs. */
const isTangle = (enemy: string): boolean => enemy === "handful";
const isSign = (enemy: string): boolean => Object.values(SIGNS).some((k) => k === enemy);
/** The Tangle that came in just before this event, getting up. */
function getsUp(cue: EventCue, at: At): readonly Beat[] {
  const { list, i } = placeOf(cue), last = list[i - 1];
  if (last === undefined || isBlock(last) || last.e !== "arrived" || !isTangle(last.def as string) || at.level === "off") return [];
  return [{ beat: "pose", who: FIG.foe(last.enemy), pose: RISE, as: "move", ms: END.ms }];
}

/** A figure's weight, read where it stands: the step's first observation, then its last (a foe the step felled is gone from the last). */
function weightOf(who: FigureId, at: At): Weight {
  if (who === HERO) return HERO_WEIGHT;
  for (const o of [at.before, at.obs]) {
    const e = foesIn(o).find((x) => FIG.foe(x.uid) === who);
    if (e !== undefined) return foeWeight(e.enemy);
  }
  return "medium";
}

/** A hold of `ms` at light and lively; with motion off, one look at a number. */
const hold = (ms: number, level: MotionLevel | undefined): Beat => ({ beat: "hold", ms: level === "off" ? READ_MS : ms });

/** A stamp slammed on a figure (the shell's status beat): a mark of hers, or what a foe took or holds. */
const stamp = (who: FigureId, glyph: GlyphName, delta = 1, by: number | null = null): Beat => ({ beat: "status", who, glyph, delta: Math.max(1, delta), ...(by === null ? {} : { by: FIG.foe(by) }) });

/** Coin of hers a foe has taken, on its way over to him: three to six pieces for how much of it there was. */
const toHim = (foe: number, coin: number): Beat => ({ beat: "status", who: FIG.foe(foe), glyph: "gold", delta: Math.max(1, coin), by: HERO, pieces: Math.min(6, Math.max(Math.min(3, coin), Math.ceil(coin / 5))) });

// ---- a card played -----------------------------------------------------------------------------------------------

/** The card a play block plays: the card that leaves the hand in it, faced from the step's first observation, else the run's deck. */
function playedCard(block: Block<GameEvent>, at: At): string | null {
  const moved = flat(block).find((e): e is Of<"cardMoved"> => e.e === "cardMoved" && e.from === "hand");
  if (moved === undefined) return null;
  const o = at.before ?? at.obs;
  const hand = o?.screen.view === "encounter" ? o.screen.hand : [];
  return (hand.find((h) => h.uid === moved.card) ?? o?.run.deck.find((c) => c.uid === moved.card))?.card ?? null;
}

/** Whether a block joins this card to the line (the line's `trick` event names it). */
const joinsLine = (block: Block<GameEvent>, card: number): boolean => flat(block).some((e) => isMech(e, LINE, LINE_EV.trick) && e.about?.card === card);

/** Whether this card's play is that it goes on the line, and nobody is hit by it: the way of nearly every card. */
const goesOnLine = (block: Block<GameEvent>, card: number): boolean => joinsLine(block, card) && !flat(block).some((e) => isFoeHit(e) || cardLanding(e) !== null);

/** Whether a block feeds a card to the Wood Chipper: no trick of hers, but a card gone into the machine and others out of it. */
const feeds = (block: Block<GameEvent>): boolean => flat(block).some((e) => isMech(e, LINE, LINE_EV.fed));

/** The card that sends her round, and how much of its move is over when she is back before them: only then does the lap pay, and only then does anybody step up to her. */
const LAP_CARD = "lap_of_honour", BACK_ROUND = 0.92;
const closesRound = (block: Block<GameEvent>): boolean => block.children.some((x) => !isBlock(x) && isMech(x, LINE, LINE_EV.round));
/** She does the trick of this name, for as long as that trick takes. */
const move = (name: string, as: string): Beat => ({ beat: "pose", who: HERO, pose: name, as, ms: trickFor(name).ms });

/**
 * Her pose for a card, then her attack at the foes it hits in its play. A card that lands the line does its trick with the
 * rest of the line as the landing is played back (`landingBeats`); one that is no trick is watched first.
 */
function playBeats(block: Block<GameEvent>, at: At): readonly Beat[] {
  if (feeds(block)) return [];
  const card = playedCard(block, at);
  const moved = flat(block).find((e): e is Of<"cardMoved"> => e.e === "cardMoved" && e.from === "hand");
  const trick = moved !== undefined && joinsLine(block, moved.card);
  // The card leaves her hand on the press itself, and the trick begins with it (`ontoLine`).
  if (moved !== undefined && goesOnLine(block, moved.card)) return [];
  // One that sends her round goes to her first, and she is off with it (`LINE_EV.lapped`).
  if (block.children.some((x) => !isBlock(x) && isMech(x, LINE, LINE_EV.lapped))) return [];
  const pose = card === null ? ({ beat: "pose", who: HERO, pose: AS.card } as const) : move(cardSlug(card), trick ? AS.trick : AS.card);
  if (block.children.some((x) => !isBlock(x) && cardLanding(x) !== null)) return trick ? [] : [pose, hold("ms" in pose ? pose.ms * 0.8 : HOLD.line, at.level)];
  const hits = flat(block).filter(isFoeHit).map((e) => FIG.foe(e.target.uid));
  if (hits.length === 0) return [pose];
  return [pose, { beat: "attack", who: HERO, at: [...new Set(hits)], hits: hits.length, swing: "blow", weight: HERO_WEIGHT, ...(endsWith(block.children, at) ? { past: true } : { rides: leavesBy(trickFor(card === null ? LAND_POSE : cardSlug(card))) }) }];
}

/**
 * A card leaving the hand as it is played (core moves it to `resolving`, which no pile draws): a trick flies to the line,
 * any other card to the pile its play leaves it in. The move out of `resolving` after it is silent.
 */
function playedFlight(e: Of<"cardMoved">, cue: EventCue, at: At): readonly Beat[] {
  const play = cue.within.findLast((b) => b.block === "play");
  if (play === undefined) return [];
  // The trick that closes a round is the round: the card goes on the line, and she rides (`LINE_EV.round`).
  if (at.level !== "off" && closesRound(play)) return [{ beat: "card", uid: e.card, from: ZONE.hand, to: ZONE.line }, hold(PACE.way, at.level)];
  if (goesOnLine(play, e.card)) return ontoLine(e.card, playedCard(play, at), at);
  if (joinsLine(play, e.card)) return [{ beat: "card", uid: e.card, from: ZONE.hand, to: ZONE.line }];
  const out = flat(play).find((x): x is Of<"cardMoved"> => x.e === "cardMoved" && x.card === e.card && x.from === "resolving");
  const to = out === undefined ? undefined : ZONE_OF[out.to];
  return to === undefined || to === ZONE.hand ? [] : [{ beat: "card", uid: e.card, from: ZONE.hand, to }];
}

/** How long after the press she is off the ground, ms at Normal. */
const POPS = 60;
/** A card on its way to its place on the line, and her with the trick it is: the line takes it as it is there. */
const ontoLine = (uid: number, card: string | null, at: At): readonly Beat[] => {
  const pose: Beat = card === null ? { beat: "pose", who: HERO, pose: AS.card } : move(cardSlug(card), AS.trick);
  return [{ beat: "card", uid, from: ZONE.hand, to: ZONE.line }, { ...pose, after: POPS, quick: true } as Beat, ...(at.level === "off" ? [] : [hold(PACE.way, at.level)])];
};

function cardBeats(e: Of<"cardMoved">, cue: EventCue, at: At): readonly Beat[] {
  if (e.from === "hand" && e.to === "resolving") return playedFlight(e, cue, at);
  const fed = cue.within.some(feeds), foe = e.from === "deck" && e.to === "hand" ? actorAt(cue, at) : null;
  // What a foe gives her is what he held out to her.
  if (foe !== null) return [{ beat: "card", uid: e.card, from: handsOf(foe), to: ZONE.hand }];
  const from = fed && e.from === "deck" ? ZONE.chipper : ZONE_OF[e.from];
  const to = fed && e.to === "exhausted" ? ZONE.chipper : ZONE_OF[e.to];
  if (from === undefined || to === undefined || from === to) return [];
  // The hand goes off close together, and the first of them draws back behind it; the next one comes card by card.
  if (e.from === "hand" && e.to === "discard" && cue.within.some((b) => b.block === "endTurn")) return [{ beat: "card", uid: e.card, from, to, quick: true, gap: PACE.away, behind: true }];
  return [{ beat: "card", uid: e.card, from, to, ...(from === ZONE.draw && to === ZONE.hand ? { gap: PACE.row, turns: true as const } : {}) }];
}

// ---- a landing ---------------------------------------------------------------------------------------------------


/** Whether the last of these blows of hers ends the fight. */
const endsWith = (entries: readonly (GameEvent | Block<GameEvent>)[], at: At): boolean => {
  const last = entries.findLast((x) => !isBlock(x) && isFoeHit(x));
  return last !== undefined && !isBlock(last) && isFoeHit(last) && lastBlow(last.target.uid, { t: "event", event: last, within: [{ block: "endTurn", label: "", children: entries }] } as EventCue, at);
};

/** The art slug of the line's last card, as the step's first observation shows the line; null for none. */
function lastCardSlug(at: At): string | null {
  const o = at.before ?? null;
  const cards = mechOf(o)?.line.cards ?? [];
  for (const t of [...cards].reverse()) {
    const c = o?.run.deck.find((d) => (d.uid as number) === t.uid);
    if (c !== undefined) return cardSlug(c.card);
  }
  return null;
}

/** Velvet, where the landing among these found her at 1: there is no health of hers for it to take, so the rules log no hit, and what it met says so itself. Null for any other. */
const metAtOne = (entries: readonly (GameEvent | Block<GameEvent>)[], at: At): number | null =>
  entries.some((x) => !isBlock(x) && isMech(x, LINE, LINE_EV.receiver)) && !entries.some((x) => !isBlock(x) && isFoeHit(x)) ? velvetIn(at) : null;

/**
 * A landing, at its turn end's start (the block holds the line's `landed`, wherever the landing's hits stand in it), or at
 * a card's own `landed` in the middle of a turn; `entries`, what the log says of it: the
 * line again, trick by trick (playback.ts), then up for a breath and the blow, one attack at every foe its hits reach, named foe first: a 720
 * where the bar holds its spins. A press while the line plays goes straight to the blow. With no landing shown to play
 * back, her pose is the 720 or the line's last card. Its way down ends in its first blow and she is held as long as each
 * holds: a landing on nobody has only its own time.
 */
function landingBeats(entries: readonly (GameEvent | Block<GameEvent>)[], landed: Mech, at: At): readonly Beat[] {
  const hits = entries.filter((x): x is Of<"hit"> & { readonly target: Extract<UnitRef, { readonly unit: "enemy" }> } => !isBlock(x) && isFoeHit(x)).map((e) => FIG.foe(e.target.uid)), met = metAtOne(entries, at);
  if (met !== null) hits.push(FIG.foe(met));
  // From the last of them she rides home, further off him where she spun on her way there.
  const blowIn = (pose: string): readonly Beat[] => (hits.length === 0 ? [] : [{ beat: "attack", who: HERO, at: [...new Set(hits)], hits: hits.length, swing: "blow", weight: HERO_WEIGHT, ...(endsWith(entries, at) ? { past: true } : { rides: leavesBy(trickFor(pose)) }) }]);
  const landing = cardLanding(landed)?.landing ?? landingOn(at.before, landedOn(entries));
  if (landing !== null && landing.tally.length > 0) {
    const p = playbackOf(landing, at.level), comes = slam(landing.seven20, p.force);
    return [
      ...p.steps.flatMap((s): readonly Beat[] => (s.round !== undefined && s.mark === undefined && s.hour === undefined ? [{ beat: "pose", who: HERO, pose: goesRound(s.ms, s.round), as: AS.trick, after: s.at, ms: s.ms }] : s.hour === undefined ? [{ beat: "pose", who: HERO, pose: inLine(cardSlug(s.key)), as: AS.trick, after: s.at, ms: Math.round(s.ms * 1.2) }] : [{ beat: "sound", sound: "clock.strikes", gain: -5, after: s.at }])),
      { beat: "pose", who: HERO, pose: comes, as: AS.trick, after: p.counted, ...(hits.length > 0 ? {} : { ms: Math.round((p.hit - p.counted) / SLAM_LANDS) }) },
      ...p.steps.flatMap((s): readonly Beat[] => (s.mark === undefined ? [] : [{ beat: "sound", sound: "case.floor", rate: 1.25 - 0.1 * Math.min(6, s.mark.on), gain: -5, after: s.at }])),
      { beat: "hold", ms: p.hit, press: "ends" },
      ...blowIn(comes),
    ];
  }
  const bar = unpackBar(landed.n);
  const seven20 = bar.spin >= lineTuning(playedBy(at.before ?? at.obs)).seven20;
  const slug = seven20 ? SEVEN_TWENTY : (lastCardSlug(at) ?? LAND_POSE);
  return [move(slug, AS.trick), ...blowIn(slug)];
}

/** How much of the golden hand's moment is watched before its coin is paid: she is on her way down, both arms up. */
const HAND_PAYS = 0.8;
/** It waits for her to be back in her place from the blow, ms. */
const HAND_WAITS = 220;

/** The golden hand's moment (skin/golden.ts), held until its coin is paid; a page with motion off holds the two hands together. */
function handBeats(e: Mech, at: At): readonly Beat[] {
  const pose = handAt(lineTuning(playedBy(at.before ?? at.obs)), e.n)?.greeting;
  if (pose === undefined) return [];
  const { ms } = trickFor(pose);
  if (at.level === "off") return [{ beat: "pose", who: HERO, pose, as: AS.trick, ms: HOLD.handStill }, { beat: "hold", ms: HOLD.handStill, press: "ends" }];
  return [{ beat: "pose", who: HERO, pose, as: AS.trick, after: HAND_WAITS, ms }, { beat: "hold", ms: HAND_WAITS + Math.round(ms * HAND_PAYS), press: "ends" }];
}

/** The hand's coin: stamped on her as what is left of the moment runs off, quickly where a click cut it short. */
const handPays = (coin: number, at: At): readonly Beat[] => [...(at.level === "off" ? [] : [{ beat: "pose", who: HERO, pose: FIVE_OVER, as: AS.trick, ms: trickFor(FIVE_OVER).ms } as const]), stamp(HERO, "gold", coin)];

// ---- a foe's act -------------------------------------------------------------------------------------------------

/**
 * Who acts in an `enemyAct` block, by uid. Core runs each foe on the board as the enemy turn begins, left to right, but
 * one just in (rule 54) and one gone before its act comes (core enemy-turn.ts). So the k-th act is the k-th such foe of
 * the step's first observation still standing as its act comes. With no first observation, the k-th foe of the row as
 * it stands.
 */
function actorOf(act: Block<GameEvent>, within: readonly Block<GameEvent>[], at: At): number | null {
  const turn = within.at(-1);
  const entries = turn?.children ?? [];
  const k = entries.filter((c): c is Block<GameEvent> => isBlock(c) && c.block === "enemyAct").indexOf(act);
  const row = at.view.encounter?.enemies.map((e) => e.uid as number) ?? [];
  const first = foesIn(at.before);
  if (first.length === 0) return row[Math.max(0, k)] ?? row.at(-1) ?? null;
  // The foes gone in this turn so far, as each act came.
  const goneBy: number[][] = [];
  const gone: number[] = [];
  for (const x of entries) {
    if (isBlock(x) && x.block === "enemyAct") goneBy.push([...gone]);
    for (const e of flat(x)) {
      if (e.e === "defeated") gone.push(e.enemy);
      // One that got back up acts in its turn.
      else if (e.e === "arrived" && gone.includes(e.enemy)) gone.splice(gone.indexOf(e.enemy), 1);
    }
  }
  // Standing as the turn began: on the board now, or gone in this turn before this act.
  const began = new Set([...row, ...(goneBy[k] ?? [])]);
  const actors = first.filter((e) => !e.justIn && began.has(e.uid)).map((e) => e.uid as number);
  let next = 0;
  for (let j = 0; j <= k; j++) {
    while (next < actors.length && (goneBy[j] ?? []).includes(actors[next]!)) next++;
    if (j === k) return actors[next] ?? null;
    next++;
  }
  return null;
}

/** What a foe can do, and which of it its intent showed for this act. */
function actOf(uid: number, at: At) {
  const e = foesIn(at.before).find((x) => x.uid === uid) ?? foesIn(at.obs).find((x) => x.uid === uid);
  const def = e === undefined ? undefined : playedBy(at.before ?? at.obs).content.enemies[e.enemy as keyof typeof game.content.enemies];
  if (def === undefined) return null;
  const intent = e?.intent ?? null;
  return { all: def.pattern.actions, shown: intent === null ? undefined : def.pattern.actions.find((a) => a.id === intent.action) };
}
/** How a foe makes its act: by the way its shown move hits (its intent), else the way every move of its hits, else a blow. */
function swingOf(uid: number, at: At): Swing {
  const act = actOf(uid, at);
  if (act === null) return "blow";
  if (act.shown?.how !== undefined) return SWING[act.shown.how];
  const hows = new Set(act.all.flatMap((a) => (a.how === undefined ? [] : [SWING[a.how]])));
  return hows.size === 1 ? [...hows][0]! : "blow";
}
/** Whether it is on its cue: her line rides, and what it does is doubled (the status it wears for that turn). */
const onCue = (uid: number, at: At): boolean => ((at.view.encounter?.enemies.find((e) => e.uid === uid)?.statuses as Readonly<Record<string, number>> | undefined)?.[FOE_STATUS.cue] ?? 0) > 0;
/** What it makes it with (blows.ts). A cue is one blow, and another on a line that rides: twice the hit, and seen to be. */
function madeWith(uid: number, at: At): string | undefined {
  const act = actOf(uid, at)?.shown, by = act && withOf(act);
  return by === "cue" && onCue(uid, at) ? "cueRiding" : by;
}

/** Whose blow on her this is: the foe's whose act it is in, or the boot of the front one as she rides by. */
const blowOf = (e: Of<"hit">, cue: EventCue, at: At): number | null => (e.attack ? actorAt(cue, at) : ((bootOf(at.view.encounter?.enemies ?? [], at)?.uid as number | undefined) ?? null));
const struckHer = (e: Of<"hit">, cue: EventCue, at: At): FigureId | undefined => {
  const uid = blowOf(e, cue, at);
  return uid === null ? undefined : FIG.foe(uid);
};
/** What a blow on her would do to her as her last one (bodies.ts). */
function downedBy(e: Of<"hit">, cue: EventCue, at: At): Downed {
  const uid = blowOf(e, cue, at), foe = foesIn(at.before ?? at.obs).find((x) => x.uid === uid)?.enemy;
  return foe === undefined ? "back" : downsHer(foe as string, e.attack ? madeWith(uid as number, at) : BOOT, swingOf(uid as number, at));
}

/**
 * A foe's act: the light moves to it, and it attacks her as often as its act hits her. An act that does something else
 * (a grab, a whistle, a load) is a step into the light; one that only loses its Block does nothing.
 */
function actBeats(act: Block<GameEvent>, within: readonly Block<GameEvent>[], at: At): readonly Beat[] {
  const uid = actorOf(act, within, at);
  if (uid === null) return [];
  const who = FIG.foe(uid);
  const evs = flat(act);
  const hits = evs.filter(isHeroHit).length;
  const acts = evs.some((e) => !(e.e === "block" && e.delta <= 0) && !(e.e === "hp" && e.cause === "bleeding"));
  const turn: Beat = { beat: "turn", who };
  if (hits === 0 && !acts) return [turn];
  const swing = swingOf(uid, at), theirs = theirTurn(at), there = theirs.boots === uid && theirs.stays && act === theirs.first;
  const guard = there && theirs.guards ? [] : guardsHer(evs, at), using = madeWith(uid, at), by = { swing, weight: weightOf(who, at), ...(using === undefined ? {} : { with: using }), ...(pullsHer(using) ? { pulls: true as const } : {}), ...(shakesHer(using) ? { shakes: true as const } : {}) };
  if (hits === 0 || at.level === "off" || !(melee(swing) || swing === "sweep"))
    return [turn, ...guard, { beat: "attack", who, at: hits > 0 ? [HERO] : [], hits, ...by, ...(swing === "shot" ? { flies: flightOf(foesIn(at.before ?? at.obs).find((x) => x.uid === uid)?.enemy) } : {}) }];
  // A piece of the park he lets go over her is a thing of the place: all he does is to let it go.
  const shown = actOf(uid, at)?.shown, lets = fallsOn(at) > 0, sends = shown === undefined || lets ? undefined : sentBy(shown);
  const more = sends === "load" && (at.view.encounter?.turn === 1 || endsIn(evs, at)) ? LETS_GO.shown : null;
  return [turn, ...guard, { beat: "attack", who, at: [HERO], hits, ...by, ...(sends === undefined ? {} : { sends }), ...(sends === "spill" ? { there: true as const } : {}), ...(lets || falls(sends) ? { flies: more?.falls ?? LETS_GO.falls } : {}), ...(there ? { there: true, raises: COMES.again } : { raises: COMES.raises + (more?.raises ?? 0) }), ...(act === theirs.last ? { home: COMES.home } : { overlaps: true }) }];
}

/**
 * What of the turn they have hangs together, by its log: who puts his boot in as she rides by (the one in front, where they
 * close in at all) and whether he strikes her himself right after it, so that he stands beside her for it; whether she comes
 * off her board after it with nobody else on the way, so that he is home first; whether her board is up against both; and
 * the act of the last who comes to her.
 */
type Theirs = { readonly boots: number | null; readonly stays: boolean; readonly bails: boolean; readonly guards: boolean; readonly first: Block<GameEvent> | null; readonly last: Block<GameEvent> | null };
const NOBODY: Theirs = { boots: null, stays: false, bails: false, guards: false, first: null, last: null };
function theirTurn(at: At): Theirs {
  const blocks = (at.log ?? []).filter((x): x is Block<GameEvent> => isBlock(x)), of = (kind: Block<GameEvent>["block"]) => blocks.find((b) => b.block === kind);
  const turn = of("enemyTurn");
  if (turn === undefined) return NOBODY;
  const comes = (act: Block<GameEvent>): boolean => {
    const uid = actorOf(act, [turn], at);
    return uid !== null && flat(act).some(isHeroHit) && melee(swingOf(uid, at));
  };
  const acts = turn.children.filter((x): x is Block<GameEvent> => isBlock(x) && x.block === "enemyAct"), first = acts[0] ?? null;
  // By the boot's own hit, who stood in front then.
  const hers = of("endTurn")?.children ?? [], i = hers.findIndex((x) => !isBlock(x) && (isMech(x, LINE, LINE_EV.rode) || isMech(x, LINE, LINE_EV.closedIn)));
  const hit = i < 0 ? undefined : hers[i + 1], gone = hers.slice(0, Math.max(0, i)).flatMap((x) => (isBlock(x) || x.e !== "defeated" ? [] : [x.enemy as number]));
  const booted = hit !== undefined && !isBlock(hit) && isHerHit(hit) ? hit : null;
  const boots = booted === null ? null : (bootOf(foesIn(at.before).filter((x) => !gone.includes(x.uid)), at)?.uid ?? null);
  const stays = boots !== null && first !== null && comes(first) && actorOf(first, [turn], at) === boots, last = acts.findLast(comes) ?? null;
  return {
    boots, stays, first, last, bails: last === null && (at.log ?? []).flatMap(flat).some((e) => isMech(e, LINE, LINE_EV.wipedOut)),
    guards: booted !== null && booted.absorbed > 0 && stays && flat(first!).some((e) => isHerHit(e) && e.absorbed > 0),
  };
}

/** Her board goes up against a foe whose blows her Block is there for, for as long as he strikes. */
function guardsHer(evs: readonly GameEvent[], at: At, both = false): readonly Beat[] {
  const met = evs.filter(isHerHit).filter((e) => e.absorbed > 0).length;
  if (met === 0 || at.level === "off") return [];
  const ms = GUARDS.ms + GUARDS.more * (met - 1) + (both ? GUARDS.both : 0);
  return [{ beat: "pose", who: HERO, pose: guards(ms), as: AS.card, ms, quick: true }];
}

/** The foe whose act a cue is in, or null outside one. */
function actorAt(cue: EventCue, at: At): number | null {
  const i = cue.within.findLastIndex((b) => b.block === "enemyAct");
  return i < 0 ? null : actorOf(cue.within[i]!, cue.within.slice(0, i), at);
}

/**
 * Whether a hit on her follows this event in its block before any other hit: the coin a loot takes is logged before the
 * hit it comes of (line/foes.ts `foesBeforeBlock`), and rides that hit's cue, so the foe winds up and strikes with nothing
 * between (the motion unit's regression, 2026-12-14).
 */
function hitAfter(cue: EventCue): boolean {
  const { list, i } = placeOf(cue);
  for (const x of list.slice(i + 1)) {
    if (isBlock(x)) return false;
    if (x.e === "hit") return x.target.unit === "player";
  }
  return false;
}

/** The coin a hit on her took as it came (each `gold` loss before it in its block, back to the last hit): it leaves her at the contact. */
function lootOf(cue: EventCue, at: At): readonly Beat[] {
  const by = actorAt(cue, at);
  if (by === null) return [];
  const { list, i } = placeOf(cue);
  const out: Beat[] = [];
  for (let j = i - 1; j >= 0; j--) {
    const x = list[j]!;
    if (isBlock(x) || x.e === "hit") break;
    if (x.e === "gold" && x.delta < 0) out.unshift(toHim(by, -x.delta));
  }
  return out;
}

/** How hard a landing's hit shakes the stage: the foe it was landed on takes the whole landing's, one it carries on to its own part's. Undefined for any other hit. */
function landedForce(e: Of<"hit">, cue: EventCue, at: At): number | undefined {
  const { list, i } = placeOf(cue);
  const of = landingAt(list, i);
  if (of === null || !isFoeHit(e)) return undefined;
  const own = cardLanding(of.landed);
  const pot = pouredBy(e, of);
  // Each pot comes down harder than the one before it, the last of them as hard as the whole landing.
  if (pot !== null && pot.at === 0) return forceOf(own!.landing.deals) * (0.4 + (0.6 * pot.n) / pot.pots);
  if (own?.thing === true) return forceOf(landingReaches(e, cue, at) ?? e.amount);
  if (own !== null) return forceOf(own.all ? e.amount : own.landing.deals);
  const first = of.entries.find((x) => !isBlock(x) && isFoeHit(x));
  return forceOf(first === e ? (landingOn(at.before, landedOn(of.entries))?.deals ?? e.amount) : e.amount);
}

/**
 * Which of the pots a landing tips (`pots` of them) this hit comes out of, `n` from 1, and which it is of the hits that
 * one makes: whoever is hit again is hit by the next. What is over goes on into the Cook as one more behind the last of them
 * (`rest`). Null for a landing that tips nothing.
 */
function pouredBy(e: Of<"hit">, of: NonNullable<ReturnType<typeof landingAt>>): { readonly pots: number; readonly n: number; readonly at: number; readonly of: number; readonly rest: boolean } | null {
  const pours = cardLanding(of.landed)?.landing.pours;
  if (pours === undefined) return null;
  const each: Of<"hit">[][] = [];
  for (const x of of.entries) {
    if (isBlock(x) || !isFoeHit(x)) continue;
    const now = each.at(-1);
    if (now === undefined || now.some((y) => y.target.unit === "enemy" && y.target.uid === x.target.uid)) each.push([x]);
    else now.push(x);
  }
  const n = each.findIndex((xs) => xs.includes(e));
  return { pots: each.length, n: n + 1, at: each[n]!.indexOf(e), of: each[n]!.length, rest: n >= pours.length };
}

/** Each pot is heard to come down, deeper than the one before it, and the next to give way behind it; what is over is her landing's own blow and nothing more. */
function poursOut(e: Of<"hit">, cue: EventCue): readonly Beat[] {
  const { list, i } = placeOf(cue), of = landingAt(list, i), pot = of === null ? null : pouredBy(e, of);
  if (pot === null || pot.at > 0 || pot.rest) return [];
  return [{ beat: "sound", sound: "case.floor", rate: 0.78 - 0.09 * pot.n, gain: 1.5 * pot.n - 4 }, ...(pot.n < cardLanding(of!.landed)!.landing.pours!.length ? [{ beat: "sound", sound: "foe.breech", rate: 0.66 - 0.05 * pot.n, gain: -6, after: TIPS.apart - TIPS.falls } as const] : [])];
}

/** How many times over the place counts the landing this hit is the first of; 1 for any other. */
function landedTimes(e: Of<"hit">, cue: EventCue, at: At): number {
  const { list, i } = placeOf(cue), of = landingAt(list, i);
  if (of === null || of.entries.find((x) => !isBlock(x) && isFoeHit(x)) !== e) return 1;
  const landing = cardLanding(of.landed)?.landing ?? landingOn(at.before, landedOn(of.entries));
  return landing === null ? 1 : placeTimes(landing);
}
/** A landing the place counts so many times over is heard so many times: the blow, and the walls giving it back, each lower and further off. */
const AGAIN = { apart: 150, most: 6 } as const;
const again = (times: number): readonly Beat[] => Array.from({ length: Math.min(AGAIN.most, times - 1) }, (_, i): Beat => ({ beat: "sound", sound: "land.hit.4", rate: 0.86 - 0.07 * i, gain: -3 - 2.5 * i, after: AGAIN.apart * (i + 1) }));

/**
 * What of a landing reaches the foe this hit is on, before his Block: the whole of it on the one it was landed on, and on
 * each it carries on to what the ones before him left. The engine's own hit is only as big as it takes to fell him, so
 * a landing of 122 on a foe with 52 health left said 52. Null for any other hit, and for one foe's share of a card
 * that hits them all, which is his own.
 */
function landingReaches(e: Of<"hit">, cue: EventCue, at: At): number | null {
  const { list, i } = placeOf(cue);
  const of = landingAt(list, i);
  if (of === null || !isFoeHit(e)) return null;
  const own = cardLanding(of.landed);
  // Out of the place's own thing as much comes down on each of them, and none of it goes on to the next.
  const pot = pouredBy(e, of);
  if (own?.thing === true) return pot === null ? own.landing.deals : ((pot.rest ? own.landing.rest?.n : own.landing.pours![pot.n - 1]) ?? null);
  if (own?.all === true) return null;
  const hits = of.entries.filter((x): x is Of<"hit"> => !isBlock(x) && isFoeHit(x));
  const deals = (own?.landing ?? landingOn(at.before, landedOn(of.entries)))?.deals;
  const was = at.before ?? at.obs;
  return deals === undefined ? null : reachesNext(deals, hits.slice(0, hits.indexOf(e)), carries(playedBy(was), (was?.run.relics ?? []).map((r) => r.relic)));
}

/**
 * A hit: a knock and a number. The number is what got past Block, `reaches` of it where a landing brought more than the
 * foe had left to lose; it is `blocked` when Block took all of it. `times`: how many times over the place counts it.
 */
function hitBeat(e: Of<"hit">, force?: number, reaches: number | null = null, times = 1): Beat {
  const through = e.amount - (e.taken ?? 0) - e.absorbed;
  const weighs = e.target.unit === "player" ? hurts(through) : force === undefined ? {} : { force, jolt: joltOf(force, times) };
  return { ...weighs, beat: "hit", who: whoOf(e.target), amount: blowSays(e, reaches), blocked: e.amount > 0 && through <= 0, by: null, ...(e.absorbed > 0 ? { held: e.absorbed } : {}) };
}

/** A blow on her, with what gets past her Block beside it (`pastWith`): one number for all that she loses, and what her Block held. */
function onHer(e: Of<"hit">, past: number): Extract<Beat, { readonly beat: "hit" }> {
  const hit = hitBeat(e) as Extract<Beat, { readonly beat: "hit" }>, lost = Math.max(0, e.amount - (e.taken ?? 0) - e.absorbed) + past;
  return past === 0 ? hit : { ...hit, ...hurts(lost), amount: lost, blocked: false };
}

// ---- the line's and the gods' moments ----------------------------------------------------------------------------

/** What a foe did to her, by the line's event for it (line/foes.ts `FOE_EV`), as the stamp it leaves on her. */
const ON_HER: Readonly<Record<string, GlyphName>> = { [FOE_EV.grabbed]: "grabbed", [FOE_EV.roped]: "roped", [FOE_EV.whistled]: "whistled", [FOE_EV.sanded]: "sand", [FOE_EV.marked]: "marked", [FOE_EV.heckled]: "heckled", [FOE_EV.hushed]: "hush", [FOE_EV.framed]: "framed" };

/** The one a deed is by, where he stepped in this turn: what he does as he comes stands in no act of his (line/arrives.ts). */
function newcomer(e: Mech, at: At): number | null {
  const uid = e.about?.foe as number | undefined;
  const before = foesIn(at.before);
  return uid === undefined || before.length === 0 || before.some((x) => x.uid === uid) ? null : uid;
}
/** How long he is at it, ms at Normal. */
const STEPS_UP = 420;
/** He does it with the move he strikes with, once for all of it: a lean of his that struck nobody was not seen (2026-12-23). */
function stepsUp(e: Mech, cue: EventCue, at: At): readonly Beat[] {
  const uid = newcomer(e, at);
  const { list, i } = placeOf(cue), last = list[i - 1];
  // Who struck her as he came in does the rest of it from there.
  if (uid !== null && (at.log ?? []).some((x) => isBlock(x) && swingIn(x.children).by.includes(uid))) return [];
  if (uid === null || (last !== undefined && !isBlock(last) && isMech(last, LINE, e.ev) && last.about?.foe === e.about?.foe)) return [];
  const who = FIG.foe(uid);
  return [{ beat: "turn", who }, { beat: "pose", who, pose: "attack", ms: STEPS_UP, at: [HERO] }];
}

/** From the one she has struck to the next, and how long each after the first holds her, ms at Normal. */
const THROUGH = { way: 160, pause: 40 } as const;

/**
 * A landing too big for one goes on through the row: the first has the whole stop, each one after him is only touched in
 * passing, and she is at the next before the last has met the ground. Null for a blow no other follows.
 */
function goesOn(e: Of<"hit">, hit: Beat, cue: EventCue): { readonly pause?: number; readonly next?: number } {
  const { list, i } = placeOf(cue);
  const of = landingAt(list, i);
  if (of === null || !isFoeHit(e) || hit.beat !== "hit") return {};
  const pot = pouredBy(e, of);
  if (pot !== null) {
    // It is over all of them in one wave; the next is on its way as this one's reaches the last, and the last of all is held.
    const along = TIPS.along / Math.max(1, pot.of - 1);
    if (pot.at < pot.of - 1) return { pause: THROUGH.pause, next: along };
    return pot.n < pot.pots ? { pause: THROUGH.pause, next: TIPS.apart - (pot.of > 1 ? TIPS.along : 0) } : {};
  }
  const hits = of.entries.filter((x): x is Of<"hit"> => !isBlock(x) && isFoeHit(x));
  const n = hits.indexOf(e);
  const pause = n > 0 ? { pause: THROUGH.pause } : {};
  return n >= hits.length - 1 ? pause : { ...pause, next: blowPause({ ...hit, by: HERO_WEIGHT, ...pause }) + THROUGH.way };
}

/** Whether they get a hit in as she rides by. */
function closesIn(cue: EventCue): boolean {
  const { list, i } = placeOf(cue), next = list[i + 1];
  // No attack in the rules (line/ride.ts `closeIn`), so nothing that answers one does.
  return next !== undefined && !isBlock(next) && next.e === "hit" && next.target.unit === "player";
}

/** Whether this hit is the front one's boot, and he has no more for her this turn. */
function bootOnly(cue: EventCue, at: At): boolean {
  const { list, i } = placeOf(cue), was = list[i - 1];
  if (was === undefined || isBlock(was) || !(isMech(was, LINE, LINE_EV.rode) || isMech(was, LINE, LINE_EV.closedIn))) return false;
  const theirs = theirTurn(at);
  return !theirs.stays && !theirs.bails;
}

/** How long his whole going takes with her bag in his hand, from the moment he lifts it down: until he has it, and his own run off the stage (the shell's stage/director.ts `walk`). The set's bag goes by the same two (skin/spots/plinths.ts). */
export const GOES_WITH_IT = HOLD.lifted + 350;

/** Whether the step wins the fight. */
const isWon = (at: At): boolean => at.obs !== null && at.obs.screen.view !== "encounter" && at.obs.run.hp > 0;
const nobodyAfter = (cue: EventCue): boolean => {
  const { list, i } = placeOf(cue);
  return !list.slice(i + 1).some((x) => !isBlock(x) && x.e === "defeated");
};
const liftsHerBag = (e: Mech): boolean => (e.about?.own as SpotDone | undefined)?.thing === "bag";

/** A spot's trick is seen done before the fight goes on; where it ends the fight, its picture is what the fight ends on, till it has been looked at or pressed past. Whoever goes home for it, and the man with her bag, have their way out still to go. */
function trickHold(e: Mech, cue: EventCue, at: At): readonly Beat[] {
  if (!isWon(at)) return [hold(HOLD.trick, at.level)];
  if (at.level === "off") return [{ beat: "hold", ms: HOLD.stays, press: "ends" }];
  return [over(HOLD.trick), liftsHerBag(e) ? { beat: "hold", ms: HOLD.lifted, press: "ends" } : nobodyAfter(cue) ? { beat: "hold", ms: HOLD.stays, press: "ends" } : hold(HOLD.trick, at.level)];
}

/** Whether the step is Scuff's skate with Velvet, which ends the fight and the run. */
const skatedWith = (cue: EventCue): boolean => placeOf(cue).list.some((x) => !isBlock(x) && isMech(x, LINE, LINE_EV.skated));
/** Velvet, and the last of theirs after her, are seen off the stage before the page turns. */
const ridesOff = (cue: EventCue, at: At): readonly Beat[] => (at.level === "off" || !skatedWith(cue) || !nobodyAfter(cue) ? [] : [{ beat: "hold", ms: HOLD.gone, press: "ends" }]);

/** The last of those a trick sent home has gone: the place as they left it. */
function trickStands(cue: EventCue, at: At): readonly Beat[] {
  if (!isWon(at) || at.level === "off" || !nobodyAfter(cue)) return [];
  const { list, i } = placeOf(cue);
  return list.slice(0, i).some((x) => !isBlock(x) && isMech(x, LINE, LINE_EV.spotDone) && !liftsHerBag(x)) ? [{ beat: "hold", ms: HOLD.gone, press: "ends" }] : [];
}

/** What takes the ground from under whoever loses his move by it: he goes over, each so long after the one before him, and gets up by himself. Anything else only throws him back. */
const GOES_OVER: Readonly<Partial<Record<string, number>>> = { helmets: 110, statue: 0 };
/** How long he lies there, ms at Normal; and when the statue is down on the man who stood under it (skin/spots/statue.ts), who doesn't get up. */
const LIES_THERE_FOR = 260, UNDER_IT = { after: 480, lies: 1400 } as const;

/** Whoever has lost the move he showed by now: as a turn starts by what he shows for it, and in their own turn by an act with nothing in it. */
function stopped(cue: EventCue, at: At): readonly FigureId[] {
  if (cue.within.at(-1)?.block === "turnStart") return foesIn(at.obs).flatMap((x) => (x.intent?.hesitate === true ? [FIG.foe(x.uid)] : []));
  const turn = (at.log ?? []).find((x): x is Block<GameEvent> => isBlock(x) && x.block === "enemyTurn");
  return (turn?.children ?? []).flatMap((x) => {
    const uid = isBlock(x) && x.block === "enemyAct" && flat(x).length === 0 ? actorOf(x, [turn!], at) : null;
    return uid !== null && (actOf(uid, at)?.shown?.effect.length ?? 0) > 0 ? [FIG.foe(uid)] : [];
  });
}

/** What the place's trick does to those it is done to, on themselves: beside the thing's own move, in the time that has. */
function thrownBy(e: Mech, cue: EventCue, at: At): readonly Beat[] {
  if (at.level === "off") return [];
  const thing = (e.about?.own as SpotDone | SpotMoved | undefined)?.thing, { list, i } = placeOf(cue), apart = GOES_OVER[thing ?? ""];
  const over = (who: FigureId, after: number, lies: number): readonly Beat[] => [{ beat: "trips", who, after, lies }, { beat: "sound", ...THUD, after: after + fallsFor(foeAt(at, who) ?? "", true) }];
  const under = thing !== "statue" ? [] : list.slice(i + 1).flatMap((x) => (!isBlock(x) && x.e === "defeated" ? [FIG.foe(x.enemy)] : []));
  return [...stopped(cue, at).flatMap((who, n): readonly Beat[] => (apart === undefined ? [{ beat: "trips", who }] : over(who, apart * n, LIES_THERE_FOR))), ...under.flatMap((who) => over(who, UNDER_IT.after, UNDER_IT.lies))];
}

function lineBeats(e: Mech, cue: EventCue, at: At): readonly Beat[] {
  switch (e.ev) {
    case LINE_EV.trick: {
      // The card is there: from here the page's line and what a landing would do are with it.
      const play = cue.within.findLast((b) => b.block === "play");
      const card = e.about?.card;
      const tick: readonly Beat[] = keyAt(at) === "a1-clock" ? [{ beat: "sound", sound: "foe.breech", rate: 1.5, gain: -7 }] : [];
      return play !== undefined && card !== undefined && goesOnLine(play, card) ? [{ beat: "cut", same: true }, ...tick] : tick;
    }
    case LINE_EV.hand:
      return handBeats(e, at);
    case LINE_EV.called:
      // Her answer to the crowd, on her as she gives it.
      return KINDS[e.n] === undefined ? [] : [stamp(HERO, KINDS[e.n]!)];
    case LINE_EV.rode:
    case LINE_EV.closedIn: {
      // Whoever stands in front puts his boot into her as she comes by, and is back in his place for his own turn.
      const boots = closesIn(cue) ? bootOf(at.view.encounter?.enemies ?? [], at) : undefined, front = boots?.uid;
      if (boots === undefined || front === undefined) return [hold(HOLD.ride, at.level)];
      const enemy = foesIn(at.before ?? at.obs).find((x) => x.uid === front)?.enemy as string, held = heldUp(boots, at);
      // With nobody but the one who hangs there, what has hold of her reaches out for it.
      // One who stands on what never leaves its place has only his voice that far: his trumpet's blast goes over.
      const does = held ? ({ with: HELD, sends: "cord" } as const) : aboardOf(enemy) !== null ? ({ with: BOOT, sends: "blare" } as const) : ({ with: BOOT } as const);
      // With nothing moving he stands with his boot out for as long as its number stands.
      if (at.level === "off") return [hold(HOLD.ride, at.level), { beat: "attack", who: FIG.foe(front), at: [HERO], hits: 1, swing: held || staysPut(enemy) ? "sweep" : "blow", weight: "small", ...does }];
      if (isSign(enemy)) return whips(front, at);
      const theirs = theirTurn(at), stays = theirs.boots === front && theirs.stays, { list, i } = placeOf(cue);
      const met = list.slice(i + 1, i + 2).filter((x): x is GameEvent => !isBlock(x));
      const put = held || staysPut(enemy);
      return [...guardsHer(met, at, theirs.guards), { beat: "attack", who: FIG.foe(front), at: [HERO], hits: 1, swing: put ? "sweep" : "blow", weight: "small", ...does, ...(put ? {} : { raises: COMES.boot }), ...(stays ? { holds: COMES.stands } : { home: COMES.home, ...(theirs.bails ? {} : { overlaps: true as const }) }) }];
    }
    case LINE_EV.lapped:
      // The mark is what each time round does, and the card's own effect: it goes from her hand to her and on to its pile, and does not wait there for the hit they answer with.
      return [stamp(HERO, "ride"), ...(at.level === "off" ? [] : [move(LAP_CARD, AS.card), hold(Math.round(trickFor(LAP_CARD).ms * BACK_ROUND), at.level)])];
    case LINE_EV.round: {
      if (at.level === "off") return [];
      const first = firstRound(e, at.before), ms = roundMs(e, first);
      return [...(first ? [hold(ROUNDS.breath, at.level)] : []), { beat: "pose", who: HERO, pose: goesRound(ms, e.n), as: AS.card, ms }, hold(Math.round(ms * BACK_ROUND), at.level)];
    }
    case LINE_EV.fired:
      // The Wood Chipper chews (chipper.tsx) before anything comes out of it.
      return e.about?.relic === "wood_chipper" ? [hold(HOLD.chews, at.level)] : [];
    case LINE_EV.enough:
      return [stamp(HERO, "closing"), hold(HOLD.closing, at.level)];
    case LINE_EV.spotDone:
      return [{ beat: "sound", ...TRICK }, ...thrownBy(e, cue, at), ...trickHold(e, cue, at)];
    case LINE_EV.spotLost:
      return [{ beat: "sound", sound: "mark.sanded", rate: 1.15, gain: -6 }];
    case LINE_EV.spotMoved:
      return movedBeats(e, cue, at);
    case LINE_EV.held:
    case LINE_EV.heldLanded:
      return [stamp(HERO, "held", e.n)];
    case LINE_EV.grip:
      return [stamp(HERO, "grip")];
    case LINE_EV.wipedOut:
      // What it takes is a blow like any other: the number at her body on the frame she comes off, and her bar with it.
      return [...(e.n > 0 ? [{ ...hurts(e.n), beat: "hit", who: HERO, amount: e.n, blocked: false, by: null } as const] : []), move(WIPE_OUT_POSE, AS.wipeOut), stamp(HERO, "wipeout")];
    case LINE_EV.crumpled:
      // Her line takes it in her place: how much, at her, and the line's own numbers fall with it (slice.tsx `crumpledAt`).
      return e.n > 0 ? [stamp(HERO, "line", e.n)] : [];
    case LINE_EV.shut:
      return [stamp(HERO, "shut")];
    case LINE_EV.fixed:
      // What she landed gave besides, on her where a golden hand's coin was.
      return [...(at.level === "off" ? [] : [hold(HOLD.coin, at.level)]), stamp(HERO, "upgrade", e.n)];
    case LINE_EV.decayed:
      return [hold(HOLD.line, at.level)];
    case LINE_EV.velvet: {
      // Velvet stopped at 1 (LN620): the landing named her.
      const v = e.about?.foe;
      return v === undefined ? [hold(HOLD.hang, at.level)] : [{ beat: "pose", who: FIG.foe(v as number), pose: HANG_POSE, as: "hit" }, hold(HOLD.hang, at.level)];
    }
    case LINE_EV.receiver: {
      // Hit at 1, the thing in her comes out (LN620): the gods' crack on Velvet, then a boss's hold.
      const v = velvetIn(at);
      return [...(v === null ? [] : [stamp(FIG.foe(v), "debt")]), hold(HOLD.receiver, at.level)];
    }
    case LINE_EV.skated:
      return [hold(HOLD.line, at.level)];
    case FOE_EV.seized: {
      const by = actorAt(cue, at) ?? newcomer(e, at);
      return by === null ? [] : [...stepsUp(e, cue, at), stamp(FIG.foe(by), newcomer(e, at) === null ? "kept" : "framed")];
    }
    case FOE_EV.collected:
      // The Block she had left goes over to the Receiver: how much, on it, before it moves again.
      return e.about?.foe === undefined ? [] : [...stepsUp(e, cue, at), stamp(FIG.foe(e.about.foe as number), "collect", e.n), hold(HOLD.line, at.level)];
    case FOE_EV.kept:
      // The cards of the landing go over to it: how many, on it, before it hits her with them.
      return e.about?.foe === undefined ? [] : [stamp(FIG.foe(e.about.foe as number), "kept", e.n), { beat: "sound", sound: "card.taken" }, hold(HOLD.line, at.level)];
    case FOE_EV.thrown: {
      // Each of them is a small blow of its own; what they took together goes off her plate as the last has struck. With
      // motion off none flies, and the number says it.
      const boss = e.about?.foe, own = e.about?.own as unknown as Thrown | undefined;
      if (boss === undefined || own === undefined || at.level === "off") return [];
      const { lands, all } = volley(own.landed.length + own.hand.length), ends = endsHer(cue, at), him = FIG.foe(boss as number);
      const struck = lands.map((after) => ({ beat: "hit", who: HERO, amount: 1, blocked: false, by: null, after, pause: 0, force: 0, jolt: 2 }) as const), last = struck.at(-1);
      return [{ beat: "turn", who: him }, { beat: "pose", who: him, pose: "attack", ms: all, at: [HERO] }, ...(ends && last !== undefined ? [...struck.slice(0, -1), ...lastOfHer(last, him, at), ...goesDownForGood(at, "back", last.after + ENDS_HER.after)] : [...struck, { beat: "hold", ms: all } as const])];
    }
    case FOE_EV.lifted:
      return e.about?.foe === undefined ? [] : [...stepsUp(e, cue, at), hold(liftsOf(e.n).all, at.level), stamp(FIG.foe(e.about.foe as number), "shorthanded", e.n)];
    case FOE_EV.aimBroken:
      return e.about?.foe === undefined ? [] : [stamp(FIG.foe(e.about.foe as number), "aim")];
    case FOE_EV.against:
      return e.about?.foe === undefined || at.level === "off" ? [] : whips(e.about.foe as number, at);
    case FOE_EV.gotUp:
      // On his feet, with what he has left said over him before anything else goes on.
      if (e.about?.foe === undefined) return [];
      // The last boss does it again and again: its step is heard as it stands, and what it stands with is read before it hits her.
      return [stamp(FIG.foe(e.about.foe as number), "gets_up", e.n), ...(isReceiver(e.about.foe as number, at) ? [{ beat: "sound", sound: "boss.step" } as const, hold(HOLD.again, at.level)] : [hold(HOLD.up, at.level)])];
    case FOE_EV.staysDown:
      // He lies there while it is read, then goes.
      return e.about?.foe === undefined ? [] : [{ beat: "defeat", who: FIG.foe(e.about.foe as number), how: "fall", weight: weightOf(FIG.foe(e.about.foe as number), at) }, hold(HOLD.forGood, at.level)];
    case FOE_EV.ate:
      return e.about?.foe === undefined ? [] : [stamp(FIG.foe(e.about.foe as number), "eaten")];
    case FOE_EV.polished:
    case FOE_EV.eaten:
    case FOE_EV.freed:
      return [hold(HOLD.line, at.level)];
    default: {
      // A trick's flight is its card's leaving the hand; a landing is its turn end's block; coin a foe takes is its
      // `gold` event's stamp.
      const mark = ON_HER[e.ev];
      return mark === undefined ? [] : [...stepsUp(e, cue, at), stamp(HERO, mark, mark === "grip" || mark === "framed" ? 1 : e.n, actorAt(cue, at) ?? newcomer(e, at))];
    }
  }
}

/** Whether foe `uid` goes because his god has let the debt go: he has been told so among the events beside his own. */
const paidOff = (uid: number, list: readonly (GameEvent | Block<GameEvent>)[]): boolean => list.some((x) => !isBlock(x) && isMech(x, DEBT, DEBT_EV.letGo) && x.e === "mech" && x.about?.foe === uid);

function debtBeats(e: Mech, cue: EventCue, at: At): readonly Beat[] {
  switch (e.ev) {
    case DEBT_EV.owed:
    case DEBT_EV.taken:
      return e.n === 0 ? [] : [stamp(HERO, "debt")];
    case DEBT_EV.bailiff:
      return [hold(HOLD.bailiff, at.level)];
    case DEBT_EV.letGo: {
      // The gods' line stands until she acts (slice.tsx `toRead`), so the turn goes on under it once it has come; where
      // the page goes with the fight it is read here, his walk off (his `defeated`, next) being part of that.
      const { list, i } = placeOf(cue), walks = list.slice(i + 1).some((x) => !isBlock(x) && x.e === "defeated" && x.enemy === e.about?.foe);
      if (isWon(at)) return [{ beat: "hold", ms: HOLD.letGo - (walks && at.level !== "off" ? PAID.ms : 0), press: "ends" }];
      return [nextOwedComes(cue) && !walks ? { beat: "hold", ms: LET_OFF_MS, press: "ends" } : hold(PAID.after, at.level)];
    }
    default:
      // A Bailiff's coming in is his `arrived`; nothing else of the debt's is watched.
      return [];
  }
}

/**
 * What a landing sets off before it hits (an Ultimate, a part's Block) is stamped with its first hit: her wind-up goes
 * straight into the blow, whatever was logged between them.
 */
function eventBeats(cue: EventCue, at: At): readonly Beat[] {
  const { list, i } = placeOf(cue);
  const of = landingAt(list, i);
  const block = cue.within.at(-1);
  if (of === null) return block !== undefined && landedIn(block) !== null ? [] : ownBeats(cue, at);
  const own = cardLanding(of.landed);
  // At a turn's end the whole block is the landing's, what comes before its `landed` too.
  const from = own === null ? 0 : of.from + 1;
  if (own !== null && i === of.from) return landingBeats(of.entries, of.landed, at);
  const blow = list.findIndex((x, j) => j >= of.from && !isBlock(x) && isFoeHit(x));
  // The place's trick done before the blow is what the blow comes out of: a pot that goes over has its own moment, and the rest waits.
  const tips = (x: GameEvent): boolean => isMech(x, LINE, LINE_EV.spotDone);
  if (i < blow) return tips(cue.event) ? [{ beat: "sound", ...TRICK }, hold(TIPS.down, at.level)] : [];
  const before = i === blow ? list.slice(from, i).flatMap((x) => (isBlock(x) || tips(x) ? [] : ownBeats({ ...cue, event: x }, at))) : [];
  // The blow on her at 1, by the first that comes of it.
  const met = i === of.from + (own === null ? 0 : 1) ? metAtOne(of.entries, at) : null, deals = met === null ? undefined : (own?.landing ?? landingOn(at.before, landedOn(of.entries)))?.deals;
  const blowOnHer: readonly Beat[] = met === null || deals === undefined ? [] : [{ force: forceOf(deals), jolt: joltOf(forceOf(deals), 1), beat: "hit", who: FIG.foe(met), amount: deals, blocked: false, by: null }];
  return [...blowOnHer, ...ownBeats(cue, at), ...before];
}

/** How long after her wheel begins to turn the first card comes, and one point after it that a fall costs her, ms at Normal. */
const THEN_THE_CARDS = 60;
/** The wheel has turned full before the point a fall costs her goes out by itself. */
function energyBeats(cue: EventCue, at: At): readonly Beat[] {
  if (cue.within.at(-1)?.block !== "turnStart" || at.level === "off") return [];
  const { list, i } = placeOf(cue);
  const lost = (x: GameEvent | Block<GameEvent> | undefined): boolean => x !== undefined && !isBlock(x) && x.e === "energy" && x.delta < 0;
  if (list.slice(i + 1).some(lost)) return [hold(PACE.spin, at.level)];
  return lost(list[i]) ? [hold(PACE.short, at.level)] : [];
}

function ownBeats(cue: EventCue, at: At): readonly Beat[] {
  if (isWays(cue, at)) return waysBeats(cue, at);
  const e = cue.event;
  switch (e.e) {
    case "mech":
      return e.by === LINE ? lineBeats(e, cue, at) : e.by === DEBT ? debtBeats(e, cue, at) : [];
    case "hit":
      if (e.target.unit === "enemy") {
        const times = landedTimes(e, cue, at), hit = hitBeat(e, landedForce(e, cue, at), landingReaches(e, cue, at), times);
        const blow = { ...hit, ...goesOn(e, hit, cue) } as Extract<Beat, { readonly beat: "hit" }>;
        const held = blowPause({ ...blow, by: blow.by ?? HERO_WEIGHT }), goes = felled(e.target.uid, cue, at, held);
        // The last of them is seen to lie: the quiet begins as he does, however long his body takes for it. And the next of
        // them, who else walks in through him, sets out as he does: a blow's own way home (`RETURN_MS`) is over by then.
        const lies = held + fallsIn(e.target.uid as number, at), walks = goes.some((b) => b.beat === "defeat" && b.own === undefined) && nextWalksIn(cue);
        const next = slowed(goes) ? { next: lies } : walks ? { next: Math.max(held + GOES_DOWN.fall, lies - RETURN_MS) } : {};
        // The Two Brothers' plank creaks over as one of them is lighter for it.
        const tips: readonly Beat[] = keyAt(at) === "a2-plank" && e.amount > e.absorbed ? [{ beat: "sound", sound: "foe.breech", rate: 0.52, gain: -5, after: held + 60 }] : [];
        return [{ ...blow, ...next }, ...again(times), ...poursOut(e, cue), ...tips, ...goes];
      }
      // The blow that ends her knocks her off her board for good, and the page stands until she has been seen to lie there.
      if (e.amount + pastWith(cue) > e.absorbed && endsHer(cue, at)) return [...lastOfHer(onHer(e, pastWith(cue)), struckHer(e, cue, at), at), ...goesDownForGood(at, downedBy(e, cue, at))];
      return [{ ...onHer(e, pastWith(cue)), ...(bootOnly(cue, at) ? { next: COMES.goesOn } : swingIn(placeOf(cue).list).hits.includes(e) ? { next: COMES.after } : {}) } as Beat, ...(isHeroHit(e) ? lootOf(cue, at) : [])];
    case "gold": {
      const { list, i } = placeOf(cue), last = list[i - 1];
      if (last !== undefined && !isBlock(last) && isMech(last, LINE, LINE_EV.hand)) return handPays(e.delta, at);
      // Coin a foe's act takes goes over to the foe who took it: a loot's on the blow that takes it (`lootOf`), any
      // other (a fee, the strongbox) where it is taken.
      if (e.delta >= 0) return [];
      // Nothing is played for it, and it is counted off her purse as he strikes: an event with no beat of its own falls
      // on the last one's start, and that was his wind-up.
      if (hitAfter(cue)) return [{ beat: "hold", ms: 0 }];
      const took = list[i + 1];
      const paid = took !== undefined && !isBlock(took) && isMech(took, LINE, FOE_EV.paid) ? took : null;
      const by = actorAt(cue, at) ?? (paid === null ? null : newcomer(paid, at));
      return by === null ? [] : [...(paid === null ? [] : stepsUp(paid, cue, at)), toHim(by, -e.delta)];
    }
    case "block":
      return e.delta > 0 ? [{ beat: "guard", who: whoOf(e.unit), amount: e.delta }] : [];
    case "status":
      // A status that goes down stamps nothing (the overlay draws no stamp for it), so it holds nothing either.
      return e.delta > 0 ? [{ beat: "status", who: whoOf(e.unit), glyph: e.status, delta: e.delta }] : [];
    case "hp":
      if (e.unit.unit === "enemy" && e.delta < 0) {
        const down = goesDown(e, cue, at);
        if (down.length > 0) return down;
        if (!ofHit(e.unit.uid, cue)) return endOf(e.unit.uid, cue, at);
      }
      // What her own cards took together goes off her plate once the last has struck; with no beat it would go as they set out.
      if (thrownBefore(cue)) return [{ beat: "hold", ms: 0 }];
      if (e.unit.unit === "player" && e.delta < 0) {
        const last = e.after <= 0 && at.obs?.run.hp === 0;
        // The clock's strike is a blow to her, and so are his sand and the Cook's pot: the number at her body and her bar on the frame it is with her, not as the hammer goes up.
        const striker = struckBy(cue);
        if (striker !== null) {
          const strikes = { ...hurts(-e.delta), beat: "hit", who: HERO, amount: -e.delta, blocked: false, by: null } as const;
          // A hammer on its bell, and a cart's sand: either comes down on her. What boils out of the Cook's pot comes at her from him.
          return last ? [...lastOfHer(strikes, striker, at), ...goesDownForGood(at, foeAt(at, striker) === "cook" ? downsHer("cook", "flame", "shot") : "under")] : [strikes];
        }
        // What the place takes is a blow to her as well: its number at her, the flood's while the water stands (spot-board.tsx `LASTS`).
        if (!last && ofThePlace(e, cue)) return [{ ...hurts(-e.delta), beat: "hit", who: HERO, amount: -e.delta, blocked: false, by: null }];
        // Her last health spent, with no blow to it.
        if (last && !ofHerHit(cue)) return goesDownForGood(at, "under");
      }
      return e.cause === "heal" && e.delta > 0 ? [{ beat: "heal", who: whoOf(e.unit), amount: e.delta }] : [];
    case "encounterStarted": {
      const lit = at.level === "off" ? null : waitsInDark(at);
      return lit === null ? [] : [{ beat: "pose", who: lit.who, pose: STRIKES_LIT, as: "idle", after: lit.lifts, ms: lit.lands - lit.lifts }, { beat: "hold", ms: lit.lands, press: "ends" }];
    }
    case "arrived":
      return comesIn(e, cue, at);
    case "intent":
      return getsUp(cue, at);
    case "defeated":
      // One that gets back up went over as its health ran out (`goesDown`), and is off the board only once that has run: a
      // cue with no beat at all is placed with the one before it, and took his plate and him away as he began to fall.
      if (goesOver(e.enemy, cue)) return [{ beat: "hold", ms: 0 }];
      // Velvet taken by the Receiver goes down into her shadow, not off the stage as a foe that flees (LN620). Skated with, she
      // rides off like the rest.
      return [...(fellLast(e.enemy, cue, at) ? LIES_THERE : e.how !== "fled" && fallsLong(e.enemy as number, at) ? LIES_SO : []), { beat: "defeat", who: FIG.foe(e.enemy), how: e.how === "fled" && (e.enemy !== velvetIn(at) || skatedWith(cue)) ? "flee" : "fall", weight: weightOf(FIG.foe(e.enemy), at), ...outBy(e, cue, at) }, ...(e.how === "fled" ? [...ridesOff(cue, at), ...trickStands(cue, at), ...paidIsRead(e.enemy as number, cue)] : [])];
    case "cardMoved":
      return cardBeats(e, cue, at);
    case "turnStarted":
      return [{ beat: "turn", who: HERO }, ...(at.level === "off" ? [] : [hold(THEN_THE_CARDS, at.level)])];
    case "energy":
      return energyBeats(cue, at);
    case "encounterEnded":
      return [{ beat: "cut" }];
    default:
      return [];
  }
}

export const cues: CueTable<Shape> = {
  beats: (cue, at) => {
    if (cue.t === "event") return eventBeats(cue, at);
    if (cue.t === "panel") return panelBeats(cue, at);
    if (cue.t !== "block" || cue.edge !== "start") return [];
    if (cue.block.block === "play") return playBeats(cue.block, at);
    if (cue.block.block === "turnStart" && bossComes(at)) return waitsInDark(at) === null || at.level === "off" ? [BOSS_IN] : [];
    // Regression (a reader new to it, 2026-12-27): the Huntsman had a name only on the page of a run lost to him.
    if (cue.block.block === "turnStart" && begins(at, (enemy) => kindOfFoe(enemy) === "hard")) return [BOSS_IN];
    if (cue.block.block === "enemyAct") return actBeats(cue.block, cue.within, at);
    if (cue.block.block === "endTurn") {
      const landed = landedIn(cue.block);
      if (landed !== null) return landingBeats(cue.block.children, landed, at);
      if (!cue.block.children.some((x) => !isBlock(x) && isMech(x, LINE, LINE_EV.rode))) return [];
      // Her push is seen before anybody comes for her.
      return [pushesOff(), ...(theirTurn(at).boots === null || at.level === "off" ? [] : [hold(COMES.push, at.level)])];
    }
    return [];
  },
  panels: waysPanels,
};
