// Every fight's own trick, a boss's among them: the one thing skating can do to the place it is fought in (docs/yard/only-skating/spots.md,
// "The rule of the whole"). A fight names its row by its key (`CaseLine.trick`, set by content/act1.ts `spotOf` for every
// fight that has a row), and the row holds all of it: the sentence on the board, the exact rule, what it
// pays, and when it is done. The rows are one file an act (spots1.ts, spots2.ts, spots3.ts) and one of the bosses' (spots-bosses.ts), written
// with the verbs of spot-verbs.ts. What stands in the place on the stage is client/spots.ts, which has a fight's key in
// common with this and nothing else.
//
// Here is where the line asks a row: the preview of each end of the turn (`would`, read by `landingOf` and the ride's
// price, so a button says the trick before she does it), the landing and the ride that do it (`spotLands`, `spotRides`),
// the place's own moments, and what a screen and the test player read of it. Nothing outside this file and the rows knows
// what any one trick is.

import type { ActionId, CardUid, CaseDef, EncSim, EnemyId, EnemySlot, EnemyUid, FallenFoe, FoeAttack, FoeTrait, Json, SizedAttack } from "../../../../packages/core/src/index.ts";
import { capitalize, caseDef, caseSlots, emitMech, enemyByUid } from "../../../../packages/core/src/index.ts";
import { daemonsStanding, debtOf, featsInput, godsWatch } from "../state.ts";
import { settle } from "../feats.ts";
import { IN_THE_AIR, daemonOut, daemonTraits, moreOfHis } from "./daemons.ts";
import { arrives, comesToMuch } from "./arrives.ts";
import { barLands, withFirst } from "./bar.ts";
import { evenShare } from "./data.ts";
import { numberWord } from "./say.ts";
import { owesFor, paysFor, priceTag } from "./priced.ts";
import type { CardKey, FoeKey, PartKey } from "../../content/keys.ts";
import { foe } from "../../content/keys.ts";
import type { ActMark, ActMarks, BarRead, CaseLine, Kind, Landing, LineCard, LineState, Priced, SpotArrival, SpotDid, SpotDone, SpotFigure, SpotNet, SpotNow, SpotPay, SpotSign, SpotTrickView } from "../types.ts";
import { LINE, LINE_EV } from "../types.ts";
import { SPOTS1 } from "./spots1.ts";
import { SPOTS2 } from "./spots2.ts";
import { SPOTS3 } from "./spots3.ts";
import { SPOTS4 } from "./spots4.ts";
import { HARD_SPOTS } from "./spots-hard.ts";
import { BOSS_SPOTS } from "./spots-bosses.ts";
import type { Falls, Rises, Says, SpotAt, SpotBlow, SpotEnd, SpotHeard, SpotMoment, SpotRow } from "./spot-verbs.ts";
import { HE_STRIKES, LICENCE_TRAIT, TIP_PARTS, callOff, gateOf, greatest, heHitsHer, holdsMark, homeTrait, isHard, keepingOut, kindOf, lost, marksIn, moved, pastShut, payOf, placeCostsHer, placeHits, placeHitsHer, saysLost, showing, stepped, theirs, useMark, waits, walkOff } from "./spot-verbs.ts";

/** A fight's row by its key ("a2-gap"), or null for one with no trick. */
export const rowOf = (key: string): SpotRow | null => SPOTS1[key] ?? SPOTS2[key] ?? SPOTS3[key] ?? SPOTS4[key] ?? HARD_SPOTS[key] ?? BOSS_SPOTS[key] ?? null;

/** Whether a fight's spot has its bonus by kind: one with no trick, and the hard fights, the bosses and the last fight, whose trick is beside it. */
export function keepsBonus(key: string | undefined): boolean {
  const row = key === undefined ? null : rowOf(key);
  return row === null || row.boss !== undefined || row.hard === true || row.last === true;
}

/** The keys of every fight that has a row. */
export const spotKeys = (): readonly string[] => [SPOTS1, SPOTS2, SPOTS3, SPOTS4, HARD_SPOTS, BOSS_SPOTS].flatMap((x) => Object.keys(x));

/** A row's words at this difficulty. */
const said = (w: Says, hard: boolean): string => (typeof w === "string" ? w : w(hard));

/** What a trick pays, in words: "30 coin, and a part"; where it pays one of them, "35 coin, or a card offered already Fixed". */
export const payWords = (pays: readonly SpotPay[], either = false): string => {
  const words = pays.map((p) => payOf(p).words);
  const last = either ? "or" : "and";
  return words.length < 3 ? words.join(`, ${last} `) : `${words.slice(0, -1).join(", ")}, ${last} ${words.at(-1)!}`;
};

