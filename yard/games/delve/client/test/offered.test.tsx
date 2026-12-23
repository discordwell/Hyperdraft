// What the page after this one offers is known, and its pictures can be asked for, before that page opens (offered.tsx).
// Reported 2026-12-22: a new player's first reward stood on three signs, beside starting cards that had their pictures.

import { describe, expect, it } from "vitest";
import type { Size } from "../../../../packages/shell/src/game.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { TALL_STEPS, tallWindow, windowWhole } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { game } from "../../content/index.ts";
import { engine, pagesNext } from "../engine.tsx";
import client from "../index.tsx";
import { aheadOf, offeredOn, stillAt, wantedOn } from "../offered.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { KEY } from "../shape.tsx";
import { stillKey, stillSize } from "../skin/stills.ts";
import { script } from "./scripted.ts";

const box = (viewport: Size, form: "desk" | "phone") => {
  const b = boxFor(viewport, form);
  if (!b.ok) throw new Error(b.reason);
  return b.box;
};
const DESK = box({ w: 1280, h: 800 }, "desk"), PHONE = box({ w: 844, h: 390 }, "phone");
const scripted = script(null).frames;
const save = (id: string): DelveState => structuredClone(scripted.find((f) => f.id === id)!.save as DelveState);

describe("the cards offered next", () => {
  it("are the reward's from the press of the Work that wins it, while the page is still the fight's", () => {
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: createReplayer });
    store.loadFixture(save("example-2"));
    expect(offeredOn(store.obs()!, DESK)).toEqual([]);
    expect(store.press(KEY.work)).toBeNull();
    const { obs, shown } = store.getSnapshot().model;
    expect(shown?.inner.screen.view).toBe("encounter");
    const s = obs!.inner.screen, offered = s.view === "reward" && s.choice?.choice === "card" ? s.choice.options.map((c) => c.card) : [];
    expect(offered).toHaveLength(3);
    for (const at of [DESK, PHONE]) expect(offeredOn(obs!, at).map((c) => c.card)).toEqual(offered);
    // The deck's stand under them on the forge, and come after.
    expect(wantedOn(obs!, DESK).map((c) => c.card)).toEqual([...offered, ...new Set(obs!.inner.run.deck.map((c) => c.card))]);
  });

  it("are a stall's while the map is open, and no other stop is opened to look", () => {
    const s = save("run-elite"), map = s.inner.run.map!;
    const next = map.stops.filter((x) => (map.at === null ? x.row === 0 : map.stops.find((y) => y.id === map.at)!.to.includes(x.id)));
    /** The run with every way on from here a stop that does this. */
    const all = (does: string) => {
      const [kind] = Object.entries(game.content.map!.kinds).find(([, k]) => k.does.does === does)!;
      const stops = map.stops.map((x) => (next.includes(x) ? { ...x, kind: kind as typeof x.kind } : x));
      return { ...s, inner: { ...s.inner, run: { ...s.inner.run, map: { ...map, stops } } } };
    };
    for (const does of ["event", "either"]) expect(pagesNext(engine.observe(all(does))), does).toEqual([]);
    const at = engine.observe(all("fence"));
    expect(pagesNext(at)).toHaveLength(next.length);
    for (const open of pagesNext(at)) {
      const page = open()!, cards = offeredOn(page, DESK).map((c) => c.card);
      expect(page.inner.screen.view).toBe("fence");
      expect(cards.length).toBeGreaterThan(3);
      expect(offeredOn(page, PHONE).map((c) => c.card)).toEqual(cards);
    }
    // And the map's own page looks for them, standing at rest.
    const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: createReplayer });
    store.loadFixture(all("fence"));
    store.settleNow();
    const ahead = [...aheadOf(store.getSnapshot().model, DESK)].flatMap((x) => (x !== null && "cards" in x ? x.cards : []));
    expect(ahead).toEqual(expect.arrayContaining([...offeredOn(pagesNext(at)[0]!()!, DESK)]));
  });

  // A picture asked for at another size would be drawn again, and jump, as the page opens.
  it("are asked for at the size their windows have on the page, whatever height their words leave it", () => {
    for (const w of [138, 143, 152, 160, 187])
      for (const px of [1, 1.25, 2, 2.75]) {
        const h = Math.round(w * 1.4), pad = (w - (2 * windowWhole(w, 2 * w) - (w % 2))) / 2;
        for (const step of TALL_STEPS.keys()) expect(stillAt("a", w, px), `${w} at ${px}, step ${step}`).toBe(stillKey("a", stillSize((w - 2 * pad) * px, tallWindow(w - 2 * pad, h, pad, step) * px)));
      }
  });
});
