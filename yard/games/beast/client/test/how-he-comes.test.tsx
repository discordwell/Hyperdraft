// Each run is dealt one of three ways the Doorman fights at its end, and every map of it shows which (2026-12-24, asked
// for so): what is dealt and to whom, a run and a profile saved before there were three, and where the sign stands.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState, Profile } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE, dealtAct, newRun, profileAfterRun, seed } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { DesignBox, GameShape, Rect } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { wideDrawer } from "../../../../packages/shell/src/ui/Drawer.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { WAYS } from "../../content/act3/ways.ts";
import { game } from "../../content/index.ts";
import type { GateWay } from "../../mechanics/types.ts";
import { GATE_WAYS } from "../../mechanics/types.ts";
import { BOSSES_LATER, atAct, comesBy, gameOf } from "../acts.ts";
import { corners, underCorners } from "../corners.ts";
import { engine, goesOn } from "../engine.tsx";
import { layerOf } from "../grid.tsx";
import { comesTip, placeOnLine, placeOnPlan, wayOf } from "../how-he-comes.tsx";
import client from "../index.tsx";
import { phoneRunLayout } from "../phone/pages.tsx";
import { barNeedsOf } from "../phone/views.tsx";
import { bossPageOf, deskPlanGeometry, rowsOf, sheetOf, stripPlanGeometry } from "../plan-lies.ts";
import type { PlanGeometry } from "../plan-lies.ts";
import type { Model, Shape } from "../shape.tsx";

const run = (n: number, profile: Profile = NEW_PROFILE): GameState => newRun(game, { seed: seed(n), difficulty: "regular", profile });
const way = (s: GameState): GateWay | null => wayOf(engine.observe(s as never));
const { gates } = BOSSES_LATER.cases;
/** A profile as a page opened again reads it: written and read back. */
const reopened = (p: Profile): Profile => engine.profiles.parse(JSON.parse(JSON.stringify(p)));

describe("how the Doorman comes", () => {
  it("is one of three from the first map of a run on, and the fight at its end is that one", () => {
    const dealt = Array.from({ length: 24 }, (_, n) => run(n + 1));
    expect(new Set(dealt.map(way))).toEqual(new Set(GATE_WAYS));
    for (const s of dealt) expect(dealtAct(gameOf(s).content.acts[2]!, s.run).boss.fallback).toBe(gates[way(s)!]);
  });

  it("is a way not met yet, while there is one, for a page opened again too", () => {
    // Regression (2026-12-24): the profile read back forgot what its runs had met, and one way could come run after run.
    for (let n = 1; n <= 12; n++) {
      let profile: Profile = NEW_PROFILE;
      const met: (GateWay | null)[] = [];
      for (let k = 0; k < 3; k++) {
        const s = run(100 * n + k, profile), comes = way(s)!;
        met.push(comes);
        s.run.closed.push(gates[comes]);
        profile = reopened(profileAfterRun(profile, s, game));
      }
      expect(new Set(met), `player ${n}`).toEqual(new Set(GATE_WAYS));
    }
  });

  it("is one of the two new ways for one who played before there were three", () => {
    for (let n = 1; n <= 12; n++) expect(way(run(n, reopened({ runsPlayed: 9, coldOpensSeen: [] })))).not.toBe("queue");
  });

  it("is today's fight in a run saved before there were three", () => {
    for (let n = 1; n <= 6; n++) {
      const s = { ...run(n), contentHash: "a build before" };
      delete (s.run.deal?.places[3] as { boss?: unknown } | undefined)?.boss;
      expect(way(goesOn(s)!)).toBe("queue");
    }
  });
});

// ---- the sign ---------------------------------------------------------------------------------------------------------

