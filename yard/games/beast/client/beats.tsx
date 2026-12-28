// Beast's cue table on the cage (packages/shell/src/game.ts `CueTable`): what each event of a step's log means on the
// screen, in the shell's beats. The stage moves the figures by these beats alone; the effects overlay flies a `card`
// beat's card between zones, pops a hit's number over its plate and slams a status's stamp onto it. The unit "motion"
// of the T7 architect's plan, round 10 (run/results/T7/r10/p0/architect.md); section numbers are the synthesis's
// (docs/yard/beast/mechanic/synthesis.md), "the packet" is the style packet. Round 1's table (the pen) is at d6710594b.
//
// - A play: his act for the card (2026-12-22, BRIEF 5.99; skin/acts.ts, by its art slug; the 2D stage's `play`), and the
//   card flies from the hand to `played`, where it stays out until the turn ends. What the card does begins `ACT_LEAD`
//   later, the moment his blow lands. A thing that runs in has him behind it, and he throws the door shut himself.
// - Fright is the cage's, never a blow of the chassis: a thing's nerve falls by core `loseHp` (an `hp` of cause
//   "bleeding") and what runs past it is the cage's `panicked`. One landing of Fright is a hit on the thing: its number
//   pops and it takes its hit pose, which the style paints afraid (packet 10: fear is painted, never a move made in
//   code). A landing that runs past the nerve stamps `panic` on it too.
// - A card's own Fright on its target is his attack, set on the play's start, each aim one of its blows (`byAim`). He scares
//   from where he stands (a sweep): the open cage stands between him and the room, and he never walks through it. Fright
//   that lands on every thing at once is a volley: the card's Loud number last (2.3), a Fright on every loose thing
//   (Bump in the Night), Everybody Back In's echo after a run-in, the Stick of Chalk's after a door. A volley's pops
//   start together; with no blow of his own before it, his act for the card lands on it.
// - A run-in (2.4): after the card's beats, each thing that reached its nerve takes its afraid pose and the `runs`
//   stamp; the next scene lays it in the cage, and the stage walks it there (stage/director.ts, a figure that moved).
// - The end of the turn (2.5, 2.6): a held door is a hit on him for its price, which Block does not stop; a shut is his
//   slam, then everything behind the door takes its defeat pose at once, to stay (packet 9: the defeat pose is the thing
//   in its cage); A Hundred Days locks one the same way, without the slam; a burst lets everything out at once in its
//   attack pose (LN28: an old thing's attack is its worst), its Cornered stamp on it and its nerve given back.
// - The cage's numbers (bars, Hype, the powers, a guard's cut) and the dares hold a moment for the page to show them;
//   at motion off only as long as the number takes to read (ask T7-off-pace).
// - A thing's act: the light moves to it, and it attacks him as often as its act hits him, by its move's way of
//   hitting. As the turn ends, the cards played fly from `played` to the discard.
// - Block, a status gained, healing, arrivals and falls are the shell's beats; the page cuts where a fight starts or
//   ends, the day turns or the run ends. Weights are by role: a boss, an elite heavy, every other thing and the Beast
//   medium.

import { GROWS as GROWS_BACK } from "../mechanics/cage/foes/scp_682.ts";
import type { CardDef, CardUid, EnemyDef, GameEvent, HowDone, UnitRef, Zone } from "../../../packages/core/src/index.ts";
import type { Beat, Block, Cue, CueTable, FigureId, Swing, WayOut, Weight } from "../../../packages/shell/src/game.ts";
import { DOORWAY, readMs } from "../../../packages/shell/src/stage/timing.ts";
import { COMES_BACK } from "./signs.tsx";
import { actOneThingId } from "../content/act1/things.ts";
import { actTwoThingId } from "../content/act2/things.ts";
import { actThreeThingId } from "../content/act3/things.ts";
import { CORNERED, BAG, COUNTED, thingId } from "../content/keys.ts";
import { firstOf } from "../content/units.ts";
import { loudSaid } from "../mechanics/cage/words.ts";
import type { CageEvent, GateWay } from "../mechanics/types.ts";
import { CAGE, DARE, GATE_WAYS } from "../mechanics/types.ts";
import { BOSSES_LATER, gameAt, isRisen } from "./acts.ts";
import { RISEN } from "../content/act3/index.ts";
import type { BeastEvent, BeastObs, FoeSign, GlyphName, Shape } from "./shape.tsx";
import { HERO, MARK_GLYPH, RUTH_FIGURE, SIGN_GLYPH, ZONE, isMade, thingFigure } from "./shape.tsx";
import { backIn, outIn, signIn } from "../mechanics/cage/foes/forecast.ts";
import { keyOf, staysIn } from "../mechanics/cage/foes/index.ts";
import type { BeastSound } from "../audio/cues.ts";
import { BOSS_FIRST, BOSS_SLAM, BREAKS_IN, CARD_HORN, CARD_SOUND, COMES_SOUND, EGG, FIRE_LEAD, FOLLOWS_STRIKES, FURNACE, OWN_ENTERS, PACK_BOSSES, bossLunge, bossStands, fireThrown, setsOut, slam, soundOf, struck, BOSS_FALLS, HIS_FALLS, HIS_SLAM, LOCK_THROWN, WINDS_SOUND } from "../audio/cues.ts";
import { bodyKind, slamOf, type BodyKind, GOES_DOWN } from "./skin/foe-bodies.ts";
import { FRY_COMES } from "../audio/fry.ts";
import { SCPS_COMES } from "../audio/scps.ts";
import { ENTERS_SOUND, type LandsSound, LANDS_SOUND, THROWN_LANDS } from "../audio/kinds.ts";
import { FIRST_NAMES, IN_THE_FURNACE } from "./skin/names.ts";
import { ANSWERS, BARES, BARES_FOR, BURSTS, BURSTS_MS, COMMANDS, COMMANDS_ALL, FLEES, FLEES_MS, FOE_ACTS, FOE_LEAD, GOES_OVER, GOES_OVER_MS, DRIVES, GRASPS, LEAPS, LEAPT_HOME, LUNGES, PEEKS, PEEKS_MS, POUNCE, POUNCES, POURS, REGROWS, REGROWS_MS, RUNS_OFF, RUNS_OFF_MS, SEAMS, SEARCHES, SEARCHES_MS, SLAMS, SPRINKLES, STRUTS, SWEPT, UNLOCKS, WEEPS, foeActOf, halvedWeight, readyFor } from "./skin/foe-acts.ts";
import { LAST_DOOR, offAir, THUMB_AT, THUMB_MS, WON_SOUND, lastDoor, slamFor, wonAct } from "./last-door.ts";
import type { LastDoor } from "./last-door.ts";
import { CHAINED_COMES, CHANGES, FURNACE_OPENS, HIS_STILL, KNOCKS_AT, SPEAKS, STANDS_SHUT, SWELLS, SWINGS } from "./unlocks.ts";
import { THROW } from "./skin/lock-throw.ts";
import { ALL_ALONG, LAYS, PALM, ROOM_ACTS, SNAPS, STEPS_BACK, WIPES, roomMove, RUTH } from "./skin/room-acts.ts";
import { cageOf } from "./card-now.ts";
import { byTheDoor, quietOf } from "./quiet.ts";
import type { Quiet } from "./quiet.ts";
import { GREY_MAN, WIPE_IT_CLEAN } from "./all-along.ts";
import { CLOSES_ON } from "./script-lines.ts";
import { COINS_HOME } from "./coins.tsx";
import { scriptBeats } from "./script-stage.tsx";
import { wonTalk } from "./room-says.tsx";
import { stopBeats, LEAVES_THEM } from "./stops.ts";
import { bigFire, throwsFire } from "./skin/fire-now.ts";
import { ACT_LEAD, ACT_MS, CHASE, CHASE_MS, DOOR, DOOR_WINS, FALLS, FALLS_AFTER, FALLS_MS, FLOOR_AFTER, FROM_INSIDE, WON, actNamed, atHome, goesTo, staying } from "./skin/acts.ts";
import type { MotionName } from "./skin/motions.ts";
import { LANDS_HARD } from "./skin/thud.ts";
import { DESK } from "./hang.ts";
import { OPENS, OPENS_STILL, type Opens } from "./last-opens.ts";

type At = Parameters<CueTable<Shape>["beats"]>[1];

/** What a won fight pays, heard one after the other behind the win and drawn so (views.tsx `CellsPaid`, `usePurseWaits`), in ms: they were all heard at once (2026-12-23). */
export const PAYS = { till: 260, coins: 520 } as const;

/**
 * How a forfeit gets from the lost dare to him, in ms at Normal: the dare's sign breaks (its halves part at `snaps`), the loss goes from there to him,
 * lands, and stands on him while his health falls (cage.tsx `ForfeitFlies`). Regression (his last fight, filmed whole,
 * 2026-12-23): it landed as a blow does, with a blow's sound, and looked like one of SCP-3125, which had just been shut in.
 */
export const FORFEIT = { snaps: 216, breaks: 240, flies: 300, lands: 220, stands: 420 } as const;

type EventCue = Extract<Cue<BeastEvent>, { readonly t: "event" }>;
type Of<K extends GameEvent["e"]> = Extract<GameEvent, { readonly e: K }>;
type Mech = Of<"mech">;
type OnThing = { readonly unit: "enemy"; readonly uid: number };

/** How long a moment of the cage holds the replay, in ms at light and lively: time for the page to show it. */
const HOLD = {
  /** A number of the cage's changes: bars put up or taken down, Hype gained or spent, a guard's cut. */
  cage: 240,
  /** A power goes down, Louder! or the Star Power for the turn, a hider found, the cage calmed. */
  power: 300,
  /** What a thing does by its own rule lands (skin/foe-acts.ts). */
  foe: FOE_LEAD,
  /** Somebody stays in the cage as its door shuts (LAST TO LEAVE THE CAGE). */
  stays: 700,
  /** From the mark on one that has popped to its scream landing on the others: they start at it while it is still going. */
  pops: 120,
  /** A dare is taken, won, lost or owed. */
  dare: 300,
  /** What one hit of a card that hits more than once sets off beside its Fright: Hype from On Camera, a look counted. */
  hit: 90,
  /** Every thing takes Fright at once. */
  volley: 200,
  /** The door locks by itself, the cage bursts: a beat before what it does lands. */
  door: 300,
  /**
   * The fight's last cell: the door that wins stands shut on its things in the cage a moment before the page cuts away.
   * Regression (T7 r10 p1, the three lookers, 2026-12-15): at 600 ms the page cut to the reward about 0.3 to 0.7 s after
   * the press, before the shut was seen. The things behind it jump, go down and are seen down in this (2026-12-22).
   */
  lastCell: 900,
} as const;

/** A hold of the game's own: `ms` at light and lively; at off as long as its number takes to read, and none for a moment with no number. */
function hold(ms: number, at: At, n: number | null = null): Beat {
  return { beat: "hold", ms: at.level === "off" ? (n === null ? 0 : readMs(n)) : ms };
}

/**
 * The quiet before a boss (quiet.ts). The tape is laid from its end, so where the replay plays faster it begins part way
 * in and never runs on over his name. A press is over the quiet at once, and he comes in as ever.
 */
const quietBeats = (q: Quiet, door: boolean): readonly Beat[] => [
  { beat: "sound", sound: q.sound, lands: q.tape + q.still },
  // The great door is heard low under the tape as it stirs, and not in what is still (as asked, 2026-12-25).
  ...(door ? [{ beat: "sound", sound: "door.opens", rate: 0.5, gain: -4 } as const] : []),
  { beat: "hold", ms: q.tape + q.still, press: "over" },
];

/**
 * A stamp of the cage's own on a thing (it ran in, it panics, it holds a prize, it was calmed): no count of its own, so
 * at off, where the overlay draws no stamp and a beat with no number holds nothing, none.
 */
const stampOn = (who: FigureId, glyph: GlyphName, at: At): readonly Beat[] => (at.level === "off" ? [] : [{ beat: "status", who, glyph, delta: 1 }]);

/** How long the sign of a boss whose name has gone dark takes to go, in ms (name-sign.tsx). */
const NAME_GOES = 640;

/** A status's stamp, by its key: the Counting Man's count is the classic Grit key under the game's own glyph (content/keys.ts). */
const STATUS_GLYPH: Readonly<Record<string, GlyphName>> = { [COUNTED]: "counted", [BAG]: "deck", [CORNERED]: "cornered" };
const glyphOfStatus = (status: string): string => STATUS_GLYPH[status] ?? status;

// ---- reading the log ---------------------------------------------------------------------------------------------

const isBlock = (x: BeastEvent | Block<BeastEvent>): x is Block<BeastEvent> => "children" in x;

/** Every event of an entry, depth first. */
const flat = (x: BeastEvent | Block<BeastEvent>): BeastEvent[] => (isBlock(x) ? x.children.flatMap(flat) : [x]);

/** A cage event, of one of `evs` where any are named. */
const isCage = (e: BeastEvent, ...evs: readonly CageEvent[]): e is Mech => e.e === "mech" && e.by === CAGE && (evs.length === 0 || evs.includes(e.ev as CageEvent));
/** How many of a cage event's kind the block it is in told before it. */
const saidBefore = (cue: EventCue, ev: CageEvent): number => earlier(cue).filter((x) => isCage(x, ev)).length;
/** The thing a module's event is about (`about.foe`), or null. */
const foeOf = (e: Mech): number | null => (e.about?.foe === undefined ? null : (e.about.foe as number));

const whoOf = (u: UnitRef): FigureId => (u.unit === "player" ? HERO : thingFigure(u.uid));

/** The events of the block a cue's event is in (or the event alone, outside every block), and its place among them. */
function placeOf(cue: EventCue): { readonly list: readonly BeastEvent[]; readonly i: number } {
  const block = cue.within.at(-1);
  const list = block === undefined ? [cue.event] : flat(block);
  return { list, i: list.indexOf(cue.event) };
}

/**
 * The Doorman Unlocked's own little door, open on his front (skin/big/gate_two.ts): everything that comes in while he stands
 * there comes in through it (the coordinator, 2026-12-22: "let each step out through it, blink, and take its place"). A piece of
 * SCP-457 climbs out of his furnace, where the rest of it stays (2026-12-26).
 */
const LITTLE_DOOR = { ahead: 0.1, up: 0.2, fits: 0.3 }, FURNACE_MOUTH = { ahead: 0, up: 0.04, fits: 0.5 };
function outOfHisDoor(e: Of<"arrived">, at: At): { readonly out?: WayOut } {
  if (e.def === actThreeThingId("scp_457")) return { out: { of: IN_THE_FURNACE, ...FURNACE_MOUTH } };
  const him = enemiesIn(at.before).find((x) => isRisen(x.enemy as string));
  return him === undefined || him.uid === e.enemy ? {} : { out: { of: thingFigure(him.uid as number), ...LITTLE_DOOR } };
}

/**
 * An egg comes out of the one that laid it (mechanics/cage/foes/scp_3199.ts; 2026-12-24), at its feet. The one that is there
 * as the fight opens on Hard was laid before he came, and told by no sign: it comes out of the one that comes in with it.
 */
function outOfItsMother(e: Of<"arrived">, cue: EventCue): { readonly out?: WayOut } {
  const before = earlier(cue);
  const lays = before.flatMap((x) => signIn(x) ?? []).at(-1);
  const mother = lays?.kind === "lays" ? lays.foe : e.def === actTwoThingId("scp_3199") ? before.flatMap((x) => (x.e === "arrived" && x.def === e.def ? [x.enemy as number] : []))[0] : undefined;
  return mother === undefined ? {} : { out: { of: thingFigure(mother), laid: true } };
}

/** The great door in a hall's wall, whose boss comes out of it (quiet.ts `byTheDoor`; as asked, 2026-12-25): where its foot is on the stage, and how large the stage's camera sees one who stands so far off; and how long he walks from there till the floor gives under him, in ms. */
const GREAT_DOOR: WayOut = { at: [0.5, 0.656], looks: 0.463 }, FROM_THE_DOOR = 800;
const byTheGreatDoor = (e: Of<"arrived">, at: At): WayOut | undefined => {
  const kase = at.obs?.screen.view === "encounter" ? (at.obs.screen.case.id as string) : null;
  return kase !== null && byTheDoor(kase) && quietOf(kase)!.who(e.def as string) ? GREAT_DOOR : undefined;
};

