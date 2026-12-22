// The rest of a position: what the search's keys (model.ts nodeKey, outcomeKey) once left out, so that two plays that
// differed only there counted as one position and the search dropped the second unseen (found 2026-12-22). Above all it is
// what a game's own rules keep. A module's state is plain data the engine never reads (core state.ts `mech`), and it decides
// what a play does next: the bars of a cage, where a card was laid, the tricks landed in a row.

import type { CardInstance, EncSim } from "@yard/core";

type Kept = { readonly mech?: unknown; readonly held?: unknown };

/** A record of a card names it by its uid in this deck and by what it is: two copies of one card are one outcome. */
const withoutCopies = (_key: string, v: unknown): unknown => {
  if (typeof v !== "object" || v === null || Array.isArray(v)) return v;
  const o = v as Record<string, unknown>;
  if (typeof o["uid"] !== "number" || !(typeof o["card"] === "string" || typeof o["key"] === "string")) return v;
  const { uid: _, ...rest } = o;
  return rest;
};

/**
 * Every module's state, in the fight and in the run, the rooms the modules hold open, the effects stored for a later turn,
 * the cards a shuffle leaves out this turn, and the gold a play can move. `alike` reads two copies of one card as the same
 * (for outcomeKey), so a stored effect goes by what it does and the cards left out by how many they are.
 */
export function restKey(es: EncSim, alike = false): string {
  const enc = es.enc as Kept;
  const run = es.run as Kept;
  const { delayed, turnState } = es.enc;
  const out = turnState.out ?? [];
  const kept = enc.mech === undefined && run.mech === undefined && enc.held === undefined ? "" : JSON.stringify([enc.mech, enc.held, run.mech], alike ? withoutCopies : undefined);
  const later = delayed.length === 0 ? "" : JSON.stringify(alike ? delayed.map((d) => [d.effect, d.turn]) : delayed);
  return `|${es.run.gold}|${alike ? out.length : [...out].sort((a, b) => a - b).join(".")}|${later}|${kept}${deckKey(es, alike)}`;
}

/** What the fight that is on has done to the run's own deck. */
export type DeckChange = { readonly gone: readonly CardInstance[]; readonly came: readonly CardInstance[] };

const UNCHANGED: DeckChange = { gone: [], came: [] };

/**
 * The cards of the run's deck this fight has taken for good, and those it has added for good. Core keeps a card lost for
 * the run in the deck until the fight ends, as a card for the fight alone (zones.ts `loseForRun`); a card made in the
 * fight has the fight's key in its origin (lookup.ts `gainPlace`), and one the run brought has not.
 */
export function deckChange(es: EncSim): DeckChange {
  let gone: CardInstance[] | null = null;
  let came: CardInstance[] | null = null;
  const here = `${es.enc.key}/`;
  for (const uid in es.run.deck) {
    const c = es.run.deck[uid as unknown as keyof typeof es.run.deck]!;
    if (c.lifetime !== "encounter" && c.lifetime !== "run") continue;
    const made = String(c.origin).startsWith(here);
    if (c.lifetime === "encounter" && !made) (gone ??= []).push(c);
    else if (c.lifetime === "run" && made) (came ??= []).push(c);
  }
  return gone === null && came === null ? UNCHANGED : { gone: gone ?? [], came: came ?? [] };
}

/** What a position's key says of the deck the fight leaves the run; empty where the fight has not changed it. */
export function deckKey(es: EncSim, alike = false): string {
  const change = deckChange(es);
  if (change === UNCHANGED) return "";
  const names = (cards: readonly CardInstance[]): string => cards.map((c) => `${alike ? "" : `${c.uid}:`}${c.card}+${c.tier}`).sort().join(",");
  return `|gone ${names(change.gone)}|came ${names(change.came)}`;
}