const boxAt = (w: number, h: number): DesignBox => {
  const b = boxFor({ w, h }, h < 500 ? "phone" : "desk");
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return b.box;
};
function pageOf(state: GameState, w: number, h: number): string {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(state as never);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: boxAt(w, h) }, createElement(Page, { box: boxAt(w, h) }))));
}
/** A run on its act's map, the scenes that open it told. */
function onMap(act: 1 | 2 | 3, w: GateWay): GameState {
  const s = act === 1 ? run(5) : atAct(run(5), act, 0, w);
  if (act === 1) comesBy(s.run, w);
  s.screen = { screen: "board" };
  delete (s.run.map as { scenes?: unknown }).scenes;
  return s;
}
const mapOf = (s: GameState) => {
  const obs = engine.observe(s as never);
  return { obs, map: layerOf({ obs, shown: obs, view: null, legal: engine.legal(obs), aim: null, rest: null, scene: 0, shell: {} } as unknown as Model).map! };
};
const inside = (a: Rect, b: Rect): boolean => a.x >= b.x && a.y >= b.y && a.x + a.w <= b.x + b.w && a.y + a.h <= b.y + b.h;
const meet = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe("his sign on a run's maps", () => {
  it.each([1, 2, 3] as const)("shows which of the three he is on Act %i's map, on a desk and on a phone, and says it to whoever points at him", (act) => {
    for (const w of GATE_WAYS) {
      const s = onMap(act, w);
      for (const [x, y] of [[1728, 934], [844, 390]] as const) {
        const tag = /<div[^>]*data-region="how-he-comes"[^>]*>/.exec(pageOf(s, x, y))?.[0] ?? "";
        expect(tag, `${w} at ${x}`).toContain(`data-comes="${w}"`);
        expect(tag).toContain(WAYS[w].says);
      }
    }
    expect(new Set(GATE_WAYS.map((w) => WAYS[w].says)).size).toBe(3);
  });

  it("tells the cards he lets in free, which the plan no longer writes", () => {
    const o = engine.observe(onMap(1, "chains") as never);
    expect(comesTip(o, "chains").line).toBe(`${WAYS.chains.says} He lets 25 cards in free, and each one over makes every hit of his 1 harder.`);
  });

  it("stands on the run's line on a desk", () => {
    for (const size of [{ w: 1728, h: 934 }, { w: 1440, h: 900 }, { w: 1024, h: 768 }]) {
      const at = placeOnLine(size), page = underCorners(size), { route } = corners(size);
      expect([at.x + at.w + page.x, at.y + at.h + page.y]).toEqual([route.x + route.w, route.y]);
    }
  });

  it("stands over no room of the plan and not over the last fight's page, on a desk and on a phone", () => {
    const { obs, map } = mapOf(run(5)), rows = rowsOf(map);
    const perRow = Array.from({ length: rows }, (_, r) => map.stops.filter((s) => (s.row ?? 0) === r).length);
    const last = map.stops.find((s) => s.row === rows - 1)!;
    const clear = (at: Rect, geometry: PlanGeometry, phone: boolean, where: string): void => {
      const sheet = sheetOf(map, geometry, game), on = (r: Rect): Rect => ({ ...r, x: r.x + sheet.paper.x, y: r.y + sheet.paper.y });
      for (const room of sheet.rooms.values()) expect(meet(at, on(room.box)), `${where}, ${room.id}`).toBe(false);
      expect(meet(at, on(bossPageOf(sheet, sheet.rooms.get(last.id)!, "The Counting Man", phone))), where).toBe(false);
    };
    for (const size of [{ w: 844, h: 390 }, { w: 667, h: 331 }]) {
      const { plan, geometry } = phoneRunLayout(size, { bar: barNeedsOf(obs), rows, perRow, rested: false });
      const at = placeOnPlan(map, geometry, game)!;
      expect(inside(at, plan)).toBe(true);
      expect(at.h, `at ${size.w}`).toBeGreaterThan(60);
      clear(at, geometry, true, `a phone of ${size.w}`);
    }
    for (const size of [{ w: 1665, h: 900 }, { w: 1440, h: 900 }, { w: 1024, h: 768 }]) {
      const page = underCorners(size);
      clear(placeOnLine(size), deskPlanGeometry(rows, page, { side: 56 }), false, `a desk of ${size.w}`);
      const drawer = stripPlanGeometry(rows, { w: 320, h: wideDrawer(size).h });
      clear(placeOnPlan(map, drawer, game)!, drawer, false, `the drawer of a desk of ${size.w}`);
    }
  });

  it("is read off a run whichever act it stands in", () => {
    const s = run(5);
    for (const w of GATE_WAYS) {
      comesBy(s.run, w);
      expect(way(s)).toBe(w);
    }
  });
});
