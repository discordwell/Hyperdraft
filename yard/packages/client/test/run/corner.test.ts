// The corner of every page of a run (shared/ui/Corner.tsx): the same signs in the same order, and the map over whatever
// he is at, with the page under it as it was.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it } from "vitest";
import type { Observation } from "@yard/core";
import { noir } from "@yard/content-noir";
import { Screen } from "../../src/shared/app/App.tsx";
import { beatOf } from "../../src/shared/app/seam.ts";
import { StoreContext } from "../../src/shared/app/context.tsx";
import type { Store } from "../../src/shared/app/store.ts";
import { leaves } from "../../src/shared/app/air.ts";
import { exampleSession, firstTurnSession, seamSession } from "../../src/shared/hooks/fixtures.ts";
import { FrameContext } from "../../src/shared/layout/phone.ts";
import type { Frame } from "../../src/shared/layout/screens.ts";
import { hisPlaces } from "../../src/shared/layout/his.ts";
import { Corner } from "../../src/shared/ui/Corner.tsx";
import { Drawers } from "../../src/run/drawers/Drawers.tsx";
import { mapSheet } from "../../src/run/hub/MapOver.tsx";
import { Beats } from "../../src/run/Seam.tsx";
import { assets, frameAt, phoneFrame, tagsWith } from "../encounter/helpers.ts";
import { frameSessions } from "../shared/frames.ts";
import { testStore } from "../shared/store-runs.ts";

beforeAll(assets);

const FOUR = ["deck", "map", "rules", "settings"];

/** The page as App draws it: the screen, what plays over it, the corner, and what is open. */
function page(store: Store, frame: Frame = frameAt(1728, 934)): string {
  const s = store.getSnapshot();
  const layers = [
    createElement(Screen, { key: "screen", frame }),
    createElement(Beats, { key: "beats", beat: beatOf(s.seam, s.cutscene), next: () => undefined }),
    createElement(Corner, { key: "corner", over: null }),
    createElement(Drawers, { key: "drawers", kind: s.drawer }),
  ];
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(FrameContext.Provider, { value: frame }, ...layers)));
}

const corner = (markup: string): string[] => {
  const from = markup.indexOf('data-region="corner"');
  return from < 0 ? [] : [...markup.slice(from).matchAll(/class="paper-tab" data-control="([a-z]+)"/g)].map((m) => m[1]!);
};

/** Which kind of page of a run a state is. */
function kindOf(o: Observation): string {
  const s = o.screen;
  if (s.view === "reward") return `reward: ${s.choice.choice}`;
  if (s.view === "study") return s.paid === true ? "upgrade paid" : "study";
  if (s.view === "board") return s.caller !== undefined ? "caller" : s.door !== undefined ? "at the door" : "morning";
  return s.view === "encounter" && s.pending !== null ? "case, asked" : s.view === "encounter" ? "case" : s.view;
}

/** What he had done on the page, and all the rules know. */
function asItWas(store: Store): string {
  const { drawer: _open, ...s } = store.getSnapshot();
  return JSON.stringify([s.screen, s.obs, s.shown, s.hub, s.ask, s.selected, s.staging, s.pickedUp, s.removal, s.aiming, s.seam, s.cutscene, s.reading, s.page]);
}

