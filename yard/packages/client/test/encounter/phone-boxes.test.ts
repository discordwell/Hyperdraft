// The box that stops a man, on a phone. Regression (a player at Lindauer's on turn 5, 2026-12-24): with five men in the
// room the Doorway's box lay wholly under the next man's 17, where a finger read his blow; and the raised card had PLAY and
// SPEND beside it, and no press for the stop.

import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { noir } from "@yard/content-noir";
import { stopsOf } from "../../src/encounter/answer.ts";
import { encounterModel } from "../../src/encounter/model.ts";
import type { Store } from "../../src/shared/app/store.ts";
import { initAssets } from "../../src/shared/assets/resolve.ts";
import { firstTurnState } from "../../src/shared/hooks/fixtures.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { Session } from "../../src/shared/session/session.ts";
import { end } from "../../../protocol/test/truth/helpers.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, enc, phoneFrame, render } from "./helpers.ts";

// The figures as tall as they are painted: whose head rises into the signs' lane goes by that.
beforeAll(async () => {
  await assets();
  await initAssets(noir.content, async () => null, async () => JSON.parse(readFileSync(new URL("../../art/manifest.json", import.meta.url), "utf8")));
});

function on(state: GameState): Store {
  const { store, clock } = testStore();
  store.load(new Session(noir, state, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
  clock.advance(400);
  return store;
}

describe("a card raised on a phone whose symbol stops somebody", () => {
  /** The Raid Wagon on Hard, whose sergeant shows his move on the case a turn early and is stopped by lips, and what stands beside a raised card there. */
  const beside = (card: string): { readonly markup: string; readonly store: Store; readonly uid: number } => {
    const store = on(firstTurnState(noir, "the_raid_wagon_act2", { hard: true, cards: Array<string>(12).fill(card) }));
    const uid = enc(store).hand.find((h) => h.card === card)!.uid;
    store.select(uid);
    const markup = render(store, phoneFrame());
    return { markup: markup.slice(markup.indexOf("data-card-controls")), store, uid };
  };
  const pressed = (markup: string): string[] => [...markup.matchAll(/data-action-key="(answer:[^"]*)"/g)].map((x) => x[1]!);

  it("has STOP beside PLAY and SPEND, and it gives him the card", () => {
    const { markup, store, uid } = beside("sweet_talk");
    const him = enc(store).enemies.find((e) => e.answerAhead != null)!.uid;
    expect(markup).toMatch(/data-stop-press="\d+"[^>]*>STOP/);
    expect(markup).toContain("SPEND ▸");
    expect(pressed(markup)).toEqual([`answer:e${him}:${uid}:ahead`]);
    store.press(pressed(markup)[0]!);
    expect(enc(store).enemies.find((e) => e.uid === him)!.answerAhead ?? null).toBeNull();
    expect(enc(store).hand.map((h) => h.uid)).not.toContain(uid);
  });

  // Regression (the Wake, 2026-12-24): the press asked HIRED MOURNER 3 or HIRED MOURNER 5, no number stood on the men, and
  // the raised card lay over one of them.
  it("lights the men where more than one would take it, with the card out of their way, and the one pressed gets it", () => {
    let state = firstTurnState(noir, "the_wake_for_augie_sloane", { hard: true, day: 20, cards: Array<string>(12).fill("cross_reference") });
    for (let turn = 1; turn < 3; turn++) state = end(noir, state);
    const store = on(state);
    const { uid } = enc(store).hand.find((h) => h.card === "cross_reference")!;
    const m = encounterModel(store.getSnapshot(), phoneFrame(), noir.content)!;
    const men = stopsOf(m, uid).map((s) => s.uid);
    expect(men).toHaveLength(2);
    store.select(uid);
    const raised = render(store, phoneFrame());
    expect(raised).toContain("data-stop-asks");
    for (const { uid: he, name } of enc(store).enemies) expect(raised.slice(raised.indexOf("data-card-controls")), `${he}`).not.toContain(name.toUpperCase());
    store.aim(uid, true);
    const asks = render(store, phoneFrame());
    expect(asks).not.toContain("data-raised=");
    expect([...asks.matchAll(/data-aim-ring="(\d+)"/g)].map((x) => Number(x[1]))).toEqual(men);
    expect(asks).not.toContain('data-aim-solid="true"');
    expect([...asks.matchAll(/data-aim-target="true"/g)]).toHaveLength(2);
    const presses = [...new Set(pressed(asks))];
    expect(presses).toEqual(men.map((he) => `answer:e${he}:${uid}`));
    const held = enc(store).enemies.find((e) => e.uid === men[1])!.holds;
    expect(held).not.toEqual([]);
    expect(store.press(presses[1]!)).toBeNull();
    store.timeline.finish();
    expect(enc(store).enemies.find((e) => e.uid === men[1])!.holds ?? []).toEqual([]);
    expect(enc(store).enemies.find((e) => e.uid === men[0])!.holds).not.toEqual([]);
    expect(store.getSnapshot().aiming).toBeNull();
  });
});
