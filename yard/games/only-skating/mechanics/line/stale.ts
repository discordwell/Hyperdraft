// The law of every skating game: the same trick again in one line is worth less each time (`LineTuning.stale`). The very
// same card counts whole, then half, a quarter, and then for nothing, in all it does: its points, its symbols, its Block,
// the cards it draws and the energy it gives. Halves round up, so a card that draws one draws it twice. A deck of a few
// cards may go round about twice, and then its draws run out: no turn goes on for ever.
//
// The owner, 2026-12-23: "So help figure out how to keep the fun but give it some challenge".
//
// It goes by plays: one is counted as it begins (`cardop.ts` `linePlaying`), and whatever says it happens again counts as
// that play did and uses nothing up. A landing makes everything fresh but what she has done in this same turn, so a card
// that lands the line in the middle of a turn does not start the lap over.
//
// One rare part turns it round for one kind of trick a turn (`wheel.ts`): there a share is 2, 3, 4 and so on, and all that is
// said here of a half holds of those too, but for what outlasts the fight.

import type { CardUid, Effect, EncSim, Op } from "../../../../packages/core/src/index.ts";
import type { ActKey, Bar, BarRead, Brings, ByTier, CardLine, Clause, Do, LineCard, LineState, LineTuning, LineView, Share } from "../types.ts";
import { CARD_ACTS, KINDS, LINE, emptyBar } from "../types.ts";
import { COUNTS, LASTS, clausesOf } from "./effects.ts";
import { shareWord } from "./say.ts";
import { lineTuning } from "./tuning.ts";
import { rollsOn, upTo } from "./wheel.ts";

/** So much of a thing at this share of it, the half rounded up: a trick that lays one symbol lays it twice, one that lays two lays two, one, one. */
export const worn = (n: number, share: number): number => (share >= 1 ? n * share : Math.round(n * share));

/** A card as it is, nothing off it and nothing more. */
export const WHOLE: Share = { n: 1, lasts: 1 };
const isWhole = (x: Share): boolean => x.n === 1 && x.lasts === 1;
/** What she has after the fight goes stale as ever: coin, health, a Fix, and the points a card gets for good. */
const outlasts = (act: ActKey): boolean => LASTS[act] !== undefined || act === "learns";
/** The share an act of a card goes by. */
export const shareFor = (act: ActKey, x: Share): number => (outlasts(act) ? x.lasts : x.n);

export function wornBar(bar: BarRead, share: number): Bar {
  const out = emptyBar();
  for (const k of KINDS) out[k] = worn(bar[k], share);
  return out;
}

/** What a play goes by: the card itself, or every card of its name. */
const keyOf = (es: EncSim, uid: CardUid): string => (lineTuning(es.game).stale.by === "card" ? String(uid) : (es.run.deck[uid]?.card ?? String(uid)));

/** How often she has played it in this line or this turn, whichever is more: a line goes on over turns, and a turn over a landing in the middle of it. */
function doneBefore(es: EncSim, s: LineState, uid: CardUid): number {
  const key = keyOf(es, uid);
  return Math.max(s.done?.line[key] ?? 0, s.done?.turn[key] ?? 0);
}

const shareAfter = (es: EncSim, uid: CardUid, before: number): number => {
  const { steps } = lineTuning(es.game).stale;
  return neverStale(es, uid) ? 1 : steps[Math.min(before, steps.length - 1)]!;
};

/** Whether a card says of itself that it never goes stale. */
export const neverStale = (es: EncSim, uid: CardUid): boolean => clausesOf(es, uid).some((c) => c.do.some((d) => d.act === "neverStale"));

/** How much of itself a card counts for if she plays it now. */
export function shareNext(es: EncSim, s: LineState, uid: CardUid): Share {
  const lasts = shareAfter(es, uid, doneBefore(es, s, uid));
  return { n: upTo(es, s, uid) ?? lasts, lasts };
}

/** How much of itself each card of her hand, and each a Scry has laid out, would count for now, by uid, where that is less than the whole; and which of those she did before this turn alone. */
export function wornNow(es: EncSim, s: LineState): HandShares & Pick<LineView, "wornBefore"> {
  const asks = es.enc.pending?.choice, laid = asks?.choice === "scryPlace" ? [...es.enc.piles.window, ...asks.revealed] : [];
  const shares = [...es.enc.piles.hand.map((h) => h.uid), ...laid].map((uid) => [uid, shareNext(es, s, uid)] as const);
  return {
    ...sharesSaid(shares.map(([uid, x]) => [uid, clausesOf(es, uid).some((c) => c.do.some((d) => outlasts(d.act))) ? x : { ...x, lasts: x.n }] as const)),
    wornBefore: shares.filter(([uid, x]) => x.n < 1 && (s.done?.turn[keyOf(es, uid)] ?? 0) === 0).map(([uid]) => String(uid)),
  };
}

