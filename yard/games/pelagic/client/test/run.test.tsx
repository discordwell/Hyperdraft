// The run's own pages (views.tsx, bar.tsx): where each place of a run is drawn, the catch on every page of the run
// (`screen.money-always-shown`), the keepsakes held as themselves and never as a count (LN2016), the slope's map on a
// phone in a box that scrolls down and never sideways (`screen.phone-fits`), and the ending either way. Every run here is
// the pack's own, played by the greedy player (runs.ts). From yard/:
//   node_modules/.bin/vitest run --config games/pelagic/client/vitest.config.ts test/run.test.tsx

import type { ReactNode } from "react";
import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { actionKey, legalActions, observe } from "../../../../packages/core/src/index.ts";
import type { ActionKey, DesignBox, Send, ShellState } from "../../../../packages/shell/src/game.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { boxOf } from "../../../../packages/shell/src/layout/screens.ts";
import { render, testStore } from "../../../../packages/shell/test/helpers.ts";
import { game } from "../../content/index.ts";
import { TERM } from "../../content/term-ids.ts";
import type { Model, Shape } from "../shape.tsx";
import { THING } from "../shape.tsx";
import { gangOf } from "../turn.tsx";
import { walk } from "./runs.ts";
import { WIKI_PAGES, hiddenFoe } from "./wiki-pages.ts";
import { SERVICE, route } from "../route.ts";
import { viewsOf } from "../views.tsx";

const box = (w: number, h: number): DesignBox => {
  const r = boxOf({ w, h }, ["desk", "phone"]);
  if (!r.ok) throw new Error(`no box at ${w}x${h}`);
  return r.box;
};
const DESK = box(1440, 900);
const PHONE_BOX = box(844, 390);
const send = (() => undefined) as Send<Shape>;
const views = viewsOf(null);

/** The model the views draw for a state of the pack: its observation, its legal actions, nothing picked up. */
function modelOf(s: GameState): Model {
  const o = observe(game, s);
  return {
    obs: { ...o, turn: null, plan: null, gang: gangOf(o), deck: null, ways: {}, unknown: null, unknownsMet: {}, won: null, foot: "boss-1", beatBy: null, away: false, hunts: 0, undoable: [] },
    shown: null,
    view: null,
    legal: legalActions(game, s).map((l) => ({ key: actionKey(l.action) as string as ActionKey, action: { t: "pack", action: l.action } as const })),
    local: { hand: null, arms: [], laid: 0, act: null, pick: null, scene: null, removal: false, kept: null, went: null, asked: [], asks: null, stirs: null },
    shell: { drawer: null, settings: { motion: "off" } } as unknown as ShellState,
  };
}

const drawn = (b: DesignBox, node: ReactNode): string => render(testStore().store, createElement(BoxContext.Provider, { value: b }, node));
const routeName = (m: Model): string => {
  const r = route(m);
  return r.view === "service" ? `service:${r.service}` : r.view;
};

/**
 * A won run: the first dev seed whose greedy walk wins. A fixed seed lost once the rules moved under it (seed 7 lost in
 * act 3 after the trunk's merge, T7 r2's fixer, 2026-12-20), and the pages a won run meets were read off a lost one.
 */
function wonWalk(): GameState[] {
  for (let n = 1; n <= 40; n++) {
    const states = [...walk(n)];
    const last = states[states.length - 1]!;
    if (last.screen.screen === "over" && observe(game, last).screen.view === "over" && (observe(game, last).screen as { readonly result: string }).result === "won") return states;
  }
  throw new Error("no dev seed's greedy walk wins a run");
}
const WON = wonWalk();
const pagesOf = (states: readonly GameState[]) => states.filter((s) => s.screen.screen !== "encounter" || s === states.find((x) => x.screen.screen === "encounter")).map(modelOf);
const PAGES = pagesOf(WON);

describe("the things of the pages between fights", () => {
  // T7 r2's lookers: the shop's heading, its keepsakes, BALANCE, the catch and the kit carried their pages on a box round
  // the anchor or under a bare id the wiki does not know, so their explanations had no way to the wiki (LN2094).
  it("name a page the wiki holds, on the anchor of their explanation, on every page and drawer at both forms", () => {
    let named = 0;
    const pages = PAGES.filter((m) => m.obs!.screen.view !== "encounter");
    for (const b of [DESK, PHONE_BOX])
      for (const m of pages) {
        const r = route(m);
        const View = r.view === "service" ? views.services![r.service] : r.view === "fight" ? null : views[r.view];
        if (View === null || View === undefined) continue;
        const drawers = Object.values(views.drawers ?? {});
        for (const html of [drawn(b, createElement(View, { model: m, box: b, send })), ...drawers.map((D) => drawn(b, createElement(D, { model: m, box: b, send })))])
          for (const [, tag, first = ""] of html.matchAll(/(<[a-z0-9]+\s[^>]*data-thing="[^"]*"[^>]*>)(?=(<[a-z0-9]+[^>]*>)?)/g)) {
            const page = /data-thing="([^"]+)"/.exec(tag!)![1]!;
            named++;
            // A stone of PRACTISE (slab.tsx) holds its card's words itself. A frame that says which card is in it (cards.tsx
            // `asItIs`) has the anchor of that same page right inside.
            const anchor = first.includes(`data-thing="${page}"`) ? first : tag;
            expect(anchor, `${routeName(m)} at ${b.form}: ${page} stands on no anchor of words`).toMatch(/ data-tip="| data-card="| data-slab="/);
            expect(WIKI_PAGES.has(page) || hiddenFoe(page), `${routeName(m)} at ${b.form}: ${page}`).toBe(true);
          }
      }
    expect(named).toBeGreaterThan(0);
    // The shop's heading has one, and its clean-out the same: the cleaners' page says what they take out.
    const shop = pages.find((m) => routeName(m) === `service:${SERVICE.fence}`);
    expect(shop, "a run that met the cleaners").toBeDefined();
    const html = drawn(DESK, createElement(views.services![SERVICE.fence]!, { model: shop!, box: DESK, send }));
    expect(html).toContain(`data-thing="${THING.term(TERM.cleaners)}"`);
  });
});
