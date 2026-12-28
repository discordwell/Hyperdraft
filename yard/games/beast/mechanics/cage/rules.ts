// The cage's rules as pure functions on a port (synthesis 20.1, item 2): every card word's act, the run-in, the end of
// the turn (shut, hold or burst), the turn's start. They read and write the fight only through `CagePort`; the module
// wires them to the engine (`cage/index.ts`, `cage/port.ts`).
//
// Where the synthesis leaves a case open, these follow `synthesis/sim.py`: Rattle the Bars, Everybody Back In and Cornered
// round down; a burst leaves a thing at half its nerve rounded down. Peer Pressure rounds down as every other share does,
// as asked (2026-12-24; sim.py rounds it up). Where the words decide a case the simulation played another way, the words win, each
// named at its line: a Jumpy thing hears every Loud number twice in the cage too, Louder!'s own Loud counts among those it lifts,
// and Check the Locks draws for every 8 bars with no top.
//
// A3 r1's contract (2026-12-17; the run's results/A3/r1/p1/contract.md): every pool word goes to its family's file
// (ops/index.ts `familyOf`), with the rules below as its `RuleKit` (`kitOf`), and the cage calls the families' points
// (ops/family.ts `Points`) where each says: a fight's turn start and end, a card's Loud before and after it lands, a card
// aimed, Fright landed, a run-in, a door and the bars it leaves, a burst, a held door and its price, a calm, a dare, a
// prize, the push and the heads of a thing in the cage, and the Hype a card reads. With no family acting at a point, the
// rules are the probe's.
//
// A3 r1, P-rules (the synthesis's sections 2 and 3, its fixer's F1, F4 and F10): no power and no trophy of the probe's is
// a switch or once a turn or a fight. Make Some Noise!, Louder!, Star Power and Scaffolding count their copies (B2 to B5);
// Jumpy stacks (B7); Party Popper draws on every big card (B8); Everybody Back In's echo of 33 is exactly a third
// (B12); The Bullhorn lifts every big card and an aimed card after one (B14); The Perfect Lock keeps half of every door's
// surplus, The Stick of Chalk grows with the heads past the first, and Party Box pays once more for each class past the
// first (index.ts).

import type { CageCardEv, CageEvent, CagePort, CageState, CageTuning, CardInfo, Cell, DoorPayload, EndResult, IdleWhy, OutKind, PoolCardEv, RuleCtx, ThingView, TurnMark } from "../types.ts";
import { copyState } from "../../../../packages/core/src/index.ts";
import { IDLE_WHY, cageHears, key } from "../types.ts";
import { keepsReach } from "./progress.ts";
import type { PointCtx, PushTold, RuleKit } from "./ops/family.ts";
import { ajarNow, bracedNow, doorBars, jamNow, staysFor, tugNow } from "./ops/build.ts";
import { comesBack } from "./ops/clean.ts";
import { stillNow } from "./ops/dread.ts";
import { acts, at, familyOf, poolMarkNames, poolMarksOn } from "./ops/index.ts";
import { foeFalls, foeMisses, foes, foesCount, foesDone, foesDrew, foesEnter, foesHalve, foesHandBack, foeStays, foesBreakIn, foesLast, foesOutside, foesPass, foesPush, foesShutOut, foesSlip, foesTook, foesWait, foesWalk, takenBy } from "./foes/index.ts";
import { harderTimes } from "./ops/marks.ts";
import { STORAGE, burstFright, corneredBy } from "./tuning.ts";
import { beastMode } from "./beast-mode.ts";
import { asleepIn } from "./deals.ts";
import { hearsCards, sleepersHear } from "./this-turn.ts";
import { cameBack, cameWith, notOwn, ownCells } from "./house.ts";
import { cameFree, isLetIn } from "./let-in.ts";
import { countsShut, doneWith, ownHeads, sits, sitsCalm, sitsDown, sitsHarder, sitsHeads, sitsNoMore } from "./videos.ts";
import { dims } from "./off-air.ts";

/** Basis points: tuning numbers read as shares of 10000. */
const BPS = 10000;

/** A fight's cage as it starts (13.1 `init`): no bars, no one in it, Hype at `hype` (The Tickle Monster), nothing down; `written` things in the fight. */
export function emptyCage(written: number, hype: number): CageState {
  return {
    bars: 0,
    inCage: [],
    panic: {},
    hype,
    noise: 0,
    louder: 0,
    megaphone: 0,
    powers: { scaffold: 0, echo: 0, wild: 0, amp: 0 },
    spooked: [],
    prized: [],
    cornered: {},
    found: [],
    drawn: 0,
    popperCount: 0,
    chalk: { ready: 0, pending: 0 },
    marks: [],
    cells: [],
    dares: 0,
    spent: { padlock: false, padded: false },
    written,
    arrived: {},
    called: [],
  };
}

/** A thing's Fright: its nerve less the nerve it has left, plus its panic (2.1). */
export function frightOf(s: CageState, th: ThingView): number {
  return th.nerve - th.left + (s.panic[key(th.uid)] ?? 0);
}

/** Whether a thing is in the cage now. */
export function inCage(s: CageState, uid: number): boolean {
  return s.inCage.includes(uid);
}

/** The things not shut in and not in the cage, in board order: what a card can aim at and what a loose rule reaches. */
export function loose(s: CageState, port: CagePort): readonly ThingView[] {
  return port.things().filter((th) => !inCage(s, th.uid));
}

/** Everything in the cage, in the order it came in, what is in there for good too (cage/foes `stays`): what pushes, and the classes a card counts. */
function inThere(s: CageState, port: CagePort): readonly ThingView[] {
  const board = port.things();
  return s.inCage.flatMap((uid) => board.filter((th) => th.uid === uid));
}

/** The things in the cage a door can shut in, in the order they ran in. */
export function caged(s: CageState, port: CagePort): readonly ThingView[] {
  return inThere(s, port).filter((th) => !foeStays(s, th.uid) && !sits(s, th.uid));
}

/** What is in the cage for good (cage/foes `stays`), and who sits in it all act (videos.ts). */
const staying = (s: CageState): readonly number[] => s.inCage.filter((uid) => foeStays(s, uid) || sits(s, uid));
/** What is in there for good, and leans on the bars. */
const huge = (s: CageState): number | undefined => s.inCage.find((uid) => foeStays(s, uid));

/**
 * A thing's push in the cage, worked out anew each time it is read, here alone: its number, what it has gathered and what
 * its company adds (cage/foes `pushes`), its panic (2.1; panic "off": none), and then what the families' `push` point
 * makes of it: the half, once at most whoever halves it (There, There, or a thing in there with it: `halvedBy`), is one of
 * those. A loose thing's is what it would be in the cage as it stands. Under A Cell for Two who it is paired with comes last
 * (`pairOf`), and one a card keeps from pushing this turn does not push at all.
 */
export function pushOf(s: CageState, port: CagePort, ctx: RuleCtx, th: ThingView, told?: PushTold): number {
  return pushAs(s, port, ctx, th, inCage(s, th.uid) && halvedBy(s, port, ctx)?.on === th.uid, told);
}

/**
 * What SCP-2317 pushes with once turn `turn` has begun and its next chain is off (cage/foes/scp_2317.ts), and how much of that is the chain's: on a
 * copy, with all that is over by then and all that a trophy takes off a push. `dry`: a port that changes nothing. Regression (a reader,
 * 2026-12-26): with The Padded Cage it said 8 now and 12 next turn, and then pushed with 11.
 */
export function chainNext(s: CageState, dry: CagePort, ctx: RuleCtx, th: ThingView, turn: number): { readonly push: number; readonly adds: number } {
  const then = copyState(s);
  turnStartRules(then, dry, ctx, turn);
  const me = then.foes![th.uid]!, { off } = me.chains!;
  const pushAt = (n: number): number => {
    me.chains = { ...me.chains!, off: n };
    return pushOf(then, dry, ctx, th);
  };
  const push = pushAt(off + 1);
  return { push, adds: push - pushAt(off) };
}

/** Whose push a thing in the cage halves now, and which thing does (cage/foes `halves`), by uid; null where none does. */
export const halvedBy = (s: CageState, port: CagePort, ctx: RuleCtx): { readonly by: number; readonly on: number } | null =>
  s.foes === undefined ? null : foesHalve(s, () => caged(s, port).map((th) => ({ uid: th.uid, push: pushAs(s, port, ctx, th, false) })));

/** A thing's push, with or without the half a thing in there with it gives it. */
function pushAs(s: CageState, port: CagePort, ctx: RuleCtx, th: ThingView, halved: boolean, told?: PushTold, pair = pairOf(s, port, ctx, th)): number {
  const panic = ctx.t.panic === "on" ? (s.panic[key(th.uid)] ?? 0) : 0;
  const rule = s.foes === undefined ? 0 : foesPush(s, ctx, th.uid);
  if (rule !== 0) told?.("rule", rule);
  const own = (pair === "paired" ? 0 : th.push + rule) + sitsHarder(s, th.uid) + panic;
  const made = acts("push") ? Math.max(0, at.push({ s, ctx, th, halved, ...(told === undefined ? {} : { told }) }, own)) : own;
  const whole = pair === "leftOver" ? made * 2 : pair === "paired" ? Math.min(made, panic) : made;
  return stillNow(s, th.uid) ? 0 : whole;
}

/** Two things in the cage that push as a pair, or one: a thing of two heads, which is a pair by itself, or `over`, the one left over. */
export type Pairing = { readonly of: readonly ThingView[]; readonly over?: true };

/** The heads in the cage as they pair off, in the order they ran in, with `next` as the next one in (deals.ts, A Cell for Two); none in any other run. */
export function pairsIn(s: CageState, port: CagePort, ctx: RuleCtx, next?: ThingView): readonly Pairing[] {
  if (ctx.pairsOff !== true) return [];
  const pairs: Pairing[] = [];
  let over = -1;
  for (const th of [...caged(s, port), ...(next === undefined ? [] : [next])]) {
    if (headsOf(s, th, ctx) % 2 === 0) pairs.push({ of: [th] });
    else if (over < 0) over = pairs.push({ of: [th], over: true }) - 1;
    else {
      pairs[over] = { of: [...pairs[over]!.of, th] };
      over = -1;
    }
  }
  return pairs;
}

/** How a thing in the cage stands in its pairs, and one outside it as the next one in. Null in a run whose heads don't pair off. */
export function pairOf(s: CageState, port: CagePort, ctx: RuleCtx, th: ThingView): "paired" | "leftOver" | null {
  const mine = pairsIn(s, port, ctx, inCage(s, th.uid) ? undefined : th).find((p) => p.of.some((x) => x.uid === th.uid));
  return mine === undefined ? null : mine.over === true ? "leftOver" : "paired";
}

/** How many heads a thing counts as in the cage: one, two where he called it to the door (videos.ts), or what the families' `heads` point makes it (A3 r1: Special Guest). */
export function headsOf(s: CageState, th: ThingView, ctx: RuleCtx): number {
  const own = ownHeads(s, th.uid);
  return acts("heads") ? at.heads({ s, ctx, th }, own) : own;
}

/** The heads in the cage: each thing in it by `headsOf`. */
export function headsIn(s: CageState, port: CagePort, ctx: RuleCtx): number {
  return caged(s, port).reduce((n, th) => n + headsOf(s, th, ctx), 0);
}

/** The heads a card finds in the cage: those asleep in it too (deals.ts, Shush Storage), and what is in there for good. A door, a dare and a cell count only what is shut in (`headsIn`). */
const headsThere = (s: CageState, port: CagePort, ctx: RuleCtx): number => headsIn(s, port, ctx) + asleepIn(s) + staying(s).length;