/** What reads a spot's kinds where the spot pays none of them: a part of hers, which goes by the first alone, or a card in her deck, which goes by each. */
export const READS_KINDS: { readonly part: PartKey; readonly card: CardKey } = { part: "locals_only", card: "when_in_rome" };
/** Which of the two she has. */
export const kindsReadBy = (parts: readonly string[], cards: readonly string[]): { readonly part: boolean; readonly card: boolean } => ({ part: parts.includes(READS_KINDS.part), card: cards.includes(READS_KINDS.card) });
export const readsKinds = (parts: readonly string[], cards: readonly string[]): boolean => Object.values(kindsReadBy(parts, cards)).includes(true);

// ---- where it stands -------------------------------------------------------------------------------------------------------

/** The trick as a fight opens, from its case; null at a spot with none. */
export function spotStarts(kase: CaseLine): SpotNow | null {
  const row = kase.trick === undefined ? null : rowOf(kase.trick);
  return row === null ? null : { key: kase.trick!, state: "open", n: 0, on: [], won: 0 };
}

/** The row and its count while the trick is open (or the place does what it does by itself), or null. */
function openAt(es: EncSim, s: LineState): (SpotAt & { readonly row: SpotRow }) | null {
  // A fight an earlier build saved has none.
  const now = s.spot.trick ?? null;
  const row = now === null || now.state !== "open" ? null : rowOf(now.key);
  return row === null ? null : { es, s, now: now!, row };
}

/** The row and its count whatever has become of the trick: for what the place does to her all fight. */
function here(es: EncSim, s: LineState): (SpotAt & { readonly row: SpotRow }) | null {
  const now = s.spot.trick ?? null;
  const row = now === null ? null : rowOf(now.key);
  return row === null ? null : { es, s, now: now!, row };
}

/** Those a landing sends out of the fight without felling them, by uid: whoever leaves by what it does at the place, and each of the gods' own whom its feats send home, all the bodies of him. */
export function goWith(es: EncSim, s: LineState, landing: Landing): ReadonlySet<number> {
  const sends = godsWatch(es) ? [] : settle(featsInput(es, barLands(es, s), landing.fells)).sends.map((x) => x.id);
  return new Set([...(landing.trick?.goes ?? []), ...daemonsStanding(es).filter((x) => sends.filter((id) => id === x.uid).length >= x.bodies).map((x) => x.uid)]);
}

/** Whether a landing leaves nobody: each of them falls to it or goes with it, and nobody is still to come. With a boss down whoever is none of the gods' goes home with him. */
function leavesNobody(es: EncSim, s: LineState, landing: Landing): boolean {
  if (landing.endsFight) return true;
  const go = goWith(es, s, landing), down = (uid: number): boolean => go.has(uid) || (landing.fells.includes(uid) && !landing.up.includes(uid));
  const bosses = bossesHere(es, s), over = bosses.length > 0 && bosses.every(down), his = daemonsStanding(es).map((x) => x.uid);
  if (moreOfHis(es, landing.fells.filter((uid) => !go.has(uid))) || (!over && es.enc.waves.some((w) => w.came === 0))) return false;
  return (over ? his : es.enc.enemies.map((e) => e.uid as number)).every(down);
}

/** Whether a landing beats the boss here, though the fight goes on with one of the gods' beside him: the boss's rule is over with him, and does nothing to her any more. */
const beatsHim = (es: EncSim, s: LineState, l: Landing): boolean => ((bosses) => bosses.length > 0 && bosses.every((uid) => l.fells.includes(uid) && !l.up.includes(uid)))(bossesHere(es, s));

/** The health a landing costs her at the place, or null: nothing where it wins the fight, nor once Bail Money has caught her this turn (`LineState.bailed`). */
export function landCosts(es: EncSim, s: LineState, landing: Landing): SpotBlow | null {
  const at = here(pastShut(es, landing), s);
  const blow = s.bailed || leavesNobody(es, s, landing) || beatsHim(es, s, landing) ? null : (at?.row.landCosts?.(at, landing) ?? null);
  return blow === null || blow.n <= 0 ? null : blow;
}
/** The place takes it. */
export const landCost = (es: EncSim, s: LineState, cost: SpotBlow | null): void => {
  if (cost?.by !== undefined) {
    moved(es, cost.n, 1, () => cost.says, cost.by, HE_STRIKES);
    heHitsHer(es, cost.by, cost.n);
  } else if (cost?.hit === true) placeHitsHer(es, cost.n);
  else if (cost !== null) placeCostsHer({ es, s }, cost.n);
};

/** What whoever steps into the cleared room hits her for as he comes, by the place's own rule, or null where it has none. */
export function swingsHere(es: EncSim, s: LineState, landing: Landing | null): SpotBlow | null {
  const at = here(pastShut(es, landing), s);
  return at?.row.swings?.(at, landing) ?? null;
}

/** Whether whoever is next steps in here as soon as only one of them is left. */
export const spotBeside = (es: EncSim, s: LineState): boolean => isHard(es) && here(es, s)?.row.beside === true;
/** In the fight of one of the gods' at his own stop, the next lot steps in as every so manieth turn ends, whoever still stands. */
const EVERY = 2;
/**
 * The turn whose end lets in whoever is next, this one or one to come, where it goes by the turn: in his own fight, on both settings; null anywhere else. Regression
 * (counted, 2027-01-01): they came as the room was cleared, so she left two of his people there with 2 and 3 health, who did her no harm, and built up
 * her line for nine turns: nearly half of his fights in Act 2 went on past nine.
 */
