// What an offer leans to in a run that holds one half of a pair (the pack's `pairs`): the other half. The halves are met far
// apart (the owner, 2026-12-23), so only those she held as the act began ask, and one that has found its other half no more.

import type { Game, RelicId, RunState } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, deckCards, rngKeys, rollBelow } from "../../../../packages/core/src/index.ts";
import { fallRunOf } from "../state.ts";
import type { FallRun } from "../types.ts";
import { idOf } from "./data.ts";
import { fallTuning } from "./tuning.ts";

const NONE: ReadonlySet<string> = new Set();
/** Cards and keepsakes share no id, so one set holds both. */
const heldBy = (run: RunState): ReadonlySet<string> => new Set<string>([...run.relics, ...deckCards(run).map((c) => c.card)]);

/** Notes the halves she holds as an act begins. A run that holds none keeps no note. */
export function noteHalves(game: Game, run: RunState, r: FallRun): FallRun {
  if (run.day !== 1 || r.halves?.act === run.act) return r;
  const held = heldBy(run);
  const halves = [...new Set(fallTuning(game).pairs.flat().map(idOf))].filter((id) => held.has(id));
  const { halves: _before, ...rest } = r;
  return halves.length === 0 ? rest : { ...rest, halves: { act: run.act, held: halves } };
}

/** The other halves of what she held as this act began, but those she holds by now. */
export function askedFor(game: Game, run: RunState): ReadonlySet<string> {
  const { halves } = fallRunOf(run);
  if (halves === undefined || halves.act !== run.act) return NONE;
  const held = heldBy(run);
  const others = fallTuning(game).pairs.map((p) => p.map(idOf)).flatMap(([a, b]) => [...(halves.held.includes(a!) ? [b!] : []), ...(halves.held.includes(b!) ? [a!] : [])]);
  return new Set(others.filter((id) => !held.has(id)));
}

/** How many times as likely this card or keepsake is for what she holds. */
export const pairWeight = (game: Game, run: RunState, id: string): number => (askedFor(game, run).has(id) ? fallTuning(game).offers.other.times : 1);

/**
 * Core's `relicSuits`: at so many of the hard fights and shops in a hundred, a keepsake asked for is one of those shown.
 * The stop rolls it, so the same run is shown the same. A boss shows its own and nothing else.
 */
export function keepsakeSuits(game: Game, run: RunState): (relic: RelicId) => boolean {
  const asked = askedFor(game, run);
  const stop = run.map?.stops.find((x) => x.id === run.map!.at);
  if (asked.size === 0 || stop === undefined || stop.kind === LAST_STOP) return () => false;
  const shown = rollBelow(run.seed, rngKeys.prize(run.act, stop.id, "thing"), 0, 100) < fallTuning(game).offers.other.chance;
  return (relic) => shown && asked.has(relic);
}