/** The heads in the cage as a card counts them: the families' `headsRead` point folded in (Platypus Accountant). */
const headsRead = (s: CageState, port: CagePort, ctx: RuleCtx): number => {
  const n = headsThere(s, port, ctx);
  return acts("headsRead") ? at.headsRead({ s, ctx }, n) : n;
};

/** A card counts the heads in the cage: with none to count it says so (T5 r8), and what Platypus Accountant adds is named. */
export function countHeads(s: CageState, port: CagePort, ctx: RuleCtx): number {
  const n = headsRead(s, port, ctx);
  const more = n - headsThere(s, port, ctx);
  if (n === 0) idle(port, "emptyCage");
  if (more > 0) port.emit("trophies:clicker", more);
  return n;
}

/** His Hype as a card reads it: the families' `hypeRead` point folded in (A3 r1: Second Camera). */
export function hypeRead(s: CageState, ctx: RuleCtx): number {
  return acts("hypeRead") ? at.hypeRead({ s, ctx }, s.hype) : s.hype;
}

/** The push of everything in the cage, of what leans on it from outside (cage/foes `outside`) and of those woken in it (`CageState.stored`), summed (2.4: the plate's "bars 6 / push 7"); an empty cage has none. */
export function cagePush(s: CageState, port: CagePort, ctx: RuleCtx): number {
  if (s.inCage.length === 0) return 0;
  if (jamNow(s) !== null) return countsAlone(s, port, ctx)?.push ?? 0;
  return pushesIn(s, port, ctx).reduce((sum, x) => sum + x.push, 0);
}

/** One push on the bars, and whose it is: null for a sleeper woken in the cage. */
type Pushing = { readonly of: number | null; readonly push: number };

/** Every push that is on the bars, one for each thing: those in the cage, those that lean on it from outside, and each sleeper woken in it. */
function pushesIn(s: CageState, port: CagePort, ctx: RuleCtx): readonly Pushing[] {
  const pushing = s.foes === undefined ? inThere(s, port) : [...inThere(s, port), ...foesOutside(s, loose(s, port))];
  const woken = s.stored?.awake === true ? asleepIn(s) : 0;
  return [...pushing.map((th) => ({ of: th.uid, push: pushOf(s, port, ctx, th) })), ...Array.from({ length: woken }, () => ({ of: null, push: STORAGE.push }))];
}

/**
 * What everything here but `uid` pushes with (Peer Pressure; as asked, 2026-12-24): what is on the bars, and each loose
 * thing by its push as it stands out there, each once. What is shut away pushes no more, one asleep under Shush Storage not yet, and
 * under Traffic Jam the cage has its one push.
 */
export function pushOfRest(s: CageState, port: CagePort, ctx: RuleCtx, uid: number): number {
  const on = pushesIn(s, port, ctx), one = countsAlone(s, port, ctx);
  const off = loose(s, port).filter((th) => !on.some((x) => x.of === th.uid)).map((th) => ({ of: th.uid, push: pushOf(s, port, ctx, th) }));
  return [...(one === null ? on : [one]), ...off].reduce((sum, x) => sum + (x.of === uid ? 0 : x.push), 0);
}

/** Whether one loose thing is all there is here, with nothing in the cage, asleep in there or not. */
export const aloneHere = (s: CageState, port: CagePort): boolean => s.inCage.length === 0 && asleepIn(s) === 0 && loose(s, port).length === 1;

/** The one push that counts under Traffic Jam (`jamNow`), the first of equals; null while every push counts, and with none on the bars. */
export function countsAlone(s: CageState, port: CagePort, ctx: RuleCtx): Pushing | null {
  const jam = jamNow(s);
  if (jam === null || s.inCage.length === 0) return null;
  return pushesIn(s, port, ctx).reduce<Pushing | null>((one, x) => (one === null || (jam === "most" ? x.push > one.push : x.push < one.push) ? x : one), null);
}

/** What one loose thing pulls for at your door under Tug of War (`tug`, in percent): its push as it would push in the cage, under A Cell for Two without its pair. */
export const pullAs = (s: CageState, port: CagePort, ctx: RuleCtx, th: ThingView, percent = tugNow(s)): number =>
  percent <= 0 ? 0 : Math.floor((pushAs(s, port, ctx, th, false, undefined, null) * percent) / 100);

/** What Tug of War adds to the bars at a door now, every loose thing's (`pullAs`; `besideOf`). It is no bar: nothing counts it but the door, and no door uses it up. */
export const pullOf = (s: CageState, port: CagePort, ctx: RuleCtx, percent = tugNow(s)): number =>
  percent <= 0 ? 0 : loose(s, port).reduce((n, th) => n + pullAs(s, port, ctx, th, percent), 0);

/**
 * What holds a door now beside the bars that stand: the `pull` of what is loose (Tug of War) and his Block (`braced`, Brace
 * Yourself, 2026-12-24). Nothing does with a thing in the cage that only bars hold (cage/foes `counts`).
 */
export const besideOf = (s: CageState, port: CagePort, ctx: RuleCtx): { readonly pull: number; readonly braced: number } =>
  foesCount(s).some((x) => inCage(s, x.uid)) ? { pull: 0, braced: 0 } : { pull: pullOf(s, port, ctx), braced: bracedNow(s) ? port.blockNow() : 0 };

/** The same, summed: so much of the push is held before a bar is. */
export function besideBars(s: CageState, port: CagePort, ctx: RuleCtx): number {
  const { pull, braced } = besideOf(s, port, ctx);
  return pull + braced;
}

/** The bars that count at a door now: all that are up and what holds with them (`besideOf`), or fewer where a thing in the cage says so (cage/foes `counts`). */
export const barsCounting = (s: CageState, port: CagePort, ctx: RuleCtx): number =>
  Math.min(s.bars + besideBars(s, port, ctx), ...foesCount(s).flatMap((x) => (inCage(s, x.uid) ? [x.bars] : [])));

/** How many bars the cage is short of its push: 0 when the bars hold it or the cage is empty. */
export function short(s: CageState, port: CagePort, ctx: RuleCtx): number {
  if (s.inCage.length === 0) return 0;
  return Math.max(0, cagePush(s, port, ctx) - barsCounting(s, port, ctx));
}

/** The Hype that holding the door takes now before his health pays for any of it (Crowd Barrier; 2026-12-24), and the bars it holds. */
export function hypeHeld(s: CageState, port: CagePort, ctx: RuleCtx): { readonly hype: number; readonly bars: number } {
  const [bars, each] = [short(s, port, ctx), s.fam?.show?.holds ?? 0];
  const hype = each === 0 ? 0 : Math.min(s.hype, Math.ceil(bars / each));
  return { hype, bars: Math.min(bars, hype * each) };
}

/** The health holding the door costs now (2.6): the door's price a bar short that no Hype holds, Many-Armed Coat's where he holds it. */
export function holdPrice(s: CageState, port: CagePort, ctx: RuleCtx): number {
  const bars = short(s, port, ctx) - hypeHeld(s, port, ctx).bars;
  const price = bars * (ctx.r.spare_key ? ctx.t.spareKey : ctx.t.doorPrice);
  return acts("holdPrice") ? at.holdPrice({ s, ctx, short: bars }, price) : price;
}

/** Why the door cannot be held (`holdRefused`). */
export type HoldRefused = "no-held-door" | "not-short" | "keeps-nobody" | "would-end-run";

/**
 * Why `hold` is not a payload now, or null where it is: the door is not held under the tuning, the cage is not short,
 * everything in it would get out as the held door shuts (cage/foes `slips`), or the price would end the run (2.6, promise
 * 6). Regression (a fresh player, 2026-12-22): HOLD DOOR stood there at
 * 18 health over a SCP-3008-2 that steps over so low a wall all the same, so it cost the health and kept nobody in.
 */
export function holdRefused(s: CageState, port: CagePort, ctx: RuleCtx): HoldRefused | null {
  if (ctx.t.door !== "held") return "no-held-door";
  if (short(s, port, ctx) === 0) return "not-short";
  if (slipping(s, port, ctx, { held: true, mid: false, own: null }).length >= s.inCage.length) return "keeps-nobody";
  return holdPrice(s, port, ctx) < port.health() ? null : "would-end-run";
}

/** Whether `hold` is a payload now (`holdRefused`). */
export const canHold = (s: CageState, port: CagePort, ctx: RuleCtx): boolean => holdRefused(s, port, ctx) === null;

/**
 * The share, in percent, of the bars a door did not need that it leaves standing: all of them under `cellBars: "needed"`
 * or Scaffolding, half under The Perfect Lock (A3 r1: every door, no first), none otherwise.
 */
export function spareShare(s: CageState, ctx: RuleCtx): number {
  if (ctx.t.cellBars === "needed" || s.powers.scaffold > 0) return 100;
  return ctx.r.padlock ? 50 : 0;
}


/**
 * The bars a door leaves standing of `before` for a push of `all`, `beside` of it held by no bar (`besideOf`; 2.5; A3 r1): a held door none, a door that keeps its
 * surplus its share of it, the families' `barsLeft` folded in (No Bar Wasted, Folding Fence). The door and the forecast
 * read this one function, so the screen says what the door does (promise 10).
 */
export function barsLeftBy(s: CageState, ctx: RuleCtx, how: { readonly held: boolean; readonly mid: boolean }, all: number, before: number, beside: number): number {
  // What holds with the bars holds its part of the push first.
  const push = Math.max(0, all - beside);
  const surplus = Math.max(0, before - push);
  const left = how.held ? 0 : shareFloor(surplus, spareShare(s, ctx));
  return acts("barsLeft") ? at.barsLeft({ s, ctx, held: how.held, mid: how.mid, push, before }, left) : left;
}

/** With nobody in the cage but what stays in it no door shuts: it breaks as many bars as it pushes, and every one where they are too few (2026-12-24). */
export const barsLeftStanding = (push: number, before: number, beside: number): number => Math.max(0, before - Math.max(0, push - beside));

/** The bars that what stays in the cage breaks as a turn ends with the door open (Foot in the Door): its own push, of what counts in there. */
export function brokenOpen(s: CageState, port: CagePort, ctx: RuleCtx): number {
  const leans = staying(s).reduce((n, uid) => n + (sits(s, uid) || viewOf(port, uid) === undefined ? 0 : pushOf(s, port, ctx, viewOf(port, uid)!)), 0);
  return s.bars - barsLeftStanding(Math.min(leans, cagePush(s, port, ctx)), s.bars, besideBars(s, port, ctx));
}

/** Who ran in last of what a door can shut in, by uid; null with nobody. */
export const lastIn = (s: CageState): number | null => s.inCage.findLast((uid) => !foeStays(s, uid) && !sits(s, uid)) ?? null;

/** Who comes out as a loose thing swaps places with it (Switcheroo), by uid: what ran in last. Null where nobody can, or where the loose thing would be kept waiting even so. */
export function swapOf(s: CageState, port: CagePort, th: ThingView): number | null {
  const out = lastIn(s);
  if (out === null || inCage(s, th.uid)) return null;
  return foesWait({ ...s, inCage: s.inCage.filter((uid) => uid !== out) }, port, th) ? null : out;
}

/** Whether something would keep a loose thing out of the cage if it ran in now: `goIn` lets in every other. */
export const keptOut = (s: CageState, port: CagePort, th: ThingView): boolean => foesWait(s, port, th);

/** What a thing that still needs `left` Fright asks for walking in, at 1 prize money for every n of it, as a shop rounds: up (I'll Pay You to Get In, 2026-12-24). */
export const walkPrice = (left: number, n: number): number => Math.ceil(Math.max(0, left) / Math.max(1, n));

/** Why a card that swaps two is refused while nobody is in there it can let out. */
export const NOBODY_TO_SWAP = "nobody is in the cage to swap places with";
/** Why it is refused while he is in there himself. */
export const HIDES_ALREADY = "you are in the cage already";