export const nextOnTurn = (es: EncSim): number | null => (debtOf(es)?.here?.is !== "him" ? null : Math.ceil(Math.max(1, es.enc.turn) / EVERY) * EVERY);
/** So many come at once, as a sentence goes on: "the next steps in", "the next two step in". */
export const stepIn = (n: number): string => (n === 1 ? "the next steps in" : `the next ${numberWord(n)} step in`);
/** How whoever is next, `n` of them, comes in, where the place has its own way, or null for as the room is cleared. `goesOn`: her turn goes on after the landing (Double Set), and one that clears the room lets them in there and then. */
export const spotComes = (es: EncSim, s: LineState, n: number, goesOn: boolean): string | null =>
  nextOnTurn(es) !== null ? `${capitalize(stepIn(n))} as turn ${nextOnTurn(es)} ends, whoever still stands.` : spotBeside(es, s) ? (goesOn ? `With none of them left ${stepIn(n)} at once, and with only one left as your turn ends.` : `With only one of them left, or none, ${stepIn(n)} as your turn ends.`) : (here(es, s)?.row.comes ?? null);
/** Whether what he then does goes by his place among them. */
export const spotByPlace = (es: EncSim, s: LineState): boolean => here(es, s)?.row.byPlace === true;

/** What each of those who step into the cleared room does besides, by the place's rule, or null where they do nothing but hit. */
export function arrivesHere(es: EncSim, s: LineState, landing: Landing | null): SpotArrival | null {
  const at = here(pastShut(es, landing), s);
  return at?.row.arrives?.(at, landing) ?? null;
}
/** What the landing being dealt has them do, asked before its blow while the line lay there; undefined outside one. */
let bringing: SpotArrival | null | undefined;
/** Deals a landing's blow with what it has those do who step in on it already settled. */
export function bringingIn<T>(es: EncSim, s: LineState, landing: Landing, deals: () => T): T {
  const before = bringing;
  bringing = arrivesHere(es, s, landing);
  try {
    return keepingOut(landing, deals);
  } finally {
    bringing = before;
  }
}
/** Whether a landing is coming down now. */
export const landsNow = (): boolean => bringing !== undefined;
/**
 * The others have had their turn: whoever stepped in this one does what he came to do. What the landing itself is to pay
 * for the room (`paid`) is asked by another where he has fallen since.
 */
export function spotArrivals(es: EncSim, s: LineState): void {
  const came = s.arrivals ?? [];
  delete s.arrivals;
  for (const { who, what } of came) {
    if (es.enc.outcome !== null) return;
    const up = es.enc.enemies.filter((e) => e.hp > 0).map((e) => e.uid as number);
    arrives(es, s, what.paid === true && !up.includes(who) ? (up[0] ?? who) : who, what);
  }
}
/**
 * She lands in the middle of her turn, and it goes on: the coin they want as they step in is taken there and then, for they
 * may fall before anybody else moves. Regression (played by hand, 2026-12-28): Cannonball cleared a room of Load-Bearing,
 * LAND the next one, and nobody ever took the coin the first had cost her.
 */
export function spotTakesCoin(es: EncSim, s: LineState): void {
  const fees = (s.arrivals ?? []).filter((a) => a.what.does === "fee");
  if (fees.length === 0) return;
  s.arrivals = s.arrivals!.filter((a) => !fees.includes(a));
  for (const { who, what } of fees) if (es.enc.outcome === null) arrives(es, s, who, what);
}

/** What this end of the turn would do at the spot, or null. Asked with the line still up; it changes nothing. */
export function would(es: EncSim, s: LineState, end: SpotEnd): SpotDid | null {
  const at = openAt(es, s);
  return at?.row.does?.(at, end) ?? null;
}

/** A landing with what it would do at the spot on it; one that keeps the next ones away ends the fight by clearing the room. */
export function withTrick(es: EncSim, s: LineState, foe: number | null, l: Landing, clears: boolean): Landing {
  if (!l.endsFight && beatsHim(es, s, l)) return l;
  // One who goes home for the trick is nobody left to fight: the row is asked of the landing as the one that wins.
  const landing = !l.endsFight && openAt(es, s) !== null && leavesNobody(es, s, l) ? { ...l, endsFight: true } : l;
  const trick = would(es, s, foe === null ? { t: "thing", landing } : { t: "land", foe, landing });
  if (trick === null) return l;
  if (trick.ends === true) return { ...l, trick, endsFight: true, heldLands: 0 };
  return clears && openAt(es, s)!.row.alone === true ? { ...l, trick, endsFight: true, heldLands: 0 } : { ...l, trick };
}

