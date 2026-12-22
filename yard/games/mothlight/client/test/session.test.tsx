import { expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { actDef } from "../../../../packages/core/src/index.ts";
import { Session } from "../../../../packages/shell/src/session/session.ts";
import { readSlot } from "../../../../packages/shell/src/session/save.ts";
import type { Shape } from "../engine.tsx";
import { game } from "../../content/index.ts";
import client from "../index.tsx";

it("resumes the same hand, then plays the same turn after a reload", () => {
  const slots = new Map<string, string>();
  const store = {
    getItem: (key: string) => slots.get(key) ?? null,
    setItem: (key: string, value: string) => slots.set(key, value),
    removeItem: (key: string) => slots.delete(key),
  };
  const setup = { seed: 1, difficulty: "regular", variant: null } as const;
  const session = Session.newRun<Shape>(client, setup, { mode: "run", store, profile: client.engine.profiles.fresh });
  const press = (what: RegExp) => expect(session.act(session.obs().legal.find((l) => what.test(l.key))?.key ?? "").ok).toBe(true);
  for (const what of [/^takeRelic:/, /^play:\d+:e1$/, /^play:\d+$/]) press(what);
  const loaded = readSlot<Shape>(store, { game: client.ns, schema: client.engine.schema, contentHash: client.engine.contentHash });
  if (loaded.kind !== "ok") throw new Error(loaded.kind);
  const resumed = Session.resume<Shape>(client, loaded.envelope, { store });
  expect(resumed.obs()).toEqual(session.obs());
  expect(resumed.act("endTurn:").ok).toBe(true);
  expect(session.act("endTurn:").ok).toBe(true);
  expect(resumed.obs()).toEqual(session.obs());
});

it("reads the payment before a card refunds energy", () => {
  const paid = client.facts.paid!;
  expect(paid("energy", [{ block: "play", label: "", children: [
    { e: "energy", delta: -1, after: 2 }, { e: "energy", delta: 1, after: 3 },
  ] }])).toBe(1);
  expect(paid("energy", [{ e: "energy", delta: 1, after: 4 }])).toBe(0);
  expect(paid("gold", [])).toBeUndefined();
});

it("no act ends on the same boss two runs in a row, or offers the same hard fight, across a reload of the page", () => {
  const { engine } = client;
  let profile = engine.profiles.fresh;
  let before: readonly string[] = [];
  for (let run = 1; run <= 6; run++) {
    const state: GameState = engine.newRun({ seed: run, difficulty: "hard", variant: null }, profile);
    const acts = ([2, 3] as const).map((act) => actDef(game, { ...state.run, act }));
    const met = acts.flatMap((a) => [a.boss.fallback, ...a.elites.map((l) => game.content.leads[l]!.target).flatMap((t) => (t.kind === "case" ? [t.case] : []))]);
    expect(met).toHaveLength(4);
    expect(met.filter((c) => before.includes(c))).toEqual([]);
    before = met;
    const over = { ...state, run: { ...state.run, closed: met } };
    profile = engine.profiles.parse(JSON.parse(JSON.stringify(engine.profiles.afterRun(profile, over, "won"))));
  }
});
