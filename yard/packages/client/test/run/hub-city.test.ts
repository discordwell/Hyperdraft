// Harrow as the painted pictures measure it (office-and-city.md §2, §3; tools/art/hubspots.ts): the finals' manifest
// `hub` read whole or not at all, the painted map's polygons and pins in place of the design's, the office's window,
// door glass and arrivals where the painting puts them, and the drawn stand-in kept on the design's own places.

import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { newRun, nobodyCalls, seed } from "@yard/core";
import { A1_11, A1_9, DISTRICT_IDS, inside, noir, noirCity } from "@yard/content-noir";
import { parseManifest } from "../../src/shared/assets/catalog.ts";
import { officeLayout, paintedCity } from "../../src/run/hub/city.ts";
import { LEAD_CARD, leadPopAt } from "../../src/run/hub/CityMap.tsx";
import { containIn, separate } from "../../src/run/hub/places.ts";
import { frameOf } from "../../src/shared/layout/screens.ts";
import { undoPlace } from "../../src/shared/ui/Undo.tsx";
import { skin } from "../../src/shared/theme/skin.ts";
import { Session } from "../../src/shared/session/session.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { assets, render } from "../encounter/helpers.ts";
import { testStore } from "../shared/store-runs.ts";

const fig = { height: 0.42, canvas: [10, 20], baseline: 19, anchor: 5 };
const base = { stage: { spritePxPerUnit: 1882 }, characters: { augie: { ...fig, poses: ["idle"] } }, people: {}, backgrounds: {} };
const square = (x0: number, y0: number, x1: number, y1: number) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

const HUB = {
  "map/harrow": {
    districts: { flats: square(0, 0, 0.5, 0.6), narrows: square(0, 0.6, 0.5, 0.9) },
    buildings: { office: square(0.27, 0.52, 0.32, 0.57) },
    where: { the_roofs: { district: "flats", spot: [0.2, 0.28] }, nowhere: { district: "atlantis", spot: [0.5, 0.5] } },
  },
  "office/base": {
    hotspots: { door: square(0.008, 0.085, 0.162, 0.872) },
    window: [0.7587, 0.0822, 0.191, 0.4634],
    doorGlass: [0.039, 0.147, 0.089, 0.331],
    wallMap: square(0.21, 0.09, 0.57, 0.47),
    props: { note: { at: [0.085, 0.9], height: 0.05 } },
  },
  "shop/pawnshop": { counter: square(0, 0.635, 1, 1), top: square(0.02, 0.645, 0.89, 0.77), removal: square(0.9, 0.5, 0.99, 0.72), host: { person: "sorkin", x: 0.79, feet: 0.93, height: 0.68 } },
  "shop/gilded_bell": { counter: square(0, 0.645, 1, 1), top: square(0, 0.65, 1, 0.717), removal: square(0.19, 0.36, 0.26, 0.54), host: { person: "rosa" } },
};

describe("the manifest's hub", () => {
  it("reads each painted picture's measurements, and leaves out a part with a field missing", () => {
    const m = parseManifest({ ...base, hub: HUB })!;
    expect(m.hub.map!.districts["flats"]).toEqual(HUB["map/harrow"].districts.flats);
    expect(m.hub.office!.window).toEqual([0.7587, 0.0822, 0.191, 0.4634]);
    expect(m.hub.office!.props["note"]).toEqual({ at: [0.085, 0.9], height: 0.05 });
    expect(m.hub.shops["shop/pawnshop"]!.host.person).toBe("sorkin");
    // Rosa's host has no x, feet or height: the Bell's part is not read.
    expect(m.hub.shops["shop/gilded_bell"]).toBeUndefined();
  });

  it("is empty in a manifest from before the hub was painted", () => {
    expect(parseManifest(base)!.hub).toEqual({ map: null, office: null, shops: {} });
  });
});

describe("the painted city", () => {
  const map = parseManifest({ ...base, hub: HUB })!.hub.map!;
  const city = paintedCity(noirCity, map);

  it("draws the painting's districts and buildings, and keeps the design's for a part it does not measure", () => {
    expect(city.districts.flats.poly).toEqual(map.districts["flats"]);
    expect(city.districts.crown_hill.poly).toEqual(noirCity.districts.crown_hill.poly);
    expect(city.districts.flats.name).toBe(noirCity.districts.flats.name);
    expect(city.buildings.office.poly).toEqual(map.buildings["office"]);
    expect(city.buildings.morgue.poly).toEqual(noirCity.buildings.morgue.poly);
  });

  it("moves a case's pin to the painting's spot, and ignores a spot in no district", () => {
    expect(city.where["the_roofs" as keyof typeof city.where]).toEqual({ district: "flats", spot: [0.2, 0.28] });
    expect(city.where["nowhere" as keyof typeof city.where]).toBeUndefined();
    expect(city.where["night_court" as keyof typeof city.where]).toEqual(noirCity.where["night_court" as keyof typeof noirCity.where]);
  });

  it("is the design's city when the map is the drawn stand-in", () => {
    expect(paintedCity(noirCity, null)).toBe(noirCity);
  });
});