/** Opens the map over the page, looks at it, and goes back by the same press. */
function looksAtTheMap(store: Store, name: string): void {
  const before = asItWas(store);
  const drawn = page(store);
  store.toggleMap();
  const up = page(store);
  expect(store.getSnapshot().drawer, `${name}: the map is over the page`).toBe("map");
  expect(tagsWith(up, { "data-region": "map-over" }), `${name}: the map`).toHaveLength(1);
  expect(up.match(/data-here="/g), `${name}: where he is`).toHaveLength(1);
  const map = up.slice(up.indexOf('data-region="map-over"'));
  expect(map, `${name}: nothing on it can be chosen`).not.toMatch(/data-action|data-ask-off|data-move-on/);
  expect(corner(up).slice(-4), `${name}: the signs beside it`).toEqual(FOUR);
  store.toggleMap();
  expect(store.getSnapshot().drawer).toBeNull();
  expect(asItWas(store), `${name}: the page as it was`).toBe(before);
  expect(page(store), `${name}: drawn as it was`).toBe(drawn);
}

describe("the corner of every page of a run", () => {
  it("has the deck, the map, the wiki and the menu, in this order, and the map leaves the page as it was", () => {
    const seen = new Map<string, number>();
    for (const { session, obs, frame } of frameSessions((o) => o.screen.view !== "over")) {
      const kind = `${kindOf(obs)}, act ${obs.run.act}`;
      if ((seen.get(kind) ?? 0) >= 2) continue;
      seen.set(kind, (seen.get(kind) ?? 0) + 1);
      const name = `${kind} (${frame.id})`;
      const { store, clock } = testStore();
      store.load(session);
      store.timeline.finish();
      clock.advance(400);
      expect(corner(page(store)).slice(-4), name).toEqual(FOUR);
      expect(corner(page(store, phoneFrame())).slice(-4), `${name}, on a phone`).toEqual(FOUR);
      // Something in hand on the page, where it has something to take up: a card he raised, one of three he turned to.
      const card = obs.screen.view === "encounter" && obs.screen.pending === null ? obs.screen.hand[0] : undefined;
      if (card !== undefined) store.select(card.uid);
      const pick = obs.legal.find((l) => l.action.t !== "endTurn");
      if (obs.screen.view === "reward" && pick !== undefined) store.pickUp(pick.key);
      const home = obs.screen.view === "board" && obs.screen.caller === undefined;
      if (!home) looksAtTheMap(store, name);
    }
    const kinds = new Set([...seen.keys()].map((k) => k.replace(/, act \d$/, "")));
    expect([...kinds]).toEqual(expect.arrayContaining(["case", "reward: card", "fence", "study", "morning"]));
  }, 120_000);

  it("goes to the wall map itself between cases, and back to where he was", () => {
    const morning = [...frameSessions((o) => kindOf(o) === "morning" && o.screen.view === "board" && o.screen.leads.length > 1)][0]!;
    const { store } = testStore();
    store.load(morning.session);
    store.goHub({ at: "file" });
    store.toggleMap();
    expect([store.getSnapshot().hub.at, store.getSnapshot().drawer]).toEqual(["map", null]);
    expect(corner(page(store)).slice(-4)).toEqual(FOUR);
    store.toggleMap();
    expect(store.getSnapshot().hub.at).toBe("file");
    // His deck over the office: the map takes its place, and is the wall map.
    store.openDrawer("deck");
    store.toggleMap();
    expect([store.getSnapshot().hub.at, store.getSnapshot().drawer]).toEqual(["map", null]);
    store.toggleMap();
    // With a day off only looked at, that look is his page.
    store.askDayOff("study");
    looksAtTheMap(store, "a day off looked at");
  });

  it("stands on the scenes between two acts, with the act's map that closed until the next one's card", () => {
    const { store, clock } = testStore();
    store.load(seamSession(noir, 2, 30));
    // The boss's pay answered: the step that ends the act.
    for (let n = 0; n < 8 && store.getSnapshot().seam === null; n++) {
      clock.advance(1000);
      expect(store.press(store.getSnapshot().obs!.legal[0]!.key)).toBeNull();
    }
    const acts = new Map<string, string | undefined>();
    for (let n = 0; n < 40 && store.getSnapshot().seam !== null; n++) {
      const s = store.getSnapshot();
      const at = s.seam!.phase;
      expect(corner(page(store)).slice(-4), at).toEqual(FOUR);
      looksAtTheMap(store, at);
      store.toggleMap();
      acts.set(at, /data-region="map-over" data-act="(\d)"/.exec(page(store))?.[1]);
      store.toggleMap();
      if (s.cutscene !== null) store.advanceCutscene(true);
      else store.advanceSeam();
    }
    expect(acts.size).toBeGreaterThan(1);
    for (const [phase, act] of acts) expect(act, phase).toBe(phase === "act" || phase === "opening" ? "2" : "1");
  });

  it("keeps the four where they are from page to page, clear of the map and a finger wide on a phone", () => {
    for (const frame of [frameAt(1024, 768), frameAt(1440, 900), frameAt(1728, 934), phoneFrame()]) {
      const his = hisPlaces(frame.size, frame.form);
      const map = mapSheet(frame, { w: his.signs, h: his.head });
      expect(map.x >= 0 && map.y >= 0 && map.x + map.w <= frame.size.w && map.y + map.h <= frame.size.h).toBe(true);
      expect(map.y >= his.head || map.x + map.w <= frame.size.w - his.signs, `${frame.size.w}`).toBe(true);
      if (frame.form === "phone") expect(Math.min(his.tab.w, his.tab.h)).toBeGreaterThanOrEqual(40);
    }
  });

  it("leaves a phone's fight room for the four alone, and the casebook in the menu there", () => {
    const { store } = testStore();
    store.load(firstTurnSession(noir, "the_tin_derby"));
    expect(corner(page(store))).toEqual(["casebook", ...FOUR]);
    expect(corner(page(store, phoneFrame()))).toEqual(FOUR);
    store.openDrawer("settings");
    expect(tagsWith(page(store, phoneFrame()), { "data-control": "casebook" })).toHaveLength(1);
  });

  // Regression (somebody with a phone who opened the map over every page, 2026-12-24): the deck's paper, the casebook's
  // and the menu's lay over all four, so the press that brought them did not take them away and no map could be reached.
  it("lies over whatever is open, on a phone as on a desk, and what is open leaves it room", () => {
    const { store } = testStore();
    store.load(firstTurnSession(noir, "the_tin_derby"));
    const z = (markup: string): string => /z-index:([^;"]+)/.exec(tagsWith(markup, { "data-region": "corner" })[0]!)![1]!;
    for (const frame of [frameAt(1728, 934), phoneFrame()]) {
      expect(z(page(store, frame))).not.toContain("--z-dialog");
      for (const kind of ["deck", "draw", "discard", "casebook", "log", "help", "relics", "settings", "credits", "map"] as const) {
        store.openDrawer(kind);
        const up = page(store, frame);
        expect(z(up), `${kind} (${frame.form})`).toBe("calc(var(--z-dialog) + 1)");
        if (kind !== "map") expect(up, `${kind} (${frame.form}): room at its head`).toMatch(/padding-right:calc\([^;]*var\(--his-(signs|tabs)\)/);
        const own = kind === "deck" || kind === "map" || kind === "settings" ? tagsWith(up, { class: "paper-tab", "data-control": kind }) : [];
        for (const sign of own) expect(sign, `${kind} (${frame.form})`).toContain('data-open="true"');
        store.openDrawer(null);
      }
    }
  });
});

// Regression: the leaf had a night's whole rest at once, while the large bar beside it still filled.
describe("his health on the leaf", () => {
  it("leaves out what is still on its way to it, and has it as it lands", () => {
    const t = testStore();
    t.store.load(exampleSession(noir, "a-full-board", 0));
    const says = (): number => Number(/class="leaf-hp" data-hp="(\d+)"/.exec(page(t.store))?.[1]);
    const whole = says();
    expect(whole).toBeGreaterThan(18);
    const lands = leaves("heart", 18);
    expect(says()).toBe(whole - 18);
    lands(10);
    expect(says()).toBe(whole - 8);
    lands();
    expect(says()).toBe(whole);
  });
});
