// "okay maps are better but marking a house clicks it" (the owner, 25 December 2026): on the map one press went straight in. A press marks,
// the second on the same house goes in, and what is marked is always a way one can drive.

import { createElement } from "react";
import { expect, it, vi } from "vitest";
import { createLog, ensureMap, newRun, seed } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { game } from "../../test/fight.ts";
import { open } from "../../content/doors.ts";
import { STARTS } from "../../content/starts.ts";
import client from "../index.tsx";
import { marked, reach, through, type Way } from "../route.ts";

it("the first press marks a house, a press on another marks that one, and only the second on a marked one goes in", async () => {
  const store = new Store({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: memoryStore(), replayer: fakeReplayer });
  store.loadFixture(open(game, STARTS["act-2"]) as never);
  const at = boxFor({ w: 1728, h: 934 }, "desk", client.fillsWindow), sent = vi.spyOn(store, "send").mockImplementation(() => undefined as never);
  if (!at.ok) throw new Error("no box");
  const page = await mounted(createElement(StoreContext.Provider, { value: store as never }, createElement(Page, { box: at.box })));
  const marks = (): readonly string[] => page.of("button").filter((b) => "data-marked" in b).map((b) => b["data-stop"]!), acts = () => sent.mock.calls.map(([x]) => x as { kind: string; key?: string }).filter((x) => x.kind === "act").map((x) => x.key);
  const press = async (id: string): Promise<void> => { await page.point("data-stop", id); await page.click(); };
  await press("1a");
  expect([marks(), acts()]).toEqual([["1a"], []]);
  await press("1b");
  expect([marks(), acts()]).toEqual([["1b"], []]);
  await press("1b");
  expect(acts()).toEqual(["travel:1b"]);
});

it("marks are always a way one can drive, and its streets are told from those where one still chooses", () => {
  const ways: readonly Way[] = [["1a", "2a"], ["1a", "2b"], ["1b", "2b"], ["2a", "3a"], ["2b", "3a"], ["2b", "3b"], ["3a", "4a"], ["3b", "4a"]];
  expect(marked(["1a"], "1b", ways)).toEqual(["1b"]);
  expect(marked(["1b"], "2a", ways)).toEqual(["2a"]);
  expect(marked(["1a", "3a"], "2a", ways)).toEqual(["1a", "3a", "2a"]);
  expect(marked(["1a", "3a"], "3a", ways)).toEqual(["1a"]);
  const some = through(["1a", "3a"], ["1a", "1b"], ways), whole = through(["1a", "3a", "2b"], ["1a", "1b"], ways);
  expect([[...some.sure], [...some.may].sort()]).toEqual([[">1a"], ["1a>2a", "1a>2b", "2a>3a", "2b>3a"]]);
  expect([[...whole.sure].sort(), [...whole.may]]).toEqual([["1a>2b", "2b>3a", ">1a"].sort(), []]);
  // On true maps, marked at random: some drive goes through all that is marked.
  for (let n = 1; n <= 30; n++) {
    const state = newRun(game, { seed: seed(n), difficulty: "regular" }), { stops } = ensureMap({ game, state, log: createLog(false) }), all = stops.flatMap((s) => s.to.map((t): Way => [s.id, t]));
    let marks: readonly string[] = [];
    for (let k = 1; k <= 12; k++) {
      const id = stops[(n * 7 + k * k * 5) % stops.length]!.id, was = marks;
      marks = marked(marks, id, all);
      expect(marks.includes(id)).toBe(!was.includes(id));
      const inTurn = [...marks].sort((a, b) => parseInt(a, 10) - parseInt(b, 10));
      inTurn.slice(1).forEach((b, i) => expect(reach([inTurn[i]!], all).has(b), `${inTurn[i]} to ${b}`).toBe(true));
    }
  }
});