/** Whether Switcheroo goes out at nobody: with nobody in there, he changes places himself (`CageState.heHides`; as asked, 2026-12-24). */
export const swapsHimself = (s: CageState): boolean => s.inCage.length === 0;

/** Why Group Photo is refused before anything is shut in. */
export const NOBODY_SHUT_IN = "nobody has been shut in yet in this fight";

/** Why Fire Drill is refused while nobody is in there who can run. */
export const NOBODY_TO_RUN = "nobody is in the cage to run out";

/** Why a card that shuts the door is refused while nobody is in there but what stays. */
export const NOBODY_TO_SHUT = "nobody in the cage can be shut in";

/** How many a door shut now would shut in: none where nobody is in there but what stays. */
export const shutsOn = (s: CageState): number => s.inCage.length - staying(s).length;

/**
 * A share of a whole, in percent, rounded down, as the cage's words say shares (words.ts `shareOf`): a multiple of 33 is
 * thirds exactly (B12: Everybody Back In's echo of 33 is a third, not 33 in a hundred), every other share is per hundred.
 */
export function shareFloor(whole: number, pct: number): number {
  if (pct > 0 && pct % 33 === 0 && pct % 100 !== 0) return Math.floor((whole * (pct / 33)) / 3);
  return Math.floor((whole * pct) / 100);
}

/** How many Jumpy a thing carries (B7: a uid stands in `spooked` once for each). */
export const spookedOn = (s: CageState, uid: number): number => s.spooked.reduce((n, u) => n + (u === uid ? 1 : 0), 0);

/**
 * Last One In's things (13.5, G2): of the loose things at half their nerve or more, the `n` with the most nerve, the most
 * first, and on a tie the first on the board. One that would not run in at its nerve is passed over (cage/foes `waits`).
 */
export function pickRunners(s: CageState, port: CagePort, n = 1): readonly number[] {
  const fit = loose(s, port).filter((th) => frightOf(s, th) * 2 >= th.nerve && !foesWait(s, port, th) && !foeMisses(s, th.uid));
  // A sort keeps board order on a tie.
  return fit.sort((a, b) => b.nerve - a.nerve).slice(0, Math.max(1, n)).map((th) => th.uid);
}

/** A Hundred Days' thing (section 5): the thing in the cage that pushes hardest, the first in on a tie; null with nobody in there it can shut in. */
export const pickLock = (s: CageState, port: CagePort, ctx: RuleCtx): number | null => hardest(s, port, ctx, caged(s, port));

/** There, There's: the hardest pusher in there, whoever it is. */
export const pickCalm = (s: CageState, port: CagePort, ctx: RuleCtx): number | null => hardest(s, port, ctx, inThere(s, port));

function hardest(s: CageState, port: CagePort, ctx: RuleCtx, of: readonly ThingView[]): number | null {
  let best: ThingView | null = null;
  for (const th of of) if (best === null || pushOf(s, port, ctx, th) > pushOf(s, port, ctx, best)) best = th;
  return best === null ? null : best.uid;
}

/** The Cornered stacks of a thing that got out `times` times, sized from its shown hit (tuning.ts `corneredBy`). */
export const corneredStacks = (th: ThingView, times: number, ctx: RuleCtx): number => corneredBy(th.hit, times, ctx.t);

// ---- Fright, the noise and the run-in (2.1, 2.3, 2.4) --------------------------------------------------------------

const viewOf = (port: CagePort, uid: number): ThingView | undefined => port.things().find((th) => th.uid === uid);

/** What `room` is asked with, of a thing (`own`: of the card's own Fright; `noise`: of a noise). */
const roomAt = (s: CageState, port: CagePort, ctx: RuleCtx, th: ThingView, own: boolean, noise = false) => ({ s, ctx, th, card: port.card(), ...(own && s.whole !== undefined ? { given: s.whole.given[key(th.uid)] ?? 0 } : {}), ...(noise ? { noise } : {}) });

/** How much of n Fright the thing's own rule lets land on it (cage/foes): what is over that is lost, and nothing sends it on. */
function meets(s: CageState, port: CagePort, ctx: RuleCtx, th: ThingView, n: number, own = false): number {
  return acts("room") ? Math.max(0, Math.min(n, foes.at.room!({ ...roomAt(s, port, ctx, th, own), room: Infinity }))) : n;
}

/**
 * How much of n Fright a thing takes now, the families' `room` folded in: all of it, or as far as a card lets it go. In
 * the cage only the things' own say (cage/foes; 2026-12-22). `own`: it is the card's own; `noise`: it is a noise.
 */
function takes(s: CageState, port: CagePort, ctx: RuleCtx, th: ThingView, n: number, own = false, noise = false): number {
  const met = meets(s, port, ctx, th, n, own);
  return acts("room") && !inCage(s, th.uid) ? Math.max(0, Math.min(met, at.room(roomAt(s, port, ctx, th, own, noise), Infinity))) : met;
}

/** The card being played, taken whole (types.ts `CageState.whole`), from its first word on. */
export const wholeOf = (s: CageState): NonNullable<CageState["whole"]> => (s.whole ??= { in: [...s.inCage], given: {} });

/** Whether the card being played misses a thing whole (cage/foes `misses`), kept for when it is done. False with no card in play. */
export function cardMisses(s: CageState, uid: number): boolean {
  if (s.whole === undefined || !foeMisses(s, uid)) return false;
  s.whole.missed = [...new Set([...(s.whole.missed ?? []), uid])];
  return true;
}

/** The loose things the card being played reaches. */
const reached = (s: CageState, port: CagePort): readonly ThingView[] => loose(s, port).filter((th) => !cardMisses(s, th.uid));

/** The card being played has itself given a thing n Fright (types.ts `CageState.whole`). */
function gave(s: CageState, uid: number, n: number): void {
  if (s.whole !== undefined && n > 0) s.whole.given[key(uid)] = (s.whole.given[key(uid)] ?? 0) + n;
}

/**
 * Frighten one thing: the nerve it has left first, through the chassis (the card as its source); the rest is panic. Then
 * the families' `frightened`, with what of it is past the thing's nerve and the card lets go no further (`over`): what a
 * card may send on. What the thing's own rule keeps off is lost (`meets`). `most` is the most of a noise it takes:
 * what is past that is gone, and no card sends it on. `each`: what of it lands at once. `whole`: a door's Fright, no card's own. `stray`: Fright that lands
 * as a card is played and is not its own (the Chalk's, the echo's, a noise typed again). A thing's own rule may send on
 * what would be panic on it (`foesPass`), the same Fright where it lands; `by`: who has sent it on already.
 */
function frighten(s: CageState, port: CagePort, ctx: RuleCtx, uid: number, fright: number, how: { readonly most?: number; readonly each?: number; readonly whole?: true; readonly stray?: boolean; readonly by?: readonly number[] } = {}): void {
  const th = fright <= 0 || foeStays(s, uid) ? undefined : viewOf(port, uid);
  if (th === undefined) return;
  const own = how.stray !== true && how.whole !== true;
  if (own && cardMisses(s, uid)) return;
  // A card the thing has seen before frightens it half as much, each time it lands (cage/foes `knows`).
  const comes = own ? takenBy(s, uid, port.card(), fright, how.each) : fright;
  const lands = takes(s, port, ctx, th, Math.min(comes, how.most ?? comes), own, how.most !== undefined);
  const n = meets(s, port, ctx, th, comes, own);
  if (n <= 0) return;
  // What a card itself frightens wakes in a room one hand long; its noise wakes nothing (one-hand.ts).
  if (own && how.most === undefined && s.oneHand !== undefined && !s.oneHand.woken.includes(uid)) s.oneHand.woken.push(uid);
  const took = th.left > 0 && lands > 0 ? port.loseNerve(uid, lands) : 0;
  const past = lands - took;
  const by = how.by ?? [];
  const on = past > 0 && s.foes !== undefined ? foesPass(pointCtx(s, port, ctx), uid, past, by) : undefined;
  if (own) gave(s, uid, on === undefined ? lands : took);
  if (past > 0 && on === undefined) {
    s.panic[key(uid)] = (s.panic[key(uid)] ?? 0) + past;
    port.emit("panicked", past, uid);
  }
  dims(s, port, uid, on === undefined ? lands : took);
  if (acts("frightened")) at.frightened({ ...pointCtx(s, port, ctx), th, n, over: Math.max(0, n - Math.max(lands, th.left)), by, stray: !own, noise: how.most !== undefined });
  if (on != null) frighten(s, port, ctx, on, past, { ...(how.stray === undefined ? {} : { stray: how.stray }), by: [...by, uid] });
}

/** Bring a loose thing to its nerve, so it runs in: a card that says a thing runs in now does it whatever stops Fright short of a nerve. */
function toNerve(s: CageState, port: CagePort, ctx: RuleCtx, uid: number): void {
  const th = viewOf(port, uid);
  if (th === undefined || th.left <= 0) return;
  const n = th.left;
  port.loseNerve(uid, n);
  gave(s, uid, n);
  dims(s, port, uid, n);
  if (acts("frightened")) at.frightened({ ...pointCtx(s, port, ctx), th, n, over: 0 });
}

/**
 * Frighten one loose thing n at a moment that is no card's (a door shut, the things' turn), never the last point of its
 * nerve: a thing runs in on a card, so none waits past its nerve through the things' turn (promise 3). Returns the
 * Fright that landed.
 */
export function frightenShort(s: CageState, port: CagePort, ctx: RuleCtx, uid: number, n: number): number {
  const th = viewOf(port, uid);
  const lands = th === undefined || inCage(s, uid) ? 0 : Math.max(0, Math.min(n, th.left - 1));
  frighten(s, port, ctx, uid, lands, { whole: true });
  return lands;
}

/**
 * A loose thing's own door shuts on it (the Doorman's, swung back on him; 2026-12-22): the last of its nerve is gone, and
 * it is in a cell of its own whatever the bars, as A Hundred Days shuts one. Returns the Fright that landed.
 */
export function shutByItsDoor(s: CageState, port: CagePort, ctx: RuleCtx, uid: number): number {
  const left = viewOf(port, uid)?.left ?? 0;
  frighten(s, port, ctx, uid, left, { whole: true });
  door(s, port, [uid], { held: false, mid: true, own: 1 }, ctx);
  return left;
}

/** Frighten every loose thing n (`stray`: as `frighten`). */
function frightenLoose(s: CageState, port: CagePort, ctx: RuleCtx, n: number, stray = false): void {
  if (n <= 0) return;
  for (const uid of loose(s, port).map((th) => th.uid)) frighten(s, port, ctx, uid, n, { stray });
}

/**
 * A loose thing runs into the cage, whatever its Fright, which it keeps: its nerve is gone, it goes along with another or
 * it walks in by itself (cage/foes; 2026-12-22). Each is a run-in of its own, and what hears one hears it. False, and it
 * stays loose, where something keeps it waiting (`foesWait`); `sure`: nothing does.
 */
function goIn(s: CageState, port: CagePort, ctx: RuleCtx, uid: number, sure = false): boolean {
  const th = inCage(s, uid) ? undefined : viewOf(port, uid);
  if (th === undefined || (!sure && foesWait(s, port, th))) return false;
  s.inCage.push(uid);
  port.emit("ran", 1, uid);
  if (acts("ran")) at.ran({ ...pointCtx(s, port, ctx), th });
  return true;
}

/**
 * The cage as it would stand had a loose thing run in now, on a copy, all that hears a run-in having heard it: what that one
 * would push with in there (`pushOf`) is read here. `dry`: a port that changes nothing. A reader, 2026-12-25: 49 stood on the
 * Doorman, and he pushed 24, for Velvet Rope halves whoever runs in first.
 */
