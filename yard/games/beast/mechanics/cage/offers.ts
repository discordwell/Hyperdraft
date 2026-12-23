// The trophies that act on a mark few of the pack's cards make, and when a run may be offered one (core
// `Mechanic.offersRelic`): once it holds something that makes the mark.
//
// 2026-12-22 (the coordinator, on the trophies): "a trophy tied to one card that most runs never see is no choice". Of a
// hundred runs 29 were offered a card that makes a Special Guest by the end of Act 1, and 28 one that makes Jittery.

import type { CardId, Game, RelicId, RunState } from "../../../../packages/core/src/index.ts";
import { cardDef, deckCards } from "../../../../packages/core/src/index.ts";
import { trophyId } from "../../content/keys.ts";
import type { CageCardEv, TrophyKey } from "../types.ts";
import { cageOps } from "./data.ts";

/** What makes a mark: the card words that put it on a thing, and the trophies that do. */
type Makers = { readonly mark: string; readonly words: readonly CageCardEv[]; readonly trophies: readonly TrophyKey[] };

const GUESTS: Makers = { mark: "Special Guest", words: ["guest"], trophies: ["name_tags"] };
const JITTERY: Makers = { mark: "Jittery", words: ["jitter", "jitterLoose"], trophies: [] };

/** The trophies that wait for a maker. */
export const WAITS_FOR: Partial<Readonly<Record<TrophyKey, Makers>>> = { velvet_rope: GUESTS, collector_shelf: GUESTS, seekers_lamp: JITTERY };

const waits: ReadonlyMap<string, Makers> = new Map(Object.entries(WAITS_FOR).map(([k, m]) => [trophyId(k as TrophyKey), m]));

/** Whether a card makes the mark, on either face: one he may still make better counts. */
function makes(game: Game, card: CardId, m: Makers): boolean {
  const def = cardDef(game.content, card);
  return def.type !== "junk" && [def.base, def.upgraded].some((f) => cageOps(f.effect).some((o) => (m.words as readonly string[]).includes(o.ev)));
}

/** Everything in the pack that makes the mark a trophy waits for, by id; none for a trophy that waits for nothing. */
export function makersFor(game: Game, relic: string): { readonly mark: string; readonly cards: readonly string[]; readonly relics: readonly string[] } | null {
  const m = waits.get(relic);
  return m === undefined ? null : { mark: m.mark, cards: (Object.keys(game.content.cards) as CardId[]).filter((c) => makes(game, c, m)), relics: m.trophies.map(trophyId) };
}

/** Whether the run may be offered this trophy as it stands. */
export function offersTrophy(game: Game, run: RunState, relic: RelicId): boolean {
  const m = waits.get(relic);
  return m === undefined || m.trophies.some((t) => run.relics.includes(trophyId(t))) || deckCards(run).some((c) => makes(game, c.card, m));
}
