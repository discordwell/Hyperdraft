// With Smoked Glasses on you do not see what any of them means to do. A plus by the health the end of the turn takes says it
// is the least of it all the same: so it is in every room, with everybody he may hit on his last legs and nobody left to come.
// Regression (2026-12-25, Both Sides of the Street): the strikers closed the case among themselves before the truck came, and
// "At least −15" had stood there; and the truck, which never came, had 10 off each striker's bar.

import { beforeAll, expect, it } from "vitest";
import type { RelicId } from "@yard/core";
import { spendAction } from "@yard/core";
import { noir } from "@yard/content-noir";
import { stepped } from "../../../protocol/test/truth/checks.ts";
import { rand } from "../../../protocol/test/truth/helpers.ts";
import { wideStart } from "../../../protocol/test/truth/wide.ts";
import { assets, render } from "../encounter/helpers.ts";
import { testStore } from "../shared/store-runs.ts";
import { sessionAt } from "./held.ts";
import { barsWrong, landed, told } from "./page.ts";

beforeAll(assets);

it("says “at least” only of health the turn then takes, and nothing sure of theirs, whoever strikes whom unseen", () => {
  const { store } = testStore();
  const bad: string[] = [];
  let least = 0;
  for (const { id } of Object.values(noir.content.cases)) {
    let s = wideStart(noir, rand(7), 7, id);
    s.run.hp = s.run.maxHp = 900;
    s.run.relics = ["smoked_glasses" as RelicId];
    for (let turn = 1; turn <= 3 && s.screen.screen === "encounter" && s.screen.enc.pending === null; turn++) {
      const { enc } = s.screen;
      for (const w of enc.waves) w.came = Math.max(1, w.came);
      for (const e of enc.enemies) if (noir.content.enemies[e.enemy]!.untouchable !== true) e.hp = Math.min(e.hp, 4);
      store.load(sessionAt(noir, s));
      const p = told(render(store)), end = stepped(noir, s, { key: "endTurn:", action: spendAction([]) } as never);
      if (end === null) break;
      if (p.least && p.loss > 0) least++;
      const { lost } = landed(end.events);
      if (p.least && lost < p.loss) bad.push(`${id}, turn ${turn}: at least −${p.loss}, and ${lost} came off`);
      for (const b of barsWrong(p, end.events)) bad.push(`${id}, turn ${turn}: ${b}`);
      s = end.state;
    }
  }
  expect(bad).toEqual([]);
  expect(least).toBeGreaterThan(3);
});
