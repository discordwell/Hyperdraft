// Delve's cue table (packages/shell/src/game.ts `CueTable`): what each event of a step's log means on the screen, in
// the shell's beats. The stage moves the figures by these beats alone, and the effects overlay flies a `card` beat's
// card from its `from` zone to its `to` one.
//
// - A lay, a lift or a move made by a press flies its card between the hand and its block; one made by a drop flies
//   nothing (`setDown`), as the card is already where it was let go.
// - A Work lights each block as it fires (a hold). A fire that hits is Wren's attack, set on its `fired` cue, so she
//   winds up while the block lights and her blow lands on the hit's cue. A foe's act and a foe's snap are its attack
//   the same way, set on the act's start and on the `snapped` cue. A dig shows Wren's contact pose (the shell's stage
//   takes the contact pose for a blow by itself, where the figure's model has one).
// - What stands beside the course fires first, each thing on its own moment before the course's first block, and what
//   it strikes is thrown from where Wren stands (T7 r9, 2026-12-11, ask T4-beside).
// - A laid card that leaves the hand flies from its block to its pile. A card that stands stays as the built thing, and
//   one that moves beside the course after its Work flies from its block to beside the course (ask T4-beside).
// - Struck Lode's ore shaken loose holds on its block, its ring with it (ask T5-loosed-beat).
// - A foe turned to stone or shying from a light takes a stamp. A wall struck, a spike ringing and a tell past the light
//   are holds.
// - Guard, statuses, healing, arrivals and falls are the shell's beats. The page cuts where a fight starts or ends, the
//   day turns or the run ends; the shell's cut waits for every falling figure (LN49).

import type { CaseId, EnemyDef, Game, GameEvent, Observation, UnitRef, Zone } from "../../../packages/core/src/index.ts";
import { gameForRun } from "../../../packages/core/src/index.ts";
import type { Beat, Block, Cue, CueTable, FigureId, Log, OwnMove, Swing, Weight } from "../../../packages/shell/src/game.ts";
import { isBlock } from "../../../packages/shell/src/game.ts";
import { GOLD, HOUSE, KING } from "../content/act3/index.ts";
import { actorIn } from "../../../packages/shell/src/session/whose-act.ts";
import { STRIDE } from "../../../packages/shell/src/stage/director.ts";
import { windowPause } from "../../../packages/shell/src/stage/weight.ts";
import type { DelveSound } from "../audio/cues.ts";
import { game } from "../content/index.ts";
import { lessonNext, lessonOf } from "../content/lesson.ts";
import { RISE } from "../content/statuses.ts";
import { cardData } from "../mechanics/course/data.ts";
import { BREATHES } from "../mechanics/course/foes/toad.ts";
import { feedsWall, signIn, startsFire } from "../mechanics/course/forecast.ts";
import type { FoeSign } from "../mechanics/types.ts";
import { COURSE, NOISE } from "../mechanics/types.ts";
import { notchesBehind } from "../mechanics/course/foes/foe.ts";
import { GEODE } from "../mechanics/course/foes/geode.ts";
import { COMES_ITS_WAY, JOB_DONE, NEARS, BOSS_COMES, BOSS_FALLS, BREAKS_OFF, COLD_TO, COMES_UP, CRACKS_ON, DIGS_IN, DIGS_SEAM, TUNNELS, FELLED, FIGHT_WON, FREEZES, GAS_CATCHES, GAS_SCORCHES, GEODE_FILLS, GEODE_OPENS, GEODE_SNAPS, GEODE_THROWS, GETS_UP, GNAWS, GOES_UNDER, HURLS, KING_CALLS, KING_CRASHES, KING_DARKENS, KING_HEAVES, KING_HELD, KING_SETS, KING_STRIKES, MASON_BREAKS, MASON_CALLS, MASON_HAULS, MASON_RINGS, MASON_SPEARS, MASON_STANDS, MASON_STEPS, ROLLS_INTO, ROUNDS, SPILLS, STONE_FROM, STONE_HITS, STOPPED, TAKES_TOLL, TOPPLES, TOR_GATHERS, TOR_HAILS, TOR_RAMS, TOR_SLAMS, TOR_SNAPS, WREN_FALLS, LAST_BLOW, HEAVES_UP, TOR_RISES, CRACKS_OPEN, WOKEN_UP, gapesAfter, COMES, KING_COMES, KING_NOTCH, ROW_LANDS, gasNow, ADDER_COMES, SLIDES, NEXT_COMES, CALLS_ANEW, CART_ROLLS, CLOSES_UP, DROPS, DROPS_IN, GOES_DOWN, HANGS_OVER, FALLS_AGAIN, FALLS_FOR, FALLS_IN, RUNS_OUT } from "./foe-looks.ts";
import { GAITS, HAULS, walksAs, type Goes } from "./gaits.ts";
import { heard, landsWith, placed, type Heard } from "./blow-sounds.ts";
import { MADE, STONE_FLIES, heardBeats, heardByNone, noiseBeats, wokenBeats } from "./heard.ts";
import { OF_HOUSE, houseBeats } from "./house-beats.ts";
import { GOLD_CHIPS, GOLD_GILDS, GOLD_MS, GOLD_PATCHED } from "./gold-moves.ts";
import { HOUSE_COMES, HOUSE_DRAWS, HOUSE_LIFTS, HOUSE_LOSES, HOUSE_MS, HOUSE_NEARS } from "./house-moves.ts";
import { hauls, onFours } from "./skin/cast.ts";
import { giltAt } from "./skin/gilded.ts";
import { FALL as MASON_FALL } from "./skin/mason.ts";
import { type Within, giftBeats, partBeats, underGift } from "./keeps.tsx";
import { IN_HOLE, planOf, type LastBeat } from "./plan.ts";
import { cardOf, herBlows, lastActOf, playOf, stoppedBy, struckBy, waitsOn } from "./plays.ts";
import { atBunk } from "./bunk.tsx";
import { swingBeats } from "./dig-times.ts";
import { THROUGH } from "./skin/struck.ts";
import { brokenAt } from "./skin/boss.ts";
import { nightBeats } from "./nights.ts";
import type { DelveEvent, GlyphName, Laid, Shape } from "./shape.tsx";
import { HERO, HERO_OUT, ZONE, foeFigure, turnIn } from "./shape.tsx";
import { COSTS, choseAt, dugBeats, dugBy, paysOut } from "./place-times.ts";
import { raiseBeats, upAsCopy } from "./raise.tsx";
import { handedBeats } from "./stall-times.ts";
import { oreBack, oreBeats } from "./ore-flies.tsx";
import { ADDER, GILDED, HOUSED, VILLAIN, courseOf, isKing, oreOut, reachHeld } from "./table.tsx";
import { gainBeats, leftBeats, nightFalls } from "./taken.tsx";
import { CUT, NIGHT_MORE } from "./first-night.ts";
import { SEEN_IN } from "./turns.ts";
import { walkBeats } from "./walk.tsx";
import { PAYS, goldLands, payOf, paySounds, paysAfter } from "./won.tsx";
import { numbers } from "./numbers.tsx";
import { gainedOf } from "./slice.tsx";

type At = Parameters<CueTable<Shape>["beats"]>[1];
type EventCue = Extract<Cue<DelveEvent>, { readonly t: "event" }>;
type Of<K extends GameEvent["e"]> = Extract<GameEvent, { readonly e: K }>;

/**
 * How long each moment of the course holds the replay, in ms at Normal: time for the page to show it. A fire that strikes
 * holds only as long as Wren's wind-up takes anyway: its block stays lit through the blow (T7 r1 fixer, 2026-12-09, the
 * verifier's finding 5: at 280 ms a fire, and the rest as long, a Work took 2.5 to 5.5 s to watch, 4.3 s at the median
 * over 541 Works of 20 greedy runs, and a run is 40 to 60 Works).
 */
const HOLD = {
  /** A block lights as the Work fires it, and nothing is struck. */
  fire: 200,
  /** A block lights and Wren winds up: the attack's lead holds the rest. */
  strike: 100,
  /** A wall takes a hit. */
  wall: 160,
  /** A stone flies from a wall to the foe the wall hits (2026-12-22): short, since under a Fold every wall may hit at every card. */
  wallHits: STONE_FLIES,
  /** The seam's face is dug. */
  dig: MADE.dug,
  /**
   * Struck Lode shakes ore loose on its block, as long as a dig shows its ore. Its ring is that ore falling (the
   * course's `rang` after it), so the ring holds nothing more: Struck Lode fires at every Work (T7 r9, 2026-12-11,
   * ask T5-loosed-beat).
   */
  loosed: 240,
  /** A card puts ore in the pack beside what was dug (Ore Cart, Lucky Find; 2026-12-22): her belt's ore rises. */
  packed: 160,
  /** What her One Last Job lies on leans at them and has broken (2026-12-24); its dust hangs on. */
  downed: 420,
  laidOn: 260,
  /** A spike rings. */
  ring: MADE.rang,
  /** A foe moves, takes or lays down something on her course (2026-12-22). */
  moves: 340,
  /** A Mender gets a fallen foe up (2026-12-22). */
  up: 640,
  /** The Great Tor comes up out of the ground (2026-12-23). */
  rises: 1250,
  /** A boss that comes in by a way of its own holds the turn as long as anybody who walks in (packages/shell/src/stage/timing.ts `arrive`). */
  arrives: 350,
  /** A blow lands and takes nothing: as long as one that takes something (packages/shell/src/stage/timing.ts `hit`). */
  stopped: 240,
  /** A Fieldstone rolls down to its block, and is there (2026-12-22). */
  rolls: 420,
  /** A Digger is at the seam, and its pick is in it; a felled one's ore goes to her (2026-12-22). */
  digs: 560,
  /** A Root Gnawer is at the thing and has shaken it loose (2026-12-22). */
  gnaws: 620,
  /** The Great Digger is home from its blow and has dug itself in; it is up through the block, and stands there (2026-12-22). */
  under: 940,
  comesUp: 640,
  /**
   * A foe runs out over the gap of a burnt block and stands there on nothing (2026-12-24, Burn That Bridge); he is up in it
   * again for his next blow, and down; and the course closes up over it.
   */
  runsOut: 540,
  fallsAgain: 440,
  closesUp: 300,
  /** Of several who drop through the floor at once, each goes so long after the one before him (Cast the Light). */
  nextDrops: 90,
  /** Her cart has left the block it stood on. */
  cart: 200,
  /** The Badger digs himself in; and is up, before the next card (2026-12-24). */
  beds: 820,
  wakes: 300,
  /** He is down again, up through her block, and stands there. */
  tunnels: 940,
  /** The Geode's lid has fallen back open, before the next card (2026-12-24, as asked: heavy, and no more than about 300). */
  gapes: 280,
  /** Ore has grown in it again, and her turn may come (2026-12-24). */
  fills: 260,
  /** From one of the things a foe's act opens with to the next (2026-12-22). */
  next: 70,
  /** The Thaw has drawn breath and blown, and its cold is on the blocks (2026-12-22). */
  freezes: 640,
  spills: 480,
  /** The Cracks of one that fell have run on to another, whose count then goes up (2026-12-22). */
  cracksOn: 420,
  /** A foe's Cracks gape, and their number is out, so long before its health falls and it winds up (2026-12-23). */
  gape: 170,
  /** A foe's last act, from its fall to its blow (2026-12-22): a Watch's spear. It has begun under the blow that felled it. */
  hurls: 270,
  /** A Hall Miner has gone over onto the King (2026-12-22). */
  topples: 270,
  /** A boss strikes from where he stands (The King out of the dark, or down on the whole course; and the Great Tor's Hail; 2026-12-22): no longer than his way to her and back would take. */
  bossStays: 540,
  hails: 420,
  /** The King's staff is down, and the blow has run under the floor, up through the block it cracked and to her (2026-12-23). */
  heaves: 540,
  /** The Mason has the course in tow: his blow comes as its things lie where he dragged them (2026-12-22). */
  hauls: 340,
  /** A boss goes down (2026-12-22, the coordinator: "give it its own few seconds (at most three, a press skips it)"); his own leave in the last of it, and it is never less than `bossFallsLeast`. */
  bossFalls: 2500,
  bossFallsLeast: 1200,
  /** One whose fall is over before what the fight pays has flown (`FALLS_SHORT`): so long, and the page turns as that is in (2026-12-24: the stage stood still for the better part of a second first). */
  bossFallsShort: 2130,
  leaves: 350,
  /** The last foe of any other fight is down (2026-12-23, as asked: "The page turns 1.5 s after the blow; a press skips"): so long from the blow that fells him, `struck` of it gone as his fall is told. He is on the ground, and then the chime. */
  won: 1500,
  struck: 440,
  chimes: 600,
  /** And where he struck her as he fell, so long from the end of that blow's own hold (290 to 320 ms): 1.5 s from the blow again. */
  wonStruck: 1210,
  /** She lies there and nothing stirs, before the page turns (2026-12-23, as asked of a lost run: "the blow, the fall, a beat of quiet"); a press skips it. */
  wrenLies: 1500,
  /** The hand is let go so long after what is last seen of her Work has begun: a blow has its contact to itself (`letGo`). */
  lets: 60,
  /** The new hand comes so long after the foes' last contact, or into a last act of theirs that is no blow; and one who walks in then so long after another (`underDeal`). */
  struckDeals: 150,
  actsDeals: 290,
  apart: 90,
  /** The Toll-taker's hand goes out, and the card into his box (2026-12-22). */
  toll: 720,
} as const;

/** The stamp a foe takes when it loses its next move: turned to stone, or shying from a light. */
const STONE: GlyphName = "stone";
const SHY: GlyphName = "lit";

/** Where the chassis's zones are drawn (`ZONE` in shape.tsx). `resolving` is drawn nowhere. */
const ZONE_OF: Readonly<Partial<Record<Zone, string>>> = { hand: ZONE.hand, unseen: ZONE.draw, window: ZONE.draw, discard: ZONE.discard, exhausted: ZONE.exhausted, deck: ZONE.deck };

// ---- reading the log ---------------------------------------------------------------------------------------------

const isMech = (e: DelveEvent, by: string, ev: string): boolean => e.e === "mech" && e.by === by && e.ev === ev;
/** A card's turn in the Work: it fires, or does what it does after this Work (course/forecast.ts `startsFire`). */
const isFire = (e: DelveEvent): boolean => e.e === "mech" && e.by === COURSE && startsFire(e.ev);
/** A fire of a thing beside the course: it fires from no block (its `about.block` is -1), as the Work starts. */
const isBesideFire = (e: DelveEvent): boolean => isFire(e) && e.e === "mech" && (e.about?.block ?? 0) < 0;

/** Every event of an entry, depth first. */
const flat = (x: DelveEvent | Block<DelveEvent>): DelveEvent[] => (isBlock(x) ? x.children.flatMap(flat) : [x]);

