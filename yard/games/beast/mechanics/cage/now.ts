// The number a count makes now, on a card's face (the cards round, 2026-12-22): which words of the cage's own count
// something and what each would give, all of it, were its card played now; a family's words are its own (ops/family.ts
// `Family.now`). words.ts says the number at the end of the clause ("(18 now)") and hands it to the page for a narrow
// face's chip (`CageView.now`). Each reads the fight as its word starts (core `partsNow`), through the rules' kit, as its
// act reads it (rules.ts `applyCardEv`); test/now.test.ts holds every card's number to what playing it gives.

import type { CardFace, CardNow, EncSim, Op } from "../../../../packages/core/src/index.ts";
import { partsNow } from "../../../../packages/core/src/index.ts";
import type { CageCardEv, CageRun, CageState, PoolCardEv, RuleCtx } from "../types.ts";
import { CAGE, key } from "../types.ts";
import { trophiesOf } from "./data.ts";
import type { PointCtx, WordNow } from "./ops/family.ts";
import { acts, at, familyOf } from "./ops/index.ts";
import { cagePort } from "./port.ts";
import { kitOf, shareFloor } from "./rules.ts";
import { cageTuning } from "./tuning.ts";

const pct = (x: number, n: number): number => Math.floor((x * n) / 100);

/** The panic in the cage, added: what a calm that keeps none takes off. */
export const panicIn = (s: CageState): number => s.inCage.reduce((sum, uid) => sum + (s.panic[key(uid)] ?? 0), 0);

/** The Hype a card that spends it would spend: all of it, half under Confetti Cannon (rules.ts `spendHype`). */
export const wouldSpend = ({ s, ctx }: Pick<PointCtx, "s" | "ctx">): number => (ctx.r.confetti ? Math.floor(s.hype / 2) : s.hype);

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
  behind: (n, { s }) => pct(s.bars, n),
  scareByPush: (n, { kit }) => Math.ceil((kit.cagePush() * n) / 100),
  barsByPush: (n, { kit }) => pct(kit.cagePush(), n),
  drawByHeads: (n, { kit }) => n * kit.heads(),
  barsByClasses: (n, { kit }) => n * new Set(kit.caged().map((th) => th.cls)).size,
  drawByDrawn: (n, { s }) => n + s.drawn,
  // What the calm before it on the face took off; none where the calm comes after the card's noise, or took none.
  barsByCalm: (n, { s }) => (s.calming === undefined ? null : shareFloor(s.calming.taken, n)),
  drawByCalm: (n, { s }) => (s.calming === undefined || n <= 0 ? null : Math.floor(s.calming.taken / n)),
  // The Loud its own count makes (Encore), where that is over the one printed.
  loud: (n, { s }) => (s.loudAs !== undefined && s.loudAs > n ? s.loudAs : null),
};

/** The words that say their own floor in one clause ("draw a card, and 1 more for each ..."), and what it is: their number is said only past it. */
const OWN_FLOOR: Partial<Readonly<Record<CageCardEv, (n: number) => number>>> = { drawByDrawn: (n) => n, drawByCells: () => 1 };

/** The words that put up bars by a count, and their floor: a card's bars are lifted as they stand (rules.ts `addBars`: Deluxe Cage). */
const PUTS_BARS: ReadonlySet<string> = new Set(["bars", "barsByHype", "barsByNoise", "double", "barsByPush", "barsByClasses", "barsByCalm", "barsByHeads", "barsByUsed", "barsByDrew", "barsByCaught"]);

/** The words that give Hype, and their floor: what a power adds to a card's Hype comes with the first of it (rules.ts `addHype`: Superfan's better face). */
const GIVES_HYPE: ReadonlySet<string> = new Set(["hype", "doubleHype", "hypeByPanic", "hypeByNoise", "hypeByUsed", "hypeByHeads", "hypeByLoose", "hypeByCamera", "hypeByPush"]);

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

/** Reads each clause of a face for the number its count makes now, the card read in `now`: null where it counts nothing known now, or adds nothing to the floor printed. */
export function amountsNow(face: CardFace, now: CardNow): (c: ClauseAt) => AmountNow | null {
  const { run, fight, inHand } = now;
  const parts = fight === null || inHand === null ? null : partsNow(fight, inHand);
  const cells = [...((run.mech?.[CAGE] as unknown as CageRun | undefined)?.cells ?? []), ...(fight === null ? [] : (stateOf(fight)?.cells ?? []))];
  const fightAt = (op: number): PointCtx | null => {
    const es = parts?.(op);
    const s = es === undefined ? null : stateOf(es);
    if (es === undefined || s === null) return null;
    const port = cagePort(es, inHand);
    const ctx: RuleCtx = { t: cageTuning(es.game), r: trophiesOf(es) };
    return { s, port, ctx, kit: kitOf(s, port, ctx) };
  };
  return ({ op: i, floor }) => {
    const op = face.effect[i];
    if (op === undefined || op.op !== "mech" || op.id !== CAGE || typeof op.n !== "number") return null;
    const own = COUNTS[op.ev as CageCardEv];
    const family = familyOf(op.ev)?.now;
    if (own === undefined && family === undefined) return null;
    const p: WordNow = { run, cells, fight: fightAt(i) };
    const got = own === undefined ? family!(op.ev as PoolCardEv, op.n, p) : p.fight === null ? null : own(op.n, p.fight);
    if (got === null || (floor !== null && got === 0) || got === OWN_FLOOR[op.ev as CageCardEv]?.(op.n)) return null;
    return { op: i, floor, n: putBy(op, got, p.fight) + (floor === null ? 0 : putBy(face.effect[floor], floorOf(face.effect[floor]), fightAt(floor))) };
  };
}
