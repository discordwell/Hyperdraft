// The bunk (2026-12-22): a rest is a choice, one of three. The owner (2026-12-22): "if it's just saving health or paying
// health, it's not a very interesting trade to calculate". So a night at a rest is spent one way:
//
//   sleep   the chassis's rest, the health it gives back (core run/off-duty.ts `rest`)
//   raise   at the forge: one raise for no ore, of any card the forge here could raise, short of ore or not
//   burn    a card out of the deck, on the fire, with every copy of it at its metal (`burnsWith`)
//
// 2026-12-23, asked for: one card burned was worth a night in none of the strongest player's 61 rests (44 spent on a raise, 17
// asleep), and the trader sells as much for gold. "All copies of one card at once is a thing only the bunk does, and that
// is the reason to give a night for it."
//
// The last two are the course's, listed while the stop waits (core `choosingAt`) and marked as its choices
// (`HubOffer.instead`), so taking one ends the night. The forge's paid raises stay open beside them, as on every page
// between fights. The raise is the forge's own (forge.ts `forgeMenu`, asked with one raise owed and no ore), so the cap
// at the act's metal, the step a card rises and the words are the forge's. The map's kind is content/map.ts `bunk`.

import type { CardUid, Game, HubOffer, Json, RunState, Sim } from "../../../../packages/core/src/index.ts";
import { cardLabel, cardOnScreen, choosingAt, deckCards, removableAt, tierMark } from "../../../../packages/core/src/index.ts";
import type { ForgeRun } from "./forge.ts";
import { forgeApply, forgeMenu, withFree } from "./forge.ts";

/** The forge as it stands for a night: one raise owed for nothing, and none of the run's ore. */
const NIGHT: ForgeRun = { ore: {}, free: 1 };

/** A night's raise and a card burned, as the course's payloads: `sit:<uid>` (up at the forge) and `burn:<uid>`. */
export const NIGHT_ACT = /^(sit|burn):([1-9][0-9]*)$/;

/** The raises a night may go on: each the forge's own offer, best first, by its card. */
const raises = (game: Game, run: RunState): readonly { readonly uid: string; readonly offer: HubOffer }[] =>
  forgeMenu(game, run, NIGHT).map((offer) => ({ uid: offer.payload.replace(/^raise:/, ""), offer }));

/**
 * The cards that go on the fire with the card `uid`, itself first: every copy of it at its tier, each only while the
 * Trader's removal would still take it (core `removableAt`), so a deck's last attack stays in.
 */
export function burnsWith(game: Game, deck: readonly { readonly uid: CardUid; readonly card: string; readonly tier: number }[], uid: CardUid): readonly CardUid[] {
  const is = deck.find((c) => c.uid === uid);
  if (is === undefined) return [];
  const left = [...deck];
  const out: CardUid[] = [];
  for (const c of [is, ...deck.filter((x) => x !== is && x.card === is.card && x.tier === is.tier)]) {
    const at = left.indexOf(c);
    if (removableAt(game, left)[at] !== true) break;
    left.splice(at, 1);
    out.push(c.uid);
  }
  return out;
}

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
  const sits = raises(game, run).map(({ uid, offer }): HubOffer => ({ ...offer, payload: `sit:${uid}`, name: `${offer.name}, all night`, instead: true }));
  const burns = burnable(game, run).map(({ card }): HubOffer => {
    const def = game.content.cards[card.card];
    const n = burnsWith(game, deckCards(run), card.uid).length;
    const what = def === undefined ? card.card : n > 1 ? `${n} copies of ${cardLabel({ name: def.name, tierMark: tierMark(game, def, card.tier) })}` : cardOnScreen(game, def, card.tier, card.uid);
    return { payload: `burn:${card.uid}`, name: `Burn ${what}`, price: "no gold", instead: true };
  });
  // Best first, and the best few of each kind among the first, which is as far as a searching player reads.
  return [...sits.slice(0, 1), ...burns.slice(0, 2), ...sits.slice(1), ...burns.slice(2)];
}

/** Spends the night as `payload` says: the raise made by the forge itself, or the cards burned. */
export function bunkApply(sim: Sim, r: Json | null, payload: string): Json {
  const run = sim.state.run;
  if (!bunkMenu(sim.game, run).some((o) => o.payload === payload)) throw new Error(`the bunk does not take ${payload} now`);
  const [, act, uid] = NIGHT_ACT.exec(payload)!;
  if (act === "sit") return forgeApply(sim, withFree(r, 1), `raise:${uid}`);
  for (const card of burnsWith(sim.game, deckCards(run), Number(uid) as CardUid)) {
    delete run.deck[card];
    sim.log.emit({ e: "cardRemoved", card });
  }
  return r ?? { ore: {} };
}
