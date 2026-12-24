// Once the hand is dealt and the page has had its moments to spare, a card lifted finds everything made. Regression (a
// person's own machine, 2026-12-24): the first lift after the page had opened stood still for five frames, while the
// place's air was drawn for the first press and the rules were asked where the card could go.

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { CardUid } from "@yard/core";
import { noir } from "@yard/content-noir";
import { AIR_IDS, drawAir } from "../../src/audio/airs.ts";
import type { AirId } from "../../src/audio/airs.ts";
import { installAudio } from "../../src/audio/install.ts";
import type { EngineState } from "../../src/audio/engine.ts";
import { dragOf } from "../../src/encounter/drag.ts";
import type { DragState } from "../../src/encounter/drag.ts";
import { foresee } from "../../src/encounter/foresee.ts";
import { currentModel } from "../../src/encounter/model.ts";
import { NOWHERE, placesOf } from "../../src/encounter/places.ts";
import type { Store } from "../../src/shared/app/store.ts";
import { ahead } from "../../src/shared/assets/ahead.ts";
import { firstTurnState } from "../../src/shared/hooks/fixtures.ts";
import { NEW_CLIENT_PROFILE } from "../../src/shared/session/profile.ts";
import { Session } from "../../src/shared/session/session.ts";
import { stageStands } from "../../src/stage/reach.ts";
import { offline } from "../../tools/audio/draw.ts";
import { OfflineAudioContext } from "../../tools/audio/render-sfx.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, frameAt, render } from "./helpers.ts";

const DESK = frameAt(1728, 934);

function open(id: string): Store {
  const { store, clock } = testStore();
  store.load(new Session(noir, firstTurnState(noir, id, { seed: 2, day: 8, favors: ["mr_plumb"] }), { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE }));
  clock.advance(1000);
  store.timeline.finish();
  return store;
}

const page = { images: [], querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, removeEventListener() {} };
beforeAll(async () => {
  vi.stubGlobal("document", page);
  await assets();
});
afterAll(() => void vi.unstubAllGlobals());

describe("a hand that lies there", () => {
  it.each(["sorkins_vault", "the_undertaker", "glass_plates", "five_chairs", "yes_or_no"])("asks the rules nothing more as any card of it is lifted and carried over its places: %s", async (id) => {
    const store = open(id);
    render(store, DESK);
    // What the session has answered so far; it keeps every answer until something is done.
    const answers = (store.currentSession() as unknown as { readonly previews: ReadonlyMap<string, unknown> }).previews;
    const m = currentModel(store)!;
    await foresee(store, m, async () => {}, () => true);
    const known = new Set(answers.keys());
    const at = { x: 700, y: 700, w: 150, h: 210 };
    for (const { uid, name } of m.enc.hand) {
      for (const goes of [NOWHERE, ...[...placesOf(store, m, uid as CardUid).values()].map((spot) => spot.goes)]) {
        dragOf(store).set({ uid, from: "hand", x: 775, y: 500, took: at, home: at, ...goes } as DragState);
        render(store, DESK);
        expect([...answers.keys()].filter((k) => !known.has(k)), `${name} over ${goes.zone}`).toEqual([]);
      }
      dragOf(store).set(null);
    }
  });

  it("is thought through a little at a time, and no further once something is done", async () => {
    const store = open("the_undertaker");
    render(store, DESK);
    let moments = 0;
    await foresee(store, currentModel(store)!, async () => void moments++, () => moments < 3);
    expect(moments).toBe(3);
  });
});

describe("the first press of a page that opened on a fight", () => {
  it("finds the sounds drawn, and the air of the place", async () => {
    vi.stubGlobal("window", { addEventListener() {} });
    vi.stubGlobal("OfflineAudioContext", OfflineAudioContext);
    const store = open("sorkins_vault");
    const engine = installAudio(store, { hooks: false });
    const air = vi.spyOn(engine, "air");
    const state = (): EngineState => engine.state();
    expect([state().context, state().loaded]).toEqual(["none", 0]);
    // Nothing shown is still on its way.
    ahead.want([], []);
    stageStands(store).set(true);
    await vi.waitFor(() => expect(state().loaded).toBeGreaterThan(20), { timeout: 20_000 });
    expect(state().context).toBe("none");
    expect(air.mock.calls).toHaveLength(1);
    expect(await air.mock.results[0]!.value).not.toBeNull();
  });
});

/** The numbers a browser is given one by one as an air is laid out: it reads a curve as a list. */
async function numbers(id: AirId): Promise<number> {
  let n = 0;
  await drawAir((channels, length, rate) => {
    const ctx = offline(channels, length, rate), was = ctx.createGain.bind(ctx), filter = ctx.createBiquadFilter.bind(ctx), tone = ctx.createOscillator.bind(ctx);
    const read = (p: AudioParam) => {
      const set = p.setValueCurveAtTime.bind(p);
      p.setValueCurveAtTime = (curve, t, d) => ((n += (curve as Float32Array).length), set(curve, t, d));
    };
    ctx.createGain = () => { const g = was(); read(g.gain); return g; };
    ctx.createBiquadFilter = () => { const f = filter(); read(f.frequency); return f; };
    ctx.createOscillator = () => { const o = tone(); read(o.frequency); read(o.detune); return o; };
    return ctx;
  }, id);
  return n;
}

describe("the air of a place", () => {
  it.each(AIR_IDS)("%s is laid out in few numbers", { timeout: 30_000 }, async (id) => {
    // It was 90,000 and more, a frame that stood for 83 ms on a fast machine. A dance is the most there is to hear.
    expect(await numbers(id)).toBeLessThan(id === "air.dance" ? 40_000 : 5_000);
  });
});
