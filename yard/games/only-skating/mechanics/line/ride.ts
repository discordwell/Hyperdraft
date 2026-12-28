// Riding on (synthesis 2.4, 2.5, 3; promises 6 to 10, 13 to 16, 48, 53): the closing-in hit, the god trick of a ride,
// Grip and the wipe-out, decay, Block kept, and the Bailiffs' manners the line reads in its own `afterHit` (L62). Core
// has no hook at the end of the foes' turn: the closing-in hit is dealt in `turnEnd` as their turn opens; Grip, the
// wipe-out and decay settle at her next `turnStart`. Unit `line-ride`.
//
// A ride's state across the turn: `turnEnd` sets `rode` and `riding` (the lead kind's god trick) and deals or holds the
// closing-in hit; in their turn `afterHit` notes health taken while a line rides (`tookOnRide`) and reads a Bailiff's
// flag (`noSaves`, Grip); at her next turn's start `keepsBlock` reads Last Rail before Block goes, then `turnStart`
// spends a Grip or wipes her out and decays the bar, and clears the ride's god trick. `rode` stands until her next turn's
// end, so the draw (Night Wheels) and `afterDraw` (the wipe-out's energy, Afterglow's) read it after `turnStart`.
//
// The line's own hits (the closing-in hit and what Dead Hang held) are hits on her through core's `dealHit` with the
// line's source, so Block, the modules' steps and `afterHit` meet them as they meet a foe's.

import type { CardUid, EncSim, EnemyUid, FallenFoe, HitAnswer, IncomingHit, LandedOnYou } from "../../../../packages/core/src/index.ts";
import { addBlock, dealHit, defOf, drive, emitMech, enemyByUid, enemyDef, gainGold, hesitate, toHabits } from "../../../../packages/core/src/index.ts";
import { part } from "../../content/keys.ts";
import { godOf, standsBy } from "../debt/bailiff.ts";
import { debtTuning } from "../debt/tuning.ts";
import { blessingWorks, lineOf } from "../state.ts";
import type { Decayed, LineState, Towed } from "../types.ts";
import { KINDS, LINE, LINE_EV, barSize, dueFlag, emptyBar } from "../types.ts";
import { applyDecay, barCounted, blessingSize, cameOff, decayOf, mostOn, rideTrickOf } from "./bar.ts";
import { rideGrows } from "./boards.ts";
import { setLinePoints } from "./counts.ts";
import { cardName } from "./card-name.ts";
import { addPoints, fire, fireLine, flinches, hurtable, jams, loseHealth, lostBlock, onlyAsked, partGrips, partHitsAll, spendGrip, standing, stood } from "./effects.ts";
import { companyOpens, waitsNow } from "./company.ts";
import { FOE_EV, FOE_STATUS, aloneOf, foeName, foesAtRide, foesAtTurnStart, foesBeforeBlock, offLine, setStacks } from "./foes.ts";
import { bailsAt, partNow } from "./fit.ts";
import { habitsAtTurnStart } from "./habits.ts";
import { LINE_SOURCE, owedBy } from "./landing.ts";
import { interestAtTurnStart } from "./park.ts";
import { partBlock, partDid } from "./parts.ts";
import type { Closer } from "./in-place.ts";
import { closes } from "./in-place.ts";
import { whoCloses } from "./say.ts";
import { landsNow, spotDrags, spotFell, spotQuiet, spotRides, spotStays, spotTurnStarts, would } from "./spots.ts";
import { staleTurns } from "./stale.ts";
import { lineTuning } from "./tuning.ts";

/** What is said over the stage as they have had enough, a caption at a time. */
export const enoughSays = (alone: Closer | null): readonly [string, string, string] => [alone === null ? "They've had enough of you." : `${alone.name} has had enough of you.`, `From now on ${closes(alone)} even when you land.`, "Your Block won't stop it."];

const holds = (es: EncSim, k: Parameters<typeof part>[0]): boolean => es.run.relics.includes(part(k));

/** Whether a hit is the line's own (the closing-in hit, or what Dead Hang held). */
const ownHit = (hit: IncomingHit): boolean => hit.source.src === "module" && hit.source.id === LINE;

/**
 * Her health as the line's step before Block met each hit, by fight, read once the hit has landed (`lineAfterHit`): a
 * hit "gets through" when it took health. Set and read inside one `dealHit` (the line's step runs first, defining
 * first), so it holds nothing between steps.
 */
