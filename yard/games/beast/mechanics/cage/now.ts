// The number a count makes now, on a card's face (the cards round, 2026-12-22): which words of the cage's own count
// something and what each would give, all of it, were its card played now; a family's words are its own (ops/family.ts
// `Family.now`). A card's Fright is not counted here: the engine plays it (lands.ts). words.ts says the numbers on the
// face and hands them to the page for a narrow face's chips (`CageView.now`). Each reads the fight as its word starts
// (core `partsNow`), through the rules' kit, as its act reads it (rules.ts `applyCardEv`); test/cards.test.ts holds every
// card's number to what playing it gives.

import type { CardFace, CardNow, EncSim, EnemyUid, Op } from "../../../../packages/core/src/index.ts";
import { copyState, partsNow } from "../../../../packages/core/src/index.ts";
import type { CageCardEv, CageRun, CageState, PoolCardEv } from "../types.ts";
import { CAGE, key } from "../types.ts";
import { foeKnows, takenBy } from "./foes/index.ts";
import type { PointCtx, WordNow } from "./ops/family.ts";
import { acts, at, familyOf } from "./ops/index.ts";
import { aimedIn } from "./lands.ts";
import { pointOf } from "./point.ts";
import { beforeItsLoud } from "./ops/show.ts";
import { isSavedUp } from "./ops/volume.ts";
import { cagePush, loudOf, ownLoud, shareFloor } from "./rules.ts";

const pct = (x: number, n: number): number => Math.floor((x * n) / 100);

/** The Hype a card that spends it would count: all of it, half under Confetti Cannon, twice that under Second Camera (rules.ts `spendHype`). */
export const wouldSpend = ({ s, ctx }: Pick<PointCtx, "s" | "ctx">): number => {
  const spent = ctx.r.confetti ? Math.floor(s.hype / 2) : s.hype;
  return acts("hypeRead") ? at.hypeRead({ s, ctx }, spent) : spent;
};

/** What the push on the bars falls by where each thing in the cage keeps `keep` percent of its extra push. A trophy or a rule there takes its part off a push, so it is no sum of the extra push. */
function pushOff(keep: number, { s, port, ctx }: PointCtx): number {
  const then = copyState(s);
  for (const uid of then.inCage) then.panic[key(uid)] = shareFloor(then.panic[key(uid)] ?? 0, keep);
  return cagePush(s, port, ctx) - cagePush(then, port, ctx);
}

/** What each of the cage's own words that counts something would give now. */
const COUNTS: Partial<Readonly<Record<CageCardEv, (n: number, f: PointCtx) => number | null>>> = {
  cooldown: (n, f) => n * wouldSpend(f),
  doubleHype: (_n, { s }) => s.hype,
  double: (_n, { s }) => s.bars,
  blockByBars: (n, { s }) => Math.floor(s.bars / n),
  barsByPush: (n, { kit }) => pct(kit.cagePush(), n),
  drawByHeads: (n, { kit }) => n * kit.heads(),
  barsByClasses: (n, { kit }) => n * new Set(kit.inside().map((th) => th.cls)).size,
  // What a calm that leaves a share takes off. Regression (2026-12-27): Duck wears the push's own sign with a half, and in a cage pushing 7, 1 of it extra, 3 or 4 off was looked for.
  // Regression (a player, 2026-12-28): with The Architect it said 39 less push, and the push fell by 29.
  calm: (keep, f) => (keep === 0 || f.s.inCage.length === 0 ? null : pushOff(keep, f)),
  // What the calm before it on the face took off; none where the calm comes after the card's noise, or took none.
  barsByCalm: (n, { s }) => (s.calming === undefined ? null : shareFloor(s.calming.taken, n)),
  drawByCalm: (n, { s }) => (s.calming === undefined || n <= 0 ? null : Math.floor(s.calming.taken / n)),
};

/** The Loud it would land with: its own count's (Encore) where that is over the one printed, what it saved up (Hold It In), and all that lifts or hushes it; what a hush takes off it, and whether a Hold It In saves that up. */
function loudNow(n: number, { s, ctx, port }: PointCtx): { readonly n: number; readonly hushed: number; readonly saved: boolean } {
  const { loud, silent, hushed } = loudOf(beforeItsLoud(s), ctx, port.card(), ownLoud(s, n));
  return { n: silent ? 0 : Math.max(0, loud), hushed, saved: isSavedUp(s, ctx, port.card()) };
}

/** The words that say their own floor in one clause ("draw a card, and 1 more for each ..."), and what it is: their number is said only past it. */
const OWN_FLOOR: Partial<Readonly<Record<CageCardEv, (n: number) => number>>> = { drawByCells: () => 1 };

/** The words that put up bars, by a count or with none (Hard Hat asks a card for one of them). */
export const PUTS_BARS: ReadonlySet<string> = new Set(["bars", "double", "blockToBars", "barsByPush", "barsByClasses", "barsByCalm", "barsByHeads", "barsByUsed", "barsByPlays", "barsByDrew", "barsByDrawn", "barsByOut", "barsByCaught", "barsByCaughtAgain", "barsByClean"]);

/** The words that give Hype, and their floor: what a power adds to a card's Hype comes with the first of it (rules.ts `addHype`: Superfan's better face). */
const GIVES_HYPE: ReadonlySet<string> = new Set(["hype", "doubleHype", "hypeByNoise", "hypeByHeads", "hypeByLoose", "hypeByMarks", "trend"]);

/** The words that double what he has: what they count is what stands before it, and they say what stands after it. */
const DOUBLES: ReadonlySet<string> = new Set(["double", "doubleHype"]);