/** The thing in the row she can land on now, or null: not while one of them has her, who is all she can land on. */
export function targetNow(es: EncSim, s: LineState): ThingNow | null {
  const at = openAt(es, s);
  const target = at?.row.target;
  if (at === null || target === undefined) return null;
  if (target.all === undefined) return target;
  const all = target.all(at);
  if (all <= 0) return null;
  // As it hangs now: the row's own count goes on as it tips, and only then does what was in it come down.
  const was: SpotAt = { ...at, now: { ...at.now, on: [...at.now.on] } };
  return { name: target.name, ...(target.held === true ? { held: true } : {}), all, falls: (comes) => target.falls(was, comes) };
}
/** The thing in the row as it is now: each of them gets a share of the landing, or `all`, what it holds, from a landing that comes to that much. */
export type ThingNow = { readonly name: string; readonly held?: true } & ({ readonly share: number; readonly all?: never } | { readonly all: number; readonly falls: (comes: number) => Falls; readonly share?: never });

// ---- done ------------------------------------------------------------------------------------------------------------------

/** Before a landing's blow: where it does the trick, those still to come don't, so a blow that clears the room has won. */
export function beforeBlow(es: EncSim, s: LineState, l: Landing): void {
  const at = openAt(es, s);
  if (at === null) return;
  underWay.set(at.now, l);
  if (l.trick === undefined) return;
  if (at.row.alone === true) callOff(es);
  at.row.before?.(at, l.trick);
}

/** The landing under way at each spot, from before its blow until it is over: what it said it does there is all it does, whoever it fells. */
const underWay = new WeakMap<SpotNow, Landing>();

/** Where the trick's thing is left once it is done: what the log says and the page keeps. */
const restsAt = (row: SpotRow, at: SpotAt): number => row.rests?.(at) ?? 1;

/** The trick is done: the row does what it does, and each thing it pays is given. A step only brings it on. */
function finish(at: SpotAt & { readonly row: SpotRow }, end: SpotEnd | SpotMoment, did: SpotDid): void {
  const { es, s, now, row } = at;
  if (did.step === true) {
    // A thing that comes to somebody is seen to come before it is felt.
    if (did.thing !== undefined) moved(es, did.n, 1, () => did.says, did.foe, did.thing);
    row.did?.(at, end, did);
    if (did.thing === undefined) moved(es, now.n, row.at?.(at) ?? 0, () => did.says, did.foe);
    return;
  }
  if (row.again !== true) now.state = "done";
  const pays = did.pays ?? row.pays;
  emitMech(es, LINE, LINE_EV.spotDone, did.n, () => did.says, { own: { pays, thing: did.thing ?? row.thing, rests: restsAt(row, at) } satisfies SpotDone as unknown as Json, ...(did.foe === undefined ? {} : { foe: did.foe as EnemyUid }) });
  row.did?.(at, end, did);
  for (const p of pays) {
    const paid = payOf(p);
    paid.gives?.(es, s);
    now.won += paid.worth;
  }
}

/**
 * A landing is over, its blow dealt and the line still in hand: the trick, where it did it, though it felled the first of
 * them (`at` is the trick as it stood before the blow, `spotNow`).
 */
export function spotLands(at: ReturnType<typeof spotNow>, end: Extract<SpotEnd, { readonly landing: Landing }>): void {
  if (at === null) return;
  underWay.delete(at.now);
  if (end.landing.trick?.later !== undefined) return;
  if (end.landing.trick !== undefined) {
    finish(at, end, end.landing.trick);
    if (at.now.state === "gone") saysLost(at);
  }
  else if (at.now.state === "open" && at.es.enc.outcome === null) at.row.ended?.(at, end, leavesNobody(at.es, at.s, end.landing));
}

/** The open trick as it stands, to be handed back once the blow is dealt. */
export const spotNow = (es: EncSim, s: LineState): (SpotAt & { readonly row: SpotRow }) | null => openAt(es, s);

/** She has ridden on, her cards and parts have said their piece, and nobody has acted: the trick, where this ride does it (`did`, asked before the ride). */
export function spotRides(es: EncSim, s: LineState, did: SpotDid | null): void {
  const at = openAt(es, s);
  if (at === null || did?.later !== undefined) return;
  if (did !== null) {
    if (at.row.alone === true) callOff(es);
    finish(at, { t: "ride" }, did);
  } else at.row.ended?.(at, { t: "ride" }, false);
}

// ---- the place's own moments -------------------------------------------------------------------------------------------------

