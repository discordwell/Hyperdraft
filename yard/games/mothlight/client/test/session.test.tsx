import { expect, it } from "vitest";
import { Session } from "../../../../packages/shell/src/session/session.ts";
import { readSlot } from "../../../../packages/shell/src/session/save.ts";
import type { Shape } from "../engine.tsx";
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
  const first = (t: string) => session.obs().legal.find(l => l.action.t === t)!.key;
  for (const t of ["takeRelic", "travel", "play", "play"]) expect(session.act(first(t)).ok, t).toBe(true);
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
