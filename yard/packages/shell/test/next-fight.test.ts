// The next fight's stage is made while the page before it stands (app/next-fight.ts, cinema/ahead.ts).

import { expect, it, vi } from "vitest";
import { keepBox } from "../src/app/box.ts";
import { followNextFight } from "../src/app/next-fight.ts";
import type { GameClient, Intro, NextScene } from "../src/game.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { boxAt, testStore } from "./helpers.ts";

// Bug (a game's lead filmed every press on a slow line, 2026-12-25): a stop on the map, and SKIP in the opening story, led to
// a fight that came 5 to 16 s after the last file of it was here. Its stage was made after the press.
it("is told the very scene the next press opens, behind the opening story and from the page before a fight", async () => {
  const told: (NextScene | null)[] = [], box = boxAt(1440, 900);
  const intro: Intro = { who: "a", doing: "b", screens: [{ picture: "panel/0", lines: ["Somebody walks in."] }] };
  const game: GameClient<TinyShape> = {
    ...tiny,
    words: { ...tiny.words, intro },
    stage: { ...tiny.stage, renderer: Object.assign(() => null, { ahead: (next: NextScene | null) => (told.push(next), Promise.resolve()) }) },
  };
  const { store, clock } = testStore({ game });
  clock.frozen = () => false;
  keepBox(store, box);
  followNextFight(store, () => Promise.resolve());
  const opens = () => game.views.stage(store.getSnapshot().model, box, "fight");

  store.newRun("regular", { seed: 3 });
  await vi.waitFor(() => expect(told).toHaveLength(1));
  store.closeIntro();
  expect(told[0]!.scene).toEqual(opens());

  while (store.getSnapshot().model.obs!.page === "fight") {
    const { legal } = store.getSnapshot();
    store.press((legal.find((l) => l.action.t === "play") ?? legal.at(-1)!).key);
    store.settleNow();
  }
  await vi.waitFor(() => expect(told).toHaveLength(2));
  store.press(store.getSnapshot().legal[0]!.key);
  store.settleNow();
  expect(store.getSnapshot().model.obs!.page).toBe("fight");
  expect(told[1]!.scene).toEqual(opens());
});
