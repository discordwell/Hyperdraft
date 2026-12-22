// The rest of a position: what the search's keys (model.ts nodeKey, outcomeKey) once left out, so that two plays that
// differed only there counted as one position and the search dropped the second unseen (found 2026-12-22). Above all it is
// what a game's own rules keep. A module's state is plain data the engine never reads (core state.ts `mech`), and it decides
// what a play does next: the bars of a cage, where a card was laid, the tricks landed in a row.

import type { EncSim, Json, Mechanic } from "@yard/core";
import { deckKey } from "./deck-change.ts";

type Kept = { readonly mech?: Readonly<Record<string, Json>>; readonly held?: unknown };

/**
 * A record of a card, or of what a card made, says what it is in words (`card` or `key`) and which one it is by numbers:
 * its uid in this deck (`uid`, or `card` beside a `key`), and a number the module gave it (`id` beside a `key`). Two
 * copies of one card are one outcome, so the numbers go.
 */
const withoutCopies = (_key: string, v: unknown): unknown => {
  if (typeof v !== "object" || v === null || Array.isArray(v)) return v;
  const o = v as Record<string, unknown>;
  const keyed = typeof o["key"] === "string";
  if (!keyed && typeof o["card"] !== "string") return v;
  const which = (k: string): boolean => typeof o[k] === "number" && (k === "uid" || (keyed && (k === "card" || k === "id")));
  return Object.keys(o).some(which) ? Object.fromEntries(Object.entries(o).filter(([k]) => !which(k))) : v;
};

/** The modules' states in this fight, each as its module says it decides the rest (core mechanic.ts `position`), or whole. */
function positions(es: EncSim, mech: Kept["mech"]): Kept["mech"] {
  const { defining, risk } = es.game.rules.mechanics;
  const said = [defining, risk].filter((m): m is Mechanic => m?.position !== undefined && mech?.[m.id] !== undefined);
  return said.length === 0 ? mech : { ...mech, ...Object.fromEntries(said.map((m) => [m.id, m.position!(es, mech![m.id]!)])) };
}

/**
 * Every module's state, in the fight and in the run, the rooms the modules hold open, the effects stored for a later turn,
 * the cards a shuffle leaves out this turn, the gold a play can move, and the cards it takes from the run for good.
 * `alike` reads two copies of one card as the same (for outcomeKey), so a stored effect goes by what it does and the cards
 * left out by how many they are, and takes a module's word for what of its state in the fight decides the rest.
 */
export function restKey(es: EncSim, alike = false): string {
  const enc = es.enc as Kept;
  const run = es.run as Kept;
  const { delayed, turnState } = es.enc;
  const out = turnState.out ?? [];
  const kept = enc.mech === undefined && run.mech === undefined && enc.held === undefined ? "" : JSON.stringify([alike ? positions(es, enc.mech) : enc.mech, enc.held, run.mech], alike ? withoutCopies : undefined);
  const later = delayed.length === 0 ? "" : JSON.stringify(alike ? delayed.map((d) => [d.effect, d.turn]) : delayed);
  return `|${es.run.gold}|${alike ? out.length : [...out].sort((a, b) => a - b).join(".")}|${later}|${kept}${deckKey(es, alike)}`;
}