describe("the office's layout", () => {
  it("puts the window view, the door's glass and the arrivals where the painting measures them", () => {
    const o = officeLayout(noirCity, parseManifest({ ...base, hub: HUB })!.hub.office);
    expect(o.window).toEqual([0.7587, 0.0822, 0.191, 0.4634]);
    expect(o.doorGlass).toEqual([0.039, 0.147, 0.089, 0.331]);
    expect(o.things.door).toEqual(HUB["office/base"].hotspots.door);
    expect(o.things.cot).toEqual(noirCity.office.things.cot);
    expect(o.props["note"]).toEqual({ at: [0.085, 0.9], height: 0.05 });
  });

  it("puts them inside their own things on the drawn stand-in", () => {
    const o = officeLayout(noirCity, null);
    const within = (b: readonly number[], p: readonly (readonly [number, number])[]) => inside([b[0]! + b[2]! / 2, b[1]! + b[3]! / 2], p);
    expect(within(o.doorGlass, noirCity.office.things.door)).toBe(true);
    expect(within(o.window, noirCity.office.things.window)).toBe(true);
    expect(within(o.wallMap, noirCity.office.things.wall_map)).toBe(true);
  });
});

describe("the places' geometry", () => {
  it("fits a 16:10 picture under the run bar on a 4:3 screen, and full on a 16:10 one", () => {
    expect(containIn({ w: 1440, h: 900 }, 3200, 2000)).toEqual({ x: 0, y: 0, w: 1440, h: 900 });
    const r = containIn({ w: 1024, h: 768 }, 3200, 2000);
    expect(r.h).toBe(640);
    expect(r.y).toBeGreaterThanOrEqual(36);
    expect(r.y + r.h).toBeLessThan(768);
  });

  it("keeps every pin's tag on the picture", () => {
    const bounds = { x: 0, y: 40, w: 1024, h: 600 };
    const at = separate([{ x: 2, y: 300 }, { x: 1020, y: 630 }, { x: 4, y: 302 }], [], 136, 76, 26, 60, bounds);
    for (const p of at) {
      expect(p.x - 68).toBeGreaterThanOrEqual(0);
      expect(p.x + 68).toBeLessThanOrEqual(1024);
      expect(p.y - 26 + 76).toBeLessThanOrEqual(640);
    }
  });
});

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

