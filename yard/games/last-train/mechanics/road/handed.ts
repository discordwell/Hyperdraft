// What a variant made for measuring hands over (types.ts `TrainTuning.handedDeck`): a kind of deck as it stands at a point of
// the run, in place of what the run has gathered, so that runs with different decks are the same run until then.

import type { CardUid, Sim } from "../../../../packages/core/src/index.ts";
import { cardDef, deckCards, giveRelic } from "../../../../packages/core/src/index.ts";
import type { CardKey, FittingKey } from "../../content/keys.ts";
import { STARTER_KEYS, card, fitting } from "../../content/keys.ts";
import type { TrainRun } from "../types.ts";
import { trainTuning } from "../train/tuning.ts";
import { rehang } from "./bills.ts";
import { dropCard, dropFitting, gainCard } from "./state.ts";

const take = (sim: Sim, keys: readonly string[]): void => {
  for (const k of keys) gainCard(sim, card(k.replace("+", "") as CardKey), k.endsWith("+") ? 1 : 0);
};

/** An act has opened: what the variant hands over then. Her health, her money, her riders and her junk are her own. */
export function handOver(sim: Sim, r: TrainRun): TrainRun {
  const t = trainTuning(sim.game);
  const { game, state: { run } } = sim;
  if (run.act === 2 && t.handedDeck.length > 0) {
    const had: CardUid[] = deckCards(run).flatMap((c) => (cardDef(game.content, c.card).type === "junk" ? [] : [c.uid]));
    take(sim, t.handedDeck);
    for (const uid of had) dropCard(sim, uid);
    for (const id of [...run.relics]) dropFitting(sim, id);
    for (const f of t.handedFittings) giveRelic(sim, fitting(f as FittingKey));
    return rehang(game, run, { ...r, flatcars: t.handedCars, berths: {} });
  }
  if (run.act === 3 && t.handedMore.length > 0) {
    take(sim, t.handedMore);
    const starter = deckCards(run).find((c) => STARTER_KEYS.some((k) => card(k) === c.card) && c.tier === 0);
    if (starter !== undefined) dropCard(sim, starter.uid);
    return rehang(game, run, r);
  }
  return r;
}
