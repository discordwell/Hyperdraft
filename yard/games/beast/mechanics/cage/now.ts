// The number a count makes now, on a card's face (the cards round, 2026-12-22): which words of the cage's own count
// something and what each would give, all of it, were its card played now; a family's words are its own (ops/family.ts
// `Family.now`). words.ts says the number at the end of the clause ("(18 now)") and hands it to the page for a narrow
// face's chip (`CageView.now`). Each reads the fight as its word starts (core `partsNow`), through the rules' kit, as its
// act reads it (rules.ts `applyCardEv`); test/now.test.ts holds every card's number to what playing it gives.

import type { CardFace, CardNow, EncSim, Op } from "../../../../packages/core/src/index.ts";
import { partsInHand, partsNow } from "../../../../packages/core/src/index.ts";
import type { CageCardEv, CageRun, CageState, PoolCardEv } from "../types.ts";
import { CAGE } from "../types.ts";
import { foeKnows, takenBy } from "./foes/index.ts";
import type { PointCtx, WordNow } from "./ops/family.ts";
import { acts, at, familyOf } from "./ops/index.ts";
import { pointOf } from "./point.ts";
import { beforeItsLoud } from "./ops/show.ts";
import { loudOf, panicIn, shareFloor } from "./rules.ts";

const pct = (x: number, n: number): number => Math.floor((x * n) / 100);

/** The Hype a card that spends it would count: all of it, half under Confetti Cannon, twice that under Second Camera (rules.ts `spendHype`). */
export const wouldSpend = ({ s, ctx }: Pick<PointCtx, "s" | "ctx">): number => {
  const spent = ctx.r.confetti ? Math.floor(s.hype / 2) : s.hype;
  return acts("hypeRead") ? at.hypeRead({ s, ctx }, spent) : spent;
};

/** What each of the cage's own words that counts something would give now; a word whose count is on its target is not here. */
const COUNTS: Partial<Readonly<Record<CageCardEv, (n: number, f: PointCtx) => number | null>>> = {
  scareByHype: (n, { kit }) => n * kit.hype(),
  barsByHype: (n, { kit }) => n * kit.hype(),
  drawByHype: (n, { kit }) => (n > 0 ? Math.floor(kit.hype() / n) : 0),
  reveal: (n, f) => n * wouldSpend(f),
  cooldown: (n, f) => n * wouldSpend(f),
  doubleHype: (_n, { s }) => s.hype,
  hypeByPanic: (n, { s }) => pct(panicIn(s), n),
  scareByNoise: (n, { s }) => n * s.noise,
  barsByNoise: (n, { s }) => n * s.noise,
  double: (_n, { s }) => s.bars,
  rattle: (n, { s }) => pct(s.bars, n),
  blockByBars: (n, { s }) => Math.floor(s.bars / n),
  scareByPush: (n, { kit }) => Math.ceil((kit.cagePush() * n) / 100),
  barsByPush: (n, { kit }) => pct(kit.cagePush(), n),
  drawByHeads: (n, { kit }) => n * kit.heads(),
  barsByClasses: (n, { kit }) => n * new Set(kit.inside().map((th) => th.cls)).size,
  // What the calm before it on the face took off; none where the calm comes after the card's noise, or took none.
  barsByCalm: (n, { s }) => (s.calming === undefined ? null : shareFloor(s.calming.taken, n)),
  drawByCalm: (n, { s }) => (s.calming === undefined || n <= 0 ? null : Math.floor(s.calming.taken / n)),
  // The Loud it would land with: its own count's (Encore) where that is over the one printed, and all that lifts or hushes it.
  loud: (n, { s, ctx, port }) => {
    const { loud, silent } = loudOf(beforeItsLoud(s), ctx, port.card(), Math.max(n, s.loudAs ?? 0));
    return silent ? 0 : Math.max(0, loud);
  },
};

/** The words that say their own floor in one clause ("draw a card, and 1 more for each ..."), and what it is: their number is said only past it. */
const OWN_FLOOR: Partial<Readonly<Record<CageCardEv, (n: number) => number>>> = { drawByCells: () => 1 };

/** The words that put up bars by a count, and their floor: a card's bars are lifted as they stand (rules.ts `addBars`: Deluxe Cage). */
export const PUTS_BARS: ReadonlySet<string> = new Set(["bars", "barsByHype", "barsByNoise", "double", "barsByPush", "barsByClasses", "barsByCalm", "barsByHeads", "barsByUsed", "barsByPlays", "barsByDrew", "barsByDrawn", "barsByOut", "barsByCaught", "barsByCaughtAgain", "barsByClean"]);

/** The words that give Hype, and their floor: what a power adds to a card's Hype comes with the first of it (rules.ts `addHype`: Superfan's better face). */
const GIVES_HYPE: ReadonlySet<string> = new Set(["hype", "doubleHype", "hypeByPanic", "hypeByNoise", "hypeByUsed", "hypeByHeads", "hypeByLoose"]);

