// Reading a save written by an older build (state.ts SCHEMA). Each step takes a save one schema forward and changes
// only what that schema changed, so a save that needs several steps takes them in order.

import type { GameState } from "../state.ts";
import { SCHEMA } from "../state.ts";

type Raw = Record<string, unknown>;

const isObject = (v: unknown): v is Raw => typeof v === "object" && v !== null && !Array.isArray(v);

/** `upgraded: boolean` read as `tier` in place, the key's position kept: schema 12's cards and offers. */
function tiered(o: Raw): Raw {
  const out: Raw = {};
  for (const [k, v] of Object.entries(o)) {
    if (k === "upgraded") out["tier"] = v === true ? 1 : 0;
    else out[k] = v;
  }
  return out;
}

/** Schema 12 to 13 (X4): each card in the deck, each card a reward offers and each card the Fence sells has a tier in place of `upgraded`. */
function from12(save: Raw): Raw {
  const run = save["run"] as Raw;
  const deck = run["deck"] as Raw;
  const screen = save["screen"] as Raw;
  const next: Raw = { ...save, schema: 13, run: { ...run, deck: Object.fromEntries(Object.entries(deck).map(([uid, c]) => [uid, tiered(c as Raw)])) } };
  if (screen["screen"] === "reward") {
    const queue = (screen["queue"] as Raw[]).map((q) => (q["choice"] === "card" ? { ...q, options: (q["options"] as Raw[]).map(tiered) } : q));
    next["screen"] = { ...screen, queue };
  } else if (screen["screen"] === "fence") {
    const stock = screen["stock"] as Raw;
    const cards = (stock["cards"] as Raw[]).map((c) => ({ ...c, offer: tiered(c["offer"] as Raw) }));
    next["screen"] = { ...screen, stock: { ...stock, cards } };
  }
  return next;
}

/** One step: a save of its schema taken one schema forward. */
export type SaveStep = (save: Record<string, unknown>) => Record<string, unknown>;

const STEPS: Readonly<Record<number, SaveStep>> = { 12: from12 };

/**
 * A save of this build's schema, or of an older one this build can read, as this build's state; an error naming the
 * schema otherwise. The save is not checked further: the caller's own checks (a content hash, a replay) still apply.
 * A step that leaves a save at a schema it does not raise is a fault of this build, and an error, never an endless
 * loop (X4b). `steps` is the build's own, unless a test gives others.
 */
export function migrateSave(save: unknown, steps: Readonly<Record<number, SaveStep>> = STEPS): GameState {
  if (!isObject(save) || typeof save["schema"] !== "number") throw new Error("not a save: it has no schema");
  let s: Raw = save;
  while (s["schema"] !== SCHEMA) {
    const from = s["schema"] as number;
    const step = steps[from];
    if (step === undefined) throw new Error(`a save of schema ${from} cannot be read by this build (schema ${SCHEMA})`);
    s = step(s);
    const to = s["schema"];
    if (typeof to !== "number" || to <= from) throw new Error(`the step from schema ${from} left the save at schema ${String(to)}: a step raises the schema`);
  }
  return s as unknown as GameState;
}
