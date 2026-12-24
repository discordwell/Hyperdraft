// A phone's hand where he can spend more cards than two: a witness's telling (Dot's: up to ten a turn) or a relic. Regression
// (a player with a phone, 2026-12-24): each place was a slot 44 px wide in the hand's own row, so Dot's ten took the foot of
// the screen, five cards were tabs with a number and a symbol, and ten were slivers 15 px wide.

import { beforeAll, describe, expect, it } from "vitest";
import type { CardUid, GameState } from "@yard/core";
import { dealTable, gameForRun, newRun, seed, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { hitTest } from "../../src/encounter/drag.ts";
import type { EncounterModel } from "../../src/encounter/model.ts";
import { encounterModel } from "../../src/encounter/model.ts";
import { SLOT, placesOf } from "../../src/encounter/places.ts";
import type { Store } from "../../src/shared/app/store.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { Session } from "../../src/shared/session/session.ts";
import { overlaps } from "../../src/shared/layout/screens.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, enc, frameAt, phoneFrame, render, tagsWith } from "./helpers.ts";

beforeAll(assets);

const HAND = 10;

/** The first fight of a run told this way, with these relics and ten cards in his hand. */
function told(tuning: string | null, relics: readonly string[] = []): { readonly store: Store; readonly m: () => EncounterModel } | null {
  let s = newRun(noir, { seed: seed(43), difficulty: "hard", profile: NEW_CLIENT_PROFILE, ...(tuning === null ? {} : { tuning: tuning as never }) });
  // One that begins with a draft takes the first of everything.
  for (let i = 0; i < 40 && s.screen.screen !== "encounter"; i++) {
    const { legal } = new Session(noir, s, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }).obs();
    const next = legal[0] === undefined ? null : step(gameForRun(noir, s.run), s, legal[0].action);
    if (next === null || !next.ok) return null;
    s = next.state;
  }
  if (s.screen.screen !== "encounter") return null;
  const state = structuredClone(s) as GameState & { screen: { screen: "encounter" } };
  (state.run.relics as string[]).push(...relics);
  const { hand, unseen } = state.screen.enc.piles as unknown as { hand: { uid: number; paired: boolean }[]; unseen: number[] };
  while (hand.length < HAND && unseen.length > 0) hand.push({ ...hand[0]!, uid: unseen.shift()!, paired: false });
  if (hand.length < HAND) return null;
  const { store, clock } = testStore();
  store.load(new Session(noir, state, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
  clock.advance(1000);
  return { store, m: () => encounterModel(store.getSnapshot(), phoneFrame(), store.game.content)! };
}

/** The relics that raise the limit for the whole fight. */
const MORE = Object.values(noir.content.relics).flatMap((r) => (r.passives.statics.some((x) => x.mod === "spendLimitAlways" && x.delta > 0 && x.when === undefined) ? [r.id as string] : []));

describe("a phone's hand where he can spend many", () => {
  it("shows as much of ten cards as in any other telling, whoever tells it and whatever he keeps", () => {
    const plain = told(null)!.m().layout.handCards;
    expect(plain).toHaveLength(HAND);
    const tellings = dealTable(noir)!.wall(NEW_CLIENT_PROFILE).map((w) => w.deal.tuning as string);
    const seen: string[] = [];
    for (const [of, t] of [...tellings.map((n) => [n, told(n)] as const), ...MORE.map((r) => [r, told(null, [r])] as const)]) {
      if (t === null) continue;
      seen.push(of);
      t.m().layout.handCards.forEach((r, i) => {
        expect(r.w, `card ${i}, ${of}`).toBeGreaterThanOrEqual(plain[i]!.w - 0.01);
        expect(r.h, `card ${i}, ${of}`).toBeGreaterThanOrEqual(plain[i]!.h - 0.01);
      });
    }
    expect(seen).toEqual(expect.arrayContaining(["deal-dot", ...MORE]));
  });

  // And (the same day) on a desk each of the ten was 12 px wide.
  it.each([["a phone", phoneFrame], ["a desk", () => frameAt(1728, 934)], ["a small desk", () => frameAt(1024, 768)]] as const)("on %s keeps every card he spends in sight, no two on each other, in one large place to let go on until there is none", (_, frame) => {
    const { store } = told("deal-dot")!;
    expect(enc(store).spendLimit).toBe(HAND);
    const can = enc(store).hand.map((c) => c.uid as CardUid).filter((u) => store.spendable().has(u));
    expect(can.length).toBeGreaterThan(7);
    for (const [n, next] of can.entries()) {
      const now = encounterModel(store.getSnapshot(), frame(), store.game.content)!;
      const place = now.layout.slips!;
      const places = placesOf(store, now, next);
      expect(places.has(SLOT), `${n} spent`).toBe(true);
      for (const [x, y] of [[0.1, 0.1], [0.9, 0.1], [0.5, 0.5], [0.1, 0.9], [0.9, 0.9]] as const) expect(hitTest(now, places, place.x + place.w * x, place.y + place.h * y, 0)).toMatchObject({ zone: "spend" });
      expect(Math.min(place.w, place.h)).toBeGreaterThanOrEqual(44);
      store.stage(next);
      const slips = tagsWith(render(store, frame()), { "data-staged": "true" }).map((t) => {
        const px = (k: string) => Number(new RegExp(`[;"]${k}:(-?[\\d.]+)px`).exec(t)?.[1]);
        return { x: px("left"), y: px("top"), w: px("width"), h: px("height") };
      });
      expect(slips).toHaveLength(n + 1);
      slips.forEach((a, i) => {
        expect(a.w >= 28 && a.h >= 13, `slip ${i} of ${n + 1} is ${a.w} by ${a.h}`).toBe(true);
        expect(a.x >= place.x && a.y >= place.y && a.x + a.w <= place.x + place.w && a.y + a.h <= place.y + place.h, `slip ${i} of ${n + 1}`).toBe(true);
        for (const b of slips.slice(i + 1)) expect(overlaps(a, b)).toBe(false);
      });
    }
  });
});