/** One more SCP-3586 comes out of the beak of the first (mechanics/cage/foes/gull.ts; 2026-12-24), whole and small, and not in from the side: who that is, or null for one that was there from the start. */
const OUT_OF_A_BEAK = { ahead: 0.44, up: 0.84, fits: 0.34 };
const firstGull = (e: Of<"arrived">, at: At): number | null => (e.def !== actTwoThingId("gull") ? null : ((enemiesIn(at.before).find((x) => x.enemy === e.def)?.uid as number | undefined) ?? null));

/** The Doorman's first form as the step opens, which his second is once his cell is open. */
const firstForm = (at: At): number | null => (enemiesIn(at.before).find((e) => e.enemy === BOSSES_LATER.enemies.doorman)?.uid as number | undefined) ?? null;
/** The gap in the wall of SCP-3125's room, as the fight has it, before a cue: every limb of it comes down through that. */
const gapOf = (at: At) => enemiesIn(at.before).find((e) => e.enemy === BOSSES_LATER.enemies.portal);

/**
 * How a figure of SCP-3125's room comes in (skin/room-acts.ts): a limb comes down out of the dark over the gap (2026-12-25).
 * Null for everybody else.
 */
function roomComes(who: FigureId, def: string, at: At): readonly Beat[] | null {
  // What they come through is the gap in the wall, which is there already.
  if (def === BOSSES_LATER.enemies.portal) return [];
  // The computer stands there already. Ruth comes in by the hatch, and her first line waits until she has stopped and looked up.
  if (def === BOSSES_LATER.enemies.terminal) return at.level === "off" ? [] : [{ beat: "arrive", who: RUTH_FIGURE, from: "right", by: roomMove("comesIn") }];
  // SCP-3125 is in its room as he comes in, and unfolds there.
  if (def === BOSSES_LATER.enemies.scp3125) return [{ beat: "arrive", who, from: "right", by: roomMove("unfolds") }];
  // The lamps' hum stops with them, one contact is heard at each stutter, and nothing else till they are on him (lamps.tsx).
  if (def === GREY_MAN) {
    if (at.level === "off") return [{ beat: "arrive", who, from: "right" }, { beat: "sound", sound: "thing.arrive.boss" }, { beat: "sound", sound: "fight.start" }];
    const { first, second, third, ends } = ALL_ALONG;
    return [
      { beat: "arrive", who, from: "right", by: roomMove("allAlong", { at: [HERO] }) },
      { beat: "sound", sound: "lamps.out" },
      ...[first, second, third].map((after) => ({ beat: "sound", sound: "lamps.contact", after }) as const),
      { beat: "sound", sound: "fight.start", after: ends },
      hold(ends, at),
    ];
  }
  return def === BOSSES_LATER.enemies.spider ? [{ beat: "arrive", who, from: "right", by: roomMove("comesDown") }] : null;
}

/** The second fight's opening, a part of it at a time: held at every level, for its signs are new; with nothing moving they only stand there. */
const opensBeats = (which: Exclude<Opens, "back">, at: At): readonly Beat[] => [
  ...(at.level === "off" ? [{ beat: "sound", sound: OPENS_HEARD[which][1] } as const] : OPENS_AT[which].map((after, i) => ({ beat: "sound", sound: OPENS_HEARD[which][i]!, after }) as const)),
  { beat: "hold", ms: at.level === "off" ? OPENS_STILL : OPENS[which].ms, press: "over" },
];
/** What is heard of it, and when, in ms at Normal: the 1 shivers, and turns; and his sign lights up. */
const OPENS_HEARD = { field: ["field.shivers", "field.turns"], beast: ["beast.mode", "beast.mode"] } as const, OPENS_AT = { field: [OPENS.field.turns - 330, OPENS.field.turns], beast: [OPENS.beast.lights] } as const;

/** On the script's last turn, from one of them to the next, and with none left, him and Ruth alone in the room before the page turns, in ms at Normal. */
const GOING = { first: 260, next: 360, quiet: 1500 } as const;
/**
 * A limb goes out of the world as the script ends (2026-12-23; skin/room-acts.ts `goesOut`): one after another from the
 * end of the line, each heard a little higher than the one before. Regression: each was there in one picture and gone in the next,
 * without a sound, and the ending cut in on the last.
 */
function fallsApart(uid: number, cue: EventCue, at: At): readonly Beat[] {
  const going = placeOf(cue).list.flatMap((e) => (e.e === "defeated" && standing(e.enemy as number, at)?.def?.id === BOSSES_LATER.enemies.spider ? [e.enemy as number] : []));
  const nth = Math.max(0, going.indexOf(uid)), last = nth === going.length - 1;
  return [
    { beat: "sound", sound: "limb.gone", rate: 1 + 0.09 * nth },
    { beat: "defeat", who: thingFigure(uid), how: "flee", weight: "medium", by: roomMove("goesOut", { waits: last ? ROOM_ACTS.goesOut.ms : GOING.next }) },
  ];
}

/**
 * A thing leaves the fight on its own feet (the Doorman's end): it runs out of the room, heard (skin/foe-acts.ts
 * `RUNS_OFF`), the next one close behind it, and the room stands empty for a moment after the last.
 */
const FLIGHT = { next: 110, quiet: 180 } as const;
function runsOut(uid: number, cue: EventCue, at: At): readonly Beat[] {
  const { list, i } = placeOf(cue);
  const last = !list.slice(i + 1).some((e) => e.e === "defeated" && e.how === "fled");
  return [
    { beat: "sound", sound: "thing.flees" },
    { beat: "defeat", who: thingFigure(uid), how: "flee", weight: weightOf(thingFigure(uid), at), by: { pose: RUNS_OFF, ms: RUNS_OFF_MS, waits: last ? RUNS_OFF_MS + FLIGHT.quiet : FLIGHT.next } },
  ];
}

/**
 * One shut in steps back into the cage (Group Photo, 2026-12-24): out of the place it had in its cell, close behind the one
 * before it, and each heard on the cage's floor, a little lower than the last. The replay goes on once all are in.
 */
function stepsBack(it: { readonly uid: number; readonly was: number }, cue: EventCue, at: At): readonly Beat[] {
  const isBack = (e: BeastEvent): boolean => backIn(e as unknown as GameEvent) !== null;
  const nth = earlier(cue).filter(isBack).length, last = noneLater(cue, isBack), who = thingFigure(it.uid);
  const heard = { beat: "sound", sound: "cage.rattle", rate: 1.2 - 0.07 * nth, gain: -5, instead: true } as const;
  if (at.level === "off") return [{ beat: "arrive", who, from: "right" }, heard];
  return [{ beat: "arrive", who, from: "right", by: roomMove("stepsBack", { at: [thingFigure(it.was)], waits: last ? ROOM_ACTS.stepsBack.ms : STEPS_BACK.next }) }, { ...heard, after: STEPS_BACK.lands }];
}

/** The sign by which a thing falls over by the rule of another (mechanics/cage/foes/king.ts), told before it goes; undefined for any other. */
const fallsOver = (uid: number, cue: EventCue): FoeSign | undefined => earlier(cue).flatMap((x) => signIn(x) ?? []).find((s) => s.kind === "topples" && "thing" in s.on && s.on.thing === uid);
/**
 * A pin is struck as the ball rolls by it, and every other in its turn (2026-12-24; skin/foe-acts.ts `GOES_OVER`, skin/fodder/king.ts): it is aimed at the
 * ball, and goes as that comes to it. The page goes on as they are swept off.
 * Regression (filmed twice, 2026-12-24): first they started back one after another, stood, and fell as whatever is beaten falls; then the ball rolled
 * straight through four standing pins, and they lay down by themselves half a second after it was in the cage.
 */
function goesOver(uid: number, by: FoeSign, cue: EventCue): readonly Beat[] {
  const { list, i } = placeOf(cue), last = !list.slice(i + 1).some((e) => e.e === "defeated" && fallsOver(e.enemy as number, cue) !== undefined);
  return [{ beat: "defeat", who: thingFigure(uid), how: "flee", weight: "small", by: { pose: GOES_OVER, ms: GOES_OVER_MS, at: [thingFigure(by.foe)], waits: last ? SWEPT + 70 : 0 } }];
}

/**
 * How a ball rolls into the cage, ms at Normal from when it sets out: the stage's longest walk (packages/shell/src/stage/director.ts `walkMs`), slow, quick and
 * slow again; and in places of the row, how much further the cage is than its first place, and how near a pin's middle the ball touches it.
 */
const ROLL = { ms: 900, cage: 1.75, touches: 0.45 } as const;
/** The crash of a strike: as the ball comes to the first pin in its way, and once more, softer, at the last of several. Its place in the row says when, from the moment it sets out: a cue that is only heard is placed with the one before it. */
function crashes(pins: readonly number[], ball: number, at: At): readonly Beat[] {
  const rank = rankOf(at), from = rank(ball), away = pins.map((uid) => from - rank(uid)).filter((n) => n > 0).sort((a, b) => a - b);
  if (away.length === 0) return [{ beat: "sound", sound: "fry.pins", instead: true }];
  const when = (n: number): number => { const far = (n - ROLL.touches) / (from + ROLL.cage); return Math.round(ROLL.ms * (far < 0.5 ? Math.cbrt(far / 4) : 1 - Math.cbrt(2 * (1 - far)) / 2)); };
  const [first, last] = [when(away[0]!), when(away.at(-1)!)];
  return [{ beat: "sound", sound: "fry.pins", gain: 3, after: first, instead: true }, ...(last - first > 60 ? [{ beat: "sound", sound: "fry.pins", rate: 0.9, gain: -3, after: last } as const] : [])];
}

/** Who was shut in the cell a cue's event opens (mechanics/cage/foes/masked.ts), by the uid each was caged under: those that come in right after it. */
function letOut(cue: EventCue): readonly number[] {
  const { list, i } = placeOf(cue);
  const next = list.slice(i + 1);
  const end = next.findIndex((e) => signIn(e) !== null);
  return (end < 0 ? next : next.slice(0, end)).flatMap((e) => (e.e === "arrived" && e.was !== undefined ? [e.was as number] : []));
}

/** Whether a thing that runs in at this cue pops as it does (mechanics/cage/foes/balloons.ts): its sign is the next word of it. */
function popsNext(uid: number, cue: EventCue): boolean {
  const { list, i } = placeOf(cue), next = list.slice(i + 1).find((x) => signIn(x) !== null || isCage(x, "ran"));
  const s = next === undefined ? null : signIn(next);
  return s?.kind === "pops" && s.foe === uid;
}

/** Who ran in last before a cue: whom the Site Security shuts the cage's door on (mechanics/cage/foes/guard.ts). */
const justIn = (cue: EventCue): readonly number[] => earlier(cue).flatMap((e) => (isCage(e, "ran") && e.about?.foe !== undefined ? [e.about.foe as unknown as number] : [])).slice(-1);

/** The events of the step's outermost block around a cue's event, before it. */
function earlier(cue: EventCue): readonly BeastEvent[] {
  const root = cue.within[0];
  if (root === undefined) return [];
  const all = flat(root);
  return all.slice(0, all.indexOf(cue.event));
}

// ---- who the things are ------------------------------------------------------------------------------------------

const ROLE_WEIGHT: Readonly<Record<string, Weight>> = { boss: "boss", elite: "heavy" };
/** A thing's definition in the game the run plays (acts.ts `gameAt`). */
const defById = (id: string, o: BeastObs | null | undefined): EnemyDef | undefined => (gameAt(o ?? null).content.enemies as Readonly<Record<string, EnemyDef | undefined>>)[id];

/** The encounter's things as an observation shows them, or none off a fight. */
const enemiesIn = (o: BeastObs | null | undefined) => (o?.screen.view === "encounter" ? o.screen.enemies : []);

/**
 * A thing's definition and shown move, read where it stands: the step's first observation, then its last. A thing the
 * step caged is gone from the last, so the boss caged by the press that ends its fight would sit down as a man.
 */
function standing(uid: number, at: At): { readonly def: EnemyDef | undefined; readonly move: string | null } | null {
  for (const o of [at.before, at.obs]) {
    const e = enemiesIn(o).find((x) => (x.uid as number) === uid);
    if (e !== undefined) return { def: defById(e.enemy, o), move: e.intent === null || e.intent.hesitate ? null : e.intent.action };
  }
  return null;
}

/** How often one has halved as the step began. */
const halvedAt = (uid: number, at: At): number => at.before?.turn?.cage.things.find((x) => x.uid === uid)?.foe?.halved ?? 0;
function weightOf(who: FigureId, at: At): Weight {
  if (who === HERO) return "medium";
  const uid = Number(who.slice(1));
  const role = standing(uid, at)?.def?.role;
  return halvedWeight(role === undefined ? "medium" : (ROLE_WEIGHT[role] ?? "medium"), halvedAt(uid, at));
}

/** How a thing's move hits: a bite bites, a gun shoots, the elements are thrown, and every other blow is brought to him, a reach too. */
const SWING: Readonly<Partial<Record<HowDone, Swing>>> = { bite: "bite", gun: "shot", flame: "throw", water: "throw", earth: "throw" };

/** Who hits him from its place: what is in a wall, a voice, a stare, and who fills the room. Who has arms brings them to him, its doorway or its pole with it: they reached the air in front of it after he was hit (2026-12-23). */
const STAYS: ReadonlySet<string> = new Set<string>([thingId("eyes"), actOneThingId("tapper"), actTwoThingId("hawk"), ...(["scp_035", "scp_3125"] as const).map(actThreeThingId)]);

/** A thing's swing in its act: its shown move's (the step's first observation), else the one its every move shares. */
function swingOf(uid: number, at: At): Swing {
  const s = standing(uid, at);
  const moves = s?.def?.pattern.actions ?? [];
  const shown = moves.find((a) => a.id === s?.move)?.how;
  const hows = [...new Set(moves.flatMap((a) => (a.how === undefined ? [] : [a.how])))];
  const how = shown ?? (hows.length === 1 ? hows[0] : undefined);
  if ((how === "reach" && STAYS.has(s?.def?.id as string)) || weeps(uid, at)) return "sweep";
  return how === undefined ? "blow" : (SWING[how] ?? "blow");
}

/** The kind of body a thing is heard by, as it comes in, comes for him and lands on him; null for a boss, which keeps the sounds it had. */
function kindHeard(def: EnemyDef | undefined): BodyKind | null {
  if (def === undefined || def.role === "boss") return null;
  const id = (def.id as string).replace(/^beast_/, "");
  return bodyKind(FIRST_NAMES[id] ?? id);
}
const heardBy = (uid: number, at: At): BodyKind | null => kindHeard(standing(uid, at)?.def);

/** How many of those who come in together are heard, and how much softer each is after the first, in dB (2026-12-23, as asked: "the second and third 3 dB softer, never more than three heard"). */
const TOGETHER = { heard: 3, softer: 3 } as const;
/** How long the side door's own sound goes before the steps of who comes in by it, in ms. */
const DOOR_FIRST = 220;
/** One who walks in as its kind does: a boss and the figures of the last room have an arrival of their own (audio/cues.ts `soundOf`). */
const walksIn = (e: BeastEvent): e is Of<"arrived"> => e.e === "arrived" && !PACK_BOSSES.has(e.def) && [null, "door.opens"].includes(soundOf(e as GameEvent));
/** One asleep in a one-hand room sits there from the first picture (table.tsx `standing`): no way in and no step (as asked, 2026-12-25). */
const sitsThere = (e: Of<"arrived">, at: At): boolean => cageOf(at.obs)?.oneHand?.asleep.includes(e.enemy as number) === true;
/** What one who walks in is heard as: its kind of body's own, else the strip lights' stutter; out of a door, once that has opened. */
function entersBeats(e: Of<"arrived">, cue: EventCue, at: At, out: boolean): readonly Beat[] {
  if (!walksIn(e)) return [];
  const nth = placeOf(cue).list.filter(walksIn).filter((x) => !sitsThere(x, at)).indexOf(e);
  if (nth >= TOGETHER.heard) return [];
  const door = soundOf(e as GameEvent) !== null;
  const own = OWN_ENTERS[e.def as string] ?? ENTERS_SOUND[kindHeard(defById(e.def as string, at.obs)) ?? "stands"];
  // Whom the door alone tells of is heard by the door.
  if (own === undefined && door) return [];
  const after = at.level === "off" ? 0 : out ? DOORWAY.out + DOORWAY.blinks : door ? DOOR_FIRST : 0;
  // SCP-682 is no boss and is as heavy as one: it came out of the Doorman's line as quietly as a chair, under a hand dealt (2026-12-24).
  const heavy = e.def === actThreeThingId("scp_682");
  return [{ beat: "sound", sound: heavy ? "thing.arrive.boss" : (own ?? "thing.arrive"), ...(nth === 0 && !heavy ? {} : { gain: -TOGETHER.softer }), ...(after === 0 ? {} : { after }) }];
}