/** A hold of `ms` in which the ore the event gives goes to her belt (ore-flies.tsx): what is dug from the seam's face, whichever of its blocks a wide card fires on. */
function oreHeld(ms: number, e: Extract<DelveEvent, { readonly e: "mech" }>, at: At): readonly Beat[] {
  const course = courseOf(at.before ?? null);
  if (course?.seam === undefined || ("level" in at && at.level === "off")) return [{ beat: "hold", ms }];
  if (e.ev === "putBack") return oreBack(ms, { n: e.n, metal: course.seam.metal, block: course.len - 1 });
  return oreBeats(ms, { n: e.n, metal: course.seam.metal, block: (e.ev === "dug" || e.ev === "quiet") && course.seam.all !== true ? course.len - 1 : (e.about?.block ?? -1) });
}

/** The entries of the block a cue's event is in, and the event's place among them. */
function placeOf(cue: EventCue): { readonly list: Log<DelveEvent>; readonly i: number } {
  const list = cue.within.at(-1)?.children ?? [cue.event];
  return { list, i: list.indexOf(cue.event) };
}

/** Whether the foe a cue brings in is who the noise of the Work just done woke: the noise says it as he comes in (one who waited comes in as a turn starts, or says he steps `forward`). */
function wokenHere(cue: EventCue): boolean {
  const { list, i } = placeOf(cue);
  const said = list.slice(i + 1).find((x) => !isBlock(x) && (x.e === "arrived" || isMech(x, "noise", "arrived")));
  return said !== undefined && !isBlock(said) && said.e === "mech" && !cue.within.some((b) => b.block === "turnStart");
}

/** Whether `x` says that she drops `uid` through the floor (See You Downstairs). */
const dropsHim = (x: Log<DelveEvent>[number], uid: number): boolean => !isBlock(x) && x.e === "mech" && isMech(x, COURSE, "dropped") && (x.about?.foe as unknown as number) === uid;
/** Whether who arrives at `cue` is one she dropped in the fight before: the noise says so of him next. */
function sentDown(cue: EventCue): boolean {
  const { list, i } = placeOf(cue), said = list.slice(i + 1).find((x) => !isBlock(x) && (x.e === "arrived" || isMech(x, "noise", "arrived") || isMech(x, "noise", "below")));
  return said !== undefined && !isBlock(said) && isMech(said, "noise", "below");
}

/** The place of a fire in the run of the blocks that fire in its Work, or null for any other event and a thing beside the course. */
function runAt(cue: EventCue): Heard["run"] {
  const { list, i } = placeOf(cue), blocks = list.map((x) => (!isBlock(x) && isFire(x) && !isBesideFire(x) && x.e === "mech" ? (x.about?.block ?? null) : null));
  if ((blocks[i] ?? null) === null) return null;
  const upTo = (n: number): number => new Set(blocks.slice(0, n).filter((b) => b !== null)).size;
  return { step: upTo(i + 1) - 1, last: upTo(blocks.length) > 1 && blocks.slice(i + 1).every((b) => b === null) };
}

/** The events after a cue's event in its block, up to the next block of the course that fires. */
function restOfFire(cue: EventCue): DelveEvent[] {
  const { list, i } = placeOf(cue);
  const out: DelveEvent[] = [];
  for (const x of list.slice(i + 1)) {
    if (!isBlock(x) && isFire(x)) break;
    out.push(...flat(x));
  }
  return out;
}

/** The events before a cue's event in its block, nearest first. */
const before = (cue: EventCue): DelveEvent[] => {
  const { list, i } = placeOf(cue);
  return list.slice(0, i).flatMap(flat).reverse();
};

/** What the course tells of a wall that a blow has met. */
const OF_WALLS: ReadonlySet<string> = new Set(["walled", "broke", "flat"]);
const ofWall = (e: DelveEvent): boolean => e.e === "mech" && e.by === COURSE && (OF_WALLS.has(e.ev) || feedsWall(e));

const isFoeHit = (e: DelveEvent): e is Of<"hit"> & { readonly target: Extract<UnitRef, { readonly unit: "enemy" }> } => e.e === "hit" && e.attack && e.target.unit === "enemy";
/** Whatever hits a foe, a card's blow or not: its own gas does. */
const onFoe = (e: DelveEvent, foe: number): e is Of<"hit"> => e.e === "hit" && e.target.unit === "enemy" && (e.target.uid as unknown as number) === foe;
const isHeroHit = (e: DelveEvent): e is Of<"hit"> => e.e === "hit" && e.attack && e.target.unit === "player";

const whoOf = (u: UnitRef): FigureId => (u.unit === "player" ? HERO : foeFigure(u.uid));

// ---- who the foes are ----------------------------------------------------------------------------------------------

const ROLE_WEIGHT: Readonly<Record<string, Weight>> = { boss: "boss", elite: "heavy" };
const weightOfDef = (d: EnemyDef | undefined): Weight => (d === undefined ? "medium" : (ROLE_WEIGHT[d.role] ?? "medium"));

/**
 * How a foe strikes: a beast whose every blow is a bite bites; everything else lands a blow. The pack names each
 * move's `how`, and an act's own move is not in the log, so the foe's whole set of moves decides.
 */
function swingOfDef(d: EnemyDef | undefined): Swing {
  // It strikes from where it lies: its neck goes on to her row.
  if (d?.id === ADDER) return "sweep";
  const hows = (d?.pattern.actions ?? []).flatMap((a) => (a.how === undefined ? [] : [a.how]));
  return hows.length > 0 && hows.every((h) => h === "bite") ? "bite" : "blow";
}

const defById = (id: string): EnemyDef | undefined => game.content.enemies[id as keyof typeof game.content.enemies];

/** A foe's definition by its uid, from the newest observation while the foe still stands in it. */
function standing(uid: number, at: At): EnemyDef | undefined {
  const s = at.obs?.inner.screen;
  const e = s?.view === "encounter" ? s.enemies.find((x) => x.uid === uid) : undefined;
  return e === undefined ? undefined : defById(e.enemy);
}

/** Whether the newest observation is the end of a boss's fight: its relic offered, or the run won. */
function bossEnded(o: Observation | null | undefined): boolean {
  const s = o?.screen;
  return (s?.view === "reward" && s.choice.choice === "bossRelic") || (s?.view === "over" && s.result === "won");
}

/**
 * A foe's weight. The newest observation is the step's last, so a foe the step felled is not in it. A boss's fight opens
 * on the boss alone, and foes take their uids as they come in, so the first-come of the foes this step felled is the
 * boss when the step ends a boss's fight. Any other fallen foe moves as a man does.
 */
function weightOf(uid: number, cue: EventCue, at: At): Weight {
  const d = standing(uid, at);
  if (d !== undefined) return weightOfDef(d);
  const root = cue.within[0];
  if (root === undefined || !bossEnded(at.obs?.inner)) return "medium";
  const fallen = flat(root).flatMap((e) => (e.e === "defeated" ? [e.enemy as number] : []));
  return uid === Math.min(...fallen) ? "boss" : "medium";
}

/** Who acts in an `enemyAct` block: the foe whose act it is, whoever was called or felled since Work was pressed (packages/shell/src/session/whose-act.ts). */
function actorOf(act: Block<DelveEvent>, within: readonly Block<DelveEvent>[], at: At): number | null {
  const was = at.before?.inner.screen;
  return actorIn(act, within.at(-1), { first: was?.view === "encounter" ? was.enemies : [], now: (at.view.inner.encounter?.enemies ?? []).map((e) => e.uid), log: at.log });
}

const HEAVIER: readonly Weight[] = ["small", "medium", "heavy", "boss"];

/**
 * A foe's definition in its own act: by its uid while it stands, else by the act's label, its definition's name (the
 * heavier where two share a name, as the Cage-Tenders do).
 */
function actDef(uid: number, act: Block<DelveEvent>, at: At): EnemyDef | undefined {
  const named = Object.values(game.content.enemies).filter((d) => d.name === act.label);
  return standing(uid, at) ?? named.sort((a, b) => HEAVIER.indexOf(weightOfDef(b)) - HEAVIER.indexOf(weightOfDef(a)))[0];
}

// ---- the beats -----------------------------------------------------------------------------------------------------

/** How long before the first card is dealt its deck is heard shuffled (ms), where something heavier was heard till then. */
const SHUFFLES = 120;

/** The block a rock faced as the Work began. */
const facedBy = (foe: number, at: At): number => courseOf(at.before ?? at.obs)?.foes.find((f) => f.uid === foe)?.at ?? 0;

/** The block a thing of hers stands on as the foes act: one set in this Work is where it was laid. */
const standsAt = (uid: number, at: At): number | undefined => at.view.row.find((l) => l.uid === uid)?.at ?? courseOf(at.before ?? at.obs)?.blocks.find((b) => b.stands?.uid === uid)?.at;
const where = (n: number | undefined): { readonly n?: number } => (n === undefined ? {} : { n });

/** Every sign a foe's act tells, in order. */
function signsOf(act: Block<DelveEvent>): readonly FoeSign[] {
  const fled = new Set<number>();
  return flat(act).flatMap((e) => {
    // What one of The King's men drops as he flees is no part of the act he flees in (2026-12-23: The King, down, was heard to call for each).
    if (e.e === "defeated" && e.how === "fled") fled.add(e.enemy as unknown as number);
    const sign = e.e === "mech" ? signIn(e) : null;
    return sign === null || fled.has(sign.foe) ? [] : [sign];
  });
}

/**
 * What a foe's own rule has it do in its act before any blow (2026-12-22): a rock rolls to the block it faces, into what
 * stands there, a Digger digs the seam, a Root Gnawer goes for what has stood longest, the Great Digger comes up through
 * the block it cracked and the Badger, woken, through the one he was woken from, the Thaw blows cold on the blocks that struck it, and The King takes what hurt him most (he winds up with it in his arm: his blow hung in the air for 0.7 s while it was taken); and the Mason drags the course to him, whose blow hung so while it slid. The sign itself comes as it is done, so what the page shows of it does too. Null for a foe whose act starts with its blow.
 */
function goesFirst(act: Block<DelveEvent>, at: At): readonly Beat[] | null {
  if ("level" in at && at.level === "off") return null;
  const signs = signsOf(act);
  for (const { kind, foe, on } of signs) {
    const who = foeFigure(foe);
    // Its gas goes off before it moves, and its own blow sets out once that has struck her (`goesOn`).
    if (kind === "blows") return [];
    // He comes up his steps before he heaves, each a blow of its own (`signBeats`).
    if (kind === "treads") return [];
    // So does each foot of his house.
    if (kind === "stomps" || kind === "kicks" || kind === "stands") return [];
    if (KING_FIRST.has(kind) && actDef(foe, act, at)?.id === VILLAIN) return [];
    if (kind === "pushes" || (kind === "throws" && actDef(foe, act, at)?.id === MASON)) return [{ beat: "own", move: MASON_HAULS, who, ms: HOLD.hauls }];
    if (kind === "digs" && "block" in on) return [{ beat: "own", move: DIGS_SEAM, who, n: on.block, ms: HOLD.digs }];
    if (kind === "rolls" && "card" in on) return [{ beat: "own", move: ROLLS_INTO, who, n: facedBy(foe, at), ms: HOLD.rolls }];
    if (kind === "bursts" && "block" in on) return [{ beat: "own", move: COMES_UP, who, n: on.block, ms: HOLD.comesUp }];
    if (kind === "tunnels" && "block" in on) return [{ beat: "own", move: TUNNELS, who, n: on.block, ms: HOLD.tunnels }];
    if (kind === "gnaws" && "card" in on) return [{ beat: "own", move: GNAWS, who, ...where(standsAt(on.card, at)), ms: HOLD.gnaws }];
    if (kind === "frost") return [{ beat: "own", move: FREEZES, who, ms: HOLD.freezes }, ...signs.flatMap((s): Beat[] => (s.kind === "frost" && "block" in s.on ? [{ beat: "own", move: COLD_TO, who, n: s.on.block, ms: HOLD.freezes }] : []))];
  }
  return null;
}
/** What The King does before he strikes: he opens his fist, his blow comes up through the block his staff cracked, and he takes a card of hers and its block. */
const KING_FIRST: ReadonlySet<string> = new Set(["hands", "gives", "heaves", "holds", "takes"]);
/** The King's blow up through the course, told by the event before a hit: at her, or on the wall that holds it, where she feels nothing of it. */
const cameUp = (prev: DelveEvent | undefined): "heaves" | "holds" | null => {
  const kind = prev?.e === "mech" ? signIn(prev)?.kind : undefined;
  return kind === "heaves" || kind === "holds" ? kind : null;
};
/** The King's blow on its way under the floor and up through the block: once, on to her too where what stands there holds only a part of it. What is left of it then lands with no wind-up of its own. */
function heaveBeat({ kind, foe, on, by }: FoeSign, act: Block<DelveEvent>): readonly Beat[] {
  if (kind !== "heaves" && kind !== "holds") return [];
  if (kind === "heaves" && by !== undefined) return [{ beat: "hold", ms: HOLD.next }];
  const through = kind === "heaves" || signsOf(act).some((s) => s.kind === "heaves" && s.foe === foe);
  return [{ beat: "own", move: through ? KING_HEAVES : KING_HELD, who: foeFigure(foe), ...("block" in on ? { n: on.block } : {}), ms: HOLD.heaves }];
}
/** The signs a foe's act opens with, after which it strikes; a thing thrown down and a stone left where the Great Digger comes up are among them. */
const OPENS: ReadonlySet<string> = new Set(["digs", "frost", "gnaws", "bursts", "tunnels", "throws", "pushes", "stone", ...KING_FIRST]);
/** The signs an act opens with, in order. The Mason lays his steps once he has struck, so his stones are none of them. */
const openersOf = (act: Block<DelveEvent>, at: At): readonly FoeSign[] => signsOf(act).filter((s) => OPENS.has(s.kind) && !(s.kind === "stone" && actDef(s.foe, act, at)?.id === MASON));
const opens = (act: Block<DelveEvent>, at: At): boolean => {
  const first = goesFirst(act, at);
  return first !== null && !(first[0]?.beat === "own" && first[0].move === ROLLS_INTO);
};
/** Each comes a moment after the one before it, once what goes first is done; the last starts its blow, from where it is by then. */
function opened(act: Block<DelveEvent>, sign: FoeSign, at: At): readonly Beat[] {
  // The whole course goes with the Mason's one heave, and nothing on it waits for the next.
  const hauled = goesFirst(act, at)?.[0], trod = trodIn(act), all = trod || (hauled?.beat === "own" && hauled.move === MASON_HAULS);
  // Once he has trodden his steps he heaves as the first thing goes.
  const heave: readonly Beat[] = trod && openersOf(act, at)[0] === sign ? [{ beat: "own", move: MASON_HAULS, who: foeFigure(sign.foe), ms: HOLD.hauls }] : [];
  // The King's next blow winds up as the one up through the course has landed (`goesOn`).
  const rises = heaveBeat(sign, act);
  if (rises.length > 0) return rises;
  if (!lastOpener(act, sign, at)) return all ? heave : [{ beat: "hold", ms: HOLD.next }];
  // What a Gnawer brings down is all it does, but where it bites as well.
  const blow = sign.kind === "gnaws" && !flat(act).some(isHeroHit) ? [] : strikesIn(act, sign.foe, at);
  return blow.length === 0 ? [...heave, { beat: "hold", ms: HOLD.moves }] : [...heave, ...blow];
}
/** Whether the Mason comes up steps of his in this act. */
const trodIn = (act: Block<DelveEvent>): boolean => signsOf(act).some((s) => s.kind === "treads");
/** The hits on Wren in an act that come over the course: The King's up through it is none of them, nor those of the steps the Mason trod, a step's being what follows it up to the next sign. */
function overCourse(evs: readonly DelveEvent[]): number {
  let hits = 0, treads = false;
  for (const [i, e] of evs.entries()) {
    if (isMech(e, COURSE, "sign")) treads = signIn(e as Of<"mech">)?.kind === "treads";
    // One that falls into the gap of a burnt block (2026-12-24, Burn That Bridge) was struck at her all the same.
    else if ((isHeroHit(e) || isMech(e, COURSE, "bridged")) && !treads && cameUp(evs[i - 1]) === null) hits++;
  }
  return hits;
}
/** The Mason comes up one of his steps: a blow of its own. With nothing on the course to heave after the last, he goes on into the blow of his move. */
function treadBeats(sign: FoeSign, act: Block<DelveEvent>, hits: number, at: At): readonly Beat[] {
  const signs = signsOf(act), later = signs.slice(signs.indexOf(sign) + 1);
  if (later.some((s) => s.kind === "treads") || openersOf(act, at).length > 0) return [{ beat: "attack", who: foeFigure(sign.foe), at: hits > 0 ? [HERO] : [], hits, swing: "blow", weight: "medium" }];
  return strikesIn(act, sign.foe, at, hits);
}
/** Whether a sign is the last of those a foe's act opens with. */
const lastOpener = (act: Block<DelveEvent>, sign: FoeSign, at: At): boolean => openersOf(act, at).at(-1) === sign;
/** The blow that comes over the course after the one up through it, where nothing else is told between the two; and the Gas Toad's own, once its gas has gone off by itself. */
function goesOn(cue: EventCue, at: At): readonly Beat[] {
  const prev = before(cue)[0], sign = prev === undefined || prev.e !== "mech" ? null : signIn(prev), act = cue.within.at(-1);
  // No attack of anybody's: the blast, which strikes the toad and then her.
  const e = cue.event, gas = act?.block !== "enemyAct" || e.e !== "hit" || e.attack || e.target.unit !== "player" ? undefined : signsOf(act).find((s) => s.kind === "blows");
  if (gas !== undefined) return strikesIn(act!, gas.foe, at);
  return sign !== null && cameUp(prev) !== null && act !== undefined && opens(act, at) && lastOpener(act, sign, at) ? strikesIn(act, sign.foe, at) : [];
}