export function onceIn(s: CageState, dry: CagePort, ctx: RuleCtx, uid: number): CageState {
  const then = copyState(s);
  goIn(then, dry, ctx, uid, true);
  return then;
}

/**
 * Every loose thing at its nerve runs in, then Everybody Back In's Fright lands for each one that ran, and again until
 * no one else runs (2.4). The echo is a share of each runner's own nerve, rounded down (`sim.py` `runIn`). A thing kept
 * waiting stays loose, and is asked again as its turn in the row comes, so one held by the thing in front of it runs in
 * right behind it, and once more when others have gone in, so one held by a thing behind it is in with them too. `first`:
 * who runs in ahead of them whatever its Fright and whatever would keep it waiting (Switcheroo's, once `swapOf` has asked; Fire Drill's, who were in).
 */
function runIn(s: CageState, port: CagePort, ctx: RuleCtx, first: readonly number[] = []): void {
  for (let lead = first; ; lead = []) {
    const was = [...s.inCage];
    let moved = false;
    let row = [...lead, ...loose(s, port).flatMap((th) => (!lead.includes(th.uid) && frightOf(s, th) >= th.nerve ? [th.uid] : []))];
    for (let again = true; again; ) {
      const left = row.filter((uid) => !goIn(s, port, ctx, uid, lead.includes(uid)));
      again = left.length < row.length;
      moved ||= again;
      row = left;
    }
    if (!moved) return;
    const ran = caged(s, port).filter((th) => !was.includes(th.uid));
    if (s.powers.echo <= 0) continue;
    for (const r of ran) frightenLoose(s, port, ctx, shareFloor(r.nerve, s.powers.echo), true);
  }
}

/** Everything a door can shut in runs out of the cage and straight back in, in the order it stood there (Fire Drill, 2026-12-24): each is a run-in like any other, and what hears one hears it. */
function runAgain(s: CageState, port: CagePort, ctx: RuleCtx): void {
  const who = caged(s, port).map((th) => th.uid);
  s.inCage = [...staying(s)];
  for (const uid of who) port.emit("crowd:drill", who.length, uid);
  runIn(s, port, ctx, who);
}

/**
 * A card's Loud as it would land with this cage, for the noise and for the number on its face (now.ts; 2026-12-22: under
 * Second Camera the horn said one number and the words another): `lift`, The Bullhorn's part of it; `silent`, one Indoor
 * Voice keeps from landing; `hushed`, what a hush takes off it, every lift in it: the number its horn would show with none
 * (Hold It In saves it up, 2026-12-24). `printed`: its printed number, or the one its own count makes (`ownLoud`).
 */
export function loudOf(s: CageState, ctx: RuleCtx, card: CardInfo | null, printed: number): { readonly loud: number; readonly lift: number; readonly silent: boolean; readonly hushed: number } {
  // The families' `loud` point first (A3 r1: Turn It Up, Quiet on Set!, Superfan), on the card this port is made for.
  const full = acts("loud") ? at.full({ s, ctx, card }, printed) : printed;
  const n = acts("loud") ? at.hush({ s, ctx, card }, full) : full;
  const lands = horned(ctx, n);
  const would = horned(ctx, full);
  return { ...lands, hushed: n < full && !would.silent ? would.loud - Math.max(0, lands.loud) : 0 };
}

/** A Loud number with The Bullhorn on it (2026-12-24: it lifts whatever is loud once the rest is said, so a quiet card stays quiet), and whether Indoor Voice keeps it from landing. */
function horned(ctx: RuleCtx, n: number): { readonly loud: number; readonly lift: number; readonly silent: boolean } {
  const lift = ctx.r.bullhorn && n > 0 ? ctx.t.bullhorn : 0;
  return { loud: n + lift, lift, silent: n + lift === 1 && ctx.r.indoor === true };
}

/** The Loud a card has by itself as its noise is due: the number printed, or its own count's where that is more (Encore, Down the Chute), and on top what it saved up (Hold It In). */
export const ownLoud = (s: CageState, printed: number): number => Math.max(printed, s.loudAs ?? 0) + (s.loudMore ?? 0);

/**
 * A card's Loud number, as it lands (2.3, 3.1, 8.2; A3 r1). The families' `loud` point first (Turn It Up, Quiet on
 * Set!, Superfan), which sets the card's Loud as printed. The Bullhorn: a card that is loud is Loud `bullhorn` more.
 * Indoor Voice: a card that is then Loud 1 makes no noise. What lands: once, once more for each Make Some Noise! down on a card of
 * Loud 3 or more (B2), and once more for each count of Louder! this turn (B3: "for the rest of this turn"), its own
 * card's Loud among them, on the one thing that hears it then (`CageState.ear`, 2026-12-24). The counts add and never multiply (2026-12-22, the cards round's critic: two Louder!+ made a
 * Scream in the Dark+ land 63 and an Echo+ after it 318). It lands on everything not shut in, once more on a Jumpy thing for each Jumpy on it wherever it stands
 * (B7), once more in the cage under The Loud Hawk, and not in the cage under Earplugs. Every loud card adds the number on its
 * speaker to the turn's Loud, once however often it lands (2026-12-24: only a Loud of 3 or more did, as it landed).
 * Party Popper draws on every card whose Loud is `popperLoud` or more (B8: no first; promise 25: no rule fires on a count
 * reaching a number, so `popperNth` and `popperCount` are read no more, and the integrator drops them from types.ts).
 * True for a card that was loud.
 *
 * A card's Loud is the Loud it has as it lands: an Encore (Loud 3) under The Bullhorn is a card of Loud 4, counted in the
 * turn's Loud at 4 (T5 r5 triage F3: it read the printed Loud). Returns the Loud as it landed, and what a hush took off it.
 */
function noise(s: CageState, port: CagePort, printed: number, ctx: RuleCtx): { readonly landed: number; readonly hushed: number } {
  const card = port.card();
  const { loud, lift, silent, hushed } = loudOf(s, ctx, card, printed);
  if (loud <= 0) return { landed: 0, hushed };
  // A trophy that changes a number says so where it changes it (T5 r7, looker-screen S3).
  if (lift > 0) port.emit("bullhorn", loud);
  if (silent) {
    port.emit("indoor", 0);
    return { landed: 0, hushed };
  }
  if (acts("lifted")) at.lifted(pointCtx(s, port, ctx));
  const isBig = loud >= ctx.t.bigLoud;
  const landed = loud * (1 + (isBig ? s.powers.amp : 0) + (s.powers.ampFrom ?? []).filter((from) => loud >= from).length + s.louder);
  // Earplugs says so where it keeps the noise off a thing in the cage (T5 r9, looker-screen S5).
  if (ctx.r.earplugs && shutsOn(s) > 0) port.emit("earplugs", landed);
  // 2026-12-22: the part of the noise that may panic a thing; the rest frightens it as far as its nerve (Scream in the Dark's
  // better face). All of it is noise, and what hears it hears it.
  const rough = acts("noisePanic") ? at.noisePanic({ s, ctx, card, landed }, landed) : landed;
  const heard = landNoise(s, port, ctx, { landed, rough, each: loud });
  if (s.foes !== undefined && card !== null && landed > (s.sound?.landed ?? 0)) s.sound = { card: card.uid, landed, rough };
  s.noise += loud;
  if (ctx.r.popper && loud >= ctx.t.popperLoud) {
    port.emit("popper", ctx.t.popperLoud);
    dig(s, port, ctx, 1);
  }
  if (acts("afterNoise")) at.afterNoise({ ...pointCtx(s, port, ctx), card, loud, landed, heard, big: isBig });
  return { landed, hushed };
}

/**
 * A noise lands on everything not shut in: once more on a Jumpy thing for each Jumpy on it, once more in the cage
 * under The Loud Hawk (its price), not in a cage that does not hear it (`cageHears`), a card's own only on what hears his cards
 * this turn (this-turn.ts `hearsCards`), and as each thing's own rule hears it (cage/foes; 2026-12-22). `rough`: the part of it that may panic a thing;
 * the rest frightens it as far as its nerve; what its own rule or another's adds as it hears it is of the same kind. `each`: the Loud it lands with each time. `stray`: it is no card's own. `but`: who does not hear it, the one that makes it. Returns who heard it, by uid.
 */
function landNoise(s: CageState, port: CagePort, ctx: RuleCtx, { landed, rough, each = landed, stray = false, but }: { readonly landed: number; readonly rough: number; readonly each?: number; readonly stray?: boolean; readonly but?: number }): readonly number[] {
  const who: number[] = [];
  for (const { uid } of port.things()) {
    if (uid === but) continue;
    // As it is now: one before it in the row may have sent Fright on to it.
    const th = viewOf(port, uid)!;
    const caged = inCage(s, th.uid);
    if ((caged && !cageHears(s, ctx)) || foeStays(s, uid) || (!stray && !hearsCards(s, uid, caged))) continue;
    const times = 1 + spookedOn(s, th.uid) + (ctx.r.feedback_loop && caged ? 1 : 0);
    const heard = acts("hears") ? at.hears({ s, ctx, th }, landed * times) : landed * times;
    if (heard > 0 && (stray || !cardMisses(s, uid))) who.push(uid);
    const may = rough > 0 ? rough * times + Math.max(0, heard - landed * times) : 0;
    frighten(s, port, ctx, th.uid, heard, { most: rough < landed ? Math.max(stray ? may : takenBy(s, uid, port.card(), may, each), th.left) : heard, each, stray });
  }
  return who;
}

/** A card word that did nothing says why (T5 r7, looker-screen S9). */
const idle = (port: CagePort, why: IdleWhy): void => port.emit("idle", IDLE_WHY.indexOf(why));

// ---- doors and bursts (2.5, 2.6, 5, 12.2) --------------------------------------------------------------------------

/** The panic in the cage: each thing's, and the cage's own. What a calm would take off, and what a dare on a door with none counts. */
export const panicIn = (s: CageState): number => s.inCage.reduce((n, uid) => n + (s.panic[key(uid)] ?? 0), 0);

/** Take things off the cage's lists as they leave the fight. */
function forget(s: CageState, uids: readonly number[]): void {
  s.inCage = s.inCage.filter((u) => !uids.includes(u));
  s.spooked = s.spooked.filter((u) => !uids.includes(u));
  s.prized = s.prized.filter((u) => !uids.includes(u));
  if (s.video?.called !== undefined) s.video.called = s.video.called.filter((u) => !uids.includes(u));
  if (s.letIn !== undefined) s.letIn = s.letIn.filter((u) => !uids.includes(u));
  for (const u of uids) {
    delete s.panic[key(u)];
    delete s.cornered[key(u)];
    delete s.gotOut?.[key(u)];
  }
}

/** How a door shuts: held, in the middle of a turn, and `own`: null where it shuts on the whole cage, else on one in a cell of its own whatever the bars, with that many days on its door. */
type DoorHow = { readonly held: boolean; readonly mid: boolean; readonly own: number | null };

/** How often a thing gets out of the cage by a thing's rule in one fight, so that no fight goes round for ever. */
export const OUT_MOST = 2;

/** Whether a thing has got out as often as it can: no door lets it out again. */
export const wornOut = (s: CageState, uid: number): boolean => sits(s, uid) || (s.gotOut?.[key(uid)] ?? 0) >= OUT_MOST;

/**
 * A thing gets out of the cage with no burst, `by` a thing's own rule, which the log says (cage/foes; 2026-12-22): loose at
 * half its nerve, rounded down, or the Fright it has where that is less, with no panic, the push it gathered gone, and as
 * Cornered as it was. Its marks stay, Creeped Out halved. It has got out for a step that asks that nothing does; it is no
 * burst for a card that counts them. One worn out stays in. Returns whether it got out.
 */