const hpBefore = new WeakMap<object, number>();
/** What the same hit took off her line, and how much of it that kept off her (`crumple`), kept as long. */
const crumpled = new WeakMap<object, { readonly off: number; readonly spared: number }>();

/** The health a copy of the fight has over hers, so that no hit ends it (`observe.ts` `rideCopy`), by fight. */
const lent = new WeakMap<object, number>();

/** Gives a copy of the fight `n` more health than she has, and as much more at the most, so that what mends her stops where it would; a rule that asks how much she has still reads hers (`healthOf`). */
export function lendHealth(es: EncSim, n: number): void {
  lent.set(es.enc, n);
  es.run.hp += n;
  es.run.maxHp += n;
}

/** Her own health, in the fight and on a copy of it that was lent some. */
const healthOf = (es: EncSim): number => es.run.hp - (lent.get(es.enc) ?? 0);

/** Whether nobody can close in: every foe standing has only just come in, and sits their next turn out (core rule 54). A Bailiff who waits for his turn is there, and closes in. */
export const allJustIn = (es: EncSim): boolean => es.enc.enemies.length > 0 && es.enc.enemies.every((e) => e.justIn && !standsBy(es, e));

/** Whether the fight has gone on so long that they have had enough: from here they close in every turn, landed or not, and no Block stops it. Every standoff ends by it, whatever the foe mends, calls or blocks. */
export const hadEnough = (es: EncSim): boolean => es.enc.turn >= lineTuning(es.game).closing.enough;

/** The next closing-in hit a ride now would meet (promise 7; none while `allJustIn`, nor on a turn she has landed in until they have had enough): first times growth to the count of turns since her last landing, or since they had enough, less a Grip a point at a Hands spot, later under Loophole. */
export const closingHit = (es: EncSim, s: LineState): number => (ropeUp(es, s) || whistles(es, s, 1) || (flinches(es, s) && !hadEnough(es)) ? 0 : closesFor(es, s));

/** The same with no part of hers in the way: what they close in for on a lap, and what Any Second Now counts. */
export function closesFor(es: EncSim, s: LineState): number {
  const enough = hadEnough(es);
  // Whoever loses its turn doesn't close in either: by a trick of hers (Chicken) as by the Whistle. The count goes on, so the
  // first ride they are let onto is dear. Regression (2026-12-24, somebody's whole evening): 2 Grip to have every foe lose
  // its turn, and she took the 8 for riding on all the same.
  if ((s.blinked === true || spotQuiet(es, s)) && !enough) return 0;
  // They close in on a turn that ends without a landing: one she landed in, and went on with, is none.
  if (allJustIn(es) || (s.landedOn.length > 0 && !enough)) return 0;
  const t = lineTuning(es.game);
  // Loophole (the Catch's, session): they close in two turns late.
  const late = blessingWorks(es, "loophole") ? (debtTuning(es.game).blessings.loophole?.["late"] ?? 0) : 0;
  const k = Math.max(s.closing, enough ? es.enc.turn - t.closing.enough : 0) - late;
  if (k < 0) return 0;
  let hit = Math.floor(t.closing.first * t.closing.times ** k);
  // A Hands spot (2.9, promise 29): each Grip she holds takes 1 off it, while the spot's bonus stands.
  if (s.spot.bonus && s.spot.kinds.includes("hands")) hit -= s.grip * t.spot.handsOff;
  return Math.max(0, hit);
}

/** Whether the Velvet Rope is still up: she hasn't ridden on in this fight. */
const ropeUp = (es: EncSim, s: LineState): boolean => (s.rides ?? 0) === 0 && holds(es, "velvet_rope");

/**
 * Whether the Provost's Whistle is blown on the ride she is on, or with `ahead` 1 on the one she would set off on now: as a
 * line rides on a second time. Whoever loses their turn by it doesn't close in either. A line's first ride is never free:
 * blown on a fight's first ride too, two turns running cost her nothing (counted on 20 boards, 2026-12-23).
 */
export function whistles(es: EncSim, s: LineState, ahead: 0 | 1 = 0): boolean {
  if (!holds(es, "provosts_whistle")) return false;
  return s.cards.length > 0 && (s.ridden ?? 0) + ahead === 2;
}