/**
 * A foe's act: the light moves to it, and it attacks Wren as often as its act hits her. An act that only guards, rises
 * or calls is a step into the light; a foe that lost its move does nothing.
 */
function actBeats(act: Block<DelveEvent>, within: readonly Block<DelveEvent>[], at: At): readonly Beat[] {
  const uid = actorOf(act, within, at);
  if (uid === null) return [];
  const turn: Beat = { beat: "turn", who: foeFigure(uid) }, bite = biteIn(act);
  return bite.size === 0 ? [turn, ...startsAct(act, uid, at)] : [turn, ...cracksOpen(act, bite, at)];
}
/** What a foe sets out with in its act. */
const startsAct = (act: Block<DelveEvent>, uid: number, at: At): readonly Beat[] => goesFirst(act, at) ?? strikesIn(act, uid, at);

/** What Cracks take of a foe as its turn starts, before it moves. */
const isBite = (x: DelveEvent | Block<DelveEvent>): x is Of<"hp"> & { readonly unit: Extract<UnitRef, { readonly unit: "enemy" }> } => !isBlock(x) && x.e === "hp" && x.cause === "bleeding" && x.delta < 0 && x.unit.unit === "enemy";
/** The bite an act starts with, by the foe it is taken of: one for each, however many things of hers made the Cracks. */
function biteIn(act: Block<DelveEvent>): ReadonlyMap<number, number> {
  const took = new Map<number, number>();
  for (const x of act.children) if (isBite(x)) took.set(x.unit.uid as unknown as number, (took.get(x.unit.uid as unknown as number) ?? 0) - x.delta);
  return took;
}
const fallsIn = (act: Block<DelveEvent>, foe: number): boolean => act.children.some((x) => !isBlock(x) && x.e === "defeated" && x.how !== "fled" && (x.enemy as unknown as number) === foe);
/**
 * Cracks open (2026-12-23, found in The King's fight, where 748 of his health went at once and he fell to the last of it, and
 * nothing was seen or heard of either but a shorter bar): they run on over the body and gape, the number comes out of them,
 * and with the event itself, which is the next cue, the health falls. The blow that ends a boss shakes the whole stage.
 */
function cracksOpen(act: Block<DelveEvent>, bite: ReadonlyMap<number, number>, at: At): readonly Beat[] {
  const off = "level" in at && at.level === "off";
  return [...bite].flatMap(([foe, n]): Beat[] => {
    const hit = { ...lands(foeFigure(foe), n, n), ...(bossOf(foe, at) !== null && fallsIn(act, foe) ? { force: 1 } : {}) };
    return off ? [hit] : [{ beat: "own", move: CRACKS_OPEN, who: foeFigure(foe), n, ms: gapesAfter(n) + HOLD.gape }, { ...hit, after: gapesAfter(n) }];
  });
}
const GEODE_ID = "delve_geode";
/** The parts The King's bar is in, whichever way he comes, and The Geode's. */
const PARTS: Readonly<Record<string, number>> = { [VILLAIN]: KING.parts, [HOUSED]: HOUSE.parts, [GILDED]: GOLD.parts, [GEODE_ID]: GEODE.parts };
/** How many notches of such a bar an event takes it past, `loses` of its health in all; 0 for any other foe. */
function notchesPast(e: Of<"hp">, loses: number, at: At): number {
  const he = e.unit.unit === "enemy" ? asShown(e.unit.uid as unknown as number, at) : undefined;
  const parts = PARTS[he?.enemy ?? ""];
  if (he === undefined || loses <= 0 || parts === undefined) return 0;
  const from = e.after - e.delta;
  return notchesBehind(from - loses, he.maxHp, parts) - notchesBehind(from, he.maxHp, parts);
}
/** A notch of his bar breaks as his health falls past it, and his rows stir (2026-12-23: a man came in two seconds later, and nothing tied the two together). */
const pastNotch = (e: Of<"hp">, loses: number, at: At): readonly Beat[] =>
  notchesPast(e, loses, at) === 0 ? [] : [{ beat: "sound", sound: "course.broke", rate: 1.5, gain: -2 }, ...(e.unit.unit === "enemy" && asShown(e.unit.uid as unknown as number, at)?.enemy === VILLAIN ? [{ beat: "sound", sound: "row.lift", after: 180 } as const] : []),
    // An ore grows in the stone.
    ...(e.unit.unit === "enemy" && asShown(e.unit.uid as unknown as number, at)?.enemy === GEODE_ID ? [{ beat: "sound", sound: "gold.lands", after: 130, rate: 0.55, gain: -2 } as const] : [])];
/** Those of his men who stand there and will step for it at the end of his act. */
function answers(act: Block<DelveEvent>, e: Of<"hp">, at: At): readonly Beat[] {
  if (("level" in at && at.level === "off") || notchesPast(e, [...biteIn(act).values()].reduce((n, x) => n + x, 0), at) === 0) return [];
  const there = new Set((at.view.inner.encounter?.enemies ?? []).map((x) => x.uid as unknown as number));
  return signsOf(act).flatMap((s): Beat[] => (s.kind === "steps" && there.has(s.foe) ? [{ beat: "own", move: KING_NOTCH, who: foeFigure(s.foe), ms: 0 }] : []));
}
/** What the ore she digs takes of The Geode flies off it as her pick lands, as it does where a hit knocks one out (2026-12-24, as asked). */
function oreTakes(cue: EventCue, at: At): readonly Beat[] {
  const lost = courseOf(at.before ?? null)?.seam.all === true ? restOfFire(cue).find(isBite) : undefined;
  return lost === undefined ? [] : [{ ...lands(foeFigure(lost.unit.uid), -lost.delta, -lost.delta), light: true }];
}
/** Its health falls as its Cracks have opened, and then it goes about its act, or goes down. What takes the last of it in her Work, the ore dug out of the Geode, has it go down there and then. */
function bitten(cue: EventCue, at: At): readonly Beat[] {
  const act = cue.within.at(-1), e = cue.event;
  if (!isBite(e)) return [];
  if (act?.block !== "enemyAct") {
    const { list, i } = placeOf(cue), foe = e.unit.uid as unknown as number;
    return [...pastNotch(e, -e.delta, at), ...(list.slice(i + 1).some((x) => isBite(x) && (x.unit.uid as unknown as number) === foe) ? [] : goesDown(cue, foe, at))];
  }
  if (act.children.find(isBite) !== e) return [];
  const uid = actorOf(act, cue.within.slice(0, -1), at), now: Beat = { beat: "hold", ms: 0 };
  return [now, ...pastNotch(e, [...biteIn(act).values()].reduce((n, x) => n + x, 0), at), ...answers(act, e, at), ...[...biteIn(act).keys()].flatMap((foe) => goesDown(cue, foe, at)), ...(uid === null || fallsIn(act, uid) ? [] : startsAct(act, uid, at))];
}
/** Whom a foe she threw a bone hits in her place, hit for hit (2026-12-24, Throw It a Bone). Empty for one who hits her. */
const turnedOnto = (evs: readonly DelveEvent[], uid: number): readonly number[] =>
  evs.flatMap((e, i) => (e.e !== "mech" || !isMech(e, COURSE, "turnsOn") || (e.about?.foe as unknown as number) !== uid ? [] : evs.slice(i + 1).flatMap((h) => (h.e === "hit" && h.target.unit === "enemy" ? [h.target.uid as unknown as number] : [])).slice(0, 1)));
/**
 * The blows of `uid` that fall into the gap of a burnt block (2026-12-24, Burn That Bridge), where every one of them does and
 * he goes to her on his feet: a boss strikes as he does, over it.
 */
function fallsAll(evs: readonly DelveEvent[], uid: number, d: EnemyDef | undefined): readonly Of<"mech">[] {
  const fall = evs.flatMap((e) => (e.e === "mech" && isMech(e, COURSE, "bridged") && (e.about?.foe as unknown as number) === uid ? [e] : []));
  return evs.some((e) => isHeroHit(e) || isMech(e, COURSE, "behind")) || (d !== undefined && BOSS_MOVES[d.id] !== undefined) ? [] : fall;
}
function strikesIn(act: Block<DelveEvent>, uid: number, at: At, struck?: number): readonly Beat[] {
  const who = foeFigure(uid);
  const evs = flat(act);
  const onto = turnedOnto(evs, uid);
  const hits = onto.length > 0 ? onto.length : (struck ?? overCourse(evs));
  const acts = evs.some((e) => !(e.e === "block" && e.delta <= 0) && !(e.e === "hp" && e.cause === "bleeding"));
  const d = actDef(uid, act, at), first = d?.id === GEODE_ID && oreLeft(at) > 0 ? Math.min(hits, oreLeft(at)) : hits;
  if (hits === 0 && !acts && !(d !== undefined && atRest(d, uid, at))) return [];
  const into = "level" in at && at.level === "off" ? undefined : fallsAll(evs, uid, d)[0];
  if (into?.about?.block !== undefined) return [{ beat: "own", move: RUNS_OUT, who, n: into.about.block, ms: HOLD.runsOut }];
  const blow = { beat: "attack", who, at: onto.length > 0 ? [...new Set(onto)].map(foeFigure) : hits > 0 ? [HERO] : [], hits: first, swing: swingOfDef(d), weight: weightOfDef(d) } as const;
  const move = "level" in at && at.level === "off" ? undefined : bossMove(d, evs, uid, at);
  if (move === undefined) return [blow];
  const goes = STRIKES_NOBODY.get(move);
  if (goes !== undefined) return [{ beat: "own", move, who, ms: goes }];
  const stays = hits > 0 ? FROM_HOME.get(move) : undefined;
  return [{ beat: "own", move, who, ms: stays ?? 0 }, stays !== undefined ? { ...blow, swing: "sweep" } : blow];
}

