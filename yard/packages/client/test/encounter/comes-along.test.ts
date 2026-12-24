// The last card you play before a case closes comes along to the next one (core Content.lastComesAlong), and the page says
// which it is: face up on the loose pile while the next press closes the case, at the hand's left end as it closes, and
// there before the next hand is dealt.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeAll, describe, expect, it } from "vitest";
import type { Action, GameState } from "@yard/core";
import { SCHEMA, contentHash, initialRun, leadId, progressSteps, seed } from "@yard/core";
import { noir } from "@yard/content-noir";
import { Drawers } from "../../src/run/drawers/Drawers.tsx";
import { StoreContext } from "../../src/shared/app/context.tsx";
import type { Store } from "../../src/shared/app/store.ts";
import { firstTurnState } from "../../src/shared/hooks/fixtures.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { Session } from "../../src/shared/session/session.ts";
import { act, edit, enc, setHand } from "../../../content-noir/test/verify/helpers.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, render, tagsWith } from "./helpers.ts";

const [FILE, SPIT, HAY, JAB] = [1, 2, 3, 4];
const NEXT = leadId("a1_the_tin_derby");

/** The Ice House, each step one short, the two cards that close it in the hand beside a Haymaker and a Jab; another lead waits on the map. */
function nearlyClosed(): GameState {
  const run = initialRun(noir, { seed: seed(4), difficulty: "regular", forced: {}, flags: [] });
  run.day = 6;
  for (const [uid, card] of [[FILE, "case_file"], [SPIT, "spit_on_your_hands"], [HAY, "haymaker"], [JAB, "jab"]] as const) run.deck[uid as never] = { ...run.deck[uid as never]!, card: card as never };
  run.leads = [leadId("a1_the_ice_house"), NEXT].map((lead) => ({ lead, lastDay: 11, soured: false }));
  const board: GameState = { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } };
  return edit(setHand(act(noir, board, { t: "follow", lead: run.leads[0]!.lead, route: null }).state, [FILE, SPIT, HAY, JAB]), (c) => {
    for (const st of progressSteps(enc(c).progress)) for (const g of st.def.goals) if (g.goal === "symbols") st.placed = g.count - 1;
  });
}

function open(state: GameState, speed: "instant" | "normal") {
  const t = testStore();
  t.store.setSettings({ speed: "instant" });
  t.store.load(new Session(noir, state, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
  t.clock.advance(400);
  t.store.setSettings({ speed });
  return t;
}

/** Presses the first thing the game offers that is so. */
function press(store: Store, is: (a: Action) => boolean): void {
  const found = store.currentSession()!.obs().legal.find((l) => is(l.action));
  if (found === undefined) throw new Error("nothing of the kind to press");
  expect(store.press(found.key)).toBeNull();
}
const plays = (uid: number) => (a: Action): boolean => a.t === "play" && a.card === uid;

const faceUp = (page: string): string | null => /data-last-played="(\d+)"/.exec(page)?.[1] ?? null;
const goes = (page: string): string | null => /data-goes-along="(\d+)"/.exec(page)?.[1] ?? null;
const inHand = (page: string): string[] => [...page.matchAll(/data-hand-uid="(\d+)"/g)].map((m) => m[1]!);
/** What the page shows of the card on its way as the case closes, looked at every 16 ms. */
function closing(t: ReturnType<typeof open>): (string | null)[] {
  const seen: (string | null)[] = [];
  for (let i = 0; i < 400 && t.store.timeline.busy(); i++) {
    t.clock.advance(16);
    if (i % 6 === 0) seen.push(goes(render(t.store)));
  }
  return seen;
}

describe("the last card played", () => {
  beforeAll(assets);

  it("lies face up on the loose pile, for nothing, whenever the next press closes the case, and another played takes its place", () => {
    const { store, clock } = open(nearlyClosed(), "instant");
    press(store, plays(HAY));
    clock.advance(400);
    expect(faceUp(render(store))).toBeNull();
    store.stage(FILE as never);
    expect(faceUp(render(store))).toBeNull();
    store.stage(SPIT as never);
    const page = render(store);
    expect(faceUp(page)).toBe(String(HAY));
    expect(page.slice(page.indexOf("data-last-played")).match(/aria-label="costs (\d)/)?.[1]).toBe("0");
    expect(tagsWith(page, { "data-pile": "discard" })[0]).toMatch(/Deal 15 damage[^"]* You played it last\. It will be in your hand in the next case and cost nothing\./);
    press(store, plays(JAB));
    clock.advance(400);
    for (const uid of [FILE, SPIT]) if (tagsWith(render(store), { "data-staged": "true", "data-card-uid": String(uid) }).length === 0) store.stage(uid as never);
    expect(faceUp(render(store))).toBe(String(JAB));
    store.unstage(SPIT as never);
    expect(faceUp(render(store))).toBeNull();
  });

  it("goes to the hand's left end as the case closes, and lies there before the next hand is dealt", () => {
    const t = open(nearlyClosed(), "instant");
    press(t.store, plays(HAY));
    t.clock.advance(400);
    t.store.setSettings({ speed: "normal" });
    render(t.store);
    expect(t.store.press(t.store.currentSession()!.endTurnKey([FILE, SPIT] as never, false)!)).toBeNull();
    expect(new Set(closing(t).filter((x) => x !== null))).toEqual(new Set([String(HAY)]));
    t.clock.advance(4000);
    t.store.setSettings({ speed: "instant" });
    press(t.store, (a) => a.t === "skipCard");
    t.clock.advance(4000);
    // On the way there it stands first in the deck, as it will lie in that hand.
    const deck = renderToStaticMarkup(createElement(StoreContext.Provider, { value: t.store }, createElement(Drawers, { kind: "deck" })));
    expect(/data-listed="(\d+)"/.exec(deck)?.[1]).toBe(String(HAY));
    expect(/aria-label="costs (\d)/.exec(deck)?.[1]).toBe("0");
    expect(tagsWith(deck, { "data-says-more": "true" })[0]).toContain("You played it last in the case before. It costs nothing, and stays in your hand until you use it.");
    t.store.setSettings({ speed: "normal" });
    press(t.store, (a) => a.t === "follow" && a.lead === NEXT);
    const hands: string[][] = [];
    for (let i = 0; i < 1200 && t.store.timeline.busy(); i++) {
      t.clock.advance(16);
      if (i % 4 === 0) hands.push(inHand(render(t.store)));
    }
    const dealt = hands.filter((h) => h.length > 0);
    expect(dealt[0]).toEqual([String(HAY)]);
    expect([dealt.at(-1)![0], dealt.at(-1)!.length]).toEqual([String(HAY), 6]);
  });

  it("goes there from the blow that closes the case too", () => {
    const state = firstTurnState(noir, "ninth_street_shakedown", { oneBlow: true });
    const jab = enc(state).piles.hand.map((h) => h.uid).concat(enc(state).piles.unseen).find((u) => state.run.deck[u]!.card === ("jab" as never))!;
    const t = open(setHand(state, [jab]), "normal");
    render(t.store);
    press(t.store, plays(jab));
    expect(new Set(closing(t).filter((x) => x !== null))).toEqual(new Set([String(jab)]));
  });
});
