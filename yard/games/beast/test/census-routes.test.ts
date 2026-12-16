// T5 r9 (looker-rules finding 4; LN79): the game states its route decks for the dud census (players/census.ts), so a
// route's maker and reader are read where they are meant to pay, never only in the bare starter. The census reads the
// file as packages/discover/bin/census.ts does: `censusRoutes`, checked by `statedRoutesOf`.

import { existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";
import { statedRoutesOf } from "../../../packages/discover/src/census-read.ts";
import { game as pack } from "../content/index.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import { ROUTES } from "../mechanics/types.ts";

const FILE = fileURLToPath(new URL("../players/census.ts", import.meta.url));

describe("the route decks the census reads", () => {
  it("states each route of the game, with the band's Show cards in the Show's deck", async () => {
    expect(existsSync(FILE)).toBe(true);
    const stated = (await import(pathToFileURL(FILE).href)) as { readonly censusRoutes?: unknown };
    const routes = statedRoutesOf(stated.censusRoutes, pack.content.cards);
    expect(routes.map((r) => r.id).sort()).toEqual([...ROUTES].sort());
    const show = routes.find((r) => r.id === "show")!.cards;
    for (const k of ["double_dare", "big_reveal", "cool_down", "turn_it_up"] as const) expect([k, show.includes(kindId(k))]).toEqual([k, true]);
    const volume = routes.find((r) => r.id === "volume")!.cards;
    for (const k of ["air_horn", "wall_of_sound", "make_noise"] as const) expect([k, volume.includes(kindId(k))]).toEqual([k, true]);
  });
});
