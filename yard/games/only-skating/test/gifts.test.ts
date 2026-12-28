// The owner, 2026-12-22: "it would be nice to be able to avoid taking them if we desire." Whatever a run comes to own, or loses for good, came
// of an answer beside which leaving it was another. Whole runs at random through every page of the game.

import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { walk } from "../players/gifts.ts";
import { endTurn } from "./helpers/fight.ts";
import { game } from "../content/index.ts";
import { lineFor, spotFight, standing, unhurt } from "./helpers/spots.ts";
import { keysOf, stepped } from "./helpers/stops.ts";

// Regression (2026-12-22): a hard fight's part, a boss's (Thin Soles took 25 of her most health) and a Stash's three had no way past them.
it("nothing reaches a run that it could not have left", { timeout: 60_000 }, () => {
  const came = Array.from({ length: 12 }, (_, i) => 7000 + i).flatMap((n) => [...walk(n).came]);
  expect(came.filter((c) => c.what !== "coin" && c.leaves.length === 0)).toEqual([]);
  expect(came.filter((c) => c.what === "part" && c.on === "encounter")).toEqual([]);
  const pages = new Set(came.map((c) => c.on));
  for (const page of ["card", "eliteRelic", "bossRelic", "prizeRelic (opening)", "prizeRelic", "thing", "board", "fence"]) expect([...pages], page).toContain(page);
});

// Regressions: the Crater's part went on her board as the fight closed, and nobody had asked her (2026-12-23); three rides under the Attendants
// for the bigger prize, and it was one part, take it or leave it (2026-12-24).
it("a part a place pays is one of three, on a page she can walk past", () => {
  const lands = (s: GameState, points: number): GameState => endTurn(game, lineFor(s, points), `land:${standing(s)[0]!.uid}`).state;
  let s = unhurt(spotFight("a2-bowl", { hp: 60 }));
  for (let i = 0; i < 2; i++) s = unhurt(endTurn(game, lineFor(s, 20), "ride").state);
  for (s = lands(s, 20); s.screen.screen === "encounter"; ) s = lands(s, 900);
  const parts = s.run.relics.length, three: string[][] = [];
  while (s.screen.screen === "reward") {
    const keys = keysOf(s), offered = keys.filter((k) => k.startsWith("takeRelic:"));
    if (offered.length > 0) three.push(offered);
    s = stepped(s, keys.find((k) => k === "leaveRelic" || k === "skipCard") ?? keys.at(-1)!);
  }
  // The place's three, and the hard fight's own.
  expect([three.map((x) => x.length), s.run.relics.length]).toEqual([[3, 3], parts]);
});
