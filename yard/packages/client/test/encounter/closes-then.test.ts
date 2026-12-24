// END TURN where it is not your spend that closes the case but somebody else, before you play again.

import { afterAll, beforeAll, expect, it, vi } from "vitest";
import { legalActions, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { Store } from "../../src/shared/app/store.ts";
import { firstTurnState } from "../../src/shared/hooks/fixtures.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { Session } from "../../src/shared/session/session.ts";
import { edit, enc as stateOf, end } from "../../../protocol/test/truth/helpers.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, render } from "./helpers.ts";

beforeAll(() => void vi.stubGlobal("document", { querySelector: () => null, querySelectorAll: () => [] }));
afterAll(() => void vi.unstubAllGlobals());

const label = (store: Store): string => />(END TURN|CLOSE THE CASE)</.exec(render(store))?.[1] ?? "neither";

// Regression (a player's five cases on Hard, 2026-12-24): at Mrs. Abernathy Goes In her hatchet was about to take the last man
// and the case with him, and the button said END TURN.
it("says CLOSE THE CASE when Mrs. Abernathy's hatchet is about to take the last man, and END TURN while he would stand", async () => {
  await assets();
  const second = end(noir, firstTurnState(noir, "mrs_abernathy_goes_in", { hard: true, day: 2, cards: Array<string>(12).fill("duck") }));
  const glass = legalActions(noir, second).find((l) => l.action.t === "answer" && stateOf(second).enemies.find((e) => l.action.t === "answer" && e.uid === l.action.enemy)?.enemy !== "mrs_abernathy")!;
  const given = step(noir, second, glass.action);
  if (!given.ok || glass.action.t !== "answer") throw new Error("nobody takes the glass");
  const his = glass.action.enemy;
  const alone = (hp: number) => edit(given.state, (c) => {
    const e = stateOf(c);
    e.enemies = e.enemies.filter((x) => x.uid === his || x.enemy === "mrs_abernathy");
    for (const x of e.enemies) if (x.uid === his) x.hp = hp;
  });
  const said = [1, 200].map((hp) => {
    const { store, clock } = testStore();
    store.load(new Session(noir, alone(hp), { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
    clock.advance(400);
    return label(store);
  });
  expect(said).toEqual(["CLOSE THE CASE", "END TURN"]);
});
