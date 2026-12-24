// A turn in which she can only wait: every ship is caught and stays so, every hand holds, and nothing on its way costs anything. The page runs straight on through it (asked for so, 2026-12-24).

import { Fight, forecast, heldBy, keys, type Known, step } from "./engine.ts";
import type { State } from "./types.ts";

/** What a hand that has something can do with it. By itself it wins nothing while all is held; any other act that can be done is worth a turn. */
const SHIFTS: ReadonlySet<string> = new Set(["end", "drop", "move", "pass", "put", "sit", "stow", "throw"]);
const crates = (s: State): number => s.things.filter((x) => x.kind === "crate").length;
const has = (s: State, id: string): boolean => s.foes.some((f) => f.id === id);

/** Why she is asked as this turn of hers begins; null: she can only wait. It goes by what she sees. */
export function asks(k: Known, s: State): "over" | "open" | "hand" | "costs" | "slips" | "breaks" | null {
  if (s.over !== null || s.foes.length === 0) return "over";
  const now = new Fight(k, s), can = keys(k, s, true);
  if (s.foes.some((f) => !now.caught(f))) return "open";
  if (s.arms.some((a) => a.waits !== null) || can.some((key) => !SHIFTS.has(key.split(":")[0]!))) return "hand";
  const end = forecast(k, s).state, then = new Fight(k, end), broke = (id: string): boolean => has(s, id) && !has(end, id);
  if (end.over === "lost" || end.blood < s.blood || crates(end) < crates(s) || end.lights < s.lights) return "costs";
  if (end.foes.some((f) => has(s, f.id) && !then.caught(f))) return "slips";
  for (const a of s.arms) {
    const after = end.arms.find((b) => b.id === a.id), still = after === undefined ? [] : heldBy(after);
    if (heldBy(a).some((id) => !broke(id) && !still.includes(id))) return "slips";
  }
  // One act more would break a ship, at once or as the turn ends.
  return can.some((key) => {
    if (key === "end") return false;
    const it = step(k, s, key, true).state;
    return it.foes.length < s.foes.length || forecast(k, it).state.foes.length < end.foes.length;
  }) ? "breaks" : null;
}
