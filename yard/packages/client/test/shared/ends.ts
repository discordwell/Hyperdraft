// A run to its end on the page: lost with every turn ended and nothing spent, or won by the blow it stands one before.

import { expect } from "vitest";
import { legalActions, parseSpendPayload, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { legalOf } from "../../src/shared/app/legal.ts";
import type { Store } from "../../src/shared/app/store.ts";
import { endingState } from "../../src/shared/hooks/fixtures.ts";
import type { ClientProfile } from "../../src/shared/session/profile.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import type { KeyValueStore } from "../../src/shared/session/save.ts";
import { Session } from "../../src/shared/session/session.ts";
import type { ManualClock } from "../../src/shared/timeline/clock.ts";

type At = { readonly store: Store; readonly clock: ManualClock };

export function lose({ store, clock }: At): void {
  for (let i = 0; i < 5; i++) store.advancePrologue(true);
  for (let i = 0; i < 3000 && store.getSnapshot().screen !== "room9"; i++) {
    clock.advance(400);
    const o = store.getSnapshot().obs!;
    const key = legalOf(o, "endTurn").find((l) => parseSpendPayload(l.action.payload)!.spend.length === 0)?.key ?? legalOf(o, "follow")[0]?.key ?? legalOf(o, "takeCard")[0]?.key ?? o.legal[0]!.key;
    expect(store.press(key)).toBeNull();
  }
  expect(store.getSnapshot().screen).toBe("room9");
}

export function win({ store, clock }: At, storage: KeyValueStore | null = null, profile: ClientProfile = NEW_CLIENT_PROFILE): void {
  const state = endingState(noir, 30);
  store.load(new Session(noir, state, { mode: storage === null ? "fixture" : "run", store: storage, profile }));
  const blow = legalActions(noir, state).find((l) => {
    const r = step(noir, structuredClone(state), l.action);
    return r.ok && r.state.screen.screen === "over";
  })!;
  clock.advance(1000);
  expect(store.press(blow.key)).toBeNull();
  clock.advance(1000);
  store.timeline.finish();
  expect(store.getSnapshot().obs!.screen).toMatchObject({ view: "over", result: "won" });
}
