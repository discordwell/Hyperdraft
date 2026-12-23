// What the title says of a run to go on with (app/going-on.ts, app/stands.ts): where it stands, in the game's words, on the title the
// script draws and in the save, off which the title that stands before the script says the same (app/early.ts).

import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { GoesOn } from "../src/app/GoesOn.tsx";
import { goingOn } from "../src/app/going-on.ts";
import { standsAt } from "../src/app/stands.ts";
import type { GameShape } from "../src/game.ts";
import { KEY, storageKey } from "../src/game.ts";
import { memoryStore } from "../src/session/save.ts";
import { tiny } from "./fixture/game.tsx";
import { choose, testStore } from "./helpers.ts";

type Says = Parameters<typeof standsAt<GameShape>>[0];
const chassis = (at: string | null) => ({ run: { act: 2, hp: 41, map: { at, stops: [{ id: "a", row: 0 }, { id: "b", row: 2 }] } } });

describe("where a run to go on with stands", () => {
  it.each<readonly [string, Says, unknown, string | null]>([
    ["the game's own words, whole", { goesOn: () => "Act 1, row 3", runSaid: () => ({ where: "in act one", by: null }) }, chassis("b"), "Act 1, row 3"],
    ["the place it gives its past runs, with his health", { runSaid: () => ({ where: "3 rooms into act two", by: null }) }, chassis("b"), "3 rooms into act two, 41 health"],
    ["its act and stop in a game that has no words for it", {}, chassis("b"), "Act 2, stop 3, 41 health"],
    ["its act before the first stop", {}, chassis(null), "Act 2, 41 health"],
    ["off the chassis where the game's observation wraps it", { sort: { observation: (o: { readonly inner: unknown }) => o.inner } as never }, { inner: chassis("a") }, "Act 2, stop 1, 41 health"],
    ["the place alone where nothing says his health", { runSaid: () => ({ where: "in the shallows", by: null }) }, {}, "In the shallows"],
    ["nothing where there is nothing to say", {}, {}, null],
  ])("is %s", (_, game, obs, said) => {
    expect(standsAt(game, obs as never)).toBe(said);
  });

  // Regression (the films of every game, 2026-12-23): CONTINUE said nothing but its word, in nine games of ten.
  it("is told to the title with the save, and kept in it, as far as the run has come", () => {
    const storage = memoryStore();
    const kept = () => (JSON.parse(storage.getItem(storageKey(tiny.ns, KEY.save))!) as { readonly at?: string }).at;
    const { store } = testStore({ storage });
    store.send({ kind: "newRun", difficulty: "regular", variant: null });
    expect(kept()).toBe("In fight 1");
    for (let i = 0; i < 400 && store.getSnapshot().obs!.fights < 1; i++) store.send({ kind: "act", key: choose("greedy", store.getSnapshot().legal, () => 0) as never });
    expect(kept()).toBe("In fight 2");
    store.toTitle();
    const { save } = store.getSnapshot().shell;
    expect(goingOn(save)).toMatchObject({ label: "CONTINUE", at: "In fight 2" });
    expect(renderToStaticMarkup(createElement(GoesOn, { going: goingOn(save) }))).toBe('<small data-region="goes-on">In fight 2</small>');
    // Loaded anew, by a build that words it another way.
    const later = testStore({ storage, game: { ...tiny, goesOn: () => "Fight two" } }).store;
    expect(goingOn(later.getSnapshot().shell.save)?.at).toBe("Fight two");
  });

  it("is said of no run that is won, whose ending alone is left", () => {
    const going = goingOn({ kind: "ok", variant: null, won: true });
    expect(going).toMatchObject({ label: "SEE THE ENDING", at: null });
    expect(renderToStaticMarkup(createElement(GoesOn, { going }))).toBe("");
  });
});