/** What each lesser-known number comes for him with, by its enemy id. */
const OWN_COMES: Readonly<Record<string, BeastSound>> = { ...FRY_COMES, ...SCPS_COMES };
/** What it is heard as when it comes for him: a voice of its own (audio/fry.ts, audio/scps.ts), its kind of body's, else a growl. */
const comesAs = (uid: number, at: At): BeastSound => OWN_COMES[firstOf((standing(uid, at)?.def?.id as string | undefined) ?? "")] ?? COMES_SOUND[heardBy(uid, at) ?? ""] ?? "thing.lunge";

/** The thing whose act a cue is in; null outside a thing's act. */
function actsIn(cue: EventCue, at: At): number | null {
  const i = cue.within.findIndex((b) => b.block === "enemyAct");
  return i < 0 ? null : actorOf(cue.within[i]!, cue.within.slice(0, i), at);
}

/** What a thing's blow adds to the blow's own sound as it lands on him, by what it throws, else by its kind of body; none outside a thing's act. */
function landsAs(cue: EventCue, at: At): LandsSound | null {
  const uid = actsIn(cue, at);
  if (uid === null) return null;
  const kind = heardBy(uid, at);
  return THROWN_LANDS[(standing(uid, at)?.def?.id ?? "") as string] ?? (kind === null ? null : (LANDS_SOUND[kind] ?? null));
}

/** How long after a peck of SCP-3199's brood the next one lands, in ms, once there are four and more of them (2026-12-24): eight take no longer than three did. */
const PECKS = 170;
function pecksOn(cue: EventCue, at: At): { readonly next?: number } {
  const uid = actsIn(cue, at);
  if (uid === null || at.level === "off") return {};
  // A limb lands on him close behind the one before it, and the last one's blow has its whole time.
  const loose = pack(cue.within.slice(0, cue.within.findIndex((b) => b.block === "enemyAct")), at);
  if (loose.length > 1 && loose.some((x) => x.uid === uid)) return loose.at(-1)!.uid === uid ? {} : { next: POUNCE.next };
  if (standing(uid, at)?.def?.id === actThreeThingId("celebrant")) return { next: SPRINKLES };
  return halvedAt(uid, at) >= 2 ? { next: PECKS } : {};
}

/**
 * SCP-7598 goes off for everybody at once (2026-12-24): what it does to the others is told right behind its blow on him. Regression (filmed, 2026-12-24): a
 * second bang was heard half a second after the flash with nothing to see, and the two behind it were thrown back later still.
 */
function goesOff(cue: EventCue, at: At): { readonly next?: number } {
  const { list, i } = placeOf(cue);
  return at.level !== "off" && list.slice(i + 1).some((e) => signIn(e)?.kind === "explodes") ? { next: 0 } : {};
}

/** Who acts in an `enemyAct` block: the k-th thing of the row as the turn stands (the core runs one a row, left to right). */
function actorOf(act: Block<BeastEvent>, within: readonly Block<BeastEvent>[], at: At): number | null {
  const turn = within.at(-1);
  const acts = turn?.children.filter((c): c is Block<BeastEvent> => isBlock(c) && c.block === "enemyAct") ?? [];
  const row = at.view.encounter?.enemies ?? [];
  const e = row[Math.max(0, acts.indexOf(act))] ?? row.at(-1);
  return e === undefined ? null : (e.uid as number);
}

/** Where a thing stands on the board, left to right, as the step began: the cage's Loud lands on them in this order. */
function rankOf(at: At): (uid: number) => number {
  const board = enemiesIn(at.before ?? at.obs).map((e) => e.uid as number);
  return (uid) => {
    const i = board.indexOf(uid);
    return i < 0 ? board.length + uid : i;
  };
}

/** The cage's view of the things as the step began (the fight's turn), by uid. */
function thingsBefore(at: At): ReadonlyMap<number, { readonly inCage: boolean; readonly spooked: boolean }> {
  const things = at.before?.turn?.cage.things ?? [];
  return new Map(things.map((x) => [x.uid, { inCage: x.inCage, spooked: x.marks.some((m) => m.id === "spooked") }]));
}

/**
 * The things in the cage at a cue's event: those in it as the step began and those that ran in since, less those caged
 * or let out since (a door, a burst).
 */
function insideAt(cue: EventCue, at: At): Set<number> {
  const inside = new Set<number>([...thingsBefore(at)].flatMap(([uid, x]) => (x.inCage ? [uid] : [])));
  for (const e of earlier(cue)) {
    const out = outIn(e);
    if (out !== null) inside.delete(out);
    if (isCage(e, "ran")) {
      const f = foeOf(e);
      if (f !== null) inside.add(f);
    } else if (isCage(e, "burst")) inside.clear();
    else if (e.e === "defeated") inside.delete(e.enemy as number);
  }
  return inside;
}

// ---- Fright ------------------------------------------------------------------------------------------------------

const isFright = (e: BeastEvent): e is Of<"hp"> & { readonly unit: OnThing } => e.e === "hp" && e.cause === "bleeding" && e.delta < 0 && e.unit.unit === "enemy";
const isPanic = (e: BeastEvent): e is Mech => isCage(e, "panicked") && foeOf(e) !== null && e.n > 0;
const isLanding = (e: BeastEvent): boolean => isFright(e) || isPanic(e);
const landedOn = (e: BeastEvent): number => (isFright(e) ? e.unit.uid : foeOf(e as Mech)!);

/** One landing of Fright on a thing: its nerve taken, the panic past it, or both, as rules.ts `frighten` tells them. */
type Landing = { readonly uid: number; readonly amount: number; readonly panic: number; readonly events: readonly BeastEvent[] };

/** The landing an event alone makes, or a nerve's last taken with the panic told just after it on the same thing. */
function landingOf(events: readonly BeastEvent[]): Landing {
  let amount = 0;
  let panic = 0;
  for (const e of events) {
    if (isFright(e)) amount += -e.delta;
    else if (isPanic(e)) {
      amount += e.n;
      panic += e.n;
    }
  }
  return { uid: landedOn(events[0]!), amount, panic, events };
}

/** Whether `prev` then `e` are one `frighten`: the nerve's last taken (to 0), then the panic past it, on the same thing. */
const oneFrighten = (prev: BeastEvent | undefined, e: BeastEvent | undefined): boolean =>
  prev !== undefined && e !== undefined && isFright(prev) && prev.after === 0 && isPanic(e) && foeOf(e) === prev.unit.uid;

/** The landings of a run of landing events, in order: a nerve's last taken joined by the panic told just after it. */
function landingsOf(evs: readonly BeastEvent[]): Landing[] {
  const out: Landing[] = [];
  for (let i = 0; i < evs.length; i++) {
    if (oneFrighten(evs[i], evs[i + 1])) {
      out.push(landingOf([evs[i]!, evs[i + 1]!]));
      i++;
    } else out.push(landingOf([evs[i]!]));
  }
  return out;
}

/** Fright that lands as one: a blow of his (a card's own Fright on its target), or a volley, every thing at once. */
type Group = { readonly kind: "blow" | "volley"; readonly landings: readonly Landing[] };

/** The card a play block plays: the one that leaves the hand. */
function cardOf(play: Block<BeastEvent>): CardUid | null {
  for (const e of flat(play)) if (e.e === "cardMoved" && e.from === "hand" && e.to === "resolving") return e.card;
  return null;
}

/** The card a play plays, as the run's deck faces it in the step's first observation, else its last. */
function faceOf(play: Block<BeastEvent>, at: At): { readonly card: string; readonly tier: number } | null {
  const uid = cardOf(play);
  if (uid === null) return null;
  for (const o of [at.before, at.obs]) {
    const c = o?.run.deck.find((x) => x.uid === uid);
    if (c !== undefined) return { card: c.card, tier: c.tier };
  }
  return null;
}

/**
 * A card's Loud number as its words say it under the run's trophies (words.ts `loudSaid`). Louder! and Make Some Noise!
 * change what lands; the volley's own landings say it (`loudVolley`), and this is read only where a volley has one
 * landing to read.
 */
function loudWritten(play: Block<BeastEvent>, at: At): number {
  const face = faceOf(play, at);
  const g = gameAt(at.before ?? at.obs ?? null);
  const def = face === null ? undefined : (g.content.cards as Readonly<Record<string, CardDef | undefined>>)[face.card as string];
  return face === null || def === undefined ? 0 : (loudSaid(g, def, face.tier, (at.before?.run ?? at.obs?.run)?.relics.map((r) => r.relic as string)) ?? 0);
}

/**
 * The card's Loud number's volley (2.3), from the end of the play's landing events: one landing on each thing the noise
 * reaches, in board order, so read back while each landing is on a thing further left than the one after it. Its first
 * landing alone may lie against the card's own last landing on the same thing (a scare that took the last of a nerve,
 * then the Loud's panic): there the Loud's number decides, read from the volley's other landings (twice on a Jumpy
 * thing), or from the card where the volley has no other. Returns the volley and the landing events before it.
 */
function loudVolley(evs: readonly BeastEvent[], written: number, at: At): { readonly volley: Landing[]; readonly rest: readonly BeastEvent[] } {
  if (written <= 0) return { volley: [], rest: evs };
  const rank = rankOf(at);
  const before = thingsBefore(at);
  const volley: Landing[] = [];
  let i = evs.length;
  let right = Number.POSITIVE_INFINITY;
  while (i > 0) {
    const e = evs[i - 1]!;
    const uid = landedOn(e);
    if (rank(uid) >= right) break;
    const take = oneFrighten(evs[i - 2], e) ? [evs[i - 2]!, e] : [e];
    volley.unshift(landingOf(take));
    right = rank(uid);
    i -= take.length;
  }
  const first = volley[0];
  if (first !== undefined && first.events.length === 2) {
    const times = (uid: number): number => (before.get(uid)?.spooked === true ? 2 : 1);
    const other = volley.slice(1)[0];
    const loud = other === undefined ? written : other.amount / times(other.uid);
    if (first.panic === loud * times(first.uid) && first.amount !== loud * times(first.uid)) {
      volley[0] = landingOf([first.events[1]!]);
      i += 1;
    }
  }
  return { volley, rest: evs.slice(0, i) };
}

/** A card's own landings in order: a run of them on things left to right, two or more, is a volley; any other is a blow. */
function ownGroups(landings: readonly Landing[], at: At): Group[] {
  const rank = rankOf(at);
  const out: Group[] = [];
  let run: Landing[] = [];
  const close = () => {
    if (run.length === 1) out.push({ kind: "blow", landings: run });
    else if (run.length > 1) out.push({ kind: "volley", landings: run });
    run = [];
  };
  for (const l of landings) {
    const last = run.at(-1);
    if (last !== undefined && rank(l.uid) <= rank(last.uid)) close();
    run.push(l);
  }
  close();
  return out;
}

/** The next hit of a card that hits more than once begins (mechanics/cage/ops/aims.ts `aimAgain`). */
const isAgain = (e: BeastEvent): boolean => e.e === "mech" && e.by === CAGE && e.ev === "aims:again";

/** A moment of the cage's inside a play: short in a card that hits more than once, so its hits come quickly. */
const inHits = (cue: EventCue, ms: number): number => (frightBlock(cue.within) !== null && flat(frightBlock(cue.within)!).some(isAgain) ? HOLD.hit : ms);

/**
 * One aim, one blow (2026-12-22): all that a card's one aim lands on its thing, its own Fright with Jittery's, Star Power's
 * and Prop Box's, pops as one number, so a card that hits three times is seen to land three and one that hits once, one.
 */
function byAim(groups: readonly Group[], events: readonly BeastEvent[]): Group[] {
  const aim = (l: Landing): number => events.slice(0, events.indexOf(l.events[0]!)).filter(isAgain).length;
  const out: Group[] = [];
  for (const g of groups) {
    const last = out.at(-1);
    const [a, b] = [last?.landings[0], g.landings[0]];
    if (last?.kind === "blow" && g.kind === "blow" && a!.uid === b!.uid && aim(a!) === aim(b!)) out[out.length - 1] = { kind: "blow", landings: [landingOf([...a!.events, ...b!.events])] };
    else out.push(g);
  }
  return out;
}

/**
 * How the Fright in a block lands, in order. A play: its own landings (blows on its target, or volleys on every loose
 * thing), then its Loud number's volley, then, after a run-in, Everybody Back In's echo, each run of it a volley. Any
 * other block (the end of the turn, a turn's start): each run of landings with nothing between them is a volley.
 */
function groupsOf(block: Block<BeastEvent> | null, events: readonly BeastEvent[], at: At): readonly Group[] {
  const runs: { readonly echo: boolean; readonly evs: BeastEvent[] }[] = [];
  let open: BeastEvent[] | null = null;
  let afterRan = false;
  for (const e of events) {
    if (isLanding(e)) {
      if (open === null) {
        open = [];
        runs.push({ echo: afterRan, evs: open });
      }
      open.push(e);
      continue;
    }
    open = null;
    afterRan = isCage(e, "ran");
  }
  if (block === null || block.block !== "play") return runs.map((r): Group => ({ kind: "volley", landings: landingsOf(r.evs) }));
  // A play: the echo's runs are volleys of their own; the card's own and its Loud number's are read together, since a
  // scare and the Loud after it are told with nothing between them.
  const echo = new Set(runs.filter((r) => r.echo).flatMap((r) => r.evs));
  const card = events.filter((e) => isLanding(e) && !echo.has(e));
  const { volley, rest } = loudVolley(card, loudWritten(block, at), at);
  const groups: Group[] = [...byAim(ownGroups(landingsOf(rest), at), events), ...(volley.length === 0 ? [] : [{ kind: "volley" as const, landings: volley }])];
  for (const r of runs) if (r.echo) groups.push({ kind: "volley", landings: landingsOf(r.evs) });
  return groups;
}

/** The block whose Fright a cue's event is read in: the play around it, else its own block; null outside every block. */
function frightBlock(within: readonly Block<BeastEvent>[]): Block<BeastEvent> | null {
  return within.find((b) => b.block === "play") ?? within.at(-1) ?? null;
}

/** Whom a play was aimed at, where the thing `uid` stepped in front and takes it (mechanics/cage/foes/gate_guard.ts); null where nobody did. */
function steppedFor(play: Block<BeastEvent> | null, uid: number): number | null {
  const s = play === null ? undefined : flat(play).flatMap((e) => signIn(e) ?? []).find((x) => x.kind === "stepsIn" && x.foe === uid);
  return s !== undefined && "thing" in s.on ? s.on.thing : null;
}

/** How a volley comes to a thing: how long after the cue, and which way it throws it. */
type Heard = { readonly after: number; readonly toward: 1 | -1 };

/**
 * How far past a plain mark a blow lands, his or theirs (game.ts Beat "hit" `force`: its hold at the contact, its number,
 * how far the room goes with it), by what it takes: 5 (`PLAIN`) and less are the least of it (2026-12-23).
 */
const PLAIN = 5;
export const blowForce = (n: number): number => Math.min(1, 0.2 + Math.max(0, n - PLAIN) / 20);