/** It is blown: every foe loses its turn. One only just in has none to lose. */
function blowWhistle(es: EncSim): void {
  for (const e of es.enc.enemies) if (!e.justIn) hesitate(es, e.uid);
  partDid(es, "provosts_whistle", 1);
}

/** Deals what Dead Hang held onto her, at once (promise 14). */
export function payHeld(es: EncSim, s: LineState): void {
  const n = s.held;
  if (n <= 0) return;
  s.held = 0;
  emitMech(es, LINE, LINE_EV.heldLanded, n);
  dealHit(es, LINE_SOURCE, null, { unit: "player" }, n, false);
}

/** The ride she is setting off on, while what rides with her happens; null at any other time. Set and cleared inside one `setOff`. */
let settingOff: { readonly did: ReturnType<typeof would> } | null = null;

/** Whether the Provost's Whistle has just been blown on the ride she is setting off on: whoever lost his turn by it gets it back by nothing that rides with her. */
export function justBlown(es: EncSim): boolean {
  const s = lineOf(es);
  return settingOff !== null && s !== null && whistles(es, s);
}

/** What rides with her happens first: Block it gives meets the closing-in hit. */
function setOff(es: EncSim, s: LineState, did: ReturnType<typeof would>): void {
  tearLoose(es, s);
  if (es.enc.outcome !== null) return;
  // A fight saved before rides were counted has no count.
  s.rides = (s.rides ?? 0) + 1;
  if (s.cards.length > 0) {
    s.ridden = (s.ridden ?? 0) + 1;
    rideGrows(es.game, s);
  }
  const before = settingOff;
  settingOff = { did };
  try {
    if (whistles(es, s)) blowWhistle(es);
    fire(es, s, "ride");
    fire(es, s, "end");
    // A trick done again as she rides leaves its other words waiting (cardop.ts `doAgain`). Left so, they would come after the
    // next draw: its Block would meet no hit of this turn, and no forecast would have the health it costs (Ghost Ride).
    drive(es);
  } finally {
    settingOff = before;
  }
}

/**
 * A ride, from `turnEnd`: what is held landing when Hands no longer lead, the ride's god trick set (one at most, the lead
 * kind's: promise 16), the closing-in hit dealt (Block stops it) or held under Dead Hang (promise 14),
 * the count up whatever the line holds (promise 7: an empty turn counts), `rode` set, and the foes' words to a riding line.
 */
export function rideOn(es: EncSim, s: LineState): void {
  s.rode = true;
  // A trick done again as she sets off may ask what is coming (Come At Me): the copy it reads goes on with the ride she is on.
  // Ridden once more there, a line that gets away by riding twice was away already, and nothing came.
  const on = onlyAsked() ? settingOff : null;
  const did = on === null ? would(es, s, { t: "ride" }) : on.did;
  if (on === null) setOff(es, s, did);
  if (es.enc.outcome !== null) return;
  const quiet = spotQuiet(es, s) && !hadEnough(es);
  spotRides(es, s, did);
  if (es.enc.outcome !== null) return;
  const trick = s.cards.length > 0 ? rideTrickOf(barCounted(es, s.bar)) : null;
  if (trick !== null && rideTrickOf(s.bar) === null) partDid(es, "grip_tape_halo", 1);
  if (s.held > 0 && trick !== "deadHang") payHeld(es, s);
  s.riding = trick;
  const hit = roped(es, s) || whistles(es, s) || quiet ? 0 : closesFor(es, s);
  if (!allJustIn(es) && s.landedOn.length === 0) s.closing += 1;
  closeIn(es, s, trick, hit, LINE_EV.rode);
  pitPays(es, hit);
  if (es.enc.outcome === null) foesAtRide(es, s);
}

/** The Velvet Rope, on her first ride of a fight: nobody closes in, and the first of them who was going to do something doesn't. */
function roped(es: EncSim, s: LineState): boolean {
  if (s.rides !== 1 || !holds(es, "velvet_rope")) return false;
  const front = es.enc.enemies.find((e) => e.hp > 0 && !e.justIn && e.intent !== null && !e.intent.hesitate);
  if (front !== undefined) hesitate(es, front.uid);
  partDid(es, "velvet_rope", 1);
  return true;
}

/** Mosh Pit Pass: they pay for closing in, wherever the hit went. */
function pitPays(es: EncSim, hit: number): void {
  if (hit > 0 && es.enc.outcome === null && holds(es, "pit_pass")) partHitsAll(es, "pit_pass", hit * lineTuning(es.game).parts.pitTimes);
}