const MASON = "delve_maren", TOR = "delve_tor", DIGGER = "delve_badger", TOAD = "delve_toad";
/** Each boss's moves by their names in the rules (content/foes.ts, content/act2/foes.ts, content/act3/foes.ts). Who is in here goes down in a way of his own (`bossOf`). */
const BOSS_MOVES: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  [TOR]: { Slam: TOR_SLAMS, Gather: TOR_GATHERS, Batter: TOR_RAMS, Hail: TOR_HAILS },
  // These strike as any foe does; his digging in and its gas are told by their own signs.
  [ADDER]: {},
  [DIGGER]: {},
  [TOAD]: {},
  [MASON]: { "First Step": MASON_STEPS, Break: MASON_BREAKS, Spear: MASON_SPEARS, "Call the Watch": MASON_CALLS, "Stand and Jab": MASON_STANDS },
  [VILLAIN]: { "Call the Rows": KING_CALLS, "Stand in the Dark": KING_DARKENS, Blow: KING_STRIKES, "The Great Blow": KING_CRASHES },
  [HOUSED]: { "Come Nearer": HOUSE_NEARS },
  // His fist and how he puts the gold on are his as he strikes and as he strikes nobody (skin/foes.ts).
  [GILDED]: { "The Great Blow": KING_CRASHES },
  // Which it makes is told by the ore left in it: her Work has changed it since the page showed one.
  [GEODE_ID]: {},
};
/** The move of the King's house that strikes nobody, and how long it takes; its steps, its kick and its getting up are told by its own signs (house-beats.ts). */
const STRIKES_NOBODY: ReadonlyMap<string, number> = new Map([[HOUSE_NEARS, HOUSE_MS.nears]]);
/** What a boss does from where he stands, and how long (ms) it takes to go to her by itself. */
const FROM_HOME: ReadonlyMap<string, number> = new Map([[KING_DARKENS, HOLD.bossStays], [KING_CRASHES, HOLD.bossStays], [TOR_HAILS, HOLD.hails], [GEODE_THROWS, HOLD.hails]]);
/** What an act did for him who made it, and whether it drove him out of a stand he had taken. */
type Did = { readonly guard: number; readonly rise: number; readonly hits: number; readonly called: boolean; readonly loosened: boolean; readonly stood: boolean; readonly ore: number };
/** Each boss's move by what it did, where the page did not know its name: only a stand gives Guard, and of the rest only a call raises The King or strikes nobody, whose blow out of the dark is the Blow. */
const BY_DEED: Readonly<Record<string, ((d: Did) => string) | undefined>> = {
  [TOR]: (d) => (d.guard > 0 ? TOR_GATHERS : d.hits > 1 ? TOR_HAILS : TOR_SLAMS),
  [MASON]: (d) => (d.guard > 16 ? MASON_STANDS : d.guard > 0 ? MASON_STEPS : d.called ? MASON_CALLS : d.loosened ? MASON_BREAKS : MASON_SPEARS),
  [VILLAIN]: (d) => (d.guard > 0 ? KING_DARKENS : d.rise > 0 || d.hits === 0 ? KING_CALLS : d.stood ? KING_STRIKES : KING_CRASHES),
  [HOUSED]: () => HOUSE_NEARS,
  [GEODE_ID]: (d) => (d.ore > 0 ? GEODE_THROWS : GEODE_SNAPS),
};
/** The ore her Work has left in the seam as the foes' turn comes. */
function oreLeft(at: At): number {
  const o = at.before ?? null, held = courseOf(o)?.seam.ore ?? 0;
  return o?.turn == null ? held : Math.max(0, held - oreOut(o.turn));
}
/** The Geode has thrown the last of its ore, and goes to her with its lid: a blow of its own, after those. The lid is heard as it comes down on her. */
function thenSnaps(cue: EventCue, at: At): readonly Beat[] {
  const act = cue.within.at(-1), uid = act?.block !== "enemyAct" ? null : actorOf(act, cue.within.slice(0, -1), at), d = uid === null ? undefined : actDef(uid, act!, at);
  if (uid === null || d?.id !== GEODE_ID) return [];
  const { list, i } = placeOf(cue), landed = list.slice(0, i + 1).flatMap(flat).filter(isHeroHit).length - oreLeft(at);
  if (landed > 0) return [{ beat: "sound", sound: "course.stood", rate: 0.5, gain: 3 }, { beat: "sound", sound: "body.stone", rate: 0.6 }];
  if (landed < 0 || !list.slice(i + 1).flatMap(flat).some(isHeroHit)) return [];
  return [...(at.level === "off" ? [] : [{ beat: "own", move: GEODE_SNAPS, who: foeFigure(uid), ms: 0 } as const]), { beat: "attack", who: foeFigure(uid), at: [HERO], hits: 1, swing: swingOfDef(d), weight: weightOfDef(d) }];
}
/** A foe as the page had it when Work was pressed. */
function asShown(uid: number, at: At) {
  const s = at.before?.inner.screen;
  return s?.view === "encounter" ? s.enemies.find((e) => (e.uid as unknown as number) === uid) : undefined;
}
/** The move of a boss the page kept from the turn before, or showed as Work was pressed; undefined where it knew none, or he has lost it. */
const moveKept = (d: EnemyDef, uid: number, at: At): string | undefined => BOSS_MOVES[d.id]?.[ruledMove(d, uid, at) ?? ""];
/** The same by its name in the rules. */
function ruledMove(d: EnemyDef, uid: number, at: At): string | undefined {
  const shown = asShown(uid, at)?.intent, id = at.view.moves?.[uid] ?? (shown?.hesitate === true ? undefined : shown?.action);
  return d.pattern.actions.find((a) => a.id === id)?.name;
}
/** The moves of The King's which may leave nothing in the log: his call, which on turn one brings nobody and raises nothing (content/act3/foes.ts `opener`); his house coming nearer. */
const LEAVES_NOTHING: Readonly<Record<string, readonly string[]>> = { [VILLAIN]: [KING_CALLS], [HOUSED]: [HOUSE_NEARS] };
/** Whether an act with nothing in its log is one of those. Where the page kept no move, it is unless he was seen to have lost his. */
function atRest(d: EnemyDef, uid: number, at: At): boolean {
  const moves = LEAVES_NOTHING[d.id];
  if (moves === undefined) return false;
  if (at.view.moves?.[uid] !== undefined) return moves.includes(moveKept(d, uid, at) ?? "");
  const was = asShown(uid, at);
  return was !== undefined && was.intent?.hesitate !== true;
}
/**
 * Which of his moves a boss makes. An act's own move is not in its log, and the page may not say it before he makes it: the
 * view keeps what the turn before ended on (engine.tsx `fold`). On the first turn after a save is opened it is what the page
 * showed as Work was pressed, or, where the dark hid that, told by what it does.
 */
function bossMove(d: EnemyDef | undefined, evs: readonly DelveEvent[], uid: number, at: At): string | undefined {
  if (d === undefined || BOSS_MOVES[d.id] === undefined) return undefined;
  const named = moveKept(d, uid, at);
  if (named !== undefined) return named;
  const his = (u: UnitRef): boolean => u.unit === "enemy" && (u.uid as unknown as number) === uid, sum = (ns: readonly number[]) => ns.reduce((n, x) => n + Math.max(0, x), 0);
  return BY_DEED[d.id]?.({
    guard: sum(evs.flatMap((e) => (e.e === "block" && his(e.unit) ? [e.delta] : []))), rise: sum(evs.flatMap((e) => (e.e === "status" && e.status === RISE && his(e.unit) ? [e.delta] : []))),
    hits: overCourse(evs), called: evs.some((e) => e.e === "arrived"), loosened: evs.some((e) => e.e === "mech" && signIn(e)?.kind === "loosens"), stood: (asShown(uid, at)?.block ?? 0) > 0,
    ore: d.id === GEODE_ID ? oreLeft(at) : 0,
  });
}

/**
 * Wren's attack for one fire of the course: every hit of hers the fire lands on a foe, the foes in the order they are struck.
 * Her pick is raised in the wind-up and comes down on the first hit's cue. A fire that passes the front foe by (a far
 * hit) is thrown over it: she stepped in through the front wolf's body to strike the one behind it (T7 r1 p1 fixer,
 * 2026-12-09, looker-screen 8). A fire that strikes more than one foe (a light, a spike, the Pail) is a sweep from where
 * she stands: walked to each foe in turn, she stepped onto the front wolf and stood among the pack (T7 r5 fixer,
 * 2026-12-09, looker-first-timer F4). A thing beside the course stands on no block she could walk from, so its one foe
 * is thrown at too (T7 r9, 2026-12-11, ask T4-beside).
 */
function wrensBlow(cue: EventCue, at: At): Beat | null {
  const struck = herBlows(restOfFire(cue)).map((e) => struckBy(e)!);
  if (struck.length === 0) return null;
  const targets = [...new Set(struck.map(foeFigure))];
  const front = at.view.inner.encounter?.enemies.find((e) => e.hp > 0);
  const passes = front !== undefined && !struck.includes(front.uid as unknown as number);
  // A fire that turns its foe to stone is the Pail's daylight, thrown from where she stands, never a pick's blow (T7 r6
  // fixer, 2026-12-09, looker-first-timer F9: for the Pail on one Risen Stone she walked to it and swung her pick).
  const thrown = isBesideFire(cue.event) || restOfFire(cue).some((e) => isMech(e, COURSE, "stoned"));
  return { beat: "attack", who: HERO, at: targets, hits: struck.length, swing: targets.length > 1 ? "sweep" : passes || thrown ? "throw" : "raise", weight: "medium" };
}

/** The foe a cue's event is about, where the log says: the Hesitate just before it, else the next foe struck in its fire. */
function subjectOf(cue: EventCue, struckNext: boolean): number | null {
  const prev = before(cue)[0];
  if (prev?.e === "intent" && prev.hesitate && prev.actor !== null) return prev.actor;
  if (!struckNext) return null;
  for (const e of restOfFire(cue)) {
    if (isMech(e, COURSE, "stoned")) return null;
    if (isFoeHit(e)) return e.target.uid;
  }
  return null;
}

/**
 * A blow of hers that takes nothing from the foe it lands on: a thud, and no number (2026-12-22, the coordinator: "A blow
 * that takes nothing shows no figure: the card stuck in the stone is the answer. Hold that for every foe."). The shell
 * writes a number for every `hit`, so this is no `hit`.
 */
const takesNothing = (foe: number, at: At, breaks?: keyof typeof BREAKS): readonly Beat[] => [
  { beat: "own", move: STOPPED, who: foeFigure(foe), ms: "level" in at && at.level === "off" ? 0 : HOLD.stopped },
  ...(breaks === undefined ? ([{ beat: "sound", sound: "hit.guarded" }] as const) : [{ beat: "own", move: BREAKS_OFF, who: foeFigure(foe), n: BREAKS[breaks].n, ms: 0 } as const, ...BREAKS[breaks].heard]),
];
/** What such a blow may break all the same (2026-12-23), as hard as a blow of `n` (stage.ts), and what it is heard as: the edge that splits a stone was the same dull thud as the two that stuck, and a ring of a shell broke unheard. */
const BREAKS = {
  ring: { n: 14, heard: [{ beat: "sound", sound: "body.shell" }, { beat: "sound", sound: "course.broke", rate: 1.35, gain: -5 }] },
  stone: { n: 23, heard: [{ beat: "sound", sound: "hit.foe" }, { beat: "sound", sound: "course.broke", rate: 0.8 }] },
} as const satisfies Readonly<Record<string, { readonly n: number; readonly heard: readonly Beat[] }>>;

/**
 * The ring turns under the blow that sends a Standing Stone to its back (2026-12-22, the coordinator: "the ring's 0.3 s
 * more a hit goes"): it starts as the blow lands and the replay waits for none of it. The rules' sign comes after the hit.
 */
function turnsRing(cue: EventCue, foe: number, at: At): readonly Beat[] {
  if ("level" in at && at.level === "off") return [];
  const { list, i } = placeOf(cue), rest = list.slice(i + 1);
  const till = rest.findIndex((x) => !isBlock(x) && (isFire(x) || isFoeHit(x)));
  const turns = rest.slice(0, till < 0 ? undefined : till).some((x) => !isBlock(x) && x.e === "mech" && ((s) => s?.kind === "rounds" && s.foe === foe)(signIn(x)));
  return turns ? [{ beat: "own", move: ROUNDS, who: foeFigure(foe), ms: 0 }] : [];
}

/** A blow of hers breaks one who is of stone, or wears it, at two thirds and at one third of its health (skin/boss.ts `brokenAt`): heard with the blow. */
const STONY: ReadonlySet<string> = new Set([TOR, MASON, GEODE_ID]);
function breaksOpen(e: Of<"hit">, at: At): readonly Beat[] {
  if (e.target.unit !== "enemy" || ("level" in at && at.level === "off")) return [];
  const uid = e.target.uid as unknown as number, now = at.view.inner.encounter?.enemies.find((x) => (x.uid as unknown as number) === uid), d = standing(uid, at);
  if (d === undefined || !STONY.has(d.id) || now === undefined) return [];
  // What the blow takes is folded in after it.
  const most = asShown(uid, at)?.maxHp ?? d.hp, left = now.hp - Math.max(0, e.amount - e.absorbed - (e.taken ?? 0));
  return left > 0 && brokenAt(left / most) > brokenAt(now.hp / most) ? [{ beat: "sound", sound: "course.broke", rate: 1.1 }] : [];
}

/**
 * The Great Tor has gone to her and struck, and goes home: each of its strides is heard as it lands, each further off. Its
 * blow holds for `from` ms before it turns, and it strides as the stage has it (`STRIDE`, director.ts).
 */
const TREADS = { from: 360, strides: 4 } as const;
function treadsHome(cue: EventCue, at: At): readonly Beat[] {
  const act = cue.within.at(-1), { list, i } = placeOf(cue);
  if (at.level === "off" || act?.block !== "enemyAct" || list.slice(i + 1).flatMap(flat).some(isHeroHit)) return [];
  const uid = actorOf(act, cue.within.slice(0, -1), at), d = uid === null ? undefined : actDef(uid, act, at);
  if (uid === null || d?.id !== TOR || FROM_HOME.has(bossMove(d, flat(act), uid, at) ?? "") || wrenFalls(cue, at).length > 0) return [];
  return Array.from({ length: TREADS.strides }, (_, k) => ({ beat: "sound", sound: "body.stone", after: TREADS.from + (k + 1) * STRIDE.ms, rate: 0.5, gain: -6 - 2 * k }));
}

/** A blow of `amount` lands, `through` of it to health: a knock and a number, what reached health, or the whole of it `blocked` when Guard and walls took it all. `held`: Guard's part of it, which is said by itself (2026-12-23, as asked: "Held, half held … Foes' Guard too"). */
const lands = (who: FigureId, amount: number, through: number, held = 0): Extract<Beat, { readonly beat: "hit" }> => ({ beat: "hit", who, amount: through > 0 ? through : amount, blocked: amount > 0 && through <= 0, by: null, ...(held > 0 ? { held } : {}) });

/** What of a hit on Wren comes from behind her (mechanics/course/behind.ts), which the rules say on the line before it; 0 for one whole from the front. */
const rearOf = (cue: EventCue): number => {
  const said = before(cue).find((x) => isHeroHit(x) || isMech(x, COURSE, "behind"));
  return said?.e === "mech" ? said.n : 0;
};

/**
 * A hit. One that a part of comes from behind (2026-12-23, as asked: "the second blow lands from the left") is two blows,
 * and this is the second, which her Guard meets first and no wall does: it throws her to the right.
 */
function hitBeat(e: Of<"hit">, rear: number): Beat {
  if (rear > 0) return { ...lands(HERO, rear, rear - Math.min(rear, e.absorbed), Math.min(rear, e.absorbed)), toward: 1 };
  return lands(whoOf(e.target), e.amount, e.amount - (e.taken ?? 0) - e.absorbed, e.absorbed);
}

/**
 * What a choice at an event takes of her health is heard, as it is seen (numbers.tsx `Wound`, bar.tsx `Health`). Regression (a
 * run filmed, 2026-12-23): the anvil's 6 health went off the bar with no sound and nothing on her.
 */
function paysHealth(e: Of<"hp">, at: At): readonly Beat[] {
  if (!losesHealth(e) || !choseAt(at.before?.event, at.obs?.event)) return [];
  const dug = at.level === "off" ? null : dugBy(at.before?.event, at.obs?.event);
  return [{ beat: "sound", sound: "hit.wren", ...(dug === null ? {} : { after: COSTS[dug] }) }];
}
/**
 * What a foe's mark waits for (2026-12-24, as asked: after the number, and only once he is back), ms at Normal: the number of the
 * Guard it has just taken, which stands where the mark comes down till it fades, or its way home from her. The chevrons lay over a "+10",
 * and on the bare floor while the King still stood at her. The replay waits for neither.
 */
