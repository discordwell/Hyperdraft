// Harrow as the painted pictures measure it (office-and-city.md §2, §3; tools/art/hubspots.ts): the finals' manifest
// `hub` read whole or not at all, the painted map's polygons and pins in place of the design's, the office's window,
// door glass and arrivals where the painting puts them, and the drawn stand-in kept on the design's own places.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { newRun, nobodyCalls, seed } from "@yard/core";
import { A1_9, noir } from "@yard/content-noir";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { assets, render } from "../encounter/helpers.ts";
import { testStore } from "../shared/store-runs.ts";

// The painted map as the art run froze it, where the art is synced (`pnpm client:art`): every case of the three acts
// pins inside its own painted district.

// BUILD-WORDS W4 (2026-12-09): the office tells nothing in words. Before it, each arrival rose as a page of words from
// the notebook and waited for a click, and the act's call and caption stood on it (the owner: "a whole bunch of
// claudeslop text"). Each arrival is now part of the room, the act's days are pictures, and the one line the office
// speaks is Act 1 day 9's road kid's, beside his face at the glass.
describe("the office's arrivals and days (BUILD-WORDS W4)", () => {
  const officeOn = (act: 1 | 2 | 3, day: number, leads: readonly string[], door?: NonNullable<GameState["run"]["door"]>) => {
    const s = newRun(noir, { seed: seed(11), difficulty: "regular", forced: {} });
    s.screen = { screen: "board" };
    s.run.act = act;
    s.run.day = day;
    s.run.leads = leads.map((lead) => ({ lead: lead as typeof A1_9, lastDay: Math.min(11, day + 2), soured: false }));
    s.run.offered = leads.map((l) => l as typeof A1_9);
    nobodyCalls(noir, s.run);
    if (door !== undefined) s.run.door = door;
    s.run.actLog = { followed: 2, lastOffDuty: 0 };
    const { store, clock } = testStore();
    store.load(new Session(noir, s, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
    clock.advance(400);
    store.goHub({ at: "office" });
    return { store, markup: render(store) };
  };
  const has = (markup: string, attr: string, value: string): boolean => markup.includes(`${attr}="${value}"`);

  // Regression (a first half hour, 2026-12-24): a yellow mark on the door, and the pointer on it told of the man selling there.
  it("tells what the chalk on the door brought though somebody else stands at the glass", async () => {
    await assets();
    const lead = "a1_3_chalk_on_the_water_tower";
    const seller = { act: 1 as const, came: ["ostrow"], now: { id: "ostrow", gift: { work: "copy" as const }, price: 100 } };
    const { markup } = officeOn(1, 5, [lead], seller);
    expect(has(markup, "data-control", "door")).toBe(true);
    expect(has(markup, "data-prop", "chalk")).toBe(true);
    expect(has(markup, "data-arrival", lead)).toBe(true);
    // It lies over his, or the pointer never reaches it.
    expect(markup.indexOf(`data-arrival="${lead}"`)).toBeGreaterThan(markup.indexOf('data-control="door-face"'));
    // The seller's two cards are the sign of a second copy.
    expect(markup).toMatch(/door-thing-sign[^]*?data-sym="copy"/);
  });
});