/**
 * What a blow of this force is heard as (audio/cues.ts `struck`), `after` its cue: in place of the event's own sound where
 * that is the blow's (`own`), else only what a heavy one adds to it.
 */
const lands = (sound: "hit.beast" | "fright.land", force: number, own: boolean, after = 0): readonly Beat[] =>
  struck(sound, force).slice(own ? 0 : 1).map((x, i) => ({ beat: "sound", ...x, ...(own && i === 0 ? { instead: true as const } : {}), ...(after === 0 ? {} : { after }) }));

/** A landing's pop, and the push's stamp where it ran past what the thing breaks at. `over`: whom the blow was aimed at, where this one stepped in front. */
const popOf = (l: Landing, at: At, over: number | null = null, heard: Heard | null = null, force = 0): readonly Beat[] => [{ beat: "hit", who: thingFigure(l.uid), amount: l.amount, blocked: false, by: null, ...(force === 0 ? {} : { force }), ...(over === null ? {} : { over: thingFigure(over) }), ...heard }, ...(l.panic > 0 ? stampOn(thingFigure(l.uid), "push", at) : [])];

/** The setting out for a blow (audio/cues.ts `setsOut`), in place of its beat's own sound. */
const rush = (sound: BeastSound, force: number): Beat => ({ beat: "sound", ...setsOut(sound, force), instead: true });

/**
 * The same for a thing by who it is: SCP-939 is heard to go down and leap, and most bosses have a sound of their own over
 * the lunge (`bossLunge`). SCP-2006 is heard only as it sets out, once its sheet has been off long enough to be seen (`bares`).
 */
function comesFor(uid: number, force: number, at: At): readonly Beat[] {
  if (hunts(uid, at)) return [{ beat: "sound", sound: "hunts.leaps", instead: true }];
  const late = bares(uid, at) ? BARES_FOR : 0, own = bossLunge((standing(uid, at)?.def?.id ?? "") as string, force);
  if (own === null) return [{ ...rush(comesAs(uid, at), force), ...(late === 0 ? {} : { after: late }) } as Beat];
  return own.map((x): Beat => ({ beat: "sound", ...x, instead: true, ...(late === 0 ? {} : { after: (x.after ?? 0) + late }) }));
}

/**
 * His attack for a play's own blows, set on the play's start so he winds up before the first lands: a sweep from where
 * he stands, at every thing a blow lands on. He never steps out: the open cage stands between him and the room.
 */
function scareOf(play: Block<BeastEvent>, at: At): { readonly blow: Beat; readonly force: number } | null {
  const own = groupsOf(play, flat(play), at).flatMap((g) => (g.kind === "blow" ? g.landings : []));
  if (own.length === 0) return null;
  const force = blowForce(Math.max(...own.map((l) => l.amount)));
  return { blow: { beat: "attack", who: HERO, at: [...new Set(own.map((l) => thingFigure(l.uid)))], hits: own.length, swing: "sweep", weight: "medium" }, force };
}

/**
 * What a thing's body does as its own rule works, and what the things it touches do (skin/foe-acts.ts): what the rule does
 * lands `FOE_LEAD` in, and it runs on under what comes next. `cell`: who is in the cell its sign is on, or in the cage
 * whose bars it is on.
 */
function ruleBeats(sign: FoeSign, cell: readonly number[], at: At): readonly Beat[] {
  if (at.level === "off") return [];
  const { ms, aim } = FOE_ACTS[sign.kind];
  const touched = [..."thing" in sign.on ? [sign.on.thing] : cell, ...(sign.to ?? [])].filter((uid) => uid !== sign.foe).map(thingFigure);
  return [
    { beat: "pose", who: thingFigure(sign.foe), pose: sign.kind, as: "attack", ms, at: aim === "him" ? [HERO] : aim === "on" ? touched : [] },
    ...touched.map((who) => ({ beat: "pose", who, pose: ANSWERS, as: "hit", ms: foeActOf(ANSWERS)!.ms }) as const),
  ];
}

/** What rolls off each thing a play frightens (mechanics/cage/foes/chair.ts): the log says it once the card is done, when the chair may be in the cage. */
const rollsIn = (cue: EventCue): readonly FoeSign[] => {
  const block = frightBlock(cue.within);
  return block === null ? [] : flat(block).flatMap((e) => signIn(e) ?? []).filter((s) => s.kind === "rolls");
};
const rolledAsHit = (cue: EventCue, chair: number): boolean => flat(frightBlock(cue.within)!).some((e) => isLanding(e) && landedOn(e) === chair);

/** Whether the cage stands over him as a step begins (fight.tsx `hides`): until it goes home he leaves his place for nothing. */
const isInside = (at: At): boolean => {
  const cage = at.before?.turn?.cage;
  return cage?.heHides === true && !cage.things.some((x) => x.inCage);
};
/** Whether a play puts him in there. */
const goesInside = (play: Block<BeastEvent>): boolean => flat(play).some((e) => isCage(e, "crowd:hides"));

/** Whether his act for a play's card takes him to a thing. */
function goesOut(play: Block<BeastEvent>, at: At): boolean {
  if (isInside(at) || goesInside(play)) return false;
  const face = faceOf(play, at), act = face === null ? null : actNamed(artSlug(face.card));
  return act !== null && goesTo(act);
}

/**
 * What of a play lands as he does: the first of it where the card takes him to a thing, else his own first blow.
 * Regression (2026-12-23): Surprise! on an Researcher that rolled what was spare on to the next was a volley, and he
 * went to it and scared it without a sound.
 */
const hisOf = (play: Block<BeastEvent>, groups: readonly Group[], at: At): Group | undefined => (goesOut(play, at) ? groups[0] : groups.find((g) => g.kind === "blow"));

/** The thing he stands at as a play's volley leaves his mouth: the last his own blow landed on, or the one he went to; null at his place, or in no play of his. */
function criesAt(play: Block<BeastEvent> | null, groups: readonly Group[], at: At): number | null {
  if (play === null || play.block !== "play") return null;
  return !goesOut(play, at) ? null : (groups.findLast((g) => g.kind === "blow")?.landings.at(-1)?.uid ?? aimOf(play, at));
}

/**
 * How a volley comes to each of `row`, left to right, cried out at `from`: the near ones first, 40 to 80 ms a place (the coordinator, 2026-12-22),
 * the last before the volley is over, and each thrown away from it.
 */
export function carries(row: readonly number[], from: number | null): readonly Heard[] {
  const his = Math.max(0, row.indexOf(from ?? -1));
  const near = row.map((_, i) => i).sort((a, b) => Math.abs(a - his) - Math.abs(b - his) || a - b);
  const place = Math.min(70, HOLD.volley / Math.max(1, row.length - 1));
  return row.map((_, i) => ({ after: Math.round(near.indexOf(i) * place), toward: i < his ? -1 : 1 }));
}

/** Whether a panic is the noise's after his own blow, on a thing that blow had already sent past its nerve: seen, and not heard a second time. */
function echoes(cue: EventCue, at: At): boolean {
  const block = frightBlock(cue.within);
  if (block?.block !== "play" || !isPanic(cue.event)) return false;
  const uid = foeOf(cue.event), groups = groupsOf(block, flat(block), at);
  const k = groups.findIndex((x) => x.landings.some((l) => l.events.includes(cue.event)));
  return k > 0 && groups[k]!.kind !== "blow" && groups.slice(0, k).some((x) => x === hisOf(block, groups, at) && x.landings.some((l) => l.uid === uid && l.panic > 0));
}

/** The horn a play has in place of his own (audio/cues.ts `CARD_HORN`), where it has one. */
function hornOf(block: Block<BeastEvent> | null, at: At): (typeof CARD_HORN)[string] | undefined {
  return block?.block === "play" ? CARD_HORN[faceOf(block, at)?.card ?? ""] : undefined;
}

/** A landing's cue: a blow's hit; a volley's first landing carries every pop of it, the rest none (they fold with it). A chair in it rolls what is spare on to the next. */
function frightBeats(cue: EventCue, at: At): readonly Beat[] {
  const block = frightBlock(cue.within);
  const groups = groupsOf(block, block === null ? [cue.event] : flat(block), at);
  const g = groups.find((x) => x.landings.some((l) => l.events.includes(cue.event)));
  if (g === undefined) return [];
  const head = g.landings[0]!;
  if (head.events[0] !== cue.event) return [];
  const first = (uid: number): boolean => groups.find((x) => x.landings.some((l) => l.uid === uid)) === g;
  const rolls = rollsIn(cue).filter((s) => g.landings.some((l) => l.uid === s.foe) && first(s.foe)).flatMap((s) => ruleBeats(s, [], at));
  const heard = g.kind === "blow" || at.level === "off" ? [] : carries(g.landings.map((l) => l.uid), criesAt(block, groups, at));
  const his = block?.block === "play" && g === hisOf(block, groups, at);
  // The hardest of a volley lands as a blow does, and so does the first of his own; the rest beside it stay plain. A shout
  // that took 20 was drawn and heard as one that took 3 (2026-12-23).
  const most = Math.max(...g.landings.map((l) => l.amount));
  const hardest = his ? 0 : most > PLAIN ? g.landings.findIndex((l) => l.amount === most) : -1;
  const pops = [...g.landings.flatMap((l, i) => (g.kind === "blow" ? popOf(l, at, steppedFor(block, l.uid), null, blowForce(l.amount)) : popOf(l, at, null, heard[i], i === hardest ? blowForce(l.amount) : 0))), ...rolls];
  const force = blowForce(his ? head.amount : most);
  // He sounds his horn in its face, not as he sets out for it, the lower the bigger the scare (2026-12-23).
  // The noise after his own blow is seen on each and not heard as a second one (2026-12-23), but where it is the harder.
  const after = g.kind !== "blow" && !his && most <= PLAIN && block?.block === "play" && hisOf(block, groups, at) !== undefined;
  const own = his ? hornOf(block, at) : undefined;
  const horn: readonly Beat[] = !his ? [] : [{ beat: "sound", ...(own?.horn ?? { sound: "beast.honk", rate: 1.12 - 0.27 * force }) }];
  const honks: readonly Beat[] = [...(after ? [] : lands("fright.land", force, isFright(cue.event), own?.then)), ...horn];
  return g.kind === "blow" ? [...pops, ...honks] : [hold(HOLD.volley, at, Math.max(...g.landings.map((l) => l.amount))), ...pops, ...honks];
}

// ---- doors and bursts (2.5, 2.6) -----------------------------------------------------------------------------------

/**
 * Where the caged events of the door that `list[i]` is told by begin, or null for an event of none. A door's telling
 * (rules.ts `door`) is its `shut` or `locked`, then the bars its cell takes and those Scaffolding puts up, then each
 * thing it caught. Regression (2026-12-22): the bars the cell takes stood between the door and what it caught, so no cell
 * was read as one: the things behind a door went down one after another, 400 ms apart, and the fight's last cell was not
 * held.
 */
function caughtFrom(list: readonly BeastEvent[], i: number): number | null {
  let k = i;
  while (k > 0 && list[k]!.e === "defeated") k--;
  while (k > 0 && isCage(list[k]!, "taken", "barsUp")) k--;
  if (!isCage(list[k]!, "shut", "locked")) return null;
  do k++; while (k < list.length && isCage(list[k]!, "taken", "barsUp"));
  return k;
}

/**
 * A cell's caged `defeated` events: where a cue's event is one of them, the uids of all of them, whether it is the
 * first, and whether the door locked by itself; null for any other event.
 */
function cellOf(cue: EventCue): { readonly caught: readonly number[]; readonly first: boolean; readonly locked: boolean } | null {
  const { list, i } = placeOf(cue);
  const own = list[i];
  // One that runs off right after a cell shut is none of its things: it was told as one, so not at all.
  const head = own?.e === "defeated" && own.caged === true ? caughtFrom(list, i) : null;
  if (head === null || i < head) return null;
  const locked = isCage(list.slice(0, head).findLast((e) => isCage(e, "shut", "locked"))!, "locked");
  return { caught: caughtOn(list, head), first: head === i, locked };
}
/** Who goes down in the cell that begins at `head` of a block's events. */
function caughtOn(list: readonly BeastEvent[], head: number): readonly number[] {
  const caught: number[] = [];
  for (const e of list.slice(head)) {
    if (e.e !== "defeated" || e.caged !== true) break;
    caught.push(e.enemy as number);
  }
  return caught;
}

/** The bars a door's own telling moves drop as its cell does: they hold nothing before it (2026-12-22). */
const barsOf = (ms: number) => (e: Mech, cue: EventCue, at: At): readonly Beat[] => {
  const { list, i } = placeOf(cue);
  return at.level !== "off" && list[caughtFrom(list, i) ?? list.length]?.e === "defeated" ? [] : numberHold(ms)(e, cue, at);
};

/**
 * A cell, on its first caged event, so it lands after the door's own moment (his slam, the lock): everything behind the
 * door takes its defeat pose at once and stays (packet 9); the fight's last cell holds a moment before the page cuts.
 */
/** From the slam that shuts SCP-3125's part in to the door Ruth comes in by, in ms at Normal: all it took is back in his pile (signs.tsx `ComesBack`), and a breath. */
const BREATH = 2100;
function cellBeats(caught: readonly number[], at: At, locked: boolean, last: LastDoor | null): readonly Beat[] {
  // The fuller the cage, the more of the stage goes with the slam (skin/foe-bodies.ts `slamOf`), and the more of it is
  // heard. A Hundred Days' padlock has its own sound.
  const ends = at.obs !== null && at.obs.screen.view !== "encounter";
  const forGood = risenIn(caught, at);
  const force = forGood === null ? slamFor(last, caught.length) : 1;
  // What an act's boss is made of goes down with him, as he does (2026-12-24, as asked): once, however many of them there are.
  const own = caught.map((uid) => BOSS_FALLS[standing(uid, at)?.def?.id ?? ""]).find((x) => x !== undefined) ?? [];
  const when = { down: GOES_DOWN, ...offAir(at.level === "off" ? readMs(caught.length) : LAST_DOOR.boss.still) };
  const door = forGood !== null ? [...HIS_SLAM, ...HIS_FALLS[forGood]] : last === "boss" ? BOSS_SLAM : locked ? [] : slam(force);
  const heard = [...door, ...own.map(({ sound, as }) => ({ sound, after: when[as] }))].map((s): Beat => ({ beat: "sound", ...s }));
  const falls = caught.map((uid, i): Beat => ({ beat: "defeat", who: thingFigure(uid), how: "fall", weight: weightOf(thingFigure(uid), at), ...(i === 0 && force > 0 ? { force } : {}) }));
  // Held at every motion level, the heads it holds its number: at off a hold with no number holds nothing, and the page
  // cut to the reward as the door shut. Regression (G2 r1 p1, the first-timer, 2026-12-17): the Tenant's cell stood 250
  // to 500 ms before the reward page.
  // SCP-3125's part: its field bursts over the shut door (skin/field.tsx), and for a breath nothing is heard and nobody comes in.
  if (caught.some((uid) => standing(uid, at)?.def?.id === BOSSES_LATER.enemies.scp3125)) return [...falls, ...heard.map((b) => (b.beat === "sound" ? { ...b, dip: 30, alone: BREATH } : b)), ...([0, 90, 180] as const).map((later): Beat => ({ beat: "sound", sound: "card.discard", after: COMES_BACK.at + COMES_BACK.ms - 90 + later })), hold(BREATH, at)];
  // Shut in for good: nothing moves, and only then whoever is loose runs (unlocks.ts).
  if (forGood !== null) return [...falls, ...heard, hold(HIS_STILL, at)];
  // Every door opens for the Doorman: his cell stands long enough to be believed, then he is heard to knock in it.
  const his = at.level !== "off" && caught.some((uid) => standing(uid, at)?.def?.id === BOSSES_LATER.enemies.doorman);
  const knocks = his ? [hold(STANDS_SHUT, at), ...KNOCKS_AT.map((after, i): Beat => ({ beat: "sound", sound: "gate.knocks", after, rate: 1 - 0.06 * i }))] : [];
  return [...falls, ...heard, ...knocks, ...(ends && falls.length > 0 ? [hold(last === null ? HOLD.lastCell : LAST_DOOR[last].still, at, caught.length)] : [])];
}

