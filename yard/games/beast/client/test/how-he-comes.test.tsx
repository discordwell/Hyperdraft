// Each run is dealt one of three ways the Doorman fights at its end, and every map of it shows which (2026-12-24, asked
// for so): what is dealt and to whom, a run and a profile saved before there were three, and where the sign stands.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState, Profile } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE, dealtAct, profileAfterRun } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { DesignBox, GameShape, Rect } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { DRAWN, WAYS } from "../../content/act3/ways.ts";
import { game } from "../../content/index.ts";
import type { GateWay } from "../../mechanics/types.ts";
import { GATE_WAYS } from "../../mechanics/types.ts";
import { BOSSES_LATER, atAct, comesBy, gameOf } from "../acts.ts";
import { corners, underCorners } from "../corners.ts";
import { engine, goesOn } from "../engine.tsx";
import { layerOf } from "../grid.tsx";
import { comesTip } from "../boss-says.ts";
import { placeOnLine, placeOnPlan, wayOf } from "../how-he-comes.tsx";
import client from "../index.tsx";
import { phoneRunLayout } from "../phone/pages.tsx";
import { barNeedsOf } from "../phone/views.tsx";
import { bossPageOf, deskPlanGeometry, rowsOf, sheetOf } from "../plan-lies.ts";
import type { PlanGeometry } from "../plan-lies.ts";
import type { Model, Shape } from "../shape.tsx";

const run = (n: number, profile: Profile = NEW_PROFILE): GameState => engine.newRun({ seed: n, difficulty: "regular", variant: null }, profile) as unknown as GameState;
const way = (s: GameState): GateWay | null => wayOf(engine.observe(s as never));
const { gates } = BOSSES_LATER.cases;
/** A profile as a page opened again reads it: written and read back. */
const reopened = (p: Profile): Profile => engine.profiles.parse(JSON.parse(JSON.stringify(p)));

describe("how the Doorman comes", () => {
  it("is one of the ways he is drawn in from the first map of a run on, and the fight at its end is that one", () => {
    const dealt = Array.from({ length: 24 }, (_, n) => run(n + 1));
    expect(new Set(dealt.map(way))).toEqual(new Set(DRAWN));
    for (const s of dealt) expect(dealtAct(gameOf(s).content.acts[2]!, s.run).boss.fallback).toBe(gates[way(s)!]);
  });

  it("is a way not met yet, while there is one, for a page opened again too", () => {
    // Regression (2026-12-24): the profile read back forgot what its runs had met, and one way could come run after run.
    for (let n = 1; n <= 12; n++) {
      let profile: Profile = NEW_PROFILE;
      const met: (GateWay | null)[] = [];
      for (let k = 0; k < DRAWN.length; k++) {
        const s = run(100 * n + k, profile), comes = way(s)!;
        met.push(comes);
        s.run.closed.push(gates[comes]);
        profile = reopened(profileAfterRun(profile, s, game));
      }
      expect(new Set(met), `player ${n}`).toEqual(new Set(DRAWN));
    }
  });

  it("is a new way for one who played before there were three, once there is one", () => {
    for (let n = 1; n <= 12; n++) expect(way(run(n, reopened({ runsPlayed: 9, coldOpensSeen: [] }))) === "queue").toBe(DRAWN.length === 1);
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
    expect(comesTip(gameOf(onMap(1, "chains")), "chains").line).toBe(`${WAYS.chains.says} He lets 25 cards in free, and each one over makes every hit of his 1 harder.`);
  });

  // Regression (2026-12-24): his paper, his stop and his picture on Act 3's map said three things, and only the picture how he plays.
  it("says on his paper and on his stop what his picture says, on a desk and on a phone", () => {
    for (const w of GATE_WAYS) {
      const s = onMap(3, w);
      for (const [x, y] of [[1728, 934], [844, 390]] as const) {
        const html = pageOf(s, x, y);
        const said = [/<[^>]*data-region="how-he-comes"[^>]*>/, /<[^>]*data-boss-page="[^>]*>/, /<[^>]*data-stop-kind="last"[^>]*>/].map((tag) => {
          const t = tag.exec(html)?.[0] ?? "";
          return [/data-tip="([^"]*)"/.exec(t)?.[1], /data-tip-line="([^"]*)"/.exec(t)?.[1]];
        });
        expect(said[0]![1], `${w} at ${x}`).toContain(WAYS[w].says);
        expect(said, `${w} at ${x}`).toEqual([said[0], said[0], said[0]]);
      }
    }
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
      const sheet = sheetOf(map, geometry), on = (r: Rect): Rect => ({ ...r, x: r.x + sheet.paper.x, y: r.y + sheet.paper.y });
      for (const room of sheet.rooms.values()) expect(meet(at, on(room.box)), `${where}, ${room.id}`).toBe(false);
      expect(meet(at, on(bossPageOf(sheet, sheet.rooms.get(last.id)!, "The Counting Man", phone))), where).toBe(false);
    };
    for (const size of [{ w: 844, h: 390 }, { w: 667, h: 331 }]) {
      const { plan, geometry } = phoneRunLayout(size, { bar: barNeedsOf(obs), rows, perRow, rested: false });
      const at = placeOnPlan(map, geometry)!;
      expect(inside(at, plan)).toBe(true);
      expect(at.h, `at ${size.w}`).toBeGreaterThan(60);
      clear(at, geometry, true, `a phone of ${size.w}`);
    }
    for (const size of [{ w: 1665, h: 900 }, { w: 1440, h: 900 }, { w: 1024, h: 768 }]) {
      const page = underCorners(size);
      clear(placeOnLine(size), deskPlanGeometry(rows, page, { side: 56 }), false, `a desk of ${size.w}`);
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