const WAITS = { number: numbers.stands - 220, home: 340 } as const;
function markWaits(e: Of<"status">, cue: EventCue, at: At): { readonly after?: number } {
  if (e.unit.unit !== "enemy" || e.delta <= 0 || at.level === "off") return {};
  const uid = e.unit.uid as unknown as number, said = before(cue), act = cue.within.find((b) => b.block === "enemyAct");
  if (said.some((x) => x.e === "block" && x.delta > 0 && x.unit.unit === "enemy" && (x.unit.uid as unknown as number) === uid)) return { after: WAITS.number };
  return act !== undefined && said.some(isHeroHit) && actorOf(act, cue.within.slice(0, cue.within.indexOf(act)), at) === uid ? { after: WAITS.home } : {};
}
const losesHealth = (e: DelveEvent): e is Of<"hp"> => e.e === "hp" && e.unit.unit === "player" && e.delta < 0;
/** Whether the step of a cue loses the run. */
const isLost = (at: At): boolean => {
  const s = at.obs?.inner.screen;
  return s?.view === "over" && s.result === "lost";
};
/** Whether the step of a cue wins a fight that is no boss's, whose own fall ends his. */
function isWon(at: At): boolean {
  const was = at.before?.inner.screen, is = at.obs?.inner.screen;
  return was?.view === "encounter" && is !== undefined && is.view !== "encounter" && !isLost(at) && !was.enemies.some((x) => BOSS_MOVES[x.enemy] !== undefined);
}
/** Whether any foe but `foe` is on his feet as a cue is told. */
const stands = (at: At, foe?: number): boolean => (at.view.inner.encounter?.enemies ?? []).some((x) => (x.uid as unknown as number) !== foe && x.hp > 0);
/** Whether `foe`, who goes down at a cue, is the last of the fight. */
function isLast(cue: EventCue, foe: number, at: At): boolean {
  if (at.level === "off" || !isWon(at) || stands(at, foe)) return false;
  const all = (cue.within[0]?.children ?? [cue.event]).flatMap(flat);
  return !all.slice(all.indexOf(cue.event) + 1).some((x) => x.e === "arrived" || (x.e === "defeated" && (x.enemy as unknown as number) !== foe));
}
/** The blow on Wren that the last foe to fall in a block struck as he fell. */
function lastStrike(block: Block<DelveEvent>): Of<"hit"> | undefined {
  const all = block.children.flatMap(flat), fell = all.findLastIndex((e) => e.e === "defeated"), one = all[fell], after = all.slice(fell + 1);
  return one?.e === "defeated" && lastActOf(after, one.enemy as unknown as number) !== null ? after.findLast(isHeroHit) : undefined;
}
/** The fight is won with the fall a cue tells: `chimes` ms on he lies there, the chime is heard, the lamps flare and the hand goes down (2026-12-23). */
const wonWith = (foe: number, chimes: number): Beat => ({ beat: "own", move: FIGHT_WON, who: foeFigure(foe), n: chimes, ms: 0 });
/** The step of the lesson that is played, or null in any run. */
const lessonAt = (at: At) => (at.obs == null ? null : lessonOf(at.obs.inner.run));
/** The blow that fells the last of them ends the fight's music. In the lesson the next one walks in on it. */
function lastBlow(cue: EventCue, foe: number, at: At): readonly Beat[] {
  if (!isLast(cue, foe, at)) return [];
  const step = lessonAt(at), comes: readonly Beat[] = step === null || lessonNext(step) === null ? [] : [{ beat: "sound", sound: "foe.arrive", after: NEXT_COMES.after }];
  return [{ beat: "own", move: LAST_BLOW, who: foeFigure(foe), ms: 0 }, ...comes];
}

/** Her last health is gone: she goes down with the blow that takes it, on its own cue, or where no blow does, as she loses it; and she lies there. */
function wrenFalls(cue: EventCue, at: At): readonly Beat[] {
  if (at.level === "off" || !isLost(at)) return [];
  const { list, i } = placeOf(cue), e = cue.event, loss = losesHealth(e) ? e : list.slice(i + 1).flatMap(flat).find((x) => losesHealth(x) || x.e === "hit");
  if (loss === undefined || !losesHealth(loss) || loss.after > 0) return [];
  const by = loss === e ? before(cue).find((x) => losesHealth(x) || x.e === "hit") : undefined;
  return by?.e === "hit" && by.target.unit === "player" ? [] : [{ beat: "own", move: WREN_FALLS, who: HERO, ms: 0 }];
}

/** The first of the two: the foe's own blow, from the front, on what Guard is left and her walls. Then what is in the hole strikes, where she stands before it. */
function frontOf(rear: number, cue: EventCue): readonly Beat[] {
  const { list, i } = placeOf(cue), hit = list.slice(i + 1).flatMap(flat).find(isHeroHit);
  if (hit === undefined) return [];
  const front = hit.amount - rear, held = Math.max(0, hit.absorbed - rear), home = cue.within.some((x) => x.block === "enemyAct");
  return [lands(HERO, front, front - (hit.taken ?? 0) - held, held), ...(home ? [{ beat: "attack", who: IN_HOLE, at: [HERO], hits: 1, swing: "sweep", weight: "medium" } as const] : [])];
}

/** The foe whose sign of `kind` on the card `uid` is told next, before any other sign; null where there is none. */
function signNext(cue: EventCue, kind: FoeSign["kind"], uid: number): number | null {
  const { list, i } = placeOf(cue);
  const next = list.slice(i + 1).find((x) => !isBlock(x) && isMech(x, COURSE, "sign"));
  const sign = next === undefined || isBlock(next) || next.e !== "mech" ? null : signIn(next);
  return sign !== null && sign.kind === kind && "card" in sign.on && sign.on.card === uid ? sign.foe : null;
}
/** The foe that gave the card `uid` back in the turn before the one that starts now. */
const givenLast = (view: At["view"], uid: number): number | null =>
  (view.signs ?? []).find((s) => s.turn === turnIn(view) - 1 && s.sign.kind === "gives" && "card" in s.sign.on && s.sign.on.card === uid)?.sign.foe ?? null;
/** The foe that takes a card as it leaves her hand. */
const takerNext = (cue: EventCue, uid: number): number | null => signNext(cue, "takes", uid);

/** The stone the card `uid` stuck in this turn, and whether that split it. */
function stuckIn(view: At["view"], uid: number): { readonly foe: number; readonly split: boolean } | null {
  const said = (view.signs ?? []).flatMap((s) => (s.turn === turnIn(view) ? [s.sign] : []));
  const by = said.find((s) => s.kind === "sticks" && "card" in s.on && s.on.card === uid);
  return by === undefined ? null : { foe: by.foe, split: said.some((s) => s.kind === "splits" && s.foe === by.foe) };
}

/** What the page is told of with no time of its own, before the new hand is dealt. */
const untimed = (x: DelveEvent): boolean => x.e === "turnStarted" || x.e === "shuffled" || x.e === "intent" || x.e === "waveIn" || isMech(x, NOISE, "arrived");

/** How a card goes that leaves as her Work ends, with nothing but such cards still to go: under what is still seen of it (2026-12-24: the page stood still for the hand, a quarter of every turn's wait with the deal). */
function letGo(cue: EventCue, at: At): { readonly beside?: number; readonly behind?: true } {
  // A boss's fall is not to be shared, but by the card used up in the blow that felled him: it goes as that is done, as any does (2026-12-24: it stood in its block till he lay).
  if (underBoss(cue, at)) return cue.event.e === "cardMoved" && cue.event.to === "resolving" ? { beside: 0 } : {};
  const { list, i } = placeOf(cue);
  return cue.within.at(-1)?.block === "endTurn" && list.slice(i).every(goesOff) && at.obs?.inner.screen.view === "encounter" ? { beside: HOLD.lets, behind: true } : {};
}
/** A card or a mark that only leaves, with nothing done by it. */
const goesOff = (x: DelveEvent | Block<DelveEvent>): boolean => !isBlock(x) && ((x.e === "cardMoved" && x.from === "hand") || isMech(x, COURSE, "beside") || isMech(x, NOISE, "marked"));
/** Whether the last thing done before a cue is a boss's fall. */
function underBoss(cue: EventCue, at: At): boolean {
  const { list, i } = placeOf(cue), last = list.slice(0, i).flatMap(flat).findLast((x) => !goesOff(x));
  return last?.e === "defeated" && bossOf(last.enemy as unknown as number, at) !== null;
}

/** Who comes in at the end of the foes' turn by his own feet: he waited past the seam, and has his place in the line. */
const walksIn = (x: DelveEvent, at: At): boolean => x.e === "arrived" && !HEAVES_UP.has(x.def) && !isKing(x.def) && !(at.before?.foes ?? []).some((f) => f.uid === (x.enemy as unknown as number));

/** What is told of a blow on her once it has landed, on its cue; and the card of a wall it broke, on its way to her pile. */
const ofBlow = (x: DelveEvent): boolean => (x.e === "hp" && x.cause === "damage" && x.unit.unit === "player") || (x.e === "block" && x.delta < 0) || ofWall(x) || isMech(x, COURSE, "robbed") || brokenOff(x);
const brokenOff = (x: DelveEvent): boolean => x.e === "cardMoved" && x.from === "exhausted" && x.to === "discard";

/**
 * What the foes' turn ends with goes on under the deal (2026-12-24, the pace of a turn): her new hand comes `HOLD.struckDeals`
 * after their last contact, while she still reels and he is on his way home; `HOLD.actsDeals` into a last act that is no
 * blow; and whoever walks in then walks in under it. Null for a cue anything of theirs is still to be seen after, and where the next turn
 * begins with more than the deal.
 */
function underDeal(cue: Cue<DelveEvent>, at: At): number | null {
  if (cue.t !== "event" && cue.t !== "block") return null;
  const path = cue.t === "event" ? cue.within : [...cue.within, cue.block], outer = path[0], log = at.log ?? [];
  if (outer?.block !== "enemyTurn" && outer?.block !== "turnStart") return null;
  const next = outer.block === "turnStart" ? undefined : log[log.indexOf(outer) + 1];
  const after = [...path.flatMap((b, k) => { const on = path[k + 1] ?? (cue.t === "event" ? cue.event : undefined); return b.children.slice(on === undefined ? 0 : b.children.indexOf(on) + 1).flatMap(flat); }), ...(next !== undefined && isBlock(next) && next.block === "turnStart" ? next.children.flatMap(flat) : [])];
  const deal = after.findIndex((x) => x.e === "cardMoved" && x.to === "hand"), rest = after.slice(0, deal);
  // A sign that the page says with no time of its own.
  const mute = (x: DelveEvent): boolean => cue.t === "event" && x.e === "mech" && x.by === COURSE && x.ev === "sign" && cue.within.at(-1)!.children.includes(x) && signBeats(x, { ...cue, event: x }, at).every((b) => b.beat === "sound");
  if (deal < 0 || !rest.every((x) => untimed(x) || ofBlow(x) || walksIn(x, at) || mute(x))) return null;
  if (cue.t === "event" && (walksIn(cue.event, at) || brokenOff(cue.event))) return rest.some((x) => walksIn(x, at)) || brokenOff(cue.event) ? HOLD.apart : 0;
  return outer.block === "turnStart" ? null : cue.t === "event" && isHeroHit(cue.event) ? HOLD.struckDeals : HOLD.actsDeals;
}

/** The beats of a cue the new hand is dealt under, or what a keepsake gave before it: whoever struck sets out for home when he would have. */
function dealtUnder(beats: readonly Beat[], cue: Cue<DelveEvent>, at: At): readonly Beat[] {
  if (("level" in at && at.level === "off") || beats.every((b) => b.beat === "sound" || b.beat === "turn")) return beats;
  const ms = (cue.t === "event" ? underGift(cue.event, cue.within, at.log ?? []) : null) ?? underDeal(cue, at);
  if (ms === null) return beats;
  const act = cue.t === "event" ? cue.within.at(-1) : undefined, uid = act?.block === "enemyAct" && cue.t === "event" ? actorOf(act, cue.within.slice(0, -1), at) : null;
  const by = uid === null || cue.t !== "event" ? null : weightOf(uid, cue, at);
  return [...beats.map((b) => (b.beat === "hit" && b.home === undefined ? { ...b, home: 220 + windowPause(b.amount, by, b.force) } : b)), { beat: "under", ms }];
}

/** A card moving between the chassis's zones. A laid card leaves the hand from its block; one that stands does not fly. */
function cardBeats(e: Of<"cardMoved">, cue: EventCue, at: At): readonly Beat[] {
  const laid = e.from === "hand" ? at.view.row.find((l) => l.uid === e.card) : undefined;
  const goes = letGo(cue, at);
  if (laid !== undefined) {
    // One that stuck in a stone has left its block already: it stays in the stone, or comes out of the one it split (2026-12-22).
    const stuck = stuckIn(at.view, laid.uid);
    if (stuck !== null) return stuck.split && e.to === "discard" ? [{ beat: "card", uid: e.card, from: ZONE.box(stuck.foe), to: ZONE.discard }] : [];
    // A card that stands leaves the hand for the course as the Work builds it; one used up leaves the fight.
    const to = e.to === "resolving" ? (restOfFire(cue).some((x) => isMech(x, COURSE, "built")) ? undefined : ZONE.exhausted) : ZONE_OF[e.to];
    return to === undefined ? [] : [{ beat: "card", uid: e.card, from: ZONE.block(laid.at), to, ...goes }];
  }
  // What a foe takes from her hand goes to him, and what one who falls had comes from where he fell as she draws (2026-12-22).
  const uid = e.card as unknown as number;
  const taker = e.from === "hand" ? takerNext(cue, uid) : null;
  if (taker !== null) return [{ beat: "own", move: TAKES_TOLL, who: foeFigure(taker), ms: HOLD.toll }, { beat: "card", uid: e.card, from: ZONE.hand, to: ZONE.box(taker) }];
  // By way of the piles, which is how the rules hand it back and nothing to be seen.
  if (e.from !== "hand" && signNext(cue, "gives", uid) !== null) return [];
  const giver = e.from === "window" && e.to === "hand" ? givenLast(at.view, uid) : null;
  if (giver !== null) return [{ beat: "card", uid: e.card, from: ZONE.box(giver), to: ZONE.hand }];
  const from = ZONE_OF[e.from];
  const to = ZONE_OF[e.to];
  return from === undefined || to === undefined || from === to ? [] : [{ beat: "card", uid: e.card, from, to, ...goes }];
}

/** What a foe's own rule moves, takes or lays down on her course, which the page shows as it happens (foe-things.tsx). */
const MOVES: ReadonlySet<string> = new Set(["pushes", "throws", "stone", "takes", "eats", "hands", "turns", "lowers", "digs", "loosens", "frost", "gnaws", "bursts", "spreads", "burns", "sparks", "blows"]);

/** What a foe's own rule does as a blow of its own: in the Work the Hound's bite, the Den Mother's snap, the Watch's spear and the pick in the row, and what one does as it falls. */
const strikes = (s: FoeSign): boolean => s.kind === "bite" || s.kind === "snaps" || s.kind === "spear" || s.kind === "pick" || s.kind === "topples" || s.kind === "jumps" || s.kind === "answers";

