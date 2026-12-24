// T5 r9 (looker-rules finding 4; LN79): the game states its route decks for the dud census (players/census.ts), so a
// route's maker and reader are read where they are meant to pay, never only in the bare starter. The census reads the
// file as packages/discover/bin/census.ts does: `censusRoutes`, checked by `statedRoutesOf`.

import { existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";
import { statedRoutesOf } from "../../../packages/discover/src/census-read.ts";
import { game as pack } from "../content/index.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import type { CardId } from "../../../packages/core/src/index.ts";
import { CAGE, ROUTES } from "../mechanics/types.ts";
import { SPIKES } from "../content/pool/skeleton.ts";
import { BRIDGE_DECKS, ROUTE_DECKS, censusRoutes } from "../players/census.ts";

const FILE = fileURLToPath(new URL("../players/census.ts", import.meta.url));

describe("the route decks the census reads", () => {
  it("states each route of the game, with the band's Show cards in the Show's deck", async () => {
    expect(existsSync(FILE)).toBe(true);
    const stated = (await import(pathToFileURL(FILE).href)) as { readonly censusRoutes?: unknown };
    const routes = statedRoutesOf(stated.censusRoutes, pack.content.cards);
    // A3 r2: the six routes, and the two bridges whose cards turn one route's count into another's (players/census.ts).
    expect(routes.map((r) => r.id).sort()).toEqual([...ROUTES, ...Object.keys(BRIDGE_DECKS)].sort());
    for (const [id, k] of [["volume-show", "going_live"], ["crowd-show", "group_photo"], ["crowd-show", "crowd_wild"], ["show", "like_sub"]] as const) expect([id, k, routes.find((r) => r.id === id)!.cards.includes(kindId(k))]).toEqual([id, k, true]);
    const show = routes.find((r) => r.id === "show")!.cards;
    for (const k of ["double_dare", "big_reveal", "cool_down", "turn_it_up"] as const) expect([k, show.includes(kindId(k))]).toEqual([k, true]);
    const volume = routes.find((r) => r.id === "volume")!.cards;
    // A3 r1 fixer: Going Live reads the turn's Loud, which the Volume's deck makes most of; with it in no deck, the census
    // left it unread.
    for (const k of ["air_horn", "wall_of_sound", "make_noise", "going_live"] as const) expect([k, volume.includes(kindId(k))]).toEqual([k, true]);
  });

  // A3 r1 (the fixer's F8; LN256): each of the six routes' decks holds its makers and its readers from its Act 2 deck
  // (synthesis 8.3), each a reward card of its route, and its scaler that reads the route's count.
  it("each of the six routes' decks holds its route's cards, each a reward card of that route, its spike's scalers among them", () => {
    const stated = statedRoutesOf(censusRoutes, pack.content.cards);
    for (const route of ROUTES) {
      const cards = stated.find((r) => r.id === route)!.cards;
      const off = cards.flatMap((id) => {
        const def = pack.content.cards[id as CardId];
        const data = def === undefined || def.type === "junk" ? undefined : (def.mech?.[CAGE] as { readonly group?: string } | undefined);
        const reward = def !== undefined && (def.rarity === "common" || def.rarity === "uncommon" || def.rarity === "rare");
        return reward && (data?.group === route || ["double_dare", "jump_scare", "lights_out", "steel_bars", "prize", "free_samples", "last_to_leave", "last_one", "going_live"].some((k) => kindId(k as never) === id)) ? [] : [`${route}: ${id}`];
      });
      expect(off).toEqual([]);
      for (const k of SPIKES[route].scalers.filter((x) => ROUTE_DECKS[route].includes(x))) expect([route, k, cards.includes(kindId(k as never))]).toEqual([route, k, true]);
    }
  });
});
