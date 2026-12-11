// Beast's cue table (packages/shell/src/game.ts `CueTable`): what each event of a step's log means on the screen, in the
// shell's beats. The stage moves the figures by these beats alone; the effects overlay flies a `card` beat's card between
// zones, pops a hit's number over its plate and slams a status's stamp onto it. The unit "motion" of the T7 architect's
// plan (run/results/T7/r1/p0/architect.md); section numbers are the synthesis's, "the packet" is the style packet.
//
// - Fright is the pen's, never a blow: a thing's nerve falls by core `loseHp` (an `hp` event of cause "bleeding") and
//   what runs past it is told as `panicked`. One landing of Fright is the two together, a hit on the thing: its number
//   pops and it takes its hit pose, which the style paints afraid (packet 5 and 10: fear is painted, never a move made
//   in code).
// - A play: the card flies from the hand to `played`, and stays out there until the turn ends. Fright a card gives of
//   its own (a scare, Megaphone's word, a Fright by the days) is his attack, set on the play's start, each landing one of
//   its blows: a lunge at the front thing, a sweep from where he stands at one behind it or at several. Its Loud number,
//   its last operation, is one moment after that: every loose thing's Fright pops at once, and with nothing of its own
//   before it he shouts it (his attack pose, the door slammed shut).
// - The press: a thing that runs in or is held takes the open door's stamp where it stands (2.8: no figure crosses the
//   stage). A shut: he slams the door, and everything behind it takes its defeat pose at once, to stay (the stage's
//   `stays`); the lock the same, without him. A burst: everything in the pen comes out in its attack pose, its Riled
//   stamp on it. The pen's numbers (bars, days, the pot, Hype, a rattle, a cut, a sag) and the dares hold a moment.
// - The scarecrow, Crowd Pleaser, Indoor Voice's price and the chain frighten every loose thing at once, as a Loud does.
// - A thing's act: the light moves to it, and it attacks him as often as its act hits him, by its move's way of hitting.
// - As the turn ends, the cards played fly from `played` to the discard.
// - Block, a status gained, healing, arrivals and falls are the shell's beats; the page cuts where a fight starts or
//   ends, the day turns or the run ends. Weights are by role: a boss, an elite heavy, every other thing and the Beast
//   medium.

import type { CardUid, EnemyDef, GameEvent, HowDone, UnitRef, Zone } from "../../../packages/core/src/index.ts";
import type { Beat, Block, Cue, CueTable, FigureId, Swing, Weight } from "../../../packages/shell/src/game.ts";
import { isBlock } from "../../../packages/shell/src/game.ts";
import { readMs } from "../../../packages/shell/src/stage/timing.ts";
import { game } from "../content/index.ts";
import { RILED } from "../content/keys.ts";
import { loudOf } from "../mechanics/pen/data.ts";
import { DARE, PEN } from "../mechanics/types.ts";
import type { BeastEvent, BeastObs, GlyphName, PenTurn, Shape } from "./shape.tsx";
import { HERO, ZONE, thingFigure } from "./shape.tsx";

type At = Parameters<CueTable<Shape>["beats"]>[1];
type EventCue = Extract<Cue<BeastEvent>, { readonly t: "event" }>;
type Of<K extends GameEvent["e"]> = Extract<GameEvent, { readonly e: K }>;
type Mech = Of<"mech">;
type OnThing = { readonly unit: "enemy"; readonly uid: number };

/** How long a moment of the pen holds the replay, in ms at Normal: time for the page to show it. */
const HOLD = {
  /** A number of the pen's changes: bars put up or taken down, days chalked, the pot, Hype, a rattle, a cut, a sag. */
  pen: 240,
  /** A power goes down (Hold the Door, the Megaphone, Everybody Back In), a hider is found, a card is hushed. */
  power: 300,
  /** A dare is made, paid or lost. */
  dare: 300,
  /** Every loose thing takes Fright at once. */
  volley: 200,
  /** The door locks by itself, the pen bursts, a short pen leaks: a beat before what it does lands. */
  door: 300,
  /** The fight's last cell: its things sit in their cages a moment before the page cuts away. */
  lastCell: 600,
} as const;

