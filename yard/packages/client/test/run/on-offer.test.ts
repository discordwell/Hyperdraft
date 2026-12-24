// What he is choosing from stays in sight beside the map he opens over it (run/on-offer.ts, hub/OnOffer.tsx): every
// thing on offer and nothing else, beside the map and over none of it, on every page there is something to choose on.

import { createElement } from "react";
import { beforeAll, describe, expect, it } from "vitest";
import type { Observation } from "@yard/core";
import { wordsOf } from "@yard/core";
import { noir } from "@yard/content-noir";
import { MapOver, mapSheet } from "../../src/run/hub/MapOver.tsx";
import { offerLay, onOffer } from "../../src/run/on-offer.ts";
import { StoreContext } from "../../src/shared/app/context.tsx";
import { BETWEEN } from "../../src/shared/app/parts.ts";
import type { Store } from "../../src/shared/app/store.ts";
import { hisPlaces } from "../../src/shared/layout/his.ts";
import { FrameContext } from "../../src/shared/layout/phone.ts";
import type { Frame } from "../../src/shared/layout/screens.ts";
import { mounted } from "../../../shell/test/mounted.ts";
import { assets, frameAt, phoneFrame } from "../encounter/helpers.ts";
import { frameSessions } from "../shared/frames.ts";
import { testStore } from "../shared/store-runs.ts";

beforeAll(async () => {
  await assets();
  await BETWEEN.load();
});

/** What there is to choose on a page, counted from the page's own view. */
function choices(o: Observation): number {
  const s = o.screen;
  if (s.view === "reward") return s.choice.options.length;
  if (s.view === "fence") return [...s.cards, ...s.relics].filter((x) => !x.sold).length;
  return s.view === "board" ? (s.caller?.ways.length ?? 0) : 0;
}
const kind = (o: Observation): string => (o.screen.view === "reward" ? `reward: ${o.screen.choice.choice}, ${o.screen.choice.options.length}` : o.screen.view === "board" && o.screen.caller !== undefined ? "caller" : o.screen.view);

/** One page of each kind of a run. */
const pages = () => {
  const seen = new Map<string, ReturnType<typeof frameSessions> extends Iterable<infer P> ? P : never>();
  for (const p of frameSessions((o) => o.screen.view !== "over")) if (!seen.has(kind(p.obs))) seen.set(kind(p.obs), p);
  return seen;
};
const mapOver = (store: Store, frame: Frame) => mounted(createElement(StoreContext.Provider, { value: store }, createElement(FrameContext.Provider, { value: frame }, createElement(MapOver))));

describe("what he is choosing from, beside the open map", () => {
  it("is all of it and nothing else, and a press on one goes back to the choice", async () => {
    const kinds: string[] = [];
    for (const [name, { session, obs }] of pages()) {
      for (const frame of [frameAt(1728, 934), phoneFrame()]) {
        const { store, clock } = testStore();
        store.load(session);
        store.timeline.finish();
        clock.advance(400);
        const home = obs.screen.view === "board" && obs.screen.caller === undefined;
        if (home) continue;
        store.toggleMap();
        const page = await mapOver(store, frame);
        const things = page.of("button").filter((b) => b["data-offered"] !== undefined);
        expect(things.length, name).toBe(choices(obs));
        if (things.length === 0) continue;
        kinds.push(name);
        const before = store.getSnapshot().obs;
        await page.clicked("data-offered", {});
        expect(store.getSnapshot().drawer, name).toBeNull();
        expect(store.getSnapshot().obs, name).toBe(before);
      }
    }
    expect(new Set(kinds.map((k) => k.replace(/[:,].*/, "")))).toEqual(new Set(["reward", "fence", "caller"]));
  }, 120_000);

  it("is the shop's wares where the shop is only looked at, before the day is spent on it", async () => {
    const { store } = testStore();
    const morning = [...frameSessions((o) => o.screen.view === "board" && o.screen.caller === undefined && o.legal.some((l) => l.action.t === "offDuty"))][0]!;
    store.load(morning.session);
    store.askDayOff("fence");
    store.toggleMap();
    const look = store.currentSession()!.lookDayOff("fence")!;
    const page = await mapOver(store, frameAt(1728, 934));
    expect(page.of("button").filter((b) => b["data-offered"] !== undefined)).toHaveLength(choices(look));
  });

  it("lies in the window, right of the map and clear of the signs, however much it is", () => {
    const frames = [frameAt(1728, 934), frameAt(1440, 900), frameAt(1280, 720), frameAt(1024, 768), frameAt(2560, 1300), phoneFrame()];
    for (const [name, { obs }] of pages()) {
      const offered = onOffer(obs, wordsOf(noir));
      if (offered.length === 0) continue;
      for (const frame of frames) {
        const { w, h } = frame.size, phone = frame.form === "phone", his = hisPlaces(frame.size, frame.form), said = `${name}, ${w}x${h}`;
        const high = h - his.head - (phone ? 12 : 34);
        const lay = offerLay(offered, phone, { w, h: high });
        const at = mapSheet(frame, { w: his.tabs, h: his.head }, lay.w);
        expect(at.x, said).toBeGreaterThanOrEqual(8);
        expect(at.x + at.w + lay.w, said).toBeLessThanOrEqual(w - 8);
        expect(at.w, `${said}: the map can be read still`).toBeGreaterThan(w * 0.55);
        const cards = offered.filter((o) => o.is === "card").length;
        if (cards === 0) continue;
        expect(lay.cols * lay.card.w + (lay.cols - 1) * lay.gap, said).toBeLessThanOrEqual(lay.w);
        expect(Math.ceil(cards / lay.cols) * (lay.card.h + lay.gap), said).toBeLessThanOrEqual(high + lay.gap);
      }
    }
  });
});