/** The hit they close in with after a landing on this turn that leaves somebody standing: none until they have had enough. */
export const closesAnyway = (es: EncSim, s: LineState): number => (hadEnough(es) ? closesFor(es, { ...s, closing: 0 }) : 0);

/** Her turn has ended on a landing with the fight still on: nobody closes in, until they have had enough. */
export function closeInAnyway(es: EncSim, s: LineState): void {
  const hit = closesAnyway(es, s);
  if (hit === 0) return;
  closeIn(es, s, null, hit, LINE_EV.closedIn);
  pitPays(es, hit);
}

/**
 * A lap (Lap of Honour): everything in her line that says Ride happens, as on a ride, and what it gives her next turn comes
 * next turn. It is no ride of hers: no Style, part or place hears it, no god trick is held, no Grip goes and nothing comes
 * off the bar. What the rides of a line count, it counts (`bar.ts` `ridesOf`). `nth`: which time round, where it goes twice.
 */
export function lapRides(es: EncSim, s: LineState, nth: number): void {
  if (es.enc.outcome !== null) return;
  emitMech(es, LINE, LINE_EV.lapped, nth);
  fireLine(es, s, "ride");
}

/** The lap is done, and they close in, once: with what they would have closed in with had she ridden on, and the next hit is twice that. */
export function lapEnds(es: EncSim, s: LineState): void {
  if (es.enc.outcome !== null) return;
  const hit = closesFor(es, s);
  if (!allJustIn(es) && s.landedOn.length === 0) s.closing += 1;
  closeIn(es, s, null, hit, LINE_EV.rode);
  pitPays(es, hit);
  if (es.enc.outcome === null) dropsOut(es, s);
}

/** The points each health of a closing-in hit is on her line under Hangtime, and 0 with none of it in play. */
export const hangs = (es: EncSim, s: LineState): number => standing(es, s, "hang");

/**
 * They close in with `hit`, said as `ev`: on her line under Hangtime, held over her under Dead Hang, else on her. Neither
 * bears more than she has health: past that they have come close enough to pull her down, and it lands. A line that could
 * end the fight was ridden on for ever otherwise, since what hung never fell on the turn it was landed (2026-12-23, a
 * fresh player: seven rides past two last troopers, 248 hanging, nothing lost).
 */
function closeIn(es: EncSim, s: LineState, trick: LineState["riding"], hit: number, ev: typeof LINE_EV.rode | typeof LINE_EV.closedIn): void {
  // Who is still up as they come.
  const says = (n: number) => (): string => `${whoCloses(aloneOf(es))}${ev === LINE_EV.closedIn ? " anyway" : ""}${n > 0 ? ` for ${n}` : ""}.`;
  const each = hit > 0 ? hangs(es, s) : 0;
  if (each > 0 && hit < healthOf(es)) {
    addPoints(es, s, null, hit * each);
    stood(es, s, "hang");
    emitMech(es, LINE, ev, 0, says(0));
    return;
  }
  if (trick === "deadHang") {
    s.held += hit;
    emitMech(es, LINE, ev, 0, says(0));
    if (hit > 0) emitMech(es, LINE, LINE_EV.held, s.held);
    if (s.held > healthOf(es)) payHeld(es, s);
  } else {
    emitMech(es, LINE, ev, hit, says(hit));
    if (hit <= 0 || es.enc.outcome !== null) return;
    // Block that doubles each turn keeps up with a hit that does (2026-12-23, a run's Last Park: 26 turns behind it, and
    // then one hit of 32768). So once they have had enough, no Block stops it. It is a hit for all that: her footing goes by it.
    if (hadEnough(es)) {
      const before = es.run.hp;
      loseHealth(es, s, hit);
      if (es.run.hp < before) gotThrough(s);
    } else dealHit(es, LINE_SOURCE, null, { unit: "player" }, hit, false);
  }
}

/** A hit took health off her: she is not untouched this turn, and where a line rides it costs her a Grip or her footing (`rideTakes`). */
function gotThrough(s: LineState): void {
  s.scratched = true;
  if (s.rode && s.cards.length > 0) s.tookOnRide = true;
}