/** Her turn starts: the place is set out on the first, and does what it does by itself. */
export function spotTurnStarts(es: EncSim, s: LineState): void {
  // The tip, kept: a hard fight has more parts to pick from.
  if (es.enc.turn === 1 && holdsMark(s, "tip") > 0 && caseDef(es.game.content, es.enc.caseId).tier === "elite") {
    es.enc.bonusRewards.push({ grant: "more", of: "relics", n: TIP_PARTS });
    useMark(s, "tip");
  }
  // Nobody is sure it was her (Wanted): each Provost of the act looks twice before he moves.
  if (es.enc.turn === 1 && holdsMark(s, "unseen") > 0) for (const uid of [...kindOf(es, "provost"), ...kindOf(es, "marshal")]) waits(es, uid);
  const [men, him] = [atTheGate(es, s), greatest(es)];
  if (men > 0 && him !== null) placeHits(es, him, men * gateOf(isHard(es)));
  const at = openAt(es, s);
  if (at === null) return;
  if (es.enc.turn === 1) at.row.opens?.(at);
  const did = at.row.turnStarts?.(at) ?? null;
  if (did !== null && es.enc.outcome === null) finish(at, { t: "turn" }, did);
}

/** What falling off would do at the spot, or null; and she has fallen off. */
export function fallsFor(es: EncSim, s: LineState): SpotDid | null {
  const at = openAt(es, s);
  return at?.row.falls?.(at) ?? null;
}
/** Whether LAND too says what the foes' moves bring on here (`hearsLandings`). */
export const spotAsksAfter = (es: EncSim, s: LineState): boolean => openAt(es, s)?.row.asksAfter === true;
export const spotHearsLandings = (es: EncSim, s: LineState): boolean => openAt(es, s)?.row.hearsLandings === true;
/** What Ride on says of the spot, or a LAND, from what the copy of it heard: the place's own doing as her next turn starts, or a foe's move that brings the trick on. */
export function spotHears(es: EncSim, s: LineState, heard: readonly SpotHeard[], landing?: Landing): SpotDid | null {
  const at = openAt(es, s);
  if (at === null) return null;
  // Done by what this end brings about: her hits on them in their turn, what her Styles do first, or as her next turn starts.
  const then = heard.find((h) => h.ev === LINE_EV.spotDone);
  if (then !== undefined) return { n: then.n, ...(then.at === "end" ? {} : { later: true as const }), says: then.told, ...(then.pays === undefined ? {} : { pays: then.pays }) };
  return at.row.hears?.(at, heard, landing) ?? null;
}
/** What stands over each of them for what the ride brings him to do, in place of the hit he shows. */
export function spotSigns(es: EncSim, s: LineState, heard: readonly SpotHeard[]): readonly SpotSign[] {
  const at = openAt(es, s);
  return at?.row.signs?.(at, heard) ?? [];
}
export function spotFell(es: EncSim, s: LineState): void {
  const [at, did] = [openAt(es, s), fallsFor(es, s)];
  if (at !== null && did !== null) finish(at, { t: "fall" }, did);
}

/** Her turn is over, landed or ridden, and they have still to act. */
export function spotTurnEnds(es: EncSim, s: LineState): void {
  const at = openAt(es, s);
  const did = at?.row.turnEnds?.(at) ?? null;
  if (at !== null && did !== null) finish(at, { t: "ride" }, did);
}

/** The cards of her hand the place leaves there as her turn ends. */
export function spotStays(es: EncSim, s: LineState): readonly CardUid[] {
  const at = openAt(es, s);
  return at?.row.stays?.(at) ?? [];
}

/** The kind of trick whose next one the place stops from scoring, or null. */
export function spotStops(es: EncSim, s: LineState): Kind | null {
  const at = openAt(es, s);
  return at?.row.stops?.(at) ?? null;
}

/** Her hand is drawn. */
export function spotDrawn(es: EncSim, s: LineState): void {
  const at = openAt(es, s);
  at?.row.drawn?.(at);
}

/** Whether the place minds each card she plays, and one she has played is done. */
export const spotMinds = (es: EncSim, s: LineState): boolean => openAt(es, s)?.row.played !== undefined;
export function spotPlayed(es: EncSim, s: LineState): void {
  const at = openAt(es, s);
  at?.row.played?.(at);
}

/** A trick has joined the line; which of its turn's it was is kept on it where the place counts them. */
export const spotNumbers = (es: EncSim, s: LineState): boolean => openAt(es, s)?.row.counts !== undefined;
export function spotJoined(es: EncSim, s: LineState, hers: boolean): void {
  const at = openAt(es, s);
  at?.row.joined?.(at, hers);
  if (hers) paysFor(es, s, here(es, s)?.row ?? null);
}
/** What a trick with these symbols would pay of the room's prices, laid now, or null. */
export const spotOwes = (es: EncSim, s: LineState, put: BarRead): Priced | null => owesFor(es, s, here(es, s)?.row ?? null, put);

/** The net the place holds over one kind of her tricks, or null. */
export function spotNet(es: EncSim, s: LineState): SpotNet | null {
  const at = openAt(es, s);
  return at?.row.net?.(at) ?? null;
}


/** How many times over the points of a trick count here in a landing on this foe, or on nobody yet. */
export function spotCounts(es: EncSim, s: LineState, foe: number | null): (card: LineCard) => number {
  const at = openAt(es, s);
  const counts = at?.row.counts;
  return at === null || counts === undefined ? () => 1 : (card) => counts(at, foe, card);
}

