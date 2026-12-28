// What a card's two sides do now: its Couple side at the tier its carriage works at, and, for one that does what the one
// ahead of it does, that one's side as well; and after them the rules of the rider's carriage it stands on (whose.ts). Every
// reader of a carriage's acts, of what it hears and of what it holds comes here, so a tuned carriage, a Copycow, a Cinder
// among Dead Ringers and a card on Nell's are one thing to all of them.

import type { Act, CardData, Hears, HoldOf, StandingName, TrainCtx } from "../types.ts";
import { at, hearsOf } from "../types.ts";
import { BOXCAR } from "../../content/keys.ts";
import { carAt, carriages, coupledFlatcars, coupledInOrder, flatcarOf } from "./who.ts";
import type { Sits } from "./view.ts";
import { withPlace } from "./whose.ts";

/** A card's tier as its data indexes it. */
export const tierOf = (tier: number): 0 | 1 => (tier > 0 ? 1 : 0);

/** Whether a card is an empty boxcar (content/keys.ts `BOXCAR`). */
export const isBoxcar = (ctx: TrainCtx, card: number): boolean => ctx.port.card(card).key === BOXCAR;

/** A card's train data and its printed tier, or null for a Cinder, a card that carries none and one that stands as a dead carriage (language.ts `stand`). */
export function dataOfCard(ctx: TrainCtx, card: number): { readonly data: CardData; readonly tier: 0 | 1 } | null {
  const c = ctx.port.card(card);
  if (c.cinder || ctx.s.dead?.includes(card) === true) return null;
  const data = ctx.data(c.key);
  return data === null ? null : { data, tier: tierOf(c.tier) };
}

const NOTHING: readonly Act[] = [];

const isMirror = (a: Act): a is HoldOf<"mirror"> => a.do === "while" && a.what === "mirror";
/** How many times a side does what the one ahead of it does. */
const mirrors = (side: readonly Act[]): number => side.reduce((n, a) => n + (isMirror(a) ? a.n : 0), 0);

/**
 * What has dead carriages work now (language.ts `deadMirror`): what stands coupled says it at its printed side, a card played or
 * a fitting as long as it holds; one that says `better` counts for all. Null where nothing does. It is read here, off the
 * cards themselves, and never by what holds (holds.ts), which asks each carriage for its side.
 */
export function deadMirror(ctx: TrainCtx): { readonly better: boolean } | null {
  if (!ctx.port.uses("deadMirror")) return null;
  const { s } = ctx;
  const says = [
    ...Object.values(s.cars).flatMap((card) => {
      const c = s.blind?.includes(card) === true ? null : dataOfCard(ctx, card);
      return c === null ? NOTHING : c.data.coupled[c.tier];
    }),
    ...s.lasting.map((l) => l.rule),
    ...ctx.port.bolted().flatMap((b) => b.rules),
  ].filter((a): a is HoldOf<"deadMirror"> => a.do === "while" && a.what === "deadMirror");
  return says.length === 0 ? null : { better: says.some((a) => a.better === true) };
}

/** A card's Couple side at the tier `tierAt` gives it, and for each `mirror` of it the side of the carriage ahead, read the same way. A dead carriage has the side of the one ahead where something has it work (`deadMirror`), else null. */
function sideAt(ctx: TrainCtx, card: number, tierAt: (card: number, printed: 0 | 1) => 0 | 1): readonly Act[] | null {
  const c = dataOfCard(ctx, card);
  if (c === null) {
    const works = deadMirror(ctx);
    const ahead = works === null ? null : cardAhead(ctx, card);
    return ahead === null ? null : sideAt(ctx, ahead, works!.better ? (uid, printed) => (uid === ahead ? 1 : tierAt(uid, printed)) : tierAt);
  }
  if (ctx.s.blind?.includes(card) === true) return NOTHING;
  const own = c.data.coupled[tierAt(card, c.tier)];
  const times = ctx.port.uses("mirror") ? mirrors(own) : 0;
  if (times === 0) return own;
  const ahead = cardAhead(ctx, card);
  const theirs = ahead === null ? NOTHING : (sideAt(ctx, ahead, tierAt) ?? NOTHING);
  return [...own.filter((a) => !isMirror(a)), ...Array.from({ length: times }, () => theirs).flat()];
}

/** The card on the carriage ahead of a card's, or null. */
function cardAhead(ctx: TrainCtx, card: number): number | null {
  const f = carAt(ctx, "ahead", flatcarOf(ctx, card));
  return f === null ? null : ctx.s.cars[at(f)]!;
}

const asPrinted = (_card: number, printed: 0 | 1): 0 | 1 => printed;

/**
 * The tier a card's carriage works at: its own, or upgraded where a card played has tuned it for the fight or something
 * that `tuned`s names it. Each Tune-Up reads its own reach at its own printed side, so two of them never argue about each
 * other; a Copycow behind one reaches from its own place as the one it copies does. A shared herd is read so too: which
 * tier a carriage works at can turn on where the cows count, and never the other way about.
 */