/** What cards count for, by uid, as the view has it: each number only where it says something. */
export type HandShares = Pick<LineView, "worn" | "countsUp" | "outlasts">;
export function sharesSaid(shares: readonly (readonly [uid: number, share: Share])[]): HandShares {
  const by = (is: (x: Share) => boolean, n: (x: Share) => number): Readonly<Record<string, number>> => Object.fromEntries(shares.filter(([, x]) => is(x)).map(([uid, x]) => [String(uid), n(x)]));
  return { worn: by((x) => x.n < 1, (x) => x.n), countsUp: by((x) => x.n > 1, (x) => x.n), outlasts: by((x) => x.lasts !== x.n, (x) => x.lasts) };
}
/** And one card's out of it. */
export function shareSaid(v: Partial<HandShares>, uid: number): Share {
  const n = v.worn?.[uid] ?? v.countsUp?.[uid] ?? 1;
  return { n, lasts: v.outlasts?.[uid] ?? n };
}

/** How much of itself the card being played counts for. */
export const shareNow = (s: LineState, uid: CardUid): Share => (s.playing?.uid === (uid as number) ? s.playing : WHOLE);

/** A play begins, and is counted: how much of the card it is. */
export function playCounts(es: EncSim, s: LineState, uid: CardUid): Share {
  const share = shareNext(es, s, uid), round = rollsOn(es, s, uid);
  const key = keyOf(es, uid);
  const { line, turn } = s.done ?? NONE;
  s.done = { line: { ...line, [key]: (line[key] ?? 0) + 1 }, turn: { ...turn, [key]: (turn[key] ?? 0) + 1 } };
  s.playing = { uid: uid as number, ...share, ...(round === null ? {} : { round }) };
  return share;
}
const NONE: NonNullable<LineState["done"]> = { line: {}, turn: {} };

/** Her line has landed. */
export function staleLands(es: EncSim, s: LineState): void {
  if (s.done !== undefined && lineTuning(es.game).stale.fresh !== "fight") s.done = { ...s.done, line: {} };
}

/** Her turn starts: what she did on a line that rode on is still done, and with no line there is nothing it was done in. */
export function staleTurns(es: EncSim, s: LineState): void {
  delete s.playing;
  delete s.turnTricks;
  if (s.done === undefined) return;
  const { fresh } = lineTuning(es.game).stale;
  s.done = { line: fresh === "turn" || (fresh === "line" && s.cards.length === 0) ? {} : s.done.line, turn: {} };
}

/** How much of itself a trick in the line counts for: less than the whole for one done again, nothing for one that was hushed, heckled or refused, more than once under No Brakes. */
export const shareOf = (c: LineCard | null): Share => (c === null ? WHOLE : { n: c.share ?? 1, lasts: c.lasts ?? c.share ?? 1 });

/** Whether a card lies in the line for anything at all: one played past its last step is no trick of the line's. */
export const counts = (c: LineCard): boolean => c.share !== 0;
/** Whether it still does what cannot be halved (it stays as she lands, nothing leaves the bar while it is there). */
export const holdsOn = (c: LineCard): boolean => worn(1, shareOf(c).n) > 0;

/** What takes symbols off the bar is all or nothing: it does it while the card counts for anything, and then not at all. */
const TAKES: ReadonlySet<ActKey> = new Set(["clear", "shave"]);
/**
 * What is no more for counting more than once: a yes or a no whose number says something else (which kind of guard it is, how
 * long a hit is halved), and what multiplies a card's own points, which count that often already.
 */
const AS_PRINTED: ReadonlySet<ActKey> = new Set(["times", "halve", "crumple", "weakest", "plainAdds"]);
/** How much of an act a card does at this share of itself. */
export function wornAct(act: ActKey, n: number, x: Share): number {
  const share = shareFor(act, x);
  return (TAKES.has(act) && share > 0) || (AS_PRINTED.has(act) && share > 1) ? n : worn(n, share);
}

