// The page of a kept run as it is drawn (kept/Kept.tsx), from a story that lies beside the run: it calls what a game counts its
// life in by the game's own word, and every stop says where it was.

import { expect, it } from "vitest";
import { StoreContext } from "../src/app/context.tsx";
import type { Store } from "../src/app/store.ts";
import type { GameShape, GlyphSet } from "../src/game.ts";
import { KeptRunPage, fightLine, turnLine } from "../src/kept/Kept.tsx";
import type { FightTold, KeptStory } from "../src/kept/story.ts";
import type { RecordLine } from "../src/session/record.ts";
import { memoryStore } from "../src/session/save.ts";
import { tiny } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";
import { mounted } from "./mounted.ts";

const HULL: GlyphSet = { health: { svg: "", title: "Hull" } };

it("says what a fight and a turn cost by the word of the game's own sign for it", () => {
  // Regression (Ponderous's lead, 2026-12-25): a ship lost "health".
  expect(fightLine({ cost: 3, from: 40, took: 2 }, HULL)).toBe("The fight cost you 3 of 40 hull in 2 turns.");
  expect(fightLine({ cost: 3, took: 1 }, {})).toBe("The fight cost you 3 of your health in 1 turn.");
  expect(fightLine({ cost: -4, from: 20, took: 0 }, HULL)).toBe("You came out with 4 more hull.");
  expect(turnLine({ did: [{ name: "Broadside", n: 2 }, { name: "Ram", n: 1 }], cost: 5 }, HULL)).toBe("Broadside ×2, Ram. It cost you 5 hull.");
  expect(turnLine({ did: [], cost: -1 }, { health: { svg: "", title: "HP" } })).toBe("You played nothing. You got 1 HP.");
});

it("has a heading over what came before the first step on the map", async () => {
  const fight: FightTold = { t: "fight", id: "tug", name: "The Tug", foes: [], from: 40, cost: 3, took: 2, result: "won", turns: [] };
  const story: KeptStory = {
    v: 1, whole: true, faces: {}, relics: {}, end: null,
    acts: [{ act: 1, map: { stops: [{ id: "0.0", kind: "fight", row: 0, col: 0 }], paths: [], kinds: { fight: "Fight" }, at: "0.0", next: [] } }],
    stops: [
      { act: 1, at: null, kind: null, name: null, parts: [{ t: "deed", name: "Take the old boat", of: ["Take the raft"], got: {} }] },
      { act: 1, at: "0.0", kind: "fight", name: "The Mole", parts: [fight] },
    ],
  };
  const { store: page } = testStore({ storage: memoryStore(), game: { ...tiny, glyphs: HULL } }), store = page as unknown as Store<GameShape>;
  const lines: RecordLine[] = [
    { t: "head", format: 1, game: "tiny", build: { commit: null, contentHash: "x", schema: 1, tuning: null }, setup: { seed: 1, difficulty: "hard", coldOpen: "", profile: null }, runId: "r-1", playerId: "", startedAt: null, who: { kind: "human" } } as RecordLine,
    { t: "end", n: 0, hash: "x", endedAt: "2026-12-25T00:00:00Z", summary: { result: "won" } } as RecordLine,
  ];
  expect(store.shelf.keep(lines)).toBe("kept");
  store.shelf.tell("r-1", story);
  const p = await mounted(<StoreContext.Provider value={store}><KeptRunPage runId="r-1" room={{ w: 1200, h: 700 }} phone={false} /></StoreContext.Provider>);
  expect(p.says()).toMatch(/StartTake the old boat.*The Mole/);
});