/** A felled foe's last act (2026-12-22): from the blow that fells it to its own is one move, which its fall's beat is a part of. */
function lastBeat(sign: FoeSign): LastBeat {
  const who = foeFigure(sign.foe);
  if (sign.kind === "topples" && "foe" in sign.on) return { beat: "own", move: TOPPLES, who, ms: HOLD.topples, last: true, onto: foeFigure(sign.on.foe) };
  return { beat: "own", move: HURLS, who, ms: HOLD.hurls, last: true };
}
/** What comes of the fall of `foe` where the blow at `i` of `list` fells it, or null where it does not. */
function felledBy(list: Log<DelveEvent>, i: number, foe: number): readonly DelveEvent[] | null {
  const rest = list.slice(i + 1), till = rest.findIndex((x) => !isBlock(x) && (isFire(x) || isFoeHit(x) || onFoe(x, foe))), soon = rest.slice(0, till < 0 ? undefined : till).flatMap(flat);
  const fell = soon.findIndex((x) => x.e === "defeated" && x.how !== "fled" && (x.enemy as unknown as number) === foe);
  return fell < 0 ? null : soon.slice(fell + 1);
}
/** A foe goes down as the blow that fells it lands: `n` of its last act, how long that goes on once it has fallen; one that has none falls, a boss in his own way (2026-12-23: it stood up again from the blow, and then lay there from one frame to the next; a boss stood there whole for 300 ms and more). */
function goesDown(cue: EventCue, foe: number, at: At): readonly Beat[] {
  if ("level" in at && at.level === "off") return [];
  const { list, i } = placeOf(cue), after = felledBy(list, i, foe);
  if (after === null) return [];
  const last = lastActOf(after, foe), beat = last === null ? null : lastBeat(last);
  return [beat !== null ? ({ ...beat, n: beat.ms, ms: 0 } as LastBeat) : fall(foe, at), ...lastBlow(cue, foe, at)];
}
/** One goes down from where it stands. `n` of a boss: how far into his fall the pay comes out of him, once he is where he will lie. */
function fall(foe: number, at: At): Beat {
  const boss = bossOf(foe, at), who = foeFigure(foe);
  return boss === null ? { beat: "own", move: FELLED, who, ms: 0 } : { beat: "own", move: BOSS_FALLS, who, n: boss === MASON ? MASON_FALL.floor + 60 : PAYS.boss, ms: 0 };
}
/** Whether the fall a cue tells began under the blow that felled it (`goesDown`). */
function wentDown(cue: EventCue, foe: number): boolean {
  const { list, i } = placeOf(cue), by = list.slice(0, i).findLastIndex((x) => (!isBlock(x) && onFoe(x, foe) && x.amount > 0) || (isBite(x) && (x.unit.uid as unknown as number) === foe));
  return by >= 0 && felledBy(list, by, foe) !== null;
}
/** The content id of a foe of the fight that is one of the bosses, who goes down in his own way; null for any other. */
function bossOf(foe: number, at: At): string | null {
  const was = at.before?.inner.screen, it = was?.view === "encounter" ? was.enemies.find((x) => (x.uid as unknown as number) === foe) : undefined;
  return it !== undefined && BOSS_MOVES[it.enemy] !== undefined ? it.enemy : null;
}
/** The bosses who lie still by the time what the fight pays is in, 2.4 s after the blow (each one's `FALL`, skin/). */
const FALLS_SHORT: ReadonlySet<string> = new Set([DIGGER, ADDER, TOAD, GEODE_ID, TOR]);

/** Whether the sign at `i` is a part of `foe` breaking out in the Work (`erupts`), before he strikes; `last`: and nothing more of it follows. */
function brokeOut(list: Log<DelveEvent>, i: number, foe: number, last = false): boolean {
  const his = (x: Log<DelveEvent>[number]): FoeSign | null => { const s = isBlock(x) || x.e !== "mech" ? null : signIn(x); return s?.foe === foe ? s : null; };
  const over = (x: Log<DelveEvent>[number]): boolean => !isBlock(x) && (isFire(x) || isHeroHit(x));
  const from = list.slice(0, i + 1).findLast((x) => over(x) || his(x)?.kind === "erupts");
  if (from === undefined || his(from) === null) return false;
  const then = last ? list.slice(i + 1).find((x) => over(x) || his(x) !== null) : undefined;
  return then === undefined || his(then) === null;
}

/** The King's gold (gold-moves.ts): what a hit knocks off him, a card's (`card`) or not, and what is hung on him. */
function goldBeats(sign: FoeSign, card: boolean, off: boolean): readonly Beat[] {
  const who = foeFigure(sign.foe), own = (move: string, ms: number): Beat => ({ beat: "own", move, who, n: giltAt(sign.n ?? 0, sign.whole ?? 0), ms: off ? 0 : ms });
  if (sign.kind === "chips") return [...(card ? [{ beat: "own", move: STOPPED, who, ms: off ? 0 : HOLD.stopped } as const] : []), own(GOLD_CHIPS, 0), { beat: "sound", sound: "hit.guarded" }];
  return [sign.kind === "gilds" ? own(GOLD_GILDS, GOLD_MS.hangs / 2) : own(GOLD_PATCHED, GOLD_MS.hangs)];
}

/** Whether a sign is the Gas Toad's gas going off, by a card of hers or by itself. */
const isBlast = (s: FoeSign | null): boolean => s?.kind === "sparks" || s?.kind === "blows";
/**
 * The gas goes off (2026-12-24, as asked: fire from the lit block to the sac): a beat for each block it lies over, the nearest
 * to what lit it first. By itself it catches at the end that is hers. The fire has the hold every sign of a foe has (skin/gas-fire.ts).
 */
function gasCatches(sign: FoeSign, cue: EventCue, at: At): readonly Beat[] {
  const toad = isBlast(sign) ? courseOf(at.before ?? null)?.foes.find((f) => f.uid === sign.foe) : undefined;
  if (toad === undefined) return [];
  const told = (at.log ?? []).flatMap(flat), done = told.slice(0, told.indexOf(cue.event)).flatMap((x) => (x.e === "mech" ? (signIn(x) ?? []) : []));
  const gas = gasNow(toad, done), by = "card" in sign.on ? standsAt(sign.on.card, at) : undefined, from = gas.find((b) => b >= (by ?? 0)) ?? gas[0] ?? 0;
  return gas.toSorted((a, b) => Math.abs(a - from) - Math.abs(b - from)).map((n) => ({ beat: "own", move: GAS_CATCHES, who: foeFigure(sign.foe), n, ms: 0 }));
}
/** What of the blast comes back to her lands with this hit. */
function gasScorches(e: Of<"hit">, cue: EventCue, at: At): readonly Beat[] {
  if (e.attack || e.target.unit !== "player" || at.level === "off") return [];
  const said = before(cue).find((x) => isMech(x, COURSE, "sign")), sign = said?.e === "mech" ? signIn(said) : null;
  return sign === null || !isBlast(sign) ? [] : [{ beat: "own", move: GAS_SCORCHES, who: foeFigure(sign.foe), ms: 0 }];
}

/** A foe's own rule at work (mechanics/types.ts `FoeSign`): a blow is struck as any foe's, its hits those that follow it. */
function signBeats(e: Of<"mech">, cue: EventCue, at: At): readonly Beat[] {
  const sign = signIn(e);
  if (sign === null) return [];
  const { list, i } = placeOf(cue), act = cue.within.at(-1);
  const hitsNext = (): number => {
    const next = list.slice(i + 1).findIndex((x) => !isBlock(x) && (isFire(x) || isMech(x, COURSE, "sign")));
    return list.slice(i + 1, next < 0 ? undefined : i + 1 + next).flatMap(flat).filter(isHeroHit).length;
  };
  const off = "level" in at && at.level === "off";
  const strikesNow = (): Beat => {
    const next = list[i + 1];
    if (!off && next !== undefined && !isBlock(next) && next.e === "mech" && isMech(next, COURSE, "bridged") && next.about?.block !== undefined && bossOf(sign.foe, at) === null) return { beat: "own", move: RUNS_OUT, who: foeFigure(sign.foe), n: next.about.block, ms: HOLD.runsOut };
    const hits = hitsNext(), d = standing(sign.foe, at);
    return { beat: "attack", who: foeFigure(sign.foe), at: hits > 0 ? [HERO] : [], hits, swing: sign.kind === "bite" || sign.kind === "snaps" ? "bite" : swingOfDef(d), weight: weightOf(sign.foe, cue, at) };
  };
  // The King's Digger breaks out in the Work: up through the block, what stood there goes down and a stone lies there, and with the last of it he strikes.
  if (brokeOut(list, i, sign.foe)) {
    const rises: readonly Beat[] = off || sign.kind !== "erupts" || !("block" in sign.on) ? [] : [{ beat: "own", move: COMES_UP, who: foeFigure(sign.foe), n: sign.on.block, ms: HOLD.comesUp }];
    return brokeOut(list, i, sign.foe, true) ? [...rises, strikesNow()] : rises;
  }
  // The King strikes back in the Work (2026-12-28): his staff comes up under the card that hurt him, a piece of his house falls onto it, and in gold he goes for her himself.
  if (sign.kind === "answers" && !off) {
    const he = asShown(sign.foe, at)?.enemy, n = "card" in sign.on ? standsAt(sign.on.card, at) : undefined, who = foeFigure(sign.foe);
    if (n !== undefined && he === HOUSED) return [{ beat: "own", move: HOUSE_LOSES, who, n, ms: HOUSE_MS.loses }];
    if (n !== undefined && he === VILLAIN) return [{ beat: "own", move: KING_HEAVES, who, n, ms: HOLD.heaves }];
  }
  if (OF_HOUSE.has(sign.kind)) return houseBeats(sign, list.flatMap((x) => (isBlock(x) || x.e !== "mech" ? [] : [signIn(x)])).filter((s): s is FoeSign => s?.foe === sign.foe && OF_HOUSE.has(s.kind)), off ? HOLD.moves : null);
  if (act !== undefined && sign.kind === "treads") return treadBeats(sign, act, hitsNext(), at);
  if (act !== undefined && openersOf(act, at).includes(sign) && opens(act, at)) return opened(act, sign, at);
  if (MOVES.has(sign.kind)) {
    // Everything the one foe does so is seen at once, and the replay waits on the last of it.
    const after = list[i + 1], then = after === undefined || isBlock(after) || after.e !== "mech" ? null : signIn(after);
    return [...(off ? [] : gasCatches(sign, cue, at)), ...(then !== null && then.foe === sign.foe && MOVES.has(then.kind) ? [] : [{ beat: "hold", ms: HOLD.moves } as const])];
  }
  if (sign.kind === "sets") return off || !("block" in sign.on) ? [] : [{ beat: "own", move: KING_SETS, who: foeFigure(sign.foe), n: sign.on.block, ms: 0 }];
  if (sign.kind === "cracks") return [{ beat: "own", move: GOES_UNDER, who: foeFigure(sign.foe), ms: off ? 0 : HOLD.under }];
  if (sign.kind === "beds" || sign.kind === "wakes") return [{ beat: "own", move: sign.kind === "beds" ? DIGS_IN : WOKEN_UP, who: foeFigure(sign.foe), ms: off ? 0 : HOLD[sign.kind] }];
  // The ore her hit knocks out of it takes its health there and then: the bar falls with the event after.
  if (sign.kind === "knocks") return [lands(foeFigure(sign.foe), sign.off ?? 0, sign.off ?? 0)];
  if (sign.kind === "empties") return [{ beat: "own", move: GEODE_OPENS, who: foeFigure(sign.foe), ms: off ? 0 : HOLD.gapes }];
  if (sign.kind === "fills") return off ? [] : [{ beat: "own", move: GEODE_FILLS, who: foeFigure(sign.foe), ms: HOLD.fills }];
  if (sign.kind === "chips" || sign.kind === "gilds" || sign.kind === "patched") return goldBeats(sign, stoppedBy(e) !== null, off);
  if (stoppedBy(e) !== null) {
    const next = list[i + 1], then = next === undefined || isBlock(next) || next.e !== "mech" ? null : signIn(next);
    return takesNothing(sign.foe, at, sign.kind === "ring" ? "ring" : then?.kind === "splits" && then.foe === sign.foe ? "stone" : undefined);
  }
  if (!strikes(sign)) return [];
  // What one does as it falls is on its way since it fell (`lastBeats`), and lands now. With motion off it is seen on Wren alone, after a moment to read its line.
  if (list.slice(0, i).flatMap(flat).some((x) => x.e === "defeated" && (x.enemy as number) === sign.foe)) return off ? [{ beat: "hold", ms: HOLD.moves }] : [];
  return [strikesNow()];
}