/** What a ride just ridden takes as her next turn starts: a Grip where their turn took her health; her footing where there was none to take; else nothing, or where a card holds her up. Bald Grip Tape takes a Grip every time, and where there is none health in its place, never her last. */
export function rideTakes(es: EncSim, s: LineState): "grip" | "health" | "fall" | null {
  if (!s.rode) return null;
  const bald = holds(es, "bald_grip_tape");
  const shaken = s.tookOnRide && canFall(es, s);
  if (s.grip > 0) return shaken || bald ? "grip" : null;
  if (bald && healthOf(es) > lineTuning(es.game).parts.baldHealth) return "health";
  return shaken ? "fall" : null;
}

/** Whether she can wipe out as her cards have it: not while one says she can't, and then a ride needs no Grip. */
const canFall = (es: EncSim, s: LineState): boolean => standing(es, s, "noFall") === 0;

/** The health a wipe-out takes now: none while a card says it takes none. */
export const fallTakes = (es: EncSim, s: LineState): number => (standing(es, s, "softFall") > 0 ? 0 : lineTuning(es.game).wipeOut.hp);

/**
 * A wipe-out (promise 8): 4 more health and one energy less; the line is kept. From a ride it settles as her turn starts,
 * and the energy is that turn's (`afterDraw` reads `wipedOut`); from a card in the middle of her turn it is her next one's,
 * and so it is as she rides on. Death Grip's first costs nothing. What waits for a wipe-out hears it either way, and what
 * it draws or gives comes at once only in the middle of her turn.
 */
export function wipeOut(es: EncSim, s: LineState, at: "turnStart" | "herTurn" | "ridingOn"): void {
  if (!canFall(es, s)) return stood(es, s, "noFall");
  if (holds(es, "training_wheels")) return partDid(es, "training_wheels", 1);
  if (s.deathGrip.armed && !s.deathGrip.spent) {
    s.deathGrip.spent = true;
    emitMech(es, LINE, LINE_EV.wipedOut, 0);
  } else {
    const takes = fallTakes(es, s);
    if (at !== "turnStart") s.next.energy -= lineTuning(es.game).wipeOut.energy;
    else s.wipedOut = true;
    emitMech(es, LINE, LINE_EV.wipedOut, takes);
    if (takes > 0) loseHealth(es, s, takes);
    else stood(es, s, "softFall");
  }
  fire(es, s, "wipeOut", { now: at === "herTurn" });
  // One she was in before the fight had begun (Loose Trucks) is no fall of this one's.
  if (es.enc.outcome === null && !(at === "turnStart" && es.enc.turn === 1)) spotFell(es, s);
}

/** The foe who has her grabbed while he stands, or null. */
export const grabber = (es: EncSim, s: LineState): EnemyUid | null => (s.grabbedBy !== null && (enemyByUid(es, s.grabbedBy as EnemyUid)?.hp ?? 0) > 0 ? (s.grabbedBy as EnemyUid) : null);

/** Riding on out of a grab: she tears loose for so much Grip, or falls where she has less, and he has her no more. An empty line pulls on nobody. */
function tearLoose(es: EncSim, s: LineState): void {
  const by = grabber(es, s);
  if (by === null || s.cards.length === 0) return;
  // Dragged along: he has her still, and it costs her nothing.
  if (spotDrags(es, s)) return;
  const { grip } = lineTuning(es.game).tearLoose;
  const pays = s.grip >= grip;
  s.grabbedBy = null;
  emitMech(es, LINE, FOE_EV.torn, pays ? grip : 0, () => `You tear loose of ${foeName(es, by)}${pays ? ` for ${grip} Grip` : ""}.`, { foe: by });
  if (pays) spendGrip(es, s, grip, true);
  else wipeOut(es, s, "ridingOn");
}

/** What her parts do before the first turn of a fight: her Styles are out already, Slate Tape's Grip and the Unbending Plate's Block are hers; then she falls off Loose Trucks. */
function fightOpens(es: EncSim, s: LineState): void {
  if (holds(es, "pro_model")) {
    const { window, unseen } = es.enc.piles;
    const styles = [...window, ...unseen].filter((uid) => defOf(es.game, es.run, uid).type === "habit");
    for (const uid of styles) toHabits(es, uid);
    partDid(es, "pro_model", styles.length);
  }
  if (holds(es, "slate_tape")) {
    const grip = partNow(es, "slate_tape");
    s.grip += grip;
    partDid(es, "slate_tape", grip);
  }
  if (holds(es, "unbending_plate")) partBlock(es, "unbending_plate", lineTuning(es.game).parts.plateBlock);
  if (holds(es, "loose_trucks")) wipeOut(es, s, "turnStart");
}