/** What a reader gives for each it counts, at this share: a whole number of points, or a part of what is said as a part ("half your Block"). */
export const wornStep = (n: number, share: number): number => (n > 1 ? worn(n, share) : n * share);

/**
 * An act that counts something, at this share, so that its words have no half in them and say what it gives: a stale
 * "5 Block for each grind" is 3 for each, and "a spin for each grind" is one for every two. What is said as a part of the
 * whole ("half your Block") keeps its fraction.
 */
export function wornDo(d: Do, x: Share, purse?: Clause["purse"]): Do {
  const share = shareFor(d.act, x);
  if (d.per === undefined) return { ...d, n: wornAct(d.act, d.n, x) };
  if (share === 1) return d;
  if (d.n > 1 || share > 1) return { ...d, n: wornAct(d.act, d.n, x) };
  const part = d.n < 1 || (d.every === undefined && (COUNTS[d.per].noun === true || (d.per === "spent" && purse === "block")));
  return part || share === 0 ? { ...d, n: d.n * share } : { ...d, every: (d.every ?? 1) * Math.round(1 / share) };
}

/**
 * A card's own operations at this share: its Block, the cards it draws, its energy, what it sets for next turn and what it says to the line.
 * One with nothing left does nothing and asks for nothing: it only lies in the line. Its points and its clauses are the line's to count
 * (`cardop.ts` `join`, `effects.ts` `fire`).
 */
export function wornOps(effect: Effect, share: number): Effect {
  if (share === 1) return effect;
  if (share === 0) return effect.filter((op) => op.op === "mech" && op.id === LINE && op.ev === "trick");
  return effect.flatMap((op): Op[] => {
    if (op.op === "block" && typeof op.amount === "number") return some({ ...op, amount: worn(op.amount, share) }, worn(op.amount, share));
    if ((op.op === "draw" || op.op === "gainEnergy" || op.op === "scry") && typeof op.n === "number") return some({ ...op, n: worn(op.n, share) }, worn(op.n, share));
    if (op.op === "delay") return op.effect.flatMap((o) => (o.op === "gainEnergy" && typeof o.n === "number" ? some({ ...op, effect: [{ ...o, n: worn(o.n, share) }] }, worn(o.n, share)) : [op]));
    if (op.op === "mech" && op.id === LINE && (CARD_ACTS as readonly string[]).includes(op.ev) && typeof op.n === "number") return some({ ...op, n: worn(op.n, share) }, worn(op.n, share));
    return [op];
  });
}
const some = (op: Op, n: number): Op[] => (n > 0 ? [op] : []);

/**
 * The same as a card of her hand says it: with the cards it draws and Snaps and the energy of all its times, and all the Block it brings, that of the place and of her
 * parts too; where it gives none by itself, that Block stands after what it puts on the bar.
 */
export function oftenOps(effect: Effect, share: number, often?: Often): Effect {
  const ops = wornOps(effect, share);
  if (often?.now === undefined) return ops;
  const { goes, now } = often, more = now.block, own = ops.findIndex((op) => op.op === "block" && typeof op.amount === "number");
  const said = ops.flatMap((op, i): Op[] => {
    if (op.op === "block" && typeof op.amount === "number") return some({ ...op, amount: op.amount * goes + (i === own ? more : 0) }, op.amount * goes + (i === own ? more : 0));
    if ((op.op === "draw" || op.op === "gainEnergy" || op.op === "exhaustFromHand") && typeof op.n === "number") return [{ ...op, n: op.n * goes }];
    return [op];
  });
  if (own >= 0 || more <= 0) return said;
  const after = said.findIndex((op) => op.op === "mech" && op.id === LINE && op.ev === "trick") + 1;
  return [...said.slice(0, after), { op: "block", amount: more }, ...said.slice(after)];
}

// ---- what it says ----------------------------------------------------------------------------------------------------------