/**
 * A hold of the game's own: `ms` at light and lively; at off only as long as its number takes to read, and none for a
 * moment with no number (the maintainer's ruling on ask T7-off-pace: motion off is brisker, not only stiller).
 */
function hold(ms: number, at: At, n: number | null = null): Beat {
  return { beat: "hold", ms: at.level === "off" ? (n === null ? 0 : readMs(n)) : ms };
}

/** The open door's stamp (2.8: the pen's door drawn over a thing that runs in or is held). */
const DOOR: GlyphName = "held";
/** The Hall Monitor's Shut the Door, stamped on it as it says it. */
const SHUTS: GlyphName = "shuts";

// ---- reading the log ---------------------------------------------------------------------------------------------

/** Every event of an entry, depth first. */
const flat = (x: BeastEvent | Block<BeastEvent>): BeastEvent[] => (isBlock(x) ? x.children.flatMap(flat) : [x]);

const isMech = (e: BeastEvent, by: string, ...evs: readonly string[]): e is Mech => e.e === "mech" && e.by === by && (evs.length === 0 || evs.includes(e.ev));
/** The thing a module's event is about (`about.foe`), or null. */
const foeOf = (e: Mech): number | null => (e.about?.foe === undefined ? null : (e.about.foe as number));

const whoOf = (u: UnitRef): FigureId => (u.unit === "player" ? HERO : thingFigure(u.uid));

/** The events of the block a cue's event is in (or the event alone, outside every block), and its place among them. */
function placeOf(cue: EventCue): { readonly list: readonly BeastEvent[]; readonly i: number } {
  const block = cue.within.at(-1);
  const list = block === undefined ? [cue.event] : flat(block);
  return { list, i: list.indexOf(cue.event) };
}

/** The events of the step's outermost block around a cue's event, before it. */
function earlier(cue: EventCue): readonly BeastEvent[] {
  const root = cue.within[0];
  if (root === undefined) return [];
  const all = flat(root);
  return all.slice(0, all.indexOf(cue.event));
}

// ---- who the things are ------------------------------------------------------------------------------------------

const ROLE_WEIGHT: Readonly<Record<string, Weight>> = { boss: "boss", elite: "heavy" };
const defById = (id: string): EnemyDef | undefined => game.content.enemies[id as keyof typeof game.content.enemies];

/**
 * A thing's definition and shown move, read where it stands: the step's first observation, then its last. A thing the
 * step caged is gone from the last, so the boss caged by the press that ends its fight would sit down as a man.
 */
function standing(uid: number, at: At): { readonly def: EnemyDef | undefined; readonly move: string | null } | null {
  for (const o of [at.before, at.obs]) {
    const s = o?.screen;
    const e = s?.view === "encounter" ? s.enemies.find((x) => (x.uid as number) === uid) : undefined;
    if (e !== undefined) return { def: defById(e.enemy), move: e.intent === null || e.intent.hesitate ? null : e.intent.action };
  }
  return null;
}

function weightOf(who: FigureId, at: At): Weight {
  if (who === HERO) return "medium";
  const uid = Number(who.slice(1));
  const role = standing(uid, at)?.def?.role;
  return role === undefined ? "medium" : (ROLE_WEIGHT[role] ?? "medium");
}

/** How a thing's move hits: a bite bites, a reach reaches from where it stands, a gun shoots, the elements are thrown. */
const SWING: Readonly<Partial<Record<HowDone, Swing>>> = { bite: "bite", reach: "sweep", gun: "shot", flame: "throw", water: "throw", earth: "throw" };

/** A thing's swing in its act: its shown move's (the step's first observation), else the one its every move shares. */
function swingOf(uid: number, at: At): Swing {
  const s = standing(uid, at);
  const moves = s?.def?.pattern.actions ?? [];
  const shown = moves.find((a) => a.id === s?.move)?.how;
  const hows = [...new Set(moves.flatMap((a) => (a.how === undefined ? [] : [a.how])))];
  const how = shown ?? (hows.length === 1 ? hows[0] : undefined);
  return how === undefined ? "blow" : (SWING[how] ?? "blow");
}