function getOut(s: CageState, port: CagePort, ctx: RuleCtx, uid: number, by: { readonly foe: number; readonly kind: OutKind; readonly n?: number }): boolean {
  const th = viewOf(port, uid);
  if (th === undefined || !inCage(s, uid) || wornOut(s, uid)) return false;
  (s.gotOut ??= {})[key(uid)] = (s.gotOut?.[key(uid)] ?? 0) + 1;
  s.inCage = s.inCage.filter((u) => u !== uid);
  delete s.panic[key(uid)];
  if (!notOwn(s, uid)) s.escaped = (s.escaped ?? 0) + 1;
  port.sign({ ...by, on: { thing: uid } });
  port.restoreNerve(uid, th.nerve - Math.floor(th.nerve / 2));
  const p = pointCtx(s, port, ctx);
  if (acts("out")) at.out({ ...p, th });
  foeFalls(p, uid, "out");
  return true;
}

/**
 * The last cell shut is burned open (cage/foes; 2026-12-22): it is a cell no more, so it pays nothing and counts for no
 * step, and what was in it comes in like a new arrival, at half its nerve, with no panic and no marks, and makes no move
 * this turn. Returns the place the cell had, or null with none to open.
 */
function openCell(s: CageState, port: CagePort, ctx: RuleCtx): number | null {
  keepsReach(s);
  const cells = [...s.cells], cell = s.cells.pop();
  if (cell === undefined) return null;
  s.opening = true;
  const back = port.letOut(cell.kinds);
  const before = cells.slice(0, -1).reduce((n, c) => n + c.kinds.length, 0);
  Object.assign(s, cameBack({ ...s, cells }, port.things().map((th) => th.uid), back.map(({ uid }, i) => ({ uid, place: before + i }))));
  // In the things' own turn core tells no one that a thing came in, so they take up their rules here.
  foesEnter(pointCtx(s, port, ctx));
  delete s.opening;
  for (const [i, { uid, turn }] of back.entries()) {
    s.arrived[key(uid)] = turn;
    if (cameFree(cell, i)) s.letIn = [...(s.letIn ?? []), uid];
    s.opened = [...(s.opened ?? []), uid];
    port.emit("arrived", 1, uid);
    port.loseNerve(uid, Math.floor((viewOf(port, uid)?.nerve ?? 0) / 2));
  }
  return s.cells.length;
}

/**
 * Everything he has shut in in this fight steps back into the cage, calm and with nothing on it (Group Photo, 2026-12-24).
 * Its cells are gone, and their pay with them, until a door shuts on it again; the run has counted it already
 * (`opened`). A boss stays in its cell. It runs in from nowhere, so nothing that waits for a run-in hears of it, and if
 * the cage bursts it makes its move like the others. Whoever came for a pizza (let-in.ts) brings no prize money this time
 * either. Returns who came.
 */
function stepBack(s: CageState, port: CagePort, ctx: RuleCtx): readonly number[] {
  s.opening = true;
  const free = s.cells.flatMap((c) => c.kinds.map((_, i) => cameFree(c, i)));
  const back = port.bringBack(s.cells.flatMap((c) => c.kinds));
  foesEnter(pointCtx(s, port, ctx));
  delete s.opening;
  if (back.length === 0) return [];
  const standing = port.things().map((th) => th.uid), first = ownCells(s, standing)[0];
  if (first !== undefined) s.firstShut ??= first;
  Object.assign(s, cameBack(s, standing, back));
  let place = 0;
  s.cells = s.cells.flatMap(({ letIn: _, ...c }) => {
    const from = place;
    place += c.kinds.length;
    const stays = c.kinds.map((_, i) => !back.some((x) => x.place === from + i));
    const of = <T>(all: readonly T[]): readonly T[] => all.filter((_, i) => stays[i]);
    // Only a boss stays, and no boss comes for a pizza.
    return stays.every((x) => x) ? [c] : stays.some((x) => x) ? [{ ...c, heads: of(c.kinds).length, kinds: of(c.kinds), classes: of(c.classes), ...(c.came === undefined ? {} : { came: of(c.came) }) }] : [];
  });
  const uids = back.map((x) => x.uid);
  s.inCage.push(...uids);
  s.opened = [...(s.opened ?? []), ...uids];
  const again = back.flatMap((x) => (free[x.place] === true ? [x.uid] : []));
  if (again.length > 0) s.letIn = [...(s.letIn ?? []), ...again];
  port.emit("crowd:back", uids.length);
  return uids;
}

/**
 * A thing moves out (You Won a House!, 2026-12-24): it is in no cell and on no list here, and the fight writes one less.
 * `caged`: it waits in the cage. Whoever came for a pizza (let-in.ts) is none of the room's own, and brings no prize money in
 * the next fight either.
 */
function moveOut(s: CageState, port: CagePort, uid: number, caged: boolean): void {
  const th = viewOf(port, uid);
  if (th === undefined) return;
  const free = isLetIn(s, uid);
  (s.movedOut ??= []).push({ enemy: th.enemy, ...(caged ? { caged } : {}), ...(free ? { free } : {}) });
  (s.movedUids ??= []).push(uid);
  s.written -= 1;
  if (cameWith(s, uid)) s.cameAlong = s.cameAlong!.filter((x) => x.uid !== uid);
  else if (!free) s.ownMoved = true;
  forget(s, [uid]);
  port.emit("crowd:movesOut", 0, uid);
  port.moveOut(uid);
}

/**
 * Who gets out as a door shuts on the whole cage now, and how (cage/foes `slips`): the door and its forecast both ask it
 * here. A Hundred Days holds the thing it takes.
 */
export const slipping = (s: CageState, port: CagePort, ctx: RuleCtx, how: DoorHow): readonly { readonly uid: number; readonly kind: OutKind }[] =>
  s.foes === undefined || how.own !== null ? [] : foesSlip(pointCtx(s, port, ctx), { bars: barsCounting(s, port, ctx), push: cagePush(s, port, ctx), held: how.held, mid: how.mid }).filter((x) => !wornOut(s, x.uid));

/**
 * The cards in his hand as a door shuts now (the dare on an empty hand, 2026-12-24): every one that lies there, one that
 * can't be played or stays there by its own rule too, and the card being played where it goes back there once it is done.
 */
export function handAtDoor(s: CageState, port: CagePort): number {
  const card = port.card()?.uid;
  return port.handSize() + (card !== undefined && (comesBack(s, card) || foesHandBack(s, card)) ? 1 : 0);
}

/** The thing this act's video keeps stays in the cage as the door shuts on it, calm, with no rule of its own any more (videos.ts). */
function sitDown(s: CageState, port: CagePort, ctx: RuleCtx, th: ThingView): void {
  const { video } = s;
  if (video === undefined) return;
  delete video.waits;
  video.sits = { uid: th.uid, enemy: th.enemy, rooms: 0 };
  s.inCage.push(th.uid);
  if (s.written > 1) s.written -= 1;
  foeFalls(pointCtx(s, port, ctx), th.uid, "shut");
  port.stays(th.uid);
}

/** Whoever stayed in the cage is out as it bursts, and gone for good (videos.ts). */
function sitOut(s: CageState, port: CagePort): void {
  const { video } = s;
  if (video?.sits === undefined) return;
  const { uid, rooms } = video.sits;
  sitsNoMore(video);
  forget(s, [uid]);
  port.emit("sitsOut", rooms, uid);
  port.moveOut(uid);
}

/**
 * A door shuts on `who` (every thing in the cage, or A Hundred Days' one): its mark first, then the bars the cell takes,
 * the cell, the chassis's one `cage`, and what a door pays. A cell takes every bar, only those it needs under
 * `cellBars: "needed"` or Scaffolding, all but half the surplus under The Perfect Lock (`barsLeftBy`), and none for A
 * Hundred Days (LN249); a held door has used every bar. Scaffolding's copies put up their bars as such a door shuts (B5,
 * ops/build.ts `doorBars`). Ring Light and The Crowd Goes Wild pay on every door; every door readies The
 * Stick of Chalk's Fright for each head it shut in for his next card.
 *
 * 2026-12-22 (cage/foes): what slips the door gets out as it shuts, and the bars are spent as if it had been in. A door
 * everything slips shuts on nobody: it takes its bars, there is no cell and no mark, so no dare is judged. Null then.
 */
function door(s: CageState, port: CagePort, all: readonly number[], how: DoorHow, ctx: RuleCtx): TurnMark | null {
  const slipped = slipping(s, port, ctx, how);
  const who = all.filter((uid) => !slipped.some((x) => x.uid === uid));
  const views = who.flatMap((uid) => {
    const th = viewOf(port, uid);
    return th === undefined ? [] : [th];
  });
  // A3 r1: a door's heads, its cell's and a dare's count each thing by `headsOf` (Special Guest).
  const heads = views.reduce((n, th) => n + headsOf(s, th, ctx), 0) + sitsHeads(s);
  const before = s.bars;
  // Every door but A Hundred Days' shuts on the whole cage, so its push is the cage's.
  const push = how.own !== null ? 0 : cagePush(s, port, ctx);
  const beside = how.own !== null ? 0 : besideBars(s, port, ctx);
  const whole = how.own !== null ? cagePush(s, port, ctx) : push;
  // What The Architect had them push less, and the bars The Perfect Lock leaves: each works at a door alone, so the door tells it.
  const less = how.own === null && ctx.r.clown_car ? cagePush(s, port, { ...ctx, r: { ...ctx.r, clown_car: false } }) - push : 0;
  const stays = how.own === null && !how.held && ctx.r.padlock && spareShare(s, ctx) < 100 ? shareFloor(Math.max(0, s.bars - Math.max(0, push - beside)), spareShare(s, ctx)) : 0;
  const panic = panicIn(s);
  for (const { uid, kind } of slipped) getOut(s, port, ctx, uid, { foe: uid, kind });
  if (who.length === 0) {
    const leans = all.length === 0 ? huge(s) : undefined;
    s.bars = leans === undefined ? barsLeftBy(s, ctx, how, push, before, beside) : barsLeftStanding(push, before, beside);
    const gone = before - s.bars;
    if (gone > 0 && leans !== undefined) port.sign({ foe: leans, kind: "leans", on: { bars: s.bars }, n: gone });
    else if (gone > 0) port.emit("taken", gone);
    return null;
  }
  const mark: TurnMark = { kind: "door", heads, held: how.held, mid: how.mid, ...(how.held || how.own !== null ? {} : { spare: before + beside - push }), ...(panic > 0 ? { panic } : {}), hand: handAtDoor(s, port) };
  s.marks.push(mark);
  if (how.own === null) {
    s.bars = barsLeftBy(s, ctx, how, push, before, beside);
  }
  // Whoever sits down in the cage now is in this cell's count, and is not shut away (videos.ts).
  const down = views.find((th) => th.uid === sitsDown(s, who)), shut = down === undefined ? views : views.filter((th) => th !== down);
  const sitter = down === undefined ? s.video?.sits : { enemy: down.enemy, own: true as const };
  const free = shut.filter((th) => isLetIn(s, th.uid));
  const cell: Cell = {
    heads, kinds: shut.map((th) => th.enemy), classes: shut.map((th) => th.cls), row: port.row(), hundred: how.own === ctx.t.hundred, came: shut.map((th) => port.came(th.uid)),
    ...(free.length === 0 ? {} : { letIn: { at: free.map((th) => shut.indexOf(th)), heads: free.reduce((n, th) => n + headsOf(s, th, ctx), 0) } }),
    ...(sitter === undefined ? {} : { with: { enemy: sitter.enemy, ...("own" in sitter ? { own: true as const } : {}) } }),
  };
  s.cells.push(cell);
  if (s.oneHand !== undefined) s.oneHand.pushed = Math.max(push, s.oneHand.pushed ?? 0);
  countsShut(s, who);
  forget(s, who);
  if (s.opened !== undefined) s.opened = s.opened.filter((uid) => !who.includes(uid));
  // The door is told and the cage's state is whole before the chassis cages anyone: a door that takes the room's last
  // thing closes the fight inside `cage` (G3, LN248).
  const one = views[0];
  // Its line says the days it is shut in for (T5 r9, looker-first-timer F2: it said 1, so the days showed nowhere).
  if (how.own !== null && one !== undefined) port.emit("locked", how.own, one.uid);
  else port.emit("shut", views.length);
  // The cell takes its bars, said where it takes them (T5 r7, looker-first-timer F1: the bars were gone with no line).
  if (before > s.bars) port.emit("taken", before - s.bars);
  if (less > 0) port.emit("trophies:clown_car", less);
  if (stays > 0) port.emit("trophies:padlock", stays);
  if (how.own === null && s.powers.scaffold > 0) addBars(s, port, ctx, doorBars(s));
  // The Hard tuning (2026-12-22): what the Doorman Unlocked let in is part of him, so each one shut in frightens him. Those
  // loose are read before the chassis cages anyone: the Doorman's own first cell brings his second form in.
  const outside = loose(s, port), ones = outside.filter((th) => th.allOne !== undefined);
  if (down !== undefined) sitDown(s, port, ctx, down);
  port.cage(shut.map((th) => th.uid));
  // Told once the others are carried off and it is alone in there.
  if (down !== undefined) port.emit("sitsDown", 0, down.uid);
  for (const th of ones) {
    const lands = frightenShort(s, port, ctx, th.uid, th.allOne! * (views.length - free.length));
    if (lands > 0) port.emit("allOne", lands, th.uid);
  }
  if (ctx.r.ring_light) addHype(s, port, ctx, ctx.t.ringLight, "ringHype");
  // The Crowd Goes Wild names itself where it pays (T5 r9, looker-screen S5: a bare "You gain 1 Hype."). A3 r2
  // (judge-bold B20): it pays by the head, so a Special Guest raises it, the Crowd's multiplier into the Show's count.
  addHype(s, port, ctx, s.powers.wild * heads, "wildHype");
  // The Stick of Chalk lands with his next card (T5 r6): a door in the middle of a turn readies it once its own card is done.
  if (ctx.r.chalk) s.chalk[how.mid ? "pending" : "ready"] = ctx.t.chalk;
  if (acts("door")) at.door({ ...pointCtx(s, port, ctx), mark, cell, mid: how.mid, held: how.held, push: whole, loose: outside.map((th) => th.uid) });
  if (s.foes !== undefined) foesShutOut(pointCtx(s, port, ctx), { cell, held: how.held, mid: how.mid });
  return mark;
}

