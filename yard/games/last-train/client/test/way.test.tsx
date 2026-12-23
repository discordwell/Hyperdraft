// The lever as the way on from the shop, the shed, a stop and what Buck holds out (way.tsx), and what stands before it
// (near.ts): it is each page's one way on, pulled by Enter too, and nothing that is read or pressed goes under it at any
// size. The reward's page has its own (offer.test.tsx). From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/way.test.tsx --maxWorkers 2

import { describe, expect, it } from "vitest";
import type { DesignBox, Rect, Size } from "../../../../packages/shell/src/game.ts";
import { FACE_LEAST } from "../faces.ts";
import { PLATE, benchLay, leverAt, plateNeeds, shopLay } from "../near.ts";
import { NEAR_CSS, STILL_CSS } from "../near-css.ts";
import { PHONE_GRID, TAP, inside, least, meets } from "../phone/rect.tsx";
import type { Model } from "../shape.tsx";
import { pageObs } from "../shape.tsx";
import { CLOPPER_SIGN } from "../station-cuts.ts";
import { wayKeys, wayOn } from "../way.tsx";
import { FITTINGS, PHONES, boxAt, drawnAt } from "./page-at.tsx";

const DESKS: readonly Size[] = [{ w: 1024, h: 768 }, { w: 1280, h: 720 }, { w: 1366, h: 768 }, { w: 1440, h: 900 }, { w: 1728, h: 934 }, { w: 1920, h: 1080 }, { w: 2560, h: 1080 }];
const BOXES: readonly (readonly [string, DesignBox])[] = [...DESKS.map((s) => [`${s.w}x${s.h}`, boxAt(s, "desk")] as const), ...[...PHONES, ...PHONE_GRID].map((s) => [`phone ${s.w}x${s.h}`, boxAt(s)] as const)];
const DESK = { w: 1728, h: 934 }, PHONE = { w: 844, h: 390 };

/** The page of each frame, and the key its way on sends. */
const PAGES = [["shop", "leaveFence"], ["run-stop", "mech:train:road:on"]] as const;

describe("the way on", () => {
  it.each(PAGES)("is the one lever of the page, on a desk and on a phone: %s", (frame, key) => {
    for (const [size, form] of [[DESK, "desk"], [PHONE, "phone"]] as const) {
      const { markup, model } = drawnAt(frame, size, form);
      expect(wayOn(model)?.key).toBe(key);
      const lever = markup.slice(markup.indexOf('data-region="lever"'));
      expect(markup.split(`data-action-key="${key}"`)).toHaveLength(2);
      expect(lever).toContain(`data-action-key="${key}"`);
    }
  });

  it("is pulled by Enter on each of them, and by no other key", () => {
    for (const [frame, key] of PAGES) {
      const { model } = drawnAt(frame, DESK, "desk");
      const sent: unknown[] = [];
      const pressed = (e: Partial<KeyboardEvent>, m: Model = model) => wayKeys({ key: "Enter", ...e } as KeyboardEvent, m, (x) => void sent.push(x));
      expect([pressed({ key: "e" }), pressed({ repeat: true }), pressed({})], frame).toEqual([false, false, true]);
      expect(sent, frame).toEqual([{ kind: "act", key }]);
    }
  });

  it("goes back from the shed to the station while no card is made better, and that is no way on", () => {
    const { markup, model } = drawnAt("shed", DESK, "desk");
    expect(wayOn(model)).toBeNull();
    expect(markup).not.toContain('data-region="lever"');
    expect(markup).toMatch(/data-action-key="finishStudy"[^>]*>BACK</);
  });

  it("goes on from the shed once a card is made better there, or where a stop gave the work", () => {
    const { model } = drawnAt("shed", DESK, "desk");
    const o = pageObs(model)!;
    if (o.inner.screen.view !== "study") throw new Error("not the shed");
    const { back: _, ...screen } = o.inner.screen;
    for (const does of [undefined, "upgrade", "remove"] as const) {
      const m = { ...model, shown: { ...o, inner: { ...o.inner, screen: { ...screen, ...(does === undefined ? {} : { does }) } } } } as Model;
      expect(wayOn(m)).toMatchObject({ key: "finishStudy", words: ["KEEP", "ROLLING"] });
    }
  });

  it("stays out of the way while her deck lies open on the shop's car, and is not on the chart", () => {
    const { model } = drawnAt("shop-remove", DESK, "desk");
    expect(wayKeys({ key: "Enter" } as KeyboardEvent, model, () => expect.unreachable())).toBe(false);
    expect(wayOn(drawnAt("run-ways", DESK, "desk").model)).toBeNull();
  });
});