/** By which way the Doorman's second form is among those a door shuts in, or null: he does not come out again. */
function risenIn(uids: readonly number[], at: At): GateWay | null {
  const def = uids.map((uid) => standing(uid, at)?.def?.id as string | undefined).find((id) => id !== undefined && isRisen(id));
  return GATE_WAYS.find((way) => RISEN[way] === def) ?? null;
}

/** Whether the door this event tells of shuts the Doorman in for good. */
function takesHim(cue: EventCue, at: At): boolean {
  const { list, i } = placeOf(cue);
  return risenIn(caughtOn(list, caughtFrom(list, i) ?? list.length), at) !== null;
}

/** Which kind of last door wins the fight in this step (last-door.ts); null where the step does not win one, and at the front gate. */
function lastFor(at: At): LastDoor | null {
  const now = at.obs?.screen;
  return now === undefined || now.view === "encounter" || (now.view === "over" && now.result === "lost") ? null : lastDoor(at.before);
}
/** Whether nothing `is` true of comes after a cue in what the press set off. */
function noneLater(cue: EventCue, is: (e: BeastEvent) => boolean): boolean {
  const all = cue.within[0] === undefined ? [] : flat(cue.within[0]);
  return !all.slice(all.indexOf(cue.event) + 1).some(is);
}
/**
 * Whether a won fight's end is the run's (2026-12-23, asked for so): what ended it is seen, then it is quiet, and then the
 * ending comes with its own sound. No page pays for that fight, so no till and no coin is heard, and no win before the run's.
 */
const wonRun = (cue: EventCue): boolean => cue.within.some((b) => b.block === "encounterEnd" && flat(b).some((e) => e.e === "runEnded" && e.result === "won"));
/** What is said as the last door shuts waits to be read, and a press goes on (room-says.tsx). */
const saidOnTop = (at: At): readonly Beat[] => ((ms) => (ms === 0 ? [] : [{ beat: "hold", ms, press: "over" } as const]))(wonTalk(at.before ?? null));
/** The fight is won, and the stillness after its last door over: he turns to the lens and does what the fight gave him to do, and the win is heard with it (last-door.ts `wonAct`). */
function wonBeats(at: At): readonly Beat[] {
  const now = at.obs?.screen, last = lastFor(at);
  // Lost: he lies where he fell. In a room whose winning has words of its own he got up, laughed and said them (found by filming how a lost run ends, 2026-12-27).
  if (now?.view === "over" && now.result === "lost") return [];
  if (last === null) return saidOnTop(at);
  if (at.level === "off") return [{ beat: "sound", sound: "fight.won" }, hold(0, at), ...saidOnTop(at)];
  const act = wonAct(last, at.obs), own = WON_SOUND[act];
  return [{ beat: "pose", who: HERO, pose: WON[act], as: "play", ms: THUMB_MS }, { beat: "sound", sound: "fight.won", after: THUMB_AT }, ...(own === null ? [] : [{ beat: "sound", ...own } as const]), hold(LAST_DOOR[last].won, at), ...saidOnTop(at)];
}

const healOf = (e: BeastEvent): e is Of<"hp"> & { readonly unit: OnThing } => e.e === "hp" && e.cause === "heal" && e.delta > 0 && e.unit.unit === "enemy";
const corneredOf = (e: BeastEvent): e is Of<"status"> & { readonly unit: OnThing } => e.e === "status" && e.status === CORNERED && e.unit.unit === "enemy";

/**
 * A burst's own events just before it in its block (rules.ts `burst`), nearest last: for each thing let out, its nerve
 * given back and then its Cornered. A Cornered with no nerve given back just before
 * it is the end of the turn's rule for a thing left loose, not the burst's.
 */
function burstParts(list: readonly BeastEvent[], burstAt: number): readonly BeastEvent[] {
  const about = (e: BeastEvent | undefined): number | null => (e !== undefined && isCage(e) && !isCage(e, "burst") ? foeOf(e) : null);
  let j = burstAt;
  while (j > 0) {
    // What else is told of a thing as it is let out comes after its Cornered. Regression (the last fight, filmed whole,
    // 2026-12-23): Creeped Out, which halves there, ended the look back, so what five got back was told before the cage opened.
    const uid = about(list[j - 1]);
    let k = j;
    while (uid !== null && about(list[k - 1]) === uid) k--;
    const e = list[k - 1], prev = list[k - 2];
    if (e === undefined) break;
    if (uid === null && healOf(e)) j--;
    else if (corneredOf(e) && (uid === null || e.unit.uid === uid) && prev !== undefined && healOf(prev) && prev.unit.uid === e.unit.uid) j = k - 2;
    else break;
  }
  return list.slice(j, burstAt).filter((e) => healOf(e) || corneredOf(e));
}

/** Whether a cue's event is a burst's own, shown on the burst's cue so the stamp lands as the thing comes out. */
function partOfBurst(cue: EventCue): boolean {
  const { list, i } = placeOf(cue);
  const burst = list.findIndex((e, k) => k > i && isCage(e, "burst"));
  return burst > i && burstParts(list, burst).includes(cue.event);
}

/** Whether the step has ended an act, or begun the next, before what this cue tells. */
const upAnAct = (cue: EventCue, by: "actEnded" | "actStarted"): boolean => earlier(cue).some((x) => x.e === by);
/** In place of a sound an event has of its own where nothing of it is seen: as low as the still room of the close (audio.ts `hush`). */
const UNHEARD: Beat = { beat: "sound", sound: "status.counted", gain: -80, instead: true };
/**
 * What only makes a thing hit harder, as the script's last turn opens: nothing in the room hits any more, and the close is next.
 * Regression (the last fight, filmed whole, 2026-12-23): seven such stamps ran over the limbs between the last blow and the close.
 */
function forNothing(e: Of<"status">, cue: EventCue): boolean {
  const { list, i } = placeOf(cue);
  return (e.status === COUNTED || e.status === CORNERED) && list.slice(i + 1).some((x) => isCage(x, "script") && x.n === CLOSES_ON);
}

/**
 * A burst: everything in the cage comes out at once in its attack pose (LN28), with its Cornered stamp and the nerve it
 * got back. Who was in it: those in it at the burst, and those its parts name.
 */
function burstBeats(cue: EventCue, at: At): readonly Beat[] {
  const { list, i } = placeOf(cue);
  const parts = burstParts(list, i);
  const out = insideAt(cue, at);
  for (const e of parts) out.add((e as Of<"hp"> & { readonly unit: OnThing }).unit.uid);
  const beats: Beat[] = [hold(HOLD.door, at)];
  for (const uid of out) {
    const who = thingFigure(uid);
    beats.push({ beat: "pose", who, ...(at.level === "off" ? { pose: "attack" } : { pose: BURSTS, as: "attack", ms: BURSTS_MS }) });
    for (const e of parts) {
      if (corneredOf(e) && e.unit.uid === uid && e.delta > 0) beats.push({ beat: "status", who, glyph: glyphOfStatus(e.status), delta: e.delta });
      if (healOf(e) && e.unit.uid === uid) beats.push({ beat: "heal", who, amount: e.delta });
    }
  }
  return beats;
}

// ---- the cage's events (types.ts `CageEvent`, 13.1) ----------------------------------------------------------------

/** A number of the cage's: a moment for the page to show it; a change of nothing holds nothing. */
const numberHold = (ms: number) => (e: Mech, _cue: EventCue, at: At): readonly Beat[] => (e.n === 0 ? [] : [hold(ms, at, e.n)]);

/** A door in the Doorman's coat, open or reached through (mechanics/cage/ring.ts): its stamp on him. */
const inCoat = (e: Mech, _cue: EventCue, at: At): readonly Beat[] => {
  const foe = foeOf(e);
  return foe === null ? [] : stampOn(thingFigure(foe), MARK_GLYPH.keys, at);
};

/**
 * What each of the cage's public events shows. Every event the module tells is named, so an event it adds is a type
 * error here until the screen says what it means.
 */
const CAGE_BEATS: { readonly [K in CageEvent]: (e: Mech, cue: EventCue, at: At) => readonly Beat[] } = {
  // Its pop is the landing's (`frightBeats`), with a `panic` stamp.
  panicked: (_e, cue, at) => {
    const horn = hornOf(frightBlock(cue.within), at);
    return [...(echoes(cue, at) ? [] : [{ beat: "sound", sound: "fright.panic", ...(horn === undefined ? {} : { after: horn.then }) } as const]), ...frightBeats(cue, at)];
  },
  // After the card's beats: its flight and the stamp; the next scene lays it in the cage (the stage takes it there), and
  // he runs home behind the first of them. One that runs in with no panic wears the exact break's mark, the one its
  // forecast showed (2026-12-22).
  ran: (e, cue, at) => {
    const foe = foeOf(e);
    if (foe === null) return [];
    const before = earlier(cue);
    const chase = at.level !== "off" && !isInside(at) && !before.some((x) => isCage(x, "ran")) ? [{ beat: "pose", who: HERO, pose: CHASE, as: "play", ms: CHASE_MS, at: [thingFigure(foe)] } as const] : [];
    const panicked = before.some((x) => isCage(x, "panicked") && foeOf(x) === foe);
    // SCP-173 is in there after a blink of the lamps (his-lights.tsx), and only its scrape is heard.
    if (at.level !== "off" && keyOf(standing(foe, at)?.def?.id ?? "") === "scp_173") return [...chase, { beat: "sound", sound: "comes.stone", instead: true }, ...stampOn(thingFigure(foe), panicked ? "runs" : "into", at)];
    // One that pops as it breaks does it here, scream and all, and is off with what is left of it. Regression (filmed, 2026-12-24): the scream was heard 0.9 s
    // after the scare, over a whole animal that was already on its way.
    if (at.level !== "off" && popsNext(foe, cue)) return [...chase, { beat: "pose", who: thingFigure(foe), pose: "pops", as: "hit", ms: FLEES_MS }, { beat: "sound", sound: "fry.scream" }, ...stampOn(thingFigure(foe), panicked ? "runs" : "into", at)];
    // A ball that strikes wears no mark: the pins are told right behind it, before it is on the first of them.
    const { list, i } = placeOf(cue), strikes = at.level !== "off" && list.slice(i + 1).some((x) => { const s = signIn(x); return s?.kind === "topples" && s.foe === foe; });
    return [...chase, { beat: "pose", who: thingFigure(foe), ...(at.level === "off" ? { pose: "hit" } : { pose: FLEES, as: "hit", ms: FLEES_MS }) }, ...(strikes ? [] : stampOn(thingFigure(foe), panicked ? "runs" : "into", at))];
  },
  // What a thing does by a rule of its own (mechanics/cage/foes): the mark it wore before it, stamped on what it touches.
  sign: (e, cue, at) => {
    const sign = signIn(e);
    if (sign === null) return [];
    // One whose Fright rolled off it rolled as it was hit (`frightBeats`).
    if (sign.kind === "rolls" && rolledAsHit(cue, sign.foe)) return [];
    // The pins go over as they leave the fight (`goesOver`), and wear no mark for it: the first one's sign is heard for all of them.
    if (sign.kind === "topples" && at.level !== "off") {
      const { list, i } = placeOf(cue), all = list.flatMap((x) => signIn(x) ?? []).flatMap((s) => (s.kind === "topples" && s.foe === sign.foe && "thing" in s.on ? [s.on.thing] : []));
      return list.slice(0, i).some((x) => signIn(x)?.kind === "topples") ? [UNHEARD] : crashes(all, sign.foe, at);
    }
    // The coins say it (coins.tsx): his counter counts as they are home.
    if (sign.kind === "eatsMoney" || sign.kind === "coughsUp") return [...ruleBeats(sign, [], at), hold(at.level !== "off" && sign.kind === "coughsUp" ? COINS_HOME : HOLD.foe, at)];
    // What it does to him it does to everybody in the same moment (`hit`), with one flash and one bang.
    if (sign.kind === "explodes" && at.level !== "off") return [...ruleBeats(sign, [], at).map((b): Beat => (b.beat === "pose" ? { ...b, quick: true } : b)), UNHEARD];
    // It has popped as it broke (`ran`): its scream lands on the others now.
    if (sign.kind === "pops" && at.level !== "off") return [hold(HOLD.pops, at), UNHEARD];
    // The first gull was at it already as the next one came out of it (`arrived`).
    if (sign.kind === "brings") return [hold(HOLD.foe, at), ...stampOn(thingFigure("thing" in sign.on ? sign.on.thing : sign.foe), SIGN_GLYPH[sign.kind], at)];
    // SCP-173 comes to him in the dark, and only its scrape is heard (2026-12-25); no mark is stamped on it, for nobody sees it.
    if (sign.kind === "snaps") return [...ruleBeats(sign, [], at), { beat: "sound", sound: "comes.stone", instead: true }, hold(SNAPS.hit, at)];
    const act = ruleBeats(sign, "cell" in sign.on ? letOut(cue) : "bars" in sign.on ? justIn(cue) : [], at);
    const own = WINDS_SOUND[(standing(sign.foe, at)?.def?.id ?? "") as string];
    const heard: readonly Beat[] = sign.kind === "givesBack" && isInWall(sign.foe, at) ? [{ beat: "sound", sound: "rot.gives", instead: true }] : sign.kind === "feeds" ? [{ beat: "sound", ...FURNACE.burns, instead: true }] : sign.kind === "strikes" ? [{ beat: "sound", ...FOLLOWS_STRIKES, instead: true }] : sign.kind === "breaksIn" ? [{ beat: "sound", ...BREAKS_IN, instead: true }] : sign.kind === "winds" && own !== undefined ? [{ beat: "sound", ...own, instead: true }] : [];
    // The lock is on its way before it lands: the hit it is told with waits for it.
    if (sign.kind === "throws") return [...act, ...LOCK_THROWN.map((x): Beat => ({ beat: "sound", ...x, instead: true })), hold(THROW.lands, at)];
    // SCP-3199's egg is there to be seen, and so is what comes out of it.
    if (sign.kind === "lays" || sign.kind === "hatches") return [...act, ...EGG[sign.kind].map((x): Beat => ({ beat: "sound", ...x, instead: true })), hold(HOLD.foe, at)];
    return [...act, ...heard, hold(HOLD.foe, at), ...stampOn(thingFigure("thing" in sign.on ? sign.on.thing : sign.foe), SIGN_GLYPH[sign.kind], at)];
  },
  // He leans on the door himself: a hit on him for its price, which Block does not stop (2.6). The door shuts after it.
  held: (e) => (e.n > 0 ? [{ beat: "hit", who: HERO, amount: e.n, blocked: false, by: null, force: blowForce(e.n) }, ...lands("hit.beast", blowForce(e.n), false)] : []),
  // He slams the door, by the card that does it or by his own act; the cell sits down in its cages on the caged events
  // after it (`cellBeats`), as the door lands.
  shut: (_e, cue, at) => (cue.within.some((b) => b.block === "play") || at.level === "off" ? [] : [{ beat: "pose", who: HERO, pose: (lastFor(at) !== null && noneLater(cue, (x) => isCage(x, "shut"))) || takesHim(cue, at) ? DOOR_WINS : DOOR, as: "attack", ms: ACT_MS }, { beat: "sound", sound: "beast.leaps" }, hold(ACT_LEAD, at)]),
  // A Hundred Days shuts its one by itself: a beat, then its cell on the caged event after.
  locked: (_e, _cue, at) => [hold(HOLD.door, at)],
  burst: (_e, cue, at) => burstBeats(cue, at),
  // Everything in the cage calms, back to its nerve or halfway there (Duck), or the one thing it names (There, There):
  // its stamp on each, and a moment for the plate's push to fall.
  calmed: (e, cue, at) => {
    const foe = foeOf(e);
    return e.n === 0 ? [] : [hold(HOLD.power, at, e.n), ...(foe === null ? [...insideAt(cue, at)] : [foe]).flatMap((uid) => stampOn(thingFigure(uid), "calm", at))];
  },
  // A hider found: its Hiding chip goes and its intent shows.
  found: (_e, _cue, at) => [hold(HOLD.power, at)],
  prized: (e, _cue, at) => {
    const foe = foeOf(e);
    return foe === null ? [] : stampOn(thingFigure(foe), MARK_GLYPH.prize, at);
  },
  // SCP-035 falls off whoever ran in, and its move goes with it.
  fell: (e, _cue, at) => {
    const foe = foeOf(e);
    return foe === null ? [] : stampOn(thingFigure(foe), "lost", at);
  },
  // SCP-096's look is on its body and its sign (skin/foe-acts.ts `seen`), so its own holds a moment.
  faced: (_e, cue, at) => [hold(inHits(cue, HOLD.power), at)],
  // A4 r3 (the act-three author; mechanics/cage/gate.ts): the Doorman stands in his open cell by then (`arrived`), and
  // changes there; the script's scenes hold until they are read; its limbs' fading, a beat.
  unlocked: (e, cue, at) => {
    const he = foeOf(e);
    if (at.level === "off" || he === null) return [];
    const came = earlier(cue).flatMap((x) => (x.e === "arrived" ? [x.def as string] : [])), withFire = came.includes(RISEN.fire);
    return [{ beat: "pose", who: thingFigure(he), pose: UNLOCKS, as: "attack", ms: CHANGES }, ...(withFire ? [{ beat: "sound", ...FURNACE.opens, after: CHANGES + FURNACE_OPENS.after } as const] : []), ...(came.some(staysIn) ? [{ beat: "sound", sound: "cage.rattle", after: CHANGES + CHAINED_COMES.after } as const] : []), hold(CHANGES, at)];
  },
  script: (e, cue, at) => scriptBeats(e.n, saidBefore(cue, "script"), at.level === "off"),
  derealized: (_e, _cue, at) => [hold(GOING.first, at)],
  // SCP-3125's second fight (2026-12-25; mechanics/cage/gate.ts, beast-mode.ts): its field takes more, and he has Beast Mode:
  // the camera goes to each as the fight opens (last-opens.ts), and a press goes on from it; the cards drawn in place of those
  // taken fly by themselves; and one that got out of a burst wears the mark of a move lost.
  fieldUp: (_e, _cue, at) => opensBeats("field", at),
  beastMode: (_e, _cue, at) => opensBeats("beast", at),
  fieldGone: () => [],
  replaced: () => [],
  stunned: (e, _cue, at) => {
    const foe = foeOf(e);
    return foe === null ? [] : stampOn(thingFigure(foe), "lost", at);
  },
  // A boss's name has gone dark over the door (2026-12-28; mechanics/cage/off-air.ts): nothing else for one beat, while the sign goes (name-sign.tsx).
  offAir: (e, _cue, at) => {
    const foe = foeOf(e);
    return [{ beat: "sound", sound: "crowd.wild", ...(at.level === "off" ? {} : { after: NAME_GOES - 200 }) }, hold(NAME_GOES, at), ...(foe === null ? [] : stampOn(thingFigure(foe), "lost", at))];
  },
  ruthComes: () => [],
  // She goes to the computer and sits down, and it wakes under her hands (skin/room-acts.ts `RUTH`); a press has her there.
  terminalWakes: (_e, _cue, at) => (at.level === "off" ? [{ beat: "sound", sound: "screen.wakes" }, hold(HOLD.power, at)] : [
    { beat: "pose", who: RUTH_FIGURE, pose: "sitsDown", as: "attack", ms: RUTH.sitting },
    { beat: "sound", sound: "ruth.sits" },
    { beat: "sound", sound: "screen.wakes", after: RUTH.wakes },
    { beat: "hold", ms: RUTH.wakes + 900, press: "over" },
  ]),
  // The Hard tuning (2026-12-22): the Doorman's door swings back on him, a stamp. Its Fright pops as it lands, as what a
  // cell gives him does. The doors in his coat, as one opens and as he reaches through one, each a stamp.
  swung: (e, _cue, at) => {
    const foe = foeOf(e);
    return foe === null ? [] : stampOn(thingFigure(foe), "swing", at);
  },
  keyHung: inCoat,
  keyTurned: inCoat,
  allOne: () => [],
  // The deals' (cage/deals.ts): the cards' own flights show a hand that comes back; a card gone for good holds a moment, and so does the push of the ones a card has woken.
  back: () => [],
  gone: (_e, _cue, at) => [hold(HOLD.power, at)],
  woken: numberHold(HOLD.cage),
  // It stays there as the door has shut, and its video says so with it (video-corner.tsx).
  sitsDown: (e, _cue, at) => {
    const foe = foeOf(e);
    return [...(foe === null ? [] : stampOn(thingFigure(foe), MARK_GLYPH.sits, at)), hold(HOLD.stays, at)];
  },
  sitsOut: (_e, _cue, at) => [hold(HOLD.power, at)],
  worksTwice: () => [],
  passedOver: () => [],
  awaits: (_e, _cue, at) => [hold(HOLD.power, at)],
  // Core's `arrived` brings the figure in; the cage's is its word for it.
  arrived: () => [],
  // A move that cuts the bars: its act's attack is set on the act's start, and the bars it took hold a moment.
  cut: numberHold(HOLD.cage),
  barsUp: barsOf(HOLD.cage),
  barsDown: numberHold(HOLD.cage),
  hypeUp: (e, cue, at) => numberHold(inHits(cue, HOLD.cage))(e, cue, at),
  hypeSpent: numberHold(HOLD.cage),
  power: (e, _cue, at) => [hold(HOLD.power, at, e.n === 0 ? null : e.n)],
  megaphone: (_e, _cue, at) => [hold(HOLD.power, at)],
  louder: (_e, _cue, at) => [hold(HOLD.power, at)],
  // The events T5 r5 to r9 added (types.ts `CageEvent`). The Counting Man's count is the chassis's status event alone
  // now, stamped under its glyph (`glyphOfStatus`); the cage tells no `counted`.
  // A door's cell takes its bars, and a thing getting out breaks bars with its hit (A4 r3; LN704): a moment for the
  // plate's bars to fall.
  taken: barsOf(HOLD.cage),
  breaks: numberHold(HOLD.cage),
  // A4 r3 (cage/field.ts): the antimemetic field takes a card from his hand; the card's flight to the discard pile is
  // core's move, and this holds a moment for it.
  field: (_e, _cue, at) => [hold(HOLD.power, at)],
  // Hype a trophy or a power gave, each named where it pays: a moment for the count to climb, as `hypeUp`.
  tinHype: numberHold(HOLD.cage),
  ringHype: numberHold(HOLD.cage),
  pleaserHype: numberHold(HOLD.cage),
  wildHype: numberHold(HOLD.cage),
  // Each of these names the trophy or card behind a number another event shows (the card's Loud as it lands, the card
  // drawn, the Fright on its thing, the door's price, the fight's pay), or says why a card's word did nothing: the page
  // shows the number where it changes, so they hold nothing of their own.
  // A room's bonus paid (A4 r1, the fixer, 2026-12-19): a moment for the crowd; its health or prize money shows where it lands.
  step: (_e, _cue, at) => [hold(HOLD.power, at)],
  confetti: () => [],
  bullhorn: () => [],
  indoor: () => [],
  popper: () => [],
  earplugs: () => [],
  megaphoneHit: () => [],
  spareKey: () => [],
  // The till, once the win is heard (`PAYS`).
  paid: (_e, cue) => (wonRun(cue) ? [] : [{ beat: "sound", sound: "cash.register", after: PAYS.till }]),
  paidRungs: (_e, cue) => (wonRun(cue) ? [] : [{ beat: "sound", sound: "cash.register", after: PAYS.till }]),
  idle: () => [],
};