/** The words whose number is Fright of the card's own. */
export const FRIGHTENS: ReadonlySet<string> = new Set([
  "scare", "scareLoose", "scareByHype", "scareByPush", "scareByStatuses", "doubleFright", "reveal", "rattle", "scareByNoise", "scareByStar",
  "scareByAims", "scareByLost", "scareByStars", "scareByHeads", "scareClass", "scareRun", "scareRunUp", "scareByLoose", "scareByGuests", "scareByShut",
  "scareByUsed", "scareLooseByUsed", "scareByTurns", "scareFirst", "scareByDrawn", "premiere", "mosh", "aimByNoise", "scareByCreep",
]);

/** What a word that gives `n` gives with what is down: a card's bars (Deluxe Cage), a card's first Hype (Superfan). */
function putBy(op: Op | undefined, n: number, p: PointCtx | null): number {
  if (p === null || n <= 0 || op?.op !== "mech") return n;
  const q = { s: p.s, ctx: p.ctx, card: p.port.card() };
  if (PUTS_BARS.has(op.ev) && acts("barsPut")) return at.barsPut(q, n);
  return GIVES_HYPE.has(op.ev) && acts("hypeGiven") ? at.hypeGiven(q, n) : n;
}

const stateOf = (es: EncSim): CageState | null => (es.enc.mech?.[CAGE] as unknown as CageState | null | undefined) ?? null;

/** A clause of a card's face: its last operation by its place on the face, and the floor's before it where one clause says both. */
export type ClauseAt = { readonly op: number; readonly floor: number | null };
/** The number a clause's count makes now: the operation that counts, the floor's said with it, and the whole both would give. */
export type AmountNow = ClauseAt & { readonly n: number };

/** What a floor gives by itself: a cage word's number, or core's Block. */
const floorOf = (op: Op | undefined): number => (op === undefined ? 0 : op.op === "block" && typeof op.amount === "number" ? op.amount : op.op === "mech" && typeof op.n === "number" ? op.n : 0);

/**
 * A card the only thing on the board has seen before (cage/foes `knows`), so that all its Fright counts half there: what a
 * word of its gives that thing, the card played on it on a copy (the floor's said with it), and what its Loud comes to.
 * Null for any other card, and where there is more than one thing, since they need not have seen the same.
 */
function seenBefore({ run, fight, inHand }: CardNow): { readonly lands: (c: ClauseAt) => number; readonly half: (n: number) => number } | null {
  const s = fight === null ? null : stateOf(fight), card = inHand === null ? undefined : run.deck[inHand];
  if (fight === null || s === null || card === undefined || fight.enc.enemies.length !== 1) return null;
  const { uid } = fight.enc.enemies[0]!;
  if (!foeKnows(s, uid, card.card)) return null;
  const parts = partsInHand(fight, inHand!);
  const given = (op: number): number => {
    const es = parts(op).combat?.es;
    return es === undefined ? 0 : (stateOf(es)?.whole?.given[`${uid}`] ?? 0);
  };
  return { lands: ({ op, floor }) => given(op + 1) - given(floor ?? op), half: (n) => takenBy(s, uid, { kind: card.card }, n) };
}

/** Reads each clause of a face for the number its count makes now, the card read in `now`: null where it counts nothing known now, or adds nothing to the floor printed. */
export function amountsNow(face: CardFace, now: CardNow): (c: ClauseAt) => AmountNow | null {
  const { run, fight, inHand } = now;
  const parts = fight === null || inHand === null ? null : partsNow(fight, inHand);
  const here = fight === null ? [] : (stateOf(fight)?.cells ?? []);
  const cells = [...((run.mech?.[CAGE] as unknown as CageRun | undefined)?.cells ?? []), ...here];
  const fightAt = (op: number): PointCtx | null => {
    const es = parts?.(op);
    const s = es === undefined ? null : stateOf(es);
    if (es === undefined || s === null) return null;
    return pointOf(es, s, inHand);
  };
  const seen = seenBefore(now);
  return ({ op: i, floor }) => {
    const op = face.effect[i];
    if (op === undefined || op.op !== "mech" || op.id !== CAGE || typeof op.n !== "number") return null;
    const halved = seen !== null && (op.ev === "loud" || FRIGHTENS.has(op.ev)) ? seen : null;
    const lands = halved === null || op.ev === "loud" ? 0 : halved.lands({ op: i, floor });
    if (lands > 0) return { op: i, floor, n: lands };
    const own = COUNTS[op.ev as CageCardEv];
    const family = familyOf(op.ev)?.now;
    if (own === undefined && family === undefined) return null;
    const p: WordNow = { run, cells, shut: here.length, fight: fightAt(i) };
    const got = own === undefined ? family!(op.ev as PoolCardEv, op.n, p) : p.fight === null ? null : own(op.n, p.fight);
    if (got === null || (floor !== null && got === 0 && halved === null) || got === OWN_FLOOR[op.ev as CageCardEv]?.(op.n)) return null;
    // One that waits for a choice (Bargain Bin) says what it gives with none made.
    const half = halved?.half ?? ((n: number): number => n);
    return { op: i, floor, n: half(putBy(op, got, p.fight)) + (floor === null ? 0 : half(putBy(face.effect[floor], floorOf(face.effect[floor]), fightAt(floor)))) };
  };
}
