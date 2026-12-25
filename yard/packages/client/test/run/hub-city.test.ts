// Harrow as the painted pictures measure it (office-and-city.md §2, §3; tools/art/hubspots.ts): the finals' manifest
// `hub` read whole or not at all, the painted map's polygons and pins in place of the design's, the office's window,
// door glass and arrivals where the painting puts them, and the drawn stand-in kept on the design's own places.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { newRun, nobodyCalls, seed } from "@yard/core";
import { A1_9, noir } from "@yard/content-noir";
import { LEAD_CARD, leadPopAt } from "../../src/run/hub/CityMap.tsx";
import { frameOf } from "../../src/shared/layout/screens.ts";
import { undoPlace } from "../../src/shared/ui/Undo.tsx";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { assets, render } from "../encounter/helpers.ts";
import { testStore } from "../shared/store-runs.ts";

// Pays' ask (R7, rule 187): the hot tip's elite is open today only, and the map's pin and the district's station show
// days left, so each marks it with the tip's glyph and the lead card's words.
describe("a job's card taken up on the map or in the office", () => {
  // Regression (a stranger, 2026-12-24): UNDO lay over its FOLLOW and over the line of what it pays.
  it("stands on the page and clear of UNDO wherever its job lies, at every window", () => {
    const bad: string[] = [];
    for (const [w, h] of [[2560, 1440], [1920, 1080], [1728, 934], [1440, 900], [1440, 600], [1366, 768], [1280, 720], [1200, 780], [1024, 768], [1024, 576], [932, 430], [844, 390], [820, 366], [750, 340], [667, 375]] as const) {
      const fit = frameOf({ w, h });
      if (!fit.ok) throw new Error(`no page at ${w}x${h}`);
      const { w: W, h: H } = fit.frame.size;
      const undo = undoPlace(fit.frame);
      for (let x = 0; x <= W; x += W / 24)
        for (let y = 0; y <= H; y += H / 12) {
          const at = leadPopAt(fit.frame, { x, y, w: LEAD_CARD.w, h: LEAD_CARD.h });
          const clear = at.x >= undo.x + undo.w || at.x + at.w <= undo.x || at.y >= undo.y + undo.h || at.y + at.h <= undo.y;
          if (!clear || at.x < 8 || at.y < 44 || at.x + at.w > W || at.y + at.h > H) bad.push(`${w}x${h}, a job at ${Math.round(x)},${Math.round(y)}: ${JSON.stringify(at)}`);
        }
    }
    expect(bad).toEqual([]);
  });
});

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