// The Fright a thing gets out of a burst with is tuning.ts `burstFright` (re-exported here), so words.ts reads it at load
// with no cycle through the families' files.
export { burstFright };

/**
 * The cage bursts (2.6): everything out at `burstFright` with no panic, Cornered once more, so a burst again costs more
 * each time (B5.29-fights-end, LN152, LN154). Under Beast Mode (beast-mode.ts; 2026-12-25, as asked) it is stunned in place
 * of that: it loses its next move.
 *
 * A4 r3 (the integrator, 2026-12-21; LN704, LN717, LN719): the bars are not gone with the burst. Those it lets out are
 * breaking out (`breaking`): on the things' turn after it, each of their hits breaks bars first, a bar for each point,
 * and only what the bars did not take reaches him (`breakBars`, index.ts `beforeBlock`); bars past a hit stay up. So a
 * cage left short still stands between him and what got out, and a partial contain can be the play.
 */
function burst(s: CageState, port: CagePort, ctx: RuleCtx): TurnMark {
  const out = caged(s, port);
  const push = cagePush(s, port, ctx);
  const mark: TurnMark = { kind: "burst", out: out.length };
  s.marks.push(mark);
  s.breaking = s.inCage.filter((uid) => !sits(s, uid));
  s.escaped = (s.escaped ?? 0) + out.filter((th) => !notOwn(s, th.uid)).length;
  const stuns = beastMode(s);
  for (const th of out) {
    const fright = burstFright(th.nerve, ctx.t, th.wanes === true ? (s.cornered[key(th.uid)] ?? 0) : 0);
    port.restoreNerve(th.uid, th.nerve - fright);
    delete s.panic[key(th.uid)];
    if (!stuns) {
      const times = (s.cornered[key(th.uid)] ?? 0) + 1;
      s.cornered[key(th.uid)] = times;
      port.corner(th.uid, corneredStacks(th, times, ctx));
    }
    if (acts("out")) at.out({ ...pointCtx(s, port, ctx), th });
    if (acts("burst")) at.burst({ ...pointCtx(s, port, ctx), th });
  }
  s.inCage = [...staying(s)];
  if (out.length > 0 || huge(s) === undefined) port.emit("burst", out.length + sitsHeads(s));
  sitOut(s, port);
  if (stuns) for (const th of out) if (port.hesitate(th.uid)) port.emit("stunned", 1, th.uid);
  if (acts("burstOver")) at.burstOver({ ...pointCtx(s, port, ctx), push, out: out.map((th) => th.uid) });
  // What stays in there comes at him through the bars as they give, and they take the first of it (`breakBars`).
  foesBreakIn(pointCtx(s, port, ctx));
  return mark;
}

/** The cage bursts in the middle of his turn, whatever the bars (deals.ts, One More Crisp); an empty one has nothing to let out. */
export function burstNow(s: CageState, port: CagePort, ctx: RuleCtx): void {
  if (s.inCage.length > 0) burst(s, port, ctx);
}

/** A thing cuts n bars, by its move or by its own rule, and never more than stand. Returns the bars it took. */
function cutBars(s: CageState, n: number): number {
  const took = Math.min(s.bars, Math.max(0, n));
  s.bars -= took;
  return took;
}

/**
 * A hit of `amount` on him by the thing `by` (A4 r3, the integrator; LN704, LN717, LN719): where it broke out of the cage
 * at this turn's end (`breaking`), or he is in there himself (`heHides`), the hit breaks bars first, one for each point and
 * never more than stand, said where they break; it returns what of the hit is left to reach him. Any other hit passes whole.
 */
export function breakBars(s: CageState, port: CagePort, by: number, amount: number): number {
  if ((s.heHides !== true && !(s.breaking ?? []).includes(by)) || amount <= 0 || s.bars <= 0) return amount;
  const broke = Math.min(s.bars, amount);
  s.bars -= broke;
  port.emit("breaks", broke, by);
  return amount - broke;
}

// ---- one card word (types.ts `CageCardEv`) -------------------------------------------------------------------------

/**
 * The cage's own marks, each with whether a thing carries it: every card and trophy that counts "each kind of mark" reads
 * this list and the families' (`statusNames`: Jittery, On Camera, Creeped Out, Special Guest), and the word's tip names
 * them from it (wiki/terms.ts; TT-0.4). 2026-12-22: the owner's round made "mark" the word for all eight.
 */
const STATUS_LIST: readonly { readonly name: string; readonly on: (s: CageState, th: ThingView) => boolean }[] = [
  { name: "harder hits", on: (s, th) => harderTimes(s, th.uid) > 0 },
  { name: "Jumpy", on: (s, th) => s.spooked.includes(th.uid) },
  { name: "Starstruck", on: (_s, th) => th.stars > 0 },
  { name: "a prize", on: (s, th) => s.prized.includes(th.uid) },
];

/** Every mark a thing can hold, by name (TT-0.4): the cage's own `STATUS_LIST`, then the families'. */
export const statusNames = (): readonly string[] => [...STATUS_LIST.map((x) => x.name), ...poolMarkNames()];

/** The kinds of mark on a thing (One More Thing, Shout-Out, Prop Box): the cage's own and the families'. */
export const statusesOn = (s: CageState, th: ThingView): number => STATUS_LIST.filter((x) => x.on(s, th)).length + poolMarksOn(s, th).length;

const pct = (x: number, n: number): number => Math.floor((x * n) / 100);

/** Bars go up. A card's bars (a port made for a card) are first folded through the families' `barsPut` (Deluxe Cage). */
function addBars(s: CageState, port: CagePort, ctx: RuleCtx, put: number): void {
  const card = put > 0 && acts("barsPut") ? port.card() : null;
  const up = card === null ? put : at.barsPut({ s, ctx, card }, put);
  if (card !== null && s.foes !== undefined) {
    const whole = wholeOf(s);
    for (const { uid, n } of foesTook()) whole.unbuilt = { ...whole.unbuilt, [uid]: (whole.unbuilt?.[uid] ?? 0) + n };
  }
  raiseBars(s, port, up);
}

/** Bars go up by n and no more, told. */
function raiseBars(s: CageState, port: CagePort, n: number): void {
  if (n <= 0) return;
  s.bars += n;
  port.emit("barsUp", n);
}

/**
 * He gains n Hype, told as `ev`: the one way Hype comes in within a fight, whatever gives it, so a rule that hears a gain
 * (Bodyguards) hears them all, a turn's start's among them. The families' `hypeGiven` folds what is given first.
 */
function addHype(s: CageState, port: CagePort, ctx: RuleCtx, n: number, ev: CageEvent = "hypeUp", foe?: number): void {
  if (n <= 0) return;
  const got = acts("hypeGiven") ? at.hypeGiven({ s, ctx, card: port.card() }, n) : n;
  s.hype += got;
  port.emit(ev, got, foe);
  if (acts("hyped")) at.hyped({ ...pointCtx(s, port, ctx), n: got });
}

/** Draw n cards after the turn's deal, a card's draw or a trophy's. */
function dig(s: CageState, port: CagePort, ctx: RuleCtx, n: number): number {
  const got = n > 0 ? port.draw(n) : 0;
  if (got > 0 && s.foes !== undefined) foesDrew(pointCtx(s, port, ctx));
  return got;
}

/** Draw n cards a card makes him draw. `deal`: they are the turn's deal, which no thing counts. */
function draw(s: CageState, port: CagePort, ctx: RuleCtx, n: number, deal = false): void {
  if (n <= 0) return;
  const got = deal ? port.draw(n) : dig(s, port, ctx, n);
  if (got === 0) idle(port, "noCard");
}

/**
 * Spend all his Hype (Cool Down, Premiere Night): returns the Hype spent, which is what the card reads ("for each Hype
 * spent"; promise 17, a converter spends what it reads). Confetti Cannon spends half, rounded down, and keeps the rest
 * for the readers that do not spend it (Worth the Hype, Star Power) and for Go Viral. T5 r5 triage F7: the
 * card read all of it while spending half, so Cool Down under Confetti gave 33 Block for 5 Hype spent, a cash-in that
 * kept half its fuel (LN139, LN141).
 */
function spendHype(s: CageState, port: CagePort, ctx: RuleCtx): number {
  const spent = ctx.r.confetti ? Math.floor(s.hype / 2) : s.hype;
  s.hype -= spent;
  if (spent > 0) port.emit("hypeSpent", spent);
  else idle(port, "noHype");
  if (ctx.r.confetti && s.hype > 0) port.emit("confetti", s.hype);
  // 2026-12-24: Second Camera counts what he spends too.
  return acts("hypeRead") ? at.hypeRead({ s, ctx }, spent) : spent;
}

/** What the card being played has calmed and what it pays for it, made where the card has neither yet. */
const calming = (s: CageState): NonNullable<CageState["calming"]> => (s.calming ??= { taken: 0, pays: [] });

/**
 * Calm the cage: each thing in it keeps `keep` percent of its own panic, rounded down, and the rest is gone; returns the
 * panic taken off. The one calm there is: a found calm keeps none, so everything falls back to its nerve, and Duck's
 * keeps half. `one`: calm this thing alone, and none of the cage's own (There, There).
 */
