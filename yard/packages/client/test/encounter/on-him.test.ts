// What stands on a man himself: the symbols laid on Captain Royce, how many he still asks, and the slot for a card that
// stops somebody. That what the page says comes true is truth/foretold.ts; these are places it does not look at.

import { beforeAll, describe, expect, it } from "vitest";
import type { EncounterView, GameState } from "@yard/core";
import { observe, parseSpendPayload, spendAction, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { start } from "../../../content-noir/test/verify/helpers.ts";
import { edit, enc as stateOf } from "../../../protocol/test/truth/helpers.ts";
import { EncounterFx } from "../../src/encounter/fx/fx.ts";
import { legalOf } from "../../src/shared/app/legal.ts";
import { stageReach } from "../../src/stage/reach.ts";
import { testStore } from "../shared/store-runs.ts";
import { sessionAt } from "../truth/held.ts";
import { assets, enc, render } from "./helpers.ts";

beforeAll(assets);

/** The fight as the enemies had one turn of it. */
function aTurnOn(s: GameState): GameState {
  const r = step(noir, s, spendAction([]));
  if (!r.ok) throw new Error("refused");
  return r.state;
}

/** Captain Royce alone with every other step full, and `laid` of the eight symbols on him, whatever they are. */
function royce(laid: number): GameState {
  const steps = (c: GameState) => stateOf(c).progress.beats.flatMap((b) => b.steps);
  const s = edit(start(noir, { case: "captain_royce", deck: ["jab", "duck", "snoop", "case_file", "sweet_talk", "jab", "duck", "jab", "duck", "jab"], hp: 70 }), (c) => {
    for (const st of steps(c)) if (st.key !== "defeat_captain_royce") Object.assign(st, { filled: true, placed: 3 });
    stateOf(c).enemies = stateOf(c).enemies.filter((x) => x.enemy === "captain_royce").map((x) => ({ ...x, hp: 48 }));
  });
  return edit(aTurnOn(s), (c) => void (steps(c).find((x) => x.key === "defeat_captain_royce")!.placed = laid));
}

function open(state: GameState, speed: "instant" | "normal" = "instant") {
  const t = testStore();
  t.store.setSettings({ speed });
  t.store.load(sessionAt(noir, state));
  t.clock.advance(1000);
  t.store.timeline.finish();
  return t;
}

describe("the symbols laid on Captain Royce", () => {
  // docs/yard/four-dollars/fights.md, rule 4: what a spend leaves to go is what it leaves, and it closes the case where it says 0.
  it("are counted over him: what each spend leaves to go is what it then leaves", () => {
    const state = royce(6), { store } = open(state);
    const left = (attr: string) => Number(new RegExp(`${attr}="(\\d+)"`).exec(render(store))?.[1] ?? 2);
    const said = legalOf(store.getSnapshot().obs, "endTurn").map((l) => {
      const { spend, optionalFirst } = parseSpendPayload(l.action.payload)!;
      store.setStaging(spend, optionalFirst);
      expect(left("data-laid-sign")).toBe(2);
      const r = step(noir, state, l.action);
      if (!r.ok) throw new Error("refused");
      const after = observe(noir, r.state).screen;
      const toGo = after.view === "encounter" ? after.enemies.find((e) => e.enemy === "captain_royce")!.lays!.toGo : 0;
      expect(left("data-laid-sign-then"), l.key).toBe(toGo);
      return toGo;
    });
    expect([...new Set(said)].sort()).toEqual([0, 1, 2]);
  });

  // Regressions (seen on film, 2026-12-24): they flew to his step's tile in the file, at the other end of the page from the
  // man who went down; and what he had no more room for hung over the clip under CASE CLOSED.
  it("fly to his chest, and none of them is left in the air once he is down", () => {
    const { store, clock } = open(royce(7), "normal");
    const v = enc(store), him = v.enemies.find((e) => e.enemy === "captain_royce")!.uid;
    stageReach(store).set({ step: () => 0, dash: () => 0, hand: () => null, face: () => null, struck: () => null, wall: () => null, hip: () => null, walks: () => null, strolls: () => 0, leaves: () => [], enters: () => {}, foot: () => null, chest: (who) => (who === him ? { x: 1200, y: 420, w: 120, h: 400, side: -1 } : null) });
    const fx = new EncounterFx(store, () => ({ x: 100, y: 100, w: 20, h: 20 }));
    fx.setScene(v, () => null, { x: 470, y: 400 }, { w: 152, h: 212 });
    store.setStaging([...v.hand].sort((a, b) => b.symbols.length - a.symbols.length).slice(0, 2).map((c) => c.uid), false);
    store.press(store.endTurnKey()!);
    const ends = new Set<string>();
    let most = 0, over = -1, still = 0;
    for (let t = 0; t < 5000 && store.timeline.busy(); t += 20) {
      clock.advance(20);
      const tokens = fx.active().flatMap((it) => (it.kind === "token" ? [it] : [])), waits = tokens.filter((it) => it.step === null).length;
      for (const { flight } of tokens) if (flight !== null) ends.add(`${flight.to.x + flight.to.w / 2},${flight.to.y + flight.to.h / 2}`);
      most = Math.max(most, waits);
      if (over < 0 && fx.getEnding() !== null) over = t;
      if (over >= 0 && t > over + 400) still = Math.max(still, waits);
    }
    expect([most > 1, over >= 0, still]).toEqual([true, true, 0]);
    expect(ends).toContain("1200,420");
  });
});

// Regression (found on the page, 2026-12-24): it stood beside the pause of one whom the card just put on the case makes Hesitate.
it("whoever will Hesitate for the step your pitch fills has no slot for a card that stops him: Matron Pruce and her charts", () => {
  const { store } = open(edit(aTurnOn(start(noir, { case: "the_quiet_house", deck: Array<string>(12).fill("case_file"), hp: 70 })), (c) => {
    const charts = stateOf(c).progress.beats.flatMap((b) => b.steps).find((st) => st.key === "the_charts")!;
    charts.placed = (charts.def.goals.find((g) => g.goal === "symbols") as { count: number }).count - 1;
  }));
  const slot = `data-answer-of="${enc(store).enemies.find((e) => e.answer?.symbol === "key")!.uid}"`;
  expect(render(store)).toContain(slot);
  store.setStaging([enc(store).hand[0]!.uid], false);
  expect(render(store)).not.toContain(slot);
});
