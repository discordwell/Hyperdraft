// A kept run is told again step by step for its page, and nobody reads the forecast of a turn's end there.

import { expect, it, vi } from "vitest";
import type { RunLog } from "../../../../packages/protocol/src/index.ts";
import { stateHash } from "../../../../packages/protocol/src/runlog/hash.ts";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { tellRun } from "../../../../packages/shell/src/kept/tell.ts";
import { client } from "../index.tsx";
import type { LtState } from "../shape.tsx";

const asked = vi.hoisted(() => ({ times: 0 }));
vi.mock("../../mechanics/train/forecast.ts", async (real) => {
  const it = await real<typeof import("../../mechanics/train/forecast.ts")>();
  return { ...it, turnAhead: (...of: Parameters<typeof it.turnAhead>) => (asked.times++, it.turnAhead(...of)) };
});

// Regression (a player's won run of 266 steps, 2026-12-28): its page stood at "Reading the run" for a minute and a half, for
// each step of it had several turns played out ahead.
it("tells a kept run with no turn played out ahead", () => {
  const { engine } = client, setup = { seed: 7, difficulty: "regular" as const };
  const first = engine.newRun({ ...setup, variant: null }, engine.profiles.parse(null)) as LtState;
  const actions: { key: string }[] = [];
  let s = first, fought = 0;
  while (fought < 3) {
    const legal = engine.legal(engine.observe(s)).map((l) => String(l.key)), key = legal.find((k) => k.startsWith("endTurn:")) ?? legal[0]!;
    if (key.startsWith("endTurn:")) fought++;
    const r = engine.step(s, key as ActionKey);
    if (!r.ok) throw new Error(key);
    actions.push({ key });
    s = r.state as LtState;
  }
  const log = { header: { game: client.id, build: { schema: engine.schema, contentHash: engine.contentHash(null) }, setup, start: stateHash(first) }, actions, footer: null } as unknown as RunLog;
  asked.times = 0;
  const steps = tellRun(client as never, log, null);
  let at = steps.next();
  while (at.done !== true) at = steps.next();
  expect(at.value?.story).toMatchObject({ whole: true });
  expect(at.value!.story.stops.flatMap((x) => x.parts).some((p) => p.t === "fight" && p.turns.length > 0)).toBe(true);
  expect(asked.times).toBe(0);
  // The page of the fight itself has it as before.
  expect(engine.observe(s).fight).not.toBeNull();
  expect(asked.times).toBeGreaterThan(0);
});