/** Who acts in an `enemyAct` block: the k-th thing of the row as the turn stands (the core runs one a row, left to right). */
function actorOf(act: Block<BeastEvent>, within: readonly Block<BeastEvent>[], at: At): number | null {
  const turn = within.at(-1);
  const acts = turn?.children.filter((c): c is Block<BeastEvent> => isBlock(c) && c.block === "enemyAct") ?? [];
  const row = at.view.encounter?.enemies ?? [];
  const e = row[Math.max(0, acts.indexOf(act))] ?? row.at(-1);
  return e === undefined ? null : e.uid;
}

/** The things in the pen as the step began (the fight's turn, `PenTurn.pen`). */
function insideBefore(at: At): readonly number[] {
  return at.before?.turn?.pen.things.filter((x) => x.inside).map((x) => x.uid) ?? [];
}

// ---- Fright ------------------------------------------------------------------------------------------------------

const isFright = (e: BeastEvent): e is Of<"hp"> & { readonly unit: OnThing } => e.e === "hp" && e.cause === "bleeding" && e.delta < 0 && e.unit.unit === "enemy";
const isPanic = (e: BeastEvent): e is Mech => isMech(e, PEN, "panicked") && foeOf(e) !== null && e.n > 0;
const isLanding = (e: BeastEvent): boolean => isFright(e) || isPanic(e);
const landedOn = (e: BeastEvent): number => (isFright(e) ? e.unit.uid : foeOf(e as Mech)!);
const landedN = (e: BeastEvent): number => (isFright(e) ? -e.delta : (e as Mech).n);

/** One landing of Fright on a thing: its nerve taken, the panic past it, or both, as fright.ts `frighten` tells them. */
type Landing = { readonly uid: number; readonly amount: number; readonly events: readonly BeastEvent[] };

/** The landings of a run of landing events, in order: a nerve taken joined by the panic told just after it on the same thing. */
function landingsOf(evs: readonly BeastEvent[]): Landing[] {
  const out: Landing[] = [];
  for (let i = 0; i < evs.length; i++) {
    const e = evs[i]!;
    const next = evs[i + 1];
    if (isFright(e) && next !== undefined && isPanic(next) && landedOn(next) === e.unit.uid) {
      out.push({ uid: e.unit.uid, amount: -e.delta + next.n, events: [e, next] });
      i++;
    } else out.push({ uid: landedOn(e), amount: landedN(e), events: [e] });
  }
  return out;
}

/**
 * The Loud number's landings, from the end of a play's landing events: one on each loose thing, each `loud` in all (its
 * nerve, its panic, or both), as `scareAll` lands them last. Read from the end with the number known, so a scare that
 * took a thing's last nerve and the Loud's panic after it are never read as one landing.
 */
function loudLandings(evs: readonly BeastEvent[], loud: number): { readonly loud: Landing[]; readonly rest: readonly BeastEvent[] } {
  const out: Landing[] = [];
  const seen = new Set<number>();
  let i = evs.length;
  while (loud > 0 && i > 0) {
    const last = evs[i - 1]!;
    const uid = landedOn(last);
    if (seen.has(uid)) break;
    const prev = evs[i - 2];
    let took: readonly BeastEvent[] | null = null;
    if (landedN(last) === loud) took = [last];
    else if (isPanic(last) && last.n < loud && prev !== undefined && isFright(prev) && prev.unit.uid === uid && -prev.delta + last.n === loud) took = [prev, last];
    if (took === null) break;
    out.unshift({ uid, amount: loud, events: took });
    seen.add(uid);
    i -= took.length;
  }
  return { loud: out, rest: evs.slice(0, i) };
}

/** Fright that lands as one: a landing of a card's own (one blow of his), or a volley, every loose thing at once. */
type Group = { readonly kind: "own" | "volley"; readonly landings: readonly Landing[] };