/** Whether all her Block stays as her turn starts: under Last Rail or Scab Over (promise 13). */
const keepsAll = (s: LineState): boolean => s.riding === "lastRail" || s.keepBlock;

/** Her turn's start: after a ride, spend a Grip or wipe out (promise 8), then decay (promise 10); the turn's counts reset; On Guard's Grip; Toe Caps' Block; the foes' turn-start rules (`foes.ts` `foesAtTurnStart`). */
export function lineTurnStart(es: EncSim, s: LineState): void {
  const t = lineTuning(es.game);
  s.wipedOut = false;
  s.keeps = false;
  // Her Block is what the turn's start has left of it.
  if (es.enc.turn > 1 && !keepsAll(s) && holds(es, "unbending_plate")) partDid(es, "unbending_plate", es.enc.player.block);
  if (s.scratched && s.swollen !== true && holds(es, "swellbow")) {
    s.swollen = true;
    partBlock(es, "swellbow", t.parts.swellbow);
  }
  if (es.enc.turn === 1) {
    companyOpens(es, s);
    fightOpens(es, s);
  }
  if (es.enc.outcome !== null) return;
  if (s.rode) {
    // Their turn took health while the line rode: 1 Grip covers the whole turn, or she wipes out.
    const takes = rideTakes(es, s);
    if (takes !== null) {
      if (takes === "grip") {
        spendGrip(es, s, 1);
        emitMech(es, LINE, LINE_EV.grip, s.grip);
      } else if (takes === "health") {
        loseHealth(es, s, t.parts.baldHealth, "bald_grip_tape");
        partGrips(es, s, "bald_grip_tape");
      } else wipeOut(es, s, "turnStart");
    }
    if (es.enc.outcome !== null) return;
    const was = { ...s.bar }, size = barSize(was);
    const decay = decayOf(es, s);
    applyDecay(s, decay);
    if (size > 0 && standing(es, s, "holdBar") > 0) stood(es, s, "holdBar");
    else if (size > 0 && holds(es, "folded_deck")) {
      s.bar[mostOn(s.bar)] += 1;
      partDid(es, "folded_deck", 1);
    }
    const lost = Math.max(0, size - barSize(s.bar));
    if (lost > 0) emitMech(es, LINE, LINE_EV.decayed, lost, undefined, { own: { off: cameOff(was, s.bar) } satisfies Decayed });
    for (let i = 0; i < lost; i++) fire(es, s, "shed");
    if (es.enc.outcome !== null) return;
  }
  s.bailed = false;
  dropsOut(es, s);
  if (es.enc.turn === t.closing.enough) emitMech(es, LINE, LINE_EV.enough, t.closing.enough, () => enoughSays(aloneOf(es)).join(" "));
  habitsAtTurnStart(es, s);
  interestAtTurnStart(es, s);
  s.tookOnRide = false;
  s.noSaves = false;
  s.riding = null;
  s.keepBlock = false;
  s.printed = emptyBar();
  s.tricksThisTurn = 0;
  delete s.flipsThisTurn;
  staleTurns(es, s);
  s.shuffled = false;
  s.windUps = 0;
  s.landedOn = [];
  s.landedWith = null;
  if (es.enc.turn === 1 && holds(es, "long_ride_home")) partDid(es, "long_ride_home", barSize(s.bar));
  // The sponsor is paid as the fight opens, by whoever has it.
  if (es.enc.turn === 1 && holds(es, "sponsors_sticker") && es.run.gold >= t.parts.stickerCoin) {
    gainGold(es, -t.parts.stickerCoin);
    s.sponsored = true;
    partDid(es, "sponsors_sticker", t.parts.stickerCoin);
  }
  if (holds(es, "toe_caps")) partBlock(es, "toe_caps", partNow(es, "toe_caps"));
  // On Guard (the Catch's, session): she starts every turn with 1 Grip more.
  if (blessingWorks(es, "foresight")) s.grip += debtTuning(es.game).blessings.foresight?.["grip"] ?? 0;
  foesAtTurnStart(es, s);
  spotTurnStarts(es, s);
  for (const e of es.enc.enemies) setStacks(es, e, FOE_STATUS.yanked, 0);
  for (const uid of s.flinch ?? []) hesitate(es, uid as EnemyUid);
  s.flinch = [];
  delete s.blinked;
  fire(es, s, "turn");
}