/** FREE PIZZA!'s box (skin/pizza_box.ts): when it is heard to land, and how long the first of them waits for its lid to be up, in ms. */
const PIZZA = { lands: 170, opens: 480 } as const;

/**
 * What a family's own event shows, where no other event shows it (2026-12-22; every other says its line alone). Take
 * Cover: the Block that stays, on his guard as his turn starts; where it grows, the Block after it shows it instead.
 */
const FAMILY_BEATS: Readonly<Record<string, (e: Mech, cue: EventCue, at: At) => readonly Beat[]>> = {
  "turn:kept": (e, cue) => {
    const { list, i } = placeOf(cue);
    return list[i + 1]?.e === "block" ? [] : [{ beat: "guard", who: HERO, amount: e.n }];
  },
  // Fire Drill: they all run out at once, and are seen out there before the first runs back in.
  "crowd:drill": (e, cue, at) => {
    const foe = foeOf(e), { list, i } = placeOf(cue), next = list[i + 1];
    if (foe === null || at.level === "off") return [];
    const last = next === undefined || next.e !== "mech" || next.ev !== e.ev;
    return [{ beat: "pose", who: thingFigure(foe), pose: FLEES, as: "hit", ms: FLEES_MS }, ...(last ? [hold(HOLD.foe, at)] : [])];
  },
  // FREE PIZZA! (2026-12-24): the box is on the floor, its lid up, before the first of them walks in.
  "crowd:letsIn": (_e, _cue, at) => [{ beat: "sound", sound: "vend.drops", ...(at.level === "off" ? {} : { after: PIZZA.lands }) }, hold(PIZZA.opens, at)],
};

/**
 * Cage Match (2026-12-22, the cards round): the two that push hardest go at each other where they stand in the cage, each
 * at its own weight and way of hitting, and each takes the other's blow, popped as the push it loses. The act tells a
 * fight as two events, a fighter each, the harder first (ops/build.ts `brawl`): they set out on the first, and both blows
 * land on the second. His Block, the weaker one's push, is the `block` event after them.
 */
function brawlBeats(e: Mech, cue: EventCue, at: At): readonly Beat[] {
  const { list, i } = placeOf(cue);
  const told = list.flatMap((x, k) => (isBrawl(x) ? [k] : []));
  const nth = told.indexOf(i);
  const lands = nth % 2 === 1;
  const other = list[told[lands ? nth - 1 : nth + 1] ?? -1];
  const pair = [foeOf(e), other === undefined ? null : foeOf(other as Mech)].flatMap((uid) => (uid === null ? [] : [uid]));
  if (pair.length < 2) return [];
  if (lands) return pair.map((uid): Beat => ({ beat: "hit", who: thingFigure(uid), amount: e.n, blocked: false, by: null }));
  return pair.map((uid, k): Beat => ({ beat: "attack", who: thingFigure(uid), at: [thingFigure(pair[1 - k]!)], hits: 1, swing: swingOf(uid, at), weight: weightOf(thingFigure(uid), at) }));
}
const isBrawl = (e: BeastEvent): boolean => e.e === "mech" && e.by === CAGE && e.ev === "build:brawl";

/** A pool family's events that say what a card did to one thing, as the mark that thing then wears. */
const FAMILY_STAMPS: Readonly<Partial<Record<string, GlyphName>>> = { "clean:stopped": MARK_GLYPH.stopped, "clean:halved": MARK_GLYPH.halved };

function cageBeats(e: Mech, cue: EventCue, at: At): readonly Beat[] {
  const mark = FAMILY_STAMPS[e.ev];
  const foe = foeOf(e);
  if (mark !== undefined && foe !== null) return stampOn(thingFigure(foe), mark, at);
  const of = (CAGE_BEATS as Readonly<Record<string, (e: Mech, cue: EventCue, at: At) => readonly Beat[]>>)[e.ev] ?? FAMILY_BEATS[e.ev];
  return of !== undefined ? of(e, cue, at) : isBrawl(e) ? brawlBeats(e, cue, at) : [];
}

// ---- the rest of the log -------------------------------------------------------------------------------------------

/** Where the chassis's zones are drawn (`ZONE` in shape.tsx). A card played leaves the hand into `resolving`: `played`. */
const ZONE_OF: Readonly<Partial<Record<Zone, string>>> = { hand: ZONE.hand, unseen: ZONE.draw, window: ZONE.draw, discard: ZONE.discard, exhausted: ZONE.exhausted, deck: ZONE.deck, resolving: ZONE.played };

/** The Grey Man in the room or the open cage as the step opens. */
const greyMan = (at: At): FigureId | null => {
  const him = enemiesIn(at.before).find((x) => x.enemy === GREY_MAN);
  return him === undefined ? null : thingFigure(him.uid as number);
};

/** Whether a thing is SCP-106, whose cards are in the hole in his chest (behind.tsx `Sunk`; 2026-12-23). */
const isInWall = (uid: number, at: At): boolean => at.before?.turn?.cage.things.find((x) => x.uid === uid)?.foe?.ask === "scp_106";

/** The cards in Wait For It's box lie in the chassis's exhausted zone (cage/box.ts): one put there with the box's word after it flies to the box, and only the box gives one back. */
function boxFlight(e: Of<"cardMoved">, cue: EventCue, at: At): { readonly from: string | undefined; readonly to: string | undefined } {
  const { list, i } = placeOf(cue);
  // One a thing takes or gives back is on that thing's line, whose number changes: it flies to no pile (2026-12-22).
  const beside = (step: 1 | -1): FoeSign | null => {
    let j = i + step;
    while (list[j]?.e === "cardMoved") j += step;
    return list[j] === undefined ? null : signIn(list[j]!);
  };
  // What a machine worked on comes out of its booth (signs.tsx `ComesOut`), wherever it goes.
  const by = beside(1);
  if (by !== null && isMade(by.kind)) return { from: undefined, to: undefined };
  // SCP-106's sinks into the hole in his chest, and comes out of it again.
  if (e.to === "exhausted" && by?.kind === "sinks") return { from: ZONE_OF[e.from], to: ZONE.wall };
  if (e.to === "exhausted" && by?.kind === "feeds") return { from: ZONE_OF[e.from], to: ZONE.furnace };
  const back = e.from === "exhausted" ? beside(-1) : null;
  if (back?.kind === "givesBack" && isInWall(back.foe, at)) return { from: ZONE.wall, to: ZONE_OF[e.to] };
  if ((e.to === "exhausted" && by?.kind === "takes") || back?.kind === "givesBack" || back?.kind === "drops") return { from: undefined, to: undefined };
  const next = list[i + 1];
  // One SCP-3125's field takes goes into it (skin/field.tsx), and one the Grey Man's takes into his palm (palm.tsx).
  if (next !== undefined && isCage(next, "field")) {
    if (at.before?.turn?.field?.by === null || enemiesIn(at.before).some((x) => x.enemy === BOSSES_LATER.enemies.scp3125)) return { from: ZONE_OF[e.from], to: ZONE.field };
    if (at.level !== "off" && greyMan(at) !== null) return { from: ZONE_OF[e.from], to: ZONE.palm };
  }
  const boxed = e.to === "exhausted" && next !== undefined && next.e === "mech" && next.by === CAGE && next.ev === "turn:boxed";
  // One taken back from among those used up comes from their pile (Lost Episodes), and from the box only what lay in it.
  const inBox = e.from === "exhausted" && at.before?.screen.view === "encounter" && (at.before.screen.standing ?? []).includes(e.card);
  return { from: inBox ? ZONE.box : ZONE_OF[e.from], to: boxed ? ZONE.box : ZONE_OF[e.to] };
}

function cardBeats(e: Of<"cardMoved">, cue: EventCue, at: At): readonly Beat[] {
  // A card leaves the hand as he sets out (`playBeats`).
  if (e.from === "hand" && e.to === "resolving") return [];
  // A card played stays out face up until the turn ends (2.2; core `playedStaysOut`): its move on into the discard pile
  // is the turn's end's (`turnEndBeats`). One used up flies on from `played` to `exhausted` now.
  if (e.from === "resolving" && e.to === "discard") return [];
  const { from, to } = boxFlight(e, cue, at);
  if (from === undefined || to === undefined || from === to) return [];
  // The lamps' hum drops out as he lifts his hand, and nothing is heard till the wipe: the field's own word, the next cue.
  if (to === ZONE.palm) {
    return [{ beat: "card", uid: e.card, from, to }, { beat: "pose", who: greyMan(at)!, pose: "palms", ms: ROOM_ACTS.palms.ms, quick: true, as: "attack" }, { beat: "sound", sound: "lamps.out", instead: true }, hold(PALM.wipes, at)];
  }
  // One he played that comes back to him is laid back in its place, and not drawn (Got Your Nose!, 2026-12-24). Those of
  // this turn lie face up beside the piles, and come from there (Just a Rehearsal).
  const lay = e.from === "discard" && e.to === "hand" && at.before?.turn?.played.includes(e.card as unknown as number) === true;
  if (lay || (e.from === "resolving" && e.to === "hand")) return [{ beat: "card", uid: e.card, from: lay ? ZONE.played : from, to }, { beat: "sound", sound: "card.back", gain: 4, instead: true }];
  // One that goes down with SCP-106 is not screwed up: it leaves the hand as any does, and the rot is heard to take it. So does one that burns, and the fire is heard.
  return [{ beat: "card", uid: e.card, from, to }, ...(to === ZONE.wall || to === ZONE.furnace ? [{ beat: "sound", sound: "card.discard", instead: true } as const] : [])];
}

