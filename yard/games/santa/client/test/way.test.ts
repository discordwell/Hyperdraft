// How far UNDO goes back on Regular, at every kind of stop. A ruling of the owner, 2026-12-26: "honestly being able to undo all the way back to
// the beginning is kinda degen; IMO for easy mode it should be "when you started the fight."", and of 2026-12-24: "It should also let you undo
// shopping decisions and choices when you haven't moved on yet". The rule is the shell's (packages/shell/src/session/way.ts); a whole run shows it.

import { expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { rand } from "../../../../packages/shell/test/helpers.ts";
import client from "../index.tsx";

/** The game with foes that fall to a blow and a health that does not go, so that chance gets through an act. */
const easy: typeof client = {
  ...client,
  engine: {
    ...client.engine,
    step: (was, key) => {
      const s = structuredClone(was) as GameState;
      s.run.hp = s.run.maxHp;
      if (s.screen.screen === "encounter") for (const e of s.screen.enc.enemies) e.hp = Math.min(e.hp, 1);
      return client.engine.step(s, key);
    },
  },
};

it.each(["a run", "one of the game's starts"])("goes back to where the fight began, or to when one came to the stop, from every page of it and from the map after it, and never past it: %s", (how) => {
  const storage = memoryStore(), page = () => new Store({ randomSeed: () => 1, game: easy, clock: new ManualClock(), storage, replayer: fakeReplayer }), store = page();
  // Regression (2026-12-26): a page opened on a start (`?start=`) knew no stop of the map, and UNDO went from a shop into the house before it.
  if (how === "a run") store.newRun("regular", { seed: 3, intro: false });
  else store.loadFixture(client.engine.newRun({ seed: 3, difficulty: "regular", variant: null }, client.engine.profiles.fresh) as never);
  const r = rand(7), kinds = new Set<string>();
  /** The pages since the fight or the stop he stands at began, that one first. */
  let since = [store.obs()!], act = 1;
  const check = (): void => {
    const now = since.at(-1)!, back = [];
    expect(store.getSnapshot().shell.undoDepth).toBe(since.length - 1);
    while (store.undo()) back.push(store.obs()!);
    expect(back).toEqual(since.slice(0, -1).reverse());
    expect(store.nothingToUndo()).toBe(now.run.map?.at == null && act === 1 ? "yet" : "came");
    for (let i = 1; i < since.length; i++) expect(store.redo()).toBe(true);
    expect(store.obs()).toEqual(now);
  };
  for (let i = 0; i < 1200 && act < 3 && store.getSnapshot().legal.length > 0; i++) {
    const was = store.obs()!, legal = store.getSnapshot().legal, { view } = was.screen, moves = legal.find((l) => l.action.t === "travel") !== undefined;
    // Where a stop is through: on the map, and in a fight at the end of each of its first turns.
    if (moves || (view === "encounter" && since.length % 9 === 0)) check();
    const { key, action } = legal[Math.floor(r() * legal.length)]!;
    kinds.add(view === "encounter" ? "fight" : action.t);
    const goesBack = view !== "encounter" && store.currentSession()!.takesBack(key);
    expect(store.press(key)).toBeNull();
    store.settleNow();
    const o = store.obs()!;
    if (o.run.act !== act) kinds.add("another act");
    act = o.run.act;
    since = action.t === "travel" || (view !== "encounter" && o.screen.view === "encounter") ? [o] : [...since, o];
    // What Hard would take back, Regular does.
    if (goesBack) expect(store.getSnapshot().shell.undoDepth, action.t).toBeGreaterThan(0);
  }
  expect([...kinds]).toEqual(expect.arrayContaining(["fight", "takeCard", "buyCard", "offDuty", "mech", "travel", "another act"]));
  if (how !== "a run") return;
  // A page loaded anew knows as much.
  const again = page();
  expect(again.continueRun()).toBe(true);
  expect(again.getSnapshot().shell.undoDepth).toBe(since.length - 1);
}, 60_000);