function calm(s: CageState, port: CagePort, ctx: RuleCtx, keep = 0, one?: number): number {
  let taken = 0;
  for (const uid of s.inCage) {
    if (one !== undefined && uid !== one) continue;
    const had = s.panic[key(uid)] ?? 0;
    const left = shareFloor(had, keep);
    taken += had - left;
    if (left > 0) s.panic[key(uid)] = left;
    else delete s.panic[key(uid)];
  }
  if (taken > 0) calming(s).taken += taken;
  const met = shutsOn(s) + sitsHeads(s) > 0;
  if (met) port.emit("calmed", taken, one);
  if (met && acts("calmed")) at.calmed({ ...pointCtx(s, port, ctx), taken });
  return taken;
}

/** A card is done: what it pays for the panic its calms took off (types.ts `CalmPay`), in its words' order. */
function payCalm(s: CageState, port: CagePort, ctx: RuleCtx): void {
  const c = s.calming;
  if (c === undefined) return;
  delete s.calming;
  for (const p of c.pays) {
    if (p.ev === "barsByCalm") addBars(s, port, ctx, shareFloor(c.taken, p.n));
    else if (p.ev === "blockByCalm") {
      if (c.taken > 0) port.block(c.taken * p.n);
    } else if (p.n > 0) draw(s, port, ctx, Math.floor(c.taken / p.n));
  }
}

/**
 * The cage's own rules, as a family's word or point calls them (ops/family.ts `RuleKit`), on this call's state and port.
 * A3 r1's contract: so no family copies Fright, the run-in, a door, Hype or the bars.
 */
export function kitOf(s: CageState, port: CagePort, ctx: RuleCtx): RuleKit {
  return {
    frighten: (uid, n, how) => frighten(s, port, ctx, uid, n, { ...(how?.stray === undefined ? {} : { stray: how.stray }), ...(how?.noise === true ? { most: n } : {}) }),
    takes: (th, n, own) => takes(s, port, ctx, th, n, own),
    gave: (uid, n) => gave(s, uid, n),
    meets: (th, n, own) => meets(s, port, ctx, th, n, own),
    sendsOn: (uid, n, by) => {
      const on = s.foes === undefined ? undefined : foesPass(pointCtx(s, port, ctx), uid, n, by);
      if (on != null) frighten(s, port, ctx, on, n, { by: [...by, uid] });
      return on !== undefined;
    },
    passes: (uid, past, by) => (s.foes === undefined ? undefined : foesPass(pointCtx(s, port, ctx), uid, past, by)),
    toNerve: (uid) => toNerve(s, port, ctx, uid),
    frightenLoose: (n) => frightenLoose(s, port, ctx, n),
    loose: () => loose(s, port),
    reached: () => reached(s, port),
    misses: (uid) => cardMisses(s, uid),
    caged: () => caged(s, port),
    inside: () => inThere(s, port),
    frightOf: (th) => frightOf(s, th),
    pushOf: (th) => pushOf(s, port, ctx, th),
    cagePush: () => cagePush(s, port, ctx),
    short: () => short(s, port, ctx),
    headsOf: (th) => headsOf(s, th, ctx),
    heads: () => headsRead(s, port, ctx),
    addBars: (n) => addBars(s, port, ctx, n),
    cutBars: (n) => cutBars(s, n),
    addHype: (n, ev, foe) => addHype(s, port, ctx, n, ev, foe),
    hype: () => hypeRead(s, ctx),
    spendHype: () => spendHype(s, port, ctx),
    draw: (n) => draw(s, port, ctx, n),
    dig: (n) => dig(s, port, ctx, n),
    deal: (n) => draw(s, port, ctx, n, true),
    gotCards: () => {
      if (s.foes !== undefined) foesDrew(pointCtx(s, port, ctx));
    },
    calm: () => calm(s, port, ctx),
    calmHardest: () => {
      const uid = pickCalm(s, port, ctx);
      return uid === null ? null : { uid, taken: calm(s, port, ctx, 0, uid) };
    },
    payByCalm: (ev, n) => void calming(s).pays.push({ ev, n }),
    runIn: (...first) => runIn(s, port, ctx, first),
    runAgain: () => runAgain(s, port, ctx),
    goIn: (uid) => goIn(s, port, ctx, uid),
    getOut: (uid, by) => getOut(s, port, ctx, uid, by),
    openCell: () => openCell(s, port, ctx),
    stepBack: () => stepBack(s, port, ctx),
    moveOut: (uid, caged) => moveOut(s, port, uid, caged),
    noise: (n) => landNoise(s, port, ctx, { ...n, stray: true }),
    fall: (uids) => {
      forget(s, uids);
      port.fall(uids);
    },
    door: (who, how) => door(s, port, who, { held: how.held, mid: how.mid, own: null }, ctx),
    aimAgain: (uid) => {
      const th = loose(s, port).find((x) => x.uid === uid);
      if (th === undefined) return;
      if (acts("again")) at.again({ ...pointCtx(s, port, ctx), th });
      aimAt(s, port, ctx, th);
    },
    prize: (uid) => prize(s, port, ctx, uid),
    stop: (uid) => void port.hesitate(uid),
    marksOn: (th) => statusesOn(s, th),
    idle: (why) => idle(port, why),
  };
}

/** What a point is given: the state, the port, the context and the kit. */
const pointCtx = (s: CageState, port: CagePort, ctx: RuleCtx): PointCtx => ({ s, port, ctx, kit: kitOf(s, port, ctx) });

/** A hiding thing he aims at is found, wherever the card then lands (cage/foes `reaches`). */
export function find(s: CageState, port: CagePort, aim: ThingView): void {
  if (!aim.hides || s.found.includes(aim.uid)) return;
  s.found.push(aim.uid);
  port.emit("found", 0, aim.uid);
}

/**
 * A card is aimed at a loose thing: all that one card aimed at it does. A card that hits more than once does it again for
 * each hit (ops/aims.ts `aimAgain`).
 */
function aimAt(s: CageState, port: CagePort, ctx: RuleCtx, aim: ThingView): void {
  find(s, port, aim);
  // Star Power names itself where its Fright lands, before the chassis names the card (T5 r9, looker-screen S5). B4:
  // its copies this turn stack, each his Hype more.
  const hype = hypeRead(s, ctx);
  if (s.megaphone > 0 && hype > 0) port.emit("megaphoneHit", hype * s.megaphone, aim.uid);
  if (s.megaphone > 0) frighten(s, port, ctx, aim.uid, hype * s.megaphone);
  if (ctx.t.hypeRule === "aimed") frighten(s, port, ctx, aim.uid, hype);
  if (acts("aim")) at.aim({ ...pointCtx(s, port, ctx), th: aim });
}

/**
 * One card word's act (types.ts `CageCardEv`, each word's meaning there), on the card's target where it has one. `loud`
 * is the card's last word: The Stick of Chalk's Fright lands if it is ready, its noise lands (2.3; Louder!, Make Some
 * Noise!, Jumpy, The Bullhorn, Indoor Voice, Earplugs, Party Popper; the turn's Loud of 8.2), then the run-in runs (2.4;
 * Everybody Back In's echo) until no one else runs, a Chalk this card's own door readied waits for the next card, and
 * last the card pays for the panic its calms took off (`payCalm`). `shutNow` and `lockOne` append their door's mark to `s.marks` before they cage anyone (LN248).
 *
 * An aimed word does nothing without a loose target: core aims at no thing in the cage (13.1 `atZero`).
 *
 * 2026-12-22 (cage/foes): with the run-in done, and before all else a card is done with, each thing that reads his cards
 * reads this one whole (`CageState.whole`).
 */