/** Why the place counts a trick more than once or not at all, in a sentence. */
export function spotCountsSays(es: EncSim, s: LineState, card: LineCard): string | null {
  const at = openAt(es, s);
  return at?.row.countsSays?.(at, card) ?? null;
}

/** Why a card of her hand would be none of the tricks the place counts, laid now, in a sentence; null where it would, and where the place counts none. */
export function spotSkips(es: EncSim, s: LineState, card: LineCard): string | null {
  const at = openAt(es, s);
  return at?.row.skips?.(at, card) ?? null;
}

/** How many times over a whole landing counts here, and what for, or null for as it is. */
export function spotMultiplies(es: EncSim, s: LineState): { readonly n: number; readonly words: string } | null {
  const at = openAt(es, s);
  const m = at?.row.multiplies?.(at) ?? null;
  return m === null || m.n === 1 ? null : m;
}

/** What the place adds to the line's multiplier here, or did before the last `ago` tricks of the line. */
export function spotAdds(es: EncSim, s: LineState, ago = 0): number {
  const at = openAt(es, s);
  return at?.row.adds?.(at, ago) ?? 0;
}

/** Whether nobody closes in on a ride from here, and whether he is out of a landing's reach. */
export const spotQuiet = (es: EncSim, s: LineState): boolean => {
  const at = openAt(es, s);
  return at?.row.quiet?.(at) === true;
};
export const spotOut = (es: EncSim, s: LineState, uid: number): boolean => {
  if (daemonOut(es, uid)) return true;
  const at = openAt(es, s);
  return at?.row.out?.(at, uid) === true;
};
export const spotOutSays = (es: EncSim, s: LineState, uid: number): string | null => {
  if (daemonOut(es, uid)) return IN_THE_AIR.says;
  const at = openAt(es, s);
  return at?.row.outSays?.(at, uid) ?? null;
};
/** Whether what is left of a landing on `on` here never goes on into him. */
export const spotRestSkips = (es: EncSim, s: LineState, uid: number, on: number): boolean => {
  const at = openAt(es, s);
  return at?.row.restSkips?.(at, uid, on) === true;
};
/** Whether others stand before him, so that only a landing on them gets to him. */
export const spotBehind = (es: EncSim, s: LineState, uid: number): boolean => {
  const at = openAt(es, s);
  return at?.row.behind?.(at, uid) === true;
};

/** What the place has him get back up with when he falls; null where it has no say. */
export const spotRises = (es: EncSim, s: LineState, enemy: EnemyId, felled: readonly number[] = []): Rises | null => {
  const at = openAt(es, s);
  return at?.row.rises?.(at, enemy, felled) ?? null;
};

/** The health of those the place has still to bring in. */
export const spotBrings = (es: EncSim, s: LineState): number => {
  const at = openAt(es, s);
  return at?.row.brings?.(at) ?? 0;
};

/** Those a boss's fight is about who still stand, mostly one: the fight is over when the last of them is down. */
export function bossesHere(es: EncSim, s: LineState): readonly number[] {
  const k = openAt(es, s)?.row.boss;
  return k === undefined ? [] : kindOf(es, k);
}

/** One of them has made his move, and what it took off her is still known. */
export function spotActed(es: EncSim, s: LineState, uid: EnemyUid): void {
  const at = openAt(es, s);
  at?.row.acted?.(at, uid as number, es.enc.turnState.tookFromYou ?? 0);
}
/** Whether the Block one of them puts up stays on him. */
export const spotKeepsBlock = (es: EncSim, s: LineState, uid: EnemyUid): boolean => {
  const at = openAt(es, s);
  return at?.row.keepsBlock?.(at, uid as number) === true;
};

/** Somebody has come in. */
export function spotCame(es: EncSim, s: LineState, uid: EnemyUid): void {
  const at = openAt(es, s);
  at?.row.came?.(at, uid as number);
  const swing = stepped(es, uid as number) ? swingsHere(es, s, null) : null;
  if (swing !== null && swing.n > 0) {
    if (swing.noHit === true) placeCostsHer({ es, s }, swing.n);
    else heHitsHer(es, uid as number, swing.n);
  }
  const what = !stepped(es, uid as number) ? null : bringing === undefined ? arrivesHere(es, s, null) : bringing;
  if (what?.paid === true && (bringing === undefined || s.arrivals?.some((a) => a.what === what) === true)) return;
  if (what !== null && comesToMuch(what) && es.enc.outcome === null) s.arrivals = [...(s.arrivals ?? []), { who: uid as number, what }];
}

