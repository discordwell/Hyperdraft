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
import { COL_W } from "../phone/pages.tsx";
import { PHONE_SIZES, textW } from "../phone/rect.tsx";
import type { BeastState, Shape } from "../shape.tsx";
import { VALUE } from "../shape.tsx";
import { paidAll, paidTitle } from "../views.tsx";

afterEach(() => setInputKind("mouse", undefined));

const [DEV] = seedsOf("dev", 1);
const CASE = (key: string): CaseId => caseId(`beast_${key}`);

/** The room's fight on a run's plan, won with every thing it holds behind one door: its reward page follows. */
function wonIn(key: string, heads?: readonly number[]): GameState {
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
  s.cells = (heads ?? [kinds.length]).map((n) => ({ heads: n, kinds: kinds.slice(0, 1), classes: ["safe" as const], row: 1, hundred: false }));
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

// Regression (2026-12-21): after a Hard fight three cells' squares ran past the phone's column at both ends, so the row
// ended at "=" and the coins, and the pay was not on the page.
describe("the phone's pay row, by how many cells paid", () => {
  const said = (room: string, heads: readonly number[], size: Size): string => {
    const markup = phonePage(wonIn(room, heads), size), from = markup.indexOf('data-paid=""'), tier = markup.indexOf("data-paid-tier");
    const row = markup.slice(from, tier < 0 ? markup.indexOf("</div>", from) : tier);
    return row.slice(row.indexOf(">") + 1, row.lastIndexOf("<")).replace(/<title>.*?<\/title>/g, "").replace(/<[^>]*>/g, "");
  };
  it("says two cells' squares, what up to four paid, and past that how many paid, and always the pay", () => {
    for (const size of PHONE_SIZES) {
      expect(said("drain", [2, 1], size)).toBe("2×2+1×1=+5");
      expect(said("drain", [1, 1, 1], size)).toBe("1+1+1=+3");
      expect(said("drain", [3, 2, 1, 1], size)).toBe("9+4+1+1=+15");
      expect(said("drain", [1, 1, 1, 1, 1, 1], size)).toBe("×6=+6");
    }
  });
  // Regression (played by finger, 2026-12-23): the sum of two cells and a bonus lay on their last numbers.
  it("leaves the sum its own place beside the cells and what else paid", () => {
    for (const [heads, row] of [[[3], "3×3=9"], [[2, 1], "4+1=5"], [[4, 3, 3], "16+9+9=34"], [[3, 2, 1, 1], "×4=15"]] as const) {
      expect(said("eyes", heads, PHONE_SIZES[0]!)).toBe(row);
      const marks = 14 + 2 * (heads.length + 2) + 2 * (heads.length - 1), sum = 6 + textW(3, 22, "digits");
      expect(marks + textW(row.length, 13, "digits") + sum, row).toBeLessThanOrEqual(COL_W);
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
    const state = wonIn("drain");
    for (const size of PHONE_SIZES) {
      const markup = phonePage(state, size);
      expect(markup, `${size.w}x${size.h}`).toContain("data-paid=");
      expect(markup, `${size.w}x${size.h}`).not.toContain("data-paid-tier");
    }
  });
});

// Regression (the first player, shot 0087, 2026-12-22): what a room's bonus paid stood nowhere on the page.
describe("the phone's reward page after a room's bonus", () => {
  it("draws the bonus under the cells' pay by its mark, and its words say the sum the purse gained", () => {
    const state = wonIn("laundry");
    const paid = engine.observe(state).paid!;
    expect(paidAll(paid)).toBe(state.run.gold - game.content.economy.startGold);
    for (const size of PHONE_SIZES) {
      const markup = phonePage(state, size);
      expect(markup, `${size.w}x${size.h}`).toContain(`data-value-of="${VALUE.paidExtra(0)}">${paid.extra![0]!.n}<`);
      expect(markup, `${size.w}x${size.h}`).toContain(attr(paidTitle(paid)));
    }
  });

  // Regression (2026-12-22): with more than one part past the cells the phone said "And more", and no number was the purse's.
  it("draws a mark and a number for each part where there are more, and last all the purse gained", () => {
    const state = wonIn("laundry");
    const cells = engine.observe(state).paid!;
    const dared = { ...state, run: { ...state.run, mech: { ...state.run.mech, dare: { ...(state.run.mech!["dare"] as object), paid: 10 } } } } as typeof state;
    for (const size of PHONE_SIZES) {
      const markup = phonePage(dared, size);
      expect([...markup.matchAll(/data-paid-extra="([^"]*)"/g)].map((x) => x[1])).toEqual(["Dares won", attr(cells.extra![0]!.name)]);
      expect(markup, `${size.w}x${size.h}`).toContain(`data-value-of="${VALUE.paidAll}">${paidAll(cells) + 10}<`);
    }
    // The sum of both, with one part too.
    expect(phonePage(state, PHONE_SIZES[0]!)).toContain(`data-value-of="${VALUE.paidAll}">${paidAll(cells)}<`);
  });
});
