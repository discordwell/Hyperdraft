// A kept run is told again step by step for its page, and nobody reads the forecast of a turn's end there.

import { expect, it } from "vitest";
import type { RunLog } from "../../../../packages/protocol/src/index.ts";
import { stateHash } from "../../../../packages/protocol/src/runlog/hash.ts";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { tellRun } from "../../../../packages/shell/src/kept/tell.ts";
import { client } from "../index.tsx";
import type { LtState } from "../shape.tsx";

// Regression (a player's won run of 266 steps, 2026-12-28): its page stood at "Reading the run" for a minute and a half, for
// each step of it had several turns played out ahead.
it("tells a kept run with no turn played out ahead", () => {
  const { engine } = client, setup = { seed: 7, difficulty: "regular" as const };
  const states = [engine.newRun({ ...setup, variant: null }, engine.profiles.parse(null)) as LtState], actions: { key: string }[] = [];
  for (let ended = 0; ended < 3; ) {
    const s = states.at(-1)!, legal = engine.legal(engine.observe(s)).map((l) => String(l.key)), key = legal.find((k) => k.startsWith("endTurn:")) ?? legal[0]!;
    if (key.startsWith("endTurn:")) ended++;
    const r = engine.step(s, key as ActionKey);
    if (!r.ok) throw new Error(key);
    actions.push({ key });
    states.push(r.state as LtState);
  }

  // Nobody asks for the fight's own facts, where the turns played out ahead are.
  let asked = 0;
  const watched = { ...client, engine: { ...engine, observe: (s: LtState) => Object.defineProperty(engine.observe(s), "fight", { get: () => (asked++, null) }) } };
  const log = { header: { game: client.id, build: { schema: engine.schema, contentHash: engine.contentHash(null) }, setup, start: stateHash(states[0]!) }, actions, footer: null } as unknown as RunLog;
  const steps = tellRun(watched as never, log, null);
  let at = steps.next();
  while (at.done !== true) at = steps.next();
  expect(at.value?.story).toMatchObject({ whole: true });
  expect(at.value!.story.stops.flatMap((x) => x.parts).some((p) => p.t === "fight" && p.turns.length > 0)).toBe(true);
  expect(asked).toBe(0);

  // And a state that is looked at has not worked them out for all that: they cost their time as they are read, and are there then.
  const took = (does: () => void): number => { const from = performance.now(); does(); return performance.now() - from; };
  const inFight = states.filter((s) => s.inner.screen.screen === "encounter");
  let seen: ReturnType<typeof engine.observe>[] = [];
  const looks = took(() => void (seen = inFight.map((s) => engine.observe(s)))), reads = took(() => expect(seen.every((o) => o.fight !== null)).toBe(true));
  expect(reads).toBeGreaterThan(looks / 10);
});