/** As the turn ends, each card played (`CageTurn.played`, the step's first observation) flies from `played` to the discard pile, where it went; the last turn of a run ends on its ending, which no card crosses. */
function turnEndBeats(at: At): readonly Beat[] {
  if (at.obs?.screen.view === "over") return [];
  const before = at.before;
  const pile = before?.screen.view === "encounter" ? new Set(before.screen.discard.map((c) => c.uid as number)) : new Set<number>();
  // The one in a machine comes out of its right booth instead (signs.tsx `ComesOut`), whatever becomes of it.
  const inside = new Set((before?.turn?.signs ?? []).flatMap((s) => (isMade(s.kind) && "card" in s.on ? [s.on.card] : [])));
  return (before?.turn?.played ?? []).filter((uid) => pile.has(uid) && !inside.has(uid)).map((uid): Beat => ({ beat: "card", uid, from: ZONE.played, to: ZONE.discard }));
}

/**
 * The Grey Man's first blow of the fight, before he has counted any, from where he stands loose (2026-12-23, asked for so): no
 * walk and no rush. The lamps go out, one contact brings them back with his palm on the Beast's face, and then it lands
 * (his-lights.tsx). His Wipe It Clean lands in the dark, and no contact is heard. Null for any other blow.
 */
function inHisDark(uid: number, hits: number, at: At): readonly Beat[] | null {
  const him = enemiesIn(at.before).find((x) => (x.uid as number) === uid);
  if (at.level === "off" || hits !== 1 || him?.enemy !== GREY_MAN) return null;
  const wipes = him.intent?.name === WIPE_IT_CLEAN;
  if (!wipes && (him.statuses[COUNTED] ?? 0) > 0) return null;
  if (at.before?.turn?.cage.things.find((x) => x.uid === uid)?.inCage === true) return null;
  const who = thingFigure(uid), pose = wipes ? "wipesClean" : "laysHand";
  return [
    { beat: "pose", who, pose, ms: ROOM_ACTS[pose].ms, at: [HERO], quick: true, as: "attack" },
    // From where he stands: the stage gives a blow that is brought to the Beast the time of a walk.
    { beat: "attack", who, at: [HERO], hits, swing: "sweep", weight: weightOf(who, at) },
    { beat: "sound", sound: "lamps.out", instead: true },
    ...(wipes ? [] : [{ beat: "sound", sound: "lamps.contact", after: LAYS.on } as const]),
    hold(wipes ? WIPES.hit : LAYS.hit, at),
  ];
}

/** Whether it is SCP-939 and it moves now (2026-12-24): it comes for him over the cage, once for every Loud card (skin/foe-acts.ts `LEAPS`), and after a turn with none it goes over the room for him and finds nobody. */
function hunts(uid: number, at: At): boolean {
  const s = standing(uid, at);
  return at.level !== "off" && s !== null && s.move !== null && s.def?.id === "beast_scp_939";
}

/** Whether it is loose and loses this turn to the prize it holds: it looks into the box (2026-12-24; skin/foe-acts.ts `PEEKS`). */
const opensPrize = (uid: number, at: At): boolean => at.before?.turn?.cage.things.find((x) => x.uid === uid && !x.inCage)?.marks.some((x) => x.id === "prize") === true;

/** Whether it is SCP-682 and it grows back in place of its bite (2026-12-24; mechanics/cage/foes/scp_682.ts): it shakes off what is dead (skin/foe-acts.ts `REGROWS`), where only a number went down. */
function regrows(uid: number, at: At): boolean {
  const s = standing(uid, at);
  return at.level !== "off" && s?.def?.id === actThreeThingId("scp_682") && s.def.pattern.actions.find((a) => a.id === s.move)?.name === GROWS_BACK.move;
}

/** Whether it is SCP-2006 and it means it (2026-12-24): off comes the sheet, and he has time to see what was under it (skin/foe-acts.ts `BARES`). */
function bares(uid: number, at: At): boolean {
  const s = standing(uid, at);
  return at.level !== "off" && s?.def?.id === "beast_scp_2006" && s.def.pattern.actions.find((a) => a.id === s.move)?.name === "Drop the Sheet";
}

/** Whether it is SCP-096 and it only sobs (2026-12-25): it stays in its seat, and the sound of it is what hits (skin/foe-acts.ts `WEEPS`). */
function weeps(uid: number, at: At): boolean {
  const s = standing(uid, at);
  return s?.def?.id === "beast_scp_096" && s.def.pattern.actions.find((a) => a.id === s.move)?.name === "Sob";
}

/** Whether it is O5 and she brings the shutters down (2026-12-24): she stood at the switch for it (skin/foe-acts.ts `READY`). */
function pullsSwitch(uid: number, at: At): boolean {
  const s = standing(uid, at), move = s?.def?.pattern.actions.find((a) => a.id === s.move)?.name;
  return s?.def?.id === BOSSES_LATER.enemies.director && move !== undefined && readyFor("director", move) === "switches";
}

/** Who strikes him in a move of its own whatever its move is, there and home (2026-12-24; skin/foe-acts.ts). */
const OWN_BLOWS: Readonly<Record<string, string>> = { [BOSSES_LATER.enemies.scp3125]: GRASPS, [actOneThingId("scp_1048")]: STRUTS, [BOSSES_LATER.enemies.director]: COMMANDS, [BOSSES_LATER.enemies.doorman]: SLAMS, [RISEN.chains]: POURS, [RISEN.queue]: POURS, [actTwoThingId("scp_914")]: DRIVES };
/** The move a thing strikes him in, or null for a blow the stage walks it over with. */
const ownBlow = (uid: number, at: At): string | null => (at.level === "off" ? null : hunts(uid, at) ? LEAPS : bares(uid, at) ? BARES : weeps(uid, at) ? WEEPS : standing(uid, at)?.def?.id === actThreeThingId("scp_682") ? LUNGES : pullsSwitch(uid, at) ? COMMANDS_ALL : (OWN_BLOWS[(standing(uid, at)?.def?.id ?? "") as string] ?? null));

/** SCP-939 back on its feet after the last of its leaps, heard as it is seen to land (2026-12-24); not once that blow has ended the run. */
function leaptHome(cue: EventCue, at: At): readonly Beat[] {
  const uid = actsIn(cue, at), { list, i } = placeOf(cue);
  const more = list.slice(i + 1).some((e) => e.e === "hit" && e.attack && e.target.unit === "player");
  return uid === null || more || lastBlow(cue) || !hunts(uid, at) ? [] : [{ beat: "sound", sound: "hunts.lands", after: LEAPT_HOME }];
}

/**
 * The limbs of SCP-3125 that hit him in this enemies' turn, left to right, each with its blow and how often that
 * lands (twice where it breaks his Block, `BREAKS`); none in any other room, and with motion off.
 */
function pack(within: readonly Block<BeastEvent>[], at: At): readonly { readonly uid: number; readonly amount: number; readonly hits: number }[] {
  if (at.level === "off") return [];
  return (within.at(-1)?.children ?? []).flatMap((act) => {
    if (!isBlock(act) || act.block !== "enemyAct") return [];
    const uid = actorOf(act, within, at);
    const blow = flat(act).find((e) => e.e === "hit" && e.attack && e.target.unit === "player");
    return uid !== null && blow?.e === "hit" && standing(uid, at)?.def?.id === BOSSES_LATER.enemies.spider ? [{ uid, amount: blow.amount, hits: heldOf(blow) > 0 ? 2 : 1 }] : [];
  });
}

/** When the hand in that sound is on him, in ms. */
const LIMB_LANDS = 360;
/**
 * They come for him together (2026-12-24, asked for so: "a bit easy because they all politely waited their turn /
 * they should all attack at once"): all that are loose are drawn back and thrown out in the first one's act, and land on him one close
 * behind the other (skin/foe-acts.ts `POUNCES`). The last named strikes first (stage/beats.ts `Strikes`), so they are named
 * from the right.
 */
function pounces(uid: number, loose: ReturnType<typeof pack>, at: At): readonly Beat[] {
  if (loose[0]?.uid !== uid) return [];
  return [
    { beat: "turn", who: thingFigure(uid) },
    ...loose.toReversed().flatMap((x): readonly Beat[] => [
      { beat: "pose", who: thingFigure(x.uid), pose: POUNCES, at: [HERO], as: "attack" },
      // `there`: its leap is its whole way, and no step out is waited for. The turn goes on once the last of them has let go.
      { beat: "attack", who: thingFigure(x.uid), at: [HERO], hits: x.hits, swing: "blow", weight: weightOf(thingFigure(x.uid), at), raises: POUNCE.flies, there: true, ...(x === loose.at(-1) ? {} : { overlaps: true as const }) },
    ]),
    // Each is heard to come down on him as it does (audio/patches.ts "limb.strikes").
    ...loose.slice(0, TOGETHER.heard).map((_x, k): Beat => ({ beat: "sound", sound: "limb.strikes", lands: LIMB_LANDS - k * POUNCE.next, rate: 1 - 0.05 * k, instead: true, ...(k === 0 ? {} : { gain: -TOGETHER.softer }) })),
  ];
}

/** A thing's act: the light moves to it, and it attacks him as often as its act hits him; one that cuts the bars and lands no hit takes its attack pose. */
function actBeats(act: Block<BeastEvent>, within: readonly Block<BeastEvent>[], at: At): readonly Beat[] {
  const uid = actorOf(act, within, at);
  if (uid === null) return [];
  const who = thingFigure(uid);
  const loose = pack(within, at);
  if (loose.some((x) => x.uid === uid)) return pounces(uid, loose, at);
  const evs = flat(act);
  const blows = evs.filter((e) => e.e === "hit" && e.attack && e.target.unit === "player");
  // Of several, one that breaks his Block lands twice (`BREAKS`), so the last of them is still the thing's own.
  const hits = blows.length + (blows.length > 1 ? blows.filter((e) => e.e === "hit" && heldOf(e) > 0).length : 0);
  const turn: Beat = { beat: "turn", who };
  const his = inHisDark(uid, hits, at);
  if (his !== null) return [turn, ...his];
  // SCP-1471 is right behind him already: its blow at the turn's end is the one in the middle of it (2026-12-24).
  if (hits > 0 && standing(uid, at)?.def?.id === actTwoThingId("scp_1471")) return [turn, ...ruleBeats({ kind: "strikes", foe: uid, on: { thing: uid } }, [], at), { beat: "sound", ...FOLLOWS_STRIKES, instead: true }, hold(HOLD.foe, at)];
  // SCP-457 strikes for the Doorman: what comes over is his fire, as big as the blow (skin/fire-throw.ts), and both stay where they are.
  if (hits > 0 && standing(uid, at)?.def?.id === RISEN.fire) {
    const n = Math.max(...blows.map((e) => (e.e === "hit" ? e.amount + heldOf(e) : 0)));
    return [turn, { beat: "attack", who, at: [HERO], hits, swing: "sweep", weight: weightOf(who, at), sends: throwsFire(n) }, ...fireThrown(bigFire(n), evs.some((e) => signIn(e)?.kind === "feeds")).map((x): Beat => ({ beat: "sound", ...x, instead: true })), hold(FIRE_LEAD, at)];
  }
  if (hits > 0) {
    // One that reaches him from its place has no way to come that says so beforehand: it draws back for as long as he does.
    const swing = swingOf(uid, at), off = bares(uid, at), own = ownBlow(uid, at);
    const most = Math.max(...evs.map((e) => (e.e === "hit" && e.attack && e.target.unit === "player" ? e.amount : 0)));
    return [turn, ...(own === null ? [] : [{ beat: "pose", who, pose: own, at: [HERO], as: "attack" } as const]), { beat: "attack", who, at: [HERO], hits, swing, weight: weightOf(who, at), ...(off ? { raises: BARES_FOR } : {}), ...(evs.some((e) => signIn(e)?.kind === "explodes") ? { stays: true } : {}) }, ...(off ? [{ beat: "sound", sound: "sheet.off", instead: true } as const] : []), ...comesFor(uid, blowForce(most), at), ...(swing === "sweep" && at.level !== "off" ? [hold(ACT_LEAD, at)] : [])];
  }
  if (at.level !== "off" && opensPrize(uid, at)) return [turn, { beat: "pose", who, pose: PEEKS, ms: PEEKS_MS, quick: true, as: "play" }, { beat: "sound", sound: "prize.opens", instead: true }];
  if (hunts(uid, at)) return [turn, { beat: "pose", who, pose: SEARCHES, ms: SEARCHES_MS }, { beat: "sound", sound: "hunts.listens", instead: true }, hold(SEARCHES_MS * 0.7, at)];
  if (regrows(uid, at)) return [turn, { beat: "pose", who, pose: REGROWS, ms: REGROWS_MS }, hold(REGROWS_MS * 0.6, at)];
  return evs.some((e) => isCage(e, "cut")) ? [turn, { beat: "pose", who, pose: "attack" }] : [turn];
}

/**
 * The thing a card with no Fright of its own is about: the first its events name, else the first whose marks it changed,
 * else the last thing left in the room, so he plays to all of them; null with nothing left in it.
 */
function aimOf(play: Block<BeastEvent>, at: At): number | null {
  for (const e of flat(play)) {
    if (e.e === "mech" && e.by === CAGE && !isLanding(e) && !isCage(e, "ran", "burst")) {
      const foe = foeOf(e);
      if (foe !== null) return foe;
    }
  }
  const before = at.before?.turn?.cage.things ?? [];
  const after = new Map((at.obs?.turn?.cage.things ?? []).map((x) => [x.uid, JSON.stringify(x.marks)]));
  const marked = before.filter((x) => after.has(x.uid) && after.get(x.uid) !== JSON.stringify(x.marks));
  if (marked.length === 1) return marked[0]!.uid;
  return before.filter((x) => !x.inCage).at(-1)?.uid ?? null;
}

/**
 * A play's start: his act for the card, the card's own flight, and his attack for its blows. The act goes to what the card
 * scares, or with no blow of its own to the thing it is about (`aimOf`), and all the card does waits for its blow. With
 * blows it runs as long as they do: he stays for the last of them (the shell's `Act.at`), and where a thing then runs in,
 * until it does (`ran`).
 */
function playBeats(play: Block<BeastEvent>, at: At): readonly Beat[] {
  const uid = cardOf(play);
  // A card that only opened its page to pick from, and one left there, is still in his hand: he does nothing yet.
  if (uid === null && flat(play).every((e) => isCage(e, "picks:laid"))) return [];
  const face = faceOf(play, at);
  const scare = scareOf(play, at);
  // Switcheroo with nobody in the cage: he stands where he is, and the cage that comes over him is what is seen and heard
  // (door.tsx `overHim`; 2026-12-24). Inside it, what would take him somewhere he does from there.
  const hides = goesInside(play);
  // With motion off he goes nowhere: the pose he always had.
  const his = face === null || hides || at.level === "off" ? null : actNamed(artSlug(face.card));
  const inside = his !== null && isInside(at) && !atHome(his), act = inside ? actNamed(FROM_INSIDE) : his;
  const goes = act === null || !goesTo(act) || scare !== null ? null : aimOf(play, at);
  const waits = act !== null && goesTo(act) && flat(play).some((e) => isCage(e, "ran"));
  const own = face === null || hides ? undefined : CARD_SOUND[face.card];
  return [
    { beat: "pose", who: HERO, pose: face === null || act === null ? "play" : inside ? FROM_INSIDE : waits ? staying(artSlug(face.card)) : artSlug(face.card), as: "play", ...(act === null || scare !== null ? {} : { ms: ACT_MS }), ...(goes === null ? {} : { at: [thingFigure(goes)] }) },
    ...(uid === null ? [] : [{ beat: "card", uid, from: ZONE.hand, to: ZONE.played } as const]),
    ...(scare === null ? (goes === null ? [] : [{ beat: "sound", sound: "beast.leaps" } as const]) : [scare.blow, rush("beast.leaps", scare.force)]),
    ...(own === undefined ? [] : [{ beat: "sound", ...own, ...(act === null ? {} : { after: ACT_LEAD }) } as const]),
    ...(act === null || act.stand === "door" ? [] : thudOf(act.motion)),
    ...(act === null ? [] : [hold(ACT_LEAD, at)]),
  ];
}

