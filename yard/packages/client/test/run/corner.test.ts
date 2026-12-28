// The corner of every page of a run (shared/ui/Corner.tsx): the same signs in the same order, over whatever is open, and the
// map over whatever he is at, with the page under it as it was.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, expect, it } from "vitest";
import type { Observation } from "@yard/core";
import { noir } from "@yard/content-noir";
import { Screen } from "../../src/shared/app/App.tsx";
import { leaves } from "../../src/shared/app/air.ts";
import { StoreContext } from "../../src/shared/app/context.tsx";
import type { Store } from "../../src/shared/app/store.ts";
import { exampleSession, firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
import { FrameContext } from "../../src/shared/layout/phone.ts";
import type { Frame } from "../../src/shared/layout/screens.ts";
import { Corner } from "../../src/shared/ui/Corner.tsx";
import { Drawers } from "../../src/run/drawers/Drawers.tsx";
import { assets, frameAt, phoneFrame, tagsWith } from "../encounter/helpers.ts";
import { frameSessions } from "../shared/frames.ts";
import { testStore } from "../shared/store-runs.ts";

beforeAll(assets);

const FIVE = ["deck", "map", "rules", "sound", "settings"], DESK = frameAt(1728, 934);

/** The page as App draws it: the screen, the corner, and what is open. */
function page(store: Store, frame: Frame = DESK): string {
  const layers = [createElement(Screen, { key: "screen", frame }), createElement(Corner, { key: "corner", over: null }), createElement(Drawers, { key: "drawers", kind: store.getSnapshot().drawer })];
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(FrameContext.Provider, { value: frame }, ...layers)));
}
const corner = (markup: string): string[] => [...markup.slice(markup.indexOf('data-region="corner"')).matchAll(/class="paper-tab" data-control="([a-z]+)"/g)].map((m) => m[1]!);

/** Which kind of page of a run a state is. */
const kindOf = ({ screen: s }: Observation): string => (s.view === "reward" ? `reward: ${s.choice.choice}` : s.view === "board" ? (s.caller !== undefined ? "caller" : "morning") : s.view === "encounter" && s.pending !== null ? "case, asked" : s.view);

// The owner, 2026-12-23: the signs stand on every page of a run, in this order.
it("has the deck, the map, the wiki, the sound and the menu on every kind of page, and the map over it shows where he is, offers nothing, and leaves the page as it was", () => {
  const seen = new Set<string>();
  for (const { session, obs } of frameSessions((o) => o.screen.view !== "over")) {
    const kind = kindOf(obs);
    if (seen.has(kind)) continue;
    seen.add(kind);
    const { store, clock } = testStore();
    store.load(session);
    store.timeline.finish();
    clock.advance(400);
    // Something in his hand: a card he raised, one of three he turned to.
    const pick = obs.legal.find((l) => l.action.t !== "endTurn");
    if (obs.screen.view === "encounter" && obs.screen.pending === null) store.select(obs.screen.hand[0]?.uid ?? null);
    else if (obs.screen.view === "reward" && pick !== undefined) store.pickUp(pick.key);
    const drawn = page(store), was = store.getSnapshot();
    expect([corner(drawn).slice(-5), corner(page(store, phoneFrame())).slice(-5)], kind).toEqual([FIVE, FIVE]);
    store.toggleMap();
    // Between two cases it is the wall map itself.
    if (kind === "morning") expect(store.getSnapshot().hub.at).toBe("map");
    else {
      const up = page(store), map = up.slice(up.indexOf('data-region="map-over"'));
      expect([up.split('data-region="map-over"').length, up.split('data-here="').length, corner(up).slice(-5)], kind).toEqual([2, 2, FIVE]);
      expect(map, `${kind}: nothing on it can be chosen`).not.toMatch(/data-action|data-ask-off|data-move-on/);
    }
    store.toggleMap();
    expect(store.getSnapshot(), kind).toEqual(was);
    expect(page(store), `${kind}: drawn as it was`).toBe(drawn);
  }
  expect([...seen]).toEqual(expect.arrayContaining(["encounter", "reward: card", "fence", "study", "morning"]));
});

// Regression (somebody with a phone who opened the map over every page, 2026-12-24): the deck's paper, the casebook's and the
// menu's lay over all four, so the press that brought them did not take them away and no map could be reached.
it("lies over whatever is open, on a phone as on a desk, and what is open leaves it room; the casebook is in a phone's menu", () => {
  const { store } = testStore();
  store.load(firstTurnSession(noir, "the_tin_derby"));
  const z = (markup: string) => /z-index:([^;"]+)/.exec(tagsWith(markup, { "data-region": "corner" })[0]!)![1]!;
  expect([corner(page(store)), corner(page(store, phoneFrame()))]).toEqual([["casebook", ...FIVE], FIVE]);
  for (const frame of [DESK, phoneFrame()])
    for (const kind of [null, "deck", "draw", "casebook", "help", "settings", "map"] as const) {
      store.openDrawer(kind);
      const up = page(store, frame);
      if (kind === null) expect(z(up)).not.toContain("--z-dialog");
      else expect(z(up), `${kind} (${frame.form})`).toBe("calc(var(--z-dialog) + 1)");
      if (kind !== null && kind !== "map") expect(up, `${kind} (${frame.form}): room at its head`).toMatch(/padding-right:calc\([^;]*var\(--his-(signs|tabs)\)/);
      if (kind === "settings" && frame !== DESK) expect(tagsWith(up, { "data-control": "casebook" })).toHaveLength(1);
    }
});

// Regression: the leaf had a night's whole rest at once, while the large bar beside it still filled.
it("leaves out of his health what is still on its way to it, and has it as it lands", () => {
  const { store } = testStore();
  store.load(exampleSession(noir, "a-full-board", 0));
  const says = () => Number(/class="leaf-hp" data-hp="(\d+)"/.exec(page(store))?.[1]), whole = says(), lands = leaves("heart", 18);
  const seen = [says()];
  for (const n of [10, undefined]) { lands(n); seen.push(says()); }
  expect(seen).toEqual([whole - 18, whole - 8, whole]);
});