export function applyCardEv(s: CageState, port: CagePort, ev: CageCardEv, n: number, target: number | null, ctx: RuleCtx): void {
  const aim = target === null ? undefined : loose(s, port).find((th) => th.uid === target);
  if (s.foes !== undefined) wholeOf(s);
  switch (ev) {
    case "aimed":
      if (aim !== undefined) aimAt(s, port, ctx, aim);
      return;
    case "scare":
      if (aim !== undefined) frighten(s, port, ctx, aim.uid, n);
      return;
    case "spook":
      // B7: Jumpy stacks, a uid once more in the list for each.
      if (aim !== undefined) for (let i = 0; i < Math.max(1, n); i++) s.spooked.push(aim.uid);
      return;
    case "star":
      if (aim !== undefined) port.star(aim.uid);
      return;
    case "prize":
      if (aim !== undefined) prize(s, port, ctx, aim.uid);
      return;
    case "scareByHype":
      if (aim === undefined) return;
      // T5 r8, looker-first-timer F3: a reader that reads nothing says so.
      if (hypeRead(s, ctx) === 0) idle(port, "noHype");
      frighten(s, port, ctx, aim.uid, n * hypeRead(s, ctx));
      return;
    case "scareByPush":
      if (aim === undefined) return;
      if (pushOfRest(s, port, ctx, aim.uid) === 0) idle(port, "noPush");
      frighten(s, port, ctx, aim.uid, shareFloor(pushOfRest(s, port, ctx, aim.uid), n));
      return;
    case "scareByStatuses":
      if (aim === undefined) return;
      if (statusesOn(s, aim) === 0) idle(port, "noStatus");
      frighten(s, port, ctx, aim.uid, n * statusesOn(s, aim));
      return;
    case "doubleFright":
      if (aim === undefined) return;
      if (frightOf(s, aim) === 0) idle(port, "noFright");
      frighten(s, port, ctx, aim.uid, frightOf(s, aim));
      return;
    case "loud": {
      // A3 r1: the families' `beforeLoud` (Creeped Out's tick with his first card), then the cage's own, then `played`.
      const card = port.card();
      // The card's own count may make it louder than it is printed (Encore, Down the Chute, Hold It In).
      const own = ownLoud(s, n);
      delete s.loudAs;
      delete s.loudMore;
      if (acts("beforeLoud")) at.beforeLoud({ ...pointCtx(s, port, ctx), card });
      if (s.chalk.ready > 0) {
        const chalk = s.chalk.ready;
        s.chalk.ready = 0;
        frightenLoose(s, port, ctx, chalk, true);
      }
      const made = noise(s, port, own, ctx), { landed } = made;
      if (s.stored?.awake === false && landed >= STORAGE.loud && sleepersHear(s)) {
        s.stored.awake = true;
        port.emit("woken", asleepIn(s));
      }
      // As its face prints it, so an Encore never reads what another Encore read, nor, as asked, 2026-12-24, what Hold It In let out:
      // it said that whole number once more in the same turn, and Echo counted both.
      if (card !== null && n > (s.loudest ?? 0)) s.loudest = n;
      runIn(s, port, ctx);
      s.chalk.ready = Math.max(s.chalk.ready, s.chalk.pending);
      s.chalk.pending = 0;
      if (acts("ranIn")) at.ranIn(pointCtx(s, port, ctx));
      const done = doneWith(s, made);
      if (done !== null) {
        const whole = s.whole;
        delete s.whole;
        const before = s.last ?? null;
        if (s.foes !== undefined && card?.name !== undefined) s.last = card.name;
        if (whole !== undefined) foesDone(pointCtx(s, port, ctx), { card, landed: done.landed, before, ...whole });
        if (acts("played")) at.played({ ...pointCtx(s, port, ctx), card, ...done });
      }
      delete s.unheard;
      payCalm(s, port, ctx);
      return;
    }
    case "scareLoose":
      frightenLoose(s, port, ctx, n);
      return;
    case "bars":
      addBars(s, port, ctx, n);
      return;
    case "hype":
      addHype(s, port, ctx, n);
      return;
    case "draw":
      draw(s, port, ctx, n);
      return;
    case "calm":
      calm(s, port, ctx, n);
      return;
    case "barsByCalm":
    case "drawByCalm":
      calming(s).pays.push({ ev, n });
      return;
    case "scaffold":
      // B5, the fixer's F4: a count of the copies down.
      s.powers.scaffold += 1;
      port.emit("power", 0);
      return;
    case "echo":
      s.powers.echo += n;
      port.emit("power", n);
      return;
    case "wild":
      s.powers.wild += n;
      port.emit("power", n);
      return;
    case "amp":
      // B2: a count of the copies down this fight.
      if (n > 0) (s.powers.ampFrom ??= []).push(n);
      else s.powers.amp += 1;
      port.emit("power", 0);
      return;
    case "megaphone":
      // B4: a count of the copies played this turn.
      s.megaphone += 1;
      port.emit("megaphone", 0);
      return;
    case "louder":
      // B3: the times more each Loud number counts this turn, every copy's added; on another thing, that one hears him instead.
      if (aim === undefined) return;
      s.louder = (s.ear === aim.uid ? s.louder : 0) + n;
      s.ear = aim.uid;
      port.emit("louder", s.louder, aim.uid);
      return;
    case "cooldown": {
      const block = n * spendHype(s, port, ctx);
      if (block > 0) port.block(block);
      return;
    }
    case "doubleHype":
      if (s.hype === 0) idle(port, "noHype");
      addHype(s, port, ctx, s.hype);
      return;
    case "scareByNoise":
      frightenLoose(s, port, ctx, n * s.noise);
      return;
    case "double":
      if (s.bars === 0) idle(port, "noBars");
      // Double Up only doubles (2026-12-22, the cards round): lifted by Deluxe Cage as well, 36 bars became 108.
      raiseBars(s, port, s.bars);
      return;
    case "rattle": {
      // T5 r7 (the dud census, LN85): n% of the bars come down, and every loose thing takes that much Fright. It took every bar down for half of them as Fright, so the things its Fright ran in
      // met an empty cage and burst out (one for one, it read worse still: -0.45 against -0.18).
      const x = pct(s.bars, n);
      if (x <= 0) return idle(port, "noBars");
      s.bars -= x;
      port.emit("barsDown", x);
      frightenLoose(s, port, ctx, x);
      return;
    }
    case "blockByBars":
      port.block(Math.floor(s.bars / n));
      return;
    case "barsByPush": {
      const x = pct(cagePush(s, port, ctx), n);
      if (x <= 0) idle(port, s.inCage.length === 0 ? "emptyCage" : "noPush");
      addBars(s, port, ctx, x);
      return;
    }
    case "drawByHeads":
      draw(s, port, ctx, n * countHeads(s, port, ctx));
      return;
    case "barsByClasses":
      if (s.inCage.length === 0) idle(port, "emptyCage");
      addBars(s, port, ctx, n * new Set(inThere(s, port).map((th) => th.cls)).size);
      return;
    case "runNow": {
      // Last One In (13.5, G2): the module picks the things, brings each to its nerve and no further, and they run in now.
      const picked = pickRunners(s, port, n);
      if (picked.length === 0) return;
      for (const uid of picked) toNerve(s, port, ctx, uid);
      runIn(s, port, ctx);
      return;
    }
    case "shutNow":
      // Slam the Door (LN249): on an empty cage or short bars nothing shuts and no mark is made; only its noise lands, and
      // a line says the door stays open (T5 r8, looker-screen S5).
      if (s.inCage.length === 0) return idle(port, "shutEmpty");
      if (shutsOn(s) === 0) return idle(port, "shutStays");
      if (short(s, port, ctx) > 0) return idle(port, "shutShort");
      if (ajarNow(s)) return port.emit(staysFor(s), 0);
      door(s, port, caged(s, port).map((th) => th.uid), { held: false, mid: true, own: null }, ctx);
      return;
    case "lockOne": {
      // A Hundred Days (section 5, LN249): the hardest pusher in the cage, a cell of its own, the bars left standing.
      const uid = pickLock(s, port, ctx);
      if (uid !== null) door(s, port, [uid], { held: false, mid: true, own: ctx.t.hundred }, ctx);
      return;
    }
    case "dared":
      s.dares += 1;
      if (ctx.r.pleaser) addHype(s, port, ctx, ctx.t.pleaser, "pleaserHype");
      if (acts("dared")) at.dared(pointCtx(s, port, ctx));
      return;
    default: {
      // A3 r1: a pool word is its family's (ops/index.ts); a family not yet built throws "not built", naming its part.
      const fam = familyOf(ev);
      if (fam === undefined) throw new Error(`the cage has no card word ${String(ev)}`);
      fam.apply(ev as PoolCardEv, { s, port, n, target, aim, ctx, kit: kitOf(s, port, ctx) });
    }
  }
}

/** A prize (8.5): the thing loses its next move; the cage marks it for the chip and Never Seen Anything Like It. */
function prize(s: CageState, port: CagePort, ctx: RuleCtx, uid: number): void {
  if (!port.hesitate(uid)) return;
  if (!s.prized.includes(uid)) s.prized.push(uid);
  port.emit("prized", 0, uid);
  if (acts("prized")) at.prized({ ...pointCtx(s, port, ctx), uid });
}

// ---- the end of the turn and the turn's start ----------------------------------------------------------------------

/**
 * The end of the turn (2.5, 2.6; 13.1 `hooks.turnEnd`): fork left's rule on the things left loose; then an empty cage
 * keeps its bars; bars that cover the push shut the door (one cell, the bars it takes under `cellBars`, Scaffolding and
 * The Perfect Lock; Ring Light, The Crowd Goes Wild and The Stick of Chalk); a short cage under `hold` is held for its
 * price, past Block, and shuts; under `press` it bursts (everything out at `burstBps` of its nerve with no panic,
 * Cornered once more, each breaking the bars still up with its hits on the things' turn: `burst`, `breakBars`). Its mark is appended to `s.marks` before anyone is caged.
 * What runs in as the turn ends runs in before the bars are counted (cage/foes), so nothing is in the cage over the
 * things' turn (promise 9) but what waits behind a door kept open (Foot in the Door), and that makes no move.
 *
 * `hold` where it is not a payload (`holdRefused`) is `press`: the module's `problem` refuses it first, and the rules
 * never take the run for it.
 */
export function endOfTurn(s: CageState, port: CagePort, payload: DoorPayload, ctx: RuleCtx): EndResult {
  if (acts("turnEnd")) at.turnEnd({ ...pointCtx(s, port, ctx), payload });
  // What acts before the bars are counted, each kind front first (cage/foes; 2026-12-22).
  if (s.foes !== undefined) {
    foesWalk(pointCtx(s, port, ctx));
    foesLast(pointCtx(s, port, ctx));
  }
  if (acts("overnight")) at.overnight(pointCtx(s, port, ctx));
  if (ctx.t.left !== "none") {
    for (const th of loose(s, port)) {
      if (frightOf(s, th) * 2 < th.nerve) continue;
      if (ctx.t.left === "cornered") {
        const times = (s.cornered[key(th.uid)] ?? 0) + 1;
        s.cornered[key(th.uid)] = times;
        port.corner(th.uid, corneredStacks(th, times, ctx));
      } else port.count(th.uid, ctx.t.bite[th.cls]);
    }
  }
  if (s.inCage.length === 0) return { mark: null, shut: [], out: [], paid: 0 };
  const who = caged(s, port).map((th) => th.uid);
  /** Those of the cage the door shut in: what it did not is loose again on the board. */
  const shutIn = (): readonly number[] => who.filter((uid) => viewOf(port, uid) === undefined);
  // Foot in the Door, or one he called who is not in yet (videos.ts): nobody is shut in and every bar stays up, but those that what is in there for good breaks (2026-12-24).
  if (ajarNow(s) && short(s, port, ctx) === 0) {
    const broken = brokenOpen(s, port, ctx);
    s.bars -= broken;
    const leans = huge(s);
    if (broken > 0 && leans !== undefined) port.sign({ foe: leans, kind: "leans", on: { bars: s.bars }, n: broken });
    if (who.length > 0) port.emit("build:waits", who.length);
    return { mark: null, shut: [], out: [], paid: 0 };
  }
  // With nobody in there but whoever sits in it all act, no door shuts and every bar stays up (videos.ts).
  if (who.length === 0 && huge(s) === undefined && short(s, port, ctx) === 0) return { mark: null, shut: [], out: [], paid: 0 };
  if (short(s, port, ctx) === 0) return { mark: door(s, port, who, { held: false, mid: false, own: null }, ctx), shut: shutIn(), out: [], paid: 0 };
  if (payload === "hold" && canHold(s, port, ctx)) {
    // The hold first, then the health it costs, told once by the chassis's line (T5 r7, looker-screen S4: the price was
    // told twice, the loss before the hold).
    const paid = holdPrice(s, port, ctx);
    // Many-Armed Coat names itself where it sets the price (T5 r9, looker-screen S5).
    if (ctx.r.spare_key && paid > 0) port.emit("spareKey", ctx.t.spareKey);
    const { hype } = hypeHeld(s, port, ctx);
    s.hype -= hype;
    if (hype > 0) port.emit("hypeSpent", hype);
    port.emit("held", paid);
    port.hurt(paid);
    const mark = door(s, port, who, { held: true, mid: false, own: null }, ctx);
    if (acts("held")) at.held({ ...pointCtx(s, port, ctx), paid });
    return { mark, shut: shutIn(), out: [], paid };
  }
  return { mark: burst(s, port, ctx), shut: [], out: who, paid: 0 };
}

/**
 * The turn's start (13.1 `hooks.turnStart`), turn `turn` of the fight: the turn's Loud, Louder!, Star Power, the cards
 * drawn and the loud cards played back to none; the marks emptied; the prizes of the turn before gone with the moves
 * they took; the count (12.4, LN249): every thing with `counts` that had a move in the turn before, made or lost to a
 * prize, counts on once (a thing that came in after it, `s.arrived`, has none to count); and each Cornered thing's
 * stacks sized again from its new intent.
 */
export function turnStartRules(s: CageState, port: CagePort, ctx: RuleCtx, turn: number): void {
  // The Tickle Monster's Hype, set as the fight starts, is said as its first turn starts (T5 r7, looker-screen S2).
  if (turn === 1 && ctx.r.biscuit && s.hype > 0) port.emit("tinHype", s.hype);
  s.noise = 0;
  s.louder = 0;
  delete s.ear;
  delete s.leftAlone;
  s.megaphone = 0;
  // The Eye Pods's cards come before the first deal. Regression (2026-12-24): Extra! Extra! did not count them.
  s.drawn = turn === 1 ? port.handSize() : 0;
  delete s.tookNow;
  s.popperCount = 0;
  if (s.stored !== undefined) s.stored.awake = false;
  sitsCalm(s);
  delete s.loudest;
  delete s.sound;
  delete s.last;
  s.marks = [];
  s.prized = [];
  delete s.putOff;
  // A4 r3 (LN704, LN717): the things' turn after a burst is over, and with it what got out breaking the bars.
  delete s.breaking;
  if (s.heHides === true) {
    delete s.heHides;
    port.emit("crowd:comesOut", 0);
  }
  delete s.through;
  if (turn > 1) {
    for (const th of port.things()) {
      if (th.counts <= 0) continue;
      const came = s.arrived[key(th.uid)];
      if (came !== undefined && came >= turn - 1) continue;
      port.count(th.uid, th.counts);
    }
  }
  for (const th of port.things()) {
    const times = s.cornered[key(th.uid)] ?? 0;
    if (times > 0) port.corner(th.uid, corneredStacks(th, times, ctx));
  }
  if (acts("newTurn")) at.newTurn(pointCtx(s, port, ctx));
  if (acts("turnStart")) at.turnStart({ ...pointCtx(s, port, ctx), turn });
}
