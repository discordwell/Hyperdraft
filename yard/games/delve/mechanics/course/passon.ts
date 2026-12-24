// Fault Line's Cracks outside the Work (2026-12-22). A foe that falls with Cracks on it leaves them to the front foe
// while Fault Line stands. In the Work the op's own riders do it (ops/status.ts `carryStatus`); here are the falls the
// Work never sees, and first of them the one this road is built on: a foe its own Cracks fell as its turn starts. The
// next foe acts after it, so what it is left bites it in the same turn.
//
// Where no other foe stands, the Cracks wait on the course (`adrift`) for the first to come in, so a second wave does
// not start clean.

import type { EncSim, FallenFoe } from "../../../../packages/core/src/index.ts";
import type { CourseState, FoeRef } from "../types.ts";
import { dataFn, frontOf } from "./data.ts";
import { STATUS_ID } from "../../content/statuses.ts";
import { works } from "./ops/counts.ts";
import { statusPort } from "./ops/status.ts";
import { emitAbout } from "./port.ts";

/** Who gains them: the front foe, else the first of those that hang over the course. */
const nextFoe = (es: EncSim): FoeRef | null => frontOf(es) ?? es.enc.enemies[0]?.uid ?? null;

function give(es: EncSim, foe: FoeRef, n: number, by: number): void {
  emitAbout(es, "passedOn", n, { card: by, foe });
  statusPort(es).status(foe, "cracks", n, by);
}

/** A foe has left the board, and not in the Work: each Fault Line standing passes its Cracks on. One that fled took them with it. */
export function passesOn(es: EncSim, c: CourseState, { was }: FallenFoe): void {
  if (c.atWork === true || was.hp > 0) return;
  const n = (was.statuses as Readonly<Record<string, number>>)[STATUS_ID.cracks] ?? 0;
  if (n <= 0) return;
  const data = dataFn(es.game);
  for (const thing of c.built.filter(works)) {
    if (!data(thing.card).ops.some((o) => o.op === "carryStatus" && o.status === "cracks")) continue;
    const next = nextFoe(es);
    if (next !== null) give(es, next, n, thing.uid);
    else c.adrift = { n: (c.adrift?.n ?? 0) + n, by: thing.uid };
  }
}

/** The first foe to stand after nobody did takes what the last left. Asked as one comes in, and as Wren's turn starts for one that came in the foes' turn (core tells `came` in Wren's alone). */
export function takesAdrift(es: EncSim, c: CourseState, foe: FoeRef | null = nextFoe(es)): void {
  const left = c.adrift;
  if (left === undefined || foe === null) return;
  delete c.adrift;
  give(es, foe, left.n, left.by);
}