function mechBeats(e: Of<"mech">, cue: EventCue, at: At): readonly Beat[] {
  if (e.by === NOISE) return noiseBeats(e, at);
  if (e.by !== COURSE) return [];
  switch (e.ev) {
    case "fired":
    case "acted": {
      const blow = wrensBlow(cue, at);
      // With motion off nothing waits for a wind-up (the maintainer's ruling on ask T7-off-pace, LN39 (1)): read where
      // the shell's cue table gives the level, and before it does the hold stands as it was.
      const off = "level" in at && at.level === "off";
      if (blow === null && waitsOn(e, placeOf(cue).list, at)) return [];
      // The card's own act (BRIEF 5.99, 2026-12-22): she goes where it acts and does what it says, and its blow lands, or its
      // work is done, as the hold ends (plays.ts).
      const act = off ? null : playOf(e, placeOf(cue).list, at), lands: readonly Beat[] = !off && runAt(cue)?.last === true ? [{ beat: "own", move: ROW_LANDS, who: HERO, ms: 0 }] : [];
      if (act !== null) return [act, { beat: "hold", ms: act.plan.lead }, ...(blow === null ? [] : [blow]), ...lands];
      return blow === null ? [{ beat: "hold", ms: HOLD.fire }, ...lands] : [{ beat: "hold", ms: off ? 0 : HOLD.strike }, blow, ...lands];
    }
    case "dug":
    case "quiet": {
      // Dug by the card on the face: the dig is the first thing its fire does.
      const dig = before(cue)[0];
      // Her act is a dig already where her card is known (plays.ts): the pose is for a stage that plays none.
      const acted = dig?.e === "mech" && playOf(dig, placeOf(cue).list, at) !== null && !("level" in at && at.level === "off");
      return [...(dig !== undefined && isFire(dig) && !acted ? [{ beat: "pose", who: HERO, pose: "contact" } as const] : []), ...oreHeld(HOLD.dig, e, at), ...oreTakes(cue, at), ...heardBeats(e, at)];
    }
    case "mended":
    case "walled": {
      if (e.ev === "mended" && !feedsWall(e)) return [];
      // Of several blows that come from both sides (2026-12-23) the wall's part is told with each, and held for on the last: a
      // Crawler's three took two seconds and a half.
      const { list, i } = placeOf(cue);
      // Its part of a blow that is seen to land is told as that lands (2026-12-23: it cracked a third of a second after the blow).
      const said = before(cue), hit = said.findIndex(isHeroHit);
      if (hit >= 0 && cameUp(said[hit + 1]) !== "holds" && said.slice(0, hit).every((x) => x.e !== "mech" || ofWall(x))) return [];
      return list.slice(i + 1).flatMap(flat).some((x) => isMech(x, COURSE, "behind")) ? [] : [{ beat: "hold", ms: HOLD.wall }];
    }
    // A foe's hit falls into a burnt block's gap (2026-12-24, Burn That Bridge), and he with it. A boss has struck over it, and
    // one who snaps back at her has her beside him: that is the end of their blow.
    case "bridged": {
      const act = cue.within.at(-1), foe = e.about?.foe as unknown as number, prev = before(cue)[0], came = prev?.e === "mech" ? signIn(prev) : null;
      const nth = "level" in at && at.level === "off" ? -1 : act?.block === "enemyAct" ? fallsAll(flat(act), foe, actDef(foe, act, at)).indexOf(e) : came?.foe === foe && bossOf(foe, at) === null ? 0 : -1;
      if (nth < 0) return [{ beat: "hit", who: HERO, amount: 0, blocked: false, by: null, light: true }];
      return [nth === 0 ? { beat: "own", move: FALLS_IN, who: foeFigure(foe), ms: FALLS_FOR } : { beat: "own", move: FALLS_AGAIN, who: foeFigure(foe), ms: HOLD.fallsAgain }];
    }
    case "rolled":
      return "level" in at && at.level === "off" || e.about?.block === undefined ? [] : [{ beat: "own", move: CART_ROLLS, who: HERO, n: e.about.block, ms: HOLD.cart }];
    case "gone":
      return "level" in at && at.level === "off" ? [] : [{ beat: "own", move: CLOSES_UP, who: HERO, ms: HOLD.closesUp }];
    case "wallHits": {
      const { foe, block } = e.about ?? {};
      if (foe === undefined || block === undefined || ("level" in at && at.level === "off")) return [];
      // A shut shell says once a Work what it stops of one thing (mechanics/course/foes/shell.ts), so a wall's second stone
      // has neither hit nor sign after it: it is stopped as plainly as the first.
      const { list, i } = placeOf(cue);
      const next = list.slice(i + 1).find((x) => !isBlock(x) && (isFire(x) || isFoeHit(x) || isMech(x, COURSE, "wallHits") || isMech(x, COURSE, "sign")));
      const met = next !== undefined && !isBlock(next) && (isFoeHit(next) || isMech(next, COURSE, "sign"));
      return [{ beat: "own", move: STONE_FROM, who: foeFigure(foe as unknown as number), n: block, ms: HOLD.wallHits }, ...(met && isFoeHit(next) ? [{ beat: "own", move: STONE_HITS, who: foeFigure(foe as unknown as number), n: next.amount + next.absorbed, ms: 0 } as const] : []), ...(met ? [] : takesNothing(foe as unknown as number, at))];
    }
    // The card on the heap goes, and the tool is seen to be worked (2026-12-24).
    case "heaped":
    case "reworked":
      return "level" in at && at.level === "off" ? [] : [{ beat: "hold", ms: HOLD.laidOn }];
    case "downed":
      return e.about?.block === undefined || ("level" in at && at.level === "off") ? [] : [{ beat: "own", move: JOB_DONE, who: HERO, n: e.about.block, ms: HOLD.downed }];
    case "loosed":
      // Struck Lode's ore shaken loose: its block stays lit for it (the page's `view.fired` is still Struck Lode's).
      return oreHeld(HOLD.loosed, e, at);
    case "putBack":
      return oreHeld(HOLD.dig, e, at);
    case "packed":
      if (e.about?.foe !== undefined) return [{ beat: "own", move: SPILLS, who: foeFigure(e.about.foe as unknown as number), n: e.n, ms: HOLD.spills }];
      return oreHeld(HOLD.packed, e, at);
    case "passedOn": {
      const to = e.about?.foe as number | undefined;
      const { list, i } = placeOf(cue);
      const fell = list.slice(0, i).flatMap(flat).findLast((x) => x.e === "defeated");
      return to === undefined ? [] : [{ beat: "own", move: CRACKS_ON, who: foeFigure(fell?.e === "defeated" ? (fell.enemy as number) : to), n: to, ms: "level" in at && at.level === "off" ? 0 : HOLD.cracksOn }];
    }
    case "rang": {
      const prev = before(cue)[0];
      return [...(prev !== undefined && isMech(prev, COURSE, "loosed") ? [] : [{ beat: "hold", ms: HOLD.ring } as const]), ...heardBeats(e, at)];
    }
    case "beside": {
      const { card, block } = e.about ?? {};
      return card === undefined || block === undefined ? [] : [{ beat: "card", uid: card as unknown as number, from: ZONE.block(block), to: ZONE.beside, ...letGo(cue, at) }];
    }
    case "snapped": {
      // The foe a card just struck strikes back at once. One the same Work fells later is gone from the newest
      // observation: a snap is a bite back.
      const hit = before(cue).find(isFoeHit);
      if (hit === undefined) return [];
      const uid = hit.target.uid;
      const d = standing(uid, at);
      const own: readonly Beat[] = d?.id !== TOR || ("level" in at && at.level === "off") ? [] : [{ beat: "own", move: TOR_SNAPS, who: foeFigure(uid), ms: 0 }];
      // One she threw a bone snaps at the front foe.
      const onto = turnedOnto(restOfFire(cue), uid)[0];
      return [...own, { beat: "attack", who: foeFigure(uid), at: [onto === undefined ? HERO : foeFigure(onto)], hits: 1, swing: d === undefined ? "bite" : swingOfDef(d), weight: weightOf(uid, cue, at) }];
    }
    case "behind":
      return frontOf(e.n, cue);
    case "sign":
      return signBeats(e, cue, at);
    case "stoned":
    case "shied": {
      const uid = subjectOf(cue, e.ev === "stoned");
      return uid === null ? [] : [{ beat: "status", who: foeFigure(uid), glyph: e.ev === "stoned" ? STONE : SHY, delta: 1 }];
    }
    default:
      return [];
  }
}

/** When a card on its way to a block is heard to land, ms after it leaves: the shell flies it 200 (stage/timing.ts `card`), and it is on the stone a frame or two before the end. 2026-12-23: it was heard as it left the hand. */
const LANDS = 170;
/**
 * A card stands on one, two or three blocks, and a wide one is heard to be wide (2026-12-23, as asked): it comes down
 * deeper, and its feet one after the other, the first the loudest.
 */
const FEET = { apart: 70, wide: [{ rate: 1, gain: 0 }, { rate: 0.9, gain: -1 }, { rate: 0.8, gain: -1 }], softer: [0, -5, -8] } as const;
function laidDown(wide: number, after: number): readonly Beat[] {
  const feet = Math.min(Math.max(wide, 1), 3), { rate, gain } = FEET.wide[feet - 1]!;
  return FEET.softer.slice(0, feet).map((softer, i) => ({ beat: "sound", sound: "row.lay", after: after + i * FEET.apart, ...(feet === 1 ? {} : { rate: rate * (1 - 0.06 * i), gain: gain + softer }) }) as const);
}

/** Whether the step being laid out now is a drop's. */
let dropped = false;

/**
 * Makes a drop's step (`act`, which lays its replay out before it returns). The card, the row and the forecast stand as
 * the drop leaves them already (the page's what-if), so its replay has no beat: a flight from the hand would show the
 * row and its numbers as they were before the drop for a third of a second. It is on the stone, and is heard at once.
 */
export function setDown(act: () => void): void {
  dropped = true;
  try {
    act();
  } finally {
    dropped = false;
  }
}

function eventBeats(cue: EventCue, at: At): readonly Beat[] {
  const e = cue.event;
  if (e.e === "row") {
    if (e.card === null || e.from === null || e.to === null) return [];
    const laid = (after: number): readonly Beat[] => (e.to?.startsWith("block:") === true ? laidDown(at.before?.turn?.widths[e.card!] ?? 1, after) : []);
    if (dropped) return laid(0);
    return [{ beat: "card", uid: e.card, from: e.from, to: e.to }, ...laid(at.level === "off" ? 0 : LANDS), ...(e.back ?? []).map((l): Beat => ({ beat: "card", uid: l.uid, from: ZONE.block(l.at), to: ZONE.hand }))];
  }
  // What a foe set there is none of her cards: its own sign has its beat (house-beats.ts).
  if ((e.e === "cardGained" || e.e === "cardRemoved") && e.foes === true) return [];
  switch (e.e) {
    case "walk":
      return walkBeats(at.level ?? "light");
    case "left":
      return leftBeats(at.before, at.level ?? "light", nightFalls(at.before, at.obs));
    case "cardGained":
    case "relic":
      // What a keepsake makes as the next fight opens is no prize, though the step began on the page of prizes.
      return at.before?.inner.screen.view === "reward" && at.view.inner.encounter == null ? gainBeats(e, at.before, at.obs, at.level ?? "light") : handedBeats(e, at);
    case "cardUpgraded":
      // A copy that goes up with it is of the same blow.
      return upAsCopy(e, before(cue), at.before) ? [] : raiseBeats(e, at.before, at.level ?? "light");
    case "cardRemoved":
      return handedBeats(e, at);
    case "gold":
      // What a fight won gives is heard as each piece lands (won.tsx), and so is what a tin holds, or a pan is worth.
      if (cue.within.at(-1)?.block === "reward") return [];
      return e.delta > 0 && at.level !== "off" && paysOut(dugBy(at.before?.event, at.obs?.event)) ? goldLands(e.delta) : handedBeats(e, at);
    case "mech":
      return mechBeats(e, cue, at);
    case "hit":
      if (!isFoeHit(e)) return [...(cameUp(before(cue)[0]) === "holds" ? [] : [hitBeat(e, rearOf(cue))]), ...gasScorches(e, cue, at), ...wrenFalls(cue, at), ...goesOn(cue, at), ...thenSnaps(cue, at), ...treadsHome(cue, at), ...(e.target.unit === "enemy" ? goesDown(cue, e.target.uid as unknown as number, at) : [])];
      return [...(e.amount === 0 ? takesNothing(e.target.uid as unknown as number, at) : [hitBeat(e, 0)]), ...turnsRing(cue, e.target.uid as unknown as number, at), ...breaksOpen(e, at), ...goesDown(cue, e.target.uid as unknown as number, at)];
    case "block":
      return e.delta > 0 ? [{ beat: "guard", who: whoOf(e.unit), amount: e.delta }] : [];
    case "status":
      return [{ beat: "status", who: whoOf(e.unit), glyph: e.status, delta: e.delta, ...markWaits(e, cue, at) }];
    case "hp":
      return e.cause === "heal" && e.delta > 0 ? [{ beat: "heal", who: whoOf(e.unit), amount: e.delta }] : isBite(e) ? bitten(cue, at) : [...(e.cause === "damage" ? pastNotch(e, -e.delta, at) : []), ...wrenFalls(cue, at), ...paysHealth(e, at)];
    case "triggered":
      return e.by.src === "relic" && !("level" in at && at.level === "off") ? giftBeats(cue.within, placeOf(cue), at.log ?? []) : [];
    case "shuffled": {
      // The deck of a fight with the Great Tor is shuffled as it stands, and the deal follows: it was heard under the hill coming up (2026-12-23).
      const prev = before(cue)[0];
      return prev?.e === "arrived" && HEAVES_UP.has(prev.def) && at.level !== "off" ? [{ beat: "sound", sound: "card.shuffle", after: HOLD.rises - SHUFFLES, instead: true }] : [];
    }
    case "arrived":
      // One a Mender got up stands up where it lay (skin/stage.ts); one called in walks in, though it too has its place in the line.
      if ((at.view.falls?.[e.enemy as unknown as number] ?? 0) > 0 || (at.before?.foes ?? []).some((f) => f.uid === (e.enemy as unknown as number))) return [{ beat: "own", move: GETS_UP, who: foeFigure(e.enemy), ms: HOLD.up }, { beat: "sound", sound: "foe.arrive" }];
      // The King comes out of his gate, or in his house from beyond the stage, and the first stamps of the fight wait for him. A press goes on to where he stands.
      if (isKing(e.def) && !("level" in at && at.level === "off")) return [{ beat: "arrive", who: foeFigure(e.enemy), from: "right", by: { pose: KING_COMES, ms: COMES.ms } }, { beat: "own", move: (e.def as string) === HOUSED ? HOUSE_COMES : KING_COMES, who: foeFigure(e.enemy), ms: 0 }, { beat: "hold", ms: COMES.ms, press: "ends" }];
      if ((e.def as string) === ADDER && !("level" in at && at.level === "off")) return [{ beat: "arrive", who: foeFigure(e.enemy), from: "right", by: { pose: ADDER_COMES, ms: SLIDES.ms, waits: SLIDES.waits, behind: true } }];
      // Who a Work's noise woke comes up out of his hollow; who waited walks in, as a turn starts.
      if (wokenHere(cue)) return wokenBeats(foeFigure(e.enemy));
      // Whom she sent down in the fight before falls in from over it.
      if (sentDown(cue)) return [{ beat: "arrive", who: foeFigure(e.enemy), from: "right", by: { pose: DROPS_IN, ms: DROPS.falls + DROPS.bends, waits: DROPS.falls } }];
      if (HEAVES_UP.has(e.def) && !("level" in at && at.level === "off")) return [{ beat: "own", move: TOR_RISES, who: foeFigure(e.enemy), ms: HOLD.rises }];
      if (COMES_ITS_WAY.has(e.def) && !("level" in at && at.level === "off")) return [{ beat: "arrive", who: foeFigure(e.enemy), from: "right", by: { pose: BOSS_COMES, ms: HOLD.arrives } }, { beat: "own", move: BOSS_COMES, who: foeFigure(e.enemy), ms: 0 }];
      const calls = cue.within.some((x) => x.block === "enemyAct" && x.label === defById(MASON)?.name) && !("level" in at && at.level === "off");
      const mason = calls ? at.view.inner.encounter?.enemies.find((x) => standing(x.uid as unknown as number, at)?.id === MASON) : undefined;
      return [...(mason === undefined ? [] : [{ beat: "own", move: MASON_RINGS, who: foeFigure(mason.uid), ms: 0 } as const]), { beat: "arrive", who: foeFigure(e.enemy), from: "right", ...onLegs(e.def, e.enemy as unknown as number, at) }];
    case "defeated": {
      const { list, i } = placeOf(cue), last = "level" in at && at.level === "off" ? null : lastActOf(list.slice(i + 1).flatMap(flat), e.enemy as unknown as number);
      const uid = e.enemy as unknown as number, ends = isLast(cue, uid, at);
      // What it does last lands, and takes as long as the page waits.
      if (last !== null) return [lastBeat(last), ...(ends ? [wonWith(uid, lastBeat(last).ms + HOLD.struck)] : [])];
      const down = e.how === "fled" && list.slice(0, i).some((x) => dropsHim(x, uid));
      const falls: Beat = { beat: "defeat", who: foeFigure(e.enemy), how: e.how === "fled" ? "flee" : "fall", weight: weightOf(e.enemy, cue, at), ...(down ? { by: { pose: GOES_DOWN, ms: HANGS_OVER + FALLS_FOR, ...(list.slice(i + 1).some((x) => !isBlock(x) && x.e === "defeated" && list.some((y) => dropsHim(y, x.enemy as unknown as number))) ? { waits: HOLD.nextDrops } : {}) } } : {}) };
      const began = falls.how !== "flee" && wentDown(cue, uid), gone = began ? HOLD.struck : 0;
      const won: readonly Beat[] = ends ? [...(began ? [] : lastBlow(cue, uid, at)), wonWith(uid, (lessonAt(at) !== null ? HOLD.struck : HOLD.chimes) - gone), { beat: "hold", ms: HOLD.won - gone, press: "over" }] : [];
      if (falls.how === "flee" || ("level" in at && at.level === "off")) return [falls, ...won];
      const lies = began ? [falls] : [falls, fall(uid, at)];
      const boss = bossOf(uid, at);
      if (boss === null) return [...lies, ...won];
      const leave = list.slice(i + 1).flatMap(flat).filter((x) => x.e === "defeated" && x.how === "fled").length;
      return [...lies, { beat: "hold", ms: Math.max(HOLD.bossFallsLeast, (FALLS_SHORT.has(boss) ? HOLD.bossFallsShort : HOLD.bossFalls) - leave * HOLD.leaves), press: "over" }];
    }
    case "cardMoved":
      return cardBeats(e, cue, at);
    case "turnStarted":
      return [{ beat: "turn", who: HERO }, ...houseLifts(at), ...callsAnew(at)];
    case "encounterStarted":
      // The first night has fallen on the page before, and she stands where the fight has her: its picture stays, and what that took longer is not waited for again.
      return nightFalls(at.before, at.obs) && at.level !== "off" ? [{ beat: "cut", same: true }, { beat: "hold", ms: CUT - NIGHT_MORE }] : [{ beat: "cut" }, ...bossNears(e.case, at)];
    case "day":
      // The night fell in her page's own time: nothing is left to cut to, and a press that ended it is not followed by a page that stands still.
      // The next act is heard as its page comes, and no sooner (2026-12-24: it began under the page before, half a second ahead).
      return [nightFalls(at.before, at.obs) && at.level !== "off" ? { beat: "cut", same: true } : { beat: "cut" }, ...((at.log ?? []).flatMap(flat).some((x) => x.e === "actStarted") ? [{ beat: "sound", sound: "act.deeper", after: at.level === "off" ? 0 : SEEN_IN } as const] : [])];
    case "encounterEnded":
    case "runEnded":
      return [{ beat: "cut" }];
    default:
      return [];
  }
}

