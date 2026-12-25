// The desk at the end of a won fight, as a choice of the road: leave a present, or go on. Who is asleep there is houses.ts', what it brings
// developers.ts'.

import type { CardDef, CardUid, Game, HubOffer, RewardRoll, RunState, Sim } from "../../../packages/core/src/index.ts";
import { economyValue, gainGold, give, giftWorth, kindSaid, openGifts, rngKeys, shuffled } from "../../../packages/core/src/index.ts";
import { DEVELOPERS, type Developer } from "./developers.ts";
import { isForNow } from "./given.ts";
import { has } from "./things.ts";
import { SACK, type Night } from "./night.ts";

const at = (r: Night): Developer | undefined => DEVELOPERS.find((d) => d.id === r.desk);

/** What there is to do before the road goes on; null where nobody is asleep and nothing is asked. */
export function deskMenu(game: Game, run: RunState, r: Night): readonly HubOffer[] | null {
  if (r.first === "choose") return firsts(game, run);
  const d = at(r);
  if (d === undefined) return null;
  const leave: HubOffer = { payload: "desk:leave", name: `Leave a reset for ${d.name}`, price: "a present", gives: d.gets, forced: true, leave: { worth: d.gives.reduce((n, g) => n + giftWorth(game, run, g), 0) / 10 } };
  return [...(r.sack > 0 ? [leave] : []), { payload: "desk:keep", name: "Go on", price: "nothing", forced: true, leave: { worth: 0 } }];
}

/** One of each kind in the deck: two alike are the same choice. */
function firsts(game: Game, run: RunState): readonly HubOffer[] {
  const kinds = new Map<string, HubOffer>();
  for (const [uid, c] of Object.entries(run.deck)) {
    const name = kindSaid(game, c.card, c.tier);
    if (c.lifetime === "run" && !kinds.has(name)) kinds.set(name, { payload: `desk:first:${uid}`, name, price: "", gives: "It is in your first hand in every fight.", forced: true });
  }
  return [...kinds.values()];
}

export function deskApply(sim: Sim, r: Night, payload: string): Night {
  if (payload.startsWith("desk:first:")) return { ...r, first: Number(payload.slice("desk:first:".length)) as CardUid };
  const d = at(r), { fills, ...rest } = r, gone: Night = { ...rest, desk: null, ...(fills === true ? { sack: SACK } : {}) };
  if (d === undefined || payload === "desk:keep") return gone;
  if (has(sim.state.run, "blanket")) give(sim, "blanket", { heal: 8 });
  return { ...lightsUp(sim, gone, d), ...(fills === true ? {} : { sack: r.sack - 1 }) };
}

/** Somebody has their light again, and gives him what they have for it. */
export function lightsUp(sim: Sim, r: Night, d: Developer): Night {
  const run = sim.state.run;
  if (d.also === "cookies" && run.gold > 0) gainGold(sim, -run.gold);
  // Each gift by a key of its own: two of a kind are two rolls.
  const later: RewardRoll[] = [...d.gives.flatMap((g, i) => give(sim, `${d.id}${i}`, g)), ...(d.also === "forNow" ? twoForNow(sim) : [])];
  if (later.length > 0) openGifts(sim, later);
  return { ...r, gave: [...r.gave, d.id], ...(d.also === "first" ? { first: "choose" } : {}) };
}

/** Two choices of rare cards that stay as they are and stay in the deck (given.ts `forNow`). */
function twoForNow(sim: Sim): RewardRoll[] {
  const key = rngKeys.caller("putri", "cards"), six = shuffled(sim.state.run.seed, key, Object.values<CardDef>(sim.game.content.cards).filter((c) => isForNow(c.id))).map((c) => c.id);
  const n = economyValue(sim.game, sim.state.run, "offerSize");
  return [six.slice(0, n), six.slice(n, 2 * n)].filter((cards) => cards.length > 0).map((cards) => ({ choice: "prizeCards", key, cards, tier: 0 }));
}
