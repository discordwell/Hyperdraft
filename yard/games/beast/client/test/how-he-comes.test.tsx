// Each run is dealt one of three ways the Doorman fights at its end, and every map of it shows which (2026-12-24, asked
// for so): what is dealt and to whom, a run and a profile saved before there were three, and where the sign stands.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState, Profile } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE, profileAfterRun } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { DRAWN, WAYS } from "../../content/act3/ways.ts";
import { game } from "../../content/index.ts";
import type { GateWay } from "../../mechanics/types.ts";
import { GATE_WAYS } from "../../mechanics/types.ts";
import { BOSSES_LATER, atAct, comesBy } from "../acts.ts";
import { engine, goesOn } from "../engine.tsx";
import { wayOf } from "../how-he-comes.tsx";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";

const run = (n: number, profile: Profile = NEW_PROFILE): GameState => engine.newRun({ seed: n, difficulty: "regular", variant: null }, profile) as unknown as GameState;
const way = (s: GameState): GateWay | null => wayOf(engine.observe(s as never));
const { gates } = BOSSES_LATER.cases;
/** A profile as a page opened again reads it: written and read back. */
const reopened = (p: Profile): Profile => engine.profiles.parse(JSON.parse(JSON.stringify(p)));

describe("how the Doorman comes", () => {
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
});
