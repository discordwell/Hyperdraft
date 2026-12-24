// A game's Tutorial, whichever way it is played (game.ts `lessonOf`; app/store.ts `openTutorial`): it opens by a press and
// never by itself, and whatever was under it is there again when it is left (2026-12-24, the owner: "as well as a tutorial
// that you can click on").

import { describe, expect, it } from "vitest";
import type { GameClient } from "../src/game.ts";
import { KEY, lessonOf, storageKey } from "../src/game.ts";
import type { Step } from "../src/lesson/lead.ts";
import { memoryStore } from "../src/session/save.ts";
import type { TinyObs, TinyShape } from "./fixture/engine.ts";
import { newRun } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { choose, rand, testStore } from "./helpers.ts";

const stand = () => newRun({ seed: 5, difficulty: "regular", variant: null });
type At = TinyObs & { readonly turn: number };
const step: Step<At> = { over: "It", state: { turn: 1 } as At, moves: /./, given: () => false, asks: "Hit it.", then: ["End your turn."], good: () => false, answer: "It is down.", wrong: "You are down." };

const GAMES: Readonly<Record<NonNullable<ReturnType<typeof lessonOf>>, GameClient<TinyShape>>> = {
  boards: { ...tiny, engine: { ...tiny.engine, starts: { one: stand } }, boards: [{ start: "one", says: () => "End the turn.", at: () => [], came: () => null }] },
  coached: { ...tiny, coached: { steps: [{ id: "one", says: () => "Do it.", at: "[data-one]", begins: stand, done: () => false, missed: () => false }] } },
  lesson: { ...tiny, lesson: { steps: () => [step], run: stand, at: (o: TinyObs) => (o.page === "fight" ? { ...o, turn: 1 } : null), order: (key: string) => key } },
  guided: { ...tiny, tutorial: [{ id: "one", says: () => "Hit it.", at: "[data-one]", done: () => false }] },
};
const KINDS = Object.keys(GAMES) as readonly (keyof typeof GAMES)[];
const SAVE = storageKey(tiny.ns, KEY.save);

describe.each(KINDS)("a Tutorial that is %s", (kind) => {
  const game = GAMES[kind];

  it("comes to nobody by itself, not to somebody new either", () => {
    const { store } = testStore({ game, storage: memoryStore() });
    expect([store.tutorial, store.played]).toEqual([kind, false]);
    store.newRun("regular", { seed: 5 });
    store.closeIntro();
    expect(store.inTutorial()).toBeNull();
  });

  it("over a saved run, whatever is played in it, leaves the save byte for byte, and the run as it stood", () => {
    const storage = memoryStore();
    const { store } = testStore({ game, storage });
    store.newRun("hard", { seed: 5 });
    const r = rand(2);
    for (let i = 0; i < 4; i++) store.press(choose("greedy", store.getSnapshot().legal, r));
    const [save, obs, runs] = [storage.getItem(SAVE), store.obs(), store.past];
    expect(save).not.toBeNull();
    expect(store.openTutorial()).toBe(true);
    expect(store.inTutorial()).toBe(kind);
    for (let i = 0; i < 6; i++) {
      const l = store.getSnapshot().legal[0];
      if (l !== undefined) store.press(l.key);
    }
    expect(storage.getItem(SAVE)).toBe(save);
    store.leaveTutorial();
    expect([store.inTutorial(), store.sessionMode(), store.getSnapshot().shell.screen]).toEqual([null, "run", "game"]);
    expect([storage.getItem(SAVE), store.obs(), store.past]).toEqual([save, obs, runs]);
  });

  it("from the title goes back to it, and is no longer what the title lights", () => {
    const storage = memoryStore();
    const { store } = testStore({ game, storage });
    store.openTutorial();
    expect(store.getSnapshot().shell.screen).toBe("game");
    // Escape leaves it, as it leaves anything that lies over a page.
    store.cancel();
    expect([store.inTutorial(), store.getSnapshot().shell.screen, storage.getItem(SAVE)]).toEqual([null, "title", null]);
    expect(testStore({ game, storage }).store.played).toBe(true);
  });
});

describe("a Tutorial of several positions the game draws itself", () => {
  it("goes from one to the next with the run waiting under them all", () => {
    const { store } = testStore({ game: { ...tiny, guided: { own: true, begins: stand } }, storage: memoryStore() });
    store.newRun("hard", { seed: 9 });
    const obs = store.obs();
    store.openTutorial();
    store.tutorialOn(newRun({ seed: 6, difficulty: "regular", variant: null }));
    expect(store.inTutorial()).toBe("guided");
    store.leaveTutorial();
    expect([store.sessionMode(), store.obs()]).toEqual(["run", obs]);
  });
});