/** The move one of them shows for the turn to come, and his attack, as the place has them. */
export const spotShows = (es: EncSim, s: LineState, uid: EnemyUid, picked: ActionId): ActionId => {
  const at = openAt(es, s);
  return at?.row.shows?.(at, uid as number, picked) ?? picked;
};
export const spotAttack = (es: EncSim, s: LineState, uid: EnemyUid, as: FoeAttack): SizedAttack | null => {
  const at = openAt(es, s), e = enemyByUid(es, uid);
  const share = e === null || e.intent === null ? 1 : evenShare(es.game, es.enc.caseId, e.enemy, e.intent.action);
  const his = share === 1 ? as : { ...as, amount: Math.round(as.amount * share) };
  return at?.row.attack?.(at, uid as number, his) ?? (share === 1 ? null : his);
};

/** What is said of a move that does nothing this turn, because the place holds its hit back: his sign's words are the same (client/table.tsx `chipOf`). */
export const NO_HIT = "doesn't hit you this turn";
export const spotIntentText = (es: EncSim, s: LineState, uid: EnemyUid): string | null =>
  spotAttack(es, s, uid, { amount: 1, times: 1, flags: [] })?.times === 0 ? `${showing(es, uid as number)}: ${NO_HIT}` : null;

/** The men she sent home (Pressed Men) who have been at the act's boss, as his fight opens. */
const atTheGate = (es: EncSim, s: LineState): number => (es.enc.turn === 1 && caseDef(es.game.content, es.enc.caseId).tier === "boss" ? holdsMark(s, "home") : 0);

/** What stands on one of them by the place's rule, or by what an earlier place left her with. */
export function spotTraits(es: EncSim, s: LineState, uid: EnemyUid): readonly FoeTrait[] {
  const at = openAt(es, s);
  const own = at?.row.stands?.(at, uid as number) ?? [];
  const men = atTheGate(es, s), his = daemonTraits(es, uid as number);
  if (his.length > 0) return [...own, ...his];
  if (men > 0 && greatest(es) === uid) return [...own, homeTrait(men, isHard(es))];
  return holdsMark(s, "licence") > 0 && kindOf(es, "privateer").includes(uid as number) ? [...own, LICENCE_TRAIT] : own;
}

/** What an earlier place has left on a fight of the act: which mark, how much of it, and what that does there, in the fight's own words. */
export type LeftAt = { readonly mark: ActMark; readonly n: string; readonly says: string };
/**
 * What the act's marks will do at a fight she has not come to, for its map: what that fight opens with (`spotTraits`,
 * `spotTurnStarts`) stands on whom it touches from the moment she has it.
 * Regression (2026-12-24, somebody's whole evening): two men sent home had taken 100 off the act's boss, and on the map he
 * was as whole as before, until his fight opened.
 */
export function leftAt(kase: Pick<CaseDef, "tier" | "enemies" | "waves" | "hardWaves">, marks: ActMarks | undefined, act: number, hard: boolean): readonly LeftAt[] {
  const { of } = marksIn(marks, act), any = (slots: readonly EnemySlot[], ...ks: readonly FoeKey[]): boolean => slots.some((x) => ks.some((k) => x.enemy === foe(k)));
  const told = (t: FoeTrait): string => `${t.name}: ${t.says.charAt(0).toLowerCase()}${t.says.slice(1)}`;
  const men = kase.tier === "boss" ? homeTrait(of.home ?? 0, hard) : null;
  return [
    ...(men !== null && (of.home ?? 0) > 0 ? [{ mark: "home" as const, n: men.name, says: told(men) }] : []),
    ...(kase.tier === "elite" && (of.tip ?? 0) > 0 ? [{ mark: "tip" as const, n: `+${TIP_PARTS}`, says: "Here there's one more part to pick from." }] : []),
    ...((of.licence ?? 0) > 0 && any(caseSlots(kase as CaseDef), "privateer") ? [{ mark: "licence" as const, n: "", says: told(LICENCE_TRAIT) }] : []),
    ...((of.unseen ?? 0) > 0 && any(kase.enemies, "provost", "marshal") ? [{ mark: "unseen" as const, n: "", says: `${rowOf("a1-poster")!.name}: every Provost loses his first move.` }] : []),
  ];
}

/** Whether riding on out of somebody's hands costs nothing here. */
export const spotDrags = (es: EncSim, s: LineState): boolean => openAt(es, s)?.row.drags === true;

/** Whether he is one the fight itself brought, there from the start or in a later room (core `s0`, `w0s0`), and not somebody a move called or a debt sent. */
const itsOwn = (origin: string): boolean => /^(w\d+)?s\d+$/.test(origin);

/** One of them has gone: the first of the spot's own to fall takes the trick with him, unless it is open to the end. One who gets back up hasn't fallen, and one of the gods' is none of theirs. */
export function spotGone(es: EncSim, s: LineState, uid: EnemyUid, fallen: FallenFoe): void {
  const at = openAt(es, s);
  if (at === null) return;
  const did = at.row.gone?.(at, uid as number, itsOwn(fallen.was.origin)) ?? null;
  const by = underWay.get(at.now);
  const its = by !== undefined && (by.trick !== undefined || by.fells.includes(uid as number));
  if (did !== null && !its && es.enc.outcome === null) finish(at, { t: "ride" }, did);
  // The last fight's boss is on nobody's board before it has come out of Velvet.
  if (at.row.boss !== undefined && (at.row.last !== true || s.receiver) && kindOf(es, at.row.boss).length === 0 && es.enc.outcome === null) bossDown(at);
  const up = enemyByUid(es, uid) !== null;
  const debts = debtOf(es)?.standing.some((x) => x.uid === (uid as number)) === true;
  if (at.row.allFight === true || at.row.place === true || up || debts || fallen.was.hp > 0 || at.now.state !== "open") return;
  // The landing that fells him may be the one that does it: only then is it known whether it can be done again.
  if (by?.trick === undefined) lost(at);
  else at.now.state = "gone";
}