/** A clause at this share, as it is said. */
function wornClause(c: Clause, share: Share): Clause[] {
  if (c.on === "held") return [c];
  const does = c.do.map((d) => wornDo(d, share, c.purse)).filter((d) => d.n > 0);
  return does.length === 0 ? [] : [{ ...c, do: does }];
}
/** What comes to twice as much where a card goes off twice, so that one number says both; anything else it says is said once. */
const ADDS_UP: ReadonlySet<ActKey> = new Set(["points", "block", "grip", "put", "lose", "draw", "energy", "coin", "heal", "drain", "strike", "nick", "spray", "mult", "add", "pebble", "later", "suits", "closingTimes", "handTimes", "wipe"]);
/**
 * A clause of a card that goes off more than once, with the numbers of all its times: what it does as it is played as often as it then did
 * something (`did`), and what it does later once for each time it lies in the line; coin and health not for the turns it waited. What is paid in one lump buys as much for each of it; and
 * "put a spin on the bar and add 5 to the line for each foe (2 now)" has all its times in the count, which is of the foes.
 */
function oftenClause(c: Clause, goes: number, did: number, waits: number): Clause {
  const n = c.on === "play" ? did : c.on === "held" || c.spend !== undefined ? 1 : goes;
  if (n <= 1 || (c.do.some((d) => d.act === "put" && d.per !== undefined) && c.do.filter((d) => d.per !== undefined).length > 1)) return c;
  return { ...c, ...(typeof c.spend === "number" ? { spend: c.spend * n } : {}), do: c.do.map((d) => (ADDS_UP.has(d.act) && d.per !== "spent" ? { ...d, n: d.n * (LASTS[d.act] === undefined ? n : Math.min(n, goes - waits)) } : d)) };
}
export const wornFx = (fx: ByTier<readonly Clause[]>, share: Share, often?: Often): ByTier<readonly Clause[]> => {
  const all = (of: readonly Clause[]): readonly Clause[] => of.flatMap((c, i) => wornClause(c, share).map((x) => (often === undefined ? x : oftenClause(x, often.goes, often.now?.did[i] ?? 0, often.waits ?? 0))));
  return [all(fx[0]), all(fx[1])];
};
/** How often a card of her hand goes off if she plays it now, and what that comes to. */
export type Often = Pick<Brings, "goes" | "waits" | "now">;

/** A card's line data at this share, but for its own points, which are counted with what her parts add to them (`data.ts` `lineHeld`). */
export function wornLine(d: CardLine, x: Share, often?: Often): CardLine {
  if (isWhole(x) && often?.now === undefined) return d;
  const share = x.n;
  const each = <T, U>(of: ByTier<T>, f: (x: T) => U): ByTier<U> => [f(of[0]), f(of[1])], put = often?.now?.put ?? null;
  return {
    ...d,
    symbols: each(d.symbols, (s) => (put !== null ? { ...put } : wornBar({ ...emptyBar(), ...s }, share))),
    ...(d.reader === undefined ? {} : { reader: { ...d.reader, per: each(d.reader.per, (n) => wornStep(n, share) * (often?.goes ?? 1)) } }),
    ...(d.fx === undefined ? {} : { fx: wornFx(d.fx, x, often) }),
  };
}

/** What a play comes to at this share: "half", "a quarter", "nothing". */
const comesTo = (share: number): string => (share === 0 ? "nothing" : shareWord(share));

/** The steps in words: "half, then a quarter, then nothing". */
export const stepsSaid = (t: LineTuning): string => t.stale.steps.slice(1).filter((x, i, all) => x !== all[i - 1]).map(comesTo).join(", then ");

/** What stands under the pointer over a trick that lies in the line and is stale. */
export const staleLine = (share: number): string => `Again in this line: it ${countsSaid(share)}`;
const countsSaid = (share: number): string => `counts ${share === 0 ? "for nothing" : comesTo(share)}.`;

/** 2026-12-23, the owner's own words: "Done it already this turn."; and of a card she did before this turn, in a line that has lain over it, "Done it already this line." */
export const AGAIN = { turn: "Done it already this turn.", line: "Done it already this line." } as const;
/** What stands under the pointer over a card of her hand that is stale; the page shows it by the card's own look and its smaller, paler number. */
/** The first time one of her hand is: that it is this very card, and not every one of its name. Regression (a stranger, 2027-01-01): "the same card again counts half" was met at a reward, and two Ollies had counted in full. */
export const againTold = (name: string, share: number, when: keyof typeof AGAIN): string => `You've played this very ${name} ${when === "turn" ? "this turn" : "in this line"} already. Again it ${countsSaid(share).slice(0, -1)}${share === 0 ? "" : ", and less each time after"}. Another ${name} counts in full.`;
export const againLine = (share: number, when: keyof typeof AGAIN): string => `${AGAIN[when]} It ${countsSaid(share)}`;