/** The card a play block plays: the one that leaves the hand. */
function cardOf(play: Block<BeastEvent>): CardUid | null {
  for (const e of flat(play)) if (e.e === "cardMoved" && e.from === "hand" && e.to === "resolving") return e.card;
  return null;
}

/** A card's Loud number as it is played (its face's `loud` operation, pen/data.ts `loudOf`); 0 for a card heard as quiet. */
function loudOfCard(play: Block<BeastEvent>, at: At): number {
  // Indoor Voice hushes his first card of a turn (index.ts `applyCard`), and says so.
  if (flat(play).some((e) => isMech(e, PEN, "hushed"))) return 0;
  const uid = cardOf(play);
  for (const o of [at.before, at.obs]) {
    const c = o?.run.deck.find((x) => x.uid === uid);
    if (c === undefined) continue;
    const def = game.content.cards[c.card];
    if (def === undefined || (def.type !== "attack" && def.type !== "skill")) return 0;
    return loudOf(c.tier > 0 ? def.upgraded : def.base);
  }
  return 0;
}

/**
 * How the Fright in a block lands. A play: its own landings each a blow of his, then its Loud number's as one volley
 * (the pen's check holds `loud` to be a card's last operation). Any other block (the press, a turn's start): each run
 * of landings with nothing between them is a volley.
 */
function groupsOf(block: Block<BeastEvent> | null, events: readonly BeastEvent[], at: At): readonly Group[] {
  const evs = events.filter(isLanding);
  if (block !== null && block.block === "play") {
    const { loud, rest } = loudLandings(evs, loudOfCard(block, at));
    const own = landingsOf(rest).map((l): Group => ({ kind: "own", landings: [l] }));
    return loud.length === 0 ? own : [...own, { kind: "volley", landings: loud }];
  }
  const out: Group[] = [];
  let run: BeastEvent[] = [];
  const close = () => {
    if (run.length > 0) out.push({ kind: "volley", landings: landingsOf(run) });
    run = [];
  };
  for (const e of events) {
    if (isLanding(e)) run.push(e);
    else close();
  }
  close();
  return out;
}

/** The block whose Fright a cue's event is read in: the play around it, else its own block; null outside every block. */
function frightBlock(within: readonly Block<BeastEvent>[]): Block<BeastEvent> | null {
  return within.find((b) => b.block === "play") ?? within.at(-1) ?? null;
}

const popOf = (l: Landing): Beat => ({ beat: "hit", who: thingFigure(l.uid), amount: l.amount, blocked: false, by: null });

/**
 * His attack for a play's own Fright, set on the play's start so he winds up before the first blow lands: a blow at the
 * front thing, which he steps out to; a sweep from where he stands at one behind it, so he never walks through a thing
 * (the second game's slice, T7 r1 p1, looker-screen 8), or at several.
 */
function scareOf(play: Block<BeastEvent>, at: At): Beat | null {
  const own = groupsOf(play, flat(play), at).flatMap((g) => (g.kind === "own" ? g.landings : []));
  if (own.length === 0) return null;
  const targets = [...new Set(own.map((l) => thingFigure(l.uid)))];
  const front = at.view.encounter?.enemies[0];
  const close = targets.length === 1 && front !== undefined && thingFigure(front.uid) === targets[0];
  return { beat: "attack", who: HERO, at: targets, hits: own.length, swing: close ? "blow" : "sweep", weight: "medium" };
}

/** A landing's cue: a blow's hit; a volley's first landing carries every pop of it, the rest none (they fold with it). */
function frightBeats(cue: EventCue, at: At): readonly Beat[] {
  const block = frightBlock(cue.within);
  const groups = groupsOf(block, block === null ? [cue.event] : flat(block), at);
  const g = groups.find((x) => x.landings.some((l) => l.events.includes(cue.event)));
  if (g === undefined) return [];
  if (g.kind === "own") return g.landings[0]!.events[0] === cue.event ? [popOf(g.landings[0]!)] : [];
  if (g.landings[0]!.events[0] !== cue.event) return [];
  const pops = g.landings.map(popOf);
  // A Loud card with no Fright of its own: he shouts it.
  const shout = block?.block === "play" && groups.every((x) => x.kind === "volley") ? [{ beat: "pose", who: HERO, pose: "attack" } as const] : [];
  return [...shout, hold(HOLD.volley, at, Math.max(...g.landings.map((l) => l.amount))), ...pops];
}

