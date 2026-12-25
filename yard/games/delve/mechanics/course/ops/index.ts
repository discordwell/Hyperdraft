// The pool's op registry (A3 r1, the contract seat, 2026-12-12): every pool op (types.ts `PoolOp`) with its family's
// handler, and the one place the Work, the parser, the words, the leaf and the measure dispatch a pool op. `tsc` holds it
// whole: an op with no handler, or a handler for no op, does not compile. The contract's, and no part writes it.

import type { EncSim } from "../../../../../packages/core/src/index.ts";
import type { Built, CourseCardData, FoeRef, OpName, PoolOp, PoolPort, StatusWord, Tier, TodayOp } from "../../types.ts";
import type { ScaleWord } from "../scales.ts";
import { idleAt } from "../tiers.ts";
import type { Reading } from "../value.ts";
import type { Say } from "../words.ts";
import { COUNT_OPS } from "./counts.ts";
import { DIG_OPS } from "./dig.ts";
import { EDGE_OPS } from "./edges.ts";
import type { FieldTest, FireCtx, Hit, HitCtx, OpHandler, Part, PoolOpName, StandCtx } from "./family.ts";
import { LIGHT_OPS, lightPort } from "./lights.ts";
import { NOISE_OPS, noisePort } from "./noise.ts";
import { ROW_OPS, rowPort } from "./row.ts";
import { STATUS_OPS, statusPort } from "./status.ts";
import { STONE_OPS } from "./stones.ts";
import { WALL_OPS } from "./walls.ts";
import { BLOCK_OPS } from "./blocks.ts";

/** The families, by the name the client's files and the contract's tests use. */
export const FAMILIES = {
  counts: COUNT_OPS,
  status: STATUS_OPS,
  stones: STONE_OPS,
  edges: EDGE_OPS,
  walls: WALL_OPS,
  lights: LIGHT_OPS,
  dig: DIG_OPS,
  row: ROW_OPS,
  noise: NOISE_OPS,
  blocks: BLOCK_OPS,
} as const;
export type FamilyName = keyof typeof FAMILIES;

/** Every pool op's handler. */
export const OPS: { readonly [K in PoolOpName]: OpHandler<K> } = { ...COUNT_OPS, ...STATUS_OPS, ...STONE_OPS, ...EDGE_OPS, ...WALL_OPS, ...LIGHT_OPS, ...DIG_OPS, ...ROW_OPS, ...NOISE_OPS, ...BLOCK_OPS };

/** Each pool op's family. A test holds that no op is in two. */
export const FAMILY_OF: Readonly<Record<PoolOpName, FamilyName>> = Object.fromEntries(
  (Object.entries(FAMILIES) as [FamilyName, Readonly<Record<string, unknown>>][]).flatMap(([f, ops]) => Object.keys(ops).map((op) => [op, f])),
) as Record<PoolOpName, FamilyName>;

/** The ops the course fired before the pool, which work.ts, words.ts and value.ts read themselves (P-roads). */
export const TODAY_OPS: readonly TodayOp["op"][] = ["hit", "hitStanding", "hitPer", "guard", "tier", "twice", "widen", "muffle", "topple", "stone", "light", "edgeTier", "foldMend", "loose", "oreHits"];

/** Whether an op is one of the pool's. */
export const isPoolOp = (op: { readonly op: OpName }): op is PoolOp => Object.hasOwn(OPS, op.op);

/** The handler of a pool op, widened to take any pool op: the one cast of the registry. */
const handler = (op: PoolOp): OpHandler<PoolOpName> => OPS[op.op] as unknown as OpHandler<PoolOpName>;

/** The part that builds a pool op. */
export const partOf = (op: PoolOpName): Part => OPS[op].part;

/** The parse tests of a pool op's fields, or undefined for a name that is no pool op. */
export const poolFields = (name: string): Readonly<Record<string, FieldTest>> | undefined =>
  Object.hasOwn(OPS, name) ? (OPS[name as PoolOpName].fields as Readonly<Record<string, FieldTest>>) : undefined;

/** A pool op fires (work.ts `fire`). */
export const firePool = (op: PoolOp, x: FireCtx): void => handler(op).fire(op as never, x);

/** The ops of before the pool that hold while their thing stands, as a pool op says of itself (family.ts `OpHandler.holds`). */
const HOLDS: ReadonlySet<OpName> = new Set<TodayOp["op"]>(["light", "edgeTier", "foldMend", "oreHits"]);

/**
 * Whether a thing that stands does nothing by going again in one Work (2026-12-24, One Last Job): it is no wall that heals,
 * and each of its ops holds or is idle at the thing's own metal.
 */
export const againIdle = (d: CourseCardData, own: Tier): boolean =>
  (d.wall === undefined || d.wall.mend.m + d.wall.mend.plus === 0) && d.ops.every((op) => idleAt(op, own) || HOLDS.has(op.op) || (isPoolOp(op) && handler(op).holds === true));

/** A pool op's words (words.ts `opText`). */
export const poolWords = (op: PoolOp, s: Say): string => handler(op).words(op as never, s);

/** A pool op's worth at the leaf (value.ts `opYield`). */
export const poolWorth = (op: PoolOp, n: number, thing: Built, r: Reading): number => handler(op).worth(op as never, n, thing, r);

/** A pool op's scales (scales.ts `courseScales`). */
export const poolScales = (op: PoolOp): readonly ScaleWord[] => handler(op).scales(op as never);

/** Whether any standing pool op rides a hit or a fall (work.ts reads the stacks a falling foe held only when one does). */
export const ridesFall = (op: { readonly op: OpName }): boolean => isPoolOp(op) && handler(op).onFall !== undefined;

/** A standing pool op rides a hit a card landed (family.ts `onHit`). */
export const rideHit = (op: PoolOp, x: HitCtx, hit: Hit): void => handler(op).onHit?.(op as never, x, hit);

/** A standing pool op rides a foe's fall (family.ts `onFall`). */
export const rideFall = (op: PoolOp, x: StandCtx, foe: FoeRef, held: Readonly<Partial<Record<StatusWord, number>>>): void => handler(op).onFall?.(op as never, x, foe, held);

/** Whether a standing op adds to the hits of the cards beside it (`liftHit`). */
export const liftsHits = (op: { readonly op: OpName }): op is PoolOp => isPoolOp(op) && handler(op).liftsHit !== undefined;

/** What a standing pool op adds to a hit a card is about to land (family.ts `liftsHit`). */
export const liftHit = (op: PoolOp, x: StandCtx, hit: Omit<Hit, "amount">): number => handler(op).liftsHit?.(op as never, x, hit) ?? 0;

/** The pool's verbs of the real port over `es`, each family's slice joined (port.ts). */
export const poolPort = (es: EncSim): PoolPort => ({ ...statusPort(es), ...lightPort(es), ...rowPort(es), ...noisePort(es) });