/** The King's house has a foot up over her blocks from the start of her turn on, or, while it lies, the leg it kicks with drawn back. */
function houseLifts(at: At): readonly Beat[] {
  const house = "level" in at && at.level === "off" ? undefined : courseOf(at.obs ?? null)?.foes.find((f) => f.ask === "kinghouse" && (f.at ?? f.next) !== undefined);
  return house === undefined ? [] : [{ beat: "own", move: house.down === true ? HOUSE_DRAWS : HOUSE_LIFTS, who: foeFigure(house.uid), ms: 0 }];
}

/** The Foreman calls the number of her new turn as that starts, where it is another than the last. */
function callsAnew(at: At): readonly Beat[] {
  if ("level" in at && at.level === "off") return [];
  const was = new Map(courseOf(at.before ?? null)?.foes.map((f) => [f.uid, f.n]));
  return (courseOf(at.obs ?? null)?.foes ?? []).flatMap((f) => (f.ask !== "foreman" || f.n === undefined || (was.get(f.uid) ?? f.n) === f.n ? [] : [{ beat: "own", move: CALLS_ANEW, who: foeFigure(f.uid), n: f.n, ms: 0 }]));
}

/** Those on four legs that go heavily, however many there are, and those that never do. */
const HEAVY: ReadonlySet<string> = new Set(["delve_bear", "delve_thaw", "delve_dam"]), LIGHT: ReadonlySet<string> = new Set(["delve_gnawer"]);
/** The men by what they weigh and carry, the heaviest first. */
const MEN_BY_WEIGHT: readonly string[] = ["delve_hod", "delve_delver", "delve_delver2", "delve_bearer", "delve_toll", "delve_watch", "delve_noonman", "delve_household", "delve_hallminer", "delve_tender2", "delve_tender", "delve_hornblower"];
/** Everybody in the fight before this step or after it, by uid: also who comes in later in it, and who falls in it. */
function everybody(at: At): ReadonlyMap<number, string> {
  const inFight = (o: Observation | undefined) => (o?.screen.view === "encounter" ? o.screen.enemies : []).map((x) => [x.uid as unknown as number, x.enemy as string] as const);
  return new Map([...inFight(at.before?.inner), ...inFight(at.obs?.inner)]);
}
/**
 * One on legs comes in on them (gaits.ts), and no two of a pair alike (2026-12-24, as asked: "first heavy and slow, second
 * quicker and lower"; of men, "one heavy and one light": the heaviest of those there tramps in, or the first of two that
 * weigh the same, and the others come in light). Who comes to a boss comes by the boss's own way (skin/king.ts). The
 * Foreman has a way of his own (gaits.ts `HAULS`).
 */
function onLegs(def: string, uid: number, at: At): { readonly by?: OwnMove } {
  if (("level" in at && at.level === "off") || BOSS_MOVES[def] !== undefined) return {};
  if (hauls(def)) return { by: { pose: walksAs("hauls"), ms: HAULS.in.ms, waits: HAULS.in.waits, behind: true } };
  const by = (goes: Goes): { readonly by: OwnMove } => ({ by: { pose: walksAs(goes), ms: GAITS[goes].ms, waits: GAITS[goes].waits, behind: true } });
  if (onFours(def)) {
    const before = (at.view.inner.encounter?.enemies ?? []).filter((x) => (x.uid as unknown as number) < uid && onFours(standing(x.uid as unknown as number, at)?.id ?? "")).length;
    return by(LIGHT.has(def) || (!HEAVY.has(def) && before % 2 === 1) ? "quick" : "heavy");
  }
  const rank = MEN_BY_WEIGHT.indexOf(def), others = [...everybody(at)].filter(([x]) => x !== uid);
  if (rank < 0 || others.some(([, id]) => BOSS_MOVES[id] !== undefined)) return {};
  const heavier = ([x, id]: readonly [number, string]): boolean => MEN_BY_WEIGHT.includes(id) && (MEN_BY_WEIGHT.indexOf(id) < rank || (id === def && x < uid));
  return by(others.some(heavier) ? "trips" : "tramps");
}

/** The quiet before the act's boss, on the ground he will stand on (foe-looks.ts `NEARS`); a press goes on to his coming. */
function bossNears(id: CaseId, at: At): readonly Beat[] {
  const c = game.content.cases[id], n = c?.tier === "boss" ? NEARS[c.act - 1] : undefined;
  if (n === undefined || ("level" in at && at.level === "off")) return [];
  const asks = (sound: DelveSound, after: number): Beat => ({ beat: "sound", sound, after });
  return [...n.drips.map((t) => asks("far.drip", t)), asks("move.trickle", n.runs[0]!), asks("move.pebble", n.last), { beat: "hold", ms: n.ms, press: "ends" }];
}

/** What strikes Wren in her own Work finds her out in her row, and not at home over her plate. */
const whereSheIs = (beats: readonly Beat[]): readonly Beat[] =>
  beats.map((b) => (b.beat === "hit" && b.who === HERO ? { ...b, who: HERO_OUT } : b.beat === "attack" && b.at.includes(HERO) ? { ...b, at: b.at.map((who) => (who === HERO ? HERO_OUT : who)) } : b));

/** How long the last cue before this one that took time works before it is done, for an event that takes none and starts with it (packages/shell/src/stage/timeline.ts `anchor`): her way to the block she builds on, the King's blow on its way up. */
function workBefore(cue: EventCue, at: At): number {
  const { list, i } = placeOf(cue);
  for (const x of list.slice(0, i).reverse()) {
    if (isBlock(x)) return 0;
    const beats = eventBeats({ ...cue, event: x }, at);
    if (beats.length === 0) continue;
    const plan = beats.map(planOf).find((p) => p !== null), own = beats.find((b) => b.beat === "own");
    return plan?.lead ?? (own?.beat === "own" ? own.ms : 0);
  }
  return 0;
}

/** What a blow at this cue is struck with, where it is hers: a stone out of a wall, or the card that fires. */
function landsAt(cue: EventCue, at: At): Heard["lands"] {
  const fire = (e: DelveEvent) => landsWith(cardOf(e.e === "mech" ? e.about?.card : undefined, at));
  if (isFire(cue.event)) return fire(cue.event);
  for (const e of before(cue)) {
    if (isFire(e)) return fire(e);
    if (isMech(e, COURSE, "wallHits") || (e.e === "mech" && signIn(e)?.kind === "topples")) return "flung";
    if (isFoeHit(e)) return landsAt({ ...cue, event: e }, at);
  }
  return "edge";
}

/** What the hardest blow on Wren takes that follows a cue before anything else is done: a block of her Work fires, or another's rule. */
function comesNext(cue: Cue<DelveEvent>): number | undefined {
  if (cue.t !== "block" && cue.t !== "event") return undefined;
  const { list, i } = cue.t === "event" ? placeOf(cue) : { list: cue.block.children, i: -1 }, evs = list.slice(i + 1).flatMap(flat);
  const till = cue.t === "event" ? evs.findIndex((x) => isFire(x) || isMech(x, COURSE, "sign")) : -1;
  const hits = evs.slice(0, till < 0 ? undefined : till).filter(isHeroHit).map((x) => x.amount);
  return hits.length === 0 ? undefined : Math.max(...hits);
}

/** Whether the gas spreads over a further block after this one: one puff is heard for them all, with the last. */
function spreadsOn(cue: EventCue): boolean {
  const { list, i } = placeOf(cue), spreads = (x: Log<DelveEvent>[number] | undefined): boolean => x !== undefined && !isBlock(x) && x.e === "mech" && signIn(x)?.kind === "spreads";
  return spreads(cue.event) && spreads(list[i + 1]);
}

/** The sounds of a cue (blow-sounds.ts), read off what it is in. */
function soundsOf(beats: readonly Beat[], cue: Cue<DelveEvent>, at: At): readonly Beat[] {
  // The chime of a fight won is heard before its end is told, once he is down (`FIGHT_WON`).
  const event = cue.t === "event" && !(cue.event.e === "encounterEnded" && at.level !== "off" && isWon(at) && !stands(at)) && !spreadsOn(cue) ? cue.event : null, met = [...(at.before?.foes ?? []), ...(at.obs?.foes ?? [])];
  const hits = beats.some((b) => b.beat === "hit" || b.beat === "pose"), last = cue.t === "event" && event?.e === "mech" && event.ev === "walled" ? before(cue).find((e) => e.e === "hit" || e.e === "mech") : undefined;
  return heard(beats, {
    event: event !== null && placed(event) ? event : null,
    foe: (who) => met.find((f) => foeFigure(f.uid) === who)?.enemy,
    lands: hits && cue.t === "event" ? landsAt(cue, at) : "edge",
    after: cue.t === "event" && beats.length === 0 ? workBefore(cue, at) : 0,
    walled: last?.e === "hit",
    cracks: cue.t === "block",
    comes: beats.some((b) => b.beat === "attack" && b.who !== HERO) ? comesNext(cue) : undefined,
    breathes: beats.some((b) => b.beat === "attack" && met.some((f) => foeFigure(f.uid) === b.who && ruledMove(defById(f.enemy)!, f.uid, at) === BREATHES)),
    run: cue.t === "event" ? runAt(cue) : null,
    off: "level" in at && at.level === "off",
  });
}

export const cues: CueTable<Shape> = {
  beats: (cue, at) => {
    const night = atBunk(at.before ?? null) ? nightBeats(cue, "level" in at ? at.level : undefined) : null;
    if (night !== null) return cue.t === "event" ? [...night, ...partBeats(cue.event, at, withinOf(cue, at))] : night;
    const swing = swingBeats(cue, at, "level" in at ? at.level : undefined);
    if (swing !== null) return swing;
    if (cue.t === "event" && isMech(cue.event, COURSE, "rang") && heardByNone(at.before ?? null, at.view)) return [];
    const seen = dealtUnder(seenOf(cue, at), cue, at), dug = dugBeats(cue, at, "level" in at ? at.level : undefined);
    return [...(dug ?? []), ...seen, ...soundsOf(seen, cue, at), ...paidBeats(seen, at)];
  },
  // No panel stands before a step's events: the shell's intro is the only one (the T7 architect, LN34).
  panels: () => [],
};

/** The pay of a fight won is heard as each piece of it lands (won.tsx `usePay`). */
function paidBeats(beats: readonly Beat[], at: At): readonly Beat[] {
  const from = paysAfter(beats), { before = null, obs } = at;
  return from === null || before === null || obs == null || ("level" in at && at.level === "off") ? [] : paySounds(payOf(gainedOf({ before, after: obs }, {}), obs.paid ?? null, from, lessonOf(obs.inner.run) !== null));
}

/** The signs of a blow a foe strikes beside its move, past her walls (course/foes `beside`). */
const BESIDE: ReadonlySet<FoeSign["kind"]> = new Set(["spear", "jumps", "treads", "answers"]);
/** What the keepsakes ask of an event's place in the log (keeps.tsx `partBeats`). */
function withinOf(cue: EventCue, at: At): Within {
  const k = cue.within.findIndex((x) => x.block === "enemyAct"), theirs = k >= 0, told = before(cue);
  // What the course said of a foe right before this, with no hit on her between: a snap, or a blow beside its move.
  const last = told.find((e) => isHeroHit(e) || isMech(e, COURSE, "sign") || isMech(e, COURSE, "snapped")), said = last?.e === "mech" ? (signIn(last)?.kind ?? "snaps") : undefined;
  const uid = theirs ? actorOf(cue.within[k]!, cue.within.slice(0, k), at) : (told.flatMap((e) => (e.e === "mech" ? (signIn(e) ?? []) : []))[0]?.foe ?? null);
  const past = (said !== undefined && BESIDE.has(said)) || (uid === null ? undefined : asShown(uid, at)?.intent)?.parts.some((p) => p.part === "hit" && p.flags?.includes("reach") === true) === true;
  const blow = said === "snaps" ? null : { past: past && at.before != null && !reachHeld(at.before) };
  const copy = upAsCopy(cue.event, told, at.before);
  return theirs ? { theirs, blow, copy } : { theirs, blow, copy, again: told.filter((e) => isMech(e, COURSE, "fired") && e.e === "mech" && e.about?.block === 0).length === 1 };
}

/** What is seen of a cue. */
function seenOf(cue: Cue<DelveEvent>, at: At): readonly Beat[] {
  if (cue.t === "event") {
    const within = withinOf(cue, at), all = [...eventBeats(cue, at), ...partBeats(cue.event, at, within)];
    return "level" in at && at.level !== "off" && !within.theirs ? whereSheIs(all) : all;
  }
  if (cue.t === "block" && cue.edge === "start" && cue.block.block === "enemyAct") return actBeats(cue.block, cue.within, at);
  // The last of them struck her as he fell: the page waits after that blow as after any last one, until its number is gone
  // and she is home (2026-12-23: it turned under her, and the number hung over the cards of the next).
  const last = cue.t === "block" && cue.edge === "end" && cue.within.length === 0 && !("level" in at && at.level === "off") && isWon(at) ? lastStrike(cue.block) : undefined;
  if (last !== undefined) return [{ beat: "hold", ms: HOLD.wonStruck + (last.absorbed > 0 ? THROUGH : 0), press: "over" }];
  // The fight is lost, and stands on the page until its end is told.
  if (cue.t === "block" && cue.edge === "start" && cue.block.block === "encounterEnd" && isLost(at) && !("level" in at && at.level === "off")) return [{ beat: "hold", ms: HOLD.wrenLies, press: "over" }];
  return [];
}