/** Block coming to her: under No Pads none of it is Block, it is points (`blockPoints`). */
export function lineBlockComing(es: EncSim, s: LineState, n: number): number {
  const each = standing(es, s, "blockPoints");
  if (each === 0) return n;
  addPoints(es, s, null, n * each);
  stood(es, s, "blockPoints");
  return 0;
}

/** The Block the Scab's Bailiff's hit rots away before it meets the rest (debt `debtBeforeBlock`, which has its step after the line's). */
const rotsFrom = (es: EncSim, hit: IncomingHit): number => (hit.flags.includes(dueFlag("grind")) ? Math.round(es.enc.player.block * debtTuning(es.game).manners.rot) : 0);

/**
 * Crumple Zone: nothing of a hit reaches her. What goes past her Block comes off the points of her line, half of it where the
 * card is fixed, for as long as there are any; the symbols stay. The part of the hit that is not hers to take. On the copy
 * that asks what is coming at her (Duck!) it is all coming: what this takes is not yet known there.
 */
function crumple(es: EncSim, s: LineState, hit: IncomingHit, amount: number): number {
  if (s.crumples === undefined || onlyAsked()) return 0;
  const holds = es.enc.player.block - rotsFrom(es, hit);
  const past = Math.max(0, amount - holds), points = s.trickPoints + s.plainPoints, takes = Math.min(points, Math.ceil(past / s.crumples.part));
  if (takes > 0) setLinePoints(s, points - takes);
  if (past > 0) crumpled.set(es.enc, { off: takes, spared: past });
  return past;
}

/**
 * The ride it was for is over, and the card is off the line with its points and its symbols, whatever of it a foe has left there.
 * One card guards one ride: on Slow Grind and Let It Ride it used to lie there for all of them, and she had nothing to do but ride.
 */
function dropsOut(es: EncSim, s: LineState): void {
  const by = s.crumples?.card, c = s.cards.find((x) => x.uid === by);
  delete s.crumples;
  if (c === undefined) return;
  offLine(s, c);
  jams(es, s);
  emitMech(es, LINE, LINE_EV.dropsOut, c.uid, () => `${cardName(es, c.uid)} drops out of the line.`, { card: c.uid as CardUid });
}

/** Who took the hit just met in her place (Tow Rope), by fight, kept as long as `hpBefore`. */
const inHerPlace = new WeakMap<object, Towed>();

/** Tow Rope: a foe she has felled, however he fell, hangs on it in the place of the one before him. None who walked away, and none who is up again. */
export function tows(es: EncSim, s: LineState, uid: EnemyUid, fallen: FallenFoe): void {
  if (!holds(es, "tow_rope") || fallen.left || fallen.was.hp > 0 || (enemyByUid(es, uid)?.hp ?? 0) > 0) return;
  s.towed = { enemy: fallen.was.enemy, name: fallen.was.cast ?? enemyDef(es.game.content, fallen.was.enemy).name };
}

/** Whoever hangs on the rope takes this hit, whole and before her Block, and is gone. On the copy that asks what is coming at her (Duck!) it is coming all the same. */
function towedTakes(es: EncSim, s: LineState, hit: IncomingHit): boolean {
  if (s.towed === undefined || hit.amount <= 0 || s.bailed || onlyAsked()) return false;
  inHerPlace.set(es.enc, s.towed);
  delete s.towed;
  return true;
}

/** Before Block: a foe's `loot` hit takes coin (`foes.ts` `foesBeforeBlock`). Notes her health, so `afterHit` knows whether the hit got through. */
export function lineBeforeBlock(es: EncSim, s: LineState, hit: IncomingHit): HitAnswer {
  if (towedTakes(es, s, hit)) return { pass: 0, block: true };
  hpBefore.set(es.enc, es.run.hp);
  const amount = s.bailed ? 0 : hit.amount, answer: HitAnswer = { pass: amount - crumple(es, s, hit, amount), block: true };
  // The foes' hit words the line meets here (a `loot` hit's coin).
  foesBeforeBlock(es, s, hit, answer);
  if (answer.pass > 0) lostBlock(es, s, rotsFrom(es, hit));
  return answer;
}