function worksAt(ctx: TrainCtx, card: number, printed: 0 | 1): 0 | 1 {
  if (printed === 1 || ctx.s.fight.tuned.includes(card)) return 1;
  if (!ctx.port.uses("tuned")) return 0;
  const mine = flatcarOf(ctx, card);
  if (mine === null) return 0;
  const coupled = coupledFlatcars(ctx).map((flatcar) => {
    const card = ctx.s.cars[at(flatcar)]!;
    return { flatcar, card, acts: sideAt(ctx, card, asPrinted) ?? NOTHING };
  });
  const says = (acts: readonly Act[], what: StandingName): boolean => acts.some((a) => a.do === "while" && a.what === what);
  const all = [...coupled, ...ctx.port.bolted().map((b) => ({ flatcar: null, card: null, acts: b.rules }))];
  const sharedHerd = ctx.port.uses("sharedHerd") && (all.some((x) => says(x.acts, "sharedHerd")) || ctx.s.lasting.some((l) => says([l.rule], "sharedHerd")));
  return all.some(({ acts, flatcar, card }) => acts.some((a) => a.do === "while" && a.what === "tuned" && carriages(ctx, a.who, { flatcar, card, sharedHerd }).includes(mine))) ? 1 : 0;
}

/**
 * The cards laid this turn that what the run carries upgrades as they come to stand (Clinker's Cap: the first two of a fight),
 * so that the page says it of them before they couple. Regression (a player, 27 December 2026): the hammer laid under the Cap was
 * named and read as it was printed until the next turn.
 */
export function tunedAsTheyStand(ctx: TrainCtx): readonly number[] {
  const { s } = ctx;
  if (s.laid.length === 0 || !ctx.port.uses("stands")) return [];
  const stood = s.fight.count["stands"] ?? 0;
  const first = Math.max(0, ...ctx.port.bolted().flatMap((b) => b.rules.map((a) => (a.do === "on" && hearsOf(a).includes("stands") && a.inFight === true && a.then.some((x) => x.do === "tune" && x.who === "heard") ? (a.first ?? 0) : 0))));
  return coupledInOrder(ctx).filter((card) => s.laid.some((l) => l.card === card)).slice(0, Math.max(0, first - stood)).filter((card) => dataOfCard(ctx, card)?.tier === 0);
}

/** The tier a coupled card's carriage works at now; a dead one's own is no tier's, and nothing reads it. */
export const worksAtNow = (ctx: TrainCtx, card: number): 0 | 1 => worksAt(ctx, card, dataOfCard(ctx, card)?.tier ?? 0);

/** What a coupled card itself has its carriage do, whatever place it stands on; else as `sideOf`. */
export const cardSideOf = (ctx: TrainCtx, card: number): readonly Act[] | null => sideAt(ctx, card, (uid, printed) => worksAt(ctx, uid, printed));

/**
 * What a card's carriage does each time it activates, hears and holds, in order; null for a dead carriage that nothing has work, on
 * a rider's place too. A card coupled off the draw pile, or drawn first, in a reading of the turn ahead does nothing (types.ts `blind`): nobody knows which it will be.
 */
export function sideOf(ctx: TrainCtx, card: number): readonly Act[] | null {
  const side = cardSideOf(ctx, card);
  const { whose, blind } = ctx.s;
  if (side === null || whose === undefined || blind?.includes(card) === true) return side;
  const flatcar = flatcarOf(ctx, card);
  return flatcar === null ? side : withPlace(side, whose[at(flatcar)]);
}

/** What is heard only in the pass a turn starts with, which is the one Drag holds. */
export const IN_THE_PASS: ReadonlySet<Hears> = new Set(["turnStart", "pass"]);

/**
 * Whether an act of a carriage that sits out goes on all the same (language.ts "What holds", "A listener"): `on`, as if it did
 * not sit out; `outside`, but for the pass it sits out; or null, it stops. What activating it does stops. What it holds goes on,
 * and so does what it does as it is destroyed. The rest of what it hears a foe aboard keeps from it, Drag in the pass alone, and
 * being told to miss one turn of its own not at all.
 */
export function goesOn(a: Act, sits: Sits): "on" | "outside" | null {
  if (a.do === "while") return isMirror(a) ? null : "on";
  if (a.do !== "on") return null;
  const hears = hearsOf(a);
  if (sits === "rest" || (a.who === "self" && hears.every((h) => h === "lost"))) return "on";
  return sits === "boarder" || hears.every((h) => IN_THE_PASS.has(h)) ? null : "outside";
}

/** Whose Couple side a carriage does now, at which tier and how many times: its own, or, for one that does what the one ahead of it does, that one's (or the one's that that one copies). */
export type Works = { readonly of: number; readonly tier: 0 | 1; readonly times: number };

/** `Works` of a card's carriage; null for a dead one that nothing has work, and for one with nothing ahead of it to copy. `better`: read as if it were upgraded. */
export function worksAs(ctx: TrainCtx, card: number, better = false): Works | null {
  const c = dataOfCard(ctx, card);
  if (c === null) {
    const works = deadMirror(ctx);
    const ahead = works === null ? null : cardAhead(ctx, card);
    return ahead === null ? null : worksAs(ctx, ahead, works!.better);
  }
  const tier = better ? 1 : worksAt(ctx, card, c.tier);
  const times = mirrors(c.data.coupled[tier]);
  if (times === 0) return { of: card, tier, times: 1 };
  const ahead = cardAhead(ctx, card);
  const theirs = ahead === null ? null : worksAs(ctx, ahead);
  return theirs === null ? null : { ...theirs, times: theirs.times * times };
}