describe("the hot tip's elite between cases", () => {
  it("marks the tip's pin on the map and its station in its district, and no other lead", async () => {
    await assets();
    const s = newRun(noir, { seed: seed(11), difficulty: "regular", forced: {} });
    s.screen = { screen: "board" };
    s.run.day = 6;
    s.run.leads = [
      { lead: A1_9, lastDay: 6, soured: false, tip: true },
      { lead: A1_11, lastDay: 8, soured: false },
    ];
    s.run.offered = [A1_9, A1_11];
    nobodyCalls(noir, s.run);
    s.run.actLog = { followed: 2, lastOffDuty: 0 };
    const { store, clock } = testStore();
    store.load(new Session(noir, s, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
    clock.advance(400);
    const marked = (markup: string, attr: string, lead: string): boolean => {
      const from = markup.indexOf(`${attr}="${lead}"`);
      expect(from, `${attr} ${lead}`).toBeGreaterThan(-1);
      const rest = markup.slice(from + 1);
      const next = rest.search(new RegExp(`${attr}="`));
      return (next < 0 ? rest : rest.slice(0, next)).includes('data-hot-tip="true"');
    };
    for (const at of [{ at: "map" }, { at: "district", district: "flats" }] as const) {
      store.goHub(at);
      const markup = render(store);
      const attr = at.at === "map" ? "data-pin" : "data-station";
      expect(marked(markup, attr, A1_9), `${at.at}: the tip's elite`).toBe(true);
      expect(marked(markup, attr, A1_11), `${at.at}: a lead with no tip`).toBe(false);
    }
  });
});

// The painted map as the art run froze it, where the art is synced (`pnpm client:art`): every case of the three acts
// pins inside its own painted district.
const synced = fileURLToPath(new URL(`../../public/art/${skin.art}/manifest.json`, import.meta.url));
const painted = existsSync(synced) ? (parseManifest(JSON.parse(readFileSync(synced, "utf8")))?.hub.map ?? null) : null;

describe.skipIf(painted === null)("the painted map synced", () => {
  it("measures all five districts, and pins every case inside its own", () => {
    for (const d of DISTRICT_IDS) expect(painted!.districts[d], d).toBeDefined();
    const city = paintedCity(noirCity, painted);
    for (const [c, w] of Object.entries(city.where)) expect(inside(w.spot, city.districts[w.district].poly), c).toBe(true);
  });
});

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

  it("draws each arrival as part of the room, its pin new on the wall map, with no page, no caption and no words", async () => {
    await assets();
    // Sal's card in the door; the telephone ringing (the cook's lead); Ida behind the glass (smoke over Tar Street). Day
    // 2, whose three leads a save with no journal rebuilds as the day's arrivals (toldFromState).
    const { markup } = officeOn(1, 2, [A1_9, "a1_1_wine_cellar", "a1_7_tar_street"]);
    expect(has(markup, "data-prop", "sal_card")).toBe(true);
    expect(has(markup, "data-opens", "sal_card")).toBe(true);
    expect(has(markup, "data-ringing", "true")).toBe(true);
    expect(has(markup, "data-glass", "office/glass/ida")).toBe(true);
    expect(markup.match(/data-new="true"/g)?.length).toBe(3);
    for (const gone of ["passage", "caption", "at-glass"]) expect(has(markup, "data-region", gone), gone).toBe(false);
    expect(markup).not.toMatch(/data-words="story"/);
  });

  it("speaks one line on Act 1's day 9, the road kid's beside his face at the glass, and keeps the cage in chalk after", async () => {
    await assets();
    const nine = officeOn(1, 9, []).markup;
    expect(has(nine, "data-region", "at-glass")).toBe(true);
    expect(has(nine, "data-speaker", "bust/road_kid")).toBe(true);
    expect(nine.replace(/&#x27;/g, "'")).toContain("The Ragman's men grabbed the girl you're after");
    expect(has(nine, "data-glass", "office/glass/road_kid")).toBe(true);
    expect(has(nine, "data-prop", "chalk_cage")).toBe(true);
    const ten = officeOn(1, 10, []).markup;
    expect(has(ten, "data-region", "at-glass")).toBe(false);
    expect(has(ten, "data-glass", "office/glass/road_kid")).toBe(false);
    expect(has(ten, "data-prop", "chalk_cage")).toBe(true);
    expect(has(officeOn(1, 8, []).markup, "data-prop", "chalk_cage")).toBe(false);
    // A chalk lead after the cage: the road kid at the glass, the cage in the place of Tuesday's sign, never both on
    // the door (found by the browser look, 2026-12-09: the two props stood one over the other).
    const chalked = officeOn(1, 10, ["a1_3_chalk_on_the_water_tower"]).markup;
    expect(has(chalked, "data-glass", "office/glass/road_kid")).toBe(true);
    expect(has(chalked, "data-prop", "chalk_cage")).toBe(true);
    expect(has(chalked, "data-prop", "chalk")).toBe(false);
  });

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

  it("lays the gray glove on Ida's paper from Act 2's day 7, and brings Act 3's lamps on days 5 and 9 with the blotter bare", async () => {
    await assets();
    expect(has(officeOn(2, 6, []).markup, "data-prop", "glove")).toBe(false);
    for (const day of [7, 10]) expect(has(officeOn(2, day, []).markup, "data-prop", "glove"), `Act 2 day ${day}`).toBe(true);
    const four = officeOn(3, 4, []).markup;
    expect(has(four, "data-window-view", "office/window.3")).toBe(true);
    expect(has(four, "data-thing", "blotter")).toBe(false);
    expect(has(officeOn(3, 5, []).markup, "data-window-view", "office/window.3.lamps")).toBe(true);
    expect(has(officeOn(3, 8, []).markup, "data-landing-lamp", "true")).toBe(false);
    expect(has(officeOn(3, 9, []).markup, "data-landing-lamp", "true")).toBe(true);
  });

  it("names each thing only under the pointer, and opens Ida's paper on its witness line", async () => {
    await assets();
    const { markup } = officeOn(1, 6, []);
    // The plaques are drawn hidden (the stylesheet shows them under the pointer or the focus), the paper opens large.
    expect(markup).toContain('class="hot-label"');
    expect(has(markup, "data-opens", "paper")).toBe(true);
    expect(has(markup, "data-tip", "Ida's paper".replace("'", "&#x27;"))).toBe(true);
  });
});