// ---- the press -----------------------------------------------------------------------------------------------------

/**
 * A stamp of the pen's on a thing: no count of its own, so at off, where the overlay draws no stamp and a beat with no
 * number holds nothing, none.
 */
const stampOn = (uid: number, glyph: GlyphName, at: At): readonly Beat[] => (at.level === "off" ? [] : [{ beat: "status", who: thingFigure(uid), glyph, delta: 1 }]);

/** Whether a thing ran or was lured into the pen earlier in this step: its door was stamped then. */
function ranIn(uid: number, cue: EventCue): boolean {
  return earlier(cue).some((e) => isMech(e, PEN, "ran", "lured") && foeOf(e) === uid);
}

/**
 * A cell's caged `defeated` events, as press.ts `port.cage` gives them right after its shut or lock: where a cue's event
 * is one of them, the uids of all of them and whether it is the first; null for any other event.
 */
function cellOf(cue: EventCue): { readonly caught: readonly number[]; readonly first: boolean } | null {
  const { list, i } = placeOf(cue);
  let head = i;
  while (head > 0 && list[head - 1]!.e === "defeated") head--;
  const before = list[head - 1];
  if (before === undefined || !isMech(before, PEN, "shut", "locked")) return null;
  const caught: number[] = [];
  for (const e of list.slice(head)) {
    if (e.e !== "defeated" || e.caged !== true) break;
    caught.push(e.enemy);
  }
  return { caught, first: head === i };
}

/**
 * A cell, on its first caged event, so it lands after the door's own moment (his slam, the lock): everything behind the
 * door takes its defeat pose at once and stays (2.8); the fight's last cell holds a moment before the page cuts away.
 */
function cellBeats(caught: readonly number[], at: At): readonly Beat[] {
  const falls = caught.map((uid): Beat => ({ beat: "defeat", who: thingFigure(uid), how: "fall", weight: weightOf(thingFigure(uid), at) }));
  const ends = at.obs !== null && at.obs.screen.view !== "encounter";
  return ends && falls.length > 0 ? [...falls, hold(HOLD.lastCell, at)] : falls;
}

/**
 * The events just before a burst that are its own, per thing let out (press.ts `burstPen`): a nerve given back and the
 * Riled it is put under. They show on the burst's cue, so the stamp lands as the thing comes out.
 */
const isBurstPart = (e: BeastEvent): boolean => (e.e === "status" && e.status === RILED && e.unit.unit === "enemy") || (e.e === "hp" && e.cause === "heal" && e.unit.unit === "enemy");

/** Whether an event is a burst's own: only its parts lie between it and the burst after it in its block. */
function leadsIntoBurst(cue: EventCue): boolean {
  const { list, i } = placeOf(cue);
  for (const e of list.slice(i + 1)) {
    if (isMech(e, PEN, "burst")) return true;
    if (!isBurstPart(e)) return false;
  }
  return false;
}

/** The burst's parts just before it in its block, nearest last. */
function burstParts(cue: EventCue): readonly BeastEvent[] {
  const { list, i } = placeOf(cue);
  let j = i;
  while (j > 0 && isBurstPart(list[j - 1]!)) j--;
  return list.slice(j, i);
}

/**
 * A burst: everything in the pen comes out at once in its attack pose (the style paints an old thing's attack as its
 * worst, LN28), with its Riled stamp and any nerve it got back. Who was in it: those in it as the step began, those that
 * ran in before the burst in this step, and those its parts name; less those caught or out since.
 */