describe("with the motion off", () => {
  const still = (motion: "lively" | "reduced") => drawnAt("reward", DESK, "desk", "mouse", (store) => store.setSettings({ motion })).markup.includes(STILL_CSS);
  // Regression (the look at the wagon, 2026-12-23): his car slid 90 px back as the lever was pointed at.
  it("what the lever leaves stands back at once, and what a pointer brings forward is there", () => {
    expect([still("reduced"), still("lively")]).toEqual([true, false]);
    const slides = NEAR_CSS.split("\n").filter((rule) => /transition: (translate|scale)/.test(rule)).map((rule) => rule.slice(0, rule.indexOf(" {")));
    expect(slides.length).toBeGreaterThan(2);
    // The station's two ways are things to press as well.
    for (const on of slides) expect(STILL_CSS).toContain(on.replace('="way"', ""));
  });
});

describe("money", () => {
  // Asked for (the owner, 2026-12-23): one sign for it everywhere, her Clopper card.
  it.each([["shop", 5], ["reward", 1], ["stop-auction", 1]] as const)("has one sign, her card, in the bar and at all it buys and pays: %s", (frame, least) => {
    const { markup } = drawnAt(frame, DESK, "desk");
    const signs = markup.match(/<svg[^>]*data-glyph="gold".*?<\/svg>/gs) ?? [];
    expect(signs.length).toBeGreaterThanOrEqual(least);
    for (const sign of signs) expect(sign).toContain(CLOPPER_SIGN.of);
    expect(markup.split(CLOPPER_SIGN.of).length - 1).toBe(signs.length + 1);
  });
});

describe("the Cash Cow's shop", () => {
  /** Every fitting there is, `n` side by side. */
  const loads = (n: number) => FITTINGS.map((_, i) => Array.from({ length: n }, (_, k) => FITTINGS[(i + 7 * k) % FITTINGS.length]!));
  it.each(BOXES)("stands all she sells whole on the page, off the lever and off each other: %s", (where, box) => {
    const { r: lever } = leverAt(box);
    for (const n of [0, 1, 2, 3])
      for (const fittings of n === 0 ? [[]] : loads(n)) {
        const l = shopLay(box, 5, fittings);
        // Under a card hangs its price; a row that scrolls has its own room.
        const cards = l.cards.map((r, i): Rect => ({ ...r, h: l.prices[i]!.y - r.y + (l.phone ? 24 : 36) }));
        const parts = [...(l.rolls === null ? cards : [l.rolls]), ...l.fittings.map((f) => f.r), l.remove, l.sell];
        parts.forEach((p, i) => {
          expect(inside(p, box.size), `${i} at ${where}`).toBe(true);
          if (l.phone || i >= 5) expect(meets(p, lever), `${i} under the lever at ${where}`).toBe(false);
          for (const [k, q] of parts.slice(i + 1).entries()) expect(meets(p, q), `${i} and ${i + 1 + k} at ${where}`).toBe(false);
          expect(least(p), `${i} at ${where}`).toBeGreaterThanOrEqual(TAP);
        });
        for (const c of cards) expect(c.y + c.h, where).toBeLessThanOrEqual(box.size.h);
        const m = PLATE[l.phone ? "phone" : "desk"];
        l.fittings.forEach((f, i) => expect(plateNeeds(fittings[i]!, f.r.w, f.px.words, m, f.words, f.px.name), `${fittings[i]!.name} at ${where}`).toBeLessThanOrEqual(f.r.h + 0.5));
      }
  });

  // The Mac, 2026-12-23: nothing one has to read stands under 16 px at 1728 wide, or 11.5 on the phone.
  it("writes every fitting's words at 16 px at 1728 by 934, and at 11.5 on a phone 844 by 390", () => {
    for (const [size, form, px] of [[DESK, "desk", 16], [PHONE, "phone", 11.5]] as const)
      expect(loads(3).filter((f) => shopLay(boxAt(size, form), 5, f).fittings[0]!.px.words < px).map((f) => f.map((x) => x.name).join(", "))).toEqual([]);
  });
});

describe("her deck laid out before the lever", () => {
  it.each(BOXES)("stands no card of it under the lever, and none too small to read: %s", (where, box) => {
    const { r: lever } = leverAt(box);
    for (const what of ["shop", "shed"] as const)
      for (const n of [1, 3, 6, 7, 12, 13, 24, 40]) {
        const l = benchLay(box, n, what, { lever: true });
        const room = l.rolls === null ? l.cards : [l.rolls.r];
        for (const r of room) expect(meets(r, lever), `${n} at ${where}`).toBe(false);
        expect(l.face.w, `${n} at ${where}`).toBeGreaterThanOrEqual(l.phone ? 100 : FACE_LEAST.w);
        if (!l.phone && n <= 12) expect(l.rolls, `${n} at ${where}`).toBeNull();
      }
  });
});
