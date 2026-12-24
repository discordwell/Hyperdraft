// The plan before each room (LN676, the Mac's browser check of the hosted build, 2026-12-20): with only one way on, the
// run walked into the next room without showing the plan, twice in Act 1, for core goes straight on to a stop that is
// the one way on (WORDS.md rule 8). On a map a stretch with one way on is fine (LN379, the owner: "Look at the Slay the
// Spire maps"), so the plan waits for the press (content/map.ts `waits: ["rooms"]`; core run/map.ts `waitsAt`): every
// room after the act's first is entered by the player's own press on the plan. Act 1 walked on the pack with each fight
// won as it opens, from a few seeds. From yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/one-way.test.tsx

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, finishEncounter } from "../../../../packages/core/src/index.ts";
import type { ActionKey } from "../../../../packages/shell/src/game.ts";
import { game } from "../../content/index.ts";
import { engine } from "../engine.tsx";
import type { BeastState } from "../shape.tsx";

/** A fight won as it stands: the core closes it as won, and its rewards follow. */
function won(s: BeastState): BeastState {
  const t = cloneState(s as GameState);
  encSim({ game, state: t, log: createLog(false) }).enc.outcome = "victory";
  finishEncounter(encSim({ game, state: t, log: createLog(false) }));
  return t as BeastState;
}

type Moved = { readonly key: string; readonly from: string | null; readonly to: string | null };

/** Act 1 from a seed: every step that left the room he stood in, and every run page with one way on. */
function walk(seed: number): { readonly moved: readonly Moved[]; readonly oneWay: number } {
  let s = engine.newRun({ seed, difficulty: "regular", variant: null }, engine.profiles.fresh);
  const moved: Moved[] = [];
  let oneWay = 0;
  for (let i = 0; i < 400 && s.screen.screen !== "over" && s.run.act === 1; i++) {
    if (s.screen.screen === "encounter") {
      s = won(s);
      continue;
    }
    const legal = engine.legal(engine.observe(s));
    const travels = legal.filter((l) => l.action.t === "travel");
    if (s.screen.screen === "board" && travels.length === 1 && legal.length === 1) oneWay++;
    // On the plan, its first way on; a Rest room sleeps; elsewhere the page's first choice.
    const pick = travels[0] ?? legal.find((l) => l.action.t === "offDuty" && l.action.what === "rest") ?? legal[0];
    if (pick === undefined) throw new Error(`seed ${seed}: nothing to press on ${s.screen.screen}`);
    const r = engine.step(s, pick.key as ActionKey);
    if (!r.ok) throw new Error(`seed ${seed}: ${pick.key} was refused`);
    const from = s.run.map?.at ?? null;
    const to = r.state.run.map?.at ?? null;
    if (r.state.run.act === 1 && to !== from) moved.push({ key: pick.key as string, from, to });
    s = r.state;
  }
  return { moved, oneWay };
}

describe("the plan before each room (LN676)", () => {
  const walks = [3, 11, 29].map(walk);

  it("enters every room after the act's first by his own press on the plan", () => {
    for (const w of walks) {
      expect(w.moved.length).toBeGreaterThan(8);
      for (const m of w.moved) expect(m, `${m.from} to ${m.to}`).toMatchObject({ key: `travel:${m.to}` });
    }
  });

  it("shows the plan with one way on, the act's middle room, last guard post and boss among them", () => {
    for (const w of walks) expect(w.oneWay).toBeGreaterThanOrEqual(2);
  });
});