function burstBeats(cue: EventCue, at: At): readonly Beat[] {
  const out = new Set<number>(insideBefore(at));
  for (const e of earlier(cue)) {
    if (isMech(e, PEN, "ran", "lured")) {
      const f = foeOf(e);
      if (f !== null) out.add(f);
    } else if (isMech(e, PEN, "burst", "walked")) out.clear();
    else if (e.e === "defeated") out.delete(e.enemy);
  }
  const parts = burstParts(cue);
  for (const e of parts) if (e.e === "status" || e.e === "hp") out.add((e.unit as OnThing).uid);
  const beats: Beat[] = [hold(HOLD.door, at)];
  for (const uid of out) {
    beats.push({ beat: "pose", who: thingFigure(uid), pose: "attack" });
    for (const e of parts) {
      if (e.e === "status" && e.unit.unit === "enemy" && e.unit.uid === uid && e.delta > 0) beats.push({ beat: "status", who: thingFigure(uid), glyph: e.status, delta: e.delta });
      if (e.e === "hp" && e.unit.unit === "enemy" && e.unit.uid === uid && e.delta > 0) beats.push({ beat: "heal", who: thingFigure(uid), amount: e.delta });
    }
  }
  return beats;
}

function penBeats(e: Mech, cue: EventCue, at: At): readonly Beat[] {
  const foe = foeOf(e);
  switch (e.ev) {
    case "panicked":
      return frightBeats(cue, at);
    // The open door over the thing as it goes in, and over one held that went in on an earlier turn (2.8).
    case "ran":
    case "lured":
      return foe === null ? [] : stampOn(foe, DOOR, at);
    case "held":
      return foe === null || ranIn(foe, cue) ? [] : stampOn(foe, DOOR, at);
    // He slams the door (his attack pose is a cage door slammed shut); the lock shuts it by itself. The cell sits down
    // in its cages on the caged events after (`cellBeats`).
    case "shut":
      return [{ beat: "pose", who: HERO, pose: "attack" }];
    case "locked":
      return [hold(HOLD.door, at)];
    case "burst":
      return burstBeats(cue, at);
    case "short":
    case "walked":
      return [hold(HOLD.door, at)];
    case "forced":
      return [...(foe === null ? [] : stampOn(foe, SHUTS, at)), hold(HOLD.door, at)];
    // The volley right after it shows it.
    case "scared":
    case "cheered":
      return [];
    case "found":
    case "hushed":
    case "still":
    case "megaphone":
    case "chain":
      return [hold(HOLD.power, at)];
    default:
      // A number of the pen's (barsUp, daysUp, potUp, hypeUp, rattled, chalked, cut, sagged), and any event the module
      // adds later: a moment for the page to show it. A change of nothing holds nothing.
      return e.n === 0 ? [] : [hold(HOLD.pen, at, e.n)];
  }
}

// ---- the rest of the log -------------------------------------------------------------------------------------------

/** Where the chassis's zones are drawn (`ZONE` in shape.tsx). A card played leaves the hand into `resolving`: `played`. */
const ZONE_OF: Readonly<Partial<Record<Zone, string>>> = { hand: ZONE.hand, unseen: ZONE.draw, window: ZONE.draw, discard: ZONE.discard, exhausted: ZONE.exhausted, deck: ZONE.deck, resolving: ZONE.played };

function cardBeats(e: Of<"cardMoved">): readonly Beat[] {
  // A card played stays out face up until the turn ends (2.2; core `playedStaysOut`): its move on into the discard pile
  // is the turn's end's (`turnEndBeats`).
  if (e.from === "resolving" && e.to === "discard") return [];
  const from = ZONE_OF[e.from];
  const to = ZONE_OF[e.to];
  return from === undefined || to === undefined || from === to ? [] : [{ beat: "card", uid: e.card, from, to }];
}

/**
 * The cards played this turn, out face up until it ends (core `turnState.out`), as the step's first observation has
 * them. The contract's `PenTurn` does not carry them yet: this unit's report asks the integrator for
 * `PenTurn.played`, and until it lands no card flies from `played` at the turn's end.
 */
