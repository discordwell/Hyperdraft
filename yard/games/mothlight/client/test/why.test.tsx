// "Why did I lose?" on the last page (packages/lookback; the owner, 2026-12-24): a fight lost by ending every turn at once
// is kept in the run's save, and what is told of it names a turn and a card by the names on the page.

import { expect, it } from "vitest";
import { turnsOf } from "../../../../packages/lookback/src/fight.ts";
import { answer, lookBack } from "../../../../packages/lookback/src/look.ts";
import type { Told } from "../../../../packages/shell/src/lookback/talk.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { Session } from "../../../../packages/shell/src/session/session.ts";
import { game } from "../../content/index.ts";
import type { Shape } from "../engine.tsx";
import client from "../index.tsx";

it("tells whoever only ended turns which card would have won the fight", async () => {
  const s = Session.newRun<Shape>(client, { seed: 5, difficulty: "regular", variant: null }, { mode: "run", store: memoryStore(), profile: client.engine.profiles.fresh });
  const deck = new Set<string>();
  for (let n = 0; n < 400 && s.obs().screen.view !== "over"; n++) {
    for (const c of s.obs().run.deck) deck.add(c.name);
    const keys = s.legal().map((l) => l.key as string);
    expect(s.act(keys.find((k) => /^(endTurn|travel)/.test(k)) ?? keys[0]!).ok).toBe(true);
  }
  const fight = s.lostFight();
  expect(fight).not.toBeNull();
  const r = { engine: client.engine, game }, turns = turnsOf(r, fight!)!, told: Told[] = [];
  let ms = 0;
  await lookBack(r, fight!, {}, { now: () => ms, tell: (t) => told.push(t), ask: async (_doing, _of, jobs) => jobs.map((job) => ((ms += job.t === "play" ? 900 : 0), answer(r, turns, job))) });
  const last = told.at(-1)!;
  expect(last.end).toBe("found");
  expect(last.lines[0]).toMatch(/^Turn \d+\. /);
  expect([...deck].some((name) => last.lines.slice(0, 2).join(" ").includes(name))).toBe(true);
});
