// The pool's lines on a card's face (A3 r1, the contract seat, 2026-12-12): every pool op's line, each family's file
// joined, and the one place table.tsx `opLine` dispatches a pool op. `tsc` holds it whole, as it holds the course's own
// switch. The contract's; no part writes it.

import type { CourseTuning, PoolOp } from "../../mechanics/types.ts";
import type { PoolOpName } from "../../mechanics/course/ops/family.ts";
import { settled } from "../../mechanics/course/tiers.ts";
import { COUNTS_LINES } from "./counts.tsx";
import { STATUS_LINES } from "./status.tsx";
import { STONES_LINES } from "./stones.tsx";
import { EDGES_LINES } from "./edges.tsx";
import { WALLS_LINES } from "./walls.tsx";
import { LIGHTS_LINES } from "./lights.tsx";
import { DIG_LINES } from "./dig.tsx";
import { ROW_LINES } from "./row.tsx";
import { NOISE_LINES } from "./noise.tsx";
import { BLOCKS_LINES } from "./blocks.tsx";
import type { Line } from "./line.tsx";

/** Every pool op's line. */
export const POOL_LINES: { readonly [K in PoolOpName]: Line<K> } = { ...COUNTS_LINES, ...STATUS_LINES, ...STONES_LINES, ...EDGES_LINES, ...WALLS_LINES, ...LIGHTS_LINES, ...DIG_LINES, ...ROW_LINES, ...NOISE_LINES, ...BLOCKS_LINES };

/** A pool op's line at a tier, its steps read at the card's own metal (table.tsx `opLine`). */
export const poolLine = (op: PoolOp, tier: number, t: CourseTuning, counted?: number, own: number = tier): string => (POOL_LINES[op.op] as unknown as Line<PoolOpName>)(settled(op, own, tier) as never, tier, t, counted);