/** The words whose number is Fright of the card's own. */
export const FRIGHTENS: ReadonlySet<string> = new Set([
  "scare", "scareLoose", "scareByHype", "scareByPush", "scareByStatuses", "doubleFright", "rattle", "scareByNoise", "scareByStar",
  "scareByAims", "scareByLost", "scareByStars", "scareByBlow", "scareClass", "scareRun", "scareRunUp", "scareByLoose", "scareByGuests", "scareByShut",
  "scareByUsed", "scareLooseByUsed", "scareByTurns", "scareFirst", "scareByDrawn", "premiere", "mosh", "scareByCreep",
]);

/** What a word that gives `n` gives with what is down: a card's bars (Deluxe Cage, Duct Tape), all but those a doubling adds (rules.ts `double`), and a card's first Hype (Superfan). */
function putBy(op: Op | undefined, n: number, p: PointCtx | null): number {
  if (p === null || n <= 0 || op?.op !== "mech") return n;
  const q = { s: p.s, ctx: p.ctx, card: p.port.card() };
  if (PUTS_BARS.has(op.ev) && op.ev !== "double" && acts("barsPut")) return at.barsPut(q, n);
  return GIVES_HYPE.has(op.ev) && acts("hypeGiven") ? at.hypeGiven(q, n) : n;
}

const stateOf = (es: EncSim): CageState | null => (es.enc.mech?.[CAGE] as unknown as CageState | null | undefined) ?? null;

/** A clause of a card's face: its last operation by its place on the face, and the floor's before it where one clause says both. */
export type ClauseAt = { readonly op: number; readonly floor: number | null };
/** The number a clause makes now: the operation that counts, the floor's said with it, and the whole both would give; `was`, for one that stands in the place of the number printed: that number, with no trophy held; `hushed`, for a Loud: what a hush takes off it, as its horn would say it with none; `over`: the aim goes over whom it is reckoned for (SCP-4723), and whether what still lands is its noise alone; `to`, for a doubling: what he then has. */
export type AmountNow = ClauseAt & { readonly n: number; readonly to?: number; readonly was?: number; readonly hushed?: number; readonly saved?: true; readonly over?: "noise" | "lost" };

/** What a floor gives by itself: a cage word's number, or core's Block. */
const floorOf = (op: Op | undefined): number => (op === undefined ? 0 : op.op === "block" && typeof op.amount === "number" ? op.amount : op.op === "mech" && typeof op.n === "number" ? op.n : 0);

/** What a card's Fright comes to on the thing it is played on, or the only one there is, where that has seen the card before: half (cage/foes `knows`). */
function halfOf({ run, fight, inHand }: CardNow, on: EnemyUid | null): (fright: number) => number {
  const s = fight === null ? null : stateOf(fight), card = inHand === null ? undefined : run.deck[inHand]?.card;
  const uid = on ?? (fight?.enc.enemies.length === 1 ? fight.enc.enemies[0]!.uid : null);
  return s === null || card === undefined || uid === null || !foeKnows(s, uid, card) ? (n) => n : (n) => takenBy(s, uid, { kind: card }, n);
}

/**
 * Reads each clause of a face for the number its count makes now, the card read in `now` and played on `on` where a thing
 * is named (lands.ts `aimedIn`, with none named): null where it counts nothing known now, or adds nothing to the floor
 * printed. Bars and Hype with no count are read too, for what lifts them as they are given.
 */
export function countsNow(face: CardFace, now: CardNow, on: EnemyUid | null = null): (c: ClauseAt) => AmountNow | null {
  const { run, fight, inHand } = now;
  let play: { readonly at: (part: number) => EncSim; readonly aim: EnemyUid | null } | null = null;
  const here = fight === null ? [] : (stateOf(fight)?.cells ?? []);
  const cells = [...((run.mech?.[CAGE] as unknown as CageRun | undefined)?.cells ?? []), ...here];
  const simAt = (op: number): EncSim | null => {
    if (fight === null || inHand === null) return null;
    if (play === null) {
      const { es, aim } = aimedIn(fight, inHand, on);
      play = { at: partsNow(es, inHand, aim), aim };
    }
    return play.at(op);
  };
  const fightAt = (op: number): PointCtx | null => {
    const es = simAt(op), s = es === null ? null : stateOf(es);
    return s === null ? null : pointOf(es!, s, inHand);
  };
  return ({ op: i, floor }) => {
    const op = face.effect[i];
    if (op === undefined || op.op !== "mech" || op.id !== CAGE || typeof op.n !== "number") return null;
    if (floor === null && (op.ev === "bars" || op.ev === "hype")) return { op: i, floor, n: putBy(op, op.n, fightAt(i)) };
    if (op.ev === "loud") {
      const f = fightAt(i);
      if (f === null) return null;
      const { n, hushed, saved } = loudNow(op.n, f);
      return { op: i, floor, n: halfOf(now, on)(n), ...(hushed > 0 ? { hushed, ...(saved ? { saved: true as const } : {}) } : {}) };
    }
    const own = COUNTS[op.ev as CageCardEv];
    const family = familyOf(op.ev)?.now;
    if (own === undefined && family === undefined) return null;
    const f = fightAt(i);
    const p: WordNow = { run, cells, shut: here.length, fight: f, aim: f?.port.things().find((th) => th.uid === (play?.aim as number | null | undefined)) ?? null };
    const got = own === undefined ? family!(op.ev as PoolCardEv, op.n, p) : p.fight === null ? null : own(op.n, p.fight);
    if (got === null || (floor !== null && got === 0) || got === OWN_FLOOR[op.ev as CageCardEv]?.(op.n)) return null;
    const n = putBy(op, got, p.fight) + (floor === null ? 0 : putBy(face.effect[floor], floorOf(face.effect[floor]), fightAt(floor)));
    return { op: i, floor, n, ...(DOUBLES.has(op.ev) && got > 0 ? { to: got + n } : {}) };
  };
}