/** An act's boss is down: everybody who stood with him goes home. One of the gods' who came for a debt stays, and with him the fight; the boss's rule is over. */
function bossDown({ es, now }: SpotAt): void {
  if (daemonsStanding(es).length > 0) now.state = "gone";
  walkOff(es, daemonsStanding(es).map((x) => x.uid));
}

// ---- what is read of it ------------------------------------------------------------------------------------------------------

/** The trick as a screen reads it. */
export function spotView(es: EncSim, s: LineState): SpotTrickView | null {
  const now = s.spot.trick ?? null;
  if (now === null) return null;
  const row = rowOf(now.key);
  if (row === null) return null;
  const at: SpotAt = { es, s, now };
  const open = now.state === "open";
  const still = now.state === "gone" ? (row.still?.(at) ?? null) : null;
  const note = open ? (row.note?.(at) ?? null) : null;
  const own = open ? row.now?.(at) : still === null ? undefined : { says: still, rule: still };
  return {
    key: now.key,
    here: row.foes === true ? "foes" : row.place === true && (row.does === undefined || row.byItself === true) && row.good === undefined ? "place" : "trick",
    state: now.state,
    n: now.n,
    on: [...now.on],
    things: { [row.thing]: now.state === "done" ? restsAt(row, at) : (row.at?.(at) ?? 0), ...row.things?.(at) },
    note: note === null || typeof note === "string" ? note : note.bad,
    noteBad: note !== null && typeof note !== "string",
    good: open && row.good?.(at) === true,
    says: own?.says ?? said(row.says, isHard(es)),
    rule: own?.rule ?? said(row.more ?? row.rule, isHard(es)),
    still: still !== null,
    pays: (open ? row.paysNow?.(at) : undefined) ?? row.pays,
    ...(open && row.net !== undefined ? { net: row.net(at) } : {}),
    chalked: open ? (row.chalked?.(at) ?? []) : [],
    who: open ? (row.who?.(at) ?? []) : [],
    sign: priced(row, isHard(es), at, open ? row.sign(isHard(es), at) : { marks: still === null ? [] : row.sign(isHard(es), at).marks.filter((m) => m.does === "costs" || m.does === "hits") }),
  };
}

/** A sign with the room's price tag on it, where it has one. */
function priced(row: SpotRow, hard: boolean, at: SpotAt | null, sign: SpotFigure): SpotFigure {
  const tag = priceTag(row, hard, at);
  return tag === undefined ? sign : { ...sign, priced: tag };
}
/** Sentences one after another; a row can leave one out. */
const together = (...says: readonly string[]): string => says.filter((x) => x !== "").join(" ");

/** A place's small sign as its fight opens: on the map's stop and in the wiki. */
export function spotSign(key: string, hard: boolean): { readonly thing: string; readonly figure: SpotFigure; readonly pays: readonly SpotPay[] } | null {
  const row = rowOf(key);
  return row === null ? null : { thing: row.thing, figure: priced(row, hard, null, row.sign(hard, null)), pays: row.pays };
}

/** A row's words and what it pays, at a difficulty: for the map and the wiki, where nobody is in the fight yet. `rule` is the row's own, "" where it has none; `tag` is all its price tag says. */
export function spotSays(key: string, hard: boolean): { readonly says: string; readonly ahead: string; readonly rule: string; readonly tag: string | null; readonly pays: string } | null {
  const row = rowOf(key);
  if (row === null) return null;
  const tag = priceTag(row, hard, null), rule = tag?.rule ?? "";
  return { says: together(said(row.says, hard), rule), ahead: together(said(row.ahead ?? row.says, hard), rule), rule: said(row.rule, hard), tag: tag === undefined ? null : `${tag.rule} ${tag.says}`, pays: payWords(row.pays, row.either) };
}

/** What the trick has paid the run, and how much of its pay the turns so far are worth, in coin: the test player's. */
export function spotWorth(es: EncSim, s: LineState): number {
  const now = s.spot.trick ?? null;
  if (now === null) return 0;
  const at = es.enc.outcome === null ? openAt(es, s) : null;
  const all = at === null ? 0 : at.row.pays.reduce((n, p) => n + payOf(p).worth, 0);
  return now.won + (at === null ? 0 : all * Math.min(1, Math.max(0, at.row.worth?.(at) ?? 0)));
}