/** The floor under him where he lands or slams (skin/thud.ts), heard as it is seen; a door he slams has a sound of its own, and his light jump at a thing has its horn. */
function thudOf(motion: MotionName): readonly Beat[] {
  const hard = LANDS_HARD[motion];
  return hard === undefined || hard.much < 0.5 ? [] : [{ beat: "sound", sound: "floor.thud", gain: 6 * (hard.much - 1), after: ACT_LEAD + (hard.after ?? 0) }];
}

/** A card's art slug: its picture's key (`card/<id>`, art.tsx) without `card/`. */
const artSlug = (card: string): string => card;

/** The breath before the page, once he is on the floor. */
const LIES = 550;
/**
 * How long after the blow that ends the run whoever struck it sets out for home, in ms at Normal: he is there before the
 * page turns, the longest way too. Regression (filmed, 2026-12-24): he set out as the breath was over, and hung before the
 * cage, halfway home, in the picture that stands.
 */
const STRUCK_HOME = 340;

/** Whether the hit a cue tells takes his last health: his next health in its block, before another hit on him. (The price of a held door never does: rules.ts `holdRefused`.) */
function lastBlow(cue: EventCue): boolean {
  const { list, i } = placeOf(cue);
  const mine = (x: BeastEvent): boolean => (x.e === "hp" && x.unit.unit === "player") || (x.e === "hit" && x.target.unit === "player");
  const next = list.slice(i + 1).find(mine);
  return next?.e === "hp" && next.after <= 0;
}

/**
 * The blow that ends the run, as the coordinator asked for it (2026-12-23): "the last blow, his fall, a breath, the
 * page". He stood grinning at 0 health. All in the blow's own cue, so his health is gone on its frame. The breath, once
 * he is down, is held here too: the shell adds none where a game holds the page itself (stage/timeline.ts `held`). In it
 * his hand and desk come down, and are heard to (rail.tsx `comesDown`).
 */
const fallsBeats = (cue: EventCue, at: At): readonly Beat[] =>
  at.level === "off" || !lastBlow(cue)
    ? []
    : [{ beat: "pose", who: HERO, pose: FALLS, as: "defeat", ms: FALLS_MS, after: FALLS_AFTER, stays: true }, { beat: "sound", sound: "cell.sits", rate: 0.7, gain: 4, after: FLOOR_AFTER, dip: 8 }, { beat: "sound", sound: "turn.falls", after: FLOOR_AFTER + DESK.after }, hold(FLOOR_AFTER + LIES, at)];

/** How long after his Block gives way what came through it lands on him, in ms; and what it held of a blow that broke it. */
const BREAKS = 120;
const heldOf = (e: Extract<BeastEvent, { e: "hit" }>): number => ((e.taken ?? 0) > 0 && e.amount - (e.taken ?? 0) - e.absorbed > 0 ? (e.taken ?? 0) : 0);

/**
 * A forfeit on its way is heard as what lets go of it, and not as the bonk it lands with (2026-12-23: that was heard twice):
 * the sign of its dare snapping, or, for one owed from the last fight, which has no sign left, paper slipping off the note.
 */
function leavesBeat(at: At): Beat {
  const dare = at.before?.turn?.dare;
  const sign = dare !== undefined && dare.open.length + dare.due.length > 0;
  return { beat: "sound", sound: sign ? "dare.snaps" : "card.discard", ...(sign && at.level !== "off" ? { after: FORFEIT.snaps } : {}), instead: true };
}

const isForfeit = (e: BeastEvent): boolean => e.e === "mech" && e.by === DARE && e.ev === "forfeit";

function eventBeats(cue: EventCue, at: At): readonly Beat[] {
  const e = cue.event;
  switch (e.e) {
    case "mech":
      if (e.by === CAGE) return cageBeats(e, cue, at);
      return e.by === DARE && e.n !== 0 ? [...(isForfeit(e) ? [leavesBeat(at)] : []), hold(at.level !== "off" && isForfeit(e) && placeOf(cue).list[placeOf(cue).i + 1]?.e === "hit" ? FORFEIT.breaks + FORFEIT.flies : HOLD.dare, at, e.n)] : [];
    case "hit": {
      // What reached health pops; all of it taken by Block and a module's share is a blocked hit.
      const through = e.amount - (e.taken ?? 0) - e.absorbed;
      const his = e.target.unit === "player";
      // A forfeit is nobody's blow: it has come from the dare's sign, and has the dare's sound.
      const { list, i } = placeOf(cue), before = list[i - 1];
      if (his && through > 0 && before !== undefined && isForfeit(before)) {
        const sound: Beat = { beat: "sound", sound: "dare.forfeit", rate: 0.75, instead: true };
        return at.level === "off" ? [{ beat: "hit", who: HERO, amount: through, blocked: false, by: null }, sound] : [sound, hold(FORFEIT.lands, at), ...fallsBeats(cue, at)];
      }
      const force = through > 0 && his ? blowForce(through) : 0;
      // Block that gives way is a blow of its own, held and heard first; then what came through it lands (2026-12-23).
      const held = his && !lastBlow(cue) ? heldOf(e) : 0, after = held > 0 ? BREAKS : 0;
      const breaks: readonly Beat[] = held > 0 ? [{ beat: "hit", who: HERO, amount: held, blocked: true, by: null }, { beat: "sound", sound: "block.breaks", instead: true }] : [];
      const snapped = before !== undefined && signIn(before)?.kind === "snaps";
      const colour = force === 0 ? null : snapped ? "lands.stone" : e.attack ? landsAs(cue, at) : null;
      const heard: readonly Beat[] = force === 0 ? [] : [...lands("hit.beast", force, true, after), ...(colour === null ? [] : [{ beat: "sound", sound: colour, gain: 4 * (force - 1), ...(after === 0 ? {} : { after }) } as const])];
      // SCP-173 stands there till the lamps are dark again, and what comes next is told in that dark.
      const stays: readonly Beat[] = snapped && at.level !== "off" ? [hold(SNAPS.off + 60 - SNAPS.hit, at)] : [];
      return [...stays, ...breaks, { beat: "hit", who: whoOf(e.target), amount: through > 0 ? through : e.amount, blocked: e.amount > 0 && through <= 0, by: null, ...(force === 0 ? {} : { force }), ...(after === 0 ? {} : { after }), ...(his ? { ...pecksOn(cue, at), ...goesOff(cue, at) } : {}), ...(his && lastBlow(cue) ? { home: STRUCK_HOME } : {}) }, ...heard, ...(his ? fallsBeats(cue, at) : []), ...(his && e.attack ? leaptHome(cue, at) : [])];
    }
    case "block":
      return e.delta > 0 ? [{ beat: "guard", who: whoOf(e.unit), amount: e.delta }] : [];
    // A status gained slams its stamp on; one lost leaves the plate with the fold, and holds nothing.
    case "status":
      if (e.delta > 0 && forNothing(e, cue)) return [UNHEARD];
      return e.delta <= 0 || partOfBurst(cue) ? [] : [{ beat: "status", who: whoOf(e.unit), glyph: glyphOfStatus(e.status), delta: e.delta }];
    case "hp":
      // A thing's Fright lands; his health lost to a held door is the door's hit (`held`); a thing's nerve given back by
      // a burst is the burst's; and nerve a thing came in without (mechanics/cage/port.ts `nerveGone`) is no landing.
      if (isFright(e)) return frightBeats(cue, at);
      if (upAnAct(cue, "actEnded")) return [UNHEARD];
      return e.cause === "heal" && e.delta > 0 && !partOfBurst(cue) ? [{ beat: "heal", who: whoOf(e.unit), amount: e.delta }] : [];
    case "arrived": {
      const back = backIn(e as unknown as GameEvent);
      if (back !== null) return stepsBack(back, cue, at);
      if (sitsThere(e, at)) return [];
      if (isRisen(e.def as string) && at.level !== "off") {
        const first = firstForm(at);
        return [{ beat: "sound", sound: "line.door", after: SWINGS + 60 }, ...(first === null ? [] : [{ beat: "pose", who: thingFigure(first), pose: SEAMS, as: "hit", ms: SWELLS + 300, after: SPEAKS - SWELLS } as const]), hold(SPEAKS, at)];
      }
      // The first swells and has its beak open as the next one stands in it (skin/fodder/gull.ts).
      const from = at.level === "off" ? null : firstGull(e, at);
      if (from !== null) return [{ beat: "pose", who: thingFigure(from), pose: "brings", as: "attack", ms: FOE_ACTS.brings.ms }, { beat: "arrive", who: thingFigure(e.enemy as number), from: "right", out: { of: thingFigure(from), ...OUT_OF_A_BEAK } }];
      const laid = outOfItsMother(e, cue);
      if (laid.out !== undefined) return [{ beat: "arrive", who: thingFigure(e.enemy as number), from: "right", ...laid }];
      // SCP-2317 comes up in the open cage once the Doorman is out of his cell, and is heard then (`unlocked`): a figure of the stage that no entrance of the stage's own brings (chained.tsx `huge`).
      if (staysIn(e.def as string)) return [at.level === "off" ? { beat: "sound", sound: "cage.rattle" } : UNHEARD];
      // SCP-3199 itself comes in as any boss does; the sound table knows only its eggs (audio/cues.ts `soundOf`). Nothing was heard (2026-12-24).
      if (e.def === actTwoThingId("scp_3199") && at.level === "off") return [{ beat: "arrive", who: thingFigure(e.enemy as number), from: "right" }, { beat: "sound", sound: "thing.arrive.boss" }];
      const first = at.level === "off" ? undefined : BOSS_FIRST[e.def as string];
      if (first !== undefined) {
        const out = byTheGreatDoor(e, at), stands = bossStands(e.def as string);
        const [late, there] = out === undefined ? [{}, {}] : [{ after: DOORWAY.out }, { after: DOORWAY.out + FROM_THE_DOOR }];
        return [{ beat: "arrive", who: thingFigure(e.enemy as number), from: "right", ...(out === undefined ? {} : { out }) }, { beat: "sound", ...first, ...late }, { beat: "sound", ...stands, ...there, instead: true }];
      }
      const way = outOfHisDoor(e, at);
      return roomComes(thingFigure(e.enemy as number), e.def as string, at) ?? [{ beat: "arrive", who: thingFigure(e.enemy as number), from: "right", ...way }, ...entersBeats(e, cue, at, way.out !== undefined)];
    }
    case "defeated": {
      const cell = cellOf(cue);
      if (cell !== null) return cell.first ? cellBeats(cell.caught, at, cell.locked, noneLater(cue, (x) => x.e === "defeated" && x.caged === true && !cell.caught.includes(x.enemy as number)) ? lastFor(at) : null) : [];
      // Nothing more comes through the gap: nobody sees that (the numbers on the page say it).
      if (e.enemy === gapOf(at)?.uid) return [];
      if (e.how === "fled" && standing(e.enemy as number, at)?.def?.id === BOSSES_LATER.enemies.spider) return fallsApart(e.enemy as number, cue, at);
      // Ruth sits there until the page turns, with every limb gone or in its cell: she and her desk slid off to the right before the ending.
      if (standing(e.enemy as number, at)?.def?.id === BOSSES_LATER.enemies.terminal) return [hold(GOING.quiet, at)];
      if (e.how === "fled" && staysIn((standing(e.enemy as number, at)?.def?.id ?? "") as string)) return [];
      if (e.how === "fled") return runsOut(e.enemy as number, cue, at);
      const struck = at.level === "off" ? undefined : fallsOver(e.enemy as number, cue);
      if (struck !== undefined) return goesOver(e.enemy as number, struck, cue);
      return [{ beat: "defeat", who: thingFigure(e.enemy as number), how: "fall", weight: weightOf(thingFigure(e.enemy as number), at) }];
    }
    // An act's end: what he did last at a stop has been seen, and its closing comes over the page (views.tsx `overOf`). What the
    // way up an act sounds like is heard with what is seen of it, once that stands there (audio.ts `newAct`).
    case "actEnded":
      return [hold(0, at)];
    case "actStarted":
      return [UNHEARD];
    case "cardMoved":
      return cardBeats(e, cue, at);
    case "turnStarted":
      return [{ beat: "turn", who: HERO }];
    // A card gone or made better, a trophy got and prize money paid, off a stop: one done at a stop has its own (stops.ts).
    case "cardRemoved":
      return [{ beat: "sound", sound: "card.remove" }];
    // One made better as it is played sounds as its bar comes off it, once it lies there (black-bar.tsx).
    case "cardUpgraded":
      return at.level !== "off" && cue.within.some((b) => b.block === "play") ? [] : [{ beat: "sound", sound: "card.better" }];
    case "relic":
      return [{ beat: "sound", sound: "trophy.take" }];
    case "gold":
      if (e.delta < 0) return [{ beat: "sound", sound: "coins.out" }];
      // What is coughed up is counted as the first of it is home (coins.tsx), and not as it sets out: a cue that is only heard is placed with the one before it.
      if (at.level !== "off" && signIn(placeOf(cue).list[placeOf(cue).i - 1] ?? e)?.kind === "coughsUp") return [hold(1, at), { beat: "sound", sound: "coins.in" }];
      // Prize money that comes in: with what a won fight pays, behind the till.
      return e.delta > 0 && !wonRun(cue) ? [{ beat: "sound", sound: "coins.in", ...(cue.within.some((b) => b.block === "encounterEnd") ? { after: PAYS.coins } : {}) }] : [];
    case "encounterEnded":
      // The page turns to the ending as the run is won, which is its sound.
      if (wonRun(cue)) return [];
      // The win is heard as he puts his thumb up (`wonBeats`), or with the page where the fight ends without that.
      return [{ beat: "cut" }, ...(e.result === "victory" && lastFor(at) === null ? [{ beat: "sound", sound: "fight.won" } as const] : [])];
    case "encounterStarted": {
      const quiet = at.level === "off" ? null : quietOf(e.case as string);
      return [{ beat: "cut" }, ...(upAnAct(cue, "actStarted") ? [UNHEARD] : []), ...(quiet === null ? [] : quietBeats(quiet, byTheDoor(e.case as string)))];
    }
    case "day":
    case "runEnded":
      return [{ beat: "cut" }, ...(upAnAct(cue, "actStarted") ? [UNHEARD] : [])];
    default:
      // Every event the page shows by its fold alone.
      return [];
  }
}

export const cues: CueTable<Shape> = {
  beats: (cue, at) => {
    const stop = stopBeats(cue, at);
    if (stop !== null) return stop;
    if (cue.t === "event") return eventBeats(cue, at);
    if (cue.t !== "block") return [];
    const b = cue.block;
    if (cue.edge === "end") return b.block === "endTurn" ? turnEndBeats(at) : [];
    if (b.block === "encounterEnd") return wonBeats(at);
    if (b.block === "play") return playBeats(b, at);
    if (b.block === "enemyAct") return actBeats(b, cue.within, at);
    return [];
  },
  // One moment alone stands before a step's own events: he turns from the lockers with nothing taken (stops.ts).
  panels: (step) => (step.action.t === "leaveRelic" ? [LEAVES_THEM] : []),
};
