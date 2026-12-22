// The bunk (2026-12-22): a rest is a choice, one of three. The owner raises a card at 94 of his 114 rests in games of
// this kind, and of choices he says (2026-12-22): "if it's just saving health or paying health, it's not a very
// interesting trade to calculate". So a night at home is spent one way:
//
//   sleep   the chassis's rest, the health it gives back (core run/off-duty.ts `rest`)
//   sit up  with Keld at the forge: one raise for nothing, of any card the forge here could raise, short of ore or not
//   burn    a card out of the deck, on the fire
//
// The last two are the course's, listed while the stop waits (core `choosingAt`) and marked as its choices
// (`HubOffer.instead`), so taking one ends the night. The forge's paid raises stay open beside them, as on every page
// between fights. The raise is the forge's own (forge.ts `forgeMenu`, asked with one raise owed and no ore), so the cap
// at the act's metal, the step a card rises and the words are the forge's. The map's kind is content/map.ts `bunk`.

import type { CardUid, Game, HubOffer, Json, RunState, Sim } from "../../../../packages/core/src/index.ts";
import { cardOnScreen, choosingAt, deckCards, removableAt } from "../../../../packages/core/src/index.ts";
import type { ForgeRun } from "./forge.ts";
import { forgeApply, forgeMenu, withFree } from "./forge.ts";

/** The forge as it stands for a night: one raise owed for nothing, and none of the run's ore. */
const NIGHT: ForgeRun = { ore: {}, free: 1 };

/** A night's raise and a card burned, as the course's payloads: `sit:<uid>` and `burn:<uid>`. */
export const NIGHT_ACT = /^(sit|burn):([1-9][0-9]*)$/;

/** The raises Keld makes in a night: each the forge's own offer, best first, by its card. */
const raises = (game: Game, run: RunState): readonly { readonly uid: string; readonly offer: HubOffer }[] =>
  forgeMenu(game, run, NIGHT).map((offer) => ({ uid: offer.payload.replace(/^raise:/, ""), offer }));

/**
 * The cards the fire takes: what the Trader's removal would (core `removableAt`), one of each card and tier. First what a
 * deck misses least, for a player that takes the first listed: junk, then the lowest tier, then the card it holds most of.
 */
function burnable(game: Game, run: RunState) {
  const deck = deckCards(run);
  const may = removableAt(game, deck);
  const alike = (c: (typeof deck)[number]) => deck.filter((x) => x.card === c.card && x.tier === c.tier);
  const junk = (c: (typeof deck)[number]) => (game.content.cards[c.card]?.type === "junk" ? 0 : 1);
  return deck
    .filter((c, i) => may[i] && alike(c)[0]!.uid === c.uid)
    .map((c) => ({ card: c, n: alike(c).length }))
    .sort((a, b) => junk(a.card) - junk(b.card) || a.card.tier - b.card.tier || b.n - a.n || a.card.uid - b.card.uid);
}

/** What the bunk offers beside its sleep while it waits on the choice; nothing anywhere else. */
export function bunkMenu(game: Game, run: RunState): HubOffer[] {
  if (choosingAt(game, run) === null) return [];
  const sits = raises(game, run).map(({ uid, offer }): HubOffer => ({ ...offer, payload: `sit:${uid}`, name: `Sit up with Keld: ${offer.name}`, instead: true }));
  const burns = burnable(game, run).map(({ card }): HubOffer => {
    const def = game.content.cards[card.card];
    return { payload: `burn:${card.uid}`, name: `Burn ${def === undefined ? card.card : cardOnScreen(game, def, card.tier, card.uid)}`, price: "no gold", instead: true };
  });
  // Best first, and the best few of each kind among the first, which is as far as a searching player reads.
  return [...sits.slice(0, 1), ...burns.slice(0, 2), ...sits.slice(1), ...burns.slice(2)];
}

/** Spends the night as `payload` says: the raise made by the forge itself, or the card burned. */
export function bunkApply(sim: Sim, r: Json | null, payload: string): Json {
  const run = sim.state.run;
  if (!bunkMenu(sim.game, run).some((o) => o.payload === payload)) throw new Error(`the bunk does not take ${payload} now`);
  const [, act, uid] = NIGHT_ACT.exec(payload)!;
  if (act === "sit") return forgeApply(sim, withFree(r, 1), `raise:${uid}`);
  const card = Number(uid) as CardUid;
  delete run.deck[card];
  sim.log.emit({ e: "cardRemoved", card });
  return r ?? { ore: {} };
}