/** The Hit List: a foe's hit is written down, Block or no Block, until she lands on it. */
function owes(s: LineState, foe: EnemyUid, n: number): void {
  const before = owedBy(s, foe);
  s.owes = [...(s.owes ?? []).filter((x) => x.foe !== (foe as number)), { foe: foe as number, n: before + n }];
}

/** After a hit: health taken while a line rides (`tookOnRide`); the Kick's Bailiff's flag stops this turn's saves, the Catch's takes 1 Grip, each when the hit got through (promise 26). */
export function lineAfterHit(es: EncSim, s: LineState, hit: LandedOnYou): void {
  // One that somebody else took was no hit on her: nothing of hers answers it, and it costs her nothing.
  const him = inHerPlace.get(es.enc);
  if (him !== undefined) {
    inHerPlace.delete(es.enc);
    emitMech(es, LINE, LINE_EV.fired, hit.amount, () => `A hit for ${hit.amount} goes to ${him.name}, on your rope.`, { relic: part("tow_rope"), own: him });
    return;
  }
  // What the hit takes of her Block is on the line before anything of hers answers it: a trick that lands it then lands that too.
  lostBlock(es, s, hit.absorbed ?? 0);
  const before = hpBefore.get(es.enc);
  hpBefore.delete(es.enc);
  const line = crumpled.get(es.enc);
  crumpled.delete(es.enc);
  if (line !== undefined) emitMech(es, LINE, LINE_EV.crumpled, line.off, undefined, { own: { spared: line.spared } });
  const lost = before === undefined ? 0 : Math.max(0, before - es.run.hp);
  // A foe's hit is heard whether her Block stopped it or not; the health it took, by what rides with her.
  if (hit.source.src === "enemy") {
    if (holds(es, "crossed_ledger")) owes(s, hit.source.enemy, hit.amount);
    // Her tricks answer a hit while they ride. One that comes back at her out of a landing finds them coming down (Suet's hot fat: Kick Out landed the whole line on him once more).
    fire(es, s, "hit", { foe: hit.source.enemy }, landsNow() ? [] : s.cards);
  }
  if (lost <= 0) return;
  fire(es, s, "hurt", { lost });
  gotThrough(s);
  if (hit.flags.includes(dueFlag("flip"))) s.noSaves = true;
  if (hit.flags.includes(dueFlag("hands")) && s.grip > 0) {
    s.grip = Math.max(0, s.grip - debtTuning(es.game).manners.grip);
    emitMech(es, LINE, LINE_EV.grip, s.grip, () => `${hit.source.src === "enemy" ? foeName(es, hit.source.enemy) : "The hit"} takes 1 Grip.`);
  }
}

/** At 0 health: Bail Money pays for her with all the coin she has, and she stays up at what it buys, never over her most health. What is left of the turn does not touch her, but for what she pays herself, and it pays for that once a turn: where health lost brings coin (Whiplash Claim), it would buy back more health than she pays for ever. */
export function lineKeepsUp(es: EncSim, s: LineState): boolean {
  const health = bailsAt(es, s);
  if (health <= 0) return false;
  gainGold(es, -es.run.gold);
  s.bailed = true;
  es.run.hp = health;
  es.log.emit({ e: "hp", unit: { unit: "player" }, delta: health, after: es.run.hp, cause: "heal" });
  partDid(es, "bail_money", health);
  return true;
}

/** Blood Tape: health for the energy a card's cost is short of. */
export const lineShortOf = {
  health: (es: EncSim, _s: LineState, short: number): number | null => (holds(es, "blood_tape") ? short * lineTuning(es.game).parts.bloodPer : null),
  pay: (es: EncSim, s: LineState, health: number): void => {
    partDid(es, "blood_tape", health);
    loseHealth(es, s, health, null, true);
  },
};

/** What stays in her hand as her turn ends: all of it with Cargo Shorts, the card Lost Property holds for her, and what the place leaves there. */
export const lineKeepsHand = (es: EncSim, s: LineState): readonly CardUid[] => (holds(es, "cargo_shorts") ? es.enc.piles.hand.map((h) => h.uid) : [...(waitsNow(es, s) === null ? [] : [s.company.waits!.uid as CardUid]), ...spotStays(es, s)]);

/** Block kept through her next turn's start: all of it (`keepsAll`, or the Unbending Plate), or none. */
export const lineKeepsBlock = (es: EncSim, s: LineState): number => (keepsAll(s) || holds(es, "unbending_plate") ? es.enc.player.block : 0);
