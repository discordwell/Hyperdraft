// The page of a kept run as it is drawn (kept/Kept.tsx), from a story that lies beside the run: it calls what a game counts its
// life in by the game's own word, and every stop says where it was.

import { expect, it } from "vitest";
import { StoreContext } from "../src/app/context.tsx";
import type { Store } from "../src/app/store.ts";
import type { GameClient, GameShape, GlyphSet } from "../src/game.ts";
import { KeptRunPage, fightLine, turnLine } from "../src/kept/Kept.tsx";
import type { RunLook } from "../src/kept/look.ts";
import type { FightTold, KeptStory } from "../src/kept/story.ts";
import { storyAt, taleFrom } from "../src/kept/tale.ts";
import type { MapFacts } from "../src/page.ts";
import type { RecordLine } from "../src/session/record.ts";
import { memoryStore } from "../src/session/save.ts";
import { plainFace } from "../src/ui/sort.ts";
import type { TinyShape } from "./fixture/engine.ts";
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

const MAP: MapFacts = { stops: [{ id: "0.0", kind: "fight", row: 0, col: 0 }], paths: [], kinds: { fight: "Fight" }, at: "0.0", next: [] };
/** A page that has kept one run, begun on a build with this content. */
function shelved(content: string, game: Partial<GameClient<TinyShape>> = {}): Store<GameShape> {
  const { store: page } = testStore({ storage: memoryStore(), game: { ...tiny, glyphs: HULL, ...game } }), store = page as unknown as Store<GameShape>;
  const lines = [
    { t: "head", format: 1, game: "tiny", build: { commit: null, contentHash: content, schema: 1, tuning: null }, setup: { seed: 1, difficulty: "hard", coldOpen: "", profile: null }, runId: "r-1", playerId: "", startedAt: null, start: "x", who: { kind: "human" } },
    { t: "end", n: 0, hash: "x", endedAt: AT, summary: { result: "lost" } },
  ] as unknown as RecordLine[];
  expect(store.shelf.keep(lines, null)).toBe("kept");
  return store;
}
const AT = "2026-12-25T00:00:00Z";
const page = (store: Store<GameShape>) => mounted(<StoreContext.Provider value={store}><KeptRunPage runId="r-1" room={{ w: 1200, h: 700 }} phone={false} /></StoreContext.Provider>);

it("has a heading over what came before the first step on the map", async () => {
  const fight: FightTold = { t: "fight", id: "tug", name: "The Tug", foes: [], from: 40, cost: 3, took: 2, result: "won", turns: [] };
  const story: KeptStory = {
    v: 1, whole: true, faces: {}, relics: {}, end: null, acts: [{ act: 1, map: MAP }],
    stops: [
      { act: 1, at: null, kind: null, name: null, parts: [{ t: "deed", name: "Take the old boat", of: ["Take the raft"], got: {} }] },
      { act: 1, at: "0.0", kind: "fight", name: "The Mole", parts: [fight] },
    ],
  };
  const store = shelved("x");
  store.shelf.tell("r-1", story);
  expect((await page(store)).says()).toMatch(/StartTake the old boat.*The Mole/);
});

// Regression (one game's stall, 2026-12-28): what a card is traded for comes with its raise, and it lay there as one left behind, and once more under the shelf.
it("frames a card that was taken, once, as it came, though it came better than it lay there", async () => {
  const face = (card: string, name: string) => plainFace({ uid: 0, card, name, text: `${name}.`, type: "Attack", rarity: "common", cost: 1 });
  const story: KeptStory = {
    v: 1, whole: true, relics: {}, end: null, acts: [{ act: 1, map: MAP }], faces: { ram: face("ram", "Ram"), "ram+1": face("ram", "Ram+"), oar: face("oar", "Oar"), net: face("net", "Net") },
    stops: [{ act: 1, at: "0.0", kind: "fight", name: "The Stall", parts: [{ t: "offer", shop: true, cards: ["ram", "oar"], relics: [], got: { gold: -75, cards: ["ram+1"], gone: ["net"] } }] }],
  };
  const store = shelved("x");
  store.shelf.tell("r-1", story);
  const drawn = await page(store);
  expect(drawn.of("span").flatMap((a) => a["data-kept-card"] ?? [])).toEqual(["taken", "left", "left"]);
  expect(drawn.says()).toMatch(/Ram\+.*Oar.*75.*Out.*Net/);
});

// Regression (a player by hand, 2026-12-28): of a visit to a shop only the sum of all of it stood there, and nothing said what one thing had cost.
it("has its own price at each thing that was bought in a shop, and the sum of them last", async () => {
  const face = (card: string, name: string) => plainFace({ uid: 0, card, name, text: `${name}.`, type: "Attack", rarity: "common", cost: null });
  const story: KeptStory = {
    v: 1, whole: true, relics: { bell: { name: "Bell", text: "" } }, end: null, acts: [{ act: 1, map: MAP }], faces: { ram: face("ram", "Ram"), oar: face("oar", "Oar"), net: face("net", "Net") },
    stops: [{ act: 1, at: "0.0", kind: "fight", name: "The Stall", parts: [{ t: "offer", shop: true, cards: ["oar", "ram"], relics: ["bell"], got: { gold: -90, cards: ["ram"], relics: ["bell"], gone: ["net"] }, each: [{ gold: -20, gone: ["net"] }, { gold: -40, relics: ["bell"] }, { gold: -30, cards: ["ram"] }] }] }],
  };
  const store = shelved("x");
  store.shelf.tell("r-1", story);
  expect((await page(store)).says()).toMatch(/Oar.*Ram.*30.*40.*20.*Out.*Net.*In all.*90/);
});

// Seen by the coordinator, 2026-12-28: "Why did I lose?" needs the last fight alone, and was gone from every run that had gone through a release.
it.each([["asks why he lost a run that went through builds, in the one that played its last fight", true], ["says in a sentence that a later one can't", false]] as const)("%s", async (_, mine) => {
  const lost: FightTold = { t: "fight", id: "tug", name: "The Tug", foes: [], from: 4, cost: 4, took: 2, result: "lost", turns: [] };
  const fight = { id: "tug", name: "The Tug", hp: 4, whole: true, base: {}, keys: [], before: [], lost: true } as const, store = shelved("an older one", { lookback: () => ({}) as Worker });
  store.shelf.tell("r-1", { v: 1, whole: true, faces: {}, relics: {}, end: null, acts: [{ act: 1, map: MAP }], stops: [{ act: 1, at: "0.0", kind: "fight", name: "The Mole", parts: [lost] }], lost: { by: mine ? tiny.engine.contentHash(null)! : "another", fight } });
  const drawn = await page(store);
  expect([drawn.of("button").some((b) => b["data-control"] === "why-lost"), drawn.says().includes("Why you lost it can't be worked out")]).toEqual([mine, !mine]);
});

// Pelagic's lead, 2026-12-25: most long runs are begun on an older build than they end on, and one sentence was all that stood there.
it("has the last map, the deck and what else a run ended with where its steps can't be told, and says that they can't", async () => {
  const look = (): RunLook => ({ act: 2, map: MAP, hp: 0, most: 40, gold: 12, relics: [], deck: [{ card: "ram", name: "Ram", text: "Rams.", type: "Attack", rarity: "common", cost: 1 }] });
  const store = shelved("an older one", { kept: { look } }), { game } = store, model = () => null;
  store.shelf.tell("r-1", storyAt(game, taleFrom(game, {} as never, model), {} as never, model));
  expect((await page(store)).says()).toMatch(/ACT 2DECK.*can't be told any more/);
});
