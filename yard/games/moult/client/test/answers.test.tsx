// What a play brings down on her on the spot is told before the press. A player hit the Trap-jaw and was not told that the
// jaws would go off at once (2026-12-23).

import { expect, it } from "vitest";
import type { CaseId } from "../../../../packages/core/src/index.ts";
import { createLog, newRun, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { Tried } from "../engine.tsx";
import { engine } from "../engine.tsx";

it("the jaws go off at the first hit, for as much as is told, and not at the second", () => {
  const start = newRun(game, { seed: seed(4), difficulty: "regular", relics: [], deck: Array.from({ length: 10 }, () => ({ card: "cut", upgraded: false })) } as never);
  startEncounter({ game, state: start, log: createLog(false) }, { caseId: "a1_trapjaw" as CaseId, soured: false, street: null });
  const cut = (state: typeof start) => {
    const o = engine.observe(state) as Tried, key = engine.legal(o).find((l) => l.key.startsWith("play:"))!.key, r = engine.step(state, key);
    if (!r.ok || o.screen.view !== "encounter") throw new Error("no Cut");
    const after = engine.observe(r.state).screen;
    return { told: Object.values(o.answers![key]!), took: after.view === "encounter" ? o.screen.block - after.block + (state.run.hp - r.state.run.hp) : null, state: r.state };
  };
  const first = cut(start), second = cut(first.state);
  expect(first.took).toBeGreaterThan(0);
  expect(first.told).toEqual([first.took]);
  expect(second).toMatchObject({ told: [], took: 0 });
});

// The Death-watch's ceiling was counted for the beast and not for her: the card that brings it down said nothing of the 29 (2026-12-23).
it("the ceiling a card brings down is told for her as well", () => {
  const start = newRun(game, { seed: seed(4), difficulty: "regular", relics: [], deck: Array.from({ length: 10 }, () => ({ card: "cut", upgraded: false })) } as never);
  startEncounter({ game, state: start, log: createLog(false) }, { caseId: "a2_deathwatch" as CaseId, soured: false, street: null });
  if (start.screen.screen !== "encounter") throw new Error("no fight");
  const { enc } = start.screen, foes = (enc.mech!["moult"] as unknown as { beasts: { foes: Record<number, { n: number }> } }).beasts.foes;
  enc.player.block = 5;
  const told = (): unknown => { const o = engine.observe(start) as Tried; return o.hers![engine.legal(o).find((l) => l.key.startsWith("play:"))!.key]; };
  expect(told()).toEqual({ health: 0, shell: 0 });
  foes[enc.enemies[0]!.uid]!.n = 7;
  const o = engine.observe(start), r = engine.step(start, engine.legal(o).find((l) => l.key.startsWith("play:"))!.key);
  if (!r.ok) throw new Error("no Cut");
  expect(start.run.hp - r.state.run.hp).toBeGreaterThan(0);
  expect(told()).toEqual({ health: start.run.hp - r.state.run.hp, shell: 5 });
});

it("a card held over the open Doorhead says whether it shuts it", () => {
  const start = newRun(game, { seed: seed(4), difficulty: "regular", relics: [], deck: Array.from({ length: 10 }, () => ({ card: "cut", upgraded: false })) } as never);
  startEncounter({ game, state: start, log: createLog(false) }, { caseId: "a3_embrasure" as CaseId, soured: false, street: null });
  if (start.screen.screen !== "encounter") throw new Error("no fight");
  const { player, enemies } = start.screen.enc, one = enemies.find((e) => (e.enemy as string) === "doorhead")!, door = one.uid;
  Object.assign(one, { block: 0, cursor: { ...one.cursor, taken: 2 }, intent: { ...one.intent, action: "butts" } });
  const says = (might: number) => {
    player.statuses.grit = might;
    return [...new Set(Object.values((engine.observe(start) as Tried).heeds!).filter((h) => h.foe === door).map((h) => h.says))];
  };
  expect([says(13), says(14)]).toEqual([["It stays open"], ["It shuts, and no blow comes"]]);
});
