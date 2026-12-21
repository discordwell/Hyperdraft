// What a Hard fight and a floor's boss pay on top of their cells, on the phone's reward page (LN540; the desk's is
// tier-paid.test.tsx). Regression (beast-wiki mend r2, 2026-12-20, after the lane's A4 r2 joined this branch): the
// phone drew the cells' pay alone, so after a Hard fight the money rose by more than the page said.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/phone-tier.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import type { CaseId, GameState } from "../../../../packages/core/src/index.ts";
import { caseId, cloneState, createLog, encSim, finishEncounter, newRun, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import type { GameShape, Size } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { setInputKind } from "../../../../packages/shell/src/app/input.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { seedsOf } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import type { CageState } from "../../mechanics/types.ts";
import { CAGE } from "../../mechanics/types.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import { PHONE_SIZES } from "../phone/rect.tsx";
import type { BeastState, Shape } from "../shape.tsx";
import { VALUE } from "../shape.tsx";
import { paidTitle } from "../views.tsx";

afterEach(() => setInputKind("mouse", undefined));

const [DEV] = seedsOf("dev", 1);
const CASE = (key: string): CaseId => caseId(`beast_${key}`);

/** The room's fight on a run's plan, won with every thing it holds behind one door: its reward page follows. */
function wonIn(key: string): GameState {
  const state = cloneState(newRun(game, { seed: seed(DEV!), difficulty: "regular" }));
  const map = state.run.map!;
  const first = map.stops.find((x) => x.row === 0)!;
  map.at = first.id;
  map.taken.push(first.id);
  state.run.closed.push(CASE("lockers"));
  state.run.act = game.content.cases[CASE(key)]!.act;
  startEncounter({ game, state, log: createLog(false) }, { caseId: CASE(key), soured: false, street: { act: state.run.act, day: 1 } });
  const es = encSim({ game, state, log: createLog(false) });
  const s = es.enc.mech![CAGE] as unknown as CageState;
  const kinds = es.enc.enemies.map((e) => e.enemy as string);
  s.cells = [{ heads: kinds.length, kinds, classes: kinds.map(() => "safe" as const), row: 1, hundred: false }];
  s.cornered = {};
  es.enc.outcome = "victory";
  finishEncounter(es);
  return state;
}

/** The reward page over `state` on a phone's box of `size`, under a finger. */
function phonePage(state: GameState, size: Size): string {
  setInputKind("touch", undefined);
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(JSON.parse(JSON.stringify(state)) as BeastState);
  const b = boxFor(size, "phone");
  if (!b.ok || b.box.form !== "phone") throw new Error(`no phone box at ${size.w} by ${size.h}`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
}

const attr = (s: string): string => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");

describe("the phone's reward page after a Hard fight", () => {
  it("draws what the Hard fight paid on top of its cells, at every size a phone is held at", () => {
    const state = wonIn("eyes");
    const paid = engine.observe(state).paid!;
    const gold = game.content.economy.gold.elite;
    const { min, max } = typeof gold === "number" ? { min: gold, max: gold } : gold;
    expect(paid.tier).toMatchObject({ of: "elite", lo: min, hi: max });
    expect(paid.tier!.n).toBeGreaterThanOrEqual(min);
    expect(paid.tier!.n).toBeLessThanOrEqual(max);
    for (const size of PHONE_SIZES) {
      const markup = phonePage(state, size);
      expect(markup, `${size.w}x${size.h}`).toContain('data-paid-tier="elite"');
      expect(markup, `${size.w}x${size.h}`).toContain(`data-value-of="${VALUE.paidTier}">${paid.tier!.n}<`);
      expect(markup, `${size.w}x${size.h}`).toContain(`aria-label="${attr(paidTitle(paid))}"`);
    }
  });
});

describe("the phone's reward page after a floor's boss", () => {
  it("draws what the boss paid on top of its cells", () => {
    const state = wonIn("boss");
    const paid = engine.observe(state).paid!;
    expect(paid.tier?.of).toBe("boss");
    for (const size of PHONE_SIZES) expect(phonePage(state, size), `${size.w}x${size.h}`).toContain('data-paid-tier="boss"');
  });
});

describe("the phone's reward page after a plain fight", () => {
  it("draws the cells' pay alone", () => {
    const state = wonIn("guards");
    for (const size of PHONE_SIZES) {
      const markup = phonePage(state, size);
      expect(markup, `${size.w}x${size.h}`).toContain("data-paid=");
      expect(markup, `${size.w}x${size.h}`).not.toContain("data-paid-tier");
    }
  });
});