function playedOf(at: At): readonly number[] {
  const turn: (PenTurn & { readonly played?: readonly number[] }) | null | undefined = at.before?.turn;
  return turn?.played ?? [];
}

/** As the turn ends, each card played flies from `played` to the discard pile, where it went (not one used up). */
function turnEndBeats(at: At): readonly Beat[] {
  const before: BeastObs | null | undefined = at.before;
  const pile = before?.screen.view === "encounter" ? new Set(before.screen.discard.map((c) => c.uid as number)) : new Set<number>();
  return playedOf(at)
    .filter((uid) => pile.has(uid))
    .map((uid): Beat => ({ beat: "card", uid, from: ZONE.played, to: ZONE.discard }));
}

/** A thing's act: the light moves to it, and it attacks him as often as its act hits him. A held thing does nothing. */
function actBeats(act: Block<BeastEvent>, within: readonly Block<BeastEvent>[], at: At): readonly Beat[] {
  const uid = actorOf(act, within, at);
  if (uid === null) return [];
  const who = thingFigure(uid);
  const hits = flat(act).filter((e) => e.e === "hit" && e.attack && e.target.unit === "player").length;
  const turn: Beat = { beat: "turn", who };
  return hits === 0 ? [turn] : [turn, { beat: "attack", who, at: [HERO], hits, swing: swingOf(uid, at), weight: weightOf(who, at) }];
}

function eventBeats(cue: EventCue, at: At): readonly Beat[] {
  const e = cue.event;
  switch (e.e) {
    case "mech":
      if (e.by === PEN) return penBeats(e, cue, at);
      return e.by === DARE && e.n !== 0 ? [hold(HOLD.dare, at, e.n)] : [];
    case "hit": {
      // What reached health pops; all of it taken by Block and a module's share is a blocked hit.
      const through = e.amount - (e.taken ?? 0) - e.absorbed;
      return [{ beat: "hit", who: whoOf(e.target), amount: through > 0 ? through : e.amount, blocked: e.amount > 0 && through <= 0, by: null }];
    }
    case "block":
      return e.delta > 0 ? [{ beat: "guard", who: whoOf(e.unit), amount: e.delta }] : [];
    // A status gained slams its stamp on; one lost leaves the plate with the fold, and holds nothing.
    case "status":
      return e.delta <= 0 || leadsIntoBurst(cue) ? [] : [{ beat: "status", who: whoOf(e.unit), glyph: e.status, delta: e.delta }];
    case "hp":
      if (isFright(e)) return frightBeats(cue, at);
      return e.cause === "heal" && e.delta > 0 && !leadsIntoBurst(cue) ? [{ beat: "heal", who: whoOf(e.unit), amount: e.delta }] : [];
    case "arrived":
      return [{ beat: "arrive", who: thingFigure(e.enemy), from: "right" }];
    case "defeated": {
      const cell = cellOf(cue);
      if (cell !== null) return cell.first ? cellBeats(cell.caught, at) : [];
      return [{ beat: "defeat", who: thingFigure(e.enemy), how: e.how === "fled" ? "flee" : "fall", weight: weightOf(thingFigure(e.enemy), at) }];
    }
    case "cardMoved":
      return cardBeats(e);
    case "turnStarted":
      return [{ beat: "turn", who: HERO }];
    case "encounterStarted":
    case "encounterEnded":
    case "day":
    case "runEnded":
      return [{ beat: "cut" }];
    default:
      // The client's own door step, and every event the page shows by its fold alone.
      return [];
  }
}

export const cues: CueTable<Shape> = {
  beats: (cue, at) => {
    if (cue.t === "event") return eventBeats(cue, at);
    if (cue.t !== "block") return [];
    const b = cue.block;
    if (cue.edge === "end") return b.block === "endTurn" ? turnEndBeats(at) : [];
    if (b.block === "play") {
      const scare = scareOf(b, at);
      return scare === null ? [] : [scare];
    }
    if (b.block === "enemyAct") return actBeats(b, cue.within, at);
    return [];
  },
  // No panel stands before a step's events: the shell's intro is the only one.
  panels: () => [],
};
